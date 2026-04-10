import { NextResponse } from 'next/server'
import { getAllDeals } from '@/lib/ploomes'
import { format, endOfMonth } from 'date-fns'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const ano = parseInt(searchParams.get('ano') || String(new Date().getFullYear()))
    const mes = parseInt(searchParams.get('mes') || String(new Date().getMonth() + 1))

    const inicio = format(new Date(ano, mes - 1, 1), "yyyy-MM-dd'T'00:00:00")
    const fim    = format(endOfMonth(new Date(ano, mes - 1)), "yyyy-MM-dd'T'23:59:59")

    const todos = await getAllDeals(undefined, inicio, fim)

    const ganhos   = todos.filter(d => d.StatusTypeId === 2)
    const perdidos = todos.filter(d => d.StatusTypeId === 3)
    const abertos  = todos.filter(d => d.StatusTypeId === 1)

    // Por consultor
    const porConsultor: Record<string, number> = {}
    for (const d of todos) {
      const k = d.User?.Name || 'Sem atribuição'
      porConsultor[k] = (porConsultor[k] || 0) + 1
    }

    // Por estágio (funil)
    const porEstagio: Record<string, number> = {}
    for (const d of todos) {
      const k = d.Stage?.Name || 'Novo'
      porEstagio[k] = (porEstagio[k] || 0) + 1
    }

    // Por origem (Tag ou campo customizado)
    const porOrigem: Record<string, number> = {}
    for (const d of todos) {
      const tag = d.Tags?.[0]?.Name || '(Sem origem)'
      porOrigem[tag] = (porOrigem[tag] || 0) + 1
    }

    // Leads por dia do mês
    const porDia: Record<string, number> = {}
    for (const d of todos) {
      const dia = d.CreateDate?.slice(0, 10) || 'sem data'
      porDia[dia] = (porDia[dia] || 0) + 1
    }
    const serieDia = Object.entries(porDia)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([dia, v]) => ({ dia: dia.slice(5), v })) // "MM-DD"

    return NextResponse.json({
      total: todos.length,
      ganhos: ganhos.length,
      perdidos: perdidos.length,
      noFunil: abertos.length,
      taxaConversao: todos.length ? ((ganhos.length / todos.length) * 100).toFixed(1) : '0',
      porConsultor: Object.entries(porConsultor)
        .sort(([, a], [, b]) => b - a)
        .map(([nome, count]) => ({ nome, count })),
      porEstagio: Object.entries(porEstagio)
        .sort(([, a], [, b]) => b - a)
        .map(([nome, count]) => ({ nome, count })),
      porOrigem: Object.entries(porOrigem)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 10)
        .map(([origem, count]) => ({ origem, count })),
      serieDia,
    })
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
