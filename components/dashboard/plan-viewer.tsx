"use client";

import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { motion, useReducedMotion } from "motion/react";
import { Check, Copy, Crosshair, RotateCcw, X } from "lucide-react";
import { ChartArt } from "@/components/shared/chart-art";
import type { ChartAnalysis, ChartPlan, ZoneKind } from "@/lib/analysis";
import { ZONE_LABELS, canPushToChart, isLineZone } from "@/lib/chart-plan";
import { buildPineScript } from "@/lib/pine-script";
import { cn } from "@/lib/utils";
import { formats, price } from "./data";

/* Aide visuelle à l'analyse uniquement. Rien ici ne passe d'ordre : le tracé est dessiné, jamais exécuté. */

const INK = "#09090B";
const CREAM = "#EDE3C8";
const GOLD = "#C8A962";
const UP = "#4ade80";
const DOWN = "#f87171";

const DISCLAIMER = "Aide visuelle à l'analyse uniquement : Chartly ne passe aucun ordre. Vous gardez le contrôle total.";

type Layers = { zones: boolean; trade: boolean; path: boolean };
const ALL_ON: Layers = { zones: true, trade: true, path: true };

const ZONE_COLOR: Record<ZoneKind, string> = {
  bullish_fvg: UP,
  bearish_fvg: DOWN,
  order_block: GOLD,
  buyside_liquidity: CREAM,
  sellside_liquidity: GOLD,
  mss: CREAM,
};
/** Noms courts utilisés sur petits écrans, pour garder le graphique lisible. */
const ZONE_SHORT: Record<ZoneKind, string> = {
  bullish_fvg: "Bull FVG",
  bearish_fvg: "Bear FVG",
  buyside_liquidity: "BSL",
  sellside_liquidity: "SSL",
  mss: "MSS",
  order_block: "OB",
};
const ZONE_DASH: Partial<Record<ZoneKind, string>> = { buyside_liquidity: "7 5", sellside_liquidity: "2 5", mss: "6 4", order_block: "5 4" };

/* ───────────── copie dans le presse-papiers ───────────── */

async function copyText(value: string) {
  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = value;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }
}

function useCopy(value: string | null) {
  const [state, setState] = useState<"idle" | "done" | "fail">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = async () => {
    if (!value) return;
    const ok = await copyText(value);
    setState(ok ? "done" : "fail");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState("idle"), 2400);
  };
  return { state, copy };
}

const pineLabel = (state: "idle" | "done" | "fail") => (state === "done" ? "Pine Script copié" : state === "fail" ? "Copie impossible" : "Copier Pine Script");

/* ───────────── boutons affichés dans l'analyse (Sheet) ───────────── */

