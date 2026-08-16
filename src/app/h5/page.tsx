"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { H5Header } from "@/components/h5/H5Header";
import { ProductCard } from "@/components/h5/ProductCard";
import { useLocale } from "@/contexts/LocaleContext";
import { useAuth } from "@/contexts/AuthContext";
import { assets } from "@/lib/assets";
import {
  categories,
  getFeaturedProducts,
  getHotProducts,
  getNewProducts,
  livePulls,
  products,
  rarityColors,
} from "@/lib/mock-data";
import { cn, formatTHB } from "@/lib/utils";

const catIcons: Record<string, string> = {
  figures: assets.products.meow,
  plush: assets.products.plush,
  cards: assets.products.monster,
  anime: assets.products.ninja,
  adventure: assets.products.pirate,
  lifestyle: assets.products.snack,
};

const CHECKIN_KEY = "thaipop_checkin_day";

export default function H5HomePage() {
  const { m, pick, locale } = useLocale();
  const { user, updateBalance } = useAuth();
  const hot = getHotProducts();
  const newest = getNewProducts();
  const featured = getFeaturedProducts();
  const cards = products.filter((p) => p.category === "cards");
  const animeAdv = products.filter(
    (p) => p.category === "anime" || p.category === "adventure",
  );

  const [checked, setChecked] = useState(false);
  const [checkMsg, setCheckMsg] = useState("");

  useEffect(() => {
    try {
      const day = new Date().toISOString().slice(0, 10);
      if (localStorage.getItem(CHECKIN_KEY) === day) setChecked(true);
    } catch {
      /* ignore */
    }
  }, []);

  const claimCheckin = () => {
    if (!user) return;
    if (checked) return;
    const day = new Date().toISOString().slice(0, 10);
    try {
      localStorage.setItem(CHECKIN_KEY, day);
    } catch {
      /* ignore */
    }
    updateBalance(50);
    setChecked(true);
    setCheckMsg(m.h5.checkinDone);
    setTimeout(() => setCheckMsg(""), 2000);
  };

  return (
    <div className="bg-surface min-h-dvh">
      <H5Header />

      {/* Hero banner - joypop style */}
      <section className="px-4 pt-3">
        <Link
          href="/h5/explore"
          className="relative block aspect-[16/9] overflow-hidden rounded-3xl shadow-xl ring-1 ring-black/5"
        >
          <Image
            src={assets.bannerHome}
            alt="ThaiPop"
            fill
            className="object-cover"
            sizes="(max-width: 512px) 100vw, 512px"
            unoptimized
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent" />
          <div className="absolute inset-0 flex flex-col justify-end p-5">
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#FFE100] px-2.5 py-0.5 text-[10px] font-black text-black">LIVE</span>
              <p className="text-[10px] font-bold tracking-[1px] text-[#FFE100]">THAIPOP</p>
            </div>
            <h2 className="mt-1 text-2xl font-black leading-tight text-white drop-shadow">
              {m.tagline}
            </h2>
            <span className="mt-2 inline-flex w-fit rounded-full bg-white px-4 py-1 text-xs font-black text-black active:scale-95">
              {m.h5.explore} →
            </span>
          </div>
        </Link>
      </section>

      {/* Lucky Room / Free Box Reward banner (joypop style) */}
      <section className="px-4 pt-3">
        <Link href="/h5/lucky" className="block rounded-3xl bg-gradient-to-r from-rose-600 via-amber-500 to-yellow-400 p-[1px]">
          <div className="flex items-center justify-between rounded-[22px] bg-white/95 px-4 py-3.5">
            <div>
              <div className="text-xs font-black tracking-[1px] text-rose-600">FREE REWARD</div>
              <div className="text-lg font-black text-neutral-900">Lucky Room • Daily Spin</div>
            </div>
            <span className="rounded-2xl bg-black px-4 py-2 text-xs font-black text-white">OPEN →</span>
          </div>
        </Link>
      </section>

      {/* Daily check-in */}
      {user && (
        <section className="px-4 pt-3">
          <div className="flex items-center justify-between rounded-2xl border border-amber-100 bg-gradient-to-r from-amber-50 to-yellow-50 px-4 py-3 shadow-sm">
            <div>
              <div className="text-sm font-black text-neutral-900">
                {m.h5.dailyCheckin}
              </div>
              <div className="text-[11px] text-neutral-500">
                {m.h5.checkinHint}
              </div>
            </div>
            <button
              type="button"
              disabled={checked}
              onClick={claimCheckin}
              className={cn(
                "rounded-full px-4 py-2 text-xs font-black transition active:scale-95",
                checked
                  ? "bg-neutral-200 text-neutral-500"
                  : "bg-[#FFE100] text-black shadow-md shadow-yellow-400/30",
              )}
            >
              {checked ? m.h5.checkinDone : m.h5.checkinClaim}
            </button>
          </div>
        </section>
      )}

      {/* Live pulls ticker — marquee (joypop-style social proof) */}
      <section className="mt-3">
        <div className="mb-2 flex items-center justify-between px-4">
          <h2 className="text-sm font-black">{m.h5.liveFeed}</h2>
          <span className="flex items-center gap-1 text-[10px] font-bold text-rose-500">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500" />
            LIVE
          </span>
        </div>
        <div className="relative overflow-hidden">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-surface to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-surface to-transparent" />
          <div className="animate-marquee flex w-max gap-2 py-0.5">
            {[...livePulls, ...livePulls].map((pull, i) => (
              <div
                key={i}
                className="flex min-w-[168px] flex-shrink-0 items-center gap-2 rounded-2xl border border-neutral-100 bg-white px-3 py-2 shadow-sm"
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[11px] font-bold text-neutral-800">
                    {pull.user}
                  </div>
                  <div className="truncate text-[10px] text-neutral-500">
                    {pull.item}
                  </div>
                </div>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[9px] font-bold capitalize",
                    rarityColors[pull.rarity],
                  )}
                >
                  {pull.rarity}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="no-scrollbar mt-4 flex gap-3 overflow-x-auto px-4">
        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/h5/explore?cat=${cat.slug}`}
            className="flex w-16 flex-shrink-0 flex-col items-center gap-1.5"
          >
            <span
              className="relative h-14 w-14 overflow-hidden rounded-2xl shadow-sm ring-2 ring-white"
              style={{ boxShadow: `0 0 0 2px ${cat.color}55` }}
            >
              <Image
                src={catIcons[cat.icon] || assets.products.meow}
                alt={pick(cat.name)}
                fill
                className="object-cover"
                sizes="56px"
                unoptimized
              />
            </span>
            <span className="text-[10px] font-semibold text-neutral-700">
              {pick(cat.name)}
            </span>
          </Link>
        ))}
      </section>

      {/* Featured horizontal */}
      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between px-4">
          <h2 className="text-base font-black">{m.h5.featured}</h2>
          <Link
            href="/h5/explore"
            className="text-xs font-semibold text-neutral-500"
          >
            {m.h5.seeAll}
          </Link>
        </div>
        <div className="no-scrollbar flex gap-3 overflow-x-auto px-4 pb-1">
          {featured.map((p) => (
            <Link
              key={p.id}
              href={`/h5/product/${p.id}`}
              className="w-40 flex-shrink-0 overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-sm active:scale-[0.98]"
            >
              <div className="relative aspect-[4/5] w-full">
                <Image
                  src={p.cover}
                  alt={pick(p.name)}
                  fill
                  className="object-cover"
                  sizes="160px"
                  unoptimized
                />
                <div className="absolute top-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-[9px] font-bold text-white">
                  {p.openStyle === "pack" ? m.h5.openPack : m.h5.openBox}
                </div>
              </div>
              <div className="p-2.5">
                <div className="line-clamp-2 text-xs font-bold leading-snug">
                  {pick(p.name)}
                </div>
                <div className="mt-1 text-sm font-black text-rose-500">
                  {formatTHB(p.price, locale)}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Card packs section */}
      <section className="mt-8 px-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-black">{m.h5.seriesCards}</h2>
          <Link
            href="/h5/explore?cat=cards"
            className="text-xs font-semibold text-neutral-500"
          >
            {m.h5.seeAll}
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {cards.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Anime & adventure */}
      <section className="mt-8 px-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-black">{m.h5.seriesAnime}</h2>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {animeAdv.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Hot */}
      <section className="mt-8 px-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-black">{m.h5.hot}</h2>
          <Link
            href="/h5/explore"
            className="text-xs font-semibold text-neutral-500"
          >
            {m.h5.all}
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {hot.map((p) => (
            <ProductCard key={`hot-${p.id}`} product={p} />
          ))}
        </div>
      </section>

      {/* New */}
      <section className="mt-8 px-4 pb-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-black">{m.h5.new}</h2>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {(newest.length ? newest : products).map((p) => (
            <ProductCard key={`new-${p.id}`} product={p} />
          ))}
        </div>
      </section>

      {checkMsg && (
        <div className="fixed top-1/2 left-1/2 z-50 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-bold text-white shadow-xl">
          {checkMsg}
        </div>
      )}
    </div>
  );
}
