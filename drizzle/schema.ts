import { int, mysqlEnum, mysqlTable, text, timestamp, varchar, float, index } from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Energy price data cache from Nord Pool and Fingrid
 */
export const energyPrices = mysqlTable("energy_prices", {
  id: int("id").autoincrement().primaryKey(),
  timestamp: timestamp("timestamp").notNull(),
  source: varchar("source", { length: 32 }).notNull(), // 'nordpool' or 'fingrid'
  priceType: varchar("price_type", { length: 64 }).notNull(), // 'day_ahead', 'imbalance', etc.
  priceEurMwh: float("price_eur_mwh").notNull(),
  deliveryArea: varchar("delivery_area", { length: 16 }).default("FI"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  timestampIdx: index("timestamp_idx").on(table.timestamp),
  sourceIdx: index("source_idx").on(table.source),
}));

export type EnergyPrice = typeof energyPrices.$inferSelect;
export type InsertEnergyPrice = typeof energyPrices.$inferInsert;

/**
 * Generation data cache from Fingrid and ENTSO-E
 */
export const generationData = mysqlTable("generation_data", {
  id: int("id").autoincrement().primaryKey(),
  timestamp: timestamp("timestamp").notNull(),
  source: varchar("source", { length: 32 }).notNull(), // 'fingrid' or 'entsoe'
  generationType: varchar("generation_type", { length: 64 }).notNull(), // 'wind', 'solar', 'hydro', 'nuclear', 'fossil'
  generationMw: float("generation_mw").notNull(),
  isForecast: int("is_forecast").default(0).notNull(), // 0 = actual, 1 = forecast
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  timestampIdx: index("timestamp_idx").on(table.timestamp),
  typeIdx: index("type_idx").on(table.generationType),
}));

export type GenerationData = typeof generationData.$inferSelect;
export type InsertGenerationData = typeof generationData.$inferInsert;

/**
 * Grid load and consumption data
 */
export const gridLoad = mysqlTable("grid_load", {
  id: int("id").autoincrement().primaryKey(),
  timestamp: timestamp("timestamp").notNull(),
  loadMw: float("load_mw").notNull(),
  capacityMw: float("capacity_mw"),
  source: varchar("source", { length: 32 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  timestampIdx: index("timestamp_idx").on(table.timestamp),
}));

export type GridLoad = typeof gridLoad.$inferSelect;
export type InsertGridLoad = typeof gridLoad.$inferInsert;

/**
 * Grid stability metrics (FCR prices, imbalance volumes)
 */
export const gridStability = mysqlTable("grid_stability", {
  id: int("id").autoincrement().primaryKey(),
  timestamp: timestamp("timestamp").notNull(),
  fcrPriceEurMw: float("fcr_price_eur_mw"),
  imbalanceVolumeMw: float("imbalance_volume_mw"),
  source: varchar("source", { length: 32 }).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  timestampIdx: index("timestamp_idx").on(table.timestamp),
}));

export type GridStability = typeof gridStability.$inferSelect;
export type InsertGridStability = typeof gridStability.$inferInsert;

/**
 * Calculated EV charging index values
 */
export const chargingIndex = mysqlTable("charging_index", {
  id: int("id").autoincrement().primaryKey(),
  timestamp: timestamp("timestamp").notNull(),
  overallIndex: float("overall_index").notNull(),
  priceScore: float("price_score").notNull(),
  renewableScore: float("renewable_score").notNull(),
  loadScore: float("load_score").notNull(),
  stabilityScore: float("stability_score").notNull(),
  recommendation: varchar("recommendation", { length: 32 }).notNull(), // 'optimal', 'good', 'moderate', 'fair', 'poor'
  isForecast: int("is_forecast").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => ({
  timestampIdx: index("timestamp_idx").on(table.timestamp),
  indexIdx: index("index_idx").on(table.overallIndex),
}));

export type ChargingIndex = typeof chargingIndex.$inferSelect;
export type InsertChargingIndex = typeof chargingIndex.$inferInsert;

/**
 * User preferences for charging optimization
 */
export const userPreferences = mysqlTable("user_preferences", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull().references(() => users.id),
  chargingDurationHours: float("charging_duration_hours").default(4),
  preferredChargingStart: varchar("preferred_charging_start", { length: 5 }), // HH:MM format
  preferredChargingEnd: varchar("preferred_charging_end", { length: 5 }), // HH:MM format
  minIndexThreshold: float("min_index_threshold").default(40),
  notificationsEnabled: int("notifications_enabled").default(1),
  updatedAt: timestamp("updated_at").defaultNow().onUpdateNow().notNull(),
}, (table) => ({
  userIdIdx: index("user_id_idx").on(table.userId),
}));

export type UserPreferences = typeof userPreferences.$inferSelect;
export type InsertUserPreferences = typeof userPreferences.$inferInsert;
