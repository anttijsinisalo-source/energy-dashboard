import axios from 'axios';

const FINGRID_API_BASE = 'https://data.fingrid.fi/api';

export interface FingridDataPoint {
  startTime: string;
  endTime: string;
  value: number;
  datasetId: number;
}

export interface FingridResponse {
  data: FingridDataPoint[];
}

/**
 * Fingrid API Client
 * Requires API key in x-api-key header
 * Rate limits: 10 requests/minute, 10,000/day
 */
export class FingridClient {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  /**
   * Generic method to fetch data from Fingrid API
   */
  private async fetchData(
    datasetId: number,
    startTime?: Date,
    endTime?: Date
  ): Promise<FingridDataPoint[]> {
    try {
      const params: Record<string, string> = {};

      if (startTime) {
        params.startTime = startTime.toISOString();
      }
      if (endTime) {
        params.endTime = endTime.toISOString();
      }

      const response = await axios.get<FingridResponse>(`${FINGRID_API_BASE}/datasets/${datasetId}/data`, {
        headers: {
          'x-api-key': this.apiKey,
        },
        params,
      });

      return response.data.data || [];
    } catch (error) {
      console.error(`[Fingrid] Error fetching dataset ${datasetId}:`, error);
      throw error;
    }
  }

  /**
   * Get imbalance price (15-minute resolution)
   * Dataset ID: 209 (The price of consumption imbalance electricity)
   */
  async getImbalancePrice(startTime?: Date, endTime?: Date): Promise<FingridDataPoint[]> {
    return this.fetchData(209, startTime, endTime);
  }

  /**
   * Get wind power generation (real-time + forecast)
   * Dataset ID: 181 (Wind power generation forecast - updated every 15 minutes)
   */
  async getWindPowerForecast(startTime?: Date, endTime?: Date): Promise<FingridDataPoint[]> {
    return this.fetchData(181, startTime, endTime);
  }

  /**
   * Get wind power generation (real-time)
   * Dataset ID: 75 (Wind power generation - real-time data)
   */
  async getWindPowerActual(startTime?: Date, endTime?: Date): Promise<FingridDataPoint[]> {
    return this.fetchData(75, startTime, endTime);
  }

  /**
   * Get solar power generation (real-time)
   * Dataset ID: 247 (Solar power generation - real-time data)
   */
  async getSolarPowerActual(startTime?: Date, endTime?: Date): Promise<FingridDataPoint[]> {
    return this.fetchData(247, startTime, endTime);
  }

  /**
   * Get total electricity consumption
   * Dataset ID: 193 (Total electricity consumption in Finnish distribution networks)
   */
  async getTotalConsumption(startTime?: Date, endTime?: Date): Promise<FingridDataPoint[]> {
    return this.fetchData(193, startTime, endTime);
  }

  /**
   * Get FCR-D upward regulation prices
   * Dataset ID: 125 (Frequency Containment Reserve for Disturbances upwards regulation, hourly market prices)
   */
  async getFCRDPrices(startTime?: Date, endTime?: Date): Promise<FingridDataPoint[]> {
    return this.fetchData(125, startTime, endTime);
  }

  /**
   * Get nuclear power generation
   * Dataset ID: 188 (Nuclear power generation - real-time data)
   */
  async getNuclearPowerActual(startTime?: Date, endTime?: Date): Promise<FingridDataPoint[]> {
    return this.fetchData(188, startTime, endTime);
  }

  /**
   * Get hydro power generation
   * Dataset ID: 191 (Hydro power generation - real-time data)
   */
  async getHydroPowerActual(startTime?: Date, endTime?: Date): Promise<FingridDataPoint[]> {
    return this.fetchData(191, startTime, endTime);
  }
}

// Singleton instance
let fingridClient: FingridClient | null = null;

export function getFingridClient(): FingridClient {
  if (!fingridClient) {
    const apiKey = process.env.FINGRID_API_KEY;
    if (!apiKey) {
      throw new Error('FINGRID_API_KEY environment variable is not set');
    }
    fingridClient = new FingridClient(apiKey);
  }
  return fingridClient;
}
