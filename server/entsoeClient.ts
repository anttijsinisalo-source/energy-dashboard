import axios from 'axios';
import { parseStringPromise } from 'xml2js';

const ENTSOE_API_BASE = 'https://web-api.tp.entsoe.eu/api';

// Finland bidding zone code
const FINLAND_DOMAIN = '10YFI-1--------U';

export interface EntsoeTimeSeries {
  timestamp: Date;
  value: number;
  unit?: string;
}

export interface EntsoeGenerationByType {
  [key: string]: EntsoeTimeSeries[];
}

/**
 * ENTSO-E Transparency Platform API Client
 * Requires API key (security token)
 */
export class EntsoeClient {
  private apiKey: string;

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  /**
   * Format date for ENTSO-E API (YYYYMMDDHHmm format)
   */
  private formatDateTime(date: Date): string {
    const year = date.getUTCFullYear();
    const month = String(date.getUTCMonth() + 1).padStart(2, '0');
    const day = String(date.getUTCDate()).padStart(2, '0');
    const hours = String(date.getUTCHours()).padStart(2, '0');
    const minutes = String(date.getUTCMinutes()).padStart(2, '0');
    return `${year}${month}${day}${hours}${minutes}`;
  }

  /**
   * Parse XML response from ENTSO-E API
   */
  private async parseXmlResponse(xml: string): Promise<any> {
    try {
      return await parseStringPromise(xml, {
        explicitArray: false,
        mergeAttrs: true,
      });
    } catch (error) {
      console.error('[ENTSO-E] XML parsing error:', error);
      throw error;
    }
  }

  /**
   * Generic method to fetch data from ENTSO-E API
   */
  private async fetchData(
    documentType: string,
    processType: string,
    startTime: Date,
    endTime: Date,
    additionalParams: Record<string, string> = {}
  ): Promise<string> {
    try {
      const params = {
        securityToken: this.apiKey,
        documentType,
        processType,
        in_Domain: FINLAND_DOMAIN,
        out_Domain: FINLAND_DOMAIN,
        periodStart: this.formatDateTime(startTime),
        periodEnd: this.formatDateTime(endTime),
        ...additionalParams,
      };

      const response = await axios.get(ENTSOE_API_BASE, {
        params,
        headers: {
          'Content-Type': 'application/xml',
        },
      });

      return response.data;
    } catch (error) {
      console.error('[ENTSO-E] API request error:', error);
      throw error;
    }
  }

  /**
   * Get actual generation per production type
   * Document type: A75 (Actual generation per type)
   * Process type: A16 (Realised)
   */
  async getActualGenerationPerType(
    startTime: Date,
    endTime: Date
  ): Promise<EntsoeGenerationByType> {
    const xml = await this.fetchData('A75', 'A16', startTime, endTime);
    const parsed = await this.parseXmlResponse(xml);

    const generationByType: EntsoeGenerationByType = {};

    // Parse the XML structure to extract generation data
    // ENTSO-E returns TimeSeries elements with production type and values
    if (parsed?.GL_MarketDocument?.TimeSeries) {
      const timeSeries = Array.isArray(parsed.GL_MarketDocument.TimeSeries)
        ? parsed.GL_MarketDocument.TimeSeries
        : [parsed.GL_MarketDocument.TimeSeries];

      for (const series of timeSeries) {
        const productionType = series.MktPSRType?.psrType || 'Unknown';
        const points = Array.isArray(series.Period?.Point)
          ? series.Period.Point
          : [series.Period?.Point].filter(Boolean);

        const timeSeriesData: EntsoeTimeSeries[] = points.map((point: any) => ({
          timestamp: new Date(series.Period.timeInterval.start),
          value: parseFloat(point.quantity),
          unit: series.quantity_Measure_Unit?.name || 'MW',
        }));

        generationByType[productionType] = timeSeriesData;
      }
    }

    return generationByType;
  }

  /**
   * Get day-ahead generation forecast for wind and solar
   * Document type: A69 (Generation forecast - wind and solar)
   * Process type: A01 (Day ahead)
   */
  async getWindSolarForecast(
    startTime: Date,
    endTime: Date
  ): Promise<EntsoeGenerationByType> {
    const xml = await this.fetchData('A69', 'A01', startTime, endTime);
    const parsed = await this.parseXmlResponse(xml);

    const forecastByType: EntsoeGenerationByType = {};

    if (parsed?.GL_MarketDocument?.TimeSeries) {
      const timeSeries = Array.isArray(parsed.GL_MarketDocument.TimeSeries)
        ? parsed.GL_MarketDocument.TimeSeries
        : [parsed.GL_MarketDocument.TimeSeries];

      for (const series of timeSeries) {
        const productionType = series.MktPSRType?.psrType || 'Unknown';
        const points = Array.isArray(series.Period?.Point)
          ? series.Period.Point
          : [series.Period?.Point].filter(Boolean);

        const timeSeriesData: EntsoeTimeSeries[] = points.map((point: any) => ({
          timestamp: new Date(series.Period.timeInterval.start),
          value: parseFloat(point.quantity),
          unit: 'MW',
        }));

        forecastByType[productionType] = timeSeriesData;
      }
    }

    return forecastByType;
  }

  /**
   * Get actual total load
   * Document type: A65 (System total load)
   * Process type: A16 (Realised)
   */
  async getActualLoad(startTime: Date, endTime: Date): Promise<EntsoeTimeSeries[]> {
    const xml = await this.fetchData('A65', 'A16', startTime, endTime, { out_Domain: FINLAND_DOMAIN });
    const parsed = await this.parseXmlResponse(xml);

    const loadData: EntsoeTimeSeries[] = [];

    if (parsed?.GL_MarketDocument?.TimeSeries) {
      const timeSeries = Array.isArray(parsed.GL_MarketDocument.TimeSeries)
        ? parsed.GL_MarketDocument.TimeSeries
        : [parsed.GL_MarketDocument.TimeSeries];

      for (const series of timeSeries) {
        const points = Array.isArray(series.Period?.Point)
          ? series.Period.Point
          : [series.Period?.Point].filter(Boolean);

        const seriesData: EntsoeTimeSeries[] = points.map((point: any) => ({
          timestamp: new Date(series.Period.timeInterval.start),
          value: parseFloat(point.quantity),
          unit: 'MW',
        }));

        loadData.push(...seriesData);
      }
    }

    return loadData;
  }
}

// Singleton instance
let entsoeClient: EntsoeClient | null = null;

export function getEntsoeClient(): EntsoeClient {
  if (!entsoeClient) {
    const apiKey = process.env.ENTSOE_API_KEY;
    if (!apiKey) {
      throw new Error('ENTSOE_API_KEY environment variable is not set');
    }
    entsoeClient = new EntsoeClient(apiKey);
  }
  return entsoeClient;
}
