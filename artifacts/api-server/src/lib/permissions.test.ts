import assert from "node:assert/strict";
import test from "node:test";

process.env.DATABASE_URL ??= "postgres://localhost:5432/apiary-os-test";

const { hasHiveRole, normalizeHiveRole } = await import("./permissions");

test("normalizeHiveRole only accepts known roles", () => {
  assert.equal(normalizeHiveRole("viewer"), "viewer");
  assert.equal(normalizeHiveRole("editor"), "editor");
  assert.equal(normalizeHiveRole("admin"), "admin");
  assert.equal(normalizeHiveRole("owner"), "owner");
  assert.equal(normalizeHiveRole("superuser"), null);
});

test("hasHiveRole respects the role hierarchy", () => {
  assert.equal(hasHiveRole("owner", "viewer"), true);
  assert.equal(hasHiveRole("admin", "editor"), true);
  assert.equal(hasHiveRole("viewer", "editor"), false);
});
