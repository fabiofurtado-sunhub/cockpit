import { NextResponse } from 'next/server'
import { getDealsAbertos } from '@/lib/ploomes'

export async function GET() {
  try {
    const abertos = await getDealsAbertos()

    const totalEntrada = abertos.reduce((s, d) => s + (d.TotalValue || 0), 0)

    // Agrupar por estágio/funil
    const porEstagio: Record<string, { count: number; valor: number }> = {}
    for (const d of abertos) {
      const k = d.Stage?.Name || 'Sem estágio'
      if (!porEstagio[k]) porEstagio[k] = { count: 0, valor: 0 }
      porEstagio[k].count++
      porEstagio[k].valor += d.TotalValue || 0
    }

    // Agrupar por responsável
    const porResp: Record<string, { count: number; valor: number }> = {}
    for (const d of abertos) {
      const k = d.User?.Name || 'Sem responsável'
      if (!porResp[k]) porResp[k] = { count: 0, valor: 0 }
      porResp[k].count++
      porResp[k].valor += d.TotalValue || 0
    }

    // Agrupar por pipeline (produto)
    const porProduto: Record<string, number> = {}
    for (const d of abertos) {
      const k = d.Pipeline?.Name || 'Sem pipeline'
      porProduto[k] = (porProduto[k] || 0) + 1
    }

    // Lista detalhada dos últimos 20 em negociação
    const lista = abertos.slice(0, 20).map(d => ({
      cliente: d.Name,
      entrada: d.TotalValue || 0,
      estagio: d.Stage?.Name || '—',
      pipeline: d.Pipeline?.Name || '—',
      responsavel: d.User?.Name || '—',
      createDate: d.CreateDate,
    }))

    return NextResponse.json({
      totalEntrada,
      count: abertos.length,
      lista,
      porEstagio: Object.entries(porEstagio)
        .sort(([, a], [, b]) => b.valor - a.valor)
        .map(([nome, v]) => ({ nome, ...v })),
      porResponsavel: Object.entries(porResp)
        .sort(([, a], [, b]) => b.count - a.count)
        .map(([nome, v]) => ({ nome, ...v })),
      porProduto: Object.entries(porProduto)
        .sort(([, a], [, b]) => b - a)
        .map(([produto, count]) => ({ produto, count })),
    })
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
