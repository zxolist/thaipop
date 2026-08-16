import { NextResponse } from "next/server";
import type { User } from "@/lib/types";

/**
 * Demo login API — replace with real auth (JWT / session / OAuth).
 * POST { email, password } → { user }
 */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
    };

    const email = (body.email || "demo@thaipop.gg").trim().toLowerCase();
    if (!email.includes("@")) {
      return NextResponse.json({ error: "Invalid email" }, { status: 400 });
    }

    const namePart = email.split("@")[0] || "Collector";
    const user: User = {
      id: `u_${Buffer.from(email).toString("base64url").slice(0, 12)}`,
      name: namePart.charAt(0).toUpperCase() + namePart.slice(1),
      email,
      avatar: "😎",
      balance: 1000,
      points: 120,
      level: 1,
      exp: 0,
    };

    return NextResponse.json({ user, token: `demo_${user.id}` });
  } catch {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }
}
