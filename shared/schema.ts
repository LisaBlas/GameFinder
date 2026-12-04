import { pgTable, text, serial, jsonb, timestamp, numeric } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export type CachedGame = {
  id: number;
  name: string;
  cover?: string;
  rating?: number;
  summary?: string;
  steamId?: string;
  developer?: string;
  year?: number;
  genres?: string[];
  /** Game modes and player perspectives, e.g. "Single player", "Third person". */
  modes?: string[];
  /** Current platforms, short labels in the app's order (e.g. "PC", "PlayStation 5"). */
  platforms?: string[];
};

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const seoPageCache = pgTable("seo_page_cache", {
  slug: text("slug").primaryKey(),
  games: jsonb("games").notNull().$type<CachedGame[]>(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const kinguinOffers = pgTable("kinguin_offers", {
  steamId: text("steam_id").primaryKey(),
  priceEur: numeric("price_eur", { precision: 10, scale: 2 }).notNull(),
  url: text("url").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
