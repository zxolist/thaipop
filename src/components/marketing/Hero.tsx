"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@/contexts/LocaleContext";
import { assets } from "@/lib/assets";

export function Hero() {
  const { m } = useLocale();

  return (
    <section className="relative flex min-h-[calc(100svh-3.5rem)] w-full flex-col overflow-hidden bg-neutral-950 text-white">
      <Image
        src={assets.bannerHome}
        alt=""
        fill
        className="object-cover opacity-45"
        unoptimized
        priority
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/90" />

      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col items-center justify-center px-6 py-16 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-wide text-[#FFE100] backdrop-blur">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FFE100]" />
          THAIPOP · BLIND BOX + CARD PACKS
        </div>
        <h1 className="mb-4 max-w-2xl text-4xl font-black tracking-tight md:text-6xl">
          ThaiPop
        </h1>
        <p className="mb-8 max-w-lg text-sm leading-relaxed text-white/75 md:text-base">
          {m.hero.subtitle}
        </p>

        <div className="mb-10 flex flex-wrap justify-center gap-3">
          <Link
            href="/h5"
            className="inline-flex h-12 min-w-[180px] items-center justify-center rounded-xl bg-[#FFE100] px-6 text-base font-black text-black shadow-lg shadow-yellow-500/30 transition hover:bg-[#F0D200] active:scale-95"
          >
            {m.hero.cta}
          </Link>
          <Link
            href="/welcome/about"
            className="inline-flex h-12 min-w-[140px] items-center justify-center rounded-xl border border-white/25 bg-white/5 px-6 text-sm font-bold text-white backdrop-blur transition hover:bg-white/10 active:scale-95"
          >
            {m.nav.about}
          </Link>
        </div>

        {/* product strip */}
        <div className="no-scrollbar flex w-full max-w-3xl gap-3 overflow-x-auto pb-2">
          {[
            assets.products.pirate,
            assets.products.monster,
            assets.products.ninja,
            assets.products.idol,
            assets.products.meow,
            assets.products.mech,
          ].map((src, i) => (
            <div
              key={i}
              className="relative h-28 w-24 flex-shrink-0 overflow-hidden rounded-2xl ring-1 ring-white/20 shadow-xl"
            >
              <Image
                src={src}
                alt=""
                fill
                className="object-cover"
                unoptimized
                sizes="96px"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
