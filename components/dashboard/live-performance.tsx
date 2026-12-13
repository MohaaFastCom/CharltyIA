"use client";

import { useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { motion } from "motion/react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { signedR, summarize, totalR, type ClosedTrade } from "@/lib/trade-result";
import { BACK, Count, EXPO, IN_OUT, InfoDot, Land, num, pct1, ratio2, useSize } from "./kit";
import { ResultBadge } from "./result-badge";

/* Performance réelle : calculée uniquement à partir des setups clôturés de l'utilisateur, en R. */

function niceTicks(min: number, max: number) {
  const lo0 = Math.min(0, min);
  const hi0 = Math.max(0, max);
  const range = Math.max(hi0 - lo0, 1);
  const step = [0.5, 1, 2, 5, 10, 20, 50, 100, 200, 500].find((s) => range / s <= 5) ?? 1000;
  const lo = Math.floor(lo0 / step) * step;
  let hi = Math.ceil(hi0 / step) * step;
  if (hi === lo) hi = lo + step;
  const ticks: number[] = [];
  for (let t = lo; t <= hi + 1e-9; t += step) ticks.push(Math.round(t * 100) / 100);
  return { lo, hi, ticks };
}

const tickR = (n: number) => (n === 0 ? "0 R" : `${signedR(n)} R`);

function CumulativeChart({ curve, trades }: { curve: { index: number; id: string; cumulative: number }[]; trades: ClosedTrade[] }) {
  const [ref, size] = useSize<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const W = size.w || 480;
  const H = 230;
  const padL = 54;
  const padR = 16;
  const padT = 14;
  const padB = 28;
  const last = curve.length - 1;
  const values = curve.map((c) => c.cumulative);
  const { lo, hi, ticks } = niceTicks(Math.min(...values), Math.max(...values));
  const x = (i: number) => padL + (i * (W - padL - padR)) / Math.max(1, last);
  const y = (v: number) => padT + ((hi - v) / (hi - lo)) * (H - padT - padB);
  const at = hover ?? last;
  const color = (values[last] ?? 0) >= 0 ? "var(--cb-up)" : "var(--cb-down)";
  const every = Math.max(1, Math.ceil(last / 6));
  const labelAt = (i: number) => (i === 0 ? "Départ" : `#${i}`);
  const showLabel = (i: number) => i === 0 || i === last || (i % every === 0 && last - i >= every * 0.6);
  const path = curve.map((c, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(c.cumulative).toFixed(1)}`).join(" ");
  const move = (clientX: number) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return;
    const i = Math.round(((clientX - box.left - padL) / (W - padL - padR)) * last);
    setHover(Math.max(0, Math.min(last, i)));
  };
  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    setHover(Math.max(0, Math.min(last, at + step)));
  };
  const left = Math.max(0, Math.min(W - 172, x(at) - 86));
  const trade = at > 0 ? trades[at - 1] : undefined;
  const summary = `${labelAt(at)} : ${totalR(values[at] ?? 0)}${trade ? ` (${trade.name}, ${signedR(trade.realizedR)} R)` : ""}`;

  return (
    <div
      ref={ref}
      className="relative outline-offset-4"
      role="group"
      tabIndex={0}
      aria-label="Évolution du PnL cumulé en R. Utilisez les flèches pour lire chaque trade."
      onPointerMove={(e) => { if (e.pointerType === "mouse") move(e.clientX); }}
      onPointerLeave={() => setHover(null)}
      onKeyDown={onKey}
      onBlur={() => setHover(null)}
    >
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="block overflow-visible" aria-hidden="true">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} stroke="var(--cb-line-2)" strokeDasharray={t === 0 ? undefined : "4 4"} />
            <text x={padL - 10} y={y(t) + 4} textAnchor="end" fontSize={11} fill="var(--cb-faint)">{tickR(t)}</text>
          </g>
        ))}
        {curve.map((c, i) => showLabel(i) && (
          <text key={c.index} x={x(i)} y={H - 6} textAnchor="middle" fontSize={11} fill={i === at ? "var(--cb-text)" : "var(--cb-faint)"} fontWeight={i === at ? 600 : 500}>{labelAt(i)}</text>
        ))}
        {hover !== null && <line x1={x(at)} x2={x(at)} y1={padT} y2={H - padB} stroke="var(--cb-line-2)" />}
        <motion.path d={`${path} L${x(last)} ${y(0)} L${x(0)} ${y(0)} Z`} fill={color} fillOpacity={0.1} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.9 }} />
        <motion.path d={path} fill="none" stroke={color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: IN_OUT, delay: 0.2 }} />
        <circle cx={x(at)} cy={y(values[at] ?? 0)} r={4.5} fill={color} stroke="var(--cb-surface)" strokeWidth={2} />
      </svg>
      <motion.div className="cb-tip pointer-events-none absolute top-0 z-[3] w-[172px] rounded-xl px-3 py-2.5 text-xs" initial={false} animate={{ x: left, opacity: hover !== null ? 1 : 0 }} transition={{ duration: 0.25, ease: BACK }} aria-hidden="true">
        <p className="mb-[7px] truncate font-semibold">{trade ? `${labelAt(at)} · ${trade.name}` : labelAt(at)}</p>
        <dl className="m-0 grid gap-1">
          <div className="flex items-center justify-between gap-3"><dt className="opacity-70">Cumul</dt><dd className="m-0 font-semibold">{totalR(values[at] ?? 0)}</dd></div>
          {trade && <div className="flex items-center justify-between gap-3"><dt className="opacity-70">Ce trade</dt><dd className="m-0 font-semibold">{signedR(trade.realizedR)} R</dd></div>}
        </dl>
      </motion.div>
      <p className="sr-only" aria-live="polite">{summary}.</p>
      <table className="sr-only">
        <caption>PnL cumulé en R après chaque trade</caption>
        <thead><tr><th scope="col">Trade</th><th scope="col">PnL cumulé</th></tr></thead>
        <tbody>{curve.map((c, i) => <tr key={c.index}><th scope="row">{labelAt(i)}</th><td>{totalR(c.cumulative)}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

function Th({ children, right = false, hide = "" }: { children: string; right?: boolean; hide?: string }) {
  return <th scope="col" className={`whitespace-nowrap border-b border-[var(--cb-line)] px-3.5 py-2.5 font-semibold first:pl-5 last:pr-5 ${right ? "text-right" : ""} ${hide}`}>{children}</th>;
}

/** `trades` : du plus ancien au plus récent (voir `closedTrades`). */
export function LivePerformance({ trades }: { trades: ClosedTrade[] }) {
  const stats = summarize(trades);
  const recent = [...trades].reverse().slice(0, 10);
  const tiles = [
    { label: "Winrate", value: stats.winrate, f: pct1, meta: `${num(stats.wins)} gagné${stats.wins > 1 ? "s" : ""} sur ${num(stats.total)}` },
    { label: "PnL cumulé", value: stats.totalR, f: totalR, meta: "Somme des R réalisés" },
    { label: "Trades exécutés", value: stats.total, f: num, meta: `${num(stats.wins)} gagnés · ${num(stats.losses)} perdus · ${num(stats.breakevens)} BE` },
    { label: "Ratio moyen", value: stats.averageRR, f: ratio2, meta: "R/R prévu moyen" },
  ];
  return (
    <div className="flex flex-col gap-4">
      <section aria-label="Chiffres de performance" className="grid grid-cols-2 gap-4 max-sm:gap-2.5 xl:grid-cols-4">
        {tiles.map((t, i) => (
          <motion.div key={t.label} className={`${i === 0 ? "cb-tile cb-sky" : "cb-pane"} grid min-w-0 content-start gap-1.5 rounded-[22px] px-5 py-[18px] max-sm:p-4`} initial={{ opacity: 0, y: 26, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.9, ease: EXPO, delay: 0.1 + i * 0.07 }}>
            <p className="cb-muted text-[12.5px] font-semibold">{t.label}</p>
            <p className="cb-hero text-[26px] font-semibold leading-[1.1] tracking-[-0.025em] max-sm:text-[22px]"><Count value={t.value} format={t.f} duration={1.1} delay={0.3} /></p>
            <p className="cb-faint truncate text-[12.5px]">{t.meta}</p>
          </motion.div>
        ))}
      </section>

      <Land i={2} className="cb-pane p-5 max-sm:p-4" label="PnL cumulé">
        <header className="mb-3.5 flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1">
          <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">Évolution du PnL cumulé <InfoDot text="Somme des R réalisés après chaque trade clôturé : +R/R si gagné, -1 R si perdu, 0 si breakeven." /></h2>
        </header>
        <CumulativeChart curve={stats.curve} trades={trades} />
      </Land>

      <Land i={3} className="cb-pane overflow-hidden" label="Derniers trades exécutés">
        <header className="px-5 pb-1 pt-5"><h2 className="text-[15px] font-semibold">Derniers trades exécutés</h2></header>
        <div className="cb-scroll overflow-x-auto">
          <table className="w-full border-collapse text-[13.5px]">
            <thead>
              <tr className="cb-muted bg-[var(--cb-surface-2)] text-left text-xs">
                <Th>Trade</Th><Th>Sens</Th><Th right hide="max-sm:hidden">R/R prévu</Th><Th>Résultat</Th><Th right>Gain / perte</Th>
              </tr>
            </thead>
            <tbody>
              {recent.map((t) => (
                <tr key={t.id} className="cb-row border-b border-[var(--cb-line)] last:border-b-0">
                  <td className="h-[52px] whitespace-nowrap py-1.5 pl-5 pr-3.5"><b className="block font-semibold">{t.name}</b><small className="cb-faint block text-xs">{t.id}</small></td>
                  <td className="whitespace-nowrap px-3.5 py-1.5"><span className="inline-flex items-center gap-1 font-semibold">{t.side === "Long" ? <ArrowUp size={14} aria-hidden="true" /> : <ArrowDown size={14} aria-hidden="true" />}{t.side}</span></td>
                  <td className="whitespace-nowrap px-3.5 py-1.5 text-right max-sm:hidden">1 : {ratio2(t.rr)}</td>
                  <td className="whitespace-nowrap px-3.5 py-1.5"><ResultBadge outcome={t.outcome} r={t.realizedR} /></td>
                  <td className={`whitespace-nowrap py-1.5 pl-3.5 pr-5 text-right font-semibold ${t.realizedR > 0 ? "text-[var(--cb-up)]" : t.realizedR < 0 ? "text-[var(--cb-down)]" : "cb-muted"}`}>{signedR(t.realizedR)} R</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Land>
    </div>
  );
}
