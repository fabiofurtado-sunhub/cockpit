import { getDashboardData } from "@/lib/dashboard-data";
import { MRRView } from "./view";

export const dynamic = "force-dynamic";

export default async function MRRPage({
  searchParams,
}: {
  searchParams: { period?: string };
}) {
  const data = await getDashboardData(searchParams?.period);
  return <MRRView data={data} />;
}
