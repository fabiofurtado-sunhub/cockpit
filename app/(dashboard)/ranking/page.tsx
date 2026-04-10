"use client";

import { Trophy, Medal, Award, TrendingUp } from "lucide-react";
import { ChartCard } from "@/components/ui/chart-card";
import { DataTable } from "@/components/ui/data-table";
import { VerticalBarChart } from "@/components/charts/vertical-bar-chart";
import { Header } from "@/components/layout/header";
import { formatCurrencyBR } from "@/lib/utils";
import { rankingVendedores } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const posicaoBadge = [
  { icon: Trophy, color: "text-yellow-400", bg: "bg-yellow-900/20 border-yellow-700/40" },
  { icon: Medal, color: "text-gray-300", bg: "bg-gray-800/40 border-gray-600/40" },
  { icon: Award, color: "text-yellow-700", bg: "bg-yellow-900/10 border-yellow-800/30" },
];

export default function RankingPage() {
  const receitaData = rankingVendedores.map((v) => ({ nome: v.nome.split(" ")[0], receita: v.receita }));
  const mrrData = rankingVendedores.map((v) => ({ nome: v.nome.split(" ")[0], mrr: v.mrr }));
  const vendasData = rankingVendedores.map((v) => ({ nome: v.nome.split(" ")[0], vendas: v.vendas }));

  return (
    <div className="p-6 space-y-6 min-h-screen">
      {/* Banner */}
      <div className="rounded-xl overflow-hidden" style={{ background: "linear-gradient(135deg, #7B1010 0%, #E53E3E 50%, #9B1C1C 100%)" }}>
        <div className="px-6 py-5">
          <h1 className="text-2xl font-bold text-white">Ranking de Vendedores</h1>
          <p className="text-red-100 text-sm mt-0.5">Performance e classificação da equipe comercial</p>
        </div>
      </div>

      <Header title="Ranking de Vendedores" subtitle="Classificação por receita e MRR" />

      {/* Podium Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {rankingVendedores.map((v, idx) => {
          const badge = posicaoBadge[idx];
          const Icon = badge.icon;
          return (
            <div
              key={v.nome}
              className={cn(
                "rounded-xl p-5 border bg-[#1A1D2E] flex flex-col gap-3",
                badge.bg
              )}
            >
              <div className="flex items-center justify-between">
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center", badge.bg)}>
                  <Icon size={22} className={badge.color} />
                </div>
                <span className={cn("text-3xl font-black", badge.color)}>#{v.posicao}</span>
              </div>
              <div>
                <h3 className="text-white font-bold">{v.nome}</h3>
                <p className="text-xs text-[#9CA3AF] mt-0.5">Vendedor</p>
              </div>
              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[#2D3147]">
                <div>
                  <p className="text-xs text-[#9CA3AF]">Receita</p>
                  <p className="text-sm font-bold text-white">{formatCurrencyBR(v.receita)}</p>
                </div>
                <div>
                  <p className="text-xs text-[#9CA3AF]">MRR</p>
                  <p className="text-sm font-bold text-[#E53E3E]">{formatCurrencyBR(v.mrr)}</p>
                </div>
                <div>
                  <p className="text-xs text-[#9CA3AF]">Vendas</p>
                  <p className="text-sm font-bold text-white">{v.vendas}</p>
                </div>
                <div>
                  <p className="text-xs text-[#9CA3AF]">Conversão</p>
                  <p className="text-sm font-bold text-green-400">{v.conversao}%</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <ChartCard title="Receita por Vendedor">
          <VerticalBarChart
            data={receitaData as unknown as Record<string, unknown>[]}
            dataKeys={[{ key: "receita", color: "#4A90D9", label: "Receita" }]}
            xKey="nome"
            height={220}
            isCurrency={true}
          />
        </ChartCard>
        <ChartCard title="MRR por Vendedor">
          <VerticalBarChart
            data={mrrData as unknown as Record<string, unknown>[]}
            dataKeys={[{ key: "mrr", color: "#E53E3E", label: "MRR" }]}
            xKey="nome"
            height={220}
            isCurrency={true}
          />
        </ChartCard>
        <ChartCard title="Vendas por Vendedor">
          <VerticalBarChart
            data={vendasData as unknown as Record<string, unknown>[]}
            dataKeys={[{ key: "vendas", color: "#68D391", label: "Vendas" }]}
            xKey="nome"
            height={220}
          />
        </ChartCard>
      </div>

      {/* Full table */}
      <ChartCard title="Tabela Completa de Performance">
        <DataTable
          columns={[
            {
              key: "posicao",
              header: "#",
              align: "center",
              render: (v) => {
                const pos = v as number;
                const colors = ["text-yellow-400", "text-gray-300", "text-yellow-700"];
                return <span className={cn("font-bold text-lg", colors[pos - 1] || "text-white")}>#{pos}</span>;
              },
            },
            { key: "nome", header: "Vendedor", sortable: true },
            {
              key: "receita",
              header: "Receita Total",
              align: "right",
              sortable: true,
              render: (v) => <span className="text-white font-semibold">{formatCurrencyBR(v as number)}</span>,
            },
            {
              key: "mrr",
              header: "MRR",
              align: "right",
              sortable: true,
              render: (v) => <span className="text-[#E53E3E] font-semibold">{formatCurrencyBR(v as number)}</span>,
            },
            { key: "vendas", header: "Vendas", align: "center", sortable: true },
            {
              key: "conversao",
              header: "Conversão",
              align: "center",
              render: (v) => (
                <span className="px-2 py-0.5 rounded-full bg-green-900/20 text-green-400 text-xs font-medium border border-green-800/30">
                  {v as number}%
                </span>
              ),
            },
          ]}
          data={rankingVendedores as unknown as Record<string, unknown>[]}
        />
      </ChartCard>
    </div>
  );
}
