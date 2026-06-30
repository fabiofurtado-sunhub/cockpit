import { getDashboardData } from "@/lib/dashboard-data";
import { PipelineView } from "./view";

export const dynamic = "force-dynamic";

export default async function PipelinePage({
  searchParams,
}: {
  searchParams: { period?: string };
}) {
  const data = await getDashboardData(searchParams?.period);
  return <PipelineView data={data} />;
}
