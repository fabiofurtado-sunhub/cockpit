// ============================
// TYPE DEFINITIONS
// ============================

export interface KpiData {
  label: string;
  value: string;
  raw?: number;
  icon?: string;
  change?: number;
}

export interface BarData {
  name: string;
  value: number;
  color?: string;
}

export interface Lead {
  id: string;
  cliente: string;
  titulo: string;
  responsavel: string;
  origem: string;
  estagio: string;
  temperatura?: "Quente" | "Morno" | "Frio" | "Blank";
  entradaImediata?: number;
  mrr?: number;
  produto?: string;
  dataCriacao?: string;
  dataTermino?: string;
  motivoPerda?: string;
}

export interface Deal {
  cliente: string;
  vgv: number;
  produto: string;
  responsavel: string;
}

export interface Activity {
  closer: string;
  tipo: "Telefone" | "WhatsApp" | "Conferência" | "Reunião";
  data: string;
  quantidade: number;
}

export interface WeeklyActivity {
  semana: string;
  Arthur: number;
  Fernando: number;
  Fran: number;
}

export interface DailyActivity {
  data: string;
  Arthur: number;
  Fernando: number;
  Fran: number;
}

export interface RevenueByCategory {
  categoria: string;
  valor: number;
  color?: string;
}

export interface PieData {
  name: string;
  value: number;
  percentage?: number;
  color: string;
}

export interface TimeSeriesData {
  data: string;
  leads: number;
}

// ============================
// VISÃO GERAL — PAGE 1
// ============================

export const kpiVisaoGeral: KpiData[] = [
  { label: "Valor Recebido", value: "R$ 90.550,00", raw: 90550, change: 12.5 },
  { label: "Recorrência (MRR)", value: "R$ 16.466,00", raw: 16466, change: 8.3 },
  { label: "Licenças Novas", value: "3", raw: 3, change: -25 },
  { label: "Qtd. Vendas", value: "5", raw: 5, change: 0 },
  { label: "Ticket Médio", value: "R$ 18.110,00", raw: 18110, change: 15.2 },
  { label: "Taxa de Conversão", value: "3,5%", raw: 3.5, change: -0.3 },
];

export const receitaPorCategoria: BarData[] = [
  { name: "IA", value: 84000, color: "#4A90D9" },
  { name: "MKT", value: 4000, color: "#E53E3E" },
];

export const receitaRecorrentePorCliente: PieData[] = [
  { name: "Solar", value: 15.18, color: "#4A90D9" },
  { name: "Fora do Solar", value: 84.82, color: "#E53E3E" },
];

export const metaRecebido = {
  atual: 90550,
  meta: 120000,
  percentual: 75.46,
};

export const topClientes: Deal[] = [
  { cliente: "Solar Energia LTDA", vgv: 42000, produto: "IA Revenue OS", responsavel: "Fernando Nascimento" },
  { cliente: "TechFlow Sistemas", vgv: 21000, produto: "Core AI", responsavel: "Arthur Matsubara" },
  { cliente: "Grupo Meridian", vgv: 15000, produto: "CRM|FULL", responsavel: "Paula Ozaki" },
  { cliente: "Inova Construções", vgv: 8550, produto: "Revenue OS", responsavel: "Fernando Nascimento" },
  { cliente: "Mercantil Brasil", vgv: 4000, produto: "MKT Suite", responsavel: "Arthur Matsubara" },
];

export const recebidoPorResponsavel: BarData[] = [
  { name: "Fernando Nascimento", value: 62550, color: "#4A90D9" },
  { name: "Arthur Matsubara", value: 21000, color: "#4A90D9" },
  { name: "Paula Ozaki", value: 7000, color: "#4A90D9" },
];

export const recebidoPorEmpresa: BarData[] = [
  { name: "Solar Energia LTDA", value: 42000, color: "#4A90D9" },
  { name: "TechFlow Sistemas", value: 21000, color: "#4A90D9" },
  { name: "Grupo Meridian", value: 15000, color: "#4A90D9" },
  { name: "Inova Construções", value: 8550, color: "#4A90D9" },
  { name: "Mercantil Brasil", value: 4000, color: "#4A90D9" },
];

