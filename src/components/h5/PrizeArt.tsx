"use client";

import Image from "next/image";
import type { Rarity } from "@/lib/types";
import { rarityRing } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

/** Framed prize art — image path, never emoji */
export function PrizeArt({
  src,
  alt,
  rarity,
  className,
  size = "md",
}: {
  src: string;
  alt: string;
  rarity?: Rarity;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  const box =
    size === "sm"
      ? "h-12 w-12"
      : size === "lg"
        ? "h-28 w-28"
        : size === "xl"
          ? "h-40 w-40"
          : "h-16 w-16";

  return (
    <div
      className={cn(
        "relative flex-shrink-0 overflow-hidden rounded-xl bg-neutral-100 ring-2",
        box,
        rarity ? rarityRing[rarity] : "ring-white/20",
        className,
      )}
    >
      <Image
        src={src}
        alt={alt}
        fill
        className="object-cover"
        sizes="160px"
        unoptimized
      />
      {rarity === "secret" && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-pink-500/20 to-yellow-300/20" />
      )}
      {rarity === "legendary" && (
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-amber-400/15 to-transparent" />
      )}
    </div>
  );
}
