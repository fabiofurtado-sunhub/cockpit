import { asc, eq } from "drizzle-orm";
import { db } from "@/lib/db/client";
import {
  periods as periodsTable,
  deals as dealsTable,
  activities as activitiesTable,
  financialEntries as financialTable,
  type Deal as DbDeal,
  type Activity as DbActivity,
  type FinancialEntry as DbFinancial,
} from "@/lib/db/schema";
import type {
  KpiData,
  BarData,
  PieData,
  Lead,
  Deal,
  TimeSeriesData,
  Vendedor,
} from "@/lib/mock-data";
import * as mock from "@/lib/mock-data";
import { formatCurrency, formatNumber } from "@/lib/mock-data";

const BLUE = "#4A90D9";
const RED = "#E53E3E";
const SERIES_COLORS = ["#4A90D9", "#E53E3E", "#9F7AEA", "#68D391", "#F6AD55", "#76E4F7", "#FC8181", "#FBD38D"];
const FUNNEL_COLORS = ["#4A90D9", "#5BA3E8", "#6EB6F0", "#82C9F8", "#96DCFF"];
const TEMP_COLORS: Record<string, string> = {
  Quente: "#E53E3E",
  Morno: "#F6AD55",
  Frio: "#4A90D9",
  Blank: "#9CA3AF",
};

export interface SeriesConfig {
  key: string;
  color: string;
  label: string;
}

export interface PeriodRef {
  key: string;
  label: string;
}

export interface DashboardData {
  usingSampleData: boolean;
  period: PeriodRef | null;
  availablePeriods: PeriodRef[];

  // Visão Geral
  kpiVisaoGeral: KpiData[];
  receitaPorCategoria: BarData[];
  receitaRecorrentePorCliente: PieData[];
  metaRecebido: { atual: number; meta: number; percentual: number };
  topClientes: Deal[];
  recebidoPorResponsavel: BarData[];
  recebidoPorEmpresa: BarData[];
  recebidoPorOrigem: BarData[];
  mrrPorResponsavel: BarData[];
  mrrPorEmpresa: BarData[];

  // Pipeline
  kpiPipeline: KpiData[];
  leadsPorTemperatura: BarData[];
  valorPorTemperatura: BarData[];
  leadsNegociacao: Lead[];
  leadsPorProduto: BarData[];
  leadsAbertoPorComercial: BarData[];

  // Leads
  kpiLeads: KpiData[];
  leadsPorConsultor: BarData[];
  estagioFunil: BarData[];
  leadsPorOrigem: BarData[];
  leadsCriadosPorData: TimeSeriesData[];
  tabelaLeads: { cliente: string; titulo: string }[];

  // Leads perdidos
  kpiLeadsPerdidos: KpiData[];
  tabelaPerdas: Lead[];
  perdaPorVendedor: BarData[];
  motivosDaPerda: PieData[];

  // Atividades
  kpiAtividades: KpiData[];
  atividadesPorTipo: BarData[];
  atividadesPorCloser: BarData[];
  closerSeries: SeriesConfig[];
  atividadesDiarias: Record<string, unknown>[];
  atividadesSemanal: Record<string, unknown>[];

  // MRR
  mrrMensal: { mes: string; mrr: number; novoMrr: number; churn: number }[];
  clientesMrr: { cliente: string; mrr: number; produto: string; inicio: string }[];

  // Ranking
  rankingVendedores: Vendedor[];
}

// =========================================================
// Aggregation helpers
// =========================================================
const num = (v: string | number | null | undefined): number => {
  if (v === null || v === undefined) return 0;
  const n = typeof v === "number" ? v : parseFloat(v);
  return Number.isFinite(n) ? n : 0;
};

function groupBy<T>(items: T[], keyFn: (t: T) => string | null, valFn: (t: T) => number): Map<string, number> {
  const m = new Map<string, number>();
  for (const it of items) {
    const k = keyFn(it);
    if (!k) continue;
    m.set(k, (m.get(k) ?? 0) + valFn(it));
  }
  return m;
}

