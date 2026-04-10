// /lib/types.ts

export interface KpiData {
  valorRecebido: number
  mrr: number
  ticketMedio: number
  qtdVendas: number
  metaTotal: number
}

export interface VendedorStats {
  nome: string
  userId: number
  leadsTotal: number
  ganhos: number
  perdidos: number
  conversao: number
  receita: number
  mrr: number
  atividades: number
}

export interface FunilStage {
  nome: string
  count: number
}

export interface OrigemData {
  origem: string
  count: number
}

export interface TemperaturaData {
  temp: string
  count: number
  valor: number
}

export interface MotivoPerda {
  motivo: string
  count: number
  pct: number
}

export interface AtividadeSemanal {
  semana: string
  [closerName: string]: number | string
}
