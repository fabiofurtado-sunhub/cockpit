import { NextResponse } from 'next/server'
import { getAllDeals, getTasks, getUsers } from '@/lib/ploomes'
import { format } from 'date-fns'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const ano = parseInt(searchParams.get('ano') || String(new Date().getFullYear()))

    const inicio = format(new Date(ano, 0, 1), "yyyy-MM-dd'T'00:00:00")
    const fim    = format(new Date(ano, 11, 31), "yyyy-MM-dd'T'23:59:59")

    const [allDeals, tasks, users] = await Promise.all([
      getAllDeals(undefined, inicio, fim),
      getTasks(inicio, fim),
      getUsers(),
    ])

    const ranking: Record<string, {
      nome: string; userId: number
      leads: number; ganhos: number; perdidos: number
      receita: number; atividades: number
    }> = {}

    for (const u of users) {
      ranking[u.Name] = { nome: u.Name, userId: u.Id, leads: 0, ganhos: 0, perdidos: 0, receita: 0, atividades: 0 }
    }

    for (const d of allDeals) {
      const k = d.User?.Name || 'Sem atribuição'
      if (!ranking[k]) ranking[k] = { nome: k, userId: d.UserId, leads: 0, ganhos: 0, perdidos: 0, receita: 0, atividades: 0 }
      ranking[k].leads++
      if (d.StatusTypeId === 2) { ranking[k].ganhos++; ranking[k].receita += d.TotalValue || 0 }
      if (d.StatusTypeId === 3) ranking[k].perdidos++
    }

    for (const t of tasks) {
      const k = t.User?.Name || 'Sem atribuição'
      if (!ranking[k]) ranking[k] = { nome: k, userId: t.UserId, leads: 0, ganhos: 0, perdidos: 0, receita: 0, atividades: 0 }
      ranking[k].atividades++
    }

    const lista = Object.values(ranking)
      .filter(r => r.leads > 0 || r.atividades > 0)
      .sort((a, b) => b.receita - a.receita)
      .map((r, i) => ({
        pos: i + 1,
        ...r,
        conversao: r.leads ? parseFloat(((r.ganhos / r.leads) * 100).toFixed(1)) : 0,
      }))

    return NextResponse.json({ ranking: lista })
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
