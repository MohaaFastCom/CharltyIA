import type { Tier } from "@/lib/plans";

export type Bias = "Haussier" | "Baissier" | "Neutre";
export type Side = "Long" | "Short" | "Aucun";

/* ── Tracé sur le graphique ("Push to Chart") ──
   Positions d'image : entiers de 0 à 1000 sur l'image entière (x : 0 = gauche, 1000 = droite ; y : 0 = haut, 1000 = bas). */
export type ZoneKind = "bullish_fvg" | "bearish_fvg" | "buyside_liquidity" | "sellside_liquidity" | "mss" | "order_block";

export type PlanZone = {
  kind: ZoneKind;
  label: string;
  price_top: number | null;
  price_bottom: number | null;
  box: { x1: number; y1: number; x2: number; y2: number };
};

export type PathPoint = { index: number; x: number; y: number; price: number | null };

export type PlanGeometry = { entry_y: number; stop_y: number; target_y: number; x_start: number; x_end: number };

export type ChartPlan = {
  direction: "LONG" | "SHORT" | null;
  entry: number | null;
  stop_loss: number | null;
  take_profit: number | null;
  rr_ratio: number | null;
  geometry: PlanGeometry | null;
  zones: PlanZone[];
  projected_path: PathPoint[];
};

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
  plan?: ChartPlan | null;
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
