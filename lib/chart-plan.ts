import type { ChartAnalysis, ChartPlan, PathPoint, PlanGeometry, PlanZone, Side, ZoneKind } from "@/lib/analysis";

/* Aide visuelle uniquement : ce module ne fait que décrire un tracé. Il ne passe jamais d'ordre. */

export const ZONE_KINDS: ZoneKind[] = ["bullish_fvg", "bearish_fvg", "buyside_liquidity", "sellside_liquidity", "mss", "order_block"];

export const ZONE_LABELS: Record<ZoneKind, string> = {
  bullish_fvg: "Bullish FVG",
  bearish_fvg: "Bearish FVG",
  buyside_liquidity: "Buy-side Liquidity",
  sellside_liquidity: "Sell-side Liquidity",
  mss: "MSS",
  order_block: "Order block",
};

/** Zones dessinées comme une simple ligne (liquidité, cassure de structure). */
export const isLineZone = (kind: ZoneKind) => kind === "mss" || kind === "buyside_liquidity" || kind === "sellside_liquidity";

type RawZone = {
  kind?: string;
  label?: string;
  x_left?: number;
  x_right?: number;
  y_top?: number;
  y_bottom?: number;
  price_top?: number | null;
  price_bottom?: number | null;
};

/** Ce que renvoie Gemini pour le tracé (positions d'image de 0 à 1000). */
export type RawPlan = {
  entry_y?: number | null;
  stop_y?: number | null;
  target_y?: number | null;
  trade_x_start?: number | null;
  trade_x_end?: number | null;
  zones?: RawZone[];
  path?: { x?: number; y?: number }[];
};

const finite = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const clamp = (v: number) => Math.min(1000, Math.max(0, Math.round(v)));

/** Nombre de décimales cohérent avec le prix (même logique que `price()` du dashboard). */
const decimalsFor = (ref: number) => (Math.abs(ref) < 10 ? 4 : Math.abs(ref) < 10000 ? 2 : 0);
const roundTo = (value: number, ref: number) => {
  const f = 10 ** decimalsFor(ref);
  return Math.round(value * f) / f;
};

type Calibration = (y: number) => number;

/** Droite prix = a·y + b tracée entre stop et target, validée par la position de l'entrée. */
function calibrate(g: PlanGeometry, entry: number, stop: number, target: number): Calibration | null {
  const a = (target - stop) / (g.target_y - g.stop_y);
  if (!Number.isFinite(a) || a === 0) return null;
  const b = stop - a * g.stop_y;
  const predictedEntry = a * g.entry_y + b;
  if (Math.abs(predictedEntry - entry) > Math.abs(target - stop) * 0.15) return null;
  return (y) => a * y + b;
}

export function buildPlan(
  raw: RawPlan | null | undefined,
  trade: { side: Side; entry: number | null; stop: number | null; target: number | null },
): ChartPlan | null {
  const { side, entry, stop, target } = trade;
  const hasTrade = side !== "Aucun" && finite(entry) && finite(stop) && finite(target);

  let geometry: PlanGeometry | null = null;
  let toPrice: Calibration | null = null;

  if (hasTrade && raw && finite(raw.entry_y) && finite(raw.stop_y) && finite(raw.target_y)) {
    const [ey, sy, ty] = [clamp(raw.entry_y), clamp(raw.stop_y), clamp(raw.target_y)];
    // y croît vers le bas : un Long a son objectif au-dessus de l'entrée, son stop en dessous.
    const ordered = side === "Long" ? ty < ey && ey < sy : sy < ey && ey < ty;
    if (ordered) {
      let xs = clamp(finite(raw.trade_x_start) ? raw.trade_x_start : 700);
      let xe = clamp(finite(raw.trade_x_end) ? raw.trade_x_end : 985);
      xe = Math.max(xe, Math.min(1000, xs + 100));
      if (xe - xs < 100) xs = Math.max(0, xe - 100);
      geometry = { entry_y: ey, stop_y: sy, target_y: ty, x_start: xs, x_end: xe };
      toPrice = calibrate(geometry, entry, stop, target);
    }
  }

  const priceAt = (y: number) => (toPrice ? roundTo(toPrice(y), entry ?? 100) : null);

  const zones: PlanZone[] = [];
  for (const z of raw?.zones ?? []) {
    if (zones.length >= 6) break;
    const kind = ZONE_KINDS.find((k) => k === z.kind);
    if (!kind || !finite(z.x_left) || !finite(z.x_right) || !finite(z.y_top) || !finite(z.y_bottom)) continue;

    let x1 = clamp(Math.min(z.x_left, z.x_right));
    let x2 = clamp(Math.max(z.x_left, z.x_right));
    if (x2 - x1 < 20) {
      x2 = Math.min(1000, x1 + 60);
      if (x2 - x1 < 20) x1 = Math.max(0, x2 - 60);
    }
    let y1 = clamp(Math.min(z.y_top, z.y_bottom));
    let y2 = clamp(Math.max(z.y_top, z.y_bottom));
    if (isLineZone(kind)) {
      y1 = y2 = Math.round((y1 + y2) / 2);
    } else if (y2 - y1 < 8) {
      y2 = Math.min(1000, y1 + 8);
      if (y2 - y1 < 8) y1 = Math.max(0, y2 - 8);
    }

    let top = priceAt(y1);
    let bottom = priceAt(y2);
    if (top == null || bottom == null) {
      top = finite(z.price_top) ? z.price_top : null;
      bottom = finite(z.price_bottom) ? z.price_bottom : null;
      if (top != null && bottom != null && top < bottom) [top, bottom] = [bottom, top];
    }
    if (isLineZone(kind)) {
      const level = top ?? bottom;
      top = bottom = level;
    }

    const label = z.label?.trim().slice(0, 22) || ZONE_LABELS[kind];
    zones.push({ kind, label, price_top: top, price_bottom: bottom, box: { x1, y1, x2, y2 } });
  }

  let projected: PathPoint[] = [];
  if (geometry) {
    const points = (raw?.path ?? [])
      .filter((p): p is { x: number; y: number } => finite(p.x) && finite(p.y))
      .slice(0, 8)
      .map((p) => ({ x: clamp(p.x), y: clamp(p.y) }))
      .sort((a, b) => a.x - b.x);
    if (points.length >= 2) projected = points.map((p, index) => ({ index, x: p.x, y: p.y, price: priceAt(p.y) }));
  }

  if (!hasTrade && zones.length === 0) return null;

  return {
    direction: hasTrade ? (side === "Long" ? "LONG" : "SHORT") : null,
    entry: hasTrade ? entry : null,
    stop_loss: hasTrade ? stop : null,
    take_profit: hasTrade ? target : null,
    rr_ratio: hasTrade ? Math.round((Math.abs(target - entry) / Math.abs(entry - stop)) * 100) / 100 : null,
    geometry,
    zones,
    projected_path: projected,
  };
}

/** Il y a quelque chose à dessiner sur le graphique. */
export const canPushToChart = (a: Pick<ChartAnalysis, "plan">) => !!a.plan && (!!a.plan.geometry || a.plan.zones.length > 0);
