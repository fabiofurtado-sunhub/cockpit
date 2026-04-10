"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { BarData } from "@/lib/mock-data";
import { formatCurrencyBR, formatNumberBR } from "@/lib/utils";

interface HorizontalBarChartProps {
  data: BarData[];
  height?: number;
  isCurrency?: boolean;
  defaultColor?: string;
}

const CustomTooltip = ({
  active,
  payload,
  label,
  isCurrency,
}: {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
  isCurrency?: boolean;
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1A1D2E] border border-[#2D3147] rounded-lg px-3 py-2 shadow-lg">
        <p className="text-[#9CA3AF] text-xs mb-1">{label}</p>
        <p className="text-white font-semibold text-sm">
          {isCurrency
            ? formatCurrencyBR(payload[0].value)
            : formatNumberBR(payload[0].value)}
        </p>
      </div>
    );
  }
  return null;
};

export function HorizontalBarChart({
  data,
  height = 220,
  isCurrency = false,
  defaultColor = "#4A90D9",
}: HorizontalBarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart
        data={data}
        layout="vertical"
        margin={{ top: 0, right: 60, left: 0, bottom: 0 }}
      >
        <CartesianGrid horizontal={false} stroke="#2D3147" />
        <XAxis
          type="number"
          tick={{ fill: "#9CA3AF", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) =>
            isCurrency
              ? `R$${(v / 1000).toFixed(0)}k`
              : formatNumberBR(v)
          }
        />
        <YAxis
          type="category"
          dataKey="name"
          tick={{ fill: "#9CA3AF", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          width={140}
        />
        <Tooltip
          content={<CustomTooltip isCurrency={isCurrency} />}
          cursor={{ fill: "rgba(255,255,255,0.03)" }}
        />
        <Bar dataKey="value" radius={[0, 4, 4, 0]} barSize={16} label={{ position: "right", fill: "#9CA3AF", fontSize: 11, formatter: (v: number) => isCurrency ? formatCurrencyBR(v) : formatNumberBR(v) }}>
          {data.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={entry.color || defaultColor}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
