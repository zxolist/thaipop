import { NextResponse } from "next/server";
import { drawItem, getProductById } from "@/lib/mock-data";
import type { Order } from "@/lib/types";

/**
 * POST /api/orders — create order + simulate open-box draws.
 * Replace with payment gateway + inventory + fair RNG service.
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      productId?: string;
      quantity?: number;
      userId?: string;
    };

    const productId = body.productId;
    const quantity = Math.min(10, Math.max(1, body.quantity ?? 1));

    if (!productId) {
      return NextResponse.json({ error: "productId required" }, { status: 400 });
    }

    const product = getProductById(productId);
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    const results = Array.from({ length: quantity }, () => drawItem(product));

    const order: Order = {
      id: `ord_${Date.now()}`,
      productId: product.id,
      productName: product.name.en,
      quantity,
      total: product.price * quantity,
      status: "paid",
      createdAt: new Date().toISOString(),
      results,
    };

    return NextResponse.json({ order });
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}

export async function GET() {
  return NextResponse.json({
    orders: [],
    message: "List user orders from DB here",
  });
}
