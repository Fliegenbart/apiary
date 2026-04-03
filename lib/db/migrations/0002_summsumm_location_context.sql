ALTER TABLE "hives"
  ADD COLUMN IF NOT EXISTS "site_type" text,
  ADD COLUMN IF NOT EXISTS "sun_exposure" text,
  ADD COLUMN IF NOT EXISTS "wind_protection" text,
  ADD COLUMN IF NOT EXISTS "water_source" text,
  ADD COLUMN IF NOT EXISTS "sensitive_area" text,
  ADD COLUMN IF NOT EXISTS "neighbor_notes" text,
  ADD COLUMN IF NOT EXISTS "site_description" text,
  ADD COLUMN IF NOT EXISTS "public_card_enabled" boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS "public_card_title" text,
  ADD COLUMN IF NOT EXISTS "public_card_body" text;

CREATE TABLE IF NOT EXISTS "neighborhood_logs" (
  "id" serial PRIMARY KEY NOT NULL,
  "hive_id" integer NOT NULL,
  "user_id" integer NOT NULL,
  "kind" text NOT NULL,
  "title" text NOT NULL,
  "content" text NOT NULL,
  "created_at" timestamp with time zone DEFAULT now() NOT NULL,
  CONSTRAINT "neighborhood_logs_hive_id_hives_id_fk"
    FOREIGN KEY ("hive_id") REFERENCES "hives"("id") ON DELETE cascade,
  CONSTRAINT "neighborhood_logs_user_id_users_id_fk"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE cascade
);

CREATE INDEX IF NOT EXISTS "neighborhood_logs_hive_id_idx"
  ON "neighborhood_logs" ("hive_id");
