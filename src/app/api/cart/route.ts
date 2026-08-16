import { NextResponse } from "next/server";

/**
 * Cart API stub — client currently uses localStorage.
 * When you add a backend, sync cart here per userId.
 */
export async function GET() {
  return NextResponse.json({
    items: [],
    message: "Cart is client-side for demo. Persist per-user here later.",
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    return NextResponse.json({
      ok: true,
      received: body,
      message: "Stub — not persisted server-side yet",
    });
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}