export function PlanActions({ analysis, onPush }: { analysis: ChartAnalysis; onPush: () => void }) {
  const pine = useMemo(() => buildPineScript(analysis), [analysis]);
  const { state, copy } = useCopy(pine);
  const push = canPushToChart(analysis);
  if (!push && !pine) return null;

  return (
    <div className="grid gap-2.5">
      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" className="cb-btn" style={{ background: GOLD, color: INK, borderColor: GOLD }} disabled={!push} onClick={onPush}>
          <Crosshair size={15} aria-hidden="true" />
          Push to Chart
        </button>
        <button type="button" className="cb-btn" disabled={!pine} onClick={copy}>
          {state === "done" ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
          {pineLabel(state)}
        </button>
      </div>
      <p aria-live="polite" className="cb-faint text-[12px]">
        {state === "done" ? "Dans TradingView : éditeur Pine, coller, puis « Ajouter au graphique »." : DISCLAIMER}
      </p>
    </div>
  );
}

/* ───────────── calques SVG ───────────── */

type TagSpec = { key: string; layer: keyof Layers; text: string; x: number; y: number; align: "left" | "right"; fill: string };
type PlacedTag = TagSpec & { w: number; h: number };

/** Place les étiquettes en les écartant les unes des autres et en les gardant dans l'image. */
function layoutTags(specs: TagSpec[], fs: number, width: number, height: number): PlacedTag[] {
  const h = fs * 1.8;
  const placed: PlacedTag[] = [];
  for (const spec of specs) {
    const w = spec.text.length * fs * 0.6 + fs * 1.4;
    const x = Math.min(Math.max(2, spec.align === "left" ? spec.x : spec.x - w), Math.max(2, width - w - 2));
    let y = spec.y - h / 2;
    const clash = (yy: number) => placed.some((p) => x < p.x + p.w && x + w > p.x && yy < p.y + p.h && yy + h > p.y);
    for (const dy of [0, h, -h, 2 * h, -2 * h, 3 * h]) {
      if (!clash(y + dy)) {
        y += dy;
        break;
      }
    }
    y = Math.min(Math.max(2, y), Math.max(2, height - h - 2));
    placed.push({ ...spec, x, y, w, h });
  }
  return placed;
}

function smoothPath(points: { x: number; y: number }[]) {
  if (points.length < 2) return "";
  let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = [p1.x + (p2.x - p0.x) / 6, p1.y + (p2.y - p0.y) / 6];
    const c2 = [p2.x - (p3.x - p1.x) / 6, p2.y - (p3.y - p1.y) / 6];
    d += ` C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function Overlay({ plan, width, height, layers, animate }: { plan: ChartPlan; width: number; height: number; layers: Layers; animate: boolean }) {
  const clipId = useId().replace(/:/g, "");
  const X = (v: number) => (v / 1000) * width;
  const Y = (v: number) => (v / 1000) * height;
  const fs = Math.max(9, Math.min(13, width / 46));
  const th = fs * 1.8;
  const compact = width < 520;
  const g = plan.geometry;
  const long = plan.direction === "LONG";
  const fade = (on: boolean, delay: number) => ({
    opacity: on ? 1 : 0,
    transition: "opacity .35s ease",
    animation: animate ? `pv-in .7s ease ${delay}s both` : undefined,
  });

  const specs: TagSpec[] = [];
  const pathPoints = plan.projected_path.map((p) => ({ x: X(p.x), y: Y(p.y) }));

  if (g && plan.entry != null && plan.take_profit != null && plan.stop_loss != null) {
    const xs = X(g.x_start);
    const xe = X(g.x_end);
    specs.push(
      { key: "dir", layer: "trade", text: `${plan.direction}${plan.rr_ratio != null ? ` · R:R 1:${formats.ratio(plan.rr_ratio)}` : ""}`, x: xs + 4, y: Y(g.entry_y), align: "left", fill: long ? UP : DOWN },
      { key: "entry", layer: "trade", text: compact ? "Entry" : `Entry ${price(plan.entry)}`, x: xe - 4, y: Y(g.entry_y), align: "right", fill: CREAM },
      { key: "tp", layer: "trade", text: compact ? "Target" : `Target ${price(plan.take_profit)}`, x: xe - 4, y: Y(g.target_y) + (long ? th * 0.7 : -th * 0.7), align: "right", fill: UP },
      { key: "sl", layer: "trade", text: compact ? "Stop" : `Stop ${price(plan.stop_loss)}`, x: xe - 4, y: Y(g.stop_y) + (long ? -th * 0.7 : th * 0.7), align: "right", fill: DOWN },
    );
  }
  plan.zones.forEach((z, i) => {
    const line = isLineZone(z.kind);
    specs.push({
      key: `z${i}`,
      layer: "zones",
      text: compact ? ZONE_SHORT[z.kind] : z.label,
      x: line ? X(z.box.x2) : X(z.box.x1) + 4,
      y: line ? Y(z.box.y1) - th * 0.7 : Y(z.box.y1) + th * 0.7,
      align: line ? "right" : "left",
      fill: ZONE_COLOR[z.kind],
    });
  });
  if (pathPoints.length >= 2) {
    const last = pathPoints[pathPoints.length - 1];
    specs.push({ key: "path", layer: "path", text: compact ? "Path" : "Projected Path", x: last.x - 8, y: last.y - th * 1.1, align: "right", fill: CREAM });
  }
  const tags = layoutTags(specs, fs, width, height);
  const tagsFor = (layer: keyof Layers) =>
    tags
      .filter((t) => t.layer === layer)
      .map((t) => (
        <g key={t.key}>
          <rect x={t.x} y={t.y} width={t.w} height={t.h} rx={t.h / 3.2} fill={t.fill} />
          <text x={t.x + t.w / 2} y={t.y + t.h / 2} textAnchor="middle" dominantBaseline="central" fontSize={fs} fontWeight={650} fill={INK} style={{ fontFamily: "inherit" }}>
            {t.text}
          </text>
        </g>
      ));

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="pointer-events-none absolute inset-0"
      role="img"
      aria-label="Tracé de l'analyse sur le graphique : zones, boîte de trade et trajectoire projetée"
    >
      <style>{"@keyframes pv-in{from{opacity:0}to{opacity:1}}"}</style>

      {/* Zones */}
      <g style={fade(layers.zones, 0.1)}>
        {plan.zones.map((z, i) => {
          const color = ZONE_COLOR[z.kind];
          const dash = ZONE_DASH[z.kind];
          return isLineZone(z.kind) ? (
            <line key={i} x1={X(z.box.x1)} x2={X(z.box.x2)} y1={Y(z.box.y1)} y2={Y(z.box.y1)} stroke={color} strokeWidth={1.6} strokeDasharray={dash} strokeLinecap="round" />
          ) : (
            <rect key={i} x={X(z.box.x1)} y={Y(z.box.y1)} width={X(z.box.x2) - X(z.box.x1)} height={Y(z.box.y2) - Y(z.box.y1)} rx={3} fill={color} fillOpacity={0.16} stroke={color} strokeOpacity={0.8} strokeWidth={1.2} strokeDasharray={dash} />
          );
        })}
        {tagsFor("zones")}
      </g>

      {/* Trade box */}
      {g && (
        <g style={fade(layers.trade, 0.45)}>
          <rect x={X(g.x_start)} y={Math.min(Y(g.target_y), Y(g.entry_y))} width={X(g.x_end) - X(g.x_start)} height={Math.abs(Y(g.entry_y) - Y(g.target_y))} fill={UP} fillOpacity={0.14} />
          <rect x={X(g.x_start)} y={Math.min(Y(g.stop_y), Y(g.entry_y))} width={X(g.x_end) - X(g.x_start)} height={Math.abs(Y(g.stop_y) - Y(g.entry_y))} fill={DOWN} fillOpacity={0.17} />
          <line x1={X(g.x_start)} x2={X(g.x_end)} y1={Y(g.target_y)} y2={Y(g.target_y)} stroke={UP} strokeWidth={1.5} />
          <line x1={X(g.x_start)} x2={X(g.x_end)} y1={Y(g.stop_y)} y2={Y(g.stop_y)} stroke={DOWN} strokeWidth={1.5} />
          <line x1={X(g.x_start)} x2={X(g.x_end)} y1={Y(g.entry_y)} y2={Y(g.entry_y)} stroke={CREAM} strokeWidth={1.9} />
          {tagsFor("trade")}
        </g>
      )}

      {/* Projected Path */}
      {pathPoints.length >= 2 && (
        <g style={{ opacity: layers.path ? 1 : 0, transition: "opacity .35s ease" }}>
          <clipPath id={clipId}>
            <motion.rect x={0} y={0} height={height} initial={{ width: animate ? 0 : width }} animate={{ width }} transition={{ duration: 1.5, delay: 0.9, ease: "easeInOut" }} />
          </clipPath>
          <g clipPath={`url(#${clipId})`}>
            <path d={smoothPath(pathPoints)} fill="none" stroke={CREAM} strokeWidth={2.6} strokeLinecap="round" strokeDasharray="0.5 7" />
            <circle cx={pathPoints[pathPoints.length - 1].x} cy={pathPoints[pathPoints.length - 1].y} r={4.5} fill={CREAM} />
          </g>
          <g style={{ animation: animate ? "pv-in .6s ease 2.2s both" : undefined }}>{tagsFor("path")}</g>
        </g>
      )}
    </svg>
  );
}

