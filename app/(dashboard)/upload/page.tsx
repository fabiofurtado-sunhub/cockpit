"use client";

import { useState, useRef, useCallback } from "react";
import {
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  X,
  Database,
} from "lucide-react";
import { Header } from "@/components/layout/header";
import { ChartCard } from "@/components/ui/chart-card";

const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

interface FileResult {
  fileName: string;
  type: string;
  rows: number;
  deals: number;
  activities: number;
  financial: number;
  skipped?: boolean;
  reason?: string;
}

interface UploadResponse {
  ok: boolean;
  error?: string;
  result?: {
    period: { label: string };
    files: FileResult[];
    totals: { deals: number; activities: number; financial: number };
  };
}

// Gzip a file in the browser. Falls back to the raw file when the
// CompressionStream API isn't available.
async function gzipFile(file: File): Promise<Blob> {
  const CS = (globalThis as unknown as { CompressionStream?: typeof CompressionStream }).CompressionStream;
  if (!CS) return file;
  const stream = file.stream().pipeThrough(new CS("gzip"));
  return await new Response(stream).blob();
}

const TYPE_LABELS: Record<string, string> = {
  criados: "Criados no mês",
  aberto: "Em aberto (pipeline)",
  propostas: "Propostas",
  perdidos: "Perdidos",
  financeiro: "Financeiro",
  call_reports: "Ligações",
  interacoes: "Interações",
  unknown: "Não reconhecido",
};

