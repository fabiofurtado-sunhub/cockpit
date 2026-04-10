import { NextResponse } from 'next/server'
import { getTasks } from '@/lib/ploomes'
import { format, getISOWeek } from 'date-fns'

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const ano = parseInt(searchParams.get('ano') || String(new Date().getFullYear()))
    const mes = parseInt(searchParams.get('mes') || String(new Date().getMonth() + 1))

    const inicio = format(new Date(ano, mes - 1, 1), "yyyy-MM-dd'T'00:00:00")
    const fim    = format(new Date(ano, mes - 1, 31), "yyyy-MM-dd'T'23:59:59")

    const tasks = await getTasks(inicio, fim)

    // Por tipo
    const porTipo: Record<string, number> = {}
    for (const t of tasks) {
      const k = t.TaskType?.Name || 'Outros'
      porTipo[k] = (porTipo[k] || 0) + 1
    }

    // Por closer
    const porCloser: Record<string, number> = {}
    for (const t of tasks) {
      const k = t.User?.Name || 'Sem responsável'
      porCloser[k] = (porCloser[k] || 0) + 1
    }

    // Por semana e closer (para gráfico semanal)
    const closers = [...new Set(tasks.map(t => t.User?.Name || 'Sem resp.'))]
    const semanas: Record<string, Record<string, number>> = {}
    for (const t of tasks) {
      if (!t.CreateDate) continue
      const wn = `WN ${getISOWeek(new Date(t.CreateDate))}/${ano}`
      const closer = t.User?.Name || 'Sem resp.'
      if (!semanas[wn]) semanas[wn] = {}
      semanas[wn][closer] = (semanas[wn][closer] || 0) + 1
    }
    const semanal = Object.entries(semanas)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([semana, dados]) => ({ semana, ...dados }))

    // Por dia
    const porDia: Record<string, Record<string, number>> = {}
    for (const t of tasks) {
      const dia = t.CreateDate?.slice(0, 10) || 'sem data'
      const closer = t.User?.Name || 'Sem resp.'
      if (!porDia[dia]) porDia[dia] = {}
      porDia[dia][closer] = (porDia[dia][closer] || 0) + 1
    }
    const diario = Object.entries(porDia)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([dia, dados]) => ({ dia: dia.slice(5), ...dados }))

    // Tempo total em ligação (Duration em segundos)
    const tempoTotal = tasks
      .filter(t => t.Duration > 0)
      .reduce((s, t) => s + t.Duration, 0)
    const horas = Math.floor(tempoTotal / 3600)
    const minutos = Math.floor((tempoTotal % 3600) / 60)

    return NextResponse.json({
      total: tasks.length,
      tempoLigacao: `${horas}h ${minutos}min`,
      closers: closers.filter(c => c !== 'Sem responsável'),
      porTipo: Object.entries(porTipo)
        .sort(([, a], [, b]) => b - a)
        .map(([tipo, count]) => ({ tipo, count })),
      porCloser: Object.entries(porCloser)
        .sort(([, a], [, b]) => b - a)
        .map(([nome, count]) => ({ nome, count })),
      semanal,
      diario,
    })
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : String(e)
    return NextResponse.json({ error: msg }, { status: 500 })
  }
}
