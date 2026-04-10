"use client";

import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

interface KpiCardProps {
  label: string;
  value: string;
  change?: number;
  icon?: React.ReactNode;
  className?: string;
}

export function KpiCard({ label, value, change, icon, className }: KpiCardProps) {
  const isPositive = change !== undefined && change > 0;
  const isNegative = change !== undefined && change < 0;
  const isNeutral = change === undefined || change === 0;

  return (
    <div
      className={cn(
        "rounded-xl p-5 border flex flex-col gap-3",
        "bg-[#1A1D2E] border-[#2D3147]",
        className
      )}
    >
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-[#9CA3AF] uppercase tracking-wide">
          {label}
        </span>
        {icon && (
          <div className="w-9 h-9 rounded-lg bg-[#2D3147] flex items-center justify-center text-[#E53E3E]">
            {icon}
          </div>
        )}
      </div>
      <div className="flex items-end justify-between gap-2">
        <span className="text-2xl font-bold text-white leading-none">{value}</span>
        {change !== undefined && (
          <div
            className={cn(
              "flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full",
              isPositive && "bg-green-900/30 text-green-400",
              isNegative && "bg-red-900/30 text-red-400",
              isNeutral && "bg-gray-800 text-gray-400"
            )}
          >
            {isPositive && <TrendingUp size={12} />}
            {isNegative && <TrendingDown size={12} />}
            {isNeutral && <Minus size={12} />}
            <span>
              {change > 0 ? "+" : ""}
              {change !== 0 ? `${change.toFixed(1)}%` : "0%"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
