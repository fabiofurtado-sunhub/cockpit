import { NextResponse } from 'next/server'
import { getDealsPerdidos } from '@/lib/ploomes'
import { format } from 'date-fns'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const ano = parseInt(searchParams.get('ano') || String(new Date().getFullYear()))
    const mes = parseInt(searchParams.get('mes') || String(new Date().getMonth() + 1))

    const inicio = format(new Date(ano, mes - 1, 1), "yyyy-MM-dd'T'00:00:00")
    const fim    = format(new Date(ano, mes - 1, 31), "yyyy-MM-dd'T'23:59:59")

    const perdidos = await getDealsPerdidos(inicio, fim)

    // Por vendedor
    const porVendedor: Record<string, number> = {}
    for (const d of perdidos) {
      const k = d.User?.Name || 'Sem responsável'
      porVendedor[k] = (porVendedor[k] || 0) + 1
    }

    // Por motivo
    const porMotivo: Record<string, number> = {}
    for (const d of perdidos) {
      const k = d.LostReason?.Name || 'Sem motivo'
      porMotivo[k] = (porMotivo[k] || 0) + 1
    }

    const total = perdidos.length
    const motivoList = Object.entries(porMotivo)
      .sort(([, a], [, b]) => b - a)
      .map(([motivo, count]) => ({
        motivo,
        count,
        pct: total ? parseFloat(((count / total) * 100).toFixed(1)) : 0,
      }))

    const lista = perdidos.slice(0, 30).map(d => ({
      titulo: d.Name,
      responsavel: d.User?.Name || '—',
      motivo: d.LostReason?.Name || '—',
      valor: d.TotalValue || 0,
      termino: d.FinishDate?.slice(0, 10) || d.UpdateDate?.slice(0, 10) || '—',
    }))

    return NextResponse.json({
      total,
      lista,
      porVendedor: Object.entries(porVendedor)
        .sort(([, a], [, b]) => b - a)
        .map(([nome, count]) => ({ nome, count })),
      motivoList,
    })
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
