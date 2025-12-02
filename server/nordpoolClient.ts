import axios from 'axios';

const NORDPOOL_API_BASE = 'https://data.nordpoolgroup.com/auction/day-ahead/prices';

export interface NordPoolPrice {
  deliveryStart: string;
  deliveryEnd: string;
  value: number;
  unit: string;
}

export interface NordPoolResponse {
  data: NordPoolPrice[];
  currency: string;
  updatedAt: string;
}

/**
 * Nord Pool API Client
 * No authentication required for public price data
 * Provides 15-minute resolution day-ahead prices
 */
export class NordPoolClient {
  /**
   * Get day-ahead prices for Finland
   * @param deliveryDate Date in YYYY-MM-DD format, or 'latest' for current day
   * @param currency Currency code (default: EUR)
   * @param deliveryArea Delivery area code (default: FI for Finland)
   */
  async getDayAheadPrices(
    deliveryDate: string = 'latest',
    currency: string = 'EUR',
    deliveryArea: string = 'FI'
  ): Promise<NordPoolPrice[]> {
    try {
      const response = await axios.get<NordPoolResponse>(NORDPOOL_API_BASE, {
        params: {
          deliveryDate,
          currency,
          aggregation: 'DeliveryPeriod', // 15-minute resolution
          deliveryAreas: deliveryArea,
        },
      });

      return response.data.data || [];
    } catch (error) {
      console.error('[NordPool] Error fetching day-ahead prices:', error);
      throw error;
    }
  }

  /**
   * Get prices for a specific date
   */
  async getPricesForDate(date: Date): Promise<NordPoolPrice[]> {
    const dateStr = date.toISOString().split('T')[0]; // YYYY-MM-DD
    return this.getDayAheadPrices(dateStr);
  }

  /**
   * Get prices for today
   */
  async getTodayPrices(): Promise<NordPoolPrice[]> {
    return this.getDayAheadPrices('latest');
  }

  /**
   * Get prices for tomorrow (if available)
   */
  async getTomorrowPrices(): Promise<NordPoolPrice[]> {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return this.getPricesForDate(tomorrow);
  }

  /**
   * Get prices for a date range
   */
  async getPricesForRange(startDate: Date, endDate: Date): Promise<NordPoolPrice[]> {
    const prices: NordPoolPrice[] = [];
    const currentDate = new Date(startDate);

    while (currentDate <= endDate) {
      try {
        const dayPrices = await this.getPricesForDate(new Date(currentDate));
        prices.push(...dayPrices);
      } catch (error) {
        console.error(`[NordPool] Failed to fetch prices for ${currentDate.toISOString()}:`, error);
      }
      currentDate.setDate(currentDate.getDate() + 1);
    }

    return prices;
  }
}

// Singleton instance
let nordPoolClient: NordPoolClient | null = null;

export function getNordPoolClient(): NordPoolClient {
  if (!nordPoolClient) {
    nordPoolClient = new NordPoolClient();
  }
  return nordPoolClient;
}
