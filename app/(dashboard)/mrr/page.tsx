"use client";

import { useState } from "react";
import { RefreshCw, TrendingUp, Users } from "lucide-react";
import { KpiCard } from "@/components/ui/kpi-card";
import { ChartCard } from "@/components/ui/chart-card";
import { DataTable } from "@/components/ui/data-table";
import { VerticalBarChart } from "@/components/charts/vertical-bar-chart";
import { LineChartComponent } from "@/components/charts/line-chart";
import { Header } from "@/components/layout/header";
import { formatCurrencyBR } from "@/lib/utils";
import { mrrMensal, clientesMrr } from "@/lib/mock-data";

export default function MRRPage() {
  const [selectedAnos] = useState(["2025"]);

  const totalMrr = 16466;
  const mrrGrowth = ((16466 - 15900) / 15900) * 100;

  const chartData = mrrMensal.map((m) => ({
    mes: m.mes,
    mrr: m.mrr,
    novoMrr: m.novoMrr,
    churn: m.churn,
  }));

  return (
    <div className="p-6 space-y-6 min-h-screen">
      {/* Banner */}
      <div className="rounded-xl overflow-hidden" style={{ background: "linear-gradient(135deg, #7B1010 0%, #E53E3E 50%, #9B1C1C 100%)" }}>
        <div className="px-6 py-5">
          <h1 className="text-2xl font-bold text-white">Receita Recorrente (MRR)</h1>
          <p className="text-red-100 text-sm mt-0.5">Monthly Recurring Revenue — Análise e evolução</p>
        </div>
      </div>

      <Header title="Receita Recorrente (MRR)" subtitle="Evolução mensal da receita recorrente" />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <KpiCard
          label="MRR Atual"
          value={formatCurrencyBR(totalMrr)}
          change={mrrGrowth}
          icon={<RefreshCw size={18} />}
        />
        <KpiCard
          label="Novo MRR (Dez/25)"
          value={formatCurrencyBR(2000)}
          change={11.1}
          icon={<TrendingUp size={18} />}
        />
        <KpiCard
          label="Clientes Ativos"
          value={String(clientesMrr.length)}
          change={0}
          icon={<Users size={18} />}
        />
      </div>

      {/* MRR Evolution chart */}
      <ChartCard title="Evolução do MRR" subtitle="Janeiro a Dezembro 2025">
        <LineChartComponent
          data={chartData as unknown as Record<string, unknown>[]}
          lines={[
            { key: "mrr", color: "#4A90D9", label: "MRR Total" },
            { key: "novoMrr", color: "#68D391", label: "Novo MRR" },
            { key: "churn", color: "#E53E3E", label: "Churn" },
          ]}
          xKey="mes"
          height={300}
        />
      </ChartCard>

      {/* Bar chart */}
      <ChartCard title="MRR Mensal (Barras)" subtitle="Visão por mês">
        <VerticalBarChart
          data={chartData as unknown as Record<string, unknown>[]}
          dataKeys={[{ key: "mrr", color: "#4A90D9", label: "MRR" }]}
          xKey="mes"
          height={260}
          isCurrency={true}
        />
      </ChartCard>

      {/* Clients Table */}
      <ChartCard title="Clientes com MRR Ativo">
        <DataTable
          columns={[
            { key: "cliente", header: "Cliente", sortable: true },
            {
              key: "mrr",
              header: "MRR Mensal",
              align: "right",
              sortable: true,
              render: (v) => (
                <span className="text-[#E53E3E] font-semibold">
                  {formatCurrencyBR(v as number)}
                </span>
              ),
            },
            { key: "produto", header: "Produto" },
            { key: "inicio", header: "Início" },
          ]}
          data={clientesMrr as unknown as Record<string, unknown>[]}
        />
      </ChartCard>
    </div>
  );
}
