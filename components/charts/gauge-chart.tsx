"use client";

import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { formatCurrencyBR } from "@/lib/utils";

interface GaugeChartProps {
  atual: number;
  meta: number;
  percentual: number;
}

export function GaugeChart({ atual, meta, percentual }: GaugeChartProps) {
  const filled = percentual;
  const empty = 100 - filled;

  const gaugeData = [
    { value: filled, color: "#E53E3E" },
    { value: empty, color: "#2D3147" },
  ];

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full" style={{ height: 180 }}>
        <ResponsiveContainer width="100%" height={180}>
          <PieChart>
            <Pie
              data={gaugeData}
              cx="50%"
              cy="85%"
              startAngle={180}
              endAngle={0}
              innerRadius={80}
              outerRadius={110}
              dataKey="value"
              strokeWidth={0}
            >
              {gaugeData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-end pb-4">
          <span className="text-2xl font-bold text-white">
            {formatCurrencyBR(atual).replace("R$\u00a0", "R$")}
          </span>
          <span className="text-sm text-[#9CA3AF] mt-1">
            de {formatCurrencyBR(meta).replace("R$\u00a0", "R$")}
          </span>
          <span className="text-lg font-semibold text-[#E53E3E] mt-1">
            {percentual.toFixed(1)}%
          </span>
        </div>
      </div>
      <div className="flex justify-between w-full px-4 mt-2">
        <span className="text-xs text-[#9CA3AF]">R$ 0</span>
        <span className="text-xs text-[#9CA3AF]">Meta: {formatCurrencyBR(meta)}</span>
      </div>
    </div>
  );
}
