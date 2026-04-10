'use client'
import { useState } from 'react'
import { useApiData } from '@/lib/useData'
import { KpiCard } from '@/components/KpiCard'
import { ChartCard } from '@/components/ChartCard'
import { DataTable } from '@/components/DataTable'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts'

const COLORS = ['#E53E3E','#FC8181','#FEB2B2','#F6AD55','#7B68EE','#4A90D9','#48BB78','#ECC94B']

const fmtBRL = (v: number) =>
  `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`

const tooltipStyle = {
  contentStyle: { background:'#1F2235', border:'1px solid #2A2D45', color:'#fff', fontSize:11 },
  labelStyle: { color:'#A0AEC0' },
}

interface PerdidosData {
  total: number
  lista: { titulo: string; responsavel: string; motivo: string; valor: number; termino: string }[]
  porVendedor: { nome: string; count: number }[]
  motivoList: { motivo: string; count: number; pct: number }[]
}

const MONTHS = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']

export function PagePerdidos() {
  const currentDate = new Date()
  const [ano, setAno] = useState(currentDate.getFullYear())
  const [mes, setMes] = useState(currentDate.getMonth() + 1)

  const url = `/api/dashboard/perdidos?ano=${ano}&mes=${mes}`
  const { data, loading, error } = useApiData<PerdidosData>(url)

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display:'flex', gap:8, marginBottom:20 }}>
        <select value={mes} onChange={e => setMes(Number(e.target.value))}
          style={{ background:'#1A1D2E', border:'1px solid #2A2D45', color:'#fff', padding:'6px 12px', borderRadius:6, fontSize:12 }}>
          {MONTHS.map((m,i) => <option key={i+1} value={i+1}>{m}</option>)}
        </select>
        <select value={ano} onChange={e => setAno(Number(e.target.value))}
          style={{ background:'#1A1D2E', border:'1px solid #2A2D45', color:'#fff', padding:'6px 12px', borderRadius:6, fontSize:12 }}>
          {[2023,2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {error && <div style={{ color:'#FC8181', padding:12, background:'rgba(229,62,62,0.1)', borderRadius:6, marginBottom:16 }}>Erro: {error}</div>}

      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(180px, 1fr))', gap:12, marginBottom:20 }}>
        <KpiCard label="Total Perdidos" value={data?.total ?? '—'} color="red" loading={loading} />
        <KpiCard label="Motivos Distintos" value={data?.motivoList?.length ?? '—'} color="yellow" loading={loading} />
        <KpiCard label="Principal Motivo" value={data?.motivoList?.[0]?.motivo ?? '—'} sub={data?.motivoList?.[0] ? `${data.motivoList[0].pct}% dos casos` : undefined} color="purple" loading={loading} />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:20 }}>
        <ChartCard title="Motivos de Perda" height={220}>
          <ResponsiveContainer>
            <PieChart>
              <Pie data={data?.motivoList ?? []} dataKey="count" nameKey="motivo" cx="50%" cy="50%" outerRadius={80}
                label={({ name, percent }: { name?: string; percent?: number }) => `${String(name ?? '').slice(0,14)} ${((percent ?? 0)*100).toFixed(0)}%`} labelLine={false}>
                {(data?.motivoList ?? []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip {...tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Perdas por Vendedor" height={220}>
          <ResponsiveContainer>
            <BarChart data={data?.porVendedor ?? []} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2D45" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fill:'#718096', fontSize:10 }} />
              <YAxis dataKey="nome" type="category" width={100} tick={{ fill:'#718096', fontSize:10 }} />
              <Tooltip {...tooltipStyle} />
              <Bar dataKey="count" fill="#E53E3E" radius={[0,3,3,0]} name="Perdas" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Tabela motivos */}
      <div style={{ marginBottom: 16 }}>
        <ChartCard title="Ranking de Motivos" height="auto">
          <DataTable
            columns={[
              { key:'motivo', label:'Motivo' },
              { key:'count', label:'Qtd' },
              { key:'pct', label:'%', render:(v: unknown) => `${v}%` },
            ]}
            rows={(data?.motivoList ?? []) as Record<string, unknown>[]}
          />
        </ChartCard>
      </div>

      <ChartCard title="Deals Perdidos (últimos 30)" height="auto">
        <DataTable
          columns={[
            { key:'titulo', label:'Negócio' },
            { key:'responsavel', label:'Responsável' },
            { key:'motivo', label:'Motivo' },
            { key:'valor', label:'Valor', render:(v: unknown) => fmtBRL(v as number) },
            { key:'termino', label:'Data' },
          ]}
          rows={(data?.lista ?? []) as Record<string, unknown>[]}
          maxHeight={280}
        />
      </ChartCard>
    </div>
  )
}
