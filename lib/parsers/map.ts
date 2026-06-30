import type { FileType } from "./classify";
import {
  pickStr,
  pickNumber,
  pickDate,
  pick,
  normalizeTemperatura,
} from "./normalize";
import type { NewDeal, NewActivity, NewFinancialEntry } from "@/lib/db/schema";

// Records without periodId — the ingest step injects it.
export type DealInput = Omit<NewDeal, "periodId" | "id">;
export type ActivityInput = Omit<NewActivity, "periodId" | "id">;
export type FinancialInput = Omit<NewFinancialEntry, "periodId" | "id">;

export interface MappedRecords {
  deals: DealInput[];
  activities: ActivityInput[];
  financial: FinancialInput[];
}

// ---- candidate header names (accent/case-insensitive, partial match) ----
const C = {
  cliente: ["cliente", "empresa", "conta", "organizacao", "nome do cliente", "razao social"],
  titulo: ["titulo", "negocio", "oportunidade", "nome do negocio", "deal", "card"],
  responsavel: [
    "responsavel", "comercial", "consultor", "closer", "vendedor",
    "proprietario", "owner", "dono", "sdr",
  ],
  origem: ["origem", "fonte", "source", "canal", "utm"],
  estagio: ["estagio", "etapa", "fase", "stage", "funil", "status"],
  temperatura: ["temperatura", "temp"],
  produto: ["produto", "plano", "servico", "item", "solucao"],
  entrada: ["entrada imediata", "entrada", "setup", "valor entrada", "one time", "one-time", "implantacao"],
  mrr: ["mrr", "recorrencia", "recorrente", "mensalidade", "valor recorrente", "valor mensal"],
  vgv: ["vgv", "valor total", "valor do negocio", "valor global", "ticket", "amount", "valor"],
  motivo: ["motivo da perda", "motivo perda", "motivo", "razao", "perda"],
  dataCriacao: ["data de criacao", "criado em", "data criacao", "created", "data de entrada", "entrada em", "data"],
  dataTermino: [
    "data de termino", "data termino", "data de fechamento", "fechamento",
    "encerramento", "data de perda", "perdido em", "closed", "data conclusao",
  ],
  // activities
  closer: ["closer", "responsavel", "usuario", "user", "agente", "operador", "vendedor", "owner", "quem"],
  tipoAtiv: ["tipo de atividade", "tipo de interacao", "atividade", "tipo", "canal", "type", "direction"],
  dataAtiv: ["data da atividade", "data", "date", "criado em", "timestamp", "quando", "data hora"],
  quantidade: ["quantidade", "qtd", "total", "count", "ligacoes", "chamadas", "registros"],
  duracao: ["duracao", "tempo", "duration", "minutos", "tempo em ligacao", "talk time", "segundos"],
  // financeiro
  valorRecebido: ["valor recebido", "recebido", "valor pago", "valor liquido", "pago", "valor", "total", "entrada"],
  categoria: ["categoria", "segmento", "linha", "tipo de produto", "tipo"],
  dataFin: ["data recebimento", "data de pagamento", "data pagamento", "competencia", "vencimento", "data"],
};

function dealStatus(type: FileType): string {
  switch (type) {
    case "criados": return "criado";
    case "aberto": return "aberto";
    case "propostas": return "proposta";
    case "perdidos": return "perdido";
    default: return "aberto";
  }
}

function isEmptyRow(row: Record<string, unknown>): boolean {
  return Object.values(row).every(
    (v) => v === null || v === undefined || String(v).trim() === "",
  );
}

function mapDeal(row: Record<string, unknown>, type: FileType, sourceFile: string): DealInput {
  return {
    externalId: pickStr(row, ["id", "id do negocio", "codigo", "card id"]),
    cliente: pickStr(row, C.cliente),
    titulo: pickStr(row, C.titulo),
    responsavel: pickStr(row, C.responsavel),
    origem: pickStr(row, C.origem),
    estagio: pickStr(row, C.estagio),
    temperatura: normalizeTemperatura(pick(row, C.temperatura)),
    produto: pickStr(row, C.produto),
    status: dealStatus(type),
    entradaImediata: numToStr(pickNumber(row, C.entrada)),
    mrr: numToStr(pickNumber(row, C.mrr)),
    vgv: numToStr(pickNumber(row, C.vgv)),
    motivoPerda: type === "perdidos" ? pickStr(row, C.motivo) : null,
    dataCriacao: pickDate(row, C.dataCriacao),
    dataTermino: pickDate(row, C.dataTermino),
    sourceFile,
  };
}

function mapActivity(
  row: Record<string, unknown>,
  type: FileType,
  sourceFile: string,
): ActivityInput {
  const defaultTipo = type === "call_reports" ? "Telefone" : null;
  return {
    closer: pickStr(row, C.closer),
    tipo: pickStr(row, C.tipoAtiv) ?? defaultTipo,
    data: pickDate(row, C.dataAtiv),
    quantidade: pickNumber(row, C.quantidade) ?? 1,
    duracaoMin: numToStr(pickNumber(row, C.duracao)),
    sourceFile,
  };
}

function mapFinancial(row: Record<string, unknown>, sourceFile: string): FinancialInput {
  return {
    cliente: pickStr(row, C.cliente),
    produto: pickStr(row, C.produto),
    responsavel: pickStr(row, C.responsavel),
    origem: pickStr(row, C.origem),
    categoria: pickStr(row, C.categoria),
    valorRecebido: numToStr(pickNumber(row, C.valorRecebido)),
    mrr: numToStr(pickNumber(row, C.mrr)),
    data: pickDate(row, C.dataFin),
    sourceFile,
  };
}

// drizzle numeric columns are typed as string | null
function numToStr(n: number | null): string | null {
  return n === null ? null : String(n);
}

/**
 * Map parsed rows of a given file type into the typed records
 * that go into the deals / activities / financial tables.
 */
export function mapRows(
  rows: Record<string, unknown>[],
  type: FileType,
  sourceFile: string,
): MappedRecords {
  const out: MappedRecords = { deals: [], activities: [], financial: [] };
  const clean = rows.filter((r) => !isEmptyRow(r));

  switch (type) {
    case "criados":
    case "aberto":
    case "propostas":
    case "perdidos":
      out.deals = clean.map((r) => mapDeal(r, type, sourceFile));
      break;
    case "call_reports":
    case "interacoes":
      out.activities = clean.map((r) => mapActivity(r, type, sourceFile));
      break;
    case "financeiro":
      out.financial = clean.map((r) => mapFinancial(r, sourceFile));
      break;
    default:
      break;
  }
  return out;
}
