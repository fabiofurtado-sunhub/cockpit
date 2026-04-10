import { NextResponse } from 'next/server'
import { getReceitaPeriodo, getDealsAbertos, getUsers } from '@/lib/ploomes'
import { endOfMonth, format } from 'date-fns'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const ano  = parseInt(searchParams.get('ano')  || String(new Date().getFullYear()))
    const mes  = parseInt(searchParams.get('mes')  || String(new Date().getMonth() + 1))

    const inicio = format(new Date(ano, mes - 1, 1), "yyyy-MM-dd'T'00:00:00")
    const fim    = format(endOfMonth(new Date(ano, mes - 1)), "yyyy-MM-dd'T'23:59:59")

    const [receita, abertos] = await Promise.all([
      getReceitaPeriodo(inicio, fim),
      getDealsAbertos(),
      getUsers(),
    ])

    const valorTotal = receita.reduce((s, d) => s + (d.TotalValue || 0), 0)
    const tickets    = receita.filter(d => d.TotalValue > 0)
    const ticketMed  = tickets.length ? valorTotal / tickets.length : 0

    // Agrupar por responsável
    const byUser: Record<number, { nome: string; valor: number; count: number }> = {}
    for (const d of receita) {
      const uid = d.UserId
      if (!byUser[uid]) byUser[uid] = { nome: d.User?.Name || `User ${uid}`, valor: 0, count: 0 }
      byUser[uid].valor += d.TotalValue || 0
      byUser[uid].count++
    }

    // Agrupar por empresa/cliente
    const byEmpresa: Record<string, number> = {}
    for (const d of receita) {
      const k = d.Name?.split('–')[1]?.trim() || d.Name || 'Sem nome'
      byEmpresa[k] = (byEmpresa[k] || 0) + (d.TotalValue || 0)
    }

    // Top clientes ordenados
    const topClientes = receita
      .sort((a, b) => (b.TotalValue || 0) - (a.TotalValue || 0))
      .slice(0, 10)
      .map(d => ({
        cliente: d.Name,
        vgv: d.TotalValue || 0,
        produto: d.Stage?.Name || d.Pipeline?.Name || '—',
        responsavel: d.User?.Name || '—',
        finishDate: d.FinishDate,
      }))

    return NextResponse.json({
      kpi: {
        valorRecebido: valorTotal,
        qtdVendas: receita.length,
        ticketMedio: ticketMed,
        metaTotal: 120000,
        abertos: abertos.length,
      },
      topClientes,
      porResponsavel: Object.values(byUser).sort((a, b) => b.valor - a.valor),
      porEmpresa: Object.entries(byEmpresa)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 8)
        .map(([empresa, valor]) => ({ empresa, valor })),
    })
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
