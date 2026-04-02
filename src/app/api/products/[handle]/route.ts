import { NextResponse } from "next/server";
import { getProductByHandle } from "@/data/store";

type ProductRouteContext = {
  params: Promise<{ handle: string }>;
};

export async function GET(_: Request, context: ProductRouteContext) {
  const { handle } = await context.params;
  const product = await getProductByHandle(handle);

  if (!product) {
    return NextResponse.json({ error: "Product not found" }, { status: 404 });
  }

  return NextResponse.json({ product });
}
