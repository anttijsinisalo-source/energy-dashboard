/**
 * Mock Data Service for Demo Dashboard
 * Generates realistic demo data without requiring external API calls
 */

export interface MockEnergyMix {
  wind: number;
  solar: number;
  hydro: number;
  nuclear: number;
  fossil: number;
  timestamp: Date;
}

export interface MockPriceEmissionsData {
  timestamp: Date;
  priceEurMwh: number;
  emissionsGCo2Kwh: number;
}

export interface MockChargingIndex {
  timestamp: Date;
  overallIndex: number;
  priceScore: number;
  renewableScore: number;
  loadScore: number;
  stabilityScore: number;
  recommendation: string;
  recommendationText: string;
}

export interface MockGridFlexibility {
  timestamp: Date;
  flexibilityIndex: number;
  demandResponseCapacity: number;
  storageAvailability: number;
  interconnectorCapacity: number;
  status: string;
}

export class MockDataService {
  /**
   * Generate realistic energy mix data for Finland
   * Based on typical Finnish generation patterns
   */
  generateEnergyMix(): MockEnergyMix {
    const hour = new Date().getHours();
    
    // Nuclear: stable baseload (25-30%)
    const nuclear = 2800 + Math.random() * 400;
    
    // Hydro: varies with season and demand (15-25%)
    const hydro = 1500 + Math.random() * 800 + (hour >= 17 && hour <= 20 ? 500 : 0);
    
    // Wind: highly variable (20-40% in good conditions)
    const windBase = 2000 + Math.random() * 2000;
    const wind = Math.max(500, windBase);
    
    // Solar: depends on time of day (0-5%)
    let solar = 0;
    if (hour >= 8 && hour <= 18) {
      const solarPeak = hour === 12 || hour === 13 ? 1.5 : 1.0;
      solar = Math.max(0, (300 + Math.random() * 200) * solarPeak);
    }
    
    // Fossil: fills the gap (5-15%)
    const fossil = Math.max(200, 800 + Math.random() * 600 - (wind / 10));
    
    return {
      wind,
      solar,
      hydro,
      nuclear,
      fossil,
      timestamp: new Date(),
    };
  }

  /**
   * Generate 24-hour price and emissions forecast
   */
  generate24HourPriceEmissions(): MockPriceEmissionsData[] {
    const data: MockPriceEmissionsData[] = [];
    const now = new Date();
    
    for (let i = 0; i < 24; i++) {
      const timestamp = new Date(now.getTime() - (23 - i) * 60 * 60 * 1000);
      const hour = timestamp.getHours();
      
      // Price pattern: low at night, high during peak hours
      let basePrice = 50;
      if (hour >= 23 || hour < 6) {
        basePrice = 30; // Night hours - cheap
      } else if ((hour >= 7 && hour < 9) || (hour >= 17 && hour < 20)) {
        basePrice = 85; // Peak hours - expensive
      } else if (hour >= 10 && hour < 15) {
        basePrice = 45; // Midday - moderate
      }
      
      const priceEurMwh = basePrice + Math.random() * 15 - 7.5;
      
      // Emissions correlate inversely with renewable generation
      // Low prices often mean high renewables = low emissions
      const baseEmissions = 150;
      const emissionsGCo2Kwh = Math.max(50, baseEmissions - (basePrice - 50) * 1.5 + Math.random() * 30);
      
      data.push({
        timestamp,
        priceEurMwh,
        emissionsGCo2Kwh,
      });
    }
    
    return data;
  }

  /**
   * Generate current charging index with realistic scoring
   */
  generateChargingIndex(): MockChargingIndex {
    const hour = new Date().getHours();
    
    // Price score: higher at night, lower during peak
    let priceScore = 50;
    if (hour >= 23 || hour < 6) {
      priceScore = 85 + Math.random() * 10;
    } else if ((hour >= 7 && hour < 9) || (hour >= 17 && hour < 20)) {
      priceScore = 25 + Math.random() * 15;
    } else {
      priceScore = 55 + Math.random() * 20;
    }
    
    // Renewable score: varies throughout day
    const renewableScore = 60 + Math.random() * 30;
    
    // Load score: inverse of demand
    let loadScore = 50;
    if (hour >= 23 || hour < 6) {
      loadScore = 80 + Math.random() * 15;
    } else if ((hour >= 7 && hour < 9) || (hour >= 17 && hour < 20)) {
      loadScore = 30 + Math.random() * 15;
    } else {
      loadScore = 60 + Math.random() * 20;
    }
    
    // Stability score: generally stable in Finland
    const stabilityScore = 70 + Math.random() * 20;
    
    // Calculate overall index
    const overallIndex = 
      priceScore * 0.4 +
      renewableScore * 0.3 +
      loadScore * 0.2 +
      stabilityScore * 0.1;
    
    // Determine recommendation
    let recommendation = 'moderate';
    let recommendationText = 'Acceptable - charge if needed';
    
    if (overallIndex >= 85) {
      recommendation = 'optimal';
      recommendationText = 'Charge Now - Ideal conditions';
    } else if (overallIndex >= 70) {
      recommendation = 'excellent';
      recommendationText = 'Highly Recommended - Very favorable';
    } else if (overallIndex >= 55) {
      recommendation = 'good';
      recommendationText = 'Recommended - Favorable conditions';
    } else if (overallIndex >= 40) {
      recommendation = 'moderate';
      recommendationText = 'Acceptable - Average conditions';
    } else if (overallIndex >= 25) {
      recommendation = 'fair';
      recommendationText = 'Consider Waiting - Below average';
    } else {
      recommendation = 'poor';
      recommendationText = 'Avoid - Delay if possible';
    }
    
    return {
      timestamp: new Date(),
      overallIndex,
      priceScore,
      renewableScore,
      loadScore,
      stabilityScore,
      recommendation,
      recommendationText,
    };
  }

