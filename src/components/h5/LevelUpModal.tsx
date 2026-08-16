"use client";

import type { LevelGift } from "@/lib/levels";
import type { Locale } from "@/lib/types";
import { formatTHB } from "@/lib/utils";

type Props = {
  gifts: LevelGift[];
  locale: Locale;
  pick: (v: { th: string; en: string }) => string;
  labels: {
    title: string;
    reward: string;
    continue: string;
  };
  onClose: () => void;
};

export function LevelUpModal({ gifts, locale, pick, labels, onClose }: Props) {
  if (!gifts.length) return null;
  const top = gifts[gifts.length - 1];
  const totalBal = gifts.reduce((s, g) => s + g.balance, 0);
  const totalPts = gifts.reduce((s, g) => s + g.points, 0);

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <button
        type="button"
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        aria-label="Close"
        onClick={onClose}
      />
      <div className="animate-pop-in relative z-10 w-full max-w-sm overflow-hidden rounded-3xl bg-gradient-to-b from-neutral-900 to-black p-6 text-center text-white shadow-2xl ring-2 ring-[#FFE100]/50">
        <div className="pointer-events-none absolute inset-0 animate-rainbow-burst opacity-40" />
        <div className="relative">
          <div className="mb-2 text-xs font-bold tracking-[0.25em] text-[#FFE100]">
            LEVEL UP
          </div>
          <div className="mb-1 text-5xl font-black text-[#FFE100]">
            Lv.{top.level}
          </div>
          <h3 className="mb-4 text-lg font-black">{pick(top.title)}</h3>
          {gifts.length > 1 && (
            <p className="mb-3 text-xs text-white/50">
              +{gifts.length} {labels.title}
            </p>
          )}
          <div className="mb-5 rounded-2xl border border-white/10 bg-white/5 p-4">
            <div className="text-[11px] font-semibold text-white/50">
              {labels.reward}
            </div>
            <div className="mt-2 flex justify-center gap-6">
              <div>
                <div className="text-xs text-white/50">Balance</div>
                <div className="text-xl font-black text-emerald-400">
                  +{formatTHB(totalBal, locale)}
                </div>
              </div>
              <div>
                <div className="text-xs text-white/50">Points</div>
                <div className="text-xl font-black text-[#FFE100]">
                  +{totalPts}
                </div>
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-2xl bg-[#FFE100] py-3.5 text-sm font-black text-black active:scale-95"
          >
            {labels.continue}
          </button>
        </div>
      </div>
    </div>
  );
}
