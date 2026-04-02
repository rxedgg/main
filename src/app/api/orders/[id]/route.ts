import { NextResponse } from "next/server";
import { getOrderById } from "@/lib/commerce";

type OrderRouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_: Request, context: OrderRouteContext) {
  const { id } = await context.params;
  const order = await getOrderById(id);

  if (!order) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  return NextResponse.json({ order });
}