export const recebidoPorOrigem: BarData[] = [
  { name: "Busca Paga", value: 48000, color: "#4A90D9" },
  { name: "Prospecção Ativa", value: 22000, color: "#4A90D9" },
  { name: "Indicação", value: 15000, color: "#4A90D9" },
  { name: "Facebook Ads", value: 3550, color: "#4A90D9" },
  { name: "Outbound IA", value: 2000, color: "#4A90D9" },
];

export const mrrPorResponsavel: BarData[] = [
  { name: "Fernando Nascimento", value: 9800, color: "#E53E3E" },
  { name: "Arthur Matsubara", value: 4166, color: "#E53E3E" },
  { name: "Paula Ozaki", value: 2500, color: "#E53E3E" },
];

export const mrrPorEmpresa: BarData[] = [
  { name: "Solar Energia LTDA", value: 8000, color: "#E53E3E" },
  { name: "TechFlow Sistemas", value: 4166, color: "#E53E3E" },
  { name: "Grupo Meridian", value: 2500, color: "#E53E3E" },
  { name: "Inova Construções", value: 1800, color: "#E53E3E" },
];

// ============================
// PIPELINE — PAGE 2
// ============================

export const kpiPipeline: KpiData[] = [
  { label: "Entrada Imediata", value: "R$ 50.647,00", raw: 50647, change: 5.2 },
  { label: "MRR em Negociação", value: "R$ 14.176,00", raw: 14176, change: 3.1 },
  { label: "Leads em Negociação", value: "7", raw: 7, change: 16.7 },
];

export const leadsPorTemperatura: BarData[] = [
  { name: "Quente", value: 3, color: "#E53E3E" },
  { name: "Morno", value: 2, color: "#F6AD55" },
  { name: "Blank", value: 1, color: "#9CA3AF" },
  { name: "Frio", value: 1, color: "#4A90D9" },
];

export const valorPorTemperatura: BarData[] = [
  { name: "Morno", value: 22575, color: "#F6AD55" },
  { name: "Quente", value: 21372, color: "#E53E3E" },
  { name: "Frio", value: 6700, color: "#4A90D9" },
];

export const leadsNegociacao: Lead[] = [
  { id: "1", cliente: "Alpha Construções", titulo: "Revenue OS Enterprise", responsavel: "Fernando Nascimento", origem: "Busca Paga", estagio: "Negociação", temperatura: "Quente", entradaImediata: 15000, mrr: 3500, produto: "Revenue OS" },
  { id: "2", cliente: "Beta Soluções", titulo: "Core AI Implementation", responsavel: "Fernando Nascimento", origem: "Prospecção Ativa", estagio: "Negociação", temperatura: "Quente", entradaImediata: 12000, mrr: 2800, produto: "Core AI" },
  { id: "3", cliente: "Gamma Sistemas", titulo: "CRM Full Suite", responsavel: "Arthur Matsubara", origem: "Busca Paga", estagio: "Apresentação", temperatura: "Morno", entradaImediata: 11000, mrr: 2500, produto: "CRM|FULL" },
  { id: "4", cliente: "Delta Comércio", titulo: "MKT Automation", responsavel: "Vitor", origem: "Facebook Ads", estagio: "Qualificação", temperatura: "Morno", entradaImediata: 6700, mrr: 1800, produto: "MKT Suite" },
  { id: "5", cliente: "Epsilon Tech", titulo: "Revenue OS Starter", responsavel: "Fernando Nascimento", origem: "Indicação", estagio: "Negociação", temperatura: "Quente", entradaImediata: 7372, mrr: 1500, produto: "Revenue OS" },
  { id: "6", cliente: "Zeta Engenharia", titulo: "Core AI Basic", responsavel: "Fernando Nascimento", origem: "Busca Paga", estagio: "Fechamento", temperatura: "Frio", entradaImediata: 4575, mrr: 1176, produto: "Core AI" },
  { id: "7", cliente: "Eta Participações", titulo: "BI Dashboard Pro", responsavel: "Fernando Nascimento", origem: "Prospecção Ativa", estagio: "Qualificação", temperatura: "Blank", entradaImediata: 4000, mrr: 900, produto: "BI Suite" },
];

