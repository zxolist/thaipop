import type { Metadata, Viewport } from "next";
import { Noto_Sans_Thai, Outfit } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const noto = Noto_Sans_Thai({
  variable: "--font-noto",
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

const outfit = Outfit({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["600", "700", "800", "900"],
});

export const metadata: Metadata = {
  title: {
    default: "ThaiPop — Blind Box & Collectibles",
    template: "%s | ThaiPop",
  },
  description:
    "Discover authentic blind boxes, collectible cards, figures, and exclusive rewards. Join ThaiPop — Thailand’s trendy toy community.",
  metadataBase: new URL("https://thaipop.gg"),
  openGraph: {
    type: "website",
    siteName: "ThaiPop",
    title: "ThaiPop — Blind Box & Collectibles",
    description:
      "Discover authentic blind boxes, collectible cards, figures, and exclusive rewards.",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#FFE100",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className={`${noto.variable} ${outfit.variable} h-full`}>
      <body className="min-h-full bg-white font-sans text-foreground antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
