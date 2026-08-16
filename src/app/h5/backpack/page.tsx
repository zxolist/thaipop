"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { BalanceToast } from "@/components/h5/BalanceToast";
import { H5Header } from "@/components/h5/H5Header";
import { SellModal } from "@/components/h5/SellModal";
import { useLocale } from "@/contexts/LocaleContext";
import { useAuth } from "@/contexts/AuthContext";
import { useBackpack } from "@/contexts/BackpackContext";
import type { BackpackStatus } from "@/lib/types";
import { rarityColors, rarityLabels } from "@/lib/mock-data";
import { sellReturnPercent } from "@/lib/pricing";
import { cn, formatTHB } from "@/lib/utils";

type Tab = "in_bag" | "shipping" | "sold" | "all";

const CAPACITY = 200;

export default function BackpackPage() {
  const { m, pick, locale } = useLocale();
  const { user, updateBalance } = useAuth();
  const { items, byStatus, shipItems, sellItems, inBagCount } = useBackpack();
  const [tab, setTab] = useState<Tab>("in_bag");
  const [mode, setMode] = useState<"focus" | "standard">("standard");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState("");
  const [sellOpen, setSellOpen] = useState(false);
  const [creditFlash, setCreditFlash] = useState(0);

  const list = useMemo(() => {
    if (tab === "all") return items;
    if (tab === "shipping") {
      return items.filter(
        (i) => i.status === "shipping" || i.status === "delivered",
      );
    }
    return byStatus(tab as BackpackStatus);
  }, [tab, items, byStatus]);

  /** All items that can be sold (in bag) — always global for select-all */
  const allInBag = useMemo(
    () => items.filter((i) => i.status === "in_bag"),
    [items],
  );

  const selectable = list.filter((i) => i.status === "in_bag");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  };

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const allSelected =
    allInBag.length > 0 && allInBag.every((i) => selected.has(i.id));

  const selectAll = () => {
    if (allSelected) {
      setSelected(new Set());
    } else {
      setSelected(new Set(allInBag.map((i) => i.id)));
    }
  };

  /** One-tap: select everything in bag and open sell modal */
  const selectAllAndSell = () => {
    if (allInBag.length === 0) return;
    setSelected(new Set(allInBag.map((i) => i.id)));
    setTab("in_bag");
    setSellOpen(true);
  };

  const selectedInBag = useMemo(
    () => items.filter((i) => selected.has(i.id) && i.status === "in_bag"),
    [items, selected],
  );

  const selectedSellTotal = selectedInBag.reduce((s, i) => s + i.sellPrice, 0);

  const bagSellTotal = useMemo(
    () => allInBag.reduce((s, i) => s + i.sellPrice, 0),
    [allInBag],
  );

  const handleShip = () => {
    if (!user || selectedInBag.length === 0) return;
    if (!window.confirm(m.h5.shipConfirm)) return;
    shipItems(selectedInBag.map((i) => i.id));
    setSelected(new Set());
    showToast(m.h5.shipSuccess);
  };

  const confirmSell = () => {
    if (!user || selectedInBag.length === 0) return;
    const credit = sellItems(selectedInBag.map((i) => i.id));
    updateBalance(credit);
    setSelected(new Set());
    setSellOpen(false);
    setCreditFlash(credit);
    setTimeout(() => setCreditFlash(0), 2200);
    showToast(`${m.h5.sellSuccess} +${formatTHB(credit, locale)}`);
  };

  const tabs: { key: Tab; label: string; count?: number }[] = [
    {
      key: "in_bag",
      label: m.h5.inBag,
      count: items.filter((i) => i.status === "in_bag").length,
    },
    {
      key: "shipping",
      label: m.h5.shipping,
      count: items.filter(
        (i) => i.status === "shipping" || i.status === "delivered",
      ).length,
    },
    {
      key: "sold",
      label: m.h5.sold,
      count: items.filter((i) => i.status === "sold").length,
    },
    { key: "all", label: m.h5.all, count: items.length },
  ];

  if (!user) {
    return (
      <div className="bg-surface min-h-dvh">
        <H5Header title={m.h5.backpack} />
        <div className="flex flex-col items-center justify-center px-6 py-24">
          <div className="mb-4 text-5xl">🎒</div>
          <p className="mb-6 text-center text-sm text-neutral-500">
            {m.h5.needLogin}
          </p>
          <Link
            href="/h5/login"
            className="rounded-xl bg-[#FFE100] px-6 py-3 text-sm font-bold"
          >
            {m.nav.login}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface min-h-dvh pb-32">
      <H5Header title={m.h5.backpack} />

      {/* wallet + buyback summary */}
      <div className="border-b border-neutral-100 bg-gradient-to-br from-neutral-900 via-neutral-900 to-emerald-950 px-4 py-4 text-white">
        <div className="mb-3 flex items-end justify-between">
          <div>
            <div className="text-[10px] font-semibold tracking-wide text-white/50 uppercase">
              {m.h5.balance}
            </div>
            <div className="text-2xl font-black text-[#FFE100]">
              {formatTHB(user.balance, locale)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] font-semibold text-white/50">
              {m.h5.buybackValue}
            </div>
            <div className="text-lg font-black text-emerald-400">
              {formatTHB(bagSellTotal, locale)}
            </div>
          </div>
        </div>

        <div className="mb-1.5 flex items-center justify-between text-[11px]">
          <span className="font-semibold text-white/60">
            🎒 {m.h5.capacity}
          </span>
          <span className="font-bold">
            {inBagCount}/{CAPACITY}
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-white/10">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#FFE100] to-emerald-400 transition-all"
            style={{
              width: `${Math.min(100, (inBagCount / CAPACITY) * 100)}%`,
            }}
          />
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-white/45">
          {m.h5.buybackHint}
        </p>

        {allInBag.length > 0 && (
          <button
            type="button"
            onClick={selectAllAndSell}
            className="mt-3 w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-black text-white shadow-lg shadow-emerald-500/25 active:scale-[0.98]"
          >
            {m.h5.sellAll} · {allInBag.length} · +
            {formatTHB(bagSellTotal, locale)}
          </button>
        )}
      </div>

      {/* Focus / Standard mode (joypop style) */}
      <div className="flex items-center justify-between border-b border-neutral-100 bg-white px-4 py-2">
        <div className="text-sm font-bold">Display Mode</div>
        <div className="flex rounded-full bg-neutral-100 p-0.5 text-xs font-bold">
          <button
            onClick={() => setMode("focus")}
            className={cn(
              "rounded-full px-3 py-1 transition",
              mode === "focus" ? "bg-white shadow text-neutral-900" : "text-neutral-500"
            )}
          >
            Focus
          </button>
          <button
            onClick={() => setMode("standard")}
            className={cn(
              "rounded-full px-3 py-1 transition",
              mode === "standard" ? "bg-white shadow text-neutral-900" : "text-neutral-500"
            )}
          >
            Standard
          </button>
        </div>
      </div>

      {/* rate chips */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto border-b border-neutral-100 bg-white px-3 py-2.5">
        {(
          [
            ["common", locale === "th" ? "ธรรมดา" : "Common"],
            ["rare", locale === "th" ? "หายาก" : "Rare"],
            ["epic", "Epic"],
            ["legendary", locale === "th" ? "ตำนาน" : "Legendary"],
            ["secret", "Secret"],
          ] as const
        ).map(([r, label]) => (
          <span
            key={r}
            className={cn(
              "flex-shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold",
              rarityColors[r],
            )}
          >
            {label} {sellReturnPercent(r)}%+
          </span>
        ))}
      </div>

      {/* tabs */}
      <div className="no-scrollbar sticky top-[57px] z-30 flex gap-1 overflow-x-auto border-b border-neutral-100 bg-white px-3 py-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setTab(t.key);
              setSelected(new Set());
            }}
            className={cn(
              "flex-shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition",
              tab === t.key
                ? "bg-neutral-900 text-white"
                : "bg-neutral-100 text-neutral-600",
            )}
          >
            {t.label}
            {typeof t.count === "number" && (
              <span className="ml-1 opacity-70">({t.count})</span>
            )}
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-20">
          <div className="mb-4 text-5xl">🎒</div>
          <p className="mb-6 whitespace-pre-line text-center text-sm text-neutral-500">
            {m.h5.emptyBackpack}
          </p>
          <Link
            href="/h5/explore"
            className="rounded-xl bg-[#FFE100] px-6 py-3 text-sm font-bold"
          >
            {m.h5.explore}
          </Link>
        </div>
      ) : (
        <>
          {allInBag.length > 0 && (
            <div className="flex items-center gap-2 border-b border-neutral-100 bg-white px-4 py-2.5">
              <button
                type="button"
                onClick={selectAll}
                className={cn(
                  "flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold transition active:scale-95",
                  allSelected
                    ? "bg-neutral-900 text-white"
                    : "bg-neutral-100 text-neutral-700",
                )}
              >
                <span
                  className={cn(
                    "flex h-4 w-4 items-center justify-center rounded border text-[10px]",
                    allSelected
                      ? "border-[#FFE100] bg-[#FFE100] text-black"
                      : "border-neutral-300 bg-white text-transparent",
                  )}
                >
                  ✓
                </span>
                {allSelected ? m.h5.deselect : m.h5.selectAll}
                <span className="opacity-60">({allInBag.length})</span>
              </button>

              {selectedInBag.length > 0 && (
                <span className="ml-auto text-xs font-semibold text-emerald-600">
                  {m.h5.selected} {selectedInBag.length} · +
                  {formatTHB(selectedSellTotal, locale)}
                </span>
              )}

              <button
                type="button"
                onClick={selectAllAndSell}
                className="rounded-full bg-emerald-500 px-3 py-1.5 text-[11px] font-black text-white active:scale-95"
              >
                {m.h5.sellAll}
              </button>
            </div>
          )}

          <ul className={cn("grid p-4 gap-3", mode === "focus" ? "grid-cols-1" : "grid-cols-2")}>
            {list.map((item) => {
              const canSelect = item.status === "in_bag";
              const isSelected = selected.has(item.id);
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    disabled={!canSelect && tab === "in_bag"}
                    onClick={() => canSelect && toggle(item.id)}
                    className={cn(
                      "relative w-full overflow-hidden rounded-2xl border bg-white text-left shadow-sm transition",
                      isSelected
                        ? "border-emerald-400 ring-2 ring-emerald-400/40"
                        : "border-neutral-100",
                      canSelect && "active:scale-[0.98]",
                    )}
                  >
                    {canSelect && (
                      <span
                        className={cn(
                          "absolute top-2 right-2 z-10 flex h-5 w-5 items-center justify-center rounded-full border-2 text-[10px] font-bold",
                          isSelected
                            ? "border-emerald-500 bg-emerald-500 text-white"
                            : "border-white bg-black/20 text-transparent",
                        )}
                      >
                        ✓
                      </span>
                    )}
                    <div className="relative aspect-square bg-neutral-100">
                      <Image
                        src={item.image || item.cover}
                        alt={pick(item.name)}
                        fill
                        className="object-cover"
                        sizes="50vw"
                        unoptimized
                      />
                      {item.status !== "in_bag" && (
                        <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-[9px] font-bold text-white">
                          {item.status === "shipping"
                            ? m.h5.shipping
                            : item.status === "delivered"
                              ? m.h5.delivered
                              : m.h5.sold}
                        </span>
                      )}
                      {item.status === "in_bag" && (
                        <span className="absolute bottom-2 left-2 rounded-full bg-emerald-500/95 px-2 py-0.5 text-[9px] font-black text-white shadow">
                          {formatTHB(item.sellPrice, locale)}
                        </span>
                      )}
                    </div>
                    <div className="p-2.5">
                      <div className="line-clamp-1 text-xs font-bold">
                        {pick(item.name)}
                      </div>
                      <span
                        className={cn(
                          "mt-1 inline-block rounded-full px-1.5 py-0.5 text-[9px] font-bold",
                          rarityColors[item.rarity],
                        )}
                      >
                        {rarityLabels[locale][item.rarity]}
                      </span>
                      <div className="mt-1.5 text-[10px] text-neutral-400">
                        {m.h5.sellToSite}{" "}
                        <span className="font-bold text-emerald-600">
                          +{formatTHB(item.sellPrice, locale)}
                        </span>
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {/* action bar */}
      {selectedInBag.length > 0 && (
        <div className="pb-safe fixed bottom-14 left-0 right-0 z-40 mx-auto max-w-lg border-t border-neutral-100 bg-white/95 px-4 py-3 shadow-[0_-8px_30px_rgba(0,0,0,0.06)] backdrop-blur">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-500">
              {m.h5.selected} {selectedInBag.length}
            </span>
            <span className="text-sm font-black text-emerald-600">
              +{formatTHB(selectedSellTotal, locale)}
            </span>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setSellOpen(true)}
              className="flex-[1.4] rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 py-3.5 text-sm font-black text-white shadow-lg shadow-emerald-500/25 active:scale-95"
            >
              💰 {m.h5.sellToSite}
            </button>
            <button
              type="button"
              onClick={handleShip}
              className="flex-1 rounded-2xl border-2 border-neutral-900 py-3.5 text-sm font-bold active:scale-95"
            >
              {m.h5.ship}
            </button>
          </div>
        </div>
      )}

      <SellModal
        open={sellOpen}
        items={selectedInBag}
        total={selectedSellTotal}
        locale={locale}
        pick={pick}
        balance={user.balance}
        labels={{
          title: m.h5.sell,
          subtitle: m.h5.buybackHint,
          youReceive: m.h5.youReceive,
          balanceAfter: m.h5.balanceAfter,
          confirm: m.h5.confirmSell,
          cancel: m.h5.deselect,
          sellToSite: m.h5.sellToSite,
        }}
        onConfirm={confirmSell}
        onClose={() => setSellOpen(false)}
      />

      <BalanceToast
        amount={creditFlash}
        locale={locale}
        label={m.h5.sellSuccess}
      />

      {toast && !creditFlash && (
        <div className="fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/80 px-5 py-2.5 text-sm font-semibold text-white">
          {toast}
        </div>
      )}
    </div>
  );
}
