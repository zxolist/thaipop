"use client";

import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/lib/types";
import { useLocale } from "@/contexts/LocaleContext";
import { formatNumber, formatTHB } from "@/lib/utils";

export function ProductCard({ product }: { product: Product }) {
  const { locale, pick, m } = useLocale();

  return (
    <Link
      href={`/h5/product/${product.id}`}
      className="group block overflow-hidden rounded-2xl border border-neutral-100 bg-white shadow-sm transition active:scale-[0.98]"
    >
      <div className="relative aspect-square w-full bg-neutral-100">
        <Image
          src={product.cover}
          alt={pick(product.name)}
          fill
          className="object-cover transition group-hover:scale-105"
          sizes="(max-width: 512px) 50vw, 240px"
          unoptimized
        />
        <div className="absolute top-2 left-2 flex flex-wrap gap-1">
          {product.tags.includes("hot") && (
            <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[10px] font-bold text-white">
              HOT
            </span>
          )}
          {product.tags.includes("new") && (
            <span className="rounded-full bg-[#FFE100] px-2 py-0.5 text-[10px] font-bold text-black">
              NEW
            </span>
          )}
        </div>
      </div>
      <div className="p-3">
        <h3 className="line-clamp-2 text-sm font-bold leading-snug">
          {pick(product.name)}
        </h3>
        <div className="mt-2 flex items-end justify-between gap-2">
          <span className="text-base font-black text-rose-500">
            {formatTHB(product.price, locale)}
          </span>
          <span className="text-[10px] text-neutral-400">
            {m.h5.sold} {formatNumber(product.sold, locale)}
          </span>
        </div>
      </div>
    </Link>
  );
}
