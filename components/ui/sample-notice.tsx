import { Info } from "lucide-react";
import Link from "next/link";

/**
 * Shown when the dashboard is rendering the bundled sample data
 * (no DB configured, or no period imported yet). Points the user
 * to the import page.
 */
export function SampleNotice({ usingSample }: { usingSample: boolean }) {
  if (!usingSample) return null;
  return (
    <div className="flex items-center gap-2 rounded-lg border border-[#F6AD55]/40 bg-[#F6AD55]/10 px-4 py-2.5 text-sm text-[#F6AD55]">
      <Info size={16} className="flex-shrink-0" />
      <span>
        Exibindo <strong>dados de exemplo</strong>. Importe seus relatórios em{" "}
        <Link href="/upload" className="underline hover:text-[#FBD38D]">
          Importar Dados
        </Link>{" "}
        para ver os números reais.
      </span>
    </div>
  );
}
