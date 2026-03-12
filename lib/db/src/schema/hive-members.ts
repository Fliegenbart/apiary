import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { hivesTable } from "./hives";
import { usersTable } from "./users";

export const hiveMembersTable = pgTable("hive_members", {
  id: serial("id").primaryKey(),
  hiveId: integer("hive_id").notNull().references(() => hivesTable.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => usersTable.id, { onDelete: "cascade" }),
  role: text("role").notNull().default("viewer"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertHiveMemberSchema = createInsertSchema(hiveMembersTable).omit({ id: true, createdAt: true });
export type InsertHiveMember = z.infer<typeof insertHiveMemberSchema>;
export type HiveMember = typeof hiveMembersTable.$inferSelect;
