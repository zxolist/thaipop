import { NextResponse } from "next/server";
import { categories, products } from "@/lib/mock-data";

/**
 * GET /api/products?category=&tag=&q=
 * Replace mock-data with DB query later.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const tag = searchParams.get("tag");
  const q = searchParams.get("q")?.toLowerCase();

  let list = [...products];

  if (category && category !== "all") {
    list = list.filter((p) => p.category === category);
  }
  if (tag) {
    list = list.filter((p) => p.tags.includes(tag));
  }
  if (q) {
    list = list.filter(
      (p) =>
        p.name.en.toLowerCase().includes(q) ||
        p.name.th.includes(q) ||
        p.description.en.toLowerCase().includes(q),
    );
  }

  return NextResponse.json({
    products: list,
    categories,
    total: list.length,
  });
}
