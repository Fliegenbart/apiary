import type { Request } from "express";
import { db, auditEventsTable } from "@workspace/db";
import type { InsertAuditEvent } from "@workspace/db";

export type AuditEventInput = Omit<InsertAuditEvent, "ipAddress" | "userAgent" | "entityId"> & {
  entityId?: string | number | null;
  req?: Request;
};

export async function recordAuditEvent(input: AuditEventInput): Promise<void> {
  try {
    const values: InsertAuditEvent = {
      actorUserId: input.actorUserId ?? null,
      hiveId: input.hiveId ?? null,
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId == null ? null : String(input.entityId),
      metadata: input.metadata ?? {},
      ipAddress: input.req?.ip ?? null,
      userAgent: input.req?.get("user-agent") ?? null,
    };

    await db.insert(auditEventsTable).values(values);
  } catch {
    // Audit logging must never block the primary action path.
  }
}
