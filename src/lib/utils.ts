import clsx, { type ClassValue } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function formatTHB(amount: number, locale: "th" | "en" = "th") {
  return new Intl.NumberFormat(locale === "th" ? "th-TH" : "en-US", {
    style: "currency",
    currency: "THB",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(n: number, locale: "th" | "en" = "th") {
  return new Intl.NumberFormat(locale === "th" ? "th-TH" : "en-US").format(n);
}
