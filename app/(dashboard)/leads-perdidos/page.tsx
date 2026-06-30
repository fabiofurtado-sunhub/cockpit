import { getDashboardData } from "@/lib/dashboard-data";
import { LeadsPerdidosView } from "./view";

export const dynamic = "force-dynamic";

export default async function LeadsPerdidosPage({
  searchParams,
}: {
  searchParams: { period?: string };
}) {
  const data = await getDashboardData(searchParams?.period);
  return <LeadsPerdidosView data={data} />;
}
