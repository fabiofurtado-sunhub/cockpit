/**
 * Ingest every report found in /data into the database.
 *
 * Usage:
 *   npm run db:ingest            # period inferred from filenames
 *   npm run db:ingest 5 2026     # force month=5 year=2026
 *
 * Requires DATABASE_URL in .env.local (or .env).
 */
import { config } from "dotenv";
config({ path: ".env.local" });
config({ path: ".env" });

import { readdirSync, readFileSync, existsSync } from "node:fs";
import { join, extname } from "node:path";
import { ingestFiles, type IngestFileInput } from "../lib/db/ingest";

const DATA_DIR = join(process.cwd(), "data");
const VALID = new Set([".xlsx", ".xls", ".csv"]);

async function main() {
  if (!process.env.DATABASE_URL) {
    console.error("✗ DATABASE_URL não definida. Configure .env.local antes de rodar.");
    process.exit(1);
  }
  if (!existsSync(DATA_DIR)) {
    console.error(`✗ Pasta não encontrada: ${DATA_DIR}`);
    process.exit(1);
  }

  const files = readdirSync(DATA_DIR).filter((f) => VALID.has(extname(f).toLowerCase()));
  if (!files.length) {
    console.error(`✗ Nenhum arquivo .xlsx/.xls/.csv em ${DATA_DIR}`);
    process.exit(1);
  }

  const inputs: IngestFileInput[] = files.map((f) => ({
    fileName: f,
    buffer: readFileSync(join(DATA_DIR, f)),
  }));

  const [, , monthArg, yearArg] = process.argv;
  const forced =
    monthArg && yearArg
      ? { month: parseInt(monthArg, 10), year: parseInt(yearArg, 10) }
      : undefined;

  console.log(`→ Importando ${inputs.length} arquivo(s) de ${DATA_DIR}...`);
  const result = await ingestFiles(inputs, forced);

  console.log(`✓ Período: ${result.period.label}`);
  for (const f of result.files) {
    const imported = f.deals + f.activities + f.financial;
    console.log(
      `  • ${f.fileName} [${f.type}] — ${f.rows} linhas → ${
        f.skipped ? "IGNORADO (" + f.reason + ")" : imported + " importadas"
      }`,
    );
  }
  console.log(
    `✓ Totais: ${result.totals.deals} negócios, ${result.totals.activities} atividades, ${result.totals.financial} financeiros.`,
  );
  process.exit(0);
}

main().catch((err) => {
  console.error("✗ Erro:", err instanceof Error ? err.message : err);
  process.exit(1);
});
