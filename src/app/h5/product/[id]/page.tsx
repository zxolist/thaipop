"use client";

import { use, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft } from "lucide-react";
import { PrizeArt } from "@/components/h5/PrizeArt";
import { useLocale } from "@/contexts/LocaleContext";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { CARDS_PER_PACK, OPEN_QTY_OPTIONS } from "@/lib/assets";
import {
  getProductById,
  rarityColors,
  rarityLabels,
} from "@/lib/mock-data";
import { sellPriceForRarity } from "@/lib/pricing";
import { formatNumber, formatTHB, cn } from "@/lib/utils";

export default function ProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const product = getProductById(id);
  const { m, pick, locale } = useLocale();
  const { addItem } = useCart();
  const { user } = useAuth();
  const router = useRouter();
  const [qty, setQty] = useState<(typeof OPEN_QTY_OPTIONS)[number]>(1);
  const [toast, setToast] = useState("");
  const lockedAnim = product?.openStyle === "pack" ? "pack" : "box";

  if (!product) {
    return (
      <div className="bg-surface flex min-h-dvh flex-col items-center justify-center gap-4 p-6">
        <p className="text-neutral-500">Not found</p>
        <Link href="/h5" className="font-bold text-amber-600">
          {m.h5.backHome}
        </Link>
      </div>
    );
  }

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 1800);
  };

  const handleAdd = () => {
    addItem(product.id, qty);
    showToast(m.h5.addCart);
  };

  const handleBuy = () => {
    if (!user) {
      router.push("/h5/login");
      return;
    }
    router.push(`/h5/open/${product.id}?qty=${qty}`);
  };

  return (
    <div className="bg-surface min-h-dvh pb-28">
      <div className="sticky top-0 z-40 flex items-center gap-2 bg-white/95 px-3 py-3 backdrop-blur">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <h1 className="line-clamp-1 flex-1 text-sm font-bold">
          {pick(product.name)}
        </h1>
      </div>

      <div className="relative mx-4 mt-2 aspect-square overflow-hidden rounded-3xl bg-neutral-100 shadow-lg">
        <Image
          src={product.cover}
          alt={pick(product.name)}
          fill
          className="object-cover"
          sizes="(max-width: 512px) 100vw, 512px"
          unoptimized
          priority
        />
      </div>

      <div className="mt-4 space-y-4 px-4">
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <div className="mb-2 flex flex-wrap gap-1.5">
            {product.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-bold uppercase"
              >
                {tag}
              </span>
            ))}
          </div>
          <h2 className="text-lg font-black">{pick(product.name)}</h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            {pick(product.description)}
          </p>
          <div className="mt-4 flex items-end justify-between">
            <span className="text-2xl font-black text-rose-500">
              {formatTHB(product.price, locale)}
            </span>
            <div className="text-right text-xs text-neutral-400">
              <div>
                {m.h5.sold} {formatNumber(product.sold, locale)}
              </div>
              <div>
                {m.h5.stock} {formatNumber(product.stock, locale)}
              </div>
            </div>
          </div>
        </div>

        {/* qty presets */}
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <div className="mb-1 flex items-center justify-between">
            <div className="text-sm font-black">
              {lockedAnim === "pack" ? m.h5.packQty : m.h5.qty}
            </div>
            {lockedAnim === "pack" && (
              <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                {m.h5.cardsPerPack}
              </span>
            )}
          </div>
          <div className="mb-3 grid grid-cols-4 gap-2">
            {OPEN_QTY_OPTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setQty(q)}
                className={cn(
                  "rounded-xl py-3 text-sm font-black transition active:scale-95",
                  qty === q
                    ? "bg-[#FFE100] text-black shadow-md shadow-yellow-400/30"
                    : "bg-neutral-100 text-neutral-700",
                )}
              >
                {q}x
              </button>
            ))}
          </div>
          {lockedAnim === "pack" && (
            <p className="mb-2 text-center text-[11px] text-neutral-400">
              {qty} pack → {qty * CARDS_PER_PACK} cards
            </p>
          )}
          <div className="text-right text-sm font-bold text-rose-500">
            {formatTHB(product.price * qty, locale)}
          </div>
        </div>

        {/* Animation locked by product type */}
        <div className="flex items-center justify-between rounded-2xl border border-neutral-100 bg-white px-4 py-3 shadow-sm">
          <div>
            <div className="text-sm font-black">{m.h5.animMode}</div>
            <p className="text-[11px] text-neutral-400">
              {lockedAnim === "pack"
                ? locale === "th"
                  ? "สินค้าการ์ด — เปิดแพ็คอัตโนมัติ"
                  : "Card product — pack open locked"
                : locale === "th"
                  ? "กล่องสุ่ม — เปิดกล่องอัตโนมัติ"
                  : "Blind box — box open locked"}
            </p>
          </div>
          <span className="rounded-full bg-neutral-900 px-3 py-1.5 text-[11px] font-black text-[#FFE100]">
            {lockedAnim === "pack" ? m.h5.animPack : m.h5.animBox} 🔒
          </span>
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <h3 className="mb-3 text-sm font-black">
            {m.h5.items} · {m.h5.odds}
          </h3>
          <ul className="space-y-2">
            {product.items.map((item) => (
              <li
                key={item.id}
                className="flex items-center gap-3 rounded-xl bg-neutral-50 px-3 py-2"
              >
                <PrizeArt
                  src={item.image}
                  alt={pick(item.name)}
                  rarity={item.rarity}
                  size="sm"
                />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold">
                    {pick(item.name)}
                  </div>
                  <span
                    className={cn(
                      "mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold",
                      rarityColors[item.rarity],
                    )}
                  >
                    {rarityLabels[locale][item.rarity]}
                  </span>
                </div>
                <div className="text-right">
                  <div className="text-xs font-bold text-neutral-500">
                    {item.probability}%
                  </div>
                  <div className="text-[10px] font-bold text-emerald-600">
                    +
                    {formatTHB(
                      sellPriceForRarity(item.rarity, product.price),
                      locale,
                    )}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="pb-safe fixed right-0 bottom-14 left-0 z-40 mx-auto max-w-lg border-t border-neutral-100 bg-white/95 px-4 py-3 backdrop-blur">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleAdd}
            className="flex-1 rounded-xl border-2 border-neutral-900 py-3 text-sm font-bold active:scale-95"
          >
            {m.h5.addCart}
          </button>
          <button
            type="button"
            onClick={handleBuy}
            className="flex-[1.4] rounded-xl bg-[#FFE100] py-3 text-sm font-black text-black shadow-md shadow-yellow-400/30 active:scale-95"
          >
            {m.h5.openNow} · {formatTHB(product.price * qty, locale)}
          </button>
        </div>
      </div>

      {toast && (
        <div className="fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/80 px-5 py-2.5 text-sm font-semibold text-white">
          {toast}
        </div>
      )}
    </div>
  );
}
