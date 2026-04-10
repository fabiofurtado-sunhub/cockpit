"use client";

import { useState } from "react";
import { Activity, Clock } from "lucide-react";
import { KpiCard } from "@/components/ui/kpi-card";
import { ChartCard } from "@/components/ui/chart-card";
import { HorizontalBarChart } from "@/components/charts/horizontal-bar-chart";
import { LineChartComponent } from "@/components/charts/line-chart";
import { VerticalBarChart } from "@/components/charts/vertical-bar-chart";
import { Header } from "@/components/layout/header";
import { FilterBar } from "@/components/ui/filter-bar";
import {
  kpiAtividades,
  atividadesPorTipo,
  atividadesPorCloser,
  atividadesDiarias,
  atividadesSemanal,
} from "@/lib/mock-data";

export default function AtividadesPage() {
  const [selectedAnos, setSelectedAnos] = useState(["2026"]);
  const [selectedMeses, setSelectedMeses] = useState(["03"]);

  const toggleAno = (ano: string) => setSelectedAnos((p) => p.includes(ano) ? p.filter((a) => a !== ano) : [...p, ano]);
  const toggleMes = (mes: string) => setSelectedMeses((p) => p.includes(mes) ? p.filter((m) => m !== mes) : [...p, mes]);

  const dailyData = atividadesDiarias.map((d) => ({
    data: d.data.substring(0, 5),
    Arthur: d.Arthur,
    Fernando: d.Fernando,
    Fran: d.Fran,
  }));

  const weeklyData = atividadesSemanal.map((w) => ({
    semana: w.semana,
    Arthur: w.Arthur,
    Fernando: w.Fernando,
    Fran: w.Fran,
  }));

  const kpiIcons = [
    <Activity key="0" size={18} />,
    <Clock key="1" size={18} />,
  ];

  return (
    <div className="p-6 space-y-6 min-h-screen">
      {/* Banner */}
      <div className="rounded-xl overflow-hidden" style={{ background: "linear-gradient(135deg, #7B1010 0%, #E53E3E 50%, #9B1C1C 100%)" }}>
        <div className="px-6 py-5">
          <h1 className="text-2xl font-bold text-white">Atividades dos Closers</h1>
          <p className="text-red-100 text-sm mt-0.5">Acompanhamento de atividades por closer e tipo</p>
        </div>
      </div>

      <Header title="Atividades dos Closers" subtitle="Produtividade e engajamento da equipe" />

      <FilterBar
        selectedAnos={selectedAnos}
        selectedMeses={selectedMeses}
        onAnoToggle={toggleAno}
        onMesToggle={toggleMes}
        anosDisponiveis={["2024", "2025", "2026"]}
      />

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {kpiAtividades.map((kpi, i) => (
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
        <ChartCard title="Atividades por Tipo">
          <HorizontalBarChart data={atividadesPorTipo} height={180} />
        </ChartCard>
        <ChartCard title="Atividades por Closer">
          <HorizontalBarChart data={atividadesPorCloser} height={160} />
        </ChartCard>
      </div>

      {/* Line chart - daily */}
      <ChartCard title="Atividades por Closer — Série Diária" subtitle="Março 2026">
        <LineChartComponent
          data={dailyData as unknown as Record<string, unknown>[]}
          lines={[
            { key: "Arthur", color: "#4A90D9", label: "Arthur Matsubara" },
            { key: "Fernando", color: "#E53E3E", label: "Fernando Nascimento" },
            { key: "Fran", color: "#9F7AEA", label: "Fran Eline" },
          ]}
          xKey="data"
          height={280}
        />
      </ChartCard>

      {/* Grouped bar chart - weekly */}
      <ChartCard title="Atividades por Closer — Visão Semanal" subtitle="Agrupado por semana (WN)">
        <VerticalBarChart
          data={weeklyData as unknown as Record<string, unknown>[]}
          dataKeys={[
            { key: "Arthur", color: "#4A90D9", label: "Arthur Matsubara" },
            { key: "Fernando", color: "#E53E3E", label: "Fernando Nascimento" },
            { key: "Fran", color: "#9F7AEA", label: "Fran Eline" },
          ]}
          xKey="semana"
          height={280}
          grouped={true}
        />
      </ChartCard>
    </div>
  );
}
