"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  TrendingUp,
  Users,
  UserX,
  Activity,
  RefreshCw,
  Trophy,
  Settings,
  BarChart3,
  Upload,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

const navItems = [
  {
    href: "/visao-geral",
    label: "Visão Geral",
    icon: LayoutDashboard,
  },
  {
    href: "/pipeline",
    label: "Pipeline / Entrada Imediata",
    icon: TrendingUp,
  },
  {
    href: "/leads",
    label: "Leads & Funil",
    icon: Users,
  },
  {
    href: "/leads-perdidos",
    label: "Leads Perdidos",
    icon: UserX,
  },
  {
    href: "/atividades",
    label: "Atividades dos Closers",
    icon: Activity,
  },
  {
    href: "/mrr",
    label: "Receita Recorrente (MRR)",
    icon: RefreshCw,
  },
  {
    href: "/ranking",
    label: "Ranking de Vendedores",
    icon: Trophy,
  },
  {
    href: "/upload",
    label: "Importar Dados",
    icon: Upload,
  },
  {
    href: "/configuracoes",
    label: "Configurações",
    icon: Settings,
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col h-screen bg-[#12152A] border-r border-[#2D3147] transition-all duration-300 flex-shrink-0",
          collapsed ? "w-16" : "w-64"
        )}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-4 py-5 border-b border-[#2D3147]">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-[#E53E3E] flex items-center justify-center">
                <BarChart3 size={18} className="text-white" />
              </div>
              <div>
                <span className="text-white font-bold text-sm">BI SALES</span>
                <p className="text-[#9CA3AF] text-xs">Dashboard</p>
              </div>
            </div>
          )}
          {collapsed && (
            <div className="w-8 h-8 rounded-lg bg-[#E53E3E] flex items-center justify-center mx-auto">
              <BarChart3 size={18} className="text-white" />
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={cn(
              "text-[#9CA3AF] hover:text-white transition-colors",
              collapsed && "mx-auto mt-2"
            )}
          >
            {collapsed ? <Menu size={18} /> : <X size={18} />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4">
          <ul className="space-y-1 px-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || pathname.startsWith(item.href + "/");
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium group",
                      isActive
                        ? "bg-[#E53E3E]/20 text-[#E53E3E] border border-[#E53E3E]/30"
                        : "text-[#9CA3AF] hover:bg-[#1A1D2E] hover:text-white",
                      collapsed && "justify-center px-2"
                    )}
                    title={collapsed ? item.label : undefined}
                  >
                    <Icon
                      size={18}
                      className={cn(
                        "flex-shrink-0",
                        isActive ? "text-[#E53E3E]" : "text-[#9CA3AF] group-hover:text-white"
                      )}
                    />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        {!collapsed && (
          <div className="px-4 py-4 border-t border-[#2D3147]">
            <p className="text-xs text-[#9CA3AF]">BI Sales v1.0.0</p>
            <p className="text-xs text-[#4A5568]">© 2026 SunHub</p>
          </div>
        )}
      </aside>
    </>
  );
}

export function MobileNav() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-4 py-3 bg-[#12152A] border-b border-[#2D3147]">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#E53E3E] flex items-center justify-center">
            <BarChart3 size={15} className="text-white" />
          </div>
          <span className="text-white font-bold text-sm">BI SALES</span>
        </div>
        <button
          onClick={() => setOpen(!open)}
          className="text-[#9CA3AF] hover:text-white p-1"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div
            className="absolute inset-0 bg-black/60"
            onClick={() => setOpen(false)}
          />
          <div className="relative w-64 bg-[#12152A] border-r border-[#2D3147] h-full pt-16 overflow-y-auto">
            <nav className="py-4">
              <ul className="space-y-1 px-2">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        onClick={() => setOpen(false)}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all text-sm font-medium",
                          isActive
                            ? "bg-[#E53E3E]/20 text-[#E53E3E] border border-[#E53E3E]/30"
                            : "text-[#9CA3AF] hover:bg-[#1A1D2E] hover:text-white"
                        )}
                      >
                        <Icon size={18} />
                        <span>{item.label}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
