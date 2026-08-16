"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import type { Locale, ProductItem, Rarity } from "@/lib/types";
import { rarityColors, rarityLabels } from "@/lib/mock-data";
import { sellPriceForRarity } from "@/lib/pricing";
import { cn, formatTHB } from "@/lib/utils";
import { UnboxParticles } from "./UnboxParticles";
import { unboxSound } from "@/lib/unboxSound";

type Stage = "shake" | "open" | "spin" | "reveal" | "hold" | "done";

type Props = {
  boxImage: string;
  winners: ProductItem[];
  productPrice: number;
  locale: Locale;
  pick: (v: { th: string; en: string }) => string;
  skipLabel: string;
  openLabel: string;
  onComplete: () => void;
};

function getGlow(rarity: Rarity) {
  if (rarity === "secret") return "jp-glow-secret ring-pink-400";
  if (rarity === "legendary") return "jp-glow-legendary ring-amber-400";
  if (rarity === "epic")
    return "shadow-[0_0_40px_rgba(167,139,250,0.6)] ring-violet-400";
  if (rarity === "rare")
    return "shadow-[0_0_30px_rgba(56,189,248,0.5)] ring-sky-400";
  return "shadow-[0_0_20px_rgba(255,255,255,0.25)] ring-white/30";
}

function ambientFor(rarity: Rarity, stage: Stage) {
  if (stage === "shake" || stage === "open") return "bg-white/10";
  if (stage === "spin") return "bg-[#FFE100]/30";
  if (rarity === "secret") return "bg-pink-500/40";
  if (rarity === "legendary") return "bg-amber-400/40";
  if (rarity === "epic") return "bg-violet-400/30";
  if (rarity === "rare") return "bg-sky-400/25";
  return "bg-[#FFE100]/25";
}

