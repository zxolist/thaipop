"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import type { Locale, ProductItem, Rarity } from "@/lib/types";
import { rarityColors, rarityLabels } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

const CELL = 96;
const VISIBLE = 5;
const REEL_H = CELL * VISIBLE;
const SPIN_MS = 4200;

type Phase = "spinning" | "landed";

type Props = {
  pool: ProductItem[];
  winners: ProductItem[];
  locale: Locale;
  pick: (v: { th: string; en: string }) => string;
  onComplete: () => void;
  onSkip?: () => void;
  skipLabel?: string;
};

function buildStrip(pool: ProductItem[], winner: ProductItem, loops = 14) {
  const strip: ProductItem[] = [];
  // shuffle-like variety while spinning
  for (let i = 0; i < loops; i++) {
    const rotated = [...pool].sort(
      () => Math.random() - 0.5 + Math.sin(i * 1.7) * 0.01,
    );
    for (const item of rotated) strip.push(item);
  }
  const centerOffset = Math.floor(VISIBLE / 2);
  const landIndex = strip.length + centerOffset;
  for (let i = 0; i < centerOffset + 4; i++) {
    strip.push(pool[i % pool.length]);
  }
  strip[landIndex] = winner;
  for (let i = 0; i < centerOffset + 3; i++) {
    strip.push(pool[(i + 3) % pool.length]);
  }
  return { strip, landIndex };
}

function rarityGlow(rarity: Rarity) {
  switch (rarity) {
    case "secret":
      return "shadow-[0_0_48px_rgba(255,105,180,0.9)] ring-pink-400";
    case "legendary":
      return "shadow-[0_0_42px_rgba(255,193,7,0.9)] ring-amber-400";
    case "epic":
      return "shadow-[0_0_34px_rgba(167,139,250,0.8)] ring-violet-400";
    case "rare":
      return "shadow-[0_0_26px_rgba(56,189,248,0.7)] ring-sky-400";
    default:
      return "shadow-[0_0_18px_rgba(255,225,0,0.35)] ring-[#FFE100]/70";
  }
}