/* ───────────── écran Push to Chart ───────────── */

function Toggle({ on, disabled, onClick, children }: { on: boolean; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "rounded-full border px-3.5 py-2 text-[13px] font-medium transition-colors disabled:pointer-events-none disabled:opacity-35",
        on ? "border-[#C8A962] bg-[#C8A962]/18 text-[#EDE3C8]" : "border-[#EDE3C8]/18 text-[#EDE3C8]/55 hover:text-[#EDE3C8]",
      )}
    >
      {children}
    </button>
  );
}

function levelCards(plan: ChartPlan) {
  return [
    { label: "Entry", value: price(plan.entry ?? 0), color: CREAM },
    { label: "Stop", value: price(plan.stop_loss ?? 0), color: DOWN },
    { label: "Target", value: price(plan.take_profit ?? 0), color: UP },
  ];
}

function Dialog({ onClose, analysis, plan, imageUrl }: { onClose: () => void; analysis: ChartAnalysis; plan: ChartPlan; imageUrl: string | null }) {
  const reduce = useReducedMotion() ?? false;
  const [drawn, setDrawn] = useState(true);
  const [layers, setLayers] = useState<Layers>(ALL_ON);
  const [size, setSize] = useState({ w: 0, h: 0 });
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  const pine = useMemo(() => buildPineScript(analysis), [analysis]);
  const { state, copy } = useCopy(pine);

  useEffect(() => {
    onCloseRef.current = onClose;
  });

  // Échap, piège à focus, verrou du défilement
  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        onCloseRef.current();
      } else if (event.key === "Tab" && dialogRef.current) {
        const items = [...dialogRef.current.querySelectorAll<HTMLElement>("button:not([disabled]), [href], [tabindex]:not([tabindex='-1'])")];
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, []);

  // Taille réelle du graphique affiché : le tracé est dessiné en pixels, donc net à toutes les tailles
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setSize({ w: Math.round(entry.contentRect.width), h: Math.round(entry.contentRect.height) }));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const has = { zones: plan.zones.length > 0, trade: !!plan.geometry, path: plan.projected_path.length >= 2 };
  const kinds = [...new Set(plan.zones.map((z) => z.kind))];
  const title = [analysis.instrument, analysis.timeframe].filter(Boolean).join(" · ") || "Analyse";
  const toggle = (key: keyof Layers) => setLayers((current) => ({ ...current, [key]: !current[key] }));
  const reset = () => {
    setDrawn(false);
    setLayers(ALL_ON);
  };

  return (
    <div className="fixed inset-0 z-[300]" role="presentation">
      <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Graphique tracé : ${title}`}
        className="absolute inset-0 flex flex-col overflow-hidden bg-[#09090B] text-[#EDE3C8] sm:inset-4 sm:rounded-3xl sm:border sm:border-[#EDE3C8]/15 lg:inset-8"
      >
        <header className="flex items-center justify-between gap-3 border-b border-[#EDE3C8]/12 px-4 py-3 sm:px-6">
          <div className="min-w-0">
            <p className="truncate text-[15px] font-semibold">{title}</p>
            <p className="text-xs text-[#EDE3C8]/55">Push to Chart · tracé généré par IA</p>
          </div>
          <button ref={closeRef} type="button" aria-label="Fermer" onClick={onClose} className="grid size-9 shrink-0 place-items-center rounded-full border border-[#EDE3C8]/18 transition-colors hover:bg-[#EDE3C8]/10">
            <X size={17} aria-hidden="true" />
          </button>
        </header>

        <div className="grid min-h-0 flex-1 overflow-y-auto lg:grid-cols-[minmax(0,1.7fr)_minmax(320px,1fr)] lg:overflow-hidden">
          {/* graphique */}
          <div className="grid place-items-center bg-[#050506] p-3 sm:p-5 lg:overflow-auto">
            <div ref={stageRef} className={cn("relative overflow-hidden rounded-xl", imageUrl ? "inline-block max-w-full leading-[0]" : "block w-full max-w-4xl")}>
              {imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageUrl} alt="Graphique analysé" draggable={false} className="block h-auto max-h-[62dvh] w-auto max-w-full select-none lg:max-h-[calc(100dvh-11rem)]" />
              ) : (
                <div className="aspect-[16/9] w-full bg-[#090807]">
                  <ChartArt layers={[]} className="h-full w-full" />
                </div>
              )}
              {drawn && size.w > 0 && <Overlay plan={plan} width={size.w} height={size.h} layers={layers} animate={!reduce} />}
            </div>
          </div>

          {/* analyse */}
          <aside className="grid content-start gap-5 border-t border-[#EDE3C8]/12 p-4 sm:p-6 lg:overflow-y-auto lg:border-l lg:border-t-0">
            {plan.direction && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full px-3 py-1 text-[12.5px] font-bold" style={{ background: plan.direction === "LONG" ? UP : DOWN, color: INK }}>{plan.direction}</span>
                {plan.rr_ratio != null && <span className="rounded-full border border-[#EDE3C8]/22 px-3 py-1 text-[12.5px] font-semibold">R:R 1 : {formats.ratio(plan.rr_ratio)}</span>}
              </div>
            )}

            {plan.entry != null && plan.stop_loss != null && plan.take_profit != null && (
              <dl className="m-0 grid grid-cols-3 gap-2">
                {levelCards(plan).map((card) => (
                  <div key={card.label} className="grid gap-0.5 rounded-2xl border border-[#EDE3C8]/12 bg-[#EDE3C8]/[0.04] px-3 py-2.5">
                    <dt className="text-[11.5px] text-[#EDE3C8]/55">{card.label}</dt>
                    <dd className="m-0 text-[14px] font-semibold" style={{ color: card.color }}>{card.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            {analysis.summary && <p className="m-0 text-[14px] leading-relaxed text-[#EDE3C8]/75">{analysis.summary}</p>}

            <div className="grid gap-2.5">
              <p className="m-0 text-[12.5px] font-semibold text-[#EDE3C8]/60">Calques</p>
              <div className="flex flex-wrap gap-2">
                <Toggle on={drawn && layers.zones} disabled={!drawn || !has.zones} onClick={() => toggle("zones")}>Zones{has.zones ? ` (${plan.zones.length})` : ""}</Toggle>
                <Toggle on={drawn && layers.trade} disabled={!drawn || !has.trade} onClick={() => toggle("trade")}>Trade Box</Toggle>
                <Toggle on={drawn && layers.path} disabled={!drawn || !has.path} onClick={() => toggle("path")}>Projected Path</Toggle>
              </div>
              {kinds.length > 0 && (
                <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-1.5 p-0 text-[12px] text-[#EDE3C8]/60">
                  {kinds.map((kind) => (
                    <li key={kind} className="flex items-center gap-1.5">
                      <span aria-hidden="true" className="size-2.5 rounded-[3px]" style={{ background: ZONE_COLOR[kind] }} />
                      {ZONE_LABELS[kind]}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="grid gap-2">
              {drawn ? (
                <button type="button" onClick={reset} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#EDE3C8]/22 px-5 text-[13.5px] font-semibold transition-colors hover:bg-[#EDE3C8]/10">
                  <RotateCcw size={15} aria-hidden="true" />
                  Réinitialiser le tracé
                </button>
              ) : (
                <button type="button" onClick={() => setDrawn(true)} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-[13.5px] font-bold" style={{ background: GOLD, color: INK }}>
                  <Crosshair size={15} aria-hidden="true" />
                  Push to Chart
                </button>
              )}
              <button type="button" disabled={!pine} onClick={copy} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[#C8A962]/60 px-5 text-[13.5px] font-semibold text-[#C8A962] transition-colors hover:bg-[#C8A962]/12 disabled:opacity-40">
                {state === "done" ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
                {pineLabel(state)}
              </button>
              <p aria-live="polite" className="m-0 text-[12px] text-[#EDE3C8]/50">
                {state === "done" ? "Dans TradingView : éditeur Pine, coller, puis « Ajouter au graphique »." : "Colle le script dans l'éditeur Pine de TradingView pour reporter ces repères sur ton graphique."}
              </p>
            </div>

            {analysis.risks.length > 0 && (
              <div className="grid gap-1.5">
                <p className="m-0 text-[12.5px] font-semibold text-[#EDE3C8]/60">Points de vigilance</p>
                <ul className="m-0 grid list-disc gap-1 pl-5 text-[13px] text-[#EDE3C8]/70">
                  {analysis.risks.map((risk) => <li key={risk}>{risk}</li>)}
                </ul>
              </div>
            )}

            <p className="m-0 border-t border-[#EDE3C8]/10 pt-4 text-[11.5px] leading-relaxed text-[#EDE3C8]/45">
              {DISCLAIMER} Les positions tracées sont des estimations de l&apos;IA à partir de la capture : vérifiez-les sur votre graphique.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}

export function PlanViewer({ open, onClose, analysis, imageUrl }: { open: boolean; onClose: () => void; analysis: ChartAnalysis; imageUrl: string | null }) {
  if (!open || !analysis.plan || !canPushToChart(analysis)) return null;
  return createPortal(<Dialog onClose={onClose} analysis={analysis} plan={analysis.plan} imageUrl={imageUrl} />, document.body);
}
