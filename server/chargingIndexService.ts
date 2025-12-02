import { getDb } from './db';
import { chargingIndex, InsertChargingIndex } from '../drizzle/schema';
import { getEnergyDataService } from './energyDataService';
import { desc, gte } from 'drizzle-orm';

export interface IndexComponents {
  priceScore: number;
  renewableScore: number;
  loadScore: number;
  stabilityScore: number;
}

export interface ChargingRecommendation {
  timestamp: Date;
  overallIndex: number;
  components: IndexComponents;
  recommendation: string;
  recommendationText: string;
}

export interface OptimalChargingWindow {
  startTime: Date;
  endTime: Date;
  durationHours: number;
  averageIndex: number;
  recommendation: string;
  reasons: string[];
}

/**
 * EV Charging Index Calculation Service
 * Implements the methodology defined in ev_charging_index_methodology.md
 */
export class ChargingIndexService {
  private energyDataService = getEnergyDataService();

  /**
   * Calculate price score (40% weight)
   * Lower prices = Higher score
   */
  private calculatePriceScore(currentPrice: number, priceMin: number, priceMax: number): number {
    if (priceMax === priceMin) return 50; // Avoid division by zero
    
    const normalized = (currentPrice - priceMin) / (priceMax - priceMin);
    const score = 100 * (1 - normalized);
    
    return Math.max(0, Math.min(100, score));
  }

  /**
   * Calculate renewable energy score (30% weight)
   * Higher renewable percentage = Higher score
   */
  private calculateRenewableScore(
    wind: number,
    solar: number,
    hydro: number,
    nuclear: number,
    fossil: number
  ): number {
    const totalGeneration = wind + solar + hydro + nuclear + fossil;
    
    if (totalGeneration === 0) return 0;
    
    const renewableGeneration = wind + solar + hydro;
    let score = (renewableGeneration / totalGeneration) * 100;
    
    // Bonus for high wind generation
    if (wind / totalGeneration > 0.5) {
      score += 10;
    }
    
    // Bonus for above-average solar
    if (solar > 0 && solar / totalGeneration > 0.1) {
      score += 5;
    }
    
    return Math.min(100, score);
  }

  /**
   * Calculate grid load score (20% weight)
   * Lower load = Higher score
   */
  private calculateLoadScore(currentLoad: number, peakCapacity: number, hour: number): number {
    const loadPercentage = (currentLoad / peakCapacity) * 100;
    let score = 100 * (1 - loadPercentage / 100);
    
    // Time-of-day adjustments
    if (hour >= 23 || hour < 6) {
      // Night hours (23:00-06:00)
      score += 15;
    } else if (hour >= 10 && hour < 15) {
      // Off-peak hours (10:00-15:00)
      score += 10;
    } else if ((hour >= 7 && hour < 9) || (hour >= 17 && hour < 20)) {
      // Peak hours (07:00-09:00, 17:00-20:00)
      score -= 15;
    }
    
    return Math.max(0, Math.min(100, score));
  }

  /**
   * Calculate grid stability score (10% weight)
   * Lower FCR prices and imbalance = Higher score
   */
  private calculateStabilityScore(
    fcrPrice: number,
    fcrMin: number,
    fcrMax: number,
    imbalanceVolume: number,
    imbalanceThreshold: number
  ): number {
    let score = 0;
    
    // FCR component (60% of stability score)
    if (fcrMax !== fcrMin) {
      const fcrNormalized = (fcrMax - fcrPrice) / (fcrMax - fcrMin);
      score += 60 * fcrNormalized;
    } else {
      score += 30; // Default if no variation
    }
    
    // Imbalance component (40% of stability score)
    const imbalanceNormalized = 1 - (Math.abs(imbalanceVolume) / imbalanceThreshold);
    score += 40 * Math.max(0, imbalanceNormalized);
    
    return Math.max(0, Math.min(100, score));
  }

  /**
   * Calculate overall EV charging index
   */
  private calculateOverallIndex(components: IndexComponents): number {
    return (
      components.priceScore * 0.4 +
      components.renewableScore * 0.3 +
      components.loadScore * 0.2 +
      components.stabilityScore * 0.1
    );
  }

