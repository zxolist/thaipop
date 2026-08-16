"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence, type PanInfo } from "framer-motion";
import Image from "next/image";
import type { Locale, ProductItem, Rarity } from "@/lib/types";
import { rarityColors, rarityLabels } from "@/lib/mock-data";
import { sellPriceForRarity } from "@/lib/pricing";
import { cn, formatTHB } from "@/lib/utils";
import { UnboxParticles } from "./UnboxParticles";
import { unboxSound } from "@/lib/unboxSound";

type Phase = "stack_cut" | "all_cards" | "results";

type Props = {
  packImage: string;
  coverImage: string;
  packs: ProductItem[][];
  productPrice: number;
  locale: Locale;
  pick: (v: { th: string; en: string }) => string;
  skipLabel: string;
  packOfLabel: string;
  finishLabel: string;
  goodPullLabel: string;
  totalValueLabel?: string;
  onComplete: () => void;
  onSkipAll: () => void;
};

function isRainbow(r: Rarity) {
  return r === "legendary" || r === "secret";
}

function rarityWeight(r: Rarity) {
  if (r === "secret") return 2.4;
  if (r === "legendary") return 1.9;
  if (r === "epic") return 1.35;
  if (r === "rare") return 1.15;
  return 1;
}

export function CardPackOpen({
  packImage,
  coverImage,
  packs,
  productPrice,
  locale,
  pick,
  skipLabel,
  packOfLabel,
  finishLabel,
  goodPullLabel,
  totalValueLabel = "Total",
  onComplete,
  onSkipAll,
}: Props) {
  const safePacks = useMemo(
    () => (packs.length ? packs : [[]] as ProductItem[][]),
    [packs],
  );

  const [phase, setPhase] = useState<Phase>("stack_cut");
  const [cutCount, setCutCount] = useState(0);
  const [frontAnim, setFrontAnim] = useState<"idle" | "slide" | "fly">("idle");
  const [showRainbow, setShowRainbow] = useState(false);

  const [cardIndex, setCardIndex] = useState(0);
  const [exitDir, setExitDir] = useState<null | "left" | "right">(null);
  const [slideKey, setSlideKey] = useState(0);
  const [dragX, setDragX] = useState(0);
  const [burstKey, setBurstKey] = useState(0);

  const timers = useRef<number[]>([]);
  const lastSoundKey = useRef<string>("");

  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const remaining = safePacks.length - cutCount;
  const frontPack = safePacks[cutCount] || [];
  const frontHasRainbow = frontPack.some((c) => isRainbow(c.rarity));
  const frontBestRarity = frontPack.reduce<Rarity>((best, c) => {
    const order: Rarity[] = ["common", "rare", "epic", "legendary", "secret"];
    return order.indexOf(c.rarity) > order.indexOf(best) ? c.rarity : best;
  }, "common");

  const allCards = useMemo(() => safePacks.flat(), [safePacks]);
  const n = Math.max(1, allCards.length);
  const current = allCards[((cardIndex % n) + n) % n];
  const displayIndex = ((cardIndex % n) + n) % n;
  const weight = current ? rarityWeight(current.rarity) : 1;

  const totalValue = useMemo(
    () =>
      allCards.reduce(
        (s, w) => s + sellPriceForRarity(w.rarity, productPrice),
        0,
      ),
    [allCards, productPrice],
  );

  // Reveal SFX only when landing on a card (never during render)
  useEffect(() => {
    if (phase !== "all_cards" || !current) return;
    const key = `${slideKey}-${current.id}-${current.rarity}`;
    if (lastSoundKey.current === key) return;
    lastSoundKey.current = key;

    if (current.rarity === "secret" || current.rarity === "legendary") {
      unboxSound.revealLegendary();
      setBurstKey((k) => k + 1);
    } else if (current.rarity === "epic" || current.rarity === "rare") {
      unboxSound.revealRare();
      setBurstKey((k) => k + 1);
    } else {
      unboxSound.revealCommon();
    }
  }, [phase, slideKey, current]);

  // Premium pack cut — slower + more weight when a rainbow is inside
  useEffect(() => {
    if (phase !== "stack_cut") return;

    if (cutCount >= safePacks.length) {
      later(() => {
        setPhase("all_cards");
        setCardIndex(0);
        setSlideKey((k) => k + 1);
      }, 220);
      return;
    }

    clearTimers();
    setFrontAnim("idle");
    setShowRainbow(false);

    const holdIdle = frontHasRainbow ? 280 : 140;
    const tearMs = frontHasRainbow ? 520 : 400;
    const afterRainbow = frontHasRainbow
      ? frontBestRarity === "secret"
        ? 420
        : 300
      : 70;
    const flyMs = 200;

    later(() => {
      setFrontAnim("slide");
      unboxSound.foilTear();
      if (frontHasRainbow) setShowRainbow(true);
    }, holdIdle);

    later(() => {
      setFrontAnim("fly");
    }, holdIdle + tearMs + afterRainbow * 0.35);

    later(() => {
      setShowRainbow(false);
      setCutCount((c) => c + 1);
    }, holdIdle + tearMs + afterRainbow + flyMs);

    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, cutCount, safePacks.length, frontHasRainbow, frontBestRarity]);

  const skipAll = () => {
    clearTimers();
    onSkipAll();
    setPhase("results");
  };

  const finishToResults = useCallback(() => setPhase("results"), []);

  const switchCard = useCallback(
    (dir: "left" | "right") => {
      if (phase !== "all_cards" || exitDir || n === 0) return;
      setExitDir(dir);
      unboxSound.spinTick();

      // Heavier cards take a beat longer to leave (weight feel)
      const exitMs = 140 + Math.round((weight - 1) * 40);

      later(() => {
        setCardIndex((i) => {
          if (dir === "left" && i >= n - 1) {
            later(finishToResults, 100);
            return i;
          }
          if (dir === "right" && i <= 0) return 0;
          return dir === "left" ? i + 1 : i - 1;
        });
        setSlideKey((k) => k + 1);
        setExitDir(null);
        setDragX(0);
      }, exitMs);
    },
    [phase, exitDir, n, finishToResults, weight],
  );

  const onDrag = (_: unknown, info: PanInfo) => {
    setDragX(info.offset.x);
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const dx = info.offset.x;
    const vx = info.velocity.x;
    // Threshold softens slightly on heavy rares so you feel the weight
    const distGate = 52 + (weight - 1) * 12;
    const velGate = 280 - (weight - 1) * 40;

    if (Math.abs(dx) > distGate || Math.abs(vx) > velGate) {
      switchCard(dx < 0 || vx < 0 ? "left" : "right");
    } else {
      setDragX(0);
    }
  };

  const nextPeek = allCards[((cardIndex + 1) % n + n) % n];
  const stackPacks = safePacks.slice(cutCount);
  const rainbowNow = current ? isRainbow(current.rarity) : false;

  return (
    <div className="jp-card-open relative flex h-[min(100dvh,780px)] w-full max-w-lg flex-col">
      {/* Top bar */}
      <div className="relative z-30 flex items-center justify-between px-4 pt-2 pb-1">
        <div className="rounded-full bg-black/55 px-3 py-1 text-[11px] font-bold text-white/90 backdrop-blur">
          {phase === "results"
            ? finishLabel
            : phase === "stack_cut"
              ? `${packOfLabel} ${Math.min(cutCount + 1, safePacks.length)}/${safePacks.length}`
              : `${allCards.length} cards`}
        </div>
        {phase !== "results" && (
          <button
            onClick={skipAll}
            className="rounded-full border border-white/30 bg-black/50 px-4 py-1.5 text-xs font-black text-white backdrop-blur active:scale-95"
          >
            {skipLabel}
          </button>
        )}
      </div>

      {/* === STACK CUT PHASE (dramatic foil tear) === */}
      {phase === "stack_cut" && remaining > 0 && (
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center">
          <motion.div
            className="relative h-[min(68vw,320px)] w-[min(48vw,220px)]"
            animate={
              frontHasRainbow && frontAnim === "slide"
                ? { x: [0, -3, 3, -2, 2, 0] }
                : { x: 0 }
            }
            transition={{ duration: 0.35 }}
          >
            {/* Stacked packs behind */}
            {stackPacks.slice(1, 5).map((_, i) => {
              const depth = i + 1;
              return (
                <div
                  key={`back-${cutCount}-${depth}`}
                  className="absolute inset-0 overflow-hidden rounded-[14px] shadow-xl ring-1 ring-white/10"
                  style={{
                    zIndex: 10 - depth,
                    transform: `translate(${depth * 9}px, ${depth * 13}px) scale(${1 - depth * 0.04})`,
                    opacity: 1 - depth * 0.12,
                  }}
                >
                  <Image
                    src={packImage || coverImage}
                    alt=""
                    fill
                    className="object-cover"
                    unoptimized
                  />
                  <div className="absolute inset-0 bg-black/25" />
                </div>
              );
            })}

            {/* Front pack */}
            <div
              className={cn(
                "absolute inset-0 z-20",
                frontAnim === "fly" && "jp-pack-fly-away",
              )}
            >
              <div className="relative h-full w-full overflow-hidden rounded-[14px] shadow-[0_20px_45px_rgba(0,0,0,0.55)] ring-1 ring-white/20">
                <Image
                  src={packImage || coverImage}
                  alt="pack"
                  fill
                  className="object-cover"
                  unoptimized
                  priority
                />
                {/* subtle foil sheen while idle */}
                {frontAnim === "idle" && (
                  <div className="jp-holo absolute inset-0 opacity-40" />
                )}
              </div>

              {/* Foil top layer — tear */}
              <div
                className={cn(
                  "absolute inset-x-0 top-0 z-30 h-[54%] overflow-hidden rounded-t-[14px]",
                  frontAnim === "idle" && "border-b border-white/15",
                  frontAnim === "slide" && "jp-foil-rip-fast",
                  frontAnim === "fly" && "opacity-0",
                )}
              >
                <Image
                  src={packImage || coverImage}
                  alt=""
                  fill
                  className="object-cover object-top"
                  unoptimized
                />
                <div className="absolute inset-x-0 bottom-0 h-4 bg-gradient-to-t from-white/50 via-white/20 to-transparent" />
                <div className="jp-foil-edge absolute inset-x-0 bottom-0 h-[3px]" />
              </div>

              {/* Rainbow burst on great pulls */}
              {showRainbow && (
                <div className="pointer-events-none absolute inset-x-0 top-[38%] z-40 h-28">
                  <div className="jp-tear-rainbow absolute top-0 left-1/2 h-20 w-48 -translate-x-1/2" />
                  {Array.from({ length: 20 }).map((_, i) => (
                    <span
                      key={i}
                      className="jp-tear-spark"
                      style={
                        {
                          left: `${12 + (i % 10) * 8}%`,
                          top: "6%",
                          background:
                            i % 3 === 0
                              ? "#ffe100"
                              : i % 3 === 1
                                ? "#ff6b9d"
                                : "#4facfe",
                          "--dx": `${(i - 10) * 11}px`,
                          "--dy": `${-42 - (i % 7) * 14}px`,
                          animationDelay: `${i * 0.012}s`,
                        } as React.CSSProperties
                      }
                    />
                  ))}
                </div>
              )}
            </div>
          </motion.div>

          {frontHasRainbow && frontAnim !== "idle" && (
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 text-xs font-black tracking-[3px] text-[#FFE100]"
            >
              {goodPullLabel || "SOMETHING RARE…"}
            </motion.p>
          )}

          {/* Progress dots */}
          <div className="mt-8 flex gap-1">
            {safePacks.map((_, i) => (
              <span
                key={i}
                className={cn(
                  "h-1 rounded-full transition-all duration-300",
                  i < cutCount
                    ? "w-1 bg-emerald-400"
                    : i === cutCount
                      ? "w-3 bg-[#FFE100]"
                      : "w-1 bg-white/20",
                )}
              />
            ))}
          </div>
        </div>
      )}

      {/* === SWIPE CARDS (single drag system + weight) === */}
      {phase === "all_cards" && current && (
        <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-2">
          {/* Ambient rarity glow */}
          <div
            className={cn(
              "pointer-events-none absolute h-72 w-72 rounded-full blur-3xl transition-colors duration-500",
              current.rarity === "secret" && "bg-pink-500/35",
              current.rarity === "legendary" && "bg-amber-400/35",
              current.rarity === "epic" && "bg-violet-400/25",
              current.rarity === "rare" && "bg-sky-400/20",
              current.rarity === "common" && "bg-white/10",
            )}
          />

          <div
            className="relative touch-none select-none"
            style={{ width: "min(74vw, 295px)", height: "min(105vw, 410px)" }}
          >
            {/* Next peek */}
            {nextPeek && displayIndex < n - 1 && (
              <div className="pointer-events-none absolute inset-0 z-[1] translate-y-3 scale-[0.93] overflow-hidden rounded-[18px] opacity-35 ring-1 ring-white/10">
                <Image
                  src={nextPeek.image || coverImage}
                  alt=""
                  fill
                  className="object-cover"
                  unoptimized
                />
              </div>
            )}

            <AnimatePresence mode="popLayout">
              {!exitDir ? (
                <motion.div
                  key={slideKey}
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.82}
                  onDrag={onDrag}
                  onDragEnd={onDragEnd}
                  initial={{
                    x: 40,
                    y: 36,
                    rotate: 4,
                    scale: 0.88,
                    opacity: 0,
                  }}
                  animate={{
                    x: 0,
                    y: 0,
                    rotate: 0,
                    scale: 1,
                    opacity: 1,
                  }}
                  exit={{
                    x: dragX < 0 ? -480 : 480,
                    y: 24,
                    rotate: dragX < 0 ? -28 : 28,
                    opacity: 0,
                    transition: {
                      duration: 0.16 + (weight - 1) * 0.04,
                      ease: [0.22, 1, 0.36, 1],
                    },
                  }}
                  transition={{
                    type: "spring",
                    stiffness: rainbowNow ? 220 : 340,
                    damping: rainbowNow ? 18 : 24,
                    mass: weight,
                  }}
                  style={{
                    rotate: dragX * 0.045,
                    cursor: "grab",
                  }}
                  whileTap={{ cursor: "grabbing" }}
                  className={cn(
                    "absolute inset-0 z-10 overflow-hidden rounded-[18px] bg-neutral-900 shadow-2xl ring-2 will-change-transform",
                    rainbowNow ? "ring-pink-400/80" : "ring-white/35",
                    rainbowNow && "jp-glow-secret",
                  )}
                >
                  <Image
                    src={current.image || coverImage}
                    alt={pick(current.name)}
                    fill
                    className="object-cover"
                    unoptimized
                    priority
                  />

                  {/* Holo + foil lines on premium pulls */}
                  {(rainbowNow || current.rarity === "epic") && (
                    <div className="jp-holo absolute inset-0" />
                  )}

                  {/* Edge shine that tracks drag */}
                  <div
                    className="pointer-events-none absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-white/25 to-transparent mix-blend-screen"
                    style={{
                      left: `calc(50% + ${dragX * 0.35}px)`,
                      transform: "translateX(-50%)",
                      opacity: 0.35 + Math.min(0.45, Math.abs(dragX) / 180),
                    }}
                  />

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/70 to-transparent px-4 pb-4 pt-20">
                    <span
                      className={cn(
                        "inline-block rounded-full px-2.5 py-0.5 text-[10px] font-black",
                        rarityColors[current.rarity],
                      )}
                    >
                      {rarityLabels[locale][current.rarity]}
                    </span>
                    <div className="mt-1 line-clamp-2 text-lg font-black text-white">
                      {pick(current.name)}
                    </div>
                    <div className="mt-0.5 text-sm font-bold text-emerald-400">
                      +
                      {formatTHB(
                        sellPriceForRarity(current.rarity, productPrice),
                        locale,
                      )}
                    </div>
                  </div>

                  {/* Swipe chevrons */}
                  <div
                    className="pointer-events-none absolute top-1/2 left-2 -translate-y-1/2 text-white/25 transition-opacity"
                    style={{ opacity: dragX > 20 ? 0 : 0.5 }}
                  >
                    ‹
                  </div>
                  <div
                    className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-white/25 transition-opacity"
                    style={{ opacity: dragX < -20 ? 0 : 0.5 }}
                  >
                    ›
                  </div>
                </motion.div>
              ) : null}
            </AnimatePresence>
          </div>

          <p className="mt-5 text-[11px] text-white/40">
            {displayIndex + 1} / {n} ·{" "}
            {locale === "th" ? "ลากการ์ด" : "Drag to reveal"}
          </p>

          <UnboxParticles
            key={burstKey}
            active={
              current.rarity === "epic" ||
              current.rarity === "rare" ||
              rainbowNow
            }
            intensity={
              current.rarity === "secret"
                ? 2.4
                : current.rarity === "legendary"
                  ? 1.9
                  : current.rarity === "epic"
                    ? 1.25
                    : 0.9
            }
          />
        </div>
      )}

      {/* RESULTS */}
      {phase === "results" && (
        <div className="relative z-10 flex flex-1 flex-col overflow-hidden px-4 pb-4">
          <div className="mb-3 text-center">
            <div className="text-xs font-bold tracking-widest text-white/50">
              RESULTS · {allCards.length} cards
            </div>
            <div className="mt-1 text-lg font-black text-[#FFE100]">
              {totalValueLabel} {formatTHB(totalValue, locale)}
            </div>
            {totalValue < productPrice * safePacks.length && (
              <div className="mt-0.5 text-[10px] text-white/35">
                {locale === "th"
                  ? "บางแพ็คอาจไม่คุ้ม — ลุ้นครั้งหน้า!"
                  : "Not every pack pays out — try again!"}
              </div>
            )}
          </div>

          <div className="no-scrollbar flex-1 overflow-y-auto rounded-2xl bg-black/40 p-3 ring-1 ring-white/10">
            <div className="grid grid-cols-3 gap-2">
              {allCards.map((item, i) => (
                <motion.div
                  key={`${item.id}-res-${i}`}
                  initial={{ opacity: 0, y: 12, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: Math.min(i * 0.03, 0.45) }}
                  className={cn(
                    "overflow-hidden rounded-2xl bg-white/5 ring-1",
                    isRainbow(item.rarity)
                      ? "ring-pink-400/50"
                      : "ring-white/10",
                  )}
                >
                  <div className="relative aspect-[3/4] w-full">
                    <Image
                      src={item.image || coverImage}
                      alt=""
                      fill
                      className="object-cover"
                      unoptimized
                    />
                    {isRainbow(item.rarity) && (
                      <div className="jp-holo absolute inset-0" />
                    )}
                  </div>
                  <div className="p-2 text-center">
                    <div className="truncate text-[11px] font-bold">
                      {pick(item.name)}
                    </div>
                    <div className="text-[10px] font-black text-emerald-400">
                      +
                      {formatTHB(
                        sellPriceForRarity(item.rarity, productPrice),
                        locale,
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <button
            onClick={onComplete}
            className="mt-5 w-full rounded-2xl bg-[#FFE100] py-3.5 text-sm font-black text-black active:scale-[0.985]"
          >
            {finishLabel}
          </button>
        </div>
      )}
    </div>
  );
}
