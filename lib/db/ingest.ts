import { and, eq, inArray } from "drizzle-orm";
import { db, type Database } from "./client";
import {
  periods,
  deals,
  activities,
  financialEntries,
  rawUploads,
} from "./schema";
import { readBuffer } from "@/lib/parsers/read";
import {
  classifyFile,
  inferPeriodFromName,
  periodKey,
  periodLabel,
  type FileType,
} from "@/lib/parsers/classify";
import { mapRows } from "@/lib/parsers/map";

export interface IngestFileInput {
  fileName: string;
  buffer: Buffer;
}

export interface IngestFileResult {
  fileName: string;
  type: FileType;
  rows: number;
  deals: number;
  activities: number;
  financial: number;
  skipped?: boolean;
  reason?: string;
}

export interface IngestResult {
  period: { key: string; label: string; month: number; year: number };
  files: IngestFileResult[];
  totals: { deals: number; activities: number; financial: number };
}

const DEAL_STATUS_BY_TYPE: Partial<Record<FileType, string>> = {
  criados: "criado",
  aberto: "aberto",
  propostas: "proposta",
  perdidos: "perdido",
};

async function ensurePeriod(
  database: Database,
  month: number,
  year: number,
  metaRecebido?: number,
): Promise<number> {
  const key = periodKey(year, month);
  const label = periodLabel(year, month);
  const rows = await database
    .insert(periods)
    .values({
      key,
      label,
      month,
      year,
      metaRecebido: metaRecebido != null ? String(metaRecebido) : null,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: periods.key,
      set: { label, month, year, updatedAt: new Date() },
    })
    .returning({ id: periods.id });
  return rows[0].id;
}

async function chunkedInsert<T extends Record<string, unknown>>(
  database: Database,
  table: typeof deals | typeof activities | typeof financialEntries,
  values: T[],
) {
  const SIZE = 500;
  for (let i = 0; i < values.length; i += SIZE) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await database.insert(table as any).values(values.slice(i, i + SIZE) as any);
  }
}

/**
 * Ingest a batch of files for a single month into the DB.
 * Idempotent per period+domain: re-uploading the same file type
 * replaces that domain's data for the period (deals by status,
 * all activities when an activity file is present, financial when
 * the financeiro file is present).
 *
 * `forcedPeriod` overrides filename-based period inference (used
 * when the user explicitly picks month/year on the upload page).
 */
export async function ingestFiles(
  inputs: IngestFileInput[],
  forcedPeriod?: { month: number; year: number; metaRecebido?: number },
): Promise<IngestResult> {
  if (!db) throw new Error("DATABASE_URL não configurada — banco indisponível.");
  const database = db;

  // 1. Resolve the period
  let month = forcedPeriod?.month ?? null;
  let year = forcedPeriod?.year ?? null;
  if (!month || !year) {
    for (const f of inputs) {
      const inferred = inferPeriodFromName(f.fileName);
      if (inferred) {
        month = month ?? inferred.month;
        year = year ?? inferred.year;
        break;
      }
    }
  }
  if (!month || !year) {
    throw new Error(
      "Não foi possível identificar o mês/ano. Informe o período no upload.",
    );
  }

  const periodId = await ensurePeriod(database, month, year, forcedPeriod?.metaRecebido);

  // 2. Classify + parse
  const parsed = inputs.map((f) => {
    const type = classifyFile(f.fileName);
    const sheet = readBuffer(f.buffer);
    return { ...f, type, sheet };
  });

  // 3. Determine which domains to clear (idempotent re-upload)
  const dealStatusesToClear = new Set<string>();
  const activityTypesToClear = new Set<string>();
  let clearFinancial = false;
  const fileTypesPresent = new Set<FileType>();

  for (const p of parsed) {
    fileTypesPresent.add(p.type);
    const status = DEAL_STATUS_BY_TYPE[p.type];
    if (status) dealStatusesToClear.add(status);
    if (p.type === "call_reports" || p.type === "interacoes") activityTypesToClear.add(p.type);
    if (p.type === "financeiro") clearFinancial = true;
  }

  if (dealStatusesToClear.size) {
    await database
      .delete(deals)
      .where(
        and(
          eq(deals.periodId, periodId),
          inArray(deals.status, Array.from(dealStatusesToClear)),
        ),
      );
  }
  if (activityTypesToClear.size) {
    // Clear only the activity types present in this batch (identified by
    // sourceFile = file type), so uploading call_reports and interacoes in
    // separate requests doesn't wipe each other.
    await database
      .delete(activities)
      .where(
        and(
          eq(activities.periodId, periodId),
          inArray(activities.sourceFile, Array.from(activityTypesToClear)),
        ),
      );
  }
  if (clearFinancial) {
    await database.delete(financialEntries).where(eq(financialEntries.periodId, periodId));
  }
  if (fileTypesPresent.size) {
    await database
      .delete(rawUploads)
      .where(
        and(
          eq(rawUploads.periodId, periodId),
          inArray(rawUploads.fileType, Array.from(fileTypesPresent)),
        ),
      );
  }

  // 4. Insert
  const files: IngestFileResult[] = [];
  const totals = { deals: 0, activities: 0, financial: 0 };

  for (const p of parsed) {
    if (p.type === "unknown") {
      files.push({
        fileName: p.fileName,
        type: p.type,
        rows: p.sheet.rows.length,
        deals: 0,
        activities: 0,
        financial: 0,
        skipped: true,
        reason: "Arquivo não reconhecido — nome não corresponde a um relatório conhecido.",
      });
      continue;
    }

    const mapped = mapRows(p.sheet.rows, p.type, p.fileName);

    // raw safety-net (cap stored rows to keep payload sane)
    await database.insert(rawUploads).values({
      periodId,
      fileName: p.fileName,
      fileType: p.type,
      rowCount: p.sheet.rows.length,
      columns: p.sheet.columns,
      rows: p.sheet.rows.slice(0, 5000),
    });

    if (mapped.deals.length)
      await chunkedInsert(database, deals, mapped.deals.map((d) => ({ ...d, periodId })));
    if (mapped.activities.length)
      await chunkedInsert(
        database,
        activities,
        // stamp sourceFile with the file type so re-uploads clear per-type
        mapped.activities.map((a) => ({ ...a, periodId, sourceFile: p.type })),
      );
    if (mapped.financial.length)
      await chunkedInsert(database, financialEntries, mapped.financial.map((x) => ({ ...x, periodId })));

    totals.deals += mapped.deals.length;
    totals.activities += mapped.activities.length;
    totals.financial += mapped.financial.length;

    files.push({
      fileName: p.fileName,
      type: p.type,
      rows: p.sheet.rows.length,
      deals: mapped.deals.length,
      activities: mapped.activities.length,
      financial: mapped.financial.length,
    });
  }

  return {
    period: { key: periodKey(year, month), label: periodLabel(year, month), month, year },
    files,
    totals,
  };
}
