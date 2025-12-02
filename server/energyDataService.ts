import { getDb } from './db';
import { energyPrices, generationData, gridLoad, gridStability, InsertEnergyPrice, InsertGenerationData, InsertGridLoad, InsertGridStability } from '../drizzle/schema';
import { getFingridClient } from './fingridClient';
import { getNordPoolClient } from './nordpoolClient';
import { getEntsoeClient } from './entsoeClient';
import { and, gte, lte, desc } from 'drizzle-orm';

/**
 * Energy Data Service
 * Handles fetching, caching, and aggregating data from all sources
 */
export class EnergyDataService {
  /**
   * Fetch and cache Nord Pool day-ahead prices
   */
  async updateNordPoolPrices(): Promise<void> {
    const db = await getDb();
    if (!db) return;

    const client = getNordPoolClient();
    const prices = await client.getTodayPrices();

    const records: InsertEnergyPrice[] = prices.map(price => ({
      timestamp: new Date(price.deliveryStart),
      source: 'nordpool',
      priceType: 'day_ahead',
      priceEurMwh: price.value,
      deliveryArea: 'FI',
    }));

    if (records.length > 0) {
      await db.insert(energyPrices).values(records).onDuplicateKeyUpdate({
        set: { priceEurMwh: records[0]!.priceEurMwh },
      });
    }
  }

  /**
   * Fetch and cache Fingrid imbalance prices
   */
  async updateFingridImbalancePrices(): Promise<void> {
    const db = await getDb();
    if (!db) return;

    const client = getFingridClient();
    const now = new Date();
    const startTime = new Date(now.getTime() - 24 * 60 * 60 * 1000); // Last 24 hours

    const prices = await client.getImbalancePrice(startTime, now);

    const records: InsertEnergyPrice[] = prices.map(price => ({
      timestamp: new Date(price.startTime),      source: 'fingrid',
      priceType: 'imbalance',
      priceEurMwh: price.value,
      deliveryArea: 'FI',
    }));

    if (records.length > 0) {
      await db.insert(energyPrices).values(records).onDuplicateKeyUpdate({
        set: { priceEurMwh: records[0]!.priceEurMwh },
      });
    }
  }

  /**
   * Fetch and cache Fingrid generation data
   */
  async updateFingridGeneration(): Promise<void> {
    const db = await getDb();
    if (!db) return;

    const client = getFingridClient();
    const now = new Date();
    const startTime = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    // Fetch all generation types
    const [wind, solar, nuclear, hydro, windForecast] = await Promise.all([
      client.getWindPowerActual(startTime, now),
      client.getSolarPowerActual(startTime, now),
      client.getNuclearPowerActual(startTime, now),
      client.getHydroPowerActual(startTime, now),
      client.getWindPowerForecast(now, new Date(now.getTime() + 48 * 60 * 60 * 1000)),
    ]);

    const records: InsertGenerationData[] = [
      ...wind.map(d => ({
        timestamp: new Date(d.startTime),
        source: 'fingrid' as const,
        generationType: 'wind',
        generationMw: d.value,
        isForecast: 0,
      })),
      ...solar.map(d => ({
        timestamp: new Date(d.startTime),
        source: 'fingrid' as const,
        generationType: 'solar',
        generationMw: d.value,
        isForecast: 0,
      })),
      ...nuclear.map(d => ({
        timestamp: new Date(d.startTime),
        source: 'fingrid' as const,
        generationType: 'nuclear',
        generationMw: d.value,
        isForecast: 0,
      })),
      ...hydro.map(d => ({
        timestamp: new Date(d.startTime),
        source: 'fingrid' as const,
        generationType: 'hydro',
        generationMw: d.value,
        isForecast: 0,
      })),
      ...windForecast.map(d => ({
        timestamp: new Date(d.startTime),
        source: 'fingrid' as const,
        generationType: 'wind',
        generationMw: d.value,
        isForecast: 1,
      })),
    ];

    if (records.length > 0) {
      await db.insert(generationData).values(records).onDuplicateKeyUpdate({
        set: { generationMw: records[0]!.generationMw },
      });
    }
  }

