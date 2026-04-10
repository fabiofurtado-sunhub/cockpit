'use client'
import { useState } from 'react'
import { Sidebar } from '@/components/Sidebar'
import { Header } from '@/components/Header'
import { PageVisaoGeral } from '@/components/pages/PageVisaoGeral'
import { PagePipeline } from '@/components/pages/PagePipeline'
import { PageLeads } from '@/components/pages/PageLeads'
import { PagePerdidos } from '@/components/pages/PagePerdidos'
import { PageAtividades } from '@/components/pages/PageAtividades'
import { PageRanking } from '@/components/pages/PageRanking'

const PAGE_CONFIG: Record<string, { title: string; subtitle: string; component: React.ComponentType }> = {
  'visao-geral':  { title: 'Visão Geral',     subtitle: 'Receita e performance do mês',       component: PageVisaoGeral },
  'pipeline':     { title: 'Pipeline',         subtitle: 'Deals em negociação em tempo real',  component: PagePipeline },
  'leads':        { title: 'Leads & Funil',    subtitle: 'Entrada e conversão de leads',        component: PageLeads },
  'perdidos':     { title: 'Leads Perdidos',   subtitle: 'Análise de perdas e motivos',         component: PagePerdidos },
  'atividades':   { title: 'Atividades',       subtitle: 'Ligações e tarefas por closer',       component: PageAtividades },
  'ranking':      { title: 'Ranking',          subtitle: 'Desempenho acumulado dos vendedores', component: PageRanking },
}

export default function Home() {
  const [active, setActive] = useState('visao-geral')
  const config = PAGE_CONFIG[active]
  const PageComponent = config.component

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#0D0F1C' }}>
      <Sidebar active={active} onChange={setActive} />
      <div style={{ marginLeft: 220, flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <Header title={config.title} subtitle={config.subtitle} />
        <main style={{ flex: 1, overflowY: 'auto' }}>
          <PageComponent />
        </main>
      </div>
    </div>
  )
}
