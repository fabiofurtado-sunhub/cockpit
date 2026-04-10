"use client";

import { cn } from "@/lib/utils";
import { anos, meses } from "@/lib/mock-data";

interface FilterBarProps {
  selectedAnos: string[];
  selectedMeses: string[];
  onAnoToggle: (ano: string) => void;
  onMesToggle: (mes: string) => void;
  anosDisponiveis?: string[];
}

export function FilterBar({
  selectedAnos,
  selectedMeses,
  onAnoToggle,
  onMesToggle,
  anosDisponiveis = anos,
}: FilterBarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 mb-6 p-4 bg-[#1A1D2E] rounded-xl border border-[#2D3147]">
      <div className="flex items-center gap-2">
        <span className="text-xs text-[#9CA3AF] font-medium uppercase tracking-wide mr-1">Ano</span>
        {anosDisponiveis.map((ano) => (
          <button
            key={ano}
            onClick={() => onAnoToggle(ano)}
            className={cn(
              "px-3 py-1 rounded-md text-sm font-medium transition-all",
              selectedAnos.includes(ano)
                ? "bg-[#E53E3E] text-white"
                : "bg-[#2D3147] text-[#9CA3AF] hover:bg-[#3D4157] hover:text-white"
            )}
          >
            {ano}
          </button>
        ))}
      </div>
      <div className="w-px h-6 bg-[#2D3147] mx-1" />
      <div className="flex items-center gap-1 flex-wrap">
        <span className="text-xs text-[#9CA3AF] font-medium uppercase tracking-wide mr-1">Mês</span>
        {meses.map((mes) => (
          <button
            key={mes.value}
            onClick={() => onMesToggle(mes.value)}
            className={cn(
              "px-2.5 py-1 rounded-md text-xs font-medium transition-all",
              selectedMeses.includes(mes.value)
                ? "bg-[#E53E3E] text-white"
                : "bg-[#2D3147] text-[#9CA3AF] hover:bg-[#3D4157] hover:text-white"
            )}
          >
            {mes.label}
          </button>
        ))}
      </div>
    </div>
  );
}