function SingleReel({
  pool,
  winner,
  locale,
  pick,
  delay = 0,
  onLanded,
}: {
  pool: ProductItem[];
  winner: ProductItem;
  locale: Locale;
  pick: (v: { th: string; en: string }) => string;
  delay?: number;
  onLanded: () => void;
}) {
  const { strip, landIndex } = useMemo(
    () => buildStrip(pool, winner, 16),
    [pool, winner],
  );
  const trackRef = useRef<HTMLDivElement>(null);
  const onLandedRef = useRef(onLanded);
  onLandedRef.current = onLanded;
  const [phase, setPhase] = useState<Phase>("spinning");
  const [blur, setBlur] = useState(true);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;

    const centerOffset = Math.floor(VISIBLE / 2);
    // Start deep in the strip for a long scroll feel
    const startY = -CELL * 2;
    const endY = -(landIndex - centerOffset) * CELL;

    el.style.transition = "none";
    el.style.transform = `translate3d(0, ${startY}px, 0)`;

    let doneTimer = 0;
    let tickTimer = 0;
    const startTimer = window.setTimeout(() => {
      void el.offsetHeight;
      setBlur(true);
      // Fast start → long ease-out with slight overshoot feel
      el.style.transition = `transform ${SPIN_MS}ms cubic-bezier(0.08, 0.82, 0.08, 1)`;
      el.style.transform = `translate3d(0, ${endY}px, 0)`;

      // fake tick counter while spinning
      tickTimer = window.setInterval(() => {
        setTick((t) => t + 1);
      }, 90);

      doneTimer = window.setTimeout(() => {
        window.clearInterval(tickTimer);
        setBlur(false);
        setPhase("landed");
        // micro bounce
        el.style.transition = "transform 0.22s cubic-bezier(0.34, 1.4, 0.64, 1)";
        el.style.transform = `translate3d(0, ${endY + 6}px, 0)`;
        window.setTimeout(() => {
          el.style.transform = `translate3d(0, ${endY}px, 0)`;
          onLandedRef.current();
        }, 180);
      }, SPIN_MS + 40);
    }, delay);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(doneTimer);
      clearInterval(tickTimer);
    };
  }, [landIndex, delay]);

  return (
    <div className="relative mx-auto w-full max-w-[240px]">
      {/* chrome frame */}
      <div className="mb-2 flex items-center justify-between px-1 text-[10px] font-bold tracking-wider text-white/40">
        <span>REEL</span>
        <span className="tabular-nums text-[#FFE100]/80">
          {phase === "spinning" ? `// ${tick}` : "LOCK"}
        </span>
      </div>

      <div
        className={cn(
          "relative overflow-hidden rounded-[1.35rem] border-2 bg-gradient-to-b from-neutral-900 to-black",
          phase === "spinning"
            ? "border-[#FFE100]/50 shadow-[0_0_30px_rgba(255,225,0,0.2)]"
            : cn("border-transparent ring-2", rarityGlow(winner.rarity)),
        )}
        style={{ height: REEL_H }}
      >
        {/* top/bottom fade */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-16 bg-gradient-to-b from-black via-black/80 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-16 bg-gradient-to-t from-black via-black/80 to-transparent" />

        {/* center window */}
        <div
          className={cn(
            "pointer-events-none absolute inset-x-1 z-10 rounded-xl border-2 transition-all duration-300",
            phase === "landed"
              ? cn("border-transparent", rarityGlow(winner.rarity))
              : "border-[#FFE100] shadow-[0_0_24px_rgba(255,225,0,0.45)]",
          )}
          style={{
            top: CELL * Math.floor(VISIBLE / 2),
            height: CELL,
          }}
        />

        {/* side arrows */}
        <div
          className="pointer-events-none absolute left-0 z-30 h-0 w-0 border-y-[8px] border-r-[10px] border-y-transparent border-r-[#FFE100]"
          style={{ top: CELL * 2 + CELL / 2 - 8 }}
        />
        <div
          className="pointer-events-none absolute right-0 z-30 h-0 w-0 border-y-[8px] border-l-[10px] border-y-transparent border-l-[#FFE100]"
          style={{ top: CELL * 2 + CELL / 2 - 8 }}
        />

        {/* spinning light scan */}
        {phase === "spinning" && (
          <div className="jp-spin-scan pointer-events-none absolute inset-x-0 z-15 h-8" />
        )}

        <div
          ref={trackRef}
          className={cn(
            "will-change-transform",
            blur && phase === "spinning" && "spin-blur-strong",
          )}
        >
          {strip.map((item, idx) => {
            const isWin = phase === "landed" && idx === landIndex;
            return (
              <div
                key={`${item.id}-${idx}`}
                className={cn(
                  "flex items-center gap-3 px-3",
                  isWin && "scale-[1.03]",
                )}
                style={{ height: CELL }}
              >
                <div
                  className={cn(
                    "relative h-[72px] w-[72px] flex-shrink-0 overflow-hidden rounded-2xl transition",
                    isWin
                      ? "ring-2 ring-[#FFE100] shadow-[0_0_16px_rgba(255,225,0,0.5)]"
                      : "ring-1 ring-white/10",
                  )}
                >
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    className="object-cover"
                    unoptimized
                    sizes="72px"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div
                    className={cn(
                      "truncate text-sm font-bold",
                      isWin ? "text-[#FFE100]" : "text-white/90",
                    )}
                  >
                    {pick(item.name)}
                  </div>
                  <span
                    className={cn(
                      "mt-0.5 inline-block rounded-full px-1.5 py-0.5 text-[9px] font-bold",
                      rarityColors[item.rarity],
                    )}
                  >
                    {rarityLabels[locale][item.rarity]}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {phase === "landed" && (
        <div className="animate-pop-in mt-3 text-center">
          <div className="text-[10px] font-black tracking-[0.25em] text-white/40">
            WIN
          </div>
          <div className="text-base font-black text-[#FFE100]">
            {pick(winner.name)}
          </div>
        </div>
      )}
    </div>
  );
}

export function SpinReel({
  pool,
  winners,
  locale,
  pick,
  onComplete,
  onSkip,
  skipLabel = "SKIP",
}: Props) {
  const [landedCount, setLandedCount] = useState(0);
  const doneRef = useRef(false);

  useEffect(() => {
    if (landedCount >= winners.length && !doneRef.current) {
      doneRef.current = true;
      const t = window.setTimeout(onComplete, 600);
      return () => clearTimeout(t);
    }
  }, [landedCount, winners.length, onComplete]);

  // Sequential spin for multi (cleaner than crammed reels)
  const sequential = winners.length > 2;
  const [active, setActive] = useState(0);

  const handleLanded = () => {
    setLandedCount((c) => {
      const next = c + 1;
      if (sequential && next < winners.length) {
        setActive(next);
      }
      return next;
    });
  };

  const visibleWinners = sequential
    ? winners.slice(0, active + 1)
    : winners;

  return (
    <div className="relative w-full">
      <div className="mb-3 flex items-center justify-between px-1">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-[#FFE100] backdrop-blur">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FFE100]" />
          SPINNING
          {winners.length > 1 && (
            <span className="text-white/50">
              {Math.min(landedCount + 1, winners.length)}/{winners.length}
            </span>
          )}
        </div>
        {onSkip && (
          <button
            type="button"
            onClick={onSkip}
            className="rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-black"
          >
            {skipLabel}
          </button>
        )}
      </div>

      <div
        className={cn(
          "flex justify-center gap-3",
          !sequential && winners.length > 2 && "flex-wrap",
        )}
      >
        {visibleWinners.map((winner, i) => (
          <div
            key={`reel-${i}-${winner.id}`}
            className={cn(
              "animate-pop-in",
              !sequential && winners.length > 1 && "w-[min(100%,200px)] flex-1",
            )}
          >
            {/* only animate the latest sequential reel fully; previous already landed */}
            <SingleReel
              pool={pool}
              winner={winner}
              locale={locale}
              pick={pick}
              delay={sequential ? 0 : i * 320}
              onLanded={handleLanded}
            />
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {Array.from({ length: 16 }).map((_, i) => (
          <span
            key={i}
            className="spin-particle absolute h-1.5 w-1.5 rounded-full bg-[#FFE100]"
            style={{
              left: `${5 + ((i * 13) % 90)}%`,
              top: `${8 + ((i * 19) % 75)}%`,
              animationDelay: `${i * 0.12}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