export const leadsPorProduto: BarData[] = [
  { name: "Revenue OS", value: 5, color: "#4A90D9" },
  { name: "Core Ai", value: 1, color: "#4A90D9" },
  { name: "CRM|FULL", value: 1, color: "#4A90D9" },
];

export const leadsAbertoPorComercial: BarData[] = [
  { name: "Fernando Nascimento", value: 6, color: "#4A90D9" },
  { name: "Vitor", value: 1, color: "#4A90D9" },
];

// ============================
// LEADS & FUNIL — PAGE 3
// ============================

export const kpiLeads: KpiData[] = [
  { label: "Total Leads", value: "429", raw: 429 },
  { label: "Leads Ganhos", value: "15", raw: 15 },
  { label: "Leads Perdidos", value: "412", raw: 412 },
  { label: "Leads no Funil", value: "2", raw: 2 },
  { label: "Taxa de Conversão", value: "3,50%", raw: 3.5 },
];

export const leadsPorConsultor: BarData[] = [
  { name: "Fernando Nasc.", value: 163, color: "#4A90D9" },
  { name: "Arthur Matsub.", value: 129, color: "#4A90D9" },
  { name: "Paula Ozaki", value: 129, color: "#4A90D9" },
  { name: "Fabio Furtado", value: 6, color: "#4A90D9" },
  { name: "Fabrício Bianch.", value: 1, color: "#4A90D9" },
  { name: "Fran Eline", value: 1, color: "#4A90D9" },
];

export const estagioFunil: BarData[] = [
  { name: "Novas Oportunidades", value: 286, color: "#4A90D9" },
  { name: "Qualificação", value: 55, color: "#5BA3E8" },
  { name: "Negociação", value: 48, color: "#6EB6F0" },
  { name: "Apresentação", value: 21, color: "#82C9F8" },
  { name: "Fechamento", value: 19, color: "#96DCFF" },
];

export const leadsPorOrigem: BarData[] = [
  { name: "Busca Paga | Fa...", value: 256, color: "#4A90D9" },
  { name: "(Blank)", value: 118, color: "#9CA3AF" },
  { name: "Prospecção Ativa", value: 31, color: "#4A90D9" },
  { name: "MX3 | Google", value: 12, color: "#4A90D9" },
  { name: "Facebook Ads", value: 3, color: "#4A90D9" },
  { name: "Outbound IA", value: 3, color: "#4A90D9" },
  { name: "Orgânico", value: 3, color: "#4A90D9" },
  { name: "Indicação", value: 3, color: "#4A90D9" },
];

export const leadsCriadosPorData: TimeSeriesData[] = [
  { data: "01/02/2026", leads: 8 },
  { data: "02/02/2026", leads: 12 },
  { data: "03/02/2026", leads: 5 },
  { data: "04/02/2026", leads: 15 },
  { data: "05/02/2026", leads: 9 },
  { data: "06/02/2026", leads: 3 },
  { data: "07/02/2026", leads: 2 },
  { data: "08/02/2026", leads: 11 },
  { data: "09/02/2026", leads: 7 },
  { data: "10/02/2026", leads: 14 },
  { data: "11/02/2026", leads: 18 },
  { data: "12/02/2026", leads: 6 },
  { data: "13/02/2026", leads: 4 },
  { data: "14/02/2026", leads: 2 },
  { data: "15/02/2026", leads: 13 },
  { data: "16/02/2026", leads: 10 },
  { data: "17/02/2026", leads: 16 },
  { data: "18/02/2026", leads: 9 },
  { data: "19/02/2026", leads: 7 },
  { data: "20/02/2026", leads: 5 },
  { data: "21/02/2026", leads: 3 },
  { data: "22/02/2026", leads: 11 },
  { data: "23/02/2026", leads: 8 },
  { data: "24/02/2026", leads: 14 },
  { data: "25/02/2026", leads: 12 },
  { data: "26/02/2026", leads: 6 },
  { data: "27/02/2026", leads: 4 },
  { data: "28/02/2026", leads: 9 },
];

