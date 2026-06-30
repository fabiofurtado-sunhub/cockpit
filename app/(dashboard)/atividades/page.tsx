import { getDashboardData } from "@/lib/dashboard-data";
import { AtividadesView } from "./view";

export const dynamic = "force-dynamic";

export default async function AtividadesPage({
  searchParams,
}: {
  searchParams: { period?: string };
}) {
  const data = await getDashboardData(searchParams?.period);
  return <AtividadesView data={data} />;
}
