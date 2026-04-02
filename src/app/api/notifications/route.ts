import { NextResponse } from "next/server";
import { listRecentNotifications } from "@/lib/storefront-db";

function getLimit(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get("limit") ?? "8");
  return Number.isFinite(limit) && limit > 0 ? Math.min(Math.floor(limit), 50) : 8;
}

export async function GET(request: Request) {
  const notifications = await listRecentNotifications(getLimit(request));
  return NextResponse.json({ notifications });
}