export default function UploadPage() {
  const now = new Date();
  const [files, setFiles] = useState<File[]>([]);
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());
  const [meta, setMeta] = useState("");
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState("");
  const [response, setResponse] = useState<UploadResponse | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const addFiles = useCallback((list: FileList | null) => {
    if (!list) return;
    setFiles((prev) => {
      const names = new Set(prev.map((f) => f.name));
      const next = [...prev];
      Array.from(list).forEach((f) => {
        if (!names.has(f.name)) next.push(f);
      });
      return next;
    });
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      addFiles(e.dataTransfer.files);
    },
    [addFiles],
  );

  const removeFile = (name: string) =>
    setFiles((prev) => prev.filter((f) => f.name !== name));

  // Vercel serverless functions reject request bodies over ~4.5 MB before the
  // handler runs (returns a plain-text 413). So we upload ONE file per request
  // — each file is small — and aggregate the results.
  const MAX_BYTES = 4 * 1024 * 1024;

  const errRow = (name: string, reason: string): FileResult => ({
    fileName: name,
    type: "unknown",
    rows: 0,
    deals: 0,
    activities: 0,
    financial: 0,
    skipped: true,
    reason,
  });

  const submit = async () => {
    if (!files.length) return;
    setLoading(true);
    setResponse(null);

    const aggFiles: FileResult[] = [];
    const totals = { deals: 0, activities: 0, financial: 0 };
    let periodLabel = "";
    let anyOk = false;
    let globalError = "";

    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      setProgress(`Enviando ${i + 1} de ${files.length}: ${f.name}`);

      // Compress in the browser (CSV shrinks ~10x) so large files fit under
      // Vercel's request limit. Server auto-detects gzip and decompresses.
      let payload: Blob = f;
      try {
        payload = await gzipFile(f);
      } catch {
        payload = f;
      }

      if (payload.size > MAX_BYTES) {
        aggFiles.push(
          errRow(
            f.name,
            `Arquivo muito grande mesmo compactado (${(payload.size / 1024 / 1024).toFixed(1)} MB). Me avise para habilitar o envio via Supabase Storage.`,
          ),
        );
        continue;
      }

      try {
        const fd = new FormData();
        fd.append("files", payload, f.name);
        fd.append("month", String(month));
        fd.append("year", String(year));
        if (meta) fd.append("meta", meta);

        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const text = await res.text();
        let json: UploadResponse | null = null;
        try {
          json = JSON.parse(text) as UploadResponse;
        } catch {
          json = null;
        }

        if (!json) {
          aggFiles.push(
            errRow(
              f.name,
              res.status === 413
                ? "Arquivo grande demais para o upload direto (limite ~4,5 MB no Vercel)."
                : `Resposta inesperada do servidor (HTTP ${res.status}).`,
            ),
          );
          continue;
        }
        if (!json.ok) {
          globalError = json.error || globalError;
          aggFiles.push(errRow(f.name, json.error || "Erro ao importar."));
          continue;
        }

        anyOk = true;
        periodLabel = json.result?.period.label || periodLabel;
        if (json.result) {
          aggFiles.push(...json.result.files);
          totals.deals += json.result.totals.deals;
          totals.activities += json.result.totals.activities;
          totals.financial += json.result.totals.financial;
        }
      } catch (err) {
        aggFiles.push(errRow(f.name, err instanceof Error ? err.message : "Falha de rede ao enviar."));
      }
    }

    setProgress("");
    setResponse({
      ok: anyOk,
      error: anyOk ? undefined : globalError || "Nenhum arquivo pôde ser importado.",
      result: { period: { label: periodLabel }, files: aggFiles, totals },
    });
    if (anyOk) setFiles([]);
    setLoading(false);
  };

  const years = Array.from({ length: 6 }, (_, i) => now.getFullYear() - 3 + i);

  return (
    <div className="p-6 space-y-6 min-h-screen">
      <div className="rounded-xl overflow-hidden" style={{ background: "linear-gradient(135deg, #7B1010 0%, #E53E3E 50%, #9B1C1C 100%)" }}>
        <div className="px-6 py-5 flex items-center gap-3">
          <Database className="text-white" size={26} />
          <div>
            <h1 className="text-2xl font-bold text-white">Importar Dados</h1>
            <p className="text-red-100 text-sm mt-0.5">
              Suba os relatórios do mês — eles são processados e salvos no banco de dados
            </p>
          </div>
        </div>
      </div>

      <Header title="Nova carga mensal" subtitle="xlsx, xls ou csv — vários arquivos de uma vez" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          {/* Dropzone */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            onClick={() => inputRef.current?.click()}
            className={`cursor-pointer rounded-xl border-2 border-dashed p-10 text-center transition-colors ${
              dragging ? "border-[#E53E3E] bg-[#E53E3E]/10" : "border-[#2D3147] bg-[#1A1D2E] hover:border-[#4A90D9]"
            }`}
          >
            <Upload className="mx-auto text-[#4A90D9]" size={36} />
            <p className="text-white font-medium mt-3">
              Arraste os arquivos aqui ou clique para selecionar
            </p>
            <p className="text-[#9CA3AF] text-sm mt-1">
              Propostas, Negócios em aberto, Criados, Perdidos, Call reports, Interações, Controle de vendas
            </p>
            <input
              ref={inputRef}
              type="file"
              multiple
              accept=".xlsx,.xls,.csv"
              className="hidden"
              onChange={(e) => addFiles(e.target.files)}
            />
          </div>

          {/* File list */}
          {files.length > 0 && (
            <div className="bg-[#1A1D2E] border border-[#2D3147] rounded-xl p-4 space-y-2">
              {files.map((f) => (
                <div key={f.name} className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileSpreadsheet size={16} className="text-[#68D391] flex-shrink-0" />
                    <span className="text-white truncate">{f.name}</span>
                    <span className="text-[#9CA3AF] flex-shrink-0">
                      ({(f.size / 1024).toFixed(0)} KB)
                    </span>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      removeFile(f.name);
                    }}
                    className="text-[#9CA3AF] hover:text-[#E53E3E]"
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Period controls */}
        <div className="bg-[#1A1D2E] border border-[#2D3147] rounded-xl p-5 space-y-4 h-fit">
          <div>
            <label className="text-[#9CA3AF] text-xs uppercase tracking-wide">Mês de referência</label>
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
              className="mt-1 w-full bg-[#0F1117] border border-[#2D3147] rounded-lg px-3 py-2 text-white text-sm"
            >
              {MESES.map((m, i) => (
                <option key={m} value={i + 1}>{m}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[#9CA3AF] text-xs uppercase tracking-wide">Ano</label>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              className="mt-1 w-full bg-[#0F1117] border border-[#2D3147] rounded-lg px-3 py-2 text-white text-sm"
            >
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-[#9CA3AF] text-xs uppercase tracking-wide">Meta de recebimento (opcional)</label>
            <input
              type="number"
              value={meta}
              onChange={(e) => setMeta(e.target.value)}
              placeholder="Ex: 120000"
              className="mt-1 w-full bg-[#0F1117] border border-[#2D3147] rounded-lg px-3 py-2 text-white text-sm"
            />
          </div>
          <button
            onClick={submit}
            disabled={!files.length || loading}
            className="w-full flex items-center justify-center gap-2 bg-[#E53E3E] hover:bg-[#C53030] disabled:opacity-40 disabled:cursor-not-allowed text-white font-medium rounded-lg px-4 py-2.5 transition-colors"
          >
            {loading ? <Loader2 size={18} className="animate-spin" /> : <Upload size={18} />}
            {loading ? "Processando..." : "Importar e salvar"}
          </button>
          {loading && progress && (
            <p className="text-[#4A90D9] text-xs truncate">{progress}</p>
          )}
          <p className="text-[#4A5568] text-xs">
            Cada arquivo é compactado e enviado separadamente. Reenviar o mesmo
            tipo substitui os dados daquele mês.
          </p>
        </div>
      </div>

      {/* Result */}
      {response && (
        <ChartCard title="Resultado da importação">
          <div className="space-y-4">
            {response.ok && response.result ? (
              <div className="flex items-center gap-2 text-[#68D391]">
                <CheckCircle2 size={20} />
                <span className="font-medium">
                  {response.result.period.label} — {response.result.totals.deals} negócios,{" "}
                  {response.result.totals.activities} atividades,{" "}
                  {response.result.totals.financial} lançamentos financeiros salvos.
                </span>
              </div>
            ) : (
              <div className="flex items-center gap-2 text-[#E53E3E]">
                <AlertTriangle size={20} />
                <span>{response.error ?? "Erro ao importar."}</span>
              </div>
            )}

            {response.result?.files?.length ? (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-[#9CA3AF] text-left border-b border-[#2D3147]">
                      <th className="py-2 pr-4">Arquivo</th>
                      <th className="py-2 pr-4">Tipo / Situação</th>
                      <th className="py-2 pr-4 text-right">Linhas</th>
                      <th className="py-2 pr-4 text-right">Importadas</th>
                    </tr>
                  </thead>
                  <tbody>
                    {response.result.files.map((f, idx) => (
                      <tr key={`${f.fileName}-${idx}`} className="border-b border-[#2D3147]/50 align-top">
                        <td className="py-2 pr-4 text-white">{f.fileName}</td>
                        <td className="py-2 pr-4">
                          <span className={f.skipped ? "text-[#F6AD55]" : "text-[#4A90D9]"}>
                            {TYPE_LABELS[f.type] ?? f.type}
                          </span>
                          {f.skipped && f.reason && (
                            <span className="block text-[#F6AD55]/80 text-xs mt-0.5">{f.reason}</span>
                          )}
                        </td>
                        <td className="py-2 pr-4 text-right text-[#9CA3AF]">{f.rows}</td>
                        <td className="py-2 pr-4 text-right text-white">
                          {f.skipped ? (
                            <span className="text-[#F6AD55] inline-flex items-center gap-1">
                              <AlertTriangle size={13} /> —
                            </span>
                          ) : (
                            f.deals + f.activities + f.financial
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}

            {response.ok && (
              <a
                href="/visao-geral"
                className="inline-block bg-[#4A90D9] hover:bg-[#3A7BC0] text-white text-sm font-medium rounded-lg px-4 py-2 transition-colors"
              >
                Ver dashboard →
              </a>
            )}
          </div>
        </ChartCard>
      )}
    </div>
  );
}