export const tabelaLeads: { cliente: string; titulo: string }[] = [
  { cliente: "Alpha Tech LTDA", titulo: "Revenue OS Enterprise" },
  { cliente: "Beta Solutions", titulo: "Core AI Platform" },
  { cliente: "Gamma Digital", titulo: "CRM Full Implementation" },
  { cliente: "Delta Corp", titulo: "MKT Automation Suite" },
  { cliente: "Epsilon Engenharia", titulo: "Revenue OS Starter" },
];

// ============================
// LEADS PERDIDOS — PAGE 4
// ============================

export const kpiLeadsPerdidos: KpiData[] = [
  { label: "Leads Perdidos", value: "123", raw: 123 },
];

export const tabelaPerdas: Lead[] = [
  { id: "1", cliente: "TechBR Systems", titulo: "Revenue OS Pro", responsavel: "Fernando Nascimento", dataTermino: "28/02/2026", origem: "Busca Paga", estagio: "Perdido", motivoPerda: "Sem retorno" },
  { id: "2", cliente: "MegaFlow LTDA", titulo: "Core AI Starter", responsavel: "Paula Ozaki", dataTermino: "27/02/2026", origem: "Facebook Ads", estagio: "Perdido", motivoPerda: "Cliente sem interesse" },
  { id: "3", cliente: "DataMind Corp", titulo: "CRM Full Enterprise", responsavel: "Arthur Matsubara", dataTermino: "26/02/2026", origem: "Prospecção Ativa", estagio: "Perdido", motivoPerda: "Budget limitado" },
  { id: "4", cliente: "InnoTech Brasil", titulo: "MKT Suite Basic", responsavel: "Fernando Nascimento", dataTermino: "25/02/2026", origem: "Busca Paga", estagio: "Perdido", motivoPerda: "Timing de contratação" },
  { id: "5", cliente: "CloudBase Sistemas", titulo: "BI Dashboard", responsavel: "Paula Ozaki", dataTermino: "24/02/2026", origem: "Indicação", estagio: "Perdido", motivoPerda: "Lead não qualificado" },
  { id: "6", cliente: "NetSolutions", titulo: "Revenue OS Basic", responsavel: "Fernando Nascimento", dataTermino: "23/02/2026", origem: "Busca Paga", estagio: "Perdido", motivoPerda: "Sem retorno" },
  { id: "7", cliente: "FlexWork Tech", titulo: "Core AI Enterprise", responsavel: "Arthur Matsubara", dataTermino: "22/02/2026", origem: "Outbound IA", estagio: "Perdido", motivoPerda: "Vitória da concorrente" },
  { id: "8", cliente: "Fusion Digital", titulo: "MKT Full Suite", responsavel: "Fernando Nascimento", dataTermino: "21/02/2026", origem: "Facebook Ads", estagio: "Perdido", motivoPerda: "Sem retorno" },
  { id: "9", cliente: "Apex Soluções", titulo: "CRM Starter", responsavel: "Paula Ozaki", dataTermino: "20/02/2026", origem: "Busca Paga", estagio: "Perdido", motivoPerda: "Timing de contratação" },
  { id: "10", cliente: "Nexus Comercial", titulo: "Revenue OS Pro", responsavel: "Fernando Nascimento", dataTermino: "19/02/2026", origem: "Prospecção Ativa", estagio: "Perdido", motivoPerda: "Budget limitado" },
];

export const perdaPorVendedor: BarData[] = [
  { name: "Fernando Nascimento", value: 42, color: "#E53E3E" },
  { name: "Paula Ozaki", value: 27, color: "#E53E3E" },
  { name: "Arthur Matsubara", value: 25, color: "#E53E3E" },
  { name: "Fabio Furtado", value: 1, color: "#E53E3E" },
];

