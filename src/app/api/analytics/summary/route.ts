import { NextResponse } from "next/server";
import { getAnalyticsSummary } from "@/lib/storefront-db";

function getLimit(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get("limit") ?? "10");
  return Number.isFinite(limit) && limit > 0 ? Math.min(Math.floor(limit), 50) : 10;
}

export async function GET(request: Request) {
  const summary = await getAnalyticsSummary(getLimit(request));
  return NextResponse.json(summary);
}
