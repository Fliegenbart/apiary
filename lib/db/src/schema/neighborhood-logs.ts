import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { hivesTable } from "./hives";
import { usersTable } from "./users";

export const neighborhoodLogsTable = pgTable("neighborhood_logs", {
  id: serial("id").primaryKey(),
  hiveId: integer("hive_id").notNull().references(() => hivesTable.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertNeighborhoodLogSchema = createInsertSchema(neighborhoodLogsTable).omit({
  id: true,
  createdAt: true,
});

export type InsertNeighborhoodLog = z.infer<typeof insertNeighborhoodLogSchema>;
export type NeighborhoodLog = typeof neighborhoodLogsTable.$inferSelect;
