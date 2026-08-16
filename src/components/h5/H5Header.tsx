"use client";

import Link from "next/link";
import { Bell, Search, ShoppingBag } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { formatTHB } from "@/lib/utils";

export function H5Header({ title }: { title?: string }) {
  const { m, locale } = useLocale();
  const { user } = useAuth();
  const { count } = useCart();

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-100 bg-white/95 px-4 py-3 backdrop-blur-md">
      <div className="mx-auto flex max-w-lg items-center gap-3">
        <Link href="/h5" className="flex items-center gap-1.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFE100] text-xs font-black">
            TP
          </span>
          {!title && (
            <span className="text-base font-black tracking-tight">ThaiPop</span>
          )}
        </Link>
        {title && (
          <h1 className="flex-1 text-center text-sm font-bold">{title}</h1>
        )}
        <div className="ml-auto flex items-center gap-2">
          {user && (
            <>
              <span className="rounded-full bg-neutral-900 px-2 py-1 text-[10px] font-black text-[#FFE100]">
                Lv.{user.level ?? 1}
              </span>
              <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[11px] font-bold">
                {formatTHB(user.balance, locale)}
              </span>
            </>
          )}
          <Link
            href="/h5/cart"
            className="relative flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-neutral-600"
            aria-label={m.nav.cart}
          >
            <ShoppingBag className="h-4 w-4" />
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-rose-500 px-0.5 text-[8px] font-bold text-white">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Link>
          <Link
            href="/h5/explore"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-neutral-600"
            aria-label={m.h5.search}
          >
            <Search className="h-4 w-4" />
          </Link>
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-neutral-100 text-neutral-600"
            aria-label="Notifications"
          >
            <Bell className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
