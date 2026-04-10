'use client'
import { useApiData } from '@/lib/useData'
import { KpiCard } from '@/components/KpiCard'
import { ChartCard } from '@/components/ChartCard'
import { DataTable } from '@/components/DataTable'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'

const COLORS = ['#E53E3E','#4A90D9','#7B68EE','#F6AD55','#48BB78','#ECC94B','#FC8181','#63B3ED']

const fmtBRL = (v: number) =>
  `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`

const tooltipStyle = {
  contentStyle: { background:'#1F2235', border:'1px solid #2A2D45', color:'#fff', fontSize:11 },
  labelStyle: { color:'#A0AEC0' },
}

interface PipelineData {
  totalEntrada: number
  count: number
  lista: { cliente: string; entrada: number; estagio: string; pipeline: string; responsavel: string; createDate: string }[]
  porEstagio: { nome: string; count: number; valor: number }[]
  porResponsavel: { nome: string; count: number; valor: number }[]
  porProduto: { produto: string; count: number }[]
}

export function PagePipeline() {
  const { data, loading, error } = useApiData<PipelineData>('/api/dashboard/pipeline')

  return (
    <div style={{ padding: 24 }}>
      {error && <div style={{ color:'#FC8181', padding:12, background:'rgba(229,62,62,0.1)', borderRadius:6, marginBottom:16 }}>Erro: {error}</div>}

      {/* KPIs */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(180px, 1fr))', gap:12, marginBottom:20 }}>
        <KpiCard label="Total em Negociação" value={data ? fmtBRL(data.totalEntrada) : '—'} color="blue" loading={loading} />
        <KpiCard label="Deals Ativos" value={data?.count ?? '—'} color="purple" loading={loading} />
        <KpiCard label="Ticket Médio Pipeline" value={data && data.count ? fmtBRL(data.totalEntrada / data.count) : '—'} color="yellow" loading={loading} />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:20 }}>
        <ChartCard title="Por Estágio (valor)" height={220}>
          <ResponsiveContainer>
            <BarChart data={data?.porEstagio ?? []} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2D45" horizontal={false} />
              <XAxis type="number" tickFormatter={v => `R$${(v/1000).toFixed(0)}k`} tick={{ fill:'#718096', fontSize:10 }} />
              <YAxis dataKey="nome" type="category" width={100} tick={{ fill:'#718096', fontSize:10 }} />
              <Tooltip {...tooltipStyle} formatter={(v: unknown) => [fmtBRL(Number(v)), 'Valor']} />
              <Bar dataKey="valor" fill="#4A90D9" radius={[0,3,3,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Por Pipeline/Produto" height={220}>
          <ResponsiveContainer>
            <PieChart>
              <Pie data={data?.porProduto ?? []} dataKey="count" nameKey="produto" cx="50%" cy="50%" outerRadius={80}>
                {(data?.porProduto ?? []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip {...tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <ChartCard title="Deals em Negociação (Top 20)" height="auto">
        <DataTable
          columns={[
            { key:'cliente', label:'Cliente/Negócio' },
            { key:'entrada', label:'Valor', render:(v: unknown) => fmtBRL(v as number) },
            { key:'estagio', label:'Estágio' },
            { key:'pipeline', label:'Pipeline' },
            { key:'responsavel', label:'Responsável' },
            { key:'createDate', label:'Criado em', render:(v: unknown) => v ? String(v).slice(0,10) : '—' },
          ]}
          rows={(data?.lista ?? []) as Record<string, unknown>[]}
          maxHeight={300}
        />
      </ChartCard>
    </div>
  )
}
