import type { AssetSymbol } from "@/types";

export const ASSETS: Record<AssetSymbol, { symbol: AssetSymbol; name: string }> = {
  BTC: { symbol: "BTC", name: "Bitcoin" },
  ETH: { symbol: "ETH", name: "Ethereum" },
  SOL: { symbol: "SOL", name: "Solana" },
  HYPE: { symbol: "HYPE", name: "Hyperliquid" },
  XRP: { symbol: "XRP", name: "XRP" },
};

export const ASSET_ORDER: AssetSymbol[] = ["BTC", "ETH", "SOL", "HYPE", "XRP"];
