import { Bell, Search, User } from "lucide-react";

interface HeaderProps {
  title: string;
  subtitle?: string;
}

export function Header({ title, subtitle }: HeaderProps) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div>
        <h1 className="text-xl font-bold text-white">{title}</h1>
        {subtitle && <p className="text-sm text-[#9CA3AF] mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        <button className="w-8 h-8 rounded-lg bg-[#1A1D2E] border border-[#2D3147] flex items-center justify-center text-[#9CA3AF] hover:text-white transition-colors">
          <Search size={15} />
        </button>
        <button className="w-8 h-8 rounded-lg bg-[#1A1D2E] border border-[#2D3147] flex items-center justify-center text-[#9CA3AF] hover:text-white transition-colors relative">
          <Bell size={15} />
          <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#E53E3E]" />
        </button>
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#E53E3E] to-[#C53030] flex items-center justify-center">
          <User size={15} className="text-white" />
        </div>
      </div>
    </div>
  );
}
