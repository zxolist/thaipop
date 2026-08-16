import type { Rarity } from "./types";

/**
 * Sell-to-site rates — higher payout so players get real balance back.
 * Multiplier applied to the original box price.
 */
export const SELL_MULTIPLIERS: Record<Rarity, number> = {
  common: 0.55,
  rare: 0.78,
  epic: 1.05,
  legendary: 1.85,
  secret: 3.2,
};

/** Bonus flat credit by rarity (feels more rewarding) */
export const SELL_BONUS: Record<Rarity, number> = {
  common: 5,
  rare: 15,
  epic: 35,
  legendary: 80,
  secret: 200,
};

export function sellPriceForRarity(rarity: Rarity, basePrice: number): number {
  const mult = SELL_MULTIPLIERS[rarity] ?? 0.5;
  const bonus = SELL_BONUS[rarity] ?? 0;
  return Math.max(10, Math.round(basePrice * mult + bonus));
}

/** Display % of box price returned (for UI) */
export function sellReturnPercent(rarity: Rarity): number {
  return Math.round((SELL_MULTIPLIERS[rarity] ?? 0.5) * 100);
}
