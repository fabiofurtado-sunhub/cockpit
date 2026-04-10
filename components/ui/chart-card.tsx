import { cn } from "@/lib/utils";
import { SectionTitle } from "./section-title";

interface ChartCardProps {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  className?: string;
}

export function ChartCard({ title, subtitle, children, className }: ChartCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl p-5 border bg-[#1A1D2E] border-[#2D3147]",
        className
      )}
    >
      <SectionTitle title={title} subtitle={subtitle} />
      {children}
    </div>
  );
}
