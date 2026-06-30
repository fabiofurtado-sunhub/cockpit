"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Calendar, ChevronDown } from "lucide-react";

interface PeriodRef {
  key: string;
  label: string;
}

/**
 * Global month selector. Reads the available periods from
 * /api/periods and drives the dashboard via the `?period=` query
 * param. Hidden entirely when the DB has no periods yet (sample
 * mode), so it never shows a misleading single option.
 */
export function PeriodSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const current = searchParams.get("period");
  const [periods, setPeriods] = useState<PeriodRef[]>([]);

  useEffect(() => {
    let active = true;
    fetch("/api/periods")
      .then((r) => r.json())
      .then((d) => {
        if (active && d?.periods) setPeriods(d.periods);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  if (periods.length === 0) return null;

  const selected = current ?? periods[periods.length - 1].key;

  const onChange = (key: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("period", key);
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="relative inline-flex items-center">
      <Calendar size={15} className="absolute left-3 text-[#9CA3AF] pointer-events-none" />
      <select
        value={selected}
        onChange={(e) => onChange(e.target.value)}
        className="appearance-none bg-[#1A1D2E] border border-[#2D3147] text-white text-sm rounded-lg pl-9 pr-9 py-2 hover:border-[#4A90D9] focus:outline-none focus:border-[#4A90D9] cursor-pointer"
      >
        {periods.map((p) => (
          <option key={p.key} value={p.key}>
            {p.label}
          </option>
        ))}
      </select>
      <ChevronDown size={15} className="absolute right-3 text-[#9CA3AF] pointer-events-none" />
    </div>
  );
}
