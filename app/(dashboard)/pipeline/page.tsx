"use client";

import { useState } from "react";
import { TrendingUp, RefreshCw, Users } from "lucide-react";
import { KpiCard } from "@/components/ui/kpi-card";
import { ChartCard } from "@/components/ui/chart-card";
import { DataTable } from "@/components/ui/data-table";
import { HorizontalBarChart } from "@/components/charts/horizontal-bar-chart";
import { Header } from "@/components/layout/header";
import { FilterBar } from "@/components/ui/filter-bar";
import { formatCurrencyBR } from "@/lib/utils";
import { cn } from "@/lib/utils";
import {
  kpiPipeline,
  leadsPorTemperatura,
  valorPorTemperatura,
  leadsNegociacao,
  leadsPorProduto,
  leadsAbertoPorComercial,
} from "@/lib/mock-data";

const temperaturaBadge: Record<string, string> = {
  Quente: "bg-red-900/30 text-red-400 border border-red-800/50",
  Morno: "bg-yellow-900/30 text-yellow-400 border border-yellow-800/50",
  Frio: "bg-blue-900/30 text-blue-400 border border-blue-800/50",
  Blank: "bg-gray-800 text-gray-400 border border-gray-700",
};

const estagioColor: Record<string, string> = {
  "Qualificação": "text-yellow-400",
  "Negociação": "text-blue-400",
  "Apresentação": "text-purple-400",
  "Fechamento": "text-green-400",
};

export default function PipelinePage() {
  const [selectedAnos, setSelectedAnos] = useState(["2026"]);
  const [selectedMeses, setSelectedMeses] = useState(["04"]);

  const toggleAno = (ano: string) => setSelectedAnos((p) => p.includes(ano) ? p.filter((a) => a !== ano) : [...p, ano]);
  const toggleMes = (mes: string) => setSelectedMeses((p) => p.includes(mes) ? p.filter((m) => m !== mes) : [...p, mes]);

  const kpiIcons = [
    <TrendingUp key="0" size={18} />,
    <RefreshCw key="1" size={18} />,
    <Users key="2" size={18} />,
  ];

  return (
    <div className="p-6 space-y-6 min-h-screen">
      {/* Banner */}
      <div className="rounded-xl overflow-hidden" style={{ background: "linear-gradient(135deg, #7B1010 0%, #E53E3E 50%, #9B1C1C 100%)" }}>
        <div className="px-6 py-5">
          <h1 className="text-2xl font-bold text-white">Pipeline</h1>
          <p className="text-red-100 text-sm mt-0.5">Entrada Imediata e Leads em Negociação</p>
        </div>
      </div>

      <Header title="Pipeline / Entrada Imediata" subtitle="Leads ativos em negociação" />

      <FilterBar
        selectedAnos={selectedAnos}
        selectedMeses={selectedMeses}
        onAnoToggle={toggleAno}
        onMesToggle={toggleMes}
        anosDisponiveis={["2024", "2025", "2026"]}
      />

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {kpiPipeline.map((kpi, i) => (
          <KpiCard
            key={kpi.label}
            label={kpi.label}
            value={kpi.value}
            change={kpi.change}
            icon={kpiIcons[i]}
          />
        ))}
      </div>

      {/* Main grid: Charts + Side Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Left/Main */}
        <div className="xl:col-span-2 space-y-4">
          {/* Temperatura charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ChartCard title="Leads por Temperatura">
              <HorizontalBarChart data={leadsPorTemperatura} height={160} />
            </ChartCard>
            <ChartCard title="Valor por Temperatura">
              <HorizontalBarChart data={valorPorTemperatura} isCurrency={true} height={160} />
            </ChartCard>
          </div>

          {/* Tabela de leads */}
          <ChartCard title="Leads em Negociação">
            <DataTable
              columns={[
                { key: "cliente", header: "Cliente", sortable: true },
                {
                  key: "entradaImediata",
                  header: "Entrada Imediata",
                  align: "right",
                  sortable: true,
                  render: (v) => (
                    <span className="text-green-400 font-semibold">
                      {formatCurrencyBR(v as number)}
                    </span>
                  ),
                },
                {
                  key: "mrr",
                  header: "MRR",
                  align: "right",
                  sortable: true,
                  render: (v) => (
                    <span className="text-[#E53E3E] font-semibold">
                      {formatCurrencyBR(v as number)}
                    </span>
                  ),
                },
                {
                  key: "estagio",
                  header: "Estágio",
                  render: (v) => (
                    <span className={cn("font-medium", estagioColor[v as string] || "text-white")}>
                      {v as string}
                    </span>
                  ),
                },
                { key: "responsavel", header: "Responsável" },
                { key: "origem", header: "Origem" },
              ]}
              data={leadsNegociacao as unknown as Record<string, unknown>[]}
            />
          </ChartCard>
        </div>

        {/* Right Panel */}
        <div className="space-y-4">
          <ChartCard title="Leads por Produto">
            <HorizontalBarChart data={leadsPorProduto} height={140} />
          </ChartCard>
          <ChartCard title="Leads em Aberto por Comercial">
            <HorizontalBarChart data={leadsAbertoPorComercial} height={140} />
          </ChartCard>

          {/* Temperatura summary */}
          <div className="rounded-xl p-5 border bg-[#1A1D2E] border-[#2D3147]">
            <h3 className="text-sm font-semibold text-[#9CA3AF] uppercase tracking-wide mb-3">
              Resumo por Temperatura
            </h3>
            <div className="space-y-2">
              {leadsNegociacao.map((lead) => (
                <div key={lead.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        "text-xs px-2 py-0.5 rounded-full font-medium",
                        temperaturaBadge[lead.temperatura || "Blank"]
                      )}
                    >
                      {lead.temperatura || "Blank"}
                    </span>
                    <span className="text-xs text-white truncate max-w-[100px]">{lead.cliente}</span>
                  </div>
                  <span className="text-xs text-[#9CA3AF]">
                    {formatCurrencyBR(lead.entradaImediata || 0)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
