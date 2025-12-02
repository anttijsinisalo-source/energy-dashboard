import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { getEnergyDataService } from "./energyDataService";
import { getChargingIndexService } from "./chargingIndexService";
import { z } from "zod";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  energy: router({
    // Get current charging index and recommendation
    getCurrentIndex: publicProcedure.query(async () => {
      const service = getChargingIndexService();
      return await service.calculateCurrentIndex();
    }),

    // Get charging index history
    getIndexHistory: publicProcedure
      .input(z.object({ hours: z.number().default(24) }))
      .query(async ({ input }) => {
        const service = getChargingIndexService();
        return await service.getIndexHistory(input.hours);
      }),

    // Get optimal charging windows
    getOptimalWindows: publicProcedure
      .input(z.object({
        lookAheadHours: z.number().default(24),
        minWindowHours: z.number().default(2),
        maxWindows: z.number().default(3),
      }))
      .query(async ({ input }) => {
        const service = getChargingIndexService();
        return await service.findOptimalChargingWindows(
          input.lookAheadHours,
          input.minWindowHours,
          input.maxWindows
        );
      }),

    // Get latest energy prices
    getPrices: publicProcedure
      .input(z.object({ hours: z.number().default(24) }))
      .query(async ({ input }) => {
        const service = getEnergyDataService();
        return await service.getLatestPrices(input.hours);
      }),

    // Get latest generation data
    getGeneration: publicProcedure
      .input(z.object({ hours: z.number().default(24) }))
      .query(async ({ input }) => {
        const service = getEnergyDataService();
        return await service.getLatestGeneration(input.hours);
      }),

    // Get latest grid load
    getGridLoad: publicProcedure
      .input(z.object({ hours: z.number().default(24) }))
      .query(async ({ input }) => {
        const service = getEnergyDataService();
        return await service.getLatestGridLoad(input.hours);
      }),

    // Get latest stability metrics
    getStability: publicProcedure
      .input(z.object({ hours: z.number().default(24) }))
      .query(async ({ input }) => {
        const service = getEnergyDataService();
        return await service.getLatestStability(input.hours);
      }),

    // Trigger data update (admin/debug)
    updateData: publicProcedure.mutation(async () => {
      const energyService = getEnergyDataService();
      const indexService = getChargingIndexService();
      
      await energyService.updateAllData();
      await indexService.updateIndexCalculations();
      
      return { success: true, message: 'Data updated successfully' };
    }),
  }),
});

export type AppRouter = typeof appRouter;
