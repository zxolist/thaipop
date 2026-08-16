"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { H5Header } from "@/components/h5/H5Header";
import { ProductCard } from "@/components/h5/ProductCard";
import { useLocale } from "@/contexts/LocaleContext";
import { categories, products } from "@/lib/mock-data";
import { cn } from "@/lib/utils";
import { Suspense } from "react";

function ExploreInner() {
  const { m, pick } = useLocale();
  const searchParams = useSearchParams();
  const initial = searchParams.get("cat") || "all";
  const [cat, setCat] = useState(initial);
  const [q, setQ] = useState("");

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const matchCat = cat === "all" || p.category === cat;
      const text = `${p.name.th} ${p.name.en} ${p.description.en}`.toLowerCase();
      const matchQ = !q || text.includes(q.toLowerCase());
      return matchCat && matchQ;
    });
  }, [cat, q]);

  return (
    <div className="bg-surface min-h-dvh">
      <H5Header title={m.h5.explore} />

      <div className="sticky top-[57px] z-30 space-y-3 border-b border-neutral-100 bg-white px-4 py-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={m.h5.search}
          className="w-full rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-2.5 text-sm outline-none focus:border-[#FFE100] focus:ring-2 focus:ring-[#FFE100]/40"
        />
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          <button
            type="button"
            onClick={() => setCat("all")}
            className={cn(
              "flex-shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition",
              cat === "all"
                ? "bg-neutral-900 text-white"
                : "bg-neutral-100 text-neutral-600",
            )}
          >
            {m.h5.all}
          </button>
          {categories.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCat(c.slug)}
              className={cn(
                "flex-shrink-0 rounded-full px-3 py-1.5 text-xs font-bold transition",
                cat === c.slug
                  ? "bg-neutral-900 text-white"
                  : "bg-neutral-100 text-neutral-600",
              )}
            >
              {c.icon} {pick(c.name)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 p-4">
        {filtered.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
        {filtered.length === 0 && (
          <p className="col-span-2 py-16 text-center text-sm text-neutral-400">
            —
          </p>
        )}
      </div>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center text-sm text-neutral-400">
          Loading...
        </div>
      }
    >
      <ExploreInner />
    </Suspense>
  );
}
