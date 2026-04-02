import { NextResponse } from "next/server";
import { createAnalyticsEvent } from "@/lib/storefront-db";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as
    | {
        eventName?: string;
        path?: string;
        payload?: Record<string, unknown>;
      }
    | null;

  if (!body?.eventName) {
    return NextResponse.json({ error: "eventName is required" }, { status: 400 });
  }

  const event = await createAnalyticsEvent({
    eventName: body.eventName,
    path: body.path,
    payload: body.payload
  });

  return NextResponse.json({ event }, { status: 201 });
}
