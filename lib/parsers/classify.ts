import { normalizeKey } from "./normalize";

export type FileType =
  | "criados"
  | "aberto"
  | "propostas"
  | "perdidos"
  | "financeiro"
  | "call_reports"
  | "interacoes"
  | "unknown";

export const FILE_TYPE_LABELS: Record<FileType, string> = {
  criados: "Negócios criados no mês",
  aberto: "Negócios em aberto (pipeline)",
  propostas: "Propostas do mês",
  perdidos: "Negócios perdidos do mês",
  financeiro: "Controle de vendas / financeiro",
  call_reports: "Relatório de ligações",
  interacoes: "Registros de interação",
  unknown: "Não classificado",
};

/**
 * Classify an uploaded file by its name. Matches the standard
 * monthly exports the user feeds in (PT-BR names, with or
 * without "(N)" suffixes added by the browser on re-download).
 */
export function classifyFile(fileName: string): FileType {
  const n = normalizeKey(fileName);

  if (n.includes("call_report") || n.includes("call report")) return "call_reports";
  if (n.includes("registros de interacao") || n.includes("interacao") || n.includes("interacoes"))
    return "interacoes";
  if (n.includes("controle vendas") || n.includes("controle de vendas") || n.includes("financeiro"))
    return "financeiro";
  if (n.includes("perdid")) return "perdidos";
  if (n.includes("proposta")) return "propostas";
  if (n.includes("em aberto") || n.includes("negocios em aberto")) return "aberto";
  if (n.includes("criados") || n.includes("criado")) return "criados";

  return "unknown";
}

const MONTHS: Record<string, number> = {
  jan: 1, janeiro: 1,
  fev: 2, fevereiro: 2,
  mar: 3, marco: 3,
  abr: 4, abril: 4,
  mai: 5, maio: 5,
  jun: 6, junho: 6,
  jul: 7, julho: 7,
  ago: 8, agosto: 8,
  set: 9, setembro: 9,
  out: 10, outubro: 10,
  nov: 11, novembro: 11,
  dez: 12, dezembro: 12,
};

export interface InferredPeriod {
  month: number;
  year: number;
}

/**
 * Try to infer the period (month/year) from a filename like
 * "cimerian_performance_maio2026" or "...(JUNHO - 2026)".
 * Returns null when nothing is found (caller then asks the user).
 */
export function inferPeriodFromName(fileName: string): InferredPeriod | null {
  const n = normalizeKey(fileName);

  // a 4-digit year anywhere
  const yearMatch = n.match(/(20\d{2})/);
  const year = yearMatch ? parseInt(yearMatch[1], 10) : null;

  // month name
  let month: number | null = null;
  for (const [name, num] of Object.entries(MONTHS)) {
    if (new RegExp(`\\b${name}\\b`).test(n) || n.includes(name)) {
      month = num;
      break;
    }
  }

  // numeric mm/yyyy or yyyy-mm
  if (!month) {
    const mY = n.match(/\b(0?[1-9]|1[0-2])[/\-](20\d{2})\b/);
    if (mY) month = parseInt(mY[1], 10);
    const yM = n.match(/(20\d{2})[/\-](0?[1-9]|1[0-2])\b/);
    if (yM && !month) month = parseInt(yM[2], 10);
  }

  if (month && year) return { month, year };
  return null;
}

export function periodKey(year: number, month: number): string {
  return `${year}-${String(month).padStart(2, "0")}`;
}

const MONTH_LABELS = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

export function periodLabel(year: number, month: number): string {
  return `${MONTH_LABELS[month - 1]} ${year}`;
}
