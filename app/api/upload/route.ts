import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { ingestFiles, type IngestFileInput } from "@/lib/db/ingest";
import { isDbConfigured } from "@/lib/db/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  if (!isDbConfigured) {
    return NextResponse.json(
      { ok: false, error: "Banco de dados não configurado (defina DATABASE_URL no Vercel)." },
      { status: 503 },
    );
  }

  try {
    const form = await req.formData();
    const files = form.getAll("files").filter((f): f is File => f instanceof File);

    if (!files.length) {
      return NextResponse.json({ ok: false, error: "Nenhum arquivo enviado." }, { status: 400 });
    }

    const monthRaw = form.get("month");
    const yearRaw = form.get("year");
    const metaRaw = form.get("meta");

    const month = monthRaw ? parseInt(String(monthRaw), 10) : undefined;
    const year = yearRaw ? parseInt(String(yearRaw), 10) : undefined;
    const meta = metaRaw ? parseFloat(String(metaRaw)) : undefined;

    const inputs: IngestFileInput[] = await Promise.all(
      files.map(async (f) => ({
        fileName: f.name,
        buffer: Buffer.from(await f.arrayBuffer()),
      })),
    );

    const forced =
      month && year
        ? { month, year, metaRecebido: meta && Number.isFinite(meta) ? meta : undefined }
        : undefined;

    const result = await ingestFiles(inputs, forced);

    revalidatePath("/", "layout");

    return NextResponse.json({ ok: true, result });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro desconhecido ao processar arquivos.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
