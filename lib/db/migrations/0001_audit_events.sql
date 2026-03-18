CREATE TABLE IF NOT EXISTS "audit_events" (
  "id" serial PRIMARY KEY NOT NULL,
  "actor_user_id" integer,
  "hive_id" integer,
  "action" text NOT NULL,
  "entity_type" text NOT NULL,
  "entity_id" text,
  "metadata" jsonb NOT NULL DEFAULT '{}'::jsonb,
  "ip_address" text,
  "user_agent" text,
  "created_at" timestamp with time zone NOT NULL DEFAULT now(),
  CONSTRAINT "audit_events_actor_user_id_users_id_fk"
    FOREIGN KEY ("actor_user_id") REFERENCES "users"("id") ON DELETE SET NULL,
  CONSTRAINT "audit_events_hive_id_hives_id_fk"
    FOREIGN KEY ("hive_id") REFERENCES "hives"("id") ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS "audit_events_hive_id_idx" ON "audit_events" ("hive_id");
CREATE INDEX IF NOT EXISTS "audit_events_actor_user_id_idx" ON "audit_events" ("actor_user_id");
CREATE INDEX IF NOT EXISTS "audit_events_created_at_idx" ON "audit_events" ("created_at" DESC);
