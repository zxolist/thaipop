"use client";

import { use, useCallback, useEffect, useMemo, useState, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { BlindBoxOpen } from "@/components/h5/BlindBoxOpen";
import { CardPackOpen } from "@/components/h5/CardPackOpen";
import { PrizeArt } from "@/components/h5/PrizeArt";
import { useLocale } from "@/contexts/LocaleContext";
import { useAuth } from "@/contexts/AuthContext";
import { useBackpack } from "@/contexts/BackpackContext";
import { CARDS_PER_PACK, OPEN_QTY_OPTIONS, assets } from "@/lib/assets";
import { BAHT_PER_EXP } from "@/lib/levels";
import {
  drawHappyPack,
  drawItem,
  getProductById,
  rarityColors,
  rarityLabels,
} from "@/lib/mock-data";
import { sellPriceForRarity } from "@/lib/pricing";
import type { OpenStyle, ProductItem } from "@/lib/types";
import { cn, formatTHB } from "@/lib/utils";

/** Animation is locked by product type — no user picker */
function lockedAnim(style?: OpenStyle): "pack" | "box" {
  return style === "pack" ? "pack" : "box";
}

function OpenInner({ id }: { id: string }) {
  const product = getProductById(id);
  const searchParams = useSearchParams();
  const rawQty = Number(searchParams.get("qty") || 1);
  const qty = OPEN_QTY_OPTIONS.includes(
    rawQty as (typeof OPEN_QTY_OPTIONS)[number],
  )
    ? rawQty
    : Math.min(10, Math.max(1, rawQty));

  const { m, pick, locale } = useLocale();
  const { user, updateBalance, addSpendExp, levelProgress } = useAuth();
  const { addFromDraws } = useBackpack();
  const router = useRouter();
  const [expToast, setExpToast] = useState("");

  const animMode = lockedAnim(product?.openStyle);

  const [phase, setPhase] = useState<"idle" | "opening" | "result">("idle");
  const [results, setResults] = useState<ProductItem[]>([]);
  /** Pack products: each entry is one pack of 3 cards */
  const [packs, setPacks] = useState<ProductItem[][]>([]);
  const [error, setError] = useState("");
  const [localQty, setLocalQty] = useState(qty);

  useEffect(() => {
    setLocalQty(qty);
  }, [qty]);

  useEffect(() => {
    if (!user) router.replace("/h5/login");
  }, [user, router]);

  const total = useMemo(
    () => (product ? product.price * localQty : 0),
    [product, localQty],
  );

  const goResult = useCallback(() => setPhase("result"), []);

  if (!product) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-black text-white">
        <Link href="/h5">{m.h5.backHome}</Link>
      </div>
    );
  }

  const boxSrc =
    product.packImage ||
    (animMode === "pack" ? assets.packBack : assets.blindBox);

  const runDraw = () => {
    if (!user) {
      router.push("/h5/login");
      return null;
    }
    if (user.balance < total) {
      setError(
        locale === "th"
          ? "ยอดเงินไม่พอ — ขายของในกระเป๋าคืนเว็บ หรือเช็คอินรับ ฿50"
          : "Not enough balance — sell items or daily check-in for ฿50",
      );
      return null;
    }
    setError("");
    updateBalance(-total);

    const { expGained, leveled } = addSpendExp(total);
    if (expGained > 0) {
      setExpToast(
        leveled ? m.h5.levelUp : `+${expGained} EXP (฿${BAHT_PER_EXP}/EXP)`,
      );
      setTimeout(() => setExpToast(""), 2200);
    }

    // Card packs: qty = number of packs, each pack = 3 cards
    // Box: qty = number of single draws
    if (animMode === "pack") {
      const nextPacks: ProductItem[][] = [];
      const flat: ProductItem[] = [];
      for (let p = 0; p < localQty; p++) {
        // Happier packs: boosted legendary rates + first pack feels good
        const cards = drawHappyPack(product, CARDS_PER_PACK, {
          packIndex: p,
          forceHappy: p === 0,
        });
        nextPacks.push(cards);
        flat.push(...cards);
      }
      addFromDraws(product, flat);
      setPacks(nextPacks);
      setResults(flat);
      return flat;
    }

    const drawn: ProductItem[] = [];
    for (let i = 0; i < localQty; i++) drawn.push(drawItem(product));
    addFromDraws(product, drawn);
    setPacks([]);
    setResults(drawn);
    return drawn;
  };

  const startOpen = async () => {
    try {
      await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: product.id,
          quantity: localQty,
          userId: user?.id,
        }),
      });
    } catch {
      /* offline */
    }

    const drawn = runDraw();
    if (!drawn) return;
    setPhase("opening");
  };

  const totalSellValue = results.reduce(
    (s, r) => s + sellPriceForRarity(r.rarity, product.price),
    0,
  );

  return (
    <div className="relative flex min-h-dvh flex-col overflow-hidden bg-[#0a0a0f] text-white">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-0 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#FFE100]/10 blur-3xl" />
        <div className="absolute bottom-20 left-0 h-56 w-56 rounded-full bg-pink-500/10 blur-3xl" />
      </div>

      <div className="relative z-10 flex items-center justify-between px-4 py-4">
        <Link
          href={`/h5/product/${product.id}`}
          className="rounded-full bg-white/10 px-3 py-1.5 text-sm text-white/80"
        >
          ← Back
        </Link>
        <span className="max-w-[45%] truncate text-center text-sm font-bold">
          {pick(product.name)}
        </span>
        <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-bold text-[#FFE100]">
          ×{localQty}
        </span>
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pb-10">
        {phase === "idle" && (
          <div className="animate-pop-in w-full max-w-sm">
            <div className="relative mx-auto mb-5 h-52 w-full overflow-hidden rounded-3xl shadow-2xl ring-2 ring-white/10">
              <Image
                src={product.cover}
                alt={pick(product.name)}
                fill
                className="object-cover"
                unoptimized
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-0.5 text-[10px] font-bold text-[#FFE100] backdrop-blur">
                  {animMode === "pack" ? m.h5.openPack : m.h5.openBox}
                  <span className="text-white/40">· AUTO</span>
                </div>
                <div className="mt-1 text-lg font-black">{pick(product.name)}</div>
              </div>
            </div>

            {/* locked style chip — not selectable */}
            <div className="mb-3 flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5">
              <span className="text-xs font-bold text-white/50">
                {m.h5.animMode}
              </span>
              <span className="ml-auto rounded-full bg-[#FFE100] px-3 py-1 text-[11px] font-black text-black">
                {animMode === "pack" ? m.h5.animPack : m.h5.animBox}
              </span>
              <span className="text-[10px] text-white/35">🔒</span>
            </div>

            <div className="mb-3">
              <div className="mb-2 flex items-center justify-between text-xs font-bold text-white/50">
                <span>
                  {animMode === "pack" ? m.h5.packQty : m.h5.qty}
                </span>
                {animMode === "pack" && (
                  <span className="font-semibold text-[#FFE100]/80">
                    {m.h5.cardsPerPack}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-4 gap-2">
                {OPEN_QTY_OPTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setLocalQty(q)}
                    className={cn(
                      "rounded-xl py-2.5 text-sm font-black transition active:scale-95",
                      localQty === q
                        ? "bg-[#FFE100] text-black shadow-lg shadow-yellow-500/30"
                        : "bg-white/10 text-white/80 ring-1 ring-white/10",
                    )}
                  >
                    {q}x
                  </button>
                ))}
              </div>
              {animMode === "pack" && (
                <p className="mt-2 text-center text-[11px] text-white/40">
                  {localQty} {m.h5.packOf} → {localQty * CARDS_PER_PACK}{" "}
                  cards
                </p>
              )}
            </div>

            <div className="mb-4 rounded-2xl border border-white/10 bg-white/5 p-4">
              <div className="flex justify-between text-sm">
                <span className="text-white/60">{m.h5.total}</span>
                <span className="font-black text-[#FFE100]">
                  {formatTHB(total, locale)}
                </span>
              </div>
              <div className="mt-2 flex justify-between text-sm">
                <span className="text-white/60">{m.h5.balance}</span>
                <span className="font-bold">
                  {user ? formatTHB(user.balance, locale) : "—"}
                </span>
              </div>
              {user && levelProgress && (
                <div className="mt-3">
                  <div className="mb-1 flex justify-between text-[10px] font-bold text-white/50">
                    <span>
                      {m.h5.level} {user.level}
                    </span>
                    <span>
                      {levelProgress.exp}/{levelProgress.expNeeded} EXP · +
                      {Math.floor(total / BAHT_PER_EXP)} EXP
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#FFE100] to-emerald-400 transition-all"
                      style={{ width: `${levelProgress.percent}%` }}
                    />
                  </div>
                </div>
              )}
            </div>

            {error && (
              <p className="mb-3 text-center text-xs text-rose-400">{error}</p>
            )}

            <button
              type="button"
              onClick={startOpen}
              className="w-full rounded-2xl bg-[#FFE100] py-4 text-base font-black text-black shadow-[0_0_40px_rgba(255,225,0,0.35)] active:scale-95"
            >
              {animMode === "pack" ? m.h5.openPack : m.h5.openBox} ·{" "}
              {formatTHB(total, locale)}
            </button>
          </div>
        )}

        {phase === "opening" && animMode === "box" && (
          <BlindBoxOpen
            boxImage={boxSrc}
            winners={results}
            productPrice={product.price}
            locale={locale}
            pick={pick}
            skipLabel={m.h5.skipAnim}
            openLabel={m.h5.boxOf}
            onComplete={goResult}
          />
        )}

        {phase === "opening" && animMode === "pack" && (
          <CardPackOpen
            packImage={product.packImage || assets.packBack}
            coverImage={product.cover}
            packs={
              packs.length
                ? packs
                : // fallback split results into groups of 3
                  Array.from(
                    { length: Math.ceil(results.length / CARDS_PER_PACK) || 1 },
                    (_, i) =>
                      results.slice(
                        i * CARDS_PER_PACK,
                        i * CARDS_PER_PACK + CARDS_PER_PACK,
                      ),
                  )
            }
            productPrice={product.price}
            locale={locale}
            pick={pick}
            skipLabel={m.h5.skipAnim}
            packOfLabel={m.h5.packOf}
            finishLabel={m.h5.finishCards}
            goodPullLabel={m.h5.goodPull}
            totalValueLabel={m.h5.total}
            onComplete={goResult}
            onSkipAll={goResult}
          />
        )}

        {phase === "result" && (
          <div className="animate-pop-in w-full max-w-sm">
            <h2 className="mb-1 text-center text-2xl font-black text-[#FFE100]">
              {m.h5.youGot}
            </h2>
            <p className="mb-5 text-center text-xs text-white/50">
              {m.h5.sellValue} ~{formatTHB(totalSellValue, locale)}
            </p>

            <ul className="max-h-[50vh] space-y-2.5 overflow-y-auto pr-1">
              {results.map((item, idx) => {
                const sell = sellPriceForRarity(item.rarity, product.price);
                return (
                  <li
                    key={`${item.id}-${idx}`}
                    className={cn(
                      "flex items-center gap-3 rounded-2xl border border-white/10 bg-white/10 p-3",
                      item.rarity === "secret" && "border-pink-400/50",
                      item.rarity === "legendary" && "border-amber-400/50",
                    )}
                  >
                    <PrizeArt
                      src={item.image}
                      alt={pick(item.name)}
                      rarity={item.rarity}
                      size="md"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-bold">{pick(item.name)}</div>
                      <span
                        className={cn(
                          "mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold",
                          rarityColors[item.rarity],
                        )}
                      >
                        {rarityLabels[locale][item.rarity]}
                      </span>
                    </div>
                    <div className="text-sm font-black text-emerald-400">
                      +{formatTHB(sell, locale)}
                    </div>
                  </li>
                );
              })}
            </ul>

            <div className="mt-6 flex flex-col gap-2.5">
              <Link
                href="/h5/backpack"
                className="flex w-full items-center justify-center rounded-2xl bg-[#FFE100] py-3.5 text-sm font-black text-black"
              >
                {m.h5.goBackpack}
              </Link>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setPhase("idle");
                    setResults([]);
                    setPacks([]);
                  }}
                  className="flex-1 rounded-2xl border border-white/20 bg-white/5 py-3 text-sm font-bold"
                >
                  {m.h5.tryAgain}
                </button>
                <Link
                  href="/h5"
                  className="flex flex-1 items-center justify-center rounded-2xl border border-white/20 bg-white/5 py-3 text-sm font-bold"
                >
                  {m.h5.backHome}
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>

      {expToast && (
        <div className="fixed top-20 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-[#FFE100] px-4 py-2 text-xs font-black text-black shadow-lg">
          {expToast}
        </div>
      )}
    </div>
  );
}

export default function OpenPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-black text-white">
          ...
        </div>
      }
    >
      <OpenInner id={id} />
    </Suspense>
  );
}
