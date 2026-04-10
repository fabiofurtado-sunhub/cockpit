"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { formatNumberBR } from "@/lib/utils";

interface LineChartComponentProps {
  data: Record<string, unknown>[];
  lines: { key: string; color: string; label: string }[];
  xKey: string;
  height?: number;
}

const CustomTooltip = ({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { name: string; value: number; color: string }[];
  label?: string;
}) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1A1D2E] border border-[#2D3147] rounded-lg px-3 py-2 shadow-lg">
        <p className="text-[#9CA3AF] text-xs mb-1">{label}</p>
        {payload.map((p, i) => (
          <p key={i} className="font-semibold text-sm" style={{ color: p.color }}>
            {p.name}: {formatNumberBR(p.value)}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export function LineChartComponent({
  data,
  lines,
  xKey,
  height = 280,
}: LineChartComponentProps) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
        <CartesianGrid stroke="#2D3147" />
        <XAxis
          dataKey={xKey}
          tick={{ fill: "#9CA3AF", fontSize: 10 }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: "#9CA3AF", fontSize: 11 }}
          axisLine={false}
          tickLine={false}
          tickFormatter={formatNumberBR}
        />
        <Tooltip content={<CustomTooltip />} cursor={{ stroke: "#2D3147" }} />
        <Legend
          formatter={(value) => (
            <span style={{ color: "#9CA3AF", fontSize: "12px" }}>{value}</span>
          )}
        />
        {lines.map((line) => (
          <Line
            key={line.key}
            type="monotone"
            dataKey={line.key}
            name={line.label}
            stroke={line.color}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: line.color }}
          />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
