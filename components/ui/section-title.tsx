import { cn } from "@/lib/utils";

interface SectionTitleProps {
  title: string;
  subtitle?: string;
  className?: string;
}

export function SectionTitle({ title, subtitle, className }: SectionTitleProps) {
  return (
    <div className={cn("mb-4", className)}>
      <div className="flex items-center gap-3">
        <div className="w-1 h-5 bg-[#E53E3E] rounded-full flex-shrink-0" />
        <h2 className="text-base font-semibold text-white">{title}</h2>
      </div>
      {subtitle && (
        <p className="text-sm text-[#9CA3AF] mt-1 ml-4">{subtitle}</p>
      )}
      <div className="mt-3 h-px bg-[#2D3147]" />
    </div>
  );
}
