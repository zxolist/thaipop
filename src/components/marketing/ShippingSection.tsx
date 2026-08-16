"use client";

import { useLocale } from "@/contexts/LocaleContext";

export function ShippingSection() {
  const { m } = useLocale();

  return (
    <section className="px-4 py-14">
      <div className="mx-auto max-w-4xl overflow-hidden rounded-3xl bg-gradient-to-br from-neutral-900 to-neutral-800 text-white shadow-2xl">
        <div className="grid md:grid-cols-2">
          <div className="flex flex-col justify-center p-8 md:p-10">
            <h2 className="mb-4 text-2xl font-black md:text-3xl">
              {m.shipping.title}
            </h2>
            <p className="text-sm leading-relaxed text-neutral-300 md:text-base">
              {m.shipping.desc}
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-xs font-semibold">
              <span className="rounded-full bg-[#FFE100] px-3 py-1.5 text-black">
                3–7 days
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1.5">
                Double pack
              </span>
              <span className="rounded-full bg-white/10 px-3 py-1.5">
                Thailand-wide
              </span>
            </div>
          </div>
          <div className="relative flex min-h-[220px] items-center justify-center bg-gradient-to-br from-amber-200 via-pink-200 to-sky-200 p-8">
            <div className="transport-image flex h-40 w-40 items-center justify-center rounded-3xl bg-white text-6xl shadow-2xl transition hover:scale-105">
              📦
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
