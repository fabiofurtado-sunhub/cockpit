import { NextResponse } from "next/server";
import { getAvailablePeriods } from "@/lib/dashboard-data";
import { isDbConfigured } from "@/lib/db/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const periods = isDbConfigured ? await getAvailablePeriods() : [];
  return NextResponse.json({ ok: true, dbConfigured: isDbConfigured, periods });
}
