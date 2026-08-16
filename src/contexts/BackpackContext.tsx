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
import { sellPriceForRarity } from "@/lib/pricing";
import type {
  BackpackItem,
  BackpackStatus,
  Product,
  ProductItem,
} from "@/lib/types";

export { sellPriceForRarity } from "@/lib/pricing";

const STORAGE_KEY = "thaipop_backpack";

function normalizeItem(raw: BackpackItem): BackpackItem {
  const productPrice = raw.productPrice || Math.max(raw.sellPrice, 50);
  return {
    ...raw,
    productPrice,
    // Always recompute sell price with current generous rates
    sellPrice: sellPriceForRarity(raw.rarity, productPrice),
  };
}

type BackpackContextValue = {
  items: BackpackItem[];
  ready: boolean;
  inBagCount: number;
  shippingCount: number;
  addFromDraws: (product: Product, draws: ProductItem[]) => BackpackItem[];
  setStatus: (ids: string[], status: BackpackStatus) => void;
  shipItems: (ids: string[]) => void;
  sellItems: (ids: string[]) => number;
  getSellTotal: (ids: string[]) => number;
  removeItems: (ids: string[]) => void;
  clear: () => void;
  byStatus: (status: BackpackStatus | "all") => BackpackItem[];
};

const BackpackContext = createContext<BackpackContextValue | null>(null);

export function BackpackProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<BackpackItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as BackpackItem[];
        setItems(parsed.map(normalizeItem));
      }
    } catch {
      /* ignore */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* ignore */
    }
  }, [items, ready]);

  const addFromDraws = useCallback((product: Product, draws: ProductItem[]) => {
    const now = new Date().toISOString();
    const created: BackpackItem[] = draws.map((d, i) => ({
      id: `bp_${Date.now()}_${i}_${Math.random().toString(36).slice(2, 8)}`,
      productId: product.id,
      productName: product.name,
      productPrice: product.price,
      itemId: d.id,
      name: d.name,
      rarity: d.rarity,
      image: d.image,
      cover: product.cover,
      status: "in_bag" as const,
      sellPrice: sellPriceForRarity(d.rarity, product.price),
      obtainedAt: now,
    }));
    setItems((prev) => [...created, ...prev]);
    return created;
  }, []);

  const setStatus = useCallback((ids: string[], status: BackpackStatus) => {
    const now = new Date().toISOString();
    setItems((prev) =>
      prev.map((item) => {
        if (!ids.includes(item.id)) return item;
        return {
          ...item,
          status,
          shippedAt:
            status === "shipping" || status === "delivered"
              ? (item.shippedAt ?? now)
              : item.shippedAt,
          soldAt: status === "sold" ? now : item.soldAt,
        };
      }),
    );
  }, []);

  const shipItems = useCallback(
    (ids: string[]) => setStatus(ids, "shipping"),
    [setStatus],
  );

  const getSellTotal = useCallback(
    (ids: string[]) => {
      const idSet = new Set(ids);
      return items
        .filter((i) => idSet.has(i.id) && i.status === "in_bag")
        .reduce((sum, i) => sum + i.sellPrice, 0);
    },
    [items],
  );

  const sellItems = useCallback(
    (ids: string[]) => {
      const idSet = new Set(ids);
      const credit = items
        .filter((i) => idSet.has(i.id) && i.status === "in_bag")
        .reduce((sum, i) => sum + i.sellPrice, 0);
      const now = new Date().toISOString();
      setItems((prev) =>
        prev.map((item) =>
          idSet.has(item.id) && item.status === "in_bag"
            ? { ...item, status: "sold" as const, soldAt: now }
            : item,
        ),
      );
      return credit;
    },
    [items],
  );

  const removeItems = useCallback((ids: string[]) => {
    setItems((prev) => prev.filter((i) => !ids.includes(i.id)));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const byStatus = useCallback(
    (status: BackpackStatus | "all") => {
      if (status === "all") return items;
      return items.filter((i) => i.status === status);
    },
    [items],
  );

  const inBagCount = useMemo(
    () => items.filter((i) => i.status === "in_bag").length,
    [items],
  );

  const shippingCount = useMemo(
    () => items.filter((i) => i.status === "shipping").length,
    [items],
  );

  const value = useMemo(
    () => ({
      items,
      ready,
      inBagCount,
      shippingCount,
      addFromDraws,
      setStatus,
      shipItems,
      sellItems,
      getSellTotal,
      removeItems,
      clear,
      byStatus,
    }),
    [
      items,
      ready,
      inBagCount,
      shippingCount,
      addFromDraws,
      setStatus,
      shipItems,
      sellItems,
      getSellTotal,
      removeItems,
      clear,
      byStatus,
    ],
  );

  return (
    <BackpackContext.Provider value={value}>{children}</BackpackContext.Provider>
  );
}

export function useBackpack() {
  const ctx = useContext(BackpackContext);
  if (!ctx) throw new Error("useBackpack must be used within BackpackProvider");
  return ctx;
}
