'use client'
import { useState } from 'react'
import { useApiData } from '@/lib/useData'
import { KpiCard } from '@/components/KpiCard'
import { ChartCard } from '@/components/ChartCard'
import { DataTable } from '@/components/DataTable'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell, Legend,
} from 'recharts'

const COLORS = ['#E53E3E','#4A90D9','#7B68EE','#F6AD55','#48BB78','#ECC94B','#FC8181','#63B3ED']

const fmtBRL = (v: number) =>
  `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`

const tooltipStyle = {
  contentStyle: { background:'#1F2235', border:'1px solid #2A2D45', color:'#fff', fontSize:11 },
  labelStyle: { color:'#A0AEC0' },
}

interface VisaoGeralData {
  kpi: { valorRecebido: number; qtdVendas: number; ticketMedio: number; metaTotal: number; abertos: number }
  topClientes: { cliente: string; vgv: number; produto: string; responsavel: string; finishDate: string | null }[]
  porResponsavel: { nome: string; valor: number; count: number }[]
  porEmpresa: { empresa: string; valor: number }[]
}

const MONTHS = ['Jan','Fev','Mar','Abr','Mai','Jun','Jul','Ago','Set','Out','Nov','Dez']

export function PageVisaoGeral() {
  const currentDate = new Date()
  const [ano, setAno] = useState(currentDate.getFullYear())
  const [mes, setMes] = useState(currentDate.getMonth() + 1)

  const url = `/api/dashboard/visao-geral?ano=${ano}&mes=${mes}`
  const { data, loading, error } = useApiData<VisaoGeralData>(url)

  const pct = data ? Math.min(100, (data.kpi.valorRecebido / data.kpi.metaTotal) * 100) : 0

  return (
    <div style={{ padding: 24 }}>
      {/* Filtros */}
      <div style={{ display:'flex', gap:8, marginBottom:20 }}>
        <select
          value={mes}
          onChange={e => setMes(Number(e.target.value))}
          style={{ background:'#1A1D2E', border:'1px solid #2A2D45', color:'#fff', padding:'6px 12px', borderRadius:6, fontSize:12 }}
        >
          {MONTHS.map((m,i) => <option key={i+1} value={i+1}>{m}</option>)}
        </select>
        <select
          value={ano}
          onChange={e => setAno(Number(e.target.value))}
          style={{ background:'#1A1D2E', border:'1px solid #2A2D45', color:'#fff', padding:'6px 12px', borderRadius:6, fontSize:12 }}
        >
          {[2023,2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {error && <div style={{ color:'#FC8181', padding:12, background:'rgba(229,62,62,0.1)', borderRadius:6, marginBottom:16 }}>Erro: {error}</div>}

      {/* KPIs */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(180px, 1fr))', gap:12, marginBottom:20 }}>
        <KpiCard label="Receita Recebida" value={data ? fmtBRL(data.kpi.valorRecebido) : '—'} color="green" loading={loading} />
        <KpiCard label="Nº de Vendas" value={data?.kpi.qtdVendas ?? '—'} color="blue" loading={loading} />
        <KpiCard label="Ticket Médio" value={data ? fmtBRL(data.kpi.ticketMedio) : '—'} color="purple" loading={loading} />
        <KpiCard label="Meta Mensal" value={fmtBRL(120000)} sub={`${pct.toFixed(1)}% atingida`} color="yellow" loading={false} />
        <KpiCard label="Em Negociação" value={data?.kpi.abertos ?? '—'} color="red" loading={loading} />
      </div>

      {/* Meta progress bar */}
      {data && (
        <div style={{ background:'#1A1D2E', border:'1px solid #2A2D45', borderRadius:8, padding:16, marginBottom:20 }}>
          <div style={{ display:'flex', justifyContent:'space-between', fontSize:11, color:'#718096', marginBottom:6 }}>
            <span>Meta do mês: {fmtBRL(data.kpi.metaTotal)}</span>
            <span style={{ color: pct >= 100 ? '#48BB78' : '#ECC94B' }}>{pct.toFixed(1)}%</span>
          </div>
          <div style={{ height:8, background:'#2A2D45', borderRadius:4, overflow:'hidden' }}>
            <div style={{ height:'100%', width:`${pct}%`, background: pct >= 100 ? '#48BB78' : '#E53E3E', borderRadius:4, transition:'width 0.5s' }} />
          </div>
        </div>
      )}

      {/* Charts row */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:20 }}>
        <ChartCard title="Receita por Responsável" height={220}>
          <ResponsiveContainer>
            <BarChart data={data?.porResponsavel ?? []} margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2D45" />
              <XAxis dataKey="nome" tick={{ fill:'#718096', fontSize:10 }} />
              <YAxis tickFormatter={v => `R$${(v/1000).toFixed(0)}k`} tick={{ fill:'#718096', fontSize:10 }} />
              <Tooltip {...tooltipStyle} formatter={(v: unknown) => [fmtBRL(Number(v)), 'Receita']} />
              <Bar dataKey="valor" fill="#E53E3E" radius={[3,3,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Receita por Empresa (Top 8)" height={220}>
          <ResponsiveContainer>
            <PieChart>
              <Pie data={data?.porEmpresa ?? []} dataKey="valor" nameKey="empresa" cx="50%" cy="50%" outerRadius={80} label={({ name, percent }: { name?: string; percent?: number }) => `${(name ?? '').slice(0,12)} ${((percent ?? 0)*100).toFixed(0)}%`} labelLine={false}>
                {(data?.porEmpresa ?? []).map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip {...tooltipStyle} formatter={(v: unknown) => [fmtBRL(Number(v)), 'Valor']} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Top clientes table */}
      <ChartCard title="Top Clientes do Mês" height="auto" as="div">
        <DataTable
          columns={[
            { key:'cliente', label:'Cliente' },
            { key:'vgv', label:'Valor', render:(v: unknown) => fmtBRL(v as number) },
            { key:'produto', label:'Produto/Estágio' },
            { key:'responsavel', label:'Responsável' },
            { key:'finishDate', label:'Fechamento', render:(v: unknown) => v ? String(v).slice(0,10) : '—' },
          ]}
          rows={(data?.topClientes ?? []) as Record<string, unknown>[]}
          maxHeight={280}
        />
      </ChartCard>
    </div>
  )
}
