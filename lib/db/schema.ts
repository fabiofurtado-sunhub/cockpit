import {
  pgTable,
  serial,
  text,
  integer,
  numeric,
  timestamp,
  date,
  jsonb,
  index,
} from "drizzle-orm/pg-core";

// ============================================================
// PERIODS — one row per month of data (e.g. "2026-05")
// Every uploaded record is tied to a period so the dashboard
// can compare months and build historical series (MRR, etc.).
// ============================================================
export const periods = pgTable("periods", {
  id: serial("id").primaryKey(),
  // canonical key "YYYY-MM" — unique per month
  key: text("key").notNull().unique(),
  label: text("label").notNull(), // e.g. "Maio 2026"
  month: integer("month").notNull(), // 1-12
  year: integer("year").notNull(),
  metaRecebido: numeric("meta_recebido"), // optional revenue goal for the month
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// ============================================================
// DEALS — unified table for every lead/negócio across stages.
// status differentiates the source file:
//   criado    -> "Criados Esse mes"
//   aberto    -> "Negócios em aberto" (pipeline)
//   proposta  -> "Propostas do mes"
//   perdido   -> "Negócios perdidos do mes"
//   ganho     -> won (derived / financeiro)
// ============================================================
export const deals = pgTable(
  "deals",
  {
    id: serial("id").primaryKey(),
    periodId: integer("period_id")
      .notNull()
      .references(() => periods.id, { onDelete: "cascade" }),
    externalId: text("external_id"), // id from the source CRM, if any
    cliente: text("cliente"),
    titulo: text("titulo"),
    responsavel: text("responsavel"),
    origem: text("origem"),
    estagio: text("estagio"),
    temperatura: text("temperatura"), // Quente | Morno | Frio | Blank
    produto: text("produto"),
    status: text("status").notNull(), // criado | aberto | proposta | perdido | ganho
    entradaImediata: numeric("entrada_imediata"),
    mrr: numeric("mrr"),
    vgv: numeric("vgv"),
    motivoPerda: text("motivo_perda"),
    dataCriacao: date("data_criacao"),
    dataTermino: date("data_termino"),
    sourceFile: text("source_file"),
  },
  (t) => ({
    periodIdx: index("deals_period_idx").on(t.periodId),
    statusIdx: index("deals_status_idx").on(t.status),
  }),
);

// ============================================================
// ACTIVITIES — closers' activity (call_reports.csv + Registros
// de interação). One row per activity record (or aggregated).
// ============================================================
export const activities = pgTable(
  "activities",
  {
    id: serial("id").primaryKey(),
    periodId: integer("period_id")
      .notNull()
      .references(() => periods.id, { onDelete: "cascade" }),
    closer: text("closer"),
    tipo: text("tipo"), // Telefone | WhatsApp | Conferência | Reunião | ...
    data: date("data"),
    quantidade: integer("quantidade").default(1).notNull(),
    duracaoMin: numeric("duracao_min"),
    sourceFile: text("source_file"),
  },
  (t) => ({
    periodIdx: index("activities_period_idx").on(t.periodId),
    closerIdx: index("activities_closer_idx").on(t.closer),
  }),
);

// ============================================================
// FINANCIAL ENTRIES — received revenue / MRR booked in the
// month (01 - CONTROLE VENDAS - FINANCEIRO). Drives the
// "Recebido", "Ticket Médio" and MRR-by-X charts.
// ============================================================
export const financialEntries = pgTable(
  "financial_entries",
  {
    id: serial("id").primaryKey(),
    periodId: integer("period_id")
      .notNull()
      .references(() => periods.id, { onDelete: "cascade" }),
    cliente: text("cliente"),
    produto: text("produto"),
    responsavel: text("responsavel"),
    origem: text("origem"),
    categoria: text("categoria"), // IA | MKT | ...
    valorRecebido: numeric("valor_recebido"),
    mrr: numeric("mrr"),
    data: date("data"),
    sourceFile: text("source_file"),
  },
  (t) => ({
    periodIdx: index("financial_period_idx").on(t.periodId),
  }),
);

// ============================================================
// RAW UPLOADS — keeps the raw parsed rows of every uploaded
// file as JSONB. Safety net: nothing is ever lost even if a
// column isn't mapped into a typed table yet.
// ============================================================
export const rawUploads = pgTable(
  "raw_uploads",
  {
    id: serial("id").primaryKey(),
    periodId: integer("period_id")
      .notNull()
      .references(() => periods.id, { onDelete: "cascade" }),
    fileName: text("file_name").notNull(),
    fileType: text("file_type").notNull(), // classified type (criados, aberto, ...)
    rowCount: integer("row_count").notNull(),
    columns: jsonb("columns").$type<string[]>(),
    rows: jsonb("rows").$type<Record<string, unknown>[]>(),
    uploadedAt: timestamp("uploaded_at").defaultNow().notNull(),
  },
  (t) => ({
    periodIdx: index("raw_uploads_period_idx").on(t.periodId),
  }),
);

export type Period = typeof periods.$inferSelect;
export type NewPeriod = typeof periods.$inferInsert;
export type Deal = typeof deals.$inferSelect;
export type NewDeal = typeof deals.$inferInsert;
export type Activity = typeof activities.$inferSelect;
export type NewActivity = typeof activities.$inferInsert;
export type FinancialEntry = typeof financialEntries.$inferSelect;
export type NewFinancialEntry = typeof financialEntries.$inferInsert;
export type RawUpload = typeof rawUploads.$inferSelect;
export type NewRawUpload = typeof rawUploads.$inferInsert;
