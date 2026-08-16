import { NextResponse } from "next/server";

/**
 * GET current user — stub.
 * Wire Authorization: Bearer <token> when you add real sessions.
 */
export async function GET(request: Request) {
  const auth = request.headers.get("authorization");
  if (!auth) {
    return NextResponse.json({ user: null }, { status: 401 });
  }

  return NextResponse.json({
    user: null,
    message: "Attach real session lookup here",
  });
}
