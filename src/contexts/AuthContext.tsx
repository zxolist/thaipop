"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  applySpendExp,
  getProgress,
  normalizeLevelFields,
  type LevelGift,
} from "@/lib/levels";
import type { User } from "@/lib/types";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  login: (email: string, password?: string) => Promise<User>;
  logout: () => void;
  updateBalance: (delta: number) => void;
  /** Spend baht → gain EXP (฿50 = 1 EXP), may level up and grant gifts silently */
  addSpendExp: (spendBaht: number) => {
    expGained: number;
    gifts: LevelGift[];
    leveled: boolean;
  };
  levelProgress: ReturnType<typeof getProgress> | null;
};

const AuthContext = createContext<AuthContextValue | null>(null);
const STORAGE_KEY = "thaipop_user";

function makeDemoUser(email: string): User {
  const name = email.split("@")[0] || "Collector";
  return {
    id: `u_${Date.now()}`,
    name: name.charAt(0).toUpperCase() + name.slice(1),
    email,
    avatar: "😎",
    balance: 1000,
    points: 120,
    level: 1,
    exp: 0,
  };
}

function hydrateUser(raw: User): User {
  const { level, exp } = normalizeLevelFields(raw);
  return {
    ...raw,
    level,
    exp,
    balance: raw.balance ?? 0,
    points: raw.points ?? 0,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setUser(hydrateUser(JSON.parse(raw) as User));
    } catch {
      /* ignore */
    }
    setLoading(false);
  }, []);

  const persist = useCallback((next: User | null) => {
    setUser(next);
    try {
      if (next) localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  const login = useCallback(
    async (email: string, _password?: string) => {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: _password ?? "demo" }),
      });
      if (res.ok) {
        const data = (await res.json()) as { user: User };
        const u = hydrateUser(data.user);
        persist(u);
        return u;
      }
      const fallback = makeDemoUser(email || "demo@thaipop.gg");
      persist(fallback);
      return fallback;
    },
    [persist],
  );

  const logout = useCallback(() => {
    persist(null);
  }, [persist]);

  const updateBalance = useCallback(
    (delta: number) => {
      if (!user) return;
      persist({ ...user, balance: Math.max(0, user.balance + delta) });
    },
    [user, persist],
  );

  const addSpendExp = useCallback(
    (spendBaht: number) => {
      if (!user || spendBaht <= 0) {
        return { expGained: 0, gifts: [] as LevelGift[], leveled: false };
      }
      const result = applySpendExp(user.level, user.exp, spendBaht);
      const next: User = {
        ...user,
        level: result.level,
        exp: result.exp,
        balance: user.balance + result.totalBalanceReward,
        points: user.points + result.totalPointsReward,
      };
      // Level rewards apply silently (no popup)
      persist(next);
      return {
        expGained: result.expGained,
        gifts: result.gifts,
        leveled: result.gifts.length > 0,
      };
    },
    [user, persist],
  );

  const levelProgress = useMemo(
    () => (user ? getProgress(user.level, user.exp) : null),
    [user],
  );

  const value = useMemo(
    () => ({
      user,
      loading,
      login,
      logout,
      updateBalance,
      addSpendExp,
      levelProgress,
    }),
    [user, loading, login, logout, updateBalance, addSpendExp, levelProgress],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