  /**
   * Get recommendation text based on index value
   */
  private getRecommendation(index: number): { rating: string; text: string } {
    if (index >= 85) {
      return {
        rating: 'optimal',
        text: 'Charge Now - Ideal conditions across all factors'
      };
    } else if (index >= 70) {
      return {
        rating: 'excellent',
        text: 'Highly Recommended - Very favorable conditions'
      };
    } else if (index >= 55) {
      return {
        rating: 'good',
        text: 'Recommended - Favorable conditions'
      };
    } else if (index >= 40) {
      return {
        rating: 'moderate',
        text: 'Acceptable - Average conditions, charge if needed'
      };
    } else if (index >= 25) {
      return {
        rating: 'fair',
        text: 'Consider Waiting - Below-average conditions'
      };
    } else {
      return {
        rating: 'poor',
        text: 'Avoid - Unfavorable conditions, delay if possible'
      };
    }
  }

  /**
   * Calculate charging index for current conditions
   */
  async calculateCurrentIndex(): Promise<ChargingRecommendation | null> {
    try {
      // Fetch latest data
      const [prices, generation, loads, stability] = await Promise.all([
        this.energyDataService.getLatestPrices(24),
        this.energyDataService.getLatestGeneration(24),
        this.energyDataService.getLatestGridLoad(24),
        this.energyDataService.getLatestStability(24),
      ]);

      if (prices.length === 0 || generation.length === 0) {
        return null;
      }

      // Get current values
      const currentPrice = prices[0];
      const currentLoad = loads[0];
      
      // Calculate price statistics (5th and 95th percentiles)
      const sortedPrices = prices.map(p => p.priceEurMwh).sort((a, b) => a - b);
      const priceMin = sortedPrices[Math.floor(sortedPrices.length * 0.05)] || 0;
      const priceMax = sortedPrices[Math.floor(sortedPrices.length * 0.95)] || 100;

      // Aggregate generation by type (latest values)
      const genByType = generation.reduce((acc, g) => {
        if (!acc[g.generationType]) {
          acc[g.generationType] = 0;
        }
        acc[g.generationType] = Math.max(acc[g.generationType], g.generationMw);
        return acc;
      }, {} as Record<string, number>);

      const wind = genByType.wind || 0;
      const solar = genByType.solar || 0;
      const hydro = genByType.hydro || 0;
      const nuclear = genByType.nuclear || 0;
      const fossil = genByType.fossil || 0;

      // Calculate peak capacity (use max load from historical data)
      const peakCapacity = Math.max(...loads.map(l => l.loadMw));
      const currentLoadValue = currentLoad?.loadMw || 0;

      // Get FCR statistics
      const fcrPrices = stability.map(s => s.fcrPriceEurMw || 0).filter(p => p > 0);
      const fcrMin = Math.min(...fcrPrices) || 0;
      const fcrMax = Math.max(...fcrPrices) || 100;
      const currentFcrPrice = stability[0]?.fcrPriceEurMw || 0;
      const currentImbalance = stability[0]?.imbalanceVolumeMw || 0;

      // Calculate component scores
      const components: IndexComponents = {
        priceScore: this.calculatePriceScore(currentPrice?.priceEurMwh || 0, priceMin, priceMax),
        renewableScore: this.calculateRenewableScore(wind, solar, hydro, nuclear, fossil),
        loadScore: this.calculateLoadScore(currentLoadValue, peakCapacity, new Date().getHours()),
        stabilityScore: this.calculateStabilityScore(currentFcrPrice, fcrMin, fcrMax, currentImbalance, 500),
      };

      const overallIndex = this.calculateOverallIndex(components);
      const { rating, text } = this.getRecommendation(overallIndex);

      return {
        timestamp: new Date(),
        overallIndex,
        components,
        recommendation: rating,
        recommendationText: text,
      };
    } catch (error) {
      console.error('[ChargingIndexService] Error calculating current index:', error);
      return null;
    }
  }