export const motivosDaPerda: PieData[] = [
  { name: "Sem retorno", value: 26, percentage: 27.37, color: "#4A90D9" },
  { name: "Cliente sem interesse", value: 20, percentage: 21.05, color: "#E53E3E" },
  { name: "Timing de contratação", value: 16, percentage: 16.84, color: "#F6AD55" },
  { name: "Lead não qualificado", value: 11, percentage: 11.58, color: "#68D391" },
  { name: "Budget limitado", value: 10, percentage: 10.53, color: "#9F7AEA" },
  { name: "Sem Retorno 1 - Roleta", value: 9, percentage: 9.47, color: "#FC8181" },
  { name: "Vitória da concorrente", value: 1, percentage: 1.05, color: "#FBD38D" },
  { name: "Card duplicado", value: 1, percentage: 1.05, color: "#76E4F7" },
];

// ============================
// ATIVIDADES DOS CLOSERS — PAGE 5
// ============================

export const kpiAtividades: KpiData[] = [
  { label: "Total Atividades", value: "3.268", raw: 3268 },
  { label: "Tempo em Ligação", value: "(Blank)", raw: 0 },
];

export const atividadesPorTipo: BarData[] = [
  { name: "Telefone", value: 1890, color: "#4A90D9" },
  { name: "WhatsApp", value: 1295, color: "#68D391" },
  { name: "Conferência", value: 69, color: "#F6AD55" },
  { name: "Reunião", value: 14, color: "#9F7AEA" },
];

export const atividadesPorCloser: BarData[] = [
  { name: "Fernando Nascimento", value: 1339, color: "#E53E3E" },
  { name: "Arthur Matsubara", value: 1142, color: "#4A90D9" },
  { name: "Fran Eline", value: 787, color: "#9F7AEA" },
];

export const atividadesDiarias: DailyActivity[] = [
  { data: "01/03/2026", Arthur: 42, Fernando: 55, Fran: 30 },
  { data: "02/03/2026", Arthur: 38, Fernando: 48, Fran: 28 },
  { data: "03/03/2026", Arthur: 51, Fernando: 62, Fran: 35 },
  { data: "04/03/2026", Arthur: 45, Fernando: 58, Fran: 32 },
  { data: "05/03/2026", Arthur: 33, Fernando: 41, Fran: 22 },
  { data: "06/03/2026", Arthur: 28, Fernando: 35, Fran: 18 },
  { data: "07/03/2026", Arthur: 15, Fernando: 20, Fran: 10 },
  { data: "08/03/2026", Arthur: 44, Fernando: 53, Fran: 29 },
  { data: "09/03/2026", Arthur: 39, Fernando: 47, Fran: 26 },
  { data: "10/03/2026", Arthur: 55, Fernando: 68, Fran: 38 },
  { data: "11/03/2026", Arthur: 48, Fernando: 59, Fran: 33 },
  { data: "12/03/2026", Arthur: 36, Fernando: 44, Fran: 24 },
  { data: "13/03/2026", Arthur: 31, Fernando: 38, Fran: 21 },
  { data: "14/03/2026", Arthur: 12, Fernando: 15, Fran: 8 },
  { data: "15/03/2026", Arthur: 47, Fernando: 57, Fran: 31 },
  { data: "16/03/2026", Arthur: 43, Fernando: 52, Fran: 28 },
  { data: "17/03/2026", Arthur: 58, Fernando: 71, Fran: 40 },
  { data: "18/03/2026", Arthur: 50, Fernando: 62, Fran: 35 },
  { data: "19/03/2026", Arthur: 37, Fernando: 46, Fran: 25 },
  { data: "20/03/2026", Arthur: 32, Fernando: 40, Fran: 22 },
  { data: "21/03/2026", Arthur: 14, Fernando: 18, Fran: 9 },
  { data: "22/03/2026", Arthur: 46, Fernando: 56, Fran: 30 },
  { data: "23/03/2026", Arthur: 40, Fernando: 49, Fran: 27 },
  { data: "24/03/2026", Arthur: 54, Fernando: 66, Fran: 37 },
  { data: "25/03/2026", Arthur: 49, Fernando: 60, Fran: 34 },
  { data: "26/03/2026", Arthur: 35, Fernando: 43, Fran: 23 },
  { data: "27/03/2026", Arthur: 30, Fernando: 37, Fran: 20 },
  { data: "28/03/2026", Arthur: 13, Fernando: 16, Fran: 8 },
  { data: "29/03/2026", Arthur: 45, Fernando: 55, Fran: 30 },
  { data: "30/03/2026", Arthur: 41, Fernando: 50, Fran: 27 },
  { data: "31/03/2026", Arthur: 56, Fernando: 69, Fran: 38 },
];

