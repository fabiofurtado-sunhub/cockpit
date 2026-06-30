import { getDashboardData } from "@/lib/dashboard-data";
import { VisaoGeralView } from "./view";

export const dynamic = "force-dynamic";

export default async function VisaoGeralPage({
  searchParams,
}: {
  searchParams: { period?: string };
}) {
  const data = await getDashboardData(searchParams?.period);
  return <VisaoGeralView data={data} />;
}
