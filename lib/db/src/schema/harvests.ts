import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { hivesTable } from "./hives";
import { usersTable } from "./users";

export const harvestsTable = pgTable("harvests", {
  id: serial("id").primaryKey(),
  hiveId: integer("hive_id").notNull().references(() => hivesTable.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  amount: real("amount").notNull(),
  unit: text("unit").notNull().default("kg"),
  honeyType: text("honey_type"),
  quality: text("quality"),
  harvestDate: timestamp("harvest_date", { withTimezone: true }).notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertHarvestSchema = createInsertSchema(harvestsTable).omit({ id: true, createdAt: true });
export type InsertHarvest = z.infer<typeof insertHarvestSchema>;
export type Harvest = typeof harvestsTable.$inferSelect;