export const atividadesSemanal: WeeklyActivity[] = [
  { semana: "WN 10 2026", Arthur: 251, Fernando: 479, Fran: 0 },
  { semana: "WN 11 2026", Arthur: 256, Fernando: 274, Fran: 0 },
  { semana: "WN 12 2026", Arthur: 314, Fernando: 290, Fran: 158 },
  { semana: "WN 13 2026", Arthur: 263, Fernando: 432, Fran: 227 },
  { semana: "WN 14 2026", Arthur: 197, Fernando: 0, Fran: 0 },
];

// ============================
// MRR — PAGE 6
// ============================

export const mrrMensal: { mes: string; mrr: number; novoMrr: number; churn: number }[] = [
  { mes: "Jan/25", mrr: 10200, novoMrr: 2100, churn: 300 },
  { mes: "Fev/25", mrr: 11800, novoMrr: 2500, churn: 200 },
  { mes: "Mar/25", mrr: 12600, novoMrr: 1800, churn: 400 },
  { mes: "Abr/25", mrr: 13100, novoMrr: 2200, churn: 350 },
  { mes: "Mai/25", mrr: 13900, novoMrr: 1900, churn: 250 },
  { mes: "Jun/25", mrr: 14200, novoMrr: 1600, churn: 450 },
  { mes: "Jul/25", mrr: 14800, novoMrr: 2000, churn: 200 },
  { mes: "Ago/25", mrr: 15100, novoMrr: 1700, churn: 300 },
  { mes: "Set/25", mrr: 15600, novoMrr: 1900, churn: 250 },
  { mes: "Out/25", mrr: 15900, novoMrr: 1500, churn: 400 },
  { mes: "Nov/25", mrr: 16100, novoMrr: 1800, churn: 350 },
  { mes: "Dez/25", mrr: 16466, novoMrr: 2000, churn: 200 },
];

export const clientesMrr: { cliente: string; mrr: number; produto: string; inicio: string }[] = [
  { cliente: "Solar Energia LTDA", mrr: 8000, produto: "Revenue OS", inicio: "Jan/2024" },
  { cliente: "TechFlow Sistemas", mrr: 4166, produto: "Core AI", inicio: "Mar/2024" },
  { cliente: "Grupo Meridian", mrr: 2500, produto: "CRM|FULL", inicio: "Jun/2024" },
  { cliente: "Inova Construções", mrr: 1800, produto: "Revenue OS", inicio: "Set/2024" },
];

// ============================
// RANKING DE VENDEDORES — PAGE 7
// ============================

export interface Vendedor {
  nome: string;
  vendas: number;
  mrr: number;
  receita: number;
  conversao: number;
  posicao: number;
}

export const rankingVendedores: Vendedor[] = [
  { nome: "Fernando Nascimento", vendas: 3, mrr: 9800, receita: 62550, conversao: 4.2, posicao: 1 },
  { nome: "Arthur Matsubara", vendas: 1, mrr: 4166, receita: 21000, conversao: 2.8, posicao: 2 },
  { nome: "Paula Ozaki", vendas: 1, mrr: 2500, receita: 7000, conversao: 1.5, posicao: 3 },
];

// ============================
// FILTER OPTIONS
// ============================

export const anos = ["2023", "2024", "2025", "2026"];
export const meses = [
  { value: "01", label: "Jan" },
  { value: "02", label: "Fev" },
  { value: "03", label: "Mar" },
  { value: "04", label: "Abr" },
  { value: "05", label: "Mai" },
  { value: "06", label: "Jun" },
  { value: "07", label: "Jul" },
  { value: "08", label: "Ago" },
  { value: "09", label: "Set" },
  { value: "10", label: "Out" },
  { value: "11", label: "Nov" },
  { value: "12", label: "Dez" },
];

// ============================
// UTILITY FUNCTIONS
// ============================

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("pt-BR").format(value);
}
