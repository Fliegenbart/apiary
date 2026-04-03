import { pgTable, text, serial, timestamp, integer, real, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const hivesTable = pgTable("hives", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  location: text("location").notNull(),
  strength: text("strength").notNull().default("mittel"),
  status: text("status").notNull().default("aktiv"),
  lastInspection: timestamp("last_inspection", { withTimezone: true }),
  notes: text("notes"),
  weight: real("weight"),
  temperature: real("temperature"),
  humidity: real("humidity"),
  siteType: text("site_type"),
  sunExposure: text("sun_exposure"),
  windProtection: text("wind_protection"),
  waterSource: text("water_source"),
  sensitiveArea: text("sensitive_area"),
  neighborNotes: text("neighbor_notes"),
  siteDescription: text("site_description"),
  publicCardEnabled: boolean("public_card_enabled").notNull().default(false),
  publicCardTitle: text("public_card_title"),
  publicCardBody: text("public_card_body"),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertHiveSchema = createInsertSchema(hivesTable).omit({ id: true, createdAt: true });
export type InsertHive = z.infer<typeof insertHiveSchema>;
export type Hive = typeof hivesTable.$inferSelect;
