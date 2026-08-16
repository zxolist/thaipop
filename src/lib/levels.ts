/**
 * Level system: every ฿50 spent = 1 EXP.
 * Level-ups grant balance + points gifts.
 */

export const BAHT_PER_EXP = 50;

/** EXP required to go from `level` → `level + 1` */
export function expNeededForLevel(level: number): number {
  // L1→2: 5 exp (฿250), then grows gently
  return Math.max(5, 4 + level * 3);
}

export function expFromSpend(baht: number): number {
  return Math.floor(Math.max(0, baht) / BAHT_PER_EXP);
}

export type LevelGift = {
  level: number;
  balance: number;
  points: number;
  title: { th: string; en: string };
};

/** Gift when reaching this level */
export function giftForLevel(level: number): LevelGift {
  return {
    level,
    balance: 40 + level * 25, // L2: 90, L3: 115, ...
    points: 20 + level * 15,
    title: {
      th: `เลเวล ${level}!`,
      en: `Level ${level}!`,
    },
  };
}

export type LevelProgress = {
  level: number;
  exp: number;
  expNeeded: number;
  percent: number;
};

export function getProgress(level: number, exp: number): LevelProgress {
  const need = expNeededForLevel(level);
  return {
    level,
    exp,
    expNeeded: need,
    percent: Math.min(100, Math.round((exp / need) * 100)),
  };
}

/**
 * Apply spend → EXP, may multi-level.
 * Returns new state + list of gifts for each level gained.
 */
export function applySpendExp(
  level: number,
  exp: number,
  spendBaht: number,
): {
  level: number;
  exp: number;
  gifts: LevelGift[];
  totalBalanceReward: number;
  totalPointsReward: number;
  expGained: number;
} {
  let expGained = expFromSpend(spendBaht);
  let curLevel = level;
  let curExp = exp + expGained;
  const gifts: LevelGift[] = [];

  // Safety cap multi-level loops
  for (let i = 0; i < 50; i++) {
    const need = expNeededForLevel(curLevel);
    if (curExp < need) break;
    curExp -= need;
    curLevel += 1;
    gifts.push(giftForLevel(curLevel));
  }

  const totalBalanceReward = gifts.reduce((s, g) => s + g.balance, 0);
  const totalPointsReward = gifts.reduce((s, g) => s + g.points, 0);

  return {
    level: curLevel,
    exp: curExp,
    gifts,
    totalBalanceReward,
    totalPointsReward,
    expGained,
  };
}

export function normalizeLevelFields(user: {
  level?: number;
  exp?: number;
  points?: number;
  balance?: number;
}) {
  return {
    level: Math.max(1, user.level ?? 1),
    exp: Math.max(0, user.exp ?? 0),
  };
}
