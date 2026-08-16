"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "@/contexts/LocaleContext";
import { cn } from "@/lib/utils";

export function MarketingHeader() {
  const { m, locale, toggleLocale } = useLocale();
  const pathname = usePathname();

  const links = [
    { href: "/welcome", label: m.nav.home },
    { href: "/welcome/about", label: m.nav.about },
  ];

  return (
    <header className="fixed top-0 right-0 left-0 z-50 flex h-14 items-center justify-end border-b border-gray-100 bg-white/90 px-4 backdrop-blur-md md:px-6">
      <Link
        href="/welcome"
        className="absolute top-1/2 left-4 flex -translate-y-1/2 items-center gap-2 md:left-6"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#FFE100] text-sm font-black text-black shadow-sm">
          TP
        </span>
        <span className="text-lg font-black tracking-tight">ThaiPop</span>
      </Link>

      <nav className="flex items-center gap-4 text-sm font-medium md:gap-6">
        {links.map((link) => {
          const active =
            pathname === link.href ||
            (link.href !== "/welcome" && pathname.startsWith(link.href));
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "relative transition-all active:scale-95 hover:text-black",
                active
                  ? "font-bold after:absolute after:bottom-[-6px] after:left-1/2 after:h-1 after:w-8 after:-translate-x-1/2 after:rounded-full after:bg-[#FFE100]"
                  : "text-neutral-600",
              )}
            >
              {link.label}
            </Link>
          );
        })}

        <button
          type="button"
          onClick={toggleLocale}
          className="flex h-8 items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-2.5 text-xs font-semibold transition active:scale-95 hover:border-neutral-300"
          aria-label="Switch language"
        >
          <span>{locale === "th" ? "🇹🇭" : "🇬🇧"}</span>
          <span>{locale === "th" ? "TH" : "EN"}</span>
        </button>

        <Link
          href="/h5"
          className="hidden rounded-lg bg-[#FFE100] px-3 py-1.5 text-xs font-bold text-black shadow-sm transition hover:bg-[#F0D200] active:scale-95 sm:inline-flex"
        >
          {m.nav.enter}
        </Link>
      </nav>
    </header>
  );
}
