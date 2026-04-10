'use client'
import { useState } from 'react'
import { useApiData } from '@/lib/useData'
import { KpiCard } from '@/components/KpiCard'
import { ChartCard } from '@/components/ChartCard'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, PieChart, Pie, Cell,
} from 'recharts'

const COLORS = ['#E53E3E','#4A90D9','#7B68EE','#F6AD55','#48BB78','#ECC94B','#FC8181','#63B3ED']

const tooltipStyle = {
  contentStyle: { background:'#1F2235', border:'1px solid #2A2D45', color:'#fff', fontSize:11 },
  labelStyle: { color:'#A0AEC0' },
}

interface AtividadesData {
  total: number
  tempoLigacao: string
  closers: string[]
  porTipo: { tipo: string; count: number }[]
  porCloser: { nome: string; count: number }[]
  semanal: Record<string, unknown>[]
  diario: Record<string, unknown>[]
}

const MONTHS = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']

export function PageAtividades() {
  const currentDate = new Date()
  const [ano, setAno] = useState(currentDate.getFullYear())
  const [mes, setMes] = useState(currentDate.getMonth() + 1)

  const url = `/api/dashboard/atividades?ano=${ano}&mes=${mes}`
  const { data, loading, error } = useApiData<AtividadesData>(url)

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
        <KpiCard label="Total de Atividades" value={data?.total ?? '—'} color="blue" loading={loading} />
        <KpiCard label="Tempo em Ligação" value={data?.tempoLigacao ?? '—'} color="green" loading={loading} />
        <KpiCard label="Closers Ativos" value={data?.closers?.length ?? '—'} color="purple" loading={loading} />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:20 }}>
        <ChartCard title="Por Tipo de Atividade" height={220}>
          <ResponsiveContainer>
            <PieChart>
              <Pie data={data?.porTipo ?? []} dataKey="count" nameKey="tipo" cx="50%" cy="50%" outerRadius={80}
                label={({ name, percent }: { name?: string; percent?: number }) => `${String(name ?? '').slice(0,12)} ${((percent ?? 0)*100).toFixed(0)}%`} labelLine={false}>
                {(data?.porTipo ?? []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip {...tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Atividades por Closer" height={220}>
          <ResponsiveContainer>
            <BarChart data={data?.porCloser ?? []} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2D45" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fill:'#718096', fontSize:10 }} />
              <YAxis dataKey="nome" type="category" width={100} tick={{ fill:'#718096', fontSize:10 }} />
              <Tooltip {...tooltipStyle} />
              <Bar dataKey="count" fill="#4A90D9" radius={[0,3,3,0]} name="Atividades" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Gráfico semanal por closer */}
      <ChartCard title="Atividades Semanais por Closer" height={220}>
        <ResponsiveContainer>
          <BarChart data={data?.semanal ?? []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2A2D45" />
            <XAxis dataKey="semana" tick={{ fill:'#718096', fontSize:10 }} />
            <YAxis allowDecimals={false} tick={{ fill:'#718096', fontSize:10 }} />
            <Tooltip {...tooltipStyle} />
            <Legend wrapperStyle={{ fontSize:11, color:'#A0AEC0' }} />
            {(data?.closers ?? []).map((c, i) => (
              <Bar key={c} dataKey={c} stackId="s" fill={COLORS[i % COLORS.length]} name={c} />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  )
}
