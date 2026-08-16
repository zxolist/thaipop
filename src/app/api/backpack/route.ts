import { NextResponse } from "next/server";

/**
 * Backpack API stub.
 * Client currently persists backpack in localStorage.
 * Wire to DB keyed by userId when you go live.
 */
export async function GET() {
  return NextResponse.json({
    items: [],
    capacity: 200,
    message: "Backpack is client-side for demo. Persist per-user here later.",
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
