import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import type { SearchEntry } from "@/components/SearchDialog";
import { ASSET_ORDER, ASSETS } from "@/data/assets";
import { formatDate, formatPrice, plural } from "@/lib/format";
import { latestPrice } from "@/lib/prices";
import { getPeople, getViews } from "@/lib/repository";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "SIGHTEN: remember who saw it first", template: "%s | SIGHTEN" },
  description: "A public record of crypto predictions: who made them, when, what the original said, and how they turned out.",
};

export const viewport: Viewport = { themeColor: "#121210", colorScheme: "dark" };

const SUGGESTED = ["burniske-sol-2022", "draper-btc-10k-2014", "saylor-btc-2013"];

function searchEntries(): SearchEntry[] {
  const views = getViews();
  return [
    ...getPeople().map((p, i): SearchEntry => ({
      id: p.slug, group: "People", title: p.name, detail: p.handle ? `@${p.handle}` : p.identity, href: `/people/${p.slug}`,
      text: `${p.name} ${p.handle ?? ""} ${p.identity}`.toLowerCase(), person: { name: p.name, image: p.image }, suggested: i < 3,
    })),
    ...ASSET_ORDER.map((symbol): SearchEntry => {
      const n = views.filter((v) => v.asset === symbol).length;
      return {
        id: symbol, group: "Assets", title: ASSETS[symbol].name, detail: `${formatPrice(latestPrice(symbol))}, ${plural(n, "prediction")}`, href: `/predictions?asset=${symbol}`,
        text: `${symbol} ${ASSETS[symbol].name}`.toLowerCase(), symbol, suggested: true,
      };
    }),
    ...views.map((v): SearchEntry => ({
      id: v.id, group: "Predictions", title: v.title, detail: formatDate(v.publishedAt), href: `/predictions/${v.id}`,
      text: `${v.title} ${v.excerpt ?? ""} ${v.person.name} ${v.person.handle ?? ""} ${v.asset} ${v.assetName} ${v.publishedAt.slice(0, 4)}`.toLowerCase(), symbol: v.asset, suggested: SUGGESTED.includes(v.id),
    })),
  ];
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <MotionConfig reducedMotion="user">
          <Header entries={searchEntries()} />
          <main id="main" className="flex-1">{children}</main>
          <Footer />
        </MotionConfig>
      </body>
    </html>
  );
}
