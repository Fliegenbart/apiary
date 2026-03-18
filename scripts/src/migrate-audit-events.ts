import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { pool } from "@workspace/db";

async function migrate() {
  const migrationPath = fileURLToPath(new URL("../../lib/db/migrations/0001_audit_events.sql", import.meta.url));
  const migrationSql = await readFile(migrationPath, "utf8");

  console.log("Applying audit_events migration...");
  await pool.query(migrationSql);
  console.log("Migration complete.");
}

migrate().catch((error) => {
  console.error("Migration failed:", error);
  process.exit(1);
});