function toBars(m: Map<string, number>, color = BLUE, limit = 12): BarData[] {
  return Array.from(m.entries())
    .filter(([, v]) => v !== 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100, color }));
}

function weekKey(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d.getTime())) return null;
  // ISO week number
  const tmp = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const day = tmp.getUTCDay() || 7;
  tmp.setUTCDate(tmp.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(tmp.getUTCFullYear(), 0, 1));
  const week = Math.ceil(((tmp.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
  return `WN ${week} ${tmp.getUTCFullYear()}`;
}

function brDate(iso: string | null): string {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

// =========================================================
// Build from DB rows
// =========================================================
function buildFromRows(
  period: PeriodRef,
  metaGoal: number,
  availablePeriods: PeriodRef[],
  deals: DbDeal[],
  activities: DbActivity[],
  financial: DbFinancial[],
  mrrSeries: { mes: string; mrr: number; novoMrr: number; churn: number }[],
): DashboardData {
  const criados = deals.filter((d) => d.status === "criado");
  const abertos = deals.filter((d) => d.status === "aberto");
  const perdidos = deals.filter((d) => d.status === "perdido");

  // ---- Visão Geral ----
  const valorRecebido = financial.reduce((s, f) => s + num(f.valorRecebido), 0);
  const mrrTotal = financial.reduce((s, f) => s + num(f.mrr), 0);
  const qtdVendas = financial.length;
  const licencasNovas = financial.filter((f) => num(f.mrr) > 0).length;
  const ticket = qtdVendas ? valorRecebido / qtdVendas : 0;
  const totalLeadsBase = criados.length || deals.length;
  const conversao = totalLeadsBase ? (qtdVendas / totalLeadsBase) * 100 : 0;

  const kpiVisaoGeral: KpiData[] = [
    { label: "Valor Recebido", value: formatCurrency(valorRecebido), raw: valorRecebido },
    { label: "Recorrência (MRR)", value: formatCurrency(mrrTotal), raw: mrrTotal },
    { label: "Licenças Novas", value: String(licencasNovas), raw: licencasNovas },
    { label: "Qtd. Vendas", value: String(qtdVendas), raw: qtdVendas },
    { label: "Ticket Médio", value: formatCurrency(ticket), raw: ticket },
    { label: "Taxa de Conversão", value: `${conversao.toFixed(1).replace(".", ",")}%`, raw: conversao },
  ];

  const recCat = groupBy(financial, (f) => f.categoria, (f) => num(f.valorRecebido));
  const receitaPorCategoria = Array.from(recCat.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, value], i) => ({ name, value, color: i % 2 === 0 ? BLUE : RED }));

  const solarMrr = financial.filter((f) => /solar/i.test(f.cliente ?? "")).reduce((s, f) => s + num(f.mrr), 0);
  const foraMrr = mrrTotal - solarMrr;
  const receitaRecorrentePorCliente: PieData[] = mrrTotal > 0
    ? [
        { name: "Solar", value: Math.round((solarMrr / mrrTotal) * 10000) / 100, color: BLUE },
        { name: "Fora do Solar", value: Math.round((foraMrr / mrrTotal) * 10000) / 100, color: RED },
      ]
    : [];

  const topClientes: Deal[] = [...financial]
    .sort((a, b) => num(b.valorRecebido) - num(a.valorRecebido))
    .slice(0, 8)
    .map((f) => ({
      cliente: f.cliente ?? "—",
      vgv: num(f.valorRecebido),
      produto: f.produto ?? "—",
      responsavel: f.responsavel ?? "—",
    }));

  const recebidoPorResponsavel = toBars(groupBy(financial, (f) => f.responsavel, (f) => num(f.valorRecebido)));
  const recebidoPorEmpresa = toBars(groupBy(financial, (f) => f.cliente, (f) => num(f.valorRecebido)));
  const recebidoPorOrigem = toBars(groupBy(financial, (f) => f.origem, (f) => num(f.valorRecebido)));
  const mrrPorResponsavel = toBars(groupBy(financial, (f) => f.responsavel, (f) => num(f.mrr)), RED);
  const mrrPorEmpresa = toBars(groupBy(financial, (f) => f.cliente, (f) => num(f.mrr)), RED);

  // ---- Pipeline ----
  const entradaImediata = abertos.reduce((s, d) => s + num(d.entradaImediata), 0);
  const mrrNegociacao = abertos.reduce((s, d) => s + num(d.mrr), 0);
  const kpiPipeline: KpiData[] = [
    { label: "Entrada Imediata", value: formatCurrency(entradaImediata), raw: entradaImediata },
    { label: "MRR em Negociação", value: formatCurrency(mrrNegociacao), raw: mrrNegociacao },
    { label: "Leads em Negociação", value: String(abertos.length), raw: abertos.length },
  ];
  const tempCount = groupBy(abertos, (d) => d.temperatura ?? "Blank", () => 1);
  const leadsPorTemperatura = Array.from(tempCount.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value, color: TEMP_COLORS[name] ?? "#9CA3AF" }));
  const tempValor = groupBy(abertos, (d) => d.temperatura ?? "Blank", (d) => num(d.entradaImediata));
  const valorPorTemperatura = Array.from(tempValor.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, value]) => ({ name, value, color: TEMP_COLORS[name] ?? "#9CA3AF" }));
  const leadsNegociacao: Lead[] = abertos.map(dbDealToLead);
  const leadsPorProduto = toBars(groupBy(abertos, (d) => d.produto, () => 1));
  const leadsAbertoPorComercial = toBars(groupBy(abertos, (d) => d.responsavel, () => 1));

  // ---- Leads ----
  const kpiLeads: KpiData[] = [
    { label: "Total Leads", value: formatNumber(criados.length), raw: criados.length },
    { label: "Leads Ganhos", value: String(qtdVendas), raw: qtdVendas },
    { label: "Leads Perdidos", value: formatNumber(perdidos.length), raw: perdidos.length },
    { label: "Leads no Funil", value: String(abertos.length), raw: abertos.length },
    { label: "Taxa de Conversão", value: `${conversao.toFixed(2).replace(".", ",")}%`, raw: conversao },
  ];
  const leadsPorConsultor = toBars(groupBy(criados, (d) => d.responsavel, () => 1));
  const funilMap = groupBy(criados.length ? criados : deals, (d) => d.estagio, () => 1);
  const estagioFunil = Array.from(funilMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, value], i) => ({ name, value, color: FUNNEL_COLORS[i % FUNNEL_COLORS.length] }));
  const leadsPorOrigem = toBars(groupBy(criados, (d) => d.origem, () => 1));
  const criadosPorData = groupBy(criados, (d) => d.dataCriacao, () => 1);
  const leadsCriadosPorData: TimeSeriesData[] = Array.from(criadosPorData.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([iso, leads]) => ({ data: brDate(iso), leads }));
  const tabelaLeads = criados.slice(0, 50).map((d) => ({ cliente: d.cliente ?? "—", titulo: d.titulo ?? "—" }));

  // ---- Leads perdidos ----
  const kpiLeadsPerdidos: KpiData[] = [
    { label: "Leads Perdidos", value: formatNumber(perdidos.length), raw: perdidos.length },
  ];
  const tabelaPerdas: Lead[] = perdidos.slice(0, 100).map(dbDealToLead);
  const perdaPorVendedor = toBars(groupBy(perdidos, (d) => d.responsavel, () => 1), RED);
  const motivosMap = groupBy(perdidos, (d) => d.motivoPerda ?? "Não informado", () => 1);
  const motivosTotal = Array.from(motivosMap.values()).reduce((s, v) => s + v, 0) || 1;
  const motivosDaPerda: PieData[] = Array.from(motivosMap.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([name, value], i) => ({
      name,
      value,
      percentage: Math.round((value / motivosTotal) * 10000) / 100,
      color: SERIES_COLORS[i % SERIES_COLORS.length],
    }));

  // ---- Atividades ----
  const totalAtividades = activities.reduce((s, a) => s + (a.quantidade ?? 1), 0);
  const tempoTotal = activities.reduce((s, a) => s + num(a.duracaoMin), 0);
  const kpiAtividades: KpiData[] = [
    { label: "Total Atividades", value: formatNumber(totalAtividades), raw: totalAtividades },
    {
      label: "Tempo em Ligação",
      value: tempoTotal > 0 ? `${formatNumber(Math.round(tempoTotal))} min` : "(Blank)",
      raw: tempoTotal,
    },
  ];
  const atividadesPorTipo = toBars(groupBy(activities, (a) => a.tipo, (a) => a.quantidade ?? 1));
  const closerMap = groupBy(activities, (a) => a.closer, (a) => a.quantidade ?? 1);
  const atividadesPorCloser = toBars(closerMap, RED);
  const topClosers = Array.from(closerMap.entries()).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k]) => k);
  const closerSeries: SeriesConfig[] = topClosers.map((name, i) => ({
    key: name,
    color: SERIES_COLORS[i % SERIES_COLORS.length],
    label: name,
  }));
  const atividadesDiarias = pivotByDate(activities, topClosers, (a) => brDate(a.data).substring(0, 5));
  const atividadesSemanal = pivotByWeek(activities, topClosers);

  // ---- MRR ----
  const clientesMrr = financial
    .filter((f) => num(f.mrr) > 0)
    .sort((a, b) => num(b.mrr) - num(a.mrr))
    .slice(0, 50)
    .map((f) => ({ cliente: f.cliente ?? "—", mrr: num(f.mrr), produto: f.produto ?? "—", inicio: period.label }));

  // ---- Ranking ----
  const respReceita = groupBy(financial, (f) => f.responsavel, (f) => num(f.valorRecebido));
  const respMrr = groupBy(financial, (f) => f.responsavel, (f) => num(f.mrr));
  const respVendas = groupBy(financial, (f) => f.responsavel, () => 1);
  const respCriados = groupBy(criados, (d) => d.responsavel, () => 1);
  const rankingVendedores: Vendedor[] = Array.from((respReceita.size ? respReceita : respVendas).keys())
    .map((nome) => {
      const vendas = respVendas.get(nome) ?? 0;
      const leadsResp = respCriados.get(nome) ?? 0;
      return {
        nome,
        vendas,
        mrr: respMrr.get(nome) ?? 0,
        receita: respReceita.get(nome) ?? 0,
        conversao: leadsResp ? Math.round((vendas / leadsResp) * 1000) / 10 : 0,
        posicao: 0,
      };
    })
    .sort((a, b) => b.receita - a.receita)
    .map((v, i) => ({ ...v, posicao: i + 1 }));

  return {
    usingSampleData: false,
    period,
    availablePeriods,
    kpiVisaoGeral,
    receitaPorCategoria,
    receitaRecorrentePorCliente,
    metaRecebido: {
      atual: valorRecebido,
      meta: metaGoal,
      percentual: metaGoal ? Math.round((valorRecebido / metaGoal) * 10000) / 100 : 0,
    },
    topClientes,
    recebidoPorResponsavel,
    recebidoPorEmpresa,
    recebidoPorOrigem,
    mrrPorResponsavel,
    mrrPorEmpresa,
    kpiPipeline,
    leadsPorTemperatura,
    valorPorTemperatura,
    leadsNegociacao,
    leadsPorProduto,
    leadsAbertoPorComercial,
    kpiLeads,
    leadsPorConsultor,
    estagioFunil,
    leadsPorOrigem,
    leadsCriadosPorData,
    tabelaLeads,
    kpiLeadsPerdidos,
    tabelaPerdas,
    perdaPorVendedor,
    motivosDaPerda,
    kpiAtividades,
    atividadesPorTipo,
    atividadesPorCloser,
    closerSeries,
    atividadesDiarias,
    atividadesSemanal,
    mrrMensal: mrrSeries,
    clientesMrr,
    rankingVendedores,
  };
}

