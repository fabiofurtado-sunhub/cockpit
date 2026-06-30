-- ============================================================
-- BI Sales Dashboard — criação das tabelas no Supabase
-- ------------------------------------------------------------
-- Como usar:
--   1. Abra seu projeto no Supabase
--   2. Menu lateral -> SQL Editor -> New query
--   3. Cole TODO este arquivo e clique em "Run"
-- Pode rodar mais de uma vez sem problema (IF NOT EXISTS).
-- ============================================================

CREATE TABLE IF NOT EXISTS "periods" (
	"id" serial PRIMARY KEY NOT NULL,
	"key" text NOT NULL,
	"label" text NOT NULL,
	"month" integer NOT NULL,
	"year" integer NOT NULL,
	"meta_recebido" numeric,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "periods_key_unique" UNIQUE("key")
);

CREATE TABLE IF NOT EXISTS "deals" (
	"id" serial PRIMARY KEY NOT NULL,
	"period_id" integer NOT NULL,
	"external_id" text,
	"cliente" text,
	"titulo" text,
	"responsavel" text,
	"origem" text,
	"estagio" text,
	"temperatura" text,
	"produto" text,
	"status" text NOT NULL,
	"entrada_imediata" numeric,
	"mrr" numeric,
	"vgv" numeric,
	"motivo_perda" text,
	"data_criacao" date,
	"data_termino" date,
	"source_file" text
);

CREATE TABLE IF NOT EXISTS "activities" (
	"id" serial PRIMARY KEY NOT NULL,
	"period_id" integer NOT NULL,
	"closer" text,
	"tipo" text,
	"data" date,
	"quantidade" integer DEFAULT 1 NOT NULL,
	"duracao_min" numeric,
	"source_file" text
);

CREATE TABLE IF NOT EXISTS "financial_entries" (
	"id" serial PRIMARY KEY NOT NULL,
	"period_id" integer NOT NULL,
	"cliente" text,
	"produto" text,
	"responsavel" text,
	"origem" text,
	"categoria" text,
	"valor_recebido" numeric,
	"mrr" numeric,
	"data" date,
	"source_file" text
);

CREATE TABLE IF NOT EXISTS "raw_uploads" (
	"id" serial PRIMARY KEY NOT NULL,
	"period_id" integer NOT NULL,
	"file_name" text NOT NULL,
	"file_type" text NOT NULL,
	"row_count" integer NOT NULL,
	"columns" jsonb,
	"rows" jsonb,
	"uploaded_at" timestamp DEFAULT now() NOT NULL
);

DO $$ BEGIN
 ALTER TABLE "deals" ADD CONSTRAINT "deals_period_id_periods_id_fk" FOREIGN KEY ("period_id") REFERENCES "public"."periods"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
 ALTER TABLE "activities" ADD CONSTRAINT "activities_period_id_periods_id_fk" FOREIGN KEY ("period_id") REFERENCES "public"."periods"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
 ALTER TABLE "financial_entries" ADD CONSTRAINT "financial_entries_period_id_periods_id_fk" FOREIGN KEY ("period_id") REFERENCES "public"."periods"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
 ALTER TABLE "raw_uploads" ADD CONSTRAINT "raw_uploads_period_id_periods_id_fk" FOREIGN KEY ("period_id") REFERENCES "public"."periods"("id") ON DELETE cascade ON UPDATE no action;
EXCEPTION WHEN duplicate_object THEN null; END $$;

CREATE INDEX IF NOT EXISTS "deals_period_idx" ON "deals" USING btree ("period_id");
CREATE INDEX IF NOT EXISTS "deals_status_idx" ON "deals" USING btree ("status");
CREATE INDEX IF NOT EXISTS "activities_period_idx" ON "activities" USING btree ("period_id");
CREATE INDEX IF NOT EXISTS "activities_closer_idx" ON "activities" USING btree ("closer");
CREATE INDEX IF NOT EXISTS "financial_period_idx" ON "financial_entries" USING btree ("period_id");
CREATE INDEX IF NOT EXISTS "raw_uploads_period_idx" ON "raw_uploads" USING btree ("period_id");
