"use client";

import { useState } from "react";
import {
  DollarSign,
  RefreshCw,
  Key,
  ShoppingCart,
  TrendingUp,
  Percent,
} from "lucide-react";
import { KpiCard } from "@/components/ui/kpi-card";
import { ChartCard } from "@/components/ui/chart-card";
import { FilterBar } from "@/components/ui/filter-bar";
import { DataTable } from "@/components/ui/data-table";
import { HorizontalBarChart } from "@/components/charts/horizontal-bar-chart";
import { PieChartComponent } from "@/components/charts/pie-chart";
import { GaugeChart } from "@/components/charts/gauge-chart";
import { Header } from "@/components/layout/header";
import { formatCurrencyBR } from "@/lib/utils";
import {
  kpiVisaoGeral,
  receitaPorCategoria,
  receitaRecorrentePorCliente,
  metaRecebido,
  topClientes,
  recebidoPorResponsavel,
  recebidoPorEmpresa,
  recebidoPorOrigem,
  mrrPorResponsavel,
  mrrPorEmpresa,
} from "@/lib/mock-data";

const kpiIcons = [
  <DollarSign key="0" size={18} />,
  <RefreshCw key="1" size={18} />,
  <Key key="2" size={18} />,
  <ShoppingCart key="3" size={18} />,
  <TrendingUp key="4" size={18} />,
  <Percent key="5" size={18} />,
];

export default function VisaoGeralPage() {
  const [selectedAnos, setSelectedAnos] = useState(["2026"]);
  const [selectedMeses, setSelectedMeses] = useState(["02"]);

  const toggleAno = (ano: string) => {
    setSelectedAnos((prev) =>
      prev.includes(ano) ? prev.filter((a) => a !== ano) : [...prev, ano]
    );
  };

  const toggleMes = (mes: string) => {
    setSelectedMeses((prev) =>
      prev.includes(mes) ? prev.filter((m) => m !== mes) : [...prev, mes]
    );
  };

  return (
    <div className="p-6 space-y-6 min-h-screen">
      {/* Header Banner */}
      <div className="rounded-xl overflow-hidden" style={{ background: "linear-gradient(135deg, #7B1010 0%, #E53E3E 50%, #9B1C1C 100%)" }}>
        <div className="px-6 py-5 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">BI SALES</h1>
            <p className="text-red-100 text-sm mt-0.5">Dashboard de Vendas — Visão Geral</p>
          </div>
          <div className="text-right">
            <p className="text-red-200 text-xs">Última atualização</p>
            <p className="text-white text-sm font-medium">10 Abr 2026, 10:00</p>
          </div>
        </div>
      </div>

      <Header title="Visão Geral" subtitle="Resumo completo de vendas e receita" />

      {/* Filters */}
      <FilterBar
        selectedAnos={selectedAnos}
        selectedMeses={selectedMeses}
        onAnoToggle={toggleAno}
        onMesToggle={toggleMes}
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
        {kpiVisaoGeral.map((kpi, i) => (
          <KpiCard
            key={kpi.label}
            label={kpi.label}
            value={kpi.value}
            change={kpi.change}
            icon={kpiIcons[i]}
          />
        ))}
      </div>

      {/* Row 1: Receita por Categoria + Pizza + Gauge */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <ChartCard title="Receita por Categoria">
          <HorizontalBarChart
            data={receitaPorCategoria}
            isCurrency={true}
            height={160}
          />
        </ChartCard>

        <ChartCard title="Receita Recorrente por Cliente">
          <PieChartComponent
            data={receitaRecorrentePorCliente}
            height={200}
            innerRadius={55}
            outerRadius={85}
          />
        </ChartCard>

        <ChartCard title="Meta Recebido">
          <GaugeChart
            atual={metaRecebido.atual}
            meta={metaRecebido.meta}
            percentual={metaRecebido.percentual}
          />
        </ChartCard>
      </div>

      {/* Top Clientes */}
      <ChartCard title="Top Clientes">
        <DataTable
          columns={[
            { key: "cliente", header: "Cliente", sortable: true },
            {
              key: "vgv",
              header: "VGV",
              sortable: true,
              align: "right",
              render: (v) => (
                <span className="text-[#E53E3E] font-semibold">
                  {formatCurrencyBR(v as number)}
                </span>
              ),
            },
            { key: "produto", header: "Produto" },
            { key: "responsavel", header: "Responsável" },
          ]}
          data={topClientes as unknown as Record<string, unknown>[]}
        />
      </ChartCard>

      {/* Row 2: Recebido por Responsável + por Empresa */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard title="Recebido por Responsável">
          <HorizontalBarChart
            data={recebidoPorResponsavel}
            isCurrency={true}
            height={160}
          />
        </ChartCard>
        <ChartCard title="Recebido por Empresa">
          <HorizontalBarChart
            data={recebidoPorEmpresa}
            isCurrency={true}
            height={200}
          />
        </ChartCard>
      </div>

      {/* Row 3: Recebido por Origem + MRR por Responsável + MRR por Empresa */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <ChartCard title="Recebido por Origem">
          <HorizontalBarChart
            data={recebidoPorOrigem}
            isCurrency={true}
            height={200}
          />
        </ChartCard>
        <ChartCard title="MRR por Responsável">
          <HorizontalBarChart
            data={mrrPorResponsavel}
            isCurrency={true}
            height={160}
            defaultColor="#E53E3E"
          />
        </ChartCard>
        <ChartCard title="MRR por Empresa">
          <HorizontalBarChart
            data={mrrPorEmpresa}
            isCurrency={true}
            height={200}
            defaultColor="#E53E3E"
          />
        </ChartCard>
      </div>
    </div>
  );
}
