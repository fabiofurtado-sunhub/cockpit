'use client'
import { useState } from 'react'
import { useApiData } from '@/lib/useData'
import { KpiCard } from '@/components/KpiCard'
import { ChartCard } from '@/components/ChartCard'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell,
} from 'recharts'

const COLORS = ['#E53E3E','#4A90D9','#7B68EE','#F6AD55','#48BB78','#ECC94B','#FC8181','#63B3ED']

const tooltipStyle = {
  contentStyle: { background:'#1F2235', border:'1px solid #2A2D45', color:'#fff', fontSize:11 },
  labelStyle: { color:'#A0AEC0' },
}

interface LeadsData {
  total: number
  ganhos: number
  perdidos: number
  noFunil: number
  taxaConversao: string
  porConsultor: { nome: string; count: number }[]
  porEstagio: { nome: string; count: number }[]
  porOrigem: { origem: string; count: number }[]
  serieDia: { dia: string; v: number }[]
}

const MONTHS = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']

export function PageLeads() {
  const currentDate = new Date()
  const [ano, setAno] = useState(currentDate.getFullYear())
  const [mes, setMes] = useState(currentDate.getMonth() + 1)

  const url = `/api/dashboard/leads?ano=${ano}&mes=${mes}`
  const { data, loading, error } = useApiData<LeadsData>(url)

  return (
    <div style={{ padding: 24 }}>
      {/* Filtros */}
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

      {/* KPIs */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(160px, 1fr))', gap:12, marginBottom:20 }}>
        <KpiCard label="Total de Leads" value={data?.total ?? '—'} color="blue" loading={loading} />
        <KpiCard label="Ganhos" value={data?.ganhos ?? '—'} color="green" loading={loading} />
        <KpiCard label="Perdidos" value={data?.perdidos ?? '—'} color="red" loading={loading} />
        <KpiCard label="No Funil" value={data?.noFunil ?? '—'} color="yellow" loading={loading} />
        <KpiCard label="Taxa Conversão" value={data ? `${data.taxaConversao}%` : '—'} color="purple" loading={loading} />
      </div>

      {/* Lead entry by day */}
      <div style={{ marginBottom: 16 }}>
      <ChartCard title="Leads por Dia do Mês" height={180}>
        <ResponsiveContainer>
          <LineChart data={data?.serieDia ?? []}>
            <CartesianGrid strokeDasharray="3 3" stroke="#2A2D45" />
            <XAxis dataKey="dia" tick={{ fill:'#718096', fontSize:9 }} />
            <YAxis tick={{ fill:'#718096', fontSize:10 }} allowDecimals={false} />
            <Tooltip {...tooltipStyle} />
            <Line type="monotone" dataKey="v" stroke="#4A90D9" dot={false} strokeWidth={2} name="Leads" />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:16, marginBottom:20 }}>
        <ChartCard title="Por Consultor" height={220}>
          <ResponsiveContainer>
            <BarChart data={data?.porConsultor ?? []} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2D45" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fill:'#718096', fontSize:10 }} />
              <YAxis dataKey="nome" type="category" width={90} tick={{ fill:'#718096', fontSize:10 }} />
              <Tooltip {...tooltipStyle} />
              <Bar dataKey="count" fill="#7B68EE" radius={[0,3,3,0]} name="Leads" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Por Estágio" height={220}>
          <ResponsiveContainer>
            <BarChart data={data?.porEstagio ?? []} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2D45" horizontal={false} />
              <XAxis type="number" allowDecimals={false} tick={{ fill:'#718096', fontSize:10 }} />
              <YAxis dataKey="nome" type="category" width={90} tick={{ fill:'#718096', fontSize:10 }} />
              <Tooltip {...tooltipStyle} />
              <Bar dataKey="count" fill="#F6AD55" radius={[0,3,3,0]} name="Leads" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Por Origem (Tag)" height={220}>
          <ResponsiveContainer>
            <PieChart>
              <Pie data={data?.porOrigem ?? []} dataKey="count" nameKey="origem" cx="50%" cy="50%" outerRadius={75}>
                {(data?.porOrigem ?? []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip {...tooltipStyle} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </div>
  )
}