  /**
   * Fetch and cache grid load data
   */
  async updateGridLoad(): Promise<void> {
    const db = await getDb();
    if (!db) return;

    const client = getFingridClient();
    const now = new Date();
    const startTime = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const consumption = await client.getTotalConsumption(startTime, now);

    const records: InsertGridLoad[] = consumption.map(d => ({
      timestamp: new Date(d.startTime),
      loadMw: d.value,
      capacityMw: null,
      source: 'fingrid',
    }));

    if (records.length > 0) {
      await db.insert(gridLoad).values(records).onDuplicateKeyUpdate({
        set: { loadMw: records[0]!.loadMw },
      });
    }
  }

  /**
   * Fetch and cache grid stability metrics
   */
  async updateGridStability(): Promise<void> {
    const db = await getDb();
    if (!db) return;

    const client = getFingridClient();
    const now = new Date();
    const startTime = new Date(now.getTime() - 24 * 60 * 60 * 1000);

    const fcrPrices = await client.getFCRDPrices(startTime, now);

    const records: InsertGridStability[] = fcrPrices.map(d => ({
      timestamp: new Date(d.startTime),
      fcrPriceEurMw: d.value,
      imbalanceVolumeMw: null,
      source: 'fingrid',
    }));

    if (records.length > 0) {
      await db.insert(gridStability).values(records).onDuplicateKeyUpdate({
        set: { fcrPriceEurMw: records[0]!.fcrPriceEurMw },
      });
    }
  }

  /**
   * Update all data sources
   */
  async updateAllData(): Promise<void> {
    console.log('[EnergyDataService] Starting data update...');
    
    try {
      // Update Nord Pool first (no rate limit)
      await this.updateNordPoolPrices();
      
      // Add delays between Fingrid API calls to respect rate limits (10 req/min)
      await this.updateFingridImbalancePrices();
      await new Promise(resolve => setTimeout(resolve, 7000)); // 7 second delay
      
      await this.updateFingridGeneration();
      await new Promise(resolve => setTimeout(resolve, 7000));
      
      await this.updateGridLoad();
      await new Promise(resolve => setTimeout(resolve, 7000));
      
      await this.updateGridStability();
      
      console.log('[EnergyDataService] Data update completed successfully');
    } catch (error) {
      console.error('[EnergyDataService] Error during data update:', error);
      // Don't throw - allow partial updates
    }
  }

  /**
   * Get latest prices
   */
  async getLatestPrices(hours: number = 24) {
    const db = await getDb();
    if (!db) return [];

    const startTime = new Date(Date.now() - hours * 60 * 60 * 1000);
    
    return db
      .select()
      .from(energyPrices)
      .where(gte(energyPrices.timestamp, startTime))
      .orderBy(desc(energyPrices.timestamp));
  }

  /**
   * Get latest generation data
   */
  async getLatestGeneration(hours: number = 24) {
    const db = await getDb();
    if (!db) return [];

    const startTime = new Date(Date.now() - hours * 60 * 60 * 1000);
    
    return db
      .select()
      .from(generationData)
      .where(gte(generationData.timestamp, startTime))
      .orderBy(desc(generationData.timestamp));
  }

  /**
   * Get latest grid load
   */
  async getLatestGridLoad(hours: number = 24) {
    const db = await getDb();
    if (!db) return [];

    const startTime = new Date(Date.now() - hours * 60 * 60 * 1000);
    
    return db
      .select()
      .from(gridLoad)
      .where(gte(gridLoad.timestamp, startTime))
      .orderBy(desc(gridLoad.timestamp));
  }

  /**
   * Get latest stability metrics
   */
  async getLatestStability(hours: number = 24) {
    const db = await getDb();
    if (!db) return [];

    const startTime = new Date(Date.now() - hours * 60 * 60 * 1000);
    
    return db
      .select()
      .from(gridStability)
      .where(gte(gridStability.timestamp, startTime))
      .orderBy(desc(gridStability.timestamp));
  }
}

// Singleton instance
let energyDataService: EnergyDataService | null = null;

export function getEnergyDataService(): EnergyDataService {
  if (!energyDataService) {
    energyDataService = new EnergyDataService();
  }
  return energyDataService;
}
