"use client";

import Image from "next/image";
import { useLocale } from "@/contexts/LocaleContext";
import { storeGallery } from "@/lib/mock-data";

export function StoreSection() {
  const { m } = useLocale();
  const loop = [...storeGallery, ...storeGallery];

  return (
    <section className="select-none overflow-hidden bg-white pt-12">
      <div className="relative mb-8 text-center">
        <h2 className="inline-block text-2xl font-black tracking-tight md:text-3xl">
          <span className="relative">
            {m.storeSection.title}
            <span className="absolute -bottom-1 left-0 h-2 w-full rounded-full bg-[#FFE100]/70" />
          </span>
        </h2>
        <p className="mx-auto mt-4 max-w-md px-6 text-xs leading-relaxed whitespace-pre-line text-neutral-700 md:text-sm">
          {m.storeSection.desc}
        </p>
      </div>

      <div className="mb-4 overflow-hidden rounded-xl px-4">
        <div className="relative aspect-[345/241] w-full overflow-hidden rounded-xl shadow-xl">
          <Image
            src={storeGallery[0].image}
            alt={storeGallery[0].label}
            fill
            className="object-cover"
            unoptimized
            sizes="(max-width: 768px) 100vw, 720px"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-4 left-4 rounded-2xl bg-white/95 px-4 py-3 shadow-lg backdrop-blur">
            <div className="text-sm font-bold">{storeGallery[0].label}</div>
            <div className="text-xs text-neutral-500">Bangkok · Flagship</div>
          </div>
        </div>
      </div>

      <div className="relative mb-3 w-full overflow-hidden">
        <div className="animate-marquee flex w-max gap-2 px-4 pt-2">
          {loop.map((item, idx) => (
            <div
              key={`${item.id}-${idx}`}
              className="relative aspect-[193/120] w-48 flex-shrink-0 overflow-hidden rounded-lg shadow-lg"
            >
              <Image
                src={item.image}
                alt={item.label}
                fill
                className="object-cover"
                unoptimized
                sizes="192px"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <span className="absolute bottom-2 left-2 text-xs font-bold text-white drop-shadow">
                {item.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-3 px-6 py-8 text-sm text-neutral-700">
        <p>
          <strong>ThaiPop Bangkok:</strong> Siam Square, Pathumwan, Bangkok
        </p>
        <p>
          <strong>ThaiPop Chiang Mai:</strong> Nimmanhaemin Rd, Chiang Mai
        </p>
      </div>
    </section>
  );
}
