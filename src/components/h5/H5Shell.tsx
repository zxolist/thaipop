"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { BottomNav } from "@/components/h5/BottomNav";
import { cn } from "@/lib/utils";

export function H5Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const hideNav =
    pathname.startsWith("/h5/login") || pathname.startsWith("/h5/open");

  return (
    <div className="mx-auto min-h-dvh max-w-lg bg-white shadow-xl shadow-black/5">
      <div className={cn("min-h-dvh", !hideNav && "pb-20")}>{children}</div>
      {!hideNav && <BottomNav />}
    </div>
  );
}
