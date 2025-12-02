import { describe, expect, it } from "vitest";
import { getFingridClient } from "./fingridClient";
import { getNordPoolClient } from "./nordpoolClient";
import { getEntsoeClient } from "./entsoeClient";

describe("API Credentials Validation", () => {
  it("should validate Fingrid API key by fetching wind power data", async () => {
    const client = getFingridClient();
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

    // Fetch a small amount of recent data
    const data = await client.getWindPowerActual(oneHourAgo, now);

    // Verify we got valid data
    expect(data).toBeDefined();
    expect(Array.isArray(data)).toBe(true);
    
    // If data is available, check structure
    if (data.length > 0) {
      expect(data[0]).toHaveProperty('startTime');
      expect(data[0]).toHaveProperty('value');
      expect(typeof data[0]!.value).toBe('number');
    }
  }, 30000); // 30 second timeout

  it("should validate Nord Pool API by fetching latest prices", async () => {
    const client = getNordPoolClient();

    // Fetch today's prices
    const data = await client.getTodayPrices();

    // Verify we got valid data
    expect(data).toBeDefined();
    expect(Array.isArray(data)).toBe(true);
    
    // Nord Pool should have data
    if (data.length > 0) {
      expect(data[0]).toHaveProperty('deliveryStart');
      expect(data[0]).toHaveProperty('value');
      expect(typeof data[0]!.value).toBe('number');
    }
  }, 30000);

  it("should validate ENTSO-E API key by fetching load data", async () => {
    const client = getEntsoeClient();
    const now = new Date();
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);

    // Fetch recent load data
    const data = await client.getActualLoad(twoHoursAgo, now);

    // Verify we got valid data
    expect(data).toBeDefined();
    expect(Array.isArray(data)).toBe(true);
    
    // If data is available, check structure
    if (data.length > 0) {
      expect(data[0]).toHaveProperty('timestamp');
      expect(data[0]).toHaveProperty('value');
      expect(typeof data[0]!.value).toBe('number');
    }
  }, 30000);
});
