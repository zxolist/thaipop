"use client";

import type { ReactNode } from "react";
import { AuthProvider } from "@/contexts/AuthContext";
import { BackpackProvider } from "@/contexts/BackpackContext";
import { CartProvider } from "@/contexts/CartContext";
import { LocaleProvider } from "@/contexts/LocaleContext";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <LocaleProvider>
      <AuthProvider>
        <CartProvider>
          <BackpackProvider>{children}</BackpackProvider>
        </CartProvider>
      </AuthProvider>
    </LocaleProvider>
  );
}
