"use client";

import { useState } from "react";
import { XCircle } from "lucide-react";
import { KpiCard } from "@/components/ui/kpi-card";
import { ChartCard } from "@/components/ui/chart-card";
import { DataTable } from "@/components/ui/data-table";
import { HorizontalBarChart } from "@/components/charts/horizontal-bar-chart";
import { PieChartComponent } from "@/components/charts/pie-chart";
import { Header } from "@/components/layout/header";
import { FilterBar } from "@/components/ui/filter-bar";
import {
  kpiLeadsPerdidos,
  tabelaPerdas,
  perdaPorVendedor,
  motivosDaPerda,
} from "@/lib/mock-data";

export default function LeadsPerdidosPage() {
  const [selectedAnos, setSelectedAnos] = useState(["2026"]);
  const [selectedMeses, setSelectedMeses] = useState(["02"]);

  const toggleAno = (ano: string) => setSelectedAnos((p) => p.includes(ano) ? p.filter((a) => a !== ano) : [...p, ano]);
  const toggleMes = (mes: string) => setSelectedMeses((p) => p.includes(mes) ? p.filter((m) => m !== mes) : [...p, mes]);

  return (
    <div className="p-6 space-y-6 min-h-screen">
      {/* Banner */}
      <div className="rounded-xl overflow-hidden" style={{ background: "linear-gradient(135deg, #7B1010 0%, #E53E3E 50%, #9B1C1C 100%)" }}>
        <div className="px-6 py-5">
          <h1 className="text-2xl font-bold text-white">Leads Perdidos</h1>
          <p className="text-red-100 text-sm mt-0.5">Análise de oportunidades não convertidas</p>
        </div>
      </div>

      <Header title="Leads Perdidos" subtitle="Análise de motivos e responsáveis" />

      <FilterBar
        selectedAnos={selectedAnos}
        selectedMeses={selectedMeses}
        onAnoToggle={toggleAno}
        onMesToggle={toggleMes}
      />

      {/* KPI */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <KpiCard
          label={kpiLeadsPerdidos[0].label}
          value={kpiLeadsPerdidos[0].value}
          icon={<XCircle size={18} />}
        />
        <div className="rounded-xl p-5 border bg-[#1A1D2E] border-[#2D3147] col-span-2 flex items-center">
          <div className="grid grid-cols-3 gap-6 w-full">
            <div className="text-center">
              <p className="text-3xl font-bold text-[#E53E3E]">42</p>
              <p className="text-xs text-[#9CA3AF] mt-1">Fernando Nasc.</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-[#F6AD55]">27</p>
              <p className="text-xs text-[#9CA3AF] mt-1">Paula Ozaki</p>
            </div>
            <div className="text-center">
              <p className="text-3xl font-bold text-[#4A90D9]">25</p>
              <p className="text-xs text-[#9CA3AF] mt-1">Arthur Matsub.</p>
            </div>
          </div>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Perda por Vendedor">
          <HorizontalBarChart data={perdaPorVendedor} height={180} />
        </ChartCard>
        <ChartCard title="Motivo da Perda">
          <div className="grid grid-cols-2 gap-2 items-center">
            <PieChartComponent
              data={motivosDaPerda}
              height={220}
              showLegend={false}
              outerRadius={90}
            />
            <div className="space-y-1.5">
              {motivosDaPerda.map((item) => (
                <div key={item.name} className="flex items-center gap-2">
                  <div
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ background: item.color }}
                  />
                  <span className="text-xs text-[#9CA3AF] truncate">{item.name}</span>
                  <span className="text-xs text-white font-semibold ml-auto">
                    {item.percentage?.toFixed(1)}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </ChartCard>
      </div>

      {/* Tabela */}
      <ChartCard title="Registros de Perdas">
        <DataTable
          columns={[
            { key: "titulo", header: "Título", sortable: true },
            { key: "responsavel", header: "Responsável" },
            {
              key: "motivoPerda",
              header: "Motivo",
              render: (v) => (
                <span className="text-xs px-2 py-1 rounded-full bg-red-900/20 text-red-400 border border-red-900/30">
                  {v as string}
                </span>
              ),
            },
            { key: "dataTermino", header: "Término" },
          ]}
          data={tabelaPerdas as unknown as Record<string, unknown>[]}
        />
      </ChartCard>
    </div>
  );
}
