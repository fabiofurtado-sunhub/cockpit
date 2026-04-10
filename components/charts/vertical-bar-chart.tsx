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
  Legend,
} from "recharts";
import { formatCurrencyBR, formatNumberBR } from "@/lib/utils";

interface VerticalBarChartProps {
  data: Record<string, unknown>[];
  dataKeys: { key: string; color: string; label: string }[];
  xKey: string;
  height?: number;
  isCurrency?: boolean;
  grouped?: boolean;
}

const CustomTooltip = ({
  active,
  payload,
  label,
  isCurrency,
}: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
  isCurrency?: boolean;
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1A1D2E] border border-[#2D3147] rounded-lg px-3 py-2 shadow-lg">
        <p className="text-[#9CA3AF] text-xs mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} className="font-semibold text-sm" style={{ color: p.color }}>
            {p.name}: {isCurrency ? formatCurrencyBR(p.value) : formatNumberBR(p.value)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export function VerticalBarChart({
  data,
  dataKeys,
  xKey,
  height = 280,
  isCurrency = false,
  grouped = false,
}: VerticalBarChartProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
        <CartesianGrid vertical={false} stroke="#2D3147" />
        <XAxis
          dataKey={xKey}
          tick={{ fill: "#9CA3AF", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: "#9CA3AF", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => (isCurrency ? `R$${(v / 1000).toFixed(0)}k` : formatNumberBR(v))}
        />
        <Tooltip content={<CustomTooltip isCurrency={isCurrency} />} cursor={{ fill: "rgba(255,255,255,0.03)" }} />
        {dataKeys.length > 1 && (
          <Legend
            formatter={(value) => (
              <span style={{ color: "#9CA3AF", fontSize: "12px" }}>{value}</span>
            )}
          />
        )}
        {dataKeys.map((dk) => (
          <Bar
            key={dk.key}
            dataKey={dk.key}
            name={dk.label}
            fill={dk.color}
            radius={[4, 4, 0, 0]}
            barSize={grouped ? 20 : undefined}
          >
            {!grouped &&
              data.map((_entry, index) => (
                <Cell key={`cell-${index}`} fill={dk.color} />
              ))}
          </Bar>
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
