import { getDashboardData } from "@/lib/dashboard-data";
import { RankingView } from "./view";

export const dynamic = "force-dynamic";

export default async function RankingPage({
  searchParams,
}: {
  searchParams: { period?: string };
}) {
  const data = await getDashboardData(searchParams?.period);
  return <RankingView data={data} />;
}
