"use client";

import { useState } from "react";
import { Users, CheckCircle, XCircle, GitBranch, Percent } from "lucide-react";
import { KpiCard } from "@/components/ui/kpi-card";
import { ChartCard } from "@/components/ui/chart-card";
import { DataTable } from "@/components/ui/data-table";
import { HorizontalBarChart } from "@/components/charts/horizontal-bar-chart";
import { VerticalBarChart } from "@/components/charts/vertical-bar-chart";
import { Header } from "@/components/layout/header";
import { FilterBar } from "@/components/ui/filter-bar";
import {
  kpiLeads,
  leadsPorConsultor,
  estagioFunil,
  leadsPorOrigem,
  leadsCriadosPorData,
  tabelaLeads,
} from "@/lib/mock-data";

const kpiIcons = [
  <Users key="0" size={18} />,
  <CheckCircle key="1" size={18} />,
  <XCircle key="2" size={18} />,
  <GitBranch key="3" size={18} />,
  <Percent key="4" size={18} />,
];

export default function LeadsPage() {
  const [selectedAnos, setSelectedAnos] = useState(["2026"]);
  const [selectedMeses, setSelectedMeses] = useState(["02"]);

  const toggleAno = (ano: string) => setSelectedAnos((p) => p.includes(ano) ? p.filter((a) => a !== ano) : [...p, ano]);
  const toggleMes = (mes: string) => setSelectedMeses((p) => p.includes(mes) ? p.filter((m) => m !== mes) : [...p, mes]);

  // Prepare time series data for the vertical bar chart
  const timeSeriesData = leadsCriadosPorData.map((d) => ({
    data: d.data.substring(0, 5), // "DD/MM"
    leads: d.leads,
  }));

  return (
    <div className="p-6 space-y-6 min-h-screen">
      {/* Banner */}
      <div className="rounded-xl overflow-hidden" style={{ background: "linear-gradient(135deg, #7B1010 0%, #E53E3E 50%, #9B1C1C 100%)" }}>
        <div className="px-6 py-5">
          <h1 className="text-2xl font-bold text-white">Leads & Funil</h1>
          <p className="text-red-100 text-sm mt-0.5">Análise de leads e estágios do funil de vendas</p>
        </div>
      </div>

      <Header title="Leads & Funil" subtitle="Todos os leads e conversões" />

      <FilterBar
        selectedAnos={selectedAnos}
        selectedMeses={selectedMeses}
        onAnoToggle={toggleAno}
        onMesToggle={toggleMes}
        anosDisponiveis={["2024", "2025", "2026"]}
      />

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {kpiLeads.map((kpi, i) => (
          <KpiCard
            key={kpi.label}
            label={kpi.label}
            value={kpi.value}
            icon={kpiIcons[i]}
          />
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Leads por Consultor">
          <HorizontalBarChart data={leadsPorConsultor} height={220} />
        </ChartCard>

        <ChartCard title="Estágio do Funil" subtitle="Distribuição por estágio">
          <div className="space-y-2 py-2">
            {estagioFunil.map((item, idx) => {
              const maxVal = estagioFunil[0].value;
              const pct = (item.value / maxVal) * 100;
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-[#9CA3AF]">{item.name}</span>
                    <span className="text-white font-semibold">{item.value}</span>
                  </div>
                  <div className="h-6 bg-[#2D3147] rounded-sm overflow-hidden">
                    <div
                      className="h-full rounded-sm transition-all"
                      style={{
                        width: `${pct}%`,
                        background: item.color || "#4A90D9",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </ChartCard>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Leads por Origem">
          <HorizontalBarChart data={leadsPorOrigem} height={240} />
        </ChartCard>

        <ChartCard title="Leads Criados por Data" subtitle="Fevereiro 2026">
          <VerticalBarChart
            data={timeSeriesData as unknown as Record<string, unknown>[]}
            dataKeys={[{ key: "leads", color: "#4A90D9", label: "Leads" }]}
            xKey="data"
            height={240}
          />
        </ChartCard>
      </div>

      {/* Leads Table */}
      <ChartCard title="Clientes">
        <DataTable
          columns={[
            { key: "cliente", header: "Cliente", sortable: true },
            { key: "titulo", header: "Título" },
          ]}
          data={tabelaLeads as unknown as Record<string, unknown>[]}
        />
      </ChartCard>
    </div>
  );
}
