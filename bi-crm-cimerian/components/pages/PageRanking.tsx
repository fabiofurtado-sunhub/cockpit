'use client'
import { useState } from 'react'
import { useApiData } from '@/lib/useData'
import { KpiCard } from '@/components/KpiCard'
import { ChartCard } from '@/components/ChartCard'
import { DataTable } from '@/components/DataTable'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from 'recharts'

const fmtBRL = (v: number) =>
  `R$ ${v.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`

const tooltipStyle = {
  contentStyle: { background:'#1F2235', border:'1px solid #2A2D45', color:'#fff', fontSize:11 },
  labelStyle: { color:'#A0AEC0' },
}

interface RankingEntry {
  pos: number
  nome: string
  userId: number
  leads: number
  ganhos: number
  perdidos: number
  receita: number
  atividades: number
  conversao: number
}

interface RankingData {
  ranking: RankingEntry[]
}

const medals = ['🥇','🥈','🥉']

export function PageRanking() {
  const currentDate = new Date()
  const [ano, setAno] = useState(currentDate.getFullYear())

  const url = `/api/dashboard/ranking?ano=${ano}`
  const { data, loading, error } = useApiData<RankingData>(url)

  const top3 = data?.ranking?.slice(0, 3) ?? []
  const leader = top3[0]

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display:'flex', gap:8, marginBottom:20 }}>
        <select value={ano} onChange={e => setAno(Number(e.target.value))}
          style={{ background:'#1A1D2E', border:'1px solid #2A2D45', color:'#fff', padding:'6px 12px', borderRadius:6, fontSize:12 }}>
          {[2023,2024,2025,2026].map(y => <option key={y} value={y}>{y}</option>)}
        </select>
      </div>

      {error && <div style={{ color:'#FC8181', padding:12, background:'rgba(229,62,62,0.1)', borderRadius:6, marginBottom:16 }}>Erro: {error}</div>}

      {/* Pódio */}
      {!loading && top3.length > 0 && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(3, 1fr)', gap:12, marginBottom:20 }}>
          {top3.map((r, i) => (
            <div key={r.nome} style={{
              background:'#1A1D2E', border:`1px solid ${i===0?'#ECC94B':'#2A2D45'}`,
              borderRadius:8, padding:20, textAlign:'center',
              boxShadow: i===0 ? '0 0 20px rgba(236,201,75,0.1)' : undefined,
            }}>
              <div style={{ fontSize:28, marginBottom:8 }}>{medals[i]}</div>
              <div style={{ fontSize:16, fontWeight:700, color:'#fff', marginBottom:4 }}>{r.nome}</div>
              <div style={{ fontSize:20, fontWeight:800, color:'#E53E3E' }}>{fmtBRL(r.receita)}</div>
              <div style={{ fontSize:11, color:'#718096', marginTop:4 }}>
                {r.ganhos} vendas · {r.conversao}% conversão
              </div>
            </div>
          ))}
        </div>
      )}

      {/* KPIs do líder */}
      {leader && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(160px, 1fr))', gap:12, marginBottom:20 }}>
          <KpiCard label="Líder do Ano" value={leader.nome} color="yellow" loading={loading} />
          <KpiCard label="Receita Líder" value={fmtBRL(leader.receita)} color="green" loading={loading} />
          <KpiCard label="Conversão Líder" value={`${leader.conversao}%`} color="blue" loading={loading} />
          <KpiCard label="Atividades Líder" value={leader.atividades} color="purple" loading={loading} />
        </div>
      )}

      {/* Chart receita por vendedor */}
      <div style={{ marginBottom: 16 }}>
        <ChartCard title="Receita Acumulada por Vendedor" height={220}>
          <ResponsiveContainer>
            <BarChart data={data?.ranking ?? []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2A2D45" />
              <XAxis dataKey="nome" tick={{ fill:'#718096', fontSize:10 }} />
              <YAxis tickFormatter={v => `R$${(v/1000).toFixed(0)}k`} tick={{ fill:'#718096', fontSize:10 }} />
              <Tooltip {...tooltipStyle} formatter={(v: unknown) => [fmtBRL(Number(v)), 'Receita']} />
              <Bar dataKey="receita" fill="#E53E3E" radius={[3,3,0,0]} name="Receita" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Tabela completa */}
      <ChartCard title="Tabela de Ranking Completa" height="auto">
        <DataTable
          columns={[
            { key:'pos', label:'#' },
            { key:'nome', label:'Vendedor' },
            { key:'leads', label:'Leads' },
            { key:'ganhos', label:'Ganhos' },
            { key:'perdidos', label:'Perdidos' },
            { key:'conversao', label:'Conv.%', render:(v: unknown) => `${v}%` },
            { key:'receita', label:'Receita', render:(v: unknown) => fmtBRL(v as number) },
            { key:'atividades', label:'Atividades' },
          ]}
          rows={(data?.ranking ?? []) as unknown as Record<string, unknown>[]}
          maxHeight={320}
        />
      </ChartCard>
    </div>
  )
}
