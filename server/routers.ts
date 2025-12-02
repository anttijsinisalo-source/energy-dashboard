import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { getMockDataService } from "./mockDataService";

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

  demo: router({
    // Get current energy mix
    getEnergyMix: publicProcedure.query(() => {
      const service = getMockDataService();
      return service.generateEnergyMix();
    }),

    // Get 24-hour price and emissions data
    getPriceEmissions: publicProcedure.query(() => {
      const service = getMockDataService();
      return service.generate24HourPriceEmissions();
    }),

    // Get current charging index
    getChargingIndex: publicProcedure.query(() => {
      const service = getMockDataService();
      return service.generateChargingIndex();
    }),

    // Get 24-hour charging index forecast
    getChargingIndexForecast: publicProcedure.query(() => {
      const service = getMockDataService();
      return service.generate24HourChargingIndex();
    }),

    // Get current grid flexibility
    getGridFlexibility: publicProcedure.query(() => {
      const service = getMockDataService();
      return service.generateGridFlexibility();
    }),

    // Get 24-hour grid flexibility data
    getGridFlexibilityHistory: publicProcedure.query(() => {
      const service = getMockDataService();
      return service.generate24HourGridFlexibility();
    }),
  }),
});

export type AppRouter = typeof appRouter;