export function BlindBoxOpen({
  boxImage,
  winners,
  productPrice,
  locale,
  pick,
  skipLabel,
  openLabel,
  onComplete,
}: Props) {
  const [index, setIndex] = useState(0);
  const [stage, setStage] = useState<Stage>("shake");
  const [shown, setShown] = useState<ProductItem[]>([]);
  const [spinFace, setSpinFace] = useState(0);
  const [flash, setFlash] = useState(false);
  const [tapBoost, setTapBoost] = useState(0);
  const timers = useRef<number[]>([]);
  const spinTimer = useRef<number | null>(null);
  const skipped = useRef(false);
  const spinCount = useRef(0);

  const current = winners[index] || winners[0];
  const isRare =
    current &&
    (current.rarity === "legendary" || current.rarity === "secret");
  const isEpicPlus =
    current &&
    (current.rarity === "epic" ||
      current.rarity === "legendary" ||
      current.rarity === "secret");

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    if (spinTimer.current) {
      clearTimeout(spinTimer.current);
      spinTimer.current = null;
    }
  };

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  };

  const playReveal = useCallback((item: ProductItem) => {
    if (item.rarity === "secret" || item.rarity === "legendary") {
      unboxSound.revealLegendary();
      setFlash(true);
      later(() => setFlash(false), 220);
    } else if (item.rarity === "epic" || item.rarity === "rare") {
      unboxSound.revealRare();
    } else {
      unboxSound.revealCommon();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finish = useCallback(() => {
    clear();
    setShown(winners);
    setStage("done");
    onComplete();
  }, [winners, onComplete]);

  // Premium animation sequence with rarity-weighted timing
  useEffect(() => {
    if (skipped.current || !current || stage === "done") return;
    clear();

    if (stage === "shake") {
      unboxSound.shake();
      // Anticipation: legendary/secret shake longer
      const shakeMs =
        current.rarity === "secret"
          ? 1680
          : current.rarity === "legendary"
            ? 1480
            : current.rarity === "epic"
              ? 1280
              : 1080;
      later(() => setStage("open"), Math.max(420, shakeMs - tapBoost));
    } else if (stage === "open") {
      unboxSound.open();
      later(() => setStage("spin"), 480);
    } else if (stage === "spin") {
      spinCount.current = 0;
      // Decelerating spin via recursive timeout (starts fast, lands heavy)
      const base =
        current.rarity === "secret"
          ? 48
          : current.rarity === "legendary"
            ? 54
            : current.rarity === "epic"
              ? 62
              : 70;
      let interval = base;
      let spinning = true;

      const tick = () => {
        if (!spinning) return;
        spinCount.current += 1;
        setSpinFace(spinCount.current);
        if (spinCount.current % 3 === 0) unboxSound.spinTick();

        // Gradually slow into the landing
        if (spinCount.current > 10) {
          interval = Math.min(isRare ? 150 : 120, interval + (isRare ? 7 : 4));
        }
        spinTimer.current = window.setTimeout(tick, interval);
      };
      spinTimer.current = window.setTimeout(tick, interval);

      const spinDuration =
        (current.rarity === "secret"
          ? 2400
          : current.rarity === "legendary"
            ? 2100
            : current.rarity === "epic"
              ? 1750
              : 1450) - Math.min(tapBoost, 600);

      later(() => {
        spinning = false;
        if (spinTimer.current) {
          clearTimeout(spinTimer.current);
          spinTimer.current = null;
        }
        setShown((s) => [...s, current]);
        playReveal(current);
        setStage("reveal");
      }, Math.max(700, spinDuration));
    } else if (stage === "reveal") {
      later(() => setStage("hold"), isRare ? 480 : isEpicPlus ? 320 : 240);
    } else if (stage === "hold") {
      const delay =
        winners.length > 1
          ? isRare
            ? 1100
            : isEpicPlus
              ? 820
              : 680
          : isRare
            ? 1400
            : 1100;
      later(() => {
        if (index + 1 >= winners.length) {
          later(finish, 360);
        } else {
          setIndex((i) => i + 1);
          setTapBoost(0);
          setStage("shake");
        }
      }, delay);
    }

    return clear;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, index]);

  const handleSkip = () => {
    skipped.current = true;
    finish();
  };

  // Tap anywhere to accelerate — still plays proper reveal SFX
  const accelerate = () => {
    if (stage === "shake") {
      setTapBoost(900);
      setStage("open");
    } else if (stage === "open") {
      setStage("spin");
    } else if (stage === "spin") {
      if (spinTimer.current) {
        clearTimeout(spinTimer.current);
        spinTimer.current = null;
      }
      setShown((s) => {
        // avoid double-push if already added
        if (s[s.length - 1]?.id === current?.id && s.length === index + 1) {
          return s;
        }
        return current ? [...s, current] : s;
      });
      if (current) playReveal(current);
      setStage("reveal");
    } else if (stage === "reveal" || stage === "hold") {
      if (index + 1 >= winners.length) {
        finish();
      } else {
        clear();
        setIndex((i) => i + 1);
        setTapBoost(0);
        setStage("shake");
      }
    }
  };

  const flashItem =
    stage === "spin"
      ? winners[spinFace % winners.length] || current
      : current;

  if (!current && stage !== "done") return null;

  return (
    <div
      className="relative flex w-full max-w-md flex-col items-center select-none"
      onClick={accelerate}
    >
      {/* White flash on legendary/secret */}
      <AnimatePresence>
        {flash && (
          <motion.div
            initial={{ opacity: 0.85 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="pointer-events-none fixed inset-0 z-50 bg-white mix-blend-overlay"
          />
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="mb-3 flex w-full items-center justify-between px-1 text-xs font-bold text-white/70">
        <span>
          {openLabel} {Math.min(index + 1, winners.length)}/{winners.length}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleSkip();
          }}
          className="rounded-full border border-white/25 bg-white/10 px-4 py-1.5 font-bold text-white backdrop-blur active:scale-95"
        >
          {skipLabel}
        </button>
      </div>

      <div className="relative flex h-[420px] w-full items-center justify-center">
        {/* Ambient glow */}
        <div
          className={cn(
            "pointer-events-none absolute h-64 w-64 rounded-full blur-3xl transition-all duration-500",
            ambientFor(current.rarity, stage),
            (stage === "reveal" || stage === "hold") && "scale-150",
            stage === "spin" && "scale-125",
          )}
        />

        {/* SHAKE / OPEN BOX */}
        {(stage === "shake" || stage === "open") && (
          <div className="jp-box-3d relative h-60 w-60">
            <motion.div
              animate={
                stage === "shake"
                  ? {
                      rotate: [0, -6, 6, -8, 8, -4, 4, 0],
                      y: [0, -4, 2, -6, 0],
                      scale: [1, 1.02, 0.98, 1.03, 1],
                    }
                  : {
                      rotateX: 14,
                      scale: 1.08,
                      y: -6,
                    }
              }
              transition={
                stage === "shake"
                  ? {
                      duration: isRare ? 0.55 : 0.42,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }
                  : { type: "spring", stiffness: 260, damping: 16 }
              }
              className="relative h-full w-full overflow-hidden rounded-3xl shadow-2xl ring-2 ring-white/20"
            >
              <Image
                src={boxImage}
                alt="blind box"
                fill
                className="object-cover"
                unoptimized
                priority
              />

              {stage === "open" && (
                <motion.div
                  initial={{ y: 0, opacity: 1, rotate: 0 }}
                  animate={{ y: -80, opacity: 0, rotate: -18 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute -top-1 left-1/2 h-10 w-[94%] -translate-x-1/2 rounded-t-2xl bg-gradient-to-b from-white/55 to-transparent"
                />
              )}

              <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/30" />
            </motion.div>

            {stage === "shake" && (
              <div className="pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 text-[10px] font-black tracking-[4px] text-[#FFE100]/70">
                SHAKE TO OPEN
              </div>
            )}
          </div>
        )}

        {/* SPIN PHASE */}
        {stage === "spin" && flashItem && (
          <div className="relative flex flex-col items-center">
            <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-black/60 px-3 py-1 text-[10px] font-black tracking-[2px] text-[#FFE100]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#FFE100]" />
              {isRare ? "BIG SPIN" : "SPINNING"}
            </div>

            <div className="relative h-52 w-52">
              <motion.div
                className="absolute inset-0 rounded-full border-[3px] border-dashed border-[#FFE100]/45"
                animate={{ rotate: 360 }}
                transition={{ duration: isRare ? 2.4 : 1.6, repeat: Infinity, ease: "linear" }}
              />

              <div className="absolute inset-[6px] overflow-hidden rounded-[22px] ring-[3px] ring-[#FFE100]/70 shadow-[0_0_55px_rgba(255,225,0,0.45)]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={spinFace}
                    initial={{ opacity: 0.35, scale: 0.9, filter: "blur(2px)" }}
                    animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                    exit={{ opacity: 0.15, scale: 1.04 }}
                    transition={{ duration: 0.05 }}
                    className="relative h-full w-full"
                  >
                    <Image
                      src={flashItem.image}
                      alt=""
                      fill
                      className="object-cover"
                      unoptimized
                    />
                    <div className="jp-holo absolute inset-0" />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="pointer-events-none absolute -left-1 top-1/2 h-0 w-0 -translate-y-1/2 border-y-[9px] border-r-[12px] border-y-transparent border-r-[#FFE100]" />
              <div className="pointer-events-none absolute -right-1 top-1/2 h-0 w-0 -translate-y-1/2 border-y-[9px] border-l-[12px] border-y-transparent border-l-[#FFE100]" />
            </div>
            <UnboxParticles active intensity={isRare ? 1.7 : 1.05} continuous />
          </div>
        )}

        {/* REVEAL */}
        {(stage === "reveal" || stage === "hold") && current && (
          <div className="relative flex flex-col items-center">
            <motion.div
              initial={{ scale: 0.28, y: 70, rotate: -8, opacity: 0 }}
              animate={{ scale: 1, y: 0, rotate: 0, opacity: 1 }}
              transition={{
                type: "spring",
                bounce: isRare ? 0.48 : 0.38,
                duration: isRare ? 0.85 : 0.65,
              }}
              className={cn(
                "relative h-56 w-56 overflow-hidden rounded-[22px] ring-4",
                getGlow(current.rarity),
              )}
            >
              <Image
                src={current.image}
                alt={pick(current.name)}
                fill
                className="object-cover"
                unoptimized
                priority
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              {(isRare || current.rarity === "epic") && (
                <div className="jp-holo absolute inset-0" />
              )}

              <div className="absolute inset-x-0 bottom-0 p-4">
                <span
                  className={cn(
                    "inline-block rounded-full px-2.5 py-0.5 text-[10px] font-black",
                    rarityColors[current.rarity],
                  )}
                >
                  {rarityLabels[locale][current.rarity]}
                </span>
                <div className="mt-1 text-[17px] font-black leading-tight text-white">
                  {pick(current.name)}
                </div>
                <div className="text-sm font-bold text-emerald-400">
                  +
                  {formatTHB(
                    sellPriceForRarity(current.rarity, productPrice),
                    locale,
                  )}
                </div>
              </div>
            </motion.div>

            {isRare && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="jp-rainbow-text mt-3 text-center text-lg font-black tracking-[2px]"
              >
                {current.rarity === "secret" ? "★ SECRET ★" : "LEGENDARY"}
              </motion.div>
            )}

            <UnboxParticles
              active={isRare || current.rarity === "epic"}
              intensity={
                current.rarity === "secret"
                  ? 2.7
                  : current.rarity === "legendary"
                    ? 2.0
                    : 1.2
              }
              continuous={isRare}
            />
          </div>
        )}
      </div>

      {/* Mini history strip */}
      {shown.length > 0 && stage !== "done" && (
        <div className="no-scrollbar mt-2 flex max-w-full gap-2 overflow-x-auto pb-1">
          {shown.map((item, i) => (
            <motion.div
              key={`${item.id}-${i}`}
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className={cn(
                "relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-2xl ring-2",
                getGlow(item.rarity).split(" ").find((c) => c.startsWith("ring-")) ||
                  "ring-white/20",
              )}
            >
              <Image
                src={item.image}
                alt=""
                fill
                className="object-cover"
                unoptimized
                sizes="56px"
              />
            </motion.div>
          ))}
        </div>
      )}

      <p className="mt-2 text-[10px] text-white/35">
        {locale === "th" ? "แตะเพื่อเร่งความเร็ว" : "Tap anywhere to speed up"}
      </p>
    </div>
  );
}
