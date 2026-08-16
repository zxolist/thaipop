"use client";

import Image from "next/image";
import type { BackpackItem, Locale } from "@/lib/types";
import { rarityColors, rarityLabels } from "@/lib/mock-data";
import { cn, formatTHB } from "@/lib/utils";

type Props = {
  open: boolean;
  items: BackpackItem[];
  total: number;
  locale: Locale;
  pick: (v: { th: string; en: string }) => string;
  labels: {
    title: string;
    subtitle: string;
    youReceive: string;
    balanceAfter: string;
    confirm: string;
    cancel: string;
    sellToSite: string;
  };
  balance: number;
  onConfirm: () => void;
  onClose: () => void;
};

export function SellModal({
  open,
  items,
  total,
  locale,
  pick,
  labels,
  balance,
  onConfirm,
  onClose,
}: Props) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center">
      <button
        type="button"
        className="absolute inset-0 bg-black/55 backdrop-blur-sm"
        aria-label="Close"
        onClick={onClose}
      />
      <div className="animate-slide-up relative z-10 w-full max-w-lg rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl">
        <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-neutral-200 sm:hidden" />

        <div className="px-5 pt-5 pb-2">
          <div className="mb-1 flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-lg">
              💰
            </span>
            <div>
              <h3 className="text-lg font-black">{labels.sellToSite}</h3>
              <p className="text-xs text-neutral-500">{labels.subtitle}</p>
            </div>
          </div>
        </div>

        <div className="no-scrollbar max-h-48 space-y-2 overflow-y-auto px-5 py-2">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex items-center gap-3 rounded-2xl bg-neutral-50 px-3 py-2.5"
            >
              <div className="relative h-12 w-12 overflow-hidden rounded-xl bg-neutral-200">
                <Image
                  src={item.image || item.cover}
                  alt=""
                  fill
                  className="object-cover"
                  unoptimized
                  sizes="48px"
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-bold">{pick(item.name)}</div>
                <span
                  className={cn(
                    "mt-0.5 inline-block rounded-full px-1.5 py-0.5 text-[9px] font-bold",
                    rarityColors[item.rarity],
                  )}
                >
                  {rarityLabels[locale][item.rarity]}
                </span>
              </div>
              <div className="text-sm font-black text-emerald-600">
                +{formatTHB(item.sellPrice, locale)}
              </div>
            </div>
          ))}
        </div>

        <div className="mx-5 mt-3 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 p-4 text-white shadow-lg shadow-emerald-500/25">
          <div className="text-xs font-semibold text-white/80">
            {labels.youReceive}
          </div>
          <div className="mt-1 text-3xl font-black tracking-tight">
            +{formatTHB(total, locale)}
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-white/80">
            <span>{labels.balanceAfter}</span>
            <span className="font-bold text-white">
              {formatTHB(balance + total, locale)}
            </span>
          </div>
        </div>

        <div className="flex gap-3 p-5 pb-8">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-2xl border-2 border-neutral-200 py-3.5 text-sm font-bold text-neutral-600 active:scale-95"
          >
            {labels.cancel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="flex-[1.4] rounded-2xl bg-emerald-500 py-3.5 text-sm font-black text-white shadow-lg shadow-emerald-500/30 active:scale-95"
          >
            {labels.confirm}
          </button>
        </div>
      </div>
    </div>
  );
}
