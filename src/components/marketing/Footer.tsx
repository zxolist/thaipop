"use client";

import Link from "next/link";
import { useLocale } from "@/contexts/LocaleContext";

export function MarketingFooter() {
  const { m } = useLocale();

  return (
    <footer className="footer-section border-t border-neutral-100 bg-neutral-50 px-6 pt-12 pb-28 md:pb-16">
      <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-3">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFE100] text-sm font-black">
              TP
            </span>
            <span className="text-xl font-black">ThaiPop</span>
          </div>
          <p className="text-sm leading-relaxed text-neutral-600">
            {m.tagline}
          </p>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-bold tracking-wide uppercase">
            {m.footer.contact}
          </h3>
          <ul className="space-y-2 text-sm text-neutral-600">
            <li>
              <a
                href={`mailto:${m.footer.email}`}
                className="hover:text-black"
              >
                {m.footer.email}
              </a>
            </li>
            <li>{m.footer.phone}</li>
            <li>Bangkok, Thailand</li>
          </ul>
        </div>

        <div>
          <h3 className="mb-3 text-sm font-bold tracking-wide uppercase">
            ThaiPop
          </h3>
          <ul className="space-y-2 text-sm text-neutral-600">
            <li>
              <Link href="/welcome" className="hover:text-black">
                {m.nav.home}
              </Link>
            </li>
            <li>
              <Link href="/welcome/about" className="hover:text-black">
                {m.nav.about}
              </Link>
            </li>
            <li>
              <Link href="/h5" className="hover:text-black">
                {m.nav.enter}
              </Link>
            </li>
            <li>
              <span className="cursor-default opacity-70">
                {m.footer.privacy}
              </span>
            </li>
            <li>
              <span className="cursor-default opacity-70">
                {m.footer.terms}
              </span>
            </li>
          </ul>
        </div>
      </div>

      <p className="mx-auto mt-12 max-w-5xl text-center text-xs text-neutral-400">
        {m.footer.rights}
      </p>
    </footer>
  );
}
