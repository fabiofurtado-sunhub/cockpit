"use client";

import { useState } from "react";
import { Settings, Bell, Shield, Users, Palette, Database, Save } from "lucide-react";
import { Header } from "@/components/layout/header";
import { cn } from "@/lib/utils";

const settingsSections = [
  {
    id: "geral",
    label: "Geral",
    icon: Settings,
    description: "Configurações gerais do sistema",
  },
  {
    id: "notificacoes",
    label: "Notificações",
    icon: Bell,
    description: "Preferências de alertas e notificações",
  },
  {
    id: "seguranca",
    label: "Segurança",
    icon: Shield,
    description: "Autenticação e permissões",
  },
  {
    id: "usuarios",
    label: "Usuários",
    icon: Users,
    description: "Gerenciamento de equipe",
  },
  {
    id: "aparencia",
    label: "Aparência",
    icon: Palette,
    description: "Tema e personalização",
  },
  {
    id: "dados",
    label: "Dados",
    icon: Database,
    description: "Integração e sincronização de dados",
  },
];

export default function ConfiguracoesPage() {
  const [activeSection, setActiveSection] = useState("geral");
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="p-6 space-y-6 min-h-screen">
      {/* Banner */}
      <div className="rounded-xl overflow-hidden" style={{ background: "linear-gradient(135deg, #7B1010 0%, #E53E3E 50%, #9B1C1C 100%)" }}>
        <div className="px-6 py-5">
          <h1 className="text-2xl font-bold text-white">Configurações</h1>
          <p className="text-red-100 text-sm mt-0.5">Personalize e configure o seu BI Sales Dashboard</p>
        </div>
      </div>

      <Header title="Configurações" subtitle="Preferências e administração do sistema" />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <div className="rounded-xl border bg-[#1A1D2E] border-[#2D3147] p-3 h-fit">
          <nav className="space-y-1">
            {settingsSections.map((section) => {
              const Icon = section.icon;
              return (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-left transition-all",
                    activeSection === section.id
                      ? "bg-[#E53E3E]/20 text-[#E53E3E] border border-[#E53E3E]/30"
                      : "text-[#9CA3AF] hover:bg-[#12152A] hover:text-white"
                  )}
                >
                  <Icon size={16} />
                  {section.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="lg:col-span-3 space-y-4">
          {activeSection === "geral" && (
            <div className="rounded-xl border bg-[#1A1D2E] border-[#2D3147] p-6 space-y-6">
              <h2 className="text-base font-semibold text-white">Configurações Gerais</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-[#9CA3AF] mb-1.5">Nome da Empresa</label>
                  <input
                    type="text"
                    defaultValue="SunHub Tecnologia"
                    className="w-full bg-[#12152A] border border-[#2D3147] rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#E53E3E] transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-sm text-[#9CA3AF] mb-1.5">Fuso Horário</label>
                  <select className="w-full bg-[#12152A] border border-[#2D3147] rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#E53E3E] transition-colors">
                    <option value="America/Sao_Paulo">América/São Paulo (GMT-3)</option>
                    <option value="America/Fortaleza">América/Fortaleza (GMT-3)</option>
                    <option value="America/Manaus">América/Manaus (GMT-4)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm text-[#9CA3AF] mb-1.5">Moeda</label>
                  <select className="w-full bg-[#12152A] border border-[#2D3147] rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:border-[#E53E3E] transition-colors">
                    <option value="BRL">Real Brasileiro (BRL)</option>
                    <option value="USD">Dólar Americano (USD)</option>
                    <option value="EUR">Euro (EUR)</option>
                  </select>
                </div>
                <div className="flex items-center justify-between py-3 border-b border-[#2D3147]">
                  <div>
                    <p className="text-sm text-white font-medium">Atualização Automática</p>
                    <p className="text-xs text-[#9CA3AF]">Sincronizar dados automaticamente a cada hora</p>
                  </div>
                  <div className="w-11 h-6 bg-[#E53E3E] rounded-full cursor-pointer relative">
                    <div className="absolute right-1 top-1 w-4 h-4 rounded-full bg-white" />
                  </div>
                </div>
                <div className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm text-white font-medium">Modo Debug</p>
                    <p className="text-xs text-[#9CA3AF]">Exibir logs detalhados no console</p>
                  </div>
                  <div className="w-11 h-6 bg-[#2D3147] rounded-full cursor-pointer relative">
                    <div className="absolute left-1 top-1 w-4 h-4 rounded-full bg-[#9CA3AF]" />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection === "aparencia" && (
            <div className="rounded-xl border bg-[#1A1D2E] border-[#2D3147] p-6 space-y-6">
              <h2 className="text-base font-semibold text-white">Aparência</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm text-[#9CA3AF] mb-3">Tema</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button className="p-3 rounded-lg border-2 border-[#E53E3E] bg-[#12152A] flex items-center gap-2">
                      <div className="w-4 h-4 rounded-full bg-[#0F1117] border border-[#2D3147]" />
                      <span className="text-sm text-white">Dark (Atual)</span>
                    </button>
                    <button className="p-3 rounded-lg border border-[#2D3147] bg-[#12152A] flex items-center gap-2 opacity-50 cursor-not-allowed">
                      <div className="w-4 h-4 rounded-full bg-white" />
                      <span className="text-sm text-[#9CA3AF]">Light (Em breve)</span>
                    </button>
                  </div>
                </div>
                <div>
                  <label className="block text-sm text-[#9CA3AF] mb-3">Cor de Destaque</label>
                  <div className="flex gap-3">
                    {["#E53E3E", "#4A90D9", "#68D391", "#9F7AEA", "#F6AD55"].map((color) => (
                      <button
                        key={color}
                        className={cn(
                          "w-8 h-8 rounded-full border-2 transition-all",
                          color === "#E53E3E" ? "border-white scale-110" : "border-transparent hover:border-white/50"
                        )}
                        style={{ background: color }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeSection !== "geral" && activeSection !== "aparencia" && (
            <div className="rounded-xl border bg-[#1A1D2E] border-[#2D3147] p-6 flex flex-col items-center justify-center h-48">
              <Settings size={40} className="text-[#2D3147] mb-3" />
              <p className="text-[#9CA3AF] text-sm">
                Configurações de {settingsSections.find((s) => s.id === activeSection)?.label} em desenvolvimento
              </p>
            </div>
          )}

          <div className="flex justify-end gap-3">
            <button className="px-4 py-2 rounded-lg border border-[#2D3147] text-[#9CA3AF] text-sm hover:text-white transition-colors">
              Cancelar
            </button>
            <button
              onClick={handleSave}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-medium flex items-center gap-2 transition-all",
                saved
                  ? "bg-green-600 text-white"
                  : "bg-[#E53E3E] text-white hover:bg-[#C53030]"
              )}
            >
              <Save size={14} />
              {saved ? "Salvo!" : "Salvar Alterações"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