function dbDealToLead(d: DbDeal): Lead {
  return {
    id: String(d.id),
    cliente: d.cliente ?? "—",
    titulo: d.titulo ?? "—",
    responsavel: d.responsavel ?? "—",
    origem: d.origem ?? "—",
    estagio: d.estagio ?? "—",
    temperatura: (d.temperatura as Lead["temperatura"]) ?? "Blank",
    entradaImediata: num(d.entradaImediata),
    mrr: num(d.mrr),
    produto: d.produto ?? undefined,
    dataCriacao: d.dataCriacao ? brDate(d.dataCriacao) : undefined,
    dataTermino: d.dataTermino ? brDate(d.dataTermino) : undefined,
    motivoPerda: d.motivoPerda ?? undefined,
  };
}

function pivotByDate(
  activities: DbActivity[],
  closers: string[],
  labelFn: (a: DbActivity) => string,
): Record<string, unknown>[] {
  const byDate = new Map<string, Record<string, number>>();
  for (const a of activities) {
    if (!a.data || !a.closer || !closers.includes(a.closer)) continue;
    const label = labelFn(a);
    if (!label) continue;
    const row = byDate.get(label) ?? {};
    row[a.closer] = (row[a.closer] ?? 0) + (a.quantidade ?? 1);
    byDate.set(label, row);
  }
  return Array.from(byDate.entries())
    .sort((x, y) => x[0].localeCompare(y[0]))
    .map(([data, vals]) => {
      const row: Record<string, unknown> = { data };
      for (const c of closers) row[c] = vals[c] ?? 0;
      return row;
    });
}

