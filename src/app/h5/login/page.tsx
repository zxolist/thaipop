"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { useAuth } from "@/contexts/AuthContext";

export default function LoginPage() {
  const { m } = useLocale();
  const { login, user } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("demo@thaipop.gg");
  const [password, setPassword] = useState("demo");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user) router.replace("/h5/profile");
  }, [user, router]);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await login(email, password);
      router.push("/h5/profile");
    } catch {
      setError("Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col bg-gradient-to-b from-amber-50 to-white px-6 pt-16">
      <Link href="/h5" className="mb-8 text-sm text-neutral-500">
        ← ThaiPop
      </Link>

      <div className="mb-8">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFE100] text-lg font-black shadow">
          TP
        </div>
        <h1 className="text-2xl font-black">{m.h5.loginTitle}</h1>
        <p className="mt-2 text-sm text-neutral-500">{m.h5.loginHint}</p>
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-bold text-neutral-600">
            {m.h5.email}
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#FFE100] focus:ring-2 focus:ring-[#FFE100]/40"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-xs font-bold text-neutral-600">
            {m.h5.password}
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#FFE100] focus:ring-2 focus:ring-[#FFE100]/40"
          />
        </div>
        {error && <p className="text-xs text-rose-500">{error}</p>}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#FFE100] py-3.5 text-sm font-black text-black shadow-md disabled:opacity-60"
        >
          {loading ? "..." : m.h5.continue}
        </button>
      </form>
    </div>
  );
}