  /**
   * Generate 24-hour charging index forecast
   */
  generate24HourChargingIndex(): MockChargingIndex[] {
    const data: MockChargingIndex[] = [];
    const now = new Date();
    
    for (let i = 0; i < 24; i++) {
      const timestamp = new Date(now.getTime() + i * 60 * 60 * 1000);
      const hour = timestamp.getHours();
      
      // Price score pattern
      let priceScore = 50;
      if (hour >= 23 || hour < 6) {
        priceScore = 85 + Math.random() * 10;
      } else if ((hour >= 7 && hour < 9) || (hour >= 17 && hour < 20)) {
        priceScore = 25 + Math.random() * 15;
      } else {
        priceScore = 55 + Math.random() * 20;
      }
      
      const renewableScore = 60 + Math.random() * 30;
      
      let loadScore = 50;
      if (hour >= 23 || hour < 6) {
        loadScore = 80 + Math.random() * 15;
      } else if ((hour >= 7 && hour < 9) || (hour >= 17 && hour < 20)) {
        loadScore = 30 + Math.random() * 15;
      } else {
        loadScore = 60 + Math.random() * 20;
      }
      
      const stabilityScore = 70 + Math.random() * 20;
      
      const overallIndex = 
        priceScore * 0.4 +
        renewableScore * 0.3 +
        loadScore * 0.2 +
        stabilityScore * 0.1;
      
      let recommendation = 'moderate';
      let recommendationText = 'Acceptable';
      
      if (overallIndex >= 85) {
        recommendation = 'optimal';
        recommendationText = 'Optimal';
      } else if (overallIndex >= 70) {
        recommendation = 'excellent';
        recommendationText = 'Excellent';
      } else if (overallIndex >= 55) {
        recommendation = 'good';
        recommendationText = 'Good';
      } else if (overallIndex >= 40) {
        recommendation = 'moderate';
        recommendationText = 'Moderate';
      } else if (overallIndex >= 25) {
        recommendation = 'fair';
        recommendationText = 'Fair';
      } else {
        recommendation = 'poor';
        recommendationText = 'Poor';
      }
      
      data.push({
        timestamp,
        overallIndex,
        priceScore,
        renewableScore,
        loadScore,
        stabilityScore,
        recommendation,
        recommendationText,
      });
    }
    
    return data;
  }

  /**
   * Generate grid flexibility metrics
   */
  generateGridFlexibility(): MockGridFlexibility {
    const hour = new Date().getHours();
    
    // Flexibility is higher when there's more renewable generation
    const baseFlexibility = 65 + Math.random() * 20;
    
    // Demand response capacity (MW available for load shifting)
    const demandResponseCapacity = 800 + Math.random() * 400;
    
    // Storage availability (battery + hydro pumped storage)
    const storageAvailability = 1200 + Math.random() * 600;
    
    // Interconnector capacity with neighboring countries
    const interconnectorCapacity = 2500 + Math.random() * 500;
    
    // Calculate overall flexibility index
    const flexibilityIndex = Math.min(100, baseFlexibility + 
      (demandResponseCapacity / 50) + 
      (storageAvailability / 100) +
      (interconnectorCapacity / 200));
    
    let status = 'moderate';
    if (flexibilityIndex >= 80) {
      status = 'excellent';
    } else if (flexibilityIndex >= 65) {
      status = 'good';
    } else if (flexibilityIndex >= 50) {
      status = 'moderate';
    } else {
      status = 'limited';
    }
    
    return {
      timestamp: new Date(),
      flexibilityIndex,
      demandResponseCapacity,
      storageAvailability,
      interconnectorCapacity,
      status,
    };
  }

  /**
   * Generate 24-hour grid flexibility forecast
   */
  generate24HourGridFlexibility(): MockGridFlexibility[] {
    const data: MockGridFlexibility[] = [];
    const now = new Date();
    
    for (let i = 0; i < 24; i++) {
      const timestamp = new Date(now.getTime() - (23 - i) * 60 * 60 * 1000);
      const hour = timestamp.getHours();
      
      const baseFlexibility = 65 + Math.random() * 20;
      const demandResponseCapacity = 800 + Math.random() * 400;
      const storageAvailability = 1200 + Math.random() * 600;
      const interconnectorCapacity = 2500 + Math.random() * 500;
      
      const flexibilityIndex = Math.min(100, baseFlexibility + 
        (demandResponseCapacity / 50) + 
        (storageAvailability / 100) +
        (interconnectorCapacity / 200));
      
      let status = 'moderate';
      if (flexibilityIndex >= 80) {
        status = 'excellent';
      } else if (flexibilityIndex >= 65) {
        status = 'good';
      } else if (flexibilityIndex >= 50) {
        status = 'moderate';
      } else {
        status = 'limited';
      }
      
      data.push({
        timestamp,
        flexibilityIndex,
        demandResponseCapacity,
        storageAvailability,
        interconnectorCapacity,
        status,
      });
    }
    
    return data;
  }
}

// Singleton instance
let mockDataService: MockDataService | null = null;

export function getMockDataService(): MockDataService {
  if (!mockDataService) {
    mockDataService = new MockDataService();
  }
  return mockDataService;
}
