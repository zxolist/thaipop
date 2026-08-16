"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Backpack, House, LayoutGrid, User } from "lucide-react";
import { useLocale } from "@/contexts/LocaleContext";
import { useBackpack } from "@/contexts/BackpackContext";
import { cn } from "@/lib/utils";

export function BottomNav() {
  const pathname = usePathname();
  const { m } = useLocale();
  const { inBagCount } = useBackpack();

  const items = [
    { href: "/h5", label: m.h5.home, icon: House, exact: true },
    { href: "/h5/explore", label: m.h5.explore, icon: LayoutGrid },
    { href: "/h5/backpack", label: m.h5.backpack, icon: Backpack },
    { href: "/h5/profile", label: m.h5.me, icon: User },
  ];

  return (
    <nav className="pb-safe fixed right-0 bottom-0 left-0 z-50 border-t border-neutral-100 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-lg items-stretch justify-around">
        {items.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "relative flex flex-1 flex-col items-center justify-center gap-0.5 text-[10px] font-medium transition",
                active ? "text-neutral-900" : "text-neutral-400",
              )}
            >
              <span className="relative">
                <Icon
                  className={cn("h-5 w-5", active && "stroke-[2.5px]")}
                  strokeWidth={active ? 2.5 : 2}
                />
                {item.href === "/h5/backpack" && inBagCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold text-white">
                    {inBagCount > 99 ? "99+" : inBagCount}
                  </span>
                )}
              </span>
              <span className={cn(active && "font-bold")}>{item.label}</span>
              {active && (
                <span className="absolute top-0 h-0.5 w-8 rounded-full bg-[#FFE100]" />
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
