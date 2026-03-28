import { and, eq } from "drizzle-orm";
import type { Request, Response } from "express";
import { db, hivesTable, hiveMembersTable, type Hive, type User } from "@workspace/db";

export type HiveRole = "viewer" | "editor" | "admin" | "owner";

const HIVE_ROLE_RANK: Record<HiveRole, number> = {
  viewer: 0,
  editor: 1,
  admin: 2,
  owner: 3,
};

export type HiveAccess = {
  hive: Hive;
  role: HiveRole;
  isOwner: boolean;
};

export function normalizeHiveRole(role: unknown): HiveRole | null {
  if (role === "viewer" || role === "editor" || role === "admin" || role === "owner") {
    return role;
  }

  return null;
}

export function hasHiveRole(role: HiveRole, minimumRole: HiveRole): boolean {
  return HIVE_ROLE_RANK[role] >= HIVE_ROLE_RANK[minimumRole];
}

export async function requireRequestUser(req: Request, res: Response): Promise<User | null> {
  if (!req.user) {
    res.status(401).json({ error: "Nicht authentifiziert" });
    return null;
  }

  return req.user;
}

export async function resolveHiveAccess(
  hiveId: number,
  userId: number,
): Promise<HiveAccess | null> {
  const [hive] = await db.select().from(hivesTable).where(eq(hivesTable.id, hiveId));
  if (!hive) return null;

  if (hive.userId === userId) {
    return { hive, role: "owner", isOwner: true };
  }

  const [member] = await db
    .select()
    .from(hiveMembersTable)
    .where(and(eq(hiveMembersTable.hiveId, hiveId), eq(hiveMembersTable.userId, userId)));

  const role = normalizeHiveRole(member?.role);
  if (!role) return null;

  return { hive, role, isOwner: false };
}

export async function requireHiveAccess(
  req: Request,
  res: Response,
  hiveId: number,
  minimumRole: HiveRole = "viewer",
): Promise<HiveAccess | null> {
  const user = await requireRequestUser(req, res);
  if (!user) return null;

  const access = await resolveHiveAccess(hiveId, user.id);
  if (!access) {
    res.status(404).json({ error: "Volk nicht gefunden" });
    return null;
  }

  if (!hasHiveRole(access.role, minimumRole)) {
    res.status(403).json({ error: "Keine Berechtigung für dieses Volk" });
    return null;
  }

  return access;
}
