import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "BI Sales Dashboard",
  description: "Painel de vendas com análise de pipeline, leads, MRR e atividades",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="bg-[#0F1117] text-white antialiased">
        {children}
      </body>
    </html>
  );
}
