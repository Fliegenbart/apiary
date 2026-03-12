import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { hivesTable } from "./hives";

export const queenHistoryTable = pgTable("queen_history", {
  id: serial("id").primaryKey(),
  hiveId: integer("hive_id").notNull().references(() => hivesTable.id, { onDelete: "cascade" }),
  queenName: text("queen_name"),
  breed: text("breed"),
  color: text("color"),
  introduced: timestamp("introduced", { withTimezone: true }).notNull(),
  status: text("status").notNull().default("aktiv"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertQueenHistorySchema = createInsertSchema(queenHistoryTable).omit({ id: true, createdAt: true });
export type InsertQueenHistory = z.infer<typeof insertQueenHistorySchema>;
export type QueenHistory = typeof queenHistoryTable.$inferSelect;
