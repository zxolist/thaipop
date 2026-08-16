"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Backpack,
  ChevronRight,
  Gift,
  LogOut,
  MapPin,
  Package,
  Settings,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import { H5Header } from "@/components/h5/H5Header";
import { useLocale } from "@/contexts/LocaleContext";
import { useAuth } from "@/contexts/AuthContext";
import { useBackpack } from "@/contexts/BackpackContext";
import { BAHT_PER_EXP } from "@/lib/levels";
import { formatTHB, formatNumber } from "@/lib/utils";

export default function ProfilePage() {
  const { m, locale, toggleLocale } = useLocale();
  const { user, logout, levelProgress } = useAuth();
  const { inBagCount } = useBackpack();
  const router = useRouter();

  const menu = [
    {
      icon: Backpack,
      label: m.h5.backpack,
      href: "/h5/backpack",
      badge: inBagCount,
    },
    { icon: ShoppingBag, label: m.nav.cart, href: "/h5/cart" },
    { icon: Package, label: m.h5.orders, href: "/h5/backpack?tab=shipping" },
    { icon: Wallet, label: m.h5.wallet, href: "#" },
    { icon: Gift, label: m.h5.invite, href: "#" },
    { icon: MapPin, label: m.h5.shippingAddr, href: "#" },
    { icon: Settings, label: m.h5.settings, href: "#" },
  ];

  return (
    <div className="bg-surface min-h-dvh">
      <H5Header title={m.nav.profile} />

      <div className="p-4">
        <div className="rounded-3xl bg-gradient-to-br from-neutral-900 to-neutral-800 p-5 text-white shadow-lg">
          {user ? (
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#FFE100] text-3xl">
                {user.avatar ?? "😎"}
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="truncate text-lg font-black">{user.name}</h2>
                <p className="truncate text-xs text-white/60">{user.email}</p>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black">{m.h5.guest}</h2>
                <p className="text-xs text-white/60">{m.h5.loginHint}</p>
              </div>
              <Link
                href="/h5/login"
                className="rounded-full bg-[#FFE100] px-4 py-2 text-xs font-bold text-black"
              >
                {m.nav.login}
              </Link>
            </div>
          )}

          {user && (
            <>
              <div className="mt-5 grid grid-cols-3 gap-2">
                <div className="rounded-2xl bg-white/10 p-3">
                  <div className="text-[10px] text-white/60">{m.h5.balance}</div>
                  <div className="text-sm font-black text-[#FFE100]">
                    {formatTHB(user.balance, locale)}
                  </div>
                </div>
                <div className="rounded-2xl bg-white/10 p-3">
                  <div className="text-[10px] text-white/60">{m.h5.points}</div>
                  <div className="text-sm font-black">
                    {formatNumber(user.points, locale)}
                  </div>
                </div>
                <div className="rounded-2xl bg-white/10 p-3">
                  <div className="text-[10px] text-white/60">{m.h5.level}</div>
                  <div className="text-sm font-black text-emerald-400">
                    Lv.{user.level ?? 1}
                  </div>
                </div>
              </div>
              {levelProgress && (
                <div className="mt-3 rounded-2xl bg-white/5 p-3">
                  <div className="mb-1.5 flex justify-between text-[10px] font-bold text-white/60">
                    <span>
                      {m.h5.exp} {levelProgress.exp}/{levelProgress.expNeeded}
                    </span>
                    <span>฿{BAHT_PER_EXP} = 1 EXP</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#FFE100] to-emerald-400 transition-all"
                      style={{ width: `${levelProgress.percent}%` }}
                    />
                  </div>
                  <p className="mt-2 text-[10px] leading-relaxed text-white/45">
                    {m.h5.expHint}
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl bg-white shadow-sm">
          <button
            type="button"
            onClick={toggleLocale}
            className="flex w-full items-center gap-3 border-b border-neutral-50 px-4 py-3.5 text-left active:bg-neutral-50"
          >
            <span className="text-lg">{locale === "th" ? "🇹🇭" : "🇬🇧"}</span>
            <span className="flex-1 text-sm font-semibold">
              {m.h5.language}
            </span>
            <span className="text-xs font-bold text-neutral-400">
              {locale === "th" ? "ไทย" : "English"}
            </span>
            <ChevronRight className="h-4 w-4 text-neutral-300" />
          </button>

          {menu.map((item) =>
            item.href.startsWith("#") ? (
              <button
                key={item.label}
                type="button"
                className="flex w-full items-center gap-3 border-b border-neutral-50 px-4 py-3.5 text-left last:border-0 active:bg-neutral-50"
              >
                <item.icon className="h-5 w-5 text-neutral-500" />
                <span className="flex-1 text-sm font-semibold">{item.label}</span>
                <ChevronRight className="h-4 w-4 text-neutral-300" />
              </button>
            ) : (
              <Link
                key={item.label}
                href={item.href}
                className="flex w-full items-center gap-3 border-b border-neutral-50 px-4 py-3.5 text-left last:border-0 active:bg-neutral-50"
              >
                <item.icon className="h-5 w-5 text-neutral-500" />
                <span className="flex-1 text-sm font-semibold">{item.label}</span>
                {"badge" in item && item.badge && item.badge > 0 ? (
                  <span className="rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    {item.badge}
                  </span>
                ) : null}
                <ChevronRight className="h-4 w-4 text-neutral-300" />
              </Link>
            ),
          )}
        </div>

        {user && (
          <button
            type="button"
            onClick={() => {
              logout();
              router.push("/h5");
            }}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-white py-3.5 text-sm font-bold text-rose-500 shadow-sm"
          >
            <LogOut className="h-4 w-4" />
            {m.nav.logout}
          </button>
        )}

        <div className="mt-6 text-center">
          <Link
            href="/welcome"
            className="text-xs font-semibold text-neutral-400 underline"
          >
            ThaiPop.com marketing site
          </Link>
        </div>
      </div>
    </div>
  );
}
