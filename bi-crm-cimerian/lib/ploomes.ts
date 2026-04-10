// /lib/ploomes.ts
// Cliente server-side para a API do Ploomes CRM
// A API usa OData v4: $filter, $expand, $top, $skip, $orderby, $count=true

const BASE = process.env.PLOOMES_BASE_URL!
const KEY  = process.env.PLOOMES_API_KEY!

const headers = {
  'User-Key': KEY,
  'Content-Type': 'application/json',
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { headers, cache: 'no-store' })
  if (!res.ok) throw new Error(`Ploomes API error: ${res.status} ${path}`)
  return res.json()
}

// ─── Tipos base Ploomes ────────────────────────────────────────────────────
export interface PloomesUser {
  Id: number
  Name: string
  Email: string
  Active: boolean
}

export interface PloomesDeal {
  Id: number
  Name: string
  TotalValue: number
  AmountValue: number
  CreateDate: string        // ISO date
  UpdateDate: string
  FinishDate: string | null
  StatusTypeId: number      // 1=Aberto 2=Ganho 3=Perdido
  UserId: number
  User?: PloomesUser
  StageId: number
  Stage?: { Id: number; Name: string }
  PipelineId: number
  Pipeline?: { Id: number; Name: string }
  LostReasonId?: number
  LostReason?: { Id: number; Name: string }
  Tags?: { Id: number; Name: string }[]
  OtherProperties?: Record<string, unknown>[] // campos customizados
}

export interface PloomesTask {
  Id: number
  Name: string
  CreateDate: string
  DueDate: string
  FinishDate: string | null
  Duration: number          // segundos (para ligações)
  UserId: number
  User?: PloomesUser
  TaskTypeId: number
  TaskType?: { Id: number; Name: string }
  DealId?: number
}

export interface PloomesPipeline {
  Id: number
  Name: string
  Stages?: { Id: number; Name: string; Order: number }[]
}

export interface PloomesResponse<T> {
  value: T[]
  '@odata.count'?: number
}

// ─── Funções de dados ─────────────────────────────────────────────────────

export async function getUsers(): Promise<PloomesUser[]> {
  const r = await get<PloomesResponse<PloomesUser>>('/Users?$filter=Active eq true&$top=100')
  return r.value
}

export async function getPipelines(): Promise<PloomesPipeline[]> {
  const r = await get<PloomesResponse<PloomesPipeline>>('/Pipelines?$expand=Stages')
  return r.value
}

// Todos os deals com expansões — pagina em blocos de 200
export async function getAllDeals(
  filter?: string,
  dateFrom?: string,
  dateTo?: string
): Promise<PloomesDeal[]> {
  const filters: string[] = []
  if (filter) filters.push(filter)
  if (dateFrom) filters.push(`CreateDate ge ${dateFrom}`)
  if (dateTo)   filters.push(`CreateDate le ${dateTo}`)

  const where = filters.length ? `&$filter=${filters.join(' and ')}` : ''
  const expand = '$expand=User,Stage,Pipeline,LostReason,Tags'
  const orderby = '$orderby=CreateDate desc'

  let all: PloomesDeal[] = []
  let skip = 0
  const top = 200

  while (true) {
    const r = await get<PloomesResponse<PloomesDeal>>(
      `/Deals?${expand}&${orderby}&$top=${top}&$skip=${skip}${where}`
    )
    all = all.concat(r.value)
    if (r.value.length < top) break
    skip += top
  }
  return all
}

// Deals por status
export async function getDealsGanhos(dateFrom?: string, dateTo?: string) {
  return getAllDeals('StatusTypeId eq 2', dateFrom, dateTo)
}
export async function getDealsPerdidos(dateFrom?: string, dateTo?: string) {
  return getAllDeals('StatusTypeId eq 3', dateFrom, dateTo)
}
export async function getDealsAbertos() {
  return getAllDeals('StatusTypeId eq 1')
}

// Atividades com tipo e usuário
export async function getTasks(dateFrom?: string, dateTo?: string): Promise<PloomesTask[]> {
  const filters: string[] = []
  if (dateFrom) filters.push(`CreateDate ge ${dateFrom}`)
  if (dateTo)   filters.push(`CreateDate le ${dateTo}`)
  const where = filters.length ? `&$filter=${filters.join(' and ')}` : ''

  let all: PloomesTask[] = []
  let skip = 0
  const top = 500
  while (true) {
    const r = await get<PloomesResponse<PloomesTask>>(
      `/Tasks?$expand=User,TaskType&$top=${top}&$skip=${skip}&$orderby=CreateDate desc${where}`
    )
    all = all.concat(r.value)
    if (r.value.length < top) break
    skip += top
  }
  return all
}

export async function getTaskTypes() {
  const r = await get<PloomesResponse<{ Id: number; Name: string }>>('/TaskTypes')
  return r.value
}

// Receita recebida (deals ganhos com FinishDate no período)
export async function getReceitaPeriodo(dateFrom: string, dateTo: string): Promise<PloomesDeal[]> {
  const r = await get<PloomesResponse<PloomesDeal>>(
    `/Deals?$expand=User,Stage,Pipeline,Tags&$filter=StatusTypeId eq 2 and FinishDate ge ${dateFrom} and FinishDate le ${dateTo}&$orderby=FinishDate desc&$top=500`
  )
  return r.value
}