function pivotByWeek(activities: DbActivity[], closers: string[]): Record<string, unknown>[] {
  const byWeek = new Map<string, Record<string, number>>();
  for (const a of activities) {
    const wk = weekKey(a.data);
    if (!wk || !a.closer || !closers.includes(a.closer)) continue;
    const row = byWeek.get(wk) ?? {};
    row[a.closer] = (row[a.closer] ?? 0) + (a.quantidade ?? 1);
    byWeek.set(wk, row);
  }
  return Array.from(byWeek.entries())
    .sort((x, y) => x[0].localeCompare(y[0]))
    .map(([semana, vals]) => {
      const row: Record<string, unknown> = { semana };
      for (const c of closers) row[c] = vals[c] ?? 0;
      return row;
    });
}

// =========================================================
// Mock fallback — assembled from the bundled sample data so the
// app renders before any DB / upload exists.
// =========================================================
function buildMock(): DashboardData {
  return {
    usingSampleData: true,
    period: { key: "sample", label: "Dados de exemplo" },
    availablePeriods: [],
    kpiVisaoGeral: mock.kpiVisaoGeral,
    receitaPorCategoria: mock.receitaPorCategoria,
    receitaRecorrentePorCliente: mock.receitaRecorrentePorCliente,
    metaRecebido: mock.metaRecebido,
    topClientes: mock.topClientes,
    recebidoPorResponsavel: mock.recebidoPorResponsavel,
    recebidoPorEmpresa: mock.recebidoPorEmpresa,
    recebidoPorOrigem: mock.recebidoPorOrigem,
    mrrPorResponsavel: mock.mrrPorResponsavel,
    mrrPorEmpresa: mock.mrrPorEmpresa,
    kpiPipeline: mock.kpiPipeline,
    leadsPorTemperatura: mock.leadsPorTemperatura,
    valorPorTemperatura: mock.valorPorTemperatura,
    leadsNegociacao: mock.leadsNegociacao,
    leadsPorProduto: mock.leadsPorProduto,
    leadsAbertoPorComercial: mock.leadsAbertoPorComercial,
    kpiLeads: mock.kpiLeads,
    leadsPorConsultor: mock.leadsPorConsultor,
    estagioFunil: mock.estagioFunil,
    leadsPorOrigem: mock.leadsPorOrigem,
    leadsCriadosPorData: mock.leadsCriadosPorData,
    tabelaLeads: mock.tabelaLeads,
    kpiLeadsPerdidos: mock.kpiLeadsPerdidos,
    tabelaPerdas: mock.tabelaPerdas,
    perdaPorVendedor: mock.perdaPorVendedor,
    motivosDaPerda: mock.motivosDaPerda,
    kpiAtividades: mock.kpiAtividades,
    atividadesPorTipo: mock.atividadesPorTipo,
    atividadesPorCloser: mock.atividadesPorCloser,
    closerSeries: [
      { key: "Arthur", color: "#4A90D9", label: "Arthur Matsubara" },
      { key: "Fernando", color: "#E53E3E", label: "Fernando Nascimento" },
      { key: "Fran", color: "#9F7AEA", label: "Fran Eline" },
    ],
    atividadesDiarias: mock.atividadesDiarias as unknown as Record<string, unknown>[],
    atividadesSemanal: mock.atividadesSemanal as unknown as Record<string, unknown>[],
    mrrMensal: mock.mrrMensal,
    clientesMrr: mock.clientesMrr,
    rankingVendedores: mock.rankingVendedores,
  };
}

