import { pgTable, text, serial, timestamp, integer, real } from "drizzle-orm/pg-core";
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
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertHiveSchema = createInsertSchema(hivesTable).omit({ id: true, createdAt: true });
export type InsertHive = z.infer<typeof insertHiveSchema>;
export type Hive = typeof hivesTable.$inferSelect;
