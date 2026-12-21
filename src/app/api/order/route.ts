import { NextResponse } from "next/server";
import { getOrder } from "@/lib/order-repository";

export function GET() {
  const order = getOrder();
  return NextResponse.json(order, {
    headers: { "Cache-Control": "no-store" }
  });
}
