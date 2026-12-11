import type { Tier } from "@/lib/plans";

export type Bias = "Haussier" | "Baissier" | "Neutre";
export type Side = "Long" | "Short" | "Aucun";

export type ChartAnalysis = {
  instrument: string | null;
  timeframe: string | null;
  bias: Bias;
  side: Side;
  structure: string;
  liquidity: string;
  zone: string;
  probability: number;
  confidence: "Faible" | "Moyenne" | "Élevée";
  entry: number | null;
  stop: number | null;
  target: number | null;
  summary: string;
  risks: string[];
};

export type UsageInfo = {
  tier: Tier;
  used: number;
  limit: number;
  remaining: number;
  window: "day" | "month";
};

export type AccountUser = { id: string; email: string | null; name: string | null };

export type AccountResponse = { user: AccountUser | null; usage: UsageInfo };

export const hasLevels = (a: ChartAnalysis) => a.side !== "Aucun" && a.entry != null && a.stop != null && a.target != null;
