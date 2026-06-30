/**
 * Seed the database with one sample period ("Maio 2026") built
 * from the bundled mock data, so a freshly-provisioned DB shows a
 * fully-populated dashboard before the first real upload.
 *
 * Usage: npm run db:seed
 * Requires DATABASE_URL in .env.local (or .env).
 */
import { config } from "dotenv";
config({ path: ".env.local" });
config({ path: ".env" });

import { eq } from "drizzle-orm";
import { db } from "../lib/db/client";
import {
  periods,
  deals,
  activities,
  financialEntries,
  type NewDeal,
} from "../lib/db/schema";
import * as mock from "../lib/mock-data";

const YEAR = 2026;
const MONTH = 5; // Maio
const KEY = "2026-05";
const LABEL = "Maio 2026";

// expand an aggregate distribution into a weighted pool of labels
function pool(bars: { name: string; value: number }[]): string[] {
  const out: string[] = [];
  for (const b of bars) for (let i = 0; i < Math.max(1, Math.round(b.value)); i++) out.push(b.name);
  return out;
}

function isoFromBR(br: string): string {
  const [d, m, y] = br.split("/");
  return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
}

async function main() {
  if (!db) {
    console.error("✗ DATABASE_URL não definida. Configure .env.local antes de rodar.");
    process.exit(1);
  }
  const database = db;

  console.log("→ Limpando período de exemplo (se existir)...");
  const existing = await database.select().from(periods).where(eq(periods.key, KEY));
  for (const p of existing) {
    await database.delete(deals).where(eq(deals.periodId, p.id));
    await database.delete(activities).where(eq(activities.periodId, p.id));
    await database.delete(financialEntries).where(eq(financialEntries.periodId, p.id));
    await database.delete(periods).where(eq(periods.id, p.id));
  }

  const [period] = await database
    .insert(periods)
    .values({ key: KEY, label: LABEL, month: MONTH, year: YEAR, metaRecebido: String(mock.metaRecebido.meta) })
    .returning();
  const periodId = period.id;
  console.log(`✓ Período criado: ${LABEL} (#${periodId})`);

  // ---- Financial entries (from topClientes + MRR lookup) ----
  const mrrByEmpresa = new Map(mock.mrrPorEmpresa.map((b) => [b.name, b.value]));
  const finRows = mock.topClientes.map((c) => ({
    periodId,
    cliente: c.cliente,
    produto: c.produto,
    responsavel: c.responsavel,
    origem: null,
    categoria: c.produto.toLowerCase().includes("mkt") ? "MKT" : "IA",
    valorRecebido: String(c.vgv),
    mrr: String(mrrByEmpresa.get(c.cliente) ?? 0),
    data: `${KEY}-15`,
    sourceFile: "seed",
  }));
  await database.insert(financialEntries).values(finRows);
  console.log(`✓ ${finRows.length} lançamentos financeiros`);

  // ---- Deals: abertos (pipeline) ----
  const abertoRows: NewDeal[] = mock.leadsNegociacao.map((l) => ({
    periodId,
    cliente: l.cliente,
    titulo: l.titulo,
    responsavel: l.responsavel,
    origem: l.origem,
    estagio: l.estagio,
    temperatura: l.temperatura ?? "Blank",
    produto: l.produto ?? null,
    status: "aberto",
    entradaImediata: String(l.entradaImediata ?? 0),
    mrr: String(l.mrr ?? 0),
    vgv: String((l.entradaImediata ?? 0) + (l.mrr ?? 0) * 12),
    motivoPerda: null,
    dataCriacao: `${KEY}-10`,
    dataTermino: null,
    sourceFile: "seed",
  }));

  // ---- Deals: perdidos ----
  const perdidoRows: NewDeal[] = mock.tabelaPerdas.map((l) => ({
    periodId,
    cliente: l.cliente,
    titulo: l.titulo,
    responsavel: l.responsavel,
    origem: l.origem,
    estagio: "Perdido",
    temperatura: "Blank",
    produto: l.produto ?? null,
    status: "perdido",
    entradaImediata: null,
    mrr: null,
    vgv: null,
    motivoPerda: l.motivoPerda ?? null,
    dataCriacao: null,
    dataTermino: l.dataTermino ? isoFromBR(l.dataTermino) : null,
    sourceFile: "seed",
  }));

  // ---- Deals: criados (synth from distributions) ----
  const respPool = pool(mock.leadsPorConsultor);
  const origemPool = pool(mock.leadsPorOrigem);
  const estagioPool = pool(mock.estagioFunil);
  const criadoRows: NewDeal[] = [];
  let k = 0;
  for (const day of mock.leadsCriadosPorData) {
    for (let i = 0; i < day.leads; i++) {
      criadoRows.push({
        periodId,
        cliente: `Lead ${k + 1}`,
        titulo: "Oportunidade",
        responsavel: respPool[k % respPool.length] ?? "—",
        origem: origemPool[k % origemPool.length] ?? "—",
        estagio: estagioPool[k % estagioPool.length] ?? "Novas Oportunidades",
        temperatura: "Blank",
        produto: null,
        status: "criado",
        entradaImediata: null,
        mrr: null,
        vgv: null,
        motivoPerda: null,
        dataCriacao: isoFromBR(day.data),
        dataTermino: null,
        sourceFile: "seed",
      });
      k++;
    }
  }

  const allDeals = [...abertoRows, ...perdidoRows, ...criadoRows];
  for (let i = 0; i < allDeals.length; i += 500) {
    await database.insert(deals).values(allDeals.slice(i, i + 500));
  }
  console.log(`✓ ${allDeals.length} negócios (${abertoRows.length} abertos, ${perdidoRows.length} perdidos, ${criadoRows.length} criados)`);

  // ---- Activities (synth from daily series + tipo split) ----
  const tipoTotal = mock.atividadesPorTipo.reduce((s, t) => s + t.value, 0) || 1;
  const tipoShare = mock.atividadesPorTipo.map((t) => ({ tipo: t.name, share: t.value / tipoTotal }));
  const closerKeyToName: Record<string, string> = {
    Arthur: "Arthur Matsubara",
    Fernando: "Fernando Nascimento",
    Fran: "Fran Eline",
  };
  const activityRows: {
    periodId: number;
    closer: string;
    tipo: string;
    data: string;
    quantidade: number;
    duracaoMin: null;
    sourceFile: string;
  }[] = [];
  for (const day of mock.atividadesDiarias) {
    const iso = isoFromBR(day.data);
    for (const key of ["Arthur", "Fernando", "Fran"] as const) {
      const qty = day[key];
      if (!qty) continue;
      for (const ts of tipoShare) {
        const q = Math.round(qty * ts.share);
        if (q <= 0) continue;
        activityRows.push({
          periodId,
          closer: closerKeyToName[key],
          tipo: ts.tipo,
          data: iso,
          quantidade: q,
          duracaoMin: null,
          sourceFile: "seed",
        });
      }
    }
  }
  for (let i = 0; i < activityRows.length; i += 500) {
    await database.insert(activities).values(activityRows.slice(i, i + 500));
  }
  console.log(`✓ ${activityRows.length} registros de atividade`);

  console.log("\n✅ Seed concluído. Abra /visao-geral para ver os dados.");
  process.exit(0);
}

main().catch((err) => {
  console.error("✗ Erro:", err instanceof Error ? err.message : err);
  process.exit(1);
});
