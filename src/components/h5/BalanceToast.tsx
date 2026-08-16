"use client";

import { formatTHB } from "@/lib/utils";
import type { Locale } from "@/lib/types";

export function BalanceToast({
  amount,
  locale,
  label,
}: {
  amount: number;
  locale: Locale;
  label: string;
}) {
  if (!amount) return null;
  return (
    <div className="animate-pop-in pointer-events-none fixed top-[30%] left-1/2 z-[90] -translate-x-1/2">
      <div className="rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 px-8 py-5 text-center text-white shadow-2xl shadow-emerald-500/40">
        <div className="text-xs font-semibold tracking-wide text-white/80 uppercase">
          {label}
        </div>
        <div className="mt-1 text-3xl font-black">
          +{formatTHB(amount, locale)}
        </div>
        <div className="mt-2 text-lg">✨ 💰 ✨</div>
      </div>
    </div>
  );
}
