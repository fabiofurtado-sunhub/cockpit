import { getDashboardData } from "@/lib/dashboard-data";
import { LeadsView } from "./view";

export const dynamic = "force-dynamic";

export default async function LeadsPage({
  searchParams,
}: {
  searchParams: { period?: string };
}) {
  const data = await getDashboardData(searchParams?.period);
  return <LeadsView data={data} />;
}