// =========================================================
// Public API
// =========================================================
export async function getAvailablePeriods(): Promise<PeriodRef[]> {
  if (!db) return [];
  try {
    const rows = await db
      .select({ key: periodsTable.key, label: periodsTable.label })
      .from(periodsTable)
      .orderBy(asc(periodsTable.year), asc(periodsTable.month));
    return rows;
  } catch {
    // DB configured but not migrated yet
    return [];
  }
}

/**
 * Load the full dashboard dataset for a period (defaults to the
 * most recent). Falls back to the bundled sample data whenever the
 * DB is not configured or has no data yet.
 */
export async function getDashboardData(periodKeyParam?: string): Promise<DashboardData> {
  if (!db) return buildMock();
  try {
    return await loadFromDb(periodKeyParam);
  } catch (err) {
    // DB configured but unreachable / not migrated — show sample data
    console.error("[dashboard-data] falling back to sample data:", err);
    return buildMock();
  }
}

async function loadFromDb(periodKeyParam?: string): Promise<DashboardData> {
  if (!db) return buildMock();

  const allPeriods = await db
    .select()
    .from(periodsTable)
    .orderBy(asc(periodsTable.year), asc(periodsTable.month));

  if (!allPeriods.length) return buildMock();

  const selected =
    (periodKeyParam && allPeriods.find((p) => p.key === periodKeyParam)) ||
    allPeriods[allPeriods.length - 1];

  const periodId = selected.id;
  const [deals, activities, financial] = await Promise.all([
    db.select().from(dealsTable).where(eq(dealsTable.periodId, periodId)),
    db.select().from(activitiesTable).where(eq(activitiesTable.periodId, periodId)),
    db.select().from(financialTable).where(eq(financialTable.periodId, periodId)),
  ]);

  if (!deals.length && !activities.length && !financial.length) {
    // period exists but empty — show sample rather than a blank board
    const mockData = buildMock();
    mockData.availablePeriods = allPeriods.map((p) => ({ key: p.key, label: p.label }));
    return mockData;
  }

  // Historical MRR series across all periods
  const mrrByPeriod = await Promise.all(
    allPeriods.map(async (p) => {
      const fin = await db!
        .select({ mrr: financialTable.mrr })
        .from(financialTable)
        .where(eq(financialTable.periodId, p.id));
      const total = fin.reduce((s, f) => s + num(f.mrr), 0);
      return { mes: shortMonth(p.label), mrr: total, novoMrr: total, churn: 0 };
    }),
  );

  return buildFromRows(
    { key: selected.key, label: selected.label },
    num(selected.metaRecebido) || 120000,
    allPeriods.map((p) => ({ key: p.key, label: p.label })),
    deals,
    activities,
    financial,
    mrrByPeriod,
  );
}

function shortMonth(label: string): string {
  const [name, year] = label.split(" ");
  return `${name.substring(0, 3)}/${year?.substring(2) ?? ""}`;
}
