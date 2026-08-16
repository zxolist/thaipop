"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { H5Header } from "@/components/h5/H5Header";
import { useLocale } from "@/contexts/LocaleContext";
import { useAuth } from "@/contexts/AuthContext";
import { useBackpack } from "@/contexts/BackpackContext";
import { products, rarityColors, rarityLabels } from "@/lib/mock-data";
import { sellPriceForRarity } from "@/lib/pricing";
import { cn, formatTHB } from "@/lib/utils";
import { UnboxParticles } from "@/components/h5/UnboxParticles";
import { unboxSound } from "@/lib/unboxSound";
import type { Product, ProductItem } from "@/lib/types";

const FREE_KEY = "thaipop_lucky_free";

export default function LuckyRoomPage() {
  const { m, pick, locale } = useLocale();
  const { user, updateBalance } = useAuth();
  const { addFromDraws } = useBackpack();
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<{
    product: Product;
    item: ProductItem;
    type: "free" | "paid";
  } | null>(null);
  const [particles, setParticles] = useState(false);
  const [freeUsed, setFreeUsed] = useState(false);

  useEffect(() => {
    try {
      const day = new Date().toISOString().slice(0, 10);
      if (localStorage.getItem(FREE_KEY) === day) setFreeUsed(true);
    } catch {
      /* ignore */
    }
  }, []);

  const doLuckyDraw = (type: "free" | "paid") => {
    if (!user || spinning) return;
    if (type === "free" && freeUsed) return;

    const cost = type === "free" ? 0 : 49;
    if (user.balance < cost) {
      alert(locale === "th" ? "ยอดเงินไม่พอ" : "Not enough balance");
      return;
    }

    setSpinning(true);
    setResult(null);
    setParticles(false);
    unboxSound.shake();

    window.setTimeout(() => {
      if (cost > 0) updateBalance(-cost);

      if (type === "free") {
        const day = new Date().toISOString().slice(0, 10);
        try {
          localStorage.setItem(FREE_KEY, day);
        } catch {
          /* ignore */
        }
        setFreeUsed(true);
      }

      // Paid draws weight toward better rarities slightly (still not EV+)
      const prod = products[Math.floor(Math.random() * products.length)];
      const pool =
        type === "paid"
          ? prod.items.filter((i) =>
              ["rare", "epic", "legendary", "secret"].includes(i.rarity),
            )
          : prod.items.filter((i) =>
              ["common", "rare", "epic"].includes(i.rarity),
            );
      const item =
        pool.length > 0
          ? pool[Math.floor(Math.random() * pool.length)]
          : prod.items[0];

      addFromDraws(prod, [item]);

      if (item.rarity === "secret" || item.rarity === "legendary") {
        unboxSound.revealLegendary();
      } else if (item.rarity === "epic" || item.rarity === "rare") {
        unboxSound.revealRare();
      } else {
        unboxSound.revealCommon();
      }

      setResult({ product: prod, item, type });
      setSpinning(false);
      setParticles(true);
      window.setTimeout(() => setParticles(false), 2200);
    }, 1100);
  };

  return (
    <div className="bg-surface relative min-h-dvh overflow-hidden pb-28">
      <H5Header title={m.h5.luckyRoom} />

      <div className="px-4 pt-4">
        <div className="mb-4 rounded-3xl bg-gradient-to-br from-rose-600 via-amber-500 to-yellow-400 p-[1px] shadow-lg">
          <div className="rounded-[22px] bg-gradient-to-br from-neutral-900 to-black p-5 text-white">
            <div className="text-xs tracking-[2px] text-white/60">LUCKY ROOM</div>
            <h1 className="mt-1 text-3xl font-black">{m.h5.luckyRoom}</h1>
            <p className="mt-2 text-sm text-white/70">{m.h5.luckyHint}</p>

            <div className="mt-4 flex gap-3">
              <button
                type="button"
                onClick={() => doLuckyDraw("free")}
                disabled={spinning || !user || freeUsed}
                className={cn(
                  "flex-1 rounded-2xl py-3 text-sm font-black active:scale-[0.985]",
                  freeUsed
                    ? "bg-white/15 text-white/40"
                    : "bg-[#FFE100] text-black",
                )}
              >
                {freeUsed
                  ? locale === "th"
                    ? "ใช้ฟรีแล้ว"
                    : "USED TODAY"
                  : m.h5.freeSpin}
              </button>
              <button
                type="button"
                onClick={() => doLuckyDraw("paid")}
                disabled={spinning || !user}
                className="flex-1 rounded-2xl border border-white/30 bg-white/10 py-3 text-sm font-black active:scale-[0.985]"
              >
                {m.h5.paidDraw}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {result && (
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8 }}
              className="relative mb-6 overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow"
            >
              <div className="relative mx-auto mt-4 h-40 w-40 overflow-hidden rounded-2xl ring-2 ring-black/5">
                <Image
                  src={result.item.image}
                  alt={pick(result.item.name)}
                  fill
                  className="object-cover"
                  unoptimized
                />
                {(result.item.rarity === "legendary" ||
                  result.item.rarity === "secret" ||
                  result.item.rarity === "epic") && (
                  <div className="jp-holo absolute inset-0" />
                )}
              </div>
              <div className="p-4 text-center">
                <div className="text-xs font-bold tracking-widest text-neutral-500">
                  {m.h5.youWon}
                </div>
                <div className="mt-1 text-2xl font-black">
                  {pick(result.item.name)}
                </div>
                <div
                  className={cn(
                    "mt-1 inline-block rounded-full px-3 py-0.5 text-xs font-bold",
                    rarityColors[result.item.rarity],
                  )}
                >
                  {rarityLabels[locale][result.item.rarity]}
                </div>

                <div className="mt-3 text-sm text-neutral-600">
                  {pick(result.product.name)}
                </div>
                <div className="mt-1 text-lg font-black text-emerald-600">
                  +
                  {formatTHB(
                    sellPriceForRarity(
                      result.item.rarity,
                      result.product.price,
                    ),
                    locale,
                  )}
                </div>
              </div>
              <div className="border-t p-4 text-center text-xs text-neutral-500">
                {locale === "th"
                  ? "เพิ่มในกระเป๋าแล้ว — ไปขายหรือขอจัดส่งได้"
                  : "Added to your Backpack. Sell or ship it!"}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {spinning && (
          <div className="flex items-center justify-center py-10">
            <div className="text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#FFE100] border-t-transparent" />
              <p className="mt-3 text-sm font-bold">
                {locale === "th" ? "กำลังสุ่ม..." : "Drawing..."}
              </p>
            </div>
          </div>
        )}

        <div className="rounded-2xl bg-white p-4 text-sm shadow-sm">
          <div className="font-bold">{m.h5.luckyHow}</div>
          <ul className="mt-2 space-y-1 text-neutral-600">
            <li>
              •{" "}
              {locale === "th"
                ? "หมุนฟรีวันละ 1 ครั้ง"
                : "Free spin once per day"}
            </li>
            <li>
              •{" "}
              {locale === "th"
                ? "สุ่มแบบจ่ายโอกาสดีกว่าเล็กน้อย"
                : "Paid draws tilt toward better items"}
            </li>
            <li>
              •{" "}
              {locale === "th"
                ? "ของรางวัลเข้ากระเป๋าทันที"
                : "Wins go straight to your backpack"}
            </li>
            <li>
              •{" "}
              {locale === "th"
                ? "ยังคงสมดุล — ไม่ได้กำไรทุกครั้ง"
                : "Economy stays balanced — not always profitable"}
            </li>
          </ul>
        </div>
      </div>

      {particles && result && (
        <div className="pointer-events-none fixed inset-0 z-40">
          <UnboxParticles
            active
            intensity={
              result.item.rarity === "secret"
                ? 2.4
                : result.item.rarity === "legendary"
                  ? 1.9
                  : 1.2
            }
          />
        </div>
      )}
    </div>
  );
}