  /**
   * Save calculated index to database
   */
  async saveIndex(recommendation: ChargingRecommendation, isForecast: boolean = false): Promise<void> {
    const db = await getDb();
    if (!db) return;

    const record: InsertChargingIndex = {
      timestamp: recommendation.timestamp,
      overallIndex: recommendation.overallIndex,
      priceScore: recommendation.components.priceScore,
      renewableScore: recommendation.components.renewableScore,
      loadScore: recommendation.components.loadScore,
      stabilityScore: recommendation.components.stabilityScore,
      recommendation: recommendation.recommendation,
      isForecast: isForecast ? 1 : 0,
    };

    await db.insert(chargingIndex).values(record).onDuplicateKeyUpdate({
      set: { overallIndex: record.overallIndex },
    });
  }

  /**
   * Get charging index history
   */
  async getIndexHistory(hours: number = 24) {
    const db = await getDb();
    if (!db) return [];

    const startTime = new Date(Date.now() - hours * 60 * 60 * 1000);
    
    return db
      .select()
      .from(chargingIndex)
      .where(gte(chargingIndex.timestamp, startTime))
      .orderBy(desc(chargingIndex.timestamp));
  }

  /**
   * Find optimal charging windows in the next N hours
   */
  async findOptimalChargingWindows(
    lookAheadHours: number = 24,
    minWindowHours: number = 2,
    maxWindows: number = 3
  ): Promise<OptimalChargingWindow[]> {
    const history = await this.getIndexHistory(lookAheadHours);
    
    if (history.length === 0) return [];

    // Sort by index score (highest first)
    const sortedByIndex = [...history].sort((a, b) => b.overallIndex - a.overallIndex);

    // Find continuous time windows
    const windows: OptimalChargingWindow[] = [];
    const used = new Set<number>();

    for (const entry of sortedByIndex) {
      if (windows.length >= maxWindows) break;
      if (used.has(entry.id)) continue;

      // Find continuous window around this entry
      const windowStart = new Date(entry.timestamp);
      let windowEnd = new Date(entry.timestamp);
      windowEnd.setHours(windowEnd.getHours() + minWindowHours);

      // Calculate average index for this window
      const windowEntries = history.filter(h => {
        const t = new Date(h.timestamp);
        return t >= windowStart && t <= windowEnd;
      });

      const avgIndex = windowEntries.reduce((sum, e) => sum + e.overallIndex, 0) / windowEntries.length;

      // Mark entries as used
      windowEntries.forEach(e => used.add(e.id));

      // Build reasons
      const reasons: string[] = [];
      if (entry.priceScore > 70) {
        reasons.push(`Low prices (${entry.priceScore.toFixed(0)}/100)`);
      }
      if (entry.renewableScore > 70) {
        reasons.push(`High renewable generation (${entry.renewableScore.toFixed(0)}/100)`);
      }
      if (entry.loadScore > 70) {
        reasons.push(`Low grid load (${entry.loadScore.toFixed(0)}/100)`);
      }

      windows.push({
        startTime: windowStart,
        endTime: windowEnd,
        durationHours: minWindowHours,
        averageIndex: avgIndex,
        recommendation: entry.recommendation,
        reasons: reasons.length > 0 ? reasons : ['Good overall conditions'],
      });
    }

    return windows;
  }

  /**
   * Update index calculations (to be called periodically)
   */
  async updateIndexCalculations(): Promise<void> {
    console.log('[ChargingIndexService] Calculating current index...');
    
    const recommendation = await this.calculateCurrentIndex();
    
    if (recommendation) {
      await this.saveIndex(recommendation, false);
      console.log(`[ChargingIndexService] Index calculated: ${recommendation.overallIndex.toFixed(2)} (${recommendation.recommendation})`);
    } else {
      console.log('[ChargingIndexService] Insufficient data to calculate index');
    }
  }
}

// Singleton instance
let chargingIndexService: ChargingIndexService | null = null;

export function getChargingIndexService(): ChargingIndexService {
  if (!chargingIndexService) {
    chargingIndexService = new ChargingIndexService();
  }
  return chargingIndexService;
}
