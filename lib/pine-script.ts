import { hasLevels, type ChartAnalysis, type ZoneKind } from "@/lib/analysis";
import { isLineZone } from "@/lib/chart-plan";

/* Génère un indicateur Pine Script v5 à coller dans l'éditeur TradingView.
   Aide visuelle uniquement : le script dessine des repères, il ne contient aucune stratégie ni aucun ordre. */

const num = (n: number) => {
  const s = Number(n.toFixed(5)).toString();
  return /[.e]/.test(s) ? s : `${s}.0`;
};

/** Texte sûr à l'intérieur d'une chaîne Pine. */
const text = (s: string) => s.replace(/["\\\r\n]/g, " ").replace(/\s+/g, " ").trim();

const ZONE_STYLE: Record<ZoneKind, { color: string; draw: "box" | "dashed" | "dotted" }> = {
  bullish_fvg: { color: "cUp", draw: "box" },
  bearish_fvg: { color: "cDown", draw: "box" },
  order_block: { color: "cGold", draw: "box" },
  buyside_liquidity: { color: "cCream", draw: "dashed" },
  sellside_liquidity: { color: "cGold", draw: "dotted" },
  mss: { color: "cCream", draw: "dashed" },
};

export function buildPineScript(a: ChartAnalysis): string | null {
  const plan = a.plan ?? null;
  const trade = hasLevels(a) ? { side: a.side, entry: a.entry!, stop: a.stop!, target: a.target! } : null;
  const zones = (plan?.zones ?? []).filter((z) => z.price_top != null && z.price_bottom != null);
  const path = plan?.projected_path ?? [];
  const pathReady = path.length >= 2 && path.every((p) => p.price != null);
  if (!trade && zones.length === 0) return null;

  const geo = plan?.geometry ?? null;
  const xNow = geo?.x_start ?? 700;
  const xStart = geo?.x_start ?? 700;
  const xEnd = geo?.x_end ?? 985;
  const name = text([a.instrument, a.timeframe].filter(Boolean).join(" ")).slice(0, 40);
  const title = name ? `Chartly · ${name}` : "Chartly";
  const rr = trade ? Math.round((Math.abs(trade.target - trade.entry) / Math.abs(trade.entry - trade.stop)) * 100) / 100 : null;

  const out: string[] = [];
  const push = (...lines: string[]) => out.push(...lines);

  push(
    "//@version=5",
    "// ─────────────────────────────────────────────────────────",
    `// ${title}`,
    "// Repères visuels générés par IA : aide à l'analyse uniquement.",
    "// Ce script ne passe AUCUN ordre. Vous gardez le contrôle total.",
    "// Positions horizontales approximatives : réglez l'échelle dans les paramètres.",
    "// ─────────────────────────────────────────────────────────",
    `indicator("${title}", overlay = true, max_boxes_count = 80, max_lines_count = 80, max_labels_count = 80)`,
    "",
    'showTrade = input.bool(true, "Trade box")',
    'showZones = input.bool(true, "Zones")',
    'showPath  = input.bool(true, "Projected path")',
    'barsPerScreen = input.int(100, "Échelle horizontale (barres par écran)", minval = 20, maxval = 500)',
    "",
    "cCream = #EDE3C8",
    "cGold  = #C8A962",
    "cUp    = #4ADE80",
    "cDown  = #F87171",
    "cInk   = #09090B",
    "",
    `float xNow = ${num(xNow)}`,
    "off(float x) => math.round((x - xNow) / 1000.0 * barsPerScreen)",
    "",
    "var array<box> boxes = array.new<box>()",
    "var array<line> lines = array.new<line>()",
    "var array<label> labels = array.new<label>()",
    "",
    "lineSolid(int x1, float y1, int x2, float y2, color c, int w) =>",
    "    line l = line.new(x1, y1, x2, y2, color = c, style = line.style_solid, width = w)",
    "    array.push(lines, l)",
    "    l",
    "lineDashed(int x1, float y1, int x2, float y2, color c, int w) =>",
    "    line l = line.new(x1, y1, x2, y2, color = c, style = line.style_dashed, width = w)",
    "    array.push(lines, l)",
    "    l",
    "lineDotted(int x1, float y1, int x2, float y2, color c, int w) =>",
    "    line l = line.new(x1, y1, x2, y2, color = c, style = line.style_dotted, width = w)",
    "    array.push(lines, l)",
    "    l",
    "zoneBox(int x1, float top, int x2, float bottom, color c) =>",
    "    box b = box.new(x1, top, x2, bottom, border_color = color.new(c, 30), bgcolor = color.new(c, 85))",
    "    array.push(boxes, b)",
    "    b",
    "tradeBox(int x1, float top, int x2, float bottom, color c) =>",
    "    box b = box.new(x1, top, x2, bottom, border_color = color.new(c, 100), bgcolor = color.new(c, 85))",
    "    array.push(boxes, b)",
    "    b",
    "tagLeft(int x, float y, string t, color bg) =>",
    "    label lb = label.new(x, y, t, style = label.style_label_left, color = bg, textcolor = cInk, size = size.small)",
    "    array.push(labels, lb)",
    "    lb",
    "tagRight(int x, float y, string t, color bg) =>",
    "    label lb = label.new(x, y, t, style = label.style_label_right, color = bg, textcolor = cInk, size = size.small)",
    "    array.push(labels, lb)",
    "    lb",
    "",
    "if barstate.islast",
    "    for b in boxes",
    "        box.delete(b)",
    "    array.clear(boxes)",
    "    for l in lines",
    "        line.delete(l)",
    "    array.clear(lines)",
    "    for lb in labels",
    "        label.delete(lb)",
    "    array.clear(labels)",
  );

  if (trade) {
    const long = trade.side === "Long";
    push(
      "",
      "    if showTrade",
      `        int tL = bar_index + off(${num(xStart)})`,
      `        int tR = bar_index + off(${num(xEnd)})`,
      `        tradeBox(tL, ${num(Math.max(trade.target, trade.entry))}, tR, ${num(Math.min(trade.target, trade.entry))}, cUp)`,
      `        tradeBox(tL, ${num(Math.max(trade.stop, trade.entry))}, tR, ${num(Math.min(trade.stop, trade.entry))}, cDown)`,
      `        lineSolid(tL, ${num(trade.entry)}, tR, ${num(trade.entry)}, cCream, 2)`,
      `        lineSolid(tL, ${num(trade.target)}, tR, ${num(trade.target)}, cUp, 1)`,
      `        lineSolid(tL, ${num(trade.stop)}, tR, ${num(trade.stop)}, cDown, 1)`,
      `        tagRight(tR, ${num(trade.target)}, "TP ${num(trade.target)}", cUp)`,
      `        tagRight(tR, ${num(trade.entry)}, "${long ? "LONG" : "SHORT"} · R:R ${rr} · Entry ${num(trade.entry)}", cCream)`,
      `        tagRight(tR, ${num(trade.stop)}, "SL ${num(trade.stop)}", cDown)`,
    );
  }

  if (zones.length > 0) {
    push("", "    if showZones");
    for (const z of zones) {
      const style = ZONE_STYLE[z.kind];
      const x1 = `bar_index + off(${num(z.box.x1)})`;
      const x2 = `bar_index + off(${num(z.box.x2)})`;
      const label = text(z.label) || z.kind;
      if (isLineZone(z.kind)) {
        const level = num(z.price_top ?? z.price_bottom!);
        push(
          `        ${style.draw === "dotted" ? "lineDotted" : "lineDashed"}(${x1}, ${level}, ${x2}, ${level}, ${style.color}, 1)`,
          `        tagRight(${x2}, ${level}, "${label}", ${style.color})`,
        );
      } else {
        push(
          `        zoneBox(${x1}, ${num(z.price_top!)}, ${x2}, ${num(z.price_bottom!)}, ${style.color})`,
          `        tagLeft(${x1}, ${num(z.price_top!)}, "${label}", ${style.color})`,
        );
      }
    }
  }

  if (pathReady) {
    push("", "    if showPath");
    for (let i = 0; i < path.length - 1; i++) {
      const [p, q] = [path[i], path[i + 1]];
      push(`        lineDotted(bar_index + off(${num(p.x)}), ${num(p.price!)}, bar_index + off(${num(q.x)}), ${num(q.price!)}, cCream, 2)`);
    }
    const end = path[path.length - 1];
    push(`        tagLeft(bar_index + off(${num(end.x)}), ${num(end.price!)}, "Projected Path", cCream)`);
  }

  return out.join("\n") + "\n";
}
