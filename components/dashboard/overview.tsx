"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { AnimatePresence, animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform } from "motion/react";
import { ArrowRight, Check, Clock, Download, ScanLine } from "lucide-react";
import { analytics, assetClasses, dailyAnalyses, dailyRisk, nets, parseChange, periods, sum, type Period, type View } from "./data";
import { BACK, Count, Delta, EXPO, IN_OUT, InfoDot, Land, Segmented, eur, eurAxis, eurSigned, fillY, num, pct1, ratio2, saveCsv, useSize } from "./kit";

function KpiTile({ i, tone, label, tip, value, format, delta, more, onMore, children }: {
  i: number; tone: "sky" | "mint" | "lemon" | "coral"; label: string; tip: string; value: number; format: (n: number) => string; delta: number; more: string; onMore: () => void; children: ReactNode;
}) {
  return (
    <motion.article
      className={`cb-tile cb-${tone} grid min-w-0 gap-3 px-5 pb-4 pt-[18px] max-sm:gap-2 max-sm:p-3.5`}
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: BACK, delay: 0.27 + i * 0.08 }}
      whileHover={{ y: -3, transition: { duration: 0.45, ease: BACK } }}
    >
      <h2 className="cb-muted flex items-center gap-1.5 text-[12.5px] font-semibold">{label} <InfoDot text={tip} /></h2>
      <div className="flex items-end justify-between gap-3">
        <div className="grid min-w-0 gap-2">
          <p className="cb-hero whitespace-nowrap text-[26px] font-semibold leading-[1.1] tracking-[-0.025em] max-sm:text-[22px]">
            <Count value={value} format={format} duration={1.3} delay={0.45} />
          </p>
          <p className="cb-faint flex flex-wrap items-center gap-1.5 text-[12.5px]"><Delta v={delta} /><span className="max-sm:hidden">vs période préc.</span></p>
        </div>
        <div className="flex h-11 w-[84px] flex-none items-end justify-end max-sm:hidden" aria-hidden="true">{children}</div>
      </div>
      <button type="button" onClick={onMore} className="cb-muted inline-flex w-full items-center gap-1.5 border-t border-dashed border-[var(--cb-line-2)] pt-2.5 text-left text-[12.5px] font-semibold underline decoration-[var(--cb-line-2)] underline-offset-[3px] hover:decoration-current max-sm:text-xs">
        {more}
      </button>
    </motion.article>
  );
}

function MiniBars({ values, delay }: { values: number[]; delay: number }) {
  const max = Math.max(...values, 1);
  return (
    <span className="flex h-[42px] items-stretch gap-[5px]">
      {values.map((v, i) => (
        <span key={i} className="cb-well relative w-[13px] overflow-hidden rounded-[5px]">
          <motion.span className="absolute inset-0 rounded-[5px]" style={{ background: i === values.length - 1 ? "var(--cb-primary)" : "var(--cb-c2)" }} initial={{ y: "100%" }} animate={{ y: `${fillY(Math.max(0, v) * 0.92, max)}%` }} transition={{ duration: 1, ease: EXPO, delay: delay + i * 0.08 }} />
        </span>
      ))}
    </span>
  );
}

function Spark({ values, delay }: { values: number[]; delay: number }) {
  const id = useId().replace(/:/g, "");
  const lo = Math.min(...values) * 0.9;
  const hi = Math.max(...values);
  const xy = values.map((v, i) => [4 + i * (76 / (values.length - 1)), 34 - ((v - lo) / (hi - lo || 1)) * 28] as const);
  const line = xy.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const end = xy[xy.length - 1] ?? [80, 20];
  return (
    <svg viewBox="0 0 84 40" className="h-10 w-[84px] overflow-visible">
      <defs>
        <linearGradient id={`${id}g`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" style={{ stopColor: "var(--cb-c1)", stopOpacity: 0.28 }} />
          <stop offset="1" style={{ stopColor: "var(--cb-c1)", stopOpacity: 0 }} />
        </linearGradient>
      </defs>
      <motion.path d={`${line} L80 40 L4 40 Z`} fill={`url(#${id}g)`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: delay + 0.6 }} />
      <motion.path d={line} fill="none" stroke="var(--cb-c1)" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.3, ease: IN_OUT, delay }} />
      <motion.circle cx={end[0]} cy={end[1]} r={3.2} fill="var(--cb-surface)" stroke="var(--cb-c1)" strokeWidth={2.2} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.5, ease: BACK, delay: delay + 1.15 }} />
    </svg>
  );
}

function MiniRing({ share, delay }: { share: number; delay: number }) {
  return (
    <span className="relative h-[46px] w-[46px]">
      <svg viewBox="0 0 44 44" className="h-full w-full -rotate-90">
        <circle cx="22" cy="22" r="17" fill="none" strokeWidth={5} stroke="var(--cb-well)" />
        <motion.circle cx="22" cy="22" r="17" fill="none" strokeWidth={5} stroke="var(--cb-c3)" strokeLinecap="round" initial={{ pathLength: 0 }} animate={{ pathLength: share }} transition={{ duration: 1.4, ease: IN_OUT, delay }} />
      </svg>
      <b className="absolute inset-0 grid place-items-center text-[11px] font-semibold"><Count value={share * 100} format={(n) => `${Math.round(n)}%`} duration={1.4} delay={delay} /></b>
    </span>
  );
}

const LADDER = [0.3, 0.38, 0.46, 0.54, 0.62, 0.7, 0.78, 0.86, 0.93, 1];
function Ladder({ lit, delay }: { lit: number; delay: number }) {
  return (
    <span className="flex h-[42px] items-end gap-[3px]">
      {LADDER.map((h, i) => (
        <span key={i} className="cb-well relative w-[5px] overflow-hidden rounded-[3px]" style={{ height: `${h * 100}%` }}>
          <motion.span className="absolute inset-0 rounded-[3px]" style={{ background: i === lit - 1 ? "var(--cb-primary)" : "var(--cb-c2)" }} initial={{ y: "100%" }} animate={{ y: i < lit ? "0%" : "100%" }} transition={{ duration: 0.9, ease: EXPO, delay: delay + i * 0.04 }} />
        </span>
      ))}
    </span>
  );
}

const TICKS = 31;
const GAUGE_ARC = "M30 125 A90 90 0 0 1 210 125";
const TICK_LINES = Array.from({ length: TICKS }, (_, i) => {
  const a = Math.PI - (i / (TICKS - 1)) * Math.PI;
  const r1 = 104;
  const r2 = i % 5 === 0 ? 113 : 109;
  return { x1: 120 + r1 * Math.cos(a), y1: 125 - r1 * Math.sin(a), x2: 120 + r2 * Math.cos(a), y2: 125 - r2 * Math.sin(a) };
});

function Gauge({ used, limit }: { used: number; limit: number }) {
  const id = useId().replace(/:/g, "");
  const reduce = useReducedMotion();
  const fill = Math.min(100, (used / limit) * 100);
  const v = useMotionValue(0);
  const first = useRef(true);
  useEffect(() => {
    if (reduce) {
      v.set(fill);
      return;
    }
    const c = animate(v, fill, { duration: 1.7, delay: first.current ? 0.45 : 0, ease: IN_OUT });
    first.current = false;
    return () => c.stop();
  }, [fill, reduce, v]);
  const len = useTransform(v, (x: number) => x / 100);
  const kx = useTransform(v, (x: number) => 120 + 90 * Math.cos(Math.PI - (x / 100) * Math.PI));
  const ky = useTransform(v, (x: number) => 125 - 90 * Math.sin(Math.PI - (x / 100) * Math.PI));
  const txt = useTransform(v, (x: number) => pct1((x / 100) * limit));
  const [lit, setLit] = useState(-1);
  useMotionValueEvent(v, "change", (x: number) => {
    const n = x > 0.5 ? Math.round((x / 100) * (TICKS - 1)) : -1;
    setLit((p) => (p === n ? p : n));
  });
  return (
    <div className="relative mx-auto mt-0.5 w-full max-w-[290px]">
      <svg viewBox="0 0 240 136" className="block h-auto w-full overflow-visible" role="img" aria-label={`Risque engagé aujourd'hui : ${pct1(used)} sur ${pct1(limit)} autorisés`}>
        <defs>
          <linearGradient id={`${id}g`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" style={{ stopColor: "var(--cb-c2)" }} />
            <stop offset=".55" style={{ stopColor: "var(--cb-c1)" }} />
            <stop offset="1" style={{ stopColor: "var(--cb-c4)" }} />
          </linearGradient>
        </defs>
        <g>
          {TICK_LINES.map((t, i) => (
            <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} stroke="var(--cb-primary)" strokeWidth={2} strokeLinecap="round" style={{ opacity: i <= lit ? 0.85 : 0.14, transition: "opacity .25s" }} />
          ))}
        </g>
        <path d={GAUGE_ARC} fill="none" stroke="var(--cb-well)" strokeWidth={16} strokeLinecap="round" />
        <motion.path d={GAUGE_ARC} fill="none" stroke={`url(#${id}g)`} strokeWidth={16} strokeLinecap="round" style={{ pathLength: len }} />
        <motion.circle r={10} cx={kx} cy={ky} fill="var(--cb-surface)" stroke="var(--cb-primary)" strokeWidth={3} />
        <motion.circle r={4} cx={kx} cy={ky} fill="var(--cb-primary)" />
      </svg>
      <div className="absolute inset-x-0 bottom-0 grid justify-items-center gap-0.5">
        <motion.b className="cb-hero text-[34px] font-semibold leading-none tracking-[-0.035em]">{txt}</motion.b>
        <small className="cb-faint text-xs">sur {pct1(limit)} autorisés</small>
      </div>
    </div>
  );
}

function niceDomain(values: number[]) {
  const top = Math.max(0, ...values);
  const bottom = Math.min(0, ...values);
  const step = [50, 100, 200, 250, 500, 1000, 2000, 2500, 5000, 10000, 20000].find((s) => s * 4 >= top - bottom) ?? 20000;
  const hi = Math.max(step, Math.ceil(top / step) * step);
  const lo = Math.floor(bottom / step) * step;
  const ticks: number[] = [];
  for (let t = hi; t >= lo; t -= step) ticks.push(t);
  return { hi, lo, ticks };
}

type Mode = "net" | "cum";

function PnlChart({ period }: { period: Period }) {
  const stats = analytics[period];
  const net = nets(stats);
  let run = 0;
  const cum = net.map((v) => (run += v));
  const n = stats.axis.length;
  const [mode, setMode] = useState<Mode>("net");
  const [pinned, setPinned] = useState(n - 1);
  const [shown, setShown] = useState(n - 1);
  const [capKey, setCapKey] = useState(0);
  const [entered, setEntered] = useState(false);
  const [plotRef, plot] = useSize<HTMLDivElement>();
  const colsRef = useRef<HTMLDivElement>(null);
  const btns = useRef<(HTMLButtonElement | null)[]>([]);
  const reduce = useReducedMotion();
  useEffect(() => {
    const t = window.setTimeout(() => setEntered(true), reduce ? 0 : 1500);
    return () => window.clearTimeout(t);
  }, [reduce]);
  const data = mode === "net" ? net : cum;
  const { hi, lo, ticks } = niceDomain(data);
  const H = plot.h || 238;
  const y = (v: number) => ((hi - v) / (hi - lo)) * H;
  const avg = sum(net) / n;
  const total = sum(net);
  const v = data[shown] ?? 0;
  const barTop = y(Math.max(v, 0));
  const barH = Math.max(6, Math.abs(y(v) - y(0)));
  const tipY = Math.max(-10, barTop - 124 - 14);
  const nearest = (x: number) => {
    const box = colsRef.current?.getBoundingClientRect();
    if (!box || !box.width) return shown;
    return Math.max(0, Math.min(n - 1, Math.floor(((x - box.left) / box.width) * n)));
  };
  const onKey = (i: number) => (e: ReactKeyboardEvent<HTMLButtonElement>) => {
    const next = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : e.key === "Home" ? 0 : e.key === "End" ? n - 1 : -1;
    if (next < 0 || next > n - 1) return;
    e.preventDefault();
    setPinned(next);
    setShown(next);
    btns.current[next]?.focus();
  };
  const glide = entered ? { duration: 0.55, ease: EXPO } : { duration: 0.7, ease: EXPO, delay: 1.5 };
  return (
    <>
      <header className="mb-3.5 flex min-h-8 flex-wrap items-center gap-x-2.5 gap-y-1">
        <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">PnL <InfoDot text="Gains moins pertes pour chaque intervalle de la période, en euros." /></h2>
        <span className="cb-faint text-[12.5px] max-sm:order-3 max-sm:w-full">{eurSigned(total)} sur {period}</span>
        <div className="ml-auto">
          <Segmented small label="Affichage" items={[{ id: "net", label: "Par intervalle" }, { id: "cum", label: "Cumulé" }]} value={mode} onChange={(m) => setMode(m as Mode)} />
        </div>
      </header>
      <div className="relative pb-7">
        <div ref={plotRef} className="relative h-[238px] max-sm:h-[210px]">
          <div className="absolute inset-0" aria-hidden="true">
            {ticks.map((t, i) => (
              <div key={`${t}-${ticks.length}`} className="absolute inset-x-0 h-0 pl-14 max-sm:pl-12" style={{ top: y(t) }}>
                <motion.i className={`block origin-left border-t ${t === 0 && lo < 0 ? "border-solid border-[var(--cb-line-2)]" : "border-dashed border-[var(--cb-line-2)]"}`} initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: 1.1, ease: EXPO, delay: 0.55 + i * 0.06 }} />
                <span className="cb-faint absolute left-0 -top-2 w-12 text-right text-[11px] max-sm:w-10"><Count value={t} format={eurAxis} duration={0.9} /></span>
              </div>
            ))}
          </div>
          <motion.div
            className="pointer-events-none absolute left-14 right-0 top-0 z-[2] h-0 border-t-[1.5px] border-dashed border-[var(--cb-c4)] max-sm:left-12"
            initial={{ opacity: 0, y: H }}
            animate={{ opacity: mode === "net" ? 1 : 0, y: y(avg) }}
            transition={{ duration: 1, ease: EXPO, delay: entered ? 0.15 : 1.3 }}
            aria-hidden="true"
          >
            <span className={`absolute -top-[21px] rounded-md bg-[var(--cb-sea-soft)] px-[7px] py-px text-[11px] font-semibold text-[var(--cb-sea)] ${shown >= n / 2 ? "left-0" : "right-0"}`}>moy. {eurSigned(avg)}</span>
          </motion.div>
          <div
            ref={colsRef}
            role="group"
            aria-label="PnL par intervalle. Utilisez les flèches pour lire chaque barre."
            className="absolute inset-y-0 left-14 right-0 grid max-sm:left-12"
            style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
            onPointerMove={(e) => { if (e.pointerType === "mouse") { const i = nearest(e.clientX); if (i !== shown) setShown(i); } }}
            onPointerLeave={(e) => { if (e.pointerType === "mouse") setShown(pinned); }}
            onClick={(e) => { const i = nearest(e.clientX); setPinned(i); setShown(i); setCapKey((k) => k + 1); }}
          >
            <motion.div
              className="pointer-events-none absolute inset-y-0 left-0 z-[1] flex justify-center"
              style={{ width: `calc(100% / ${n})` }}
              initial={{ x: "0%", opacity: 0 }}
              animate={{ x: `${shown * 100}%`, opacity: 1 }}
              transition={{ x: glide, opacity: { duration: 0.3, delay: entered ? 0 : 1.4 } }}
              aria-hidden="true"
            >
              <span className="relative h-full w-[min(26px,66%)]">
                <motion.span
                  className="cb-lens absolute inset-x-0 rounded-full"
                  initial={{ top: H, height: 0 }}
                  animate={{ top: barTop, height: barH }}
                  transition={entered ? { duration: 0.6, ease: EXPO } : { duration: 0.8, ease: EXPO, delay: 1.5 }}
                >
                  <motion.span key={capKey} className={`absolute left-1/2 -ml-[5px] h-2.5 w-2.5 rounded-full bg-white shadow-[0_0_0_4px_rgba(255,255,255,.3)] ${v >= 0 ? "top-[7px]" : "bottom-[7px]"}`} initial={{ scale: capKey ? 1.8 : 1 }} animate={{ scale: 1 }} transition={{ duration: 0.6, ease: BACK }} />
                </motion.span>
              </span>
            </motion.div>
            {stats.axis.map((label, i) => {
              const value = data[i] ?? 0;
              return (
                <button
                  key={label}
                  ref={(el) => { btns.current[i] = el; }}
                  type="button"
                  tabIndex={i === pinned ? 0 : -1}
                  aria-label={`${label} : ${eurSigned(value)}`}
                  onFocus={() => setShown(i)}
                  onBlur={() => setShown(pinned)}
                  onKeyDown={onKey(i)}
                  className="group relative flex h-full justify-center rounded-[10px] focus-visible:outline-offset-[-2px]"
                >
                  <span className="relative h-full w-[min(26px,66%)]">
                    <motion.span
                      className="cb-hatch absolute inset-x-0 rounded-full"
                      style={{ top: y(Math.max(value, 0)), height: Math.max(6, Math.abs(y(value) - y(0))), originY: value >= 0 ? 1 : 0 }}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: 1 }}
                      transition={{ duration: entered ? 0.77 : 1.1, ease: EXPO, delay: (entered ? 0.05 : 0.55) + i * (entered ? 0.03 : 0.045) }}
                    />
                  </span>
                  <motion.span className={`absolute -bottom-[25px] whitespace-nowrap text-[11px] transition-colors ${i === shown ? "font-semibold" : "cb-faint"}`} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.5 + i * 0.03 }}>
                    {label}
                  </motion.span>
                </button>
              );
            })}
            <motion.div
              className="pointer-events-none absolute left-0 top-0 z-[3]"
              style={{ width: `calc(100% / ${n})` }}
              initial={{ x: "0%", y: tipY, opacity: 0, scale: 0.9 }}
              animate={{ x: `${shown * 100}%`, y: tipY, opacity: 1, scale: 1 }}
              transition={{ x: glide, y: glide, opacity: { duration: 0.4, delay: entered ? 0 : 1.95 }, scale: { duration: 0.5, ease: BACK, delay: entered ? 0 : 1.95 } }}
              aria-hidden="true"
            >
              <motion.div className="cb-tip absolute left-1/2 top-0 min-w-[164px] rounded-xl px-3 py-2.5 text-xs" initial={false} animate={{ x: `-${10 + (shown / (n - 1)) * 80}%` }} transition={glide}>
                <p className="mb-[7px] font-semibold">{stats.axis[shown]}</p>
                <dl className="m-0 grid gap-1">
                  <div className="flex justify-between gap-[18px]"><dt className="opacity-70">Gains</dt><dd className="m-0 font-semibold">{eur(stats.gains[shown] ?? 0)}</dd></div>
                  <div className="flex justify-between gap-[18px]"><dt className="opacity-70">Pertes</dt><dd className="m-0 font-semibold">{eur(stats.losses[shown] ?? 0)}</dd></div>
                  <div className="flex justify-between gap-[18px]"><dt className="opacity-70">Winrate</dt><dd className="m-0 font-semibold">{pct1(stats.winrates[shown] ?? 0)}</dd></div>
                  <div className="flex justify-between gap-[18px]"><dt className="opacity-70">{mode === "net" ? "Net" : "Cumulé"}</dt><dd className={`m-0 font-semibold ${v >= 0 ? "is-up" : "is-down"}`}>{eurSigned(v)}</dd></div>
                </dl>
              </motion.div>
            </motion.div>
          </div>
        </div>
        <p className="sr-only" aria-live="polite">{stats.axis[shown]} : {eurSigned(v)}, gains {eur(stats.gains[shown] ?? 0)}, pertes {eur(stats.losses[shown] ?? 0)}.</p>
        <table className="sr-only">
          <caption>PnL par intervalle, {period}</caption>
          <thead><tr><th scope="col">Date</th><th scope="col">Gains</th><th scope="col">Pertes</th><th scope="col">Net</th><th scope="col">Cumulé</th></tr></thead>
          <tbody>{stats.axis.map((label, i) => <tr key={label}><th scope="row">{label}</th><td>{eur(stats.gains[i] ?? 0)}</td><td>{eur(stats.losses[i] ?? 0)}</td><td>{eurSigned(net[i] ?? 0)}</td><td>{eurSigned(cum[i] ?? 0)}</td></tr>)}</tbody>
        </table>
      </div>
    </>
  );
}

const ROWS = [{ label: "Validées", key: "valid" as const }, { label: "À revoir", key: "review" as const }];

function Heatmap() {
  const max = Math.max(...dailyAnalyses.flatMap((d) => [d.valid, d.review]));
  const level = (value: number) => (value <= 0 ? 0 : Math.max(1, Math.ceil((value / max) * 4)));
  const [hot, setHot] = useState<{ r: number; c: number; x: number; y: number } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const show = (r: number, c: number, el: HTMLElement) => {
    const card = cardRef.current?.getBoundingClientRect();
    const rc = el.getBoundingClientRect();
    if (!card) return;
    setHot({ r, c, x: rc.left - card.left + rc.width / 2, y: rc.top - card.top });
  };
  const hotRow = hot ? ROWS[hot.r] : undefined;
  const hotDay = hot ? dailyAnalyses[hot.c] : undefined;
  return (
    <div ref={cardRef} className="relative">
      <header className="mb-3.5 flex min-h-8 items-center gap-2.5">
        <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">Analyses par jour <InfoDot text="Graphiques analysés ces 7 derniers jours, validés ou à revoir." /></h2>
        <div className="cb-faint ml-auto flex items-center gap-1 text-[11px]" aria-hidden="true">
          <span className="mx-[3px]">0</span>
          {[0, 1, 2, 3, 4].map((l) => <i key={l} className={`h-3.5 w-3.5 rounded ${l >= 3 ? "max-sm:hidden" : ""}`} style={{ background: `var(--cb-heat-${l})` }} />)}
          <span className="mx-[3px]">{max}</span>
        </div>
      </header>
      <div className="grid grid-cols-[68px_repeat(7,minmax(0,1fr))] items-center gap-[7px] max-md:gap-[5px]" onPointerLeave={() => setHot(null)}>
        <span />
        {dailyAnalyses.map((d) => <span key={d.label} className="cb-faint text-center text-[11px]">{d.label}</span>)}
        {ROWS.map((row, r) => (
          <div key={row.key} className="contents">
            <span className="cb-faint whitespace-nowrap text-[11px]">{row.label}</span>
            {dailyAnalyses.map((d, c) => {
              const value = d[row.key];
              return (
                <span key={d.label} className="h-[58px] max-md:h-12" onPointerEnter={(e) => show(r, c, e.currentTarget)}>
                  <motion.i
                    className="block h-full rounded-[10px] max-md:rounded-[7px]"
                    style={{ background: `var(--cb-heat-${level(value)})`, boxShadow: hot && hot.r === r && hot.c === c ? "0 0 0 2px var(--cb-surface), 0 0 0 3.5px var(--cb-primary)" : undefined, transition: "background-color .35s, box-shadow .2s" }}
                    initial={{ scale: 0.3, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.7, ease: BACK, delay: 0.6 + (r * 7 + c) * 0.04 }}
                  />
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <AnimatePresence>
        {hot && hotRow && hotDay && (
          <motion.div
            className="cb-tip pointer-events-none absolute left-0 top-0 z-[3] grid gap-px whitespace-nowrap rounded-[10px] px-[11px] py-[7px] text-xs"
            initial={{ opacity: 0, scale: 0.94, x: hot.x, y: hot.y - 52 }}
            animate={{ opacity: 1, scale: 1, x: hot.x, y: hot.y - 52 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ x: { duration: 0.35, ease: BACK }, y: { duration: 0.35, ease: BACK }, default: { duration: 0.25, ease: BACK } }}
            style={{ translateX: "-50%" }}
            aria-hidden="true"
          >
            <b className="font-semibold">{num(hotDay[hotRow.key])} analyses</b>
            <span className="opacity-70">{hotRow.label}, {hotDay.label}</span>
          </motion.div>
        )}
      </AnimatePresence>
      <table className="sr-only">
        <caption>Analyses par jour</caption>
        <thead><tr><th scope="col">Jour</th><th scope="col">Validées</th><th scope="col">À revoir</th></tr></thead>
        <tbody>{dailyAnalyses.map((d) => <tr key={d.label}><th scope="row">{d.label}</th><td>{d.valid}</td><td>{d.review}</td></tr>)}</tbody>
      </table>
    </div>
  );
}

const GAP = 1.4;

function Donut({ period }: { period: Period }) {
  const stats = analytics[period];
  const parts = assetClasses.map((label, i) => ({ label, value: Math.round((stats.setups * stats.mix[i]) / 100) }));
  const total = stats.setups;
  const [focus, setFocus] = useState(-1);
  const first = useRef(true);
  useEffect(() => { first.current = false; }, []);
  let acc = 0;
  const segs = parts.map((p) => { const s = { start: acc, len: (p.value / total) * 100 }; acc += s.len; return s; });
  const big = parts.reduce((b, p, j) => (p.value > (parts[b]?.value ?? 0) ? j : b), 0);
  const k = focus < 0 ? big : focus;
  const p = parts[k];
  return (
    <>
      <header className="mb-3.5 flex min-h-8 items-center"><h2 className="flex items-center gap-1.5 text-[15px] font-semibold">Setups par classe d&apos;actifs <InfoDot text="Répartition des setups analysés sur la période." /></h2></header>
      <div className="grid grid-cols-[minmax(0,1fr)_168px] items-center gap-[18px] max-sm:grid-cols-1">
        <div className="min-w-0">
          <p className="cb-hero text-[26px] font-semibold leading-[1.1] tracking-[-0.025em]"><Count value={total} format={num} duration={1.3} delay={first.current ? 0.8 : 0.1} /></p>
          <p className="cb-faint mt-1.5 flex items-center gap-1.5 text-[12.5px]">vs période préc. <Delta v={parseChange(stats.setupsChange)} /></p>
          <ul className="m-0 mt-3.5 grid list-none gap-0.5 p-0">
            {parts.map((part, i) => (
              <li key={part.label}>
                <button
                  type="button"
                  aria-pressed={focus === i}
                  aria-label={`${part.label} : ${num(part.value)} setups (${Math.round((part.value / total) * 100)} %)`}
                  onPointerEnter={() => setFocus(i)}
                  onPointerLeave={() => setFocus(-1)}
                  onFocus={() => setFocus(i)}
                  onBlur={() => setFocus(-1)}
                  onClick={() => setFocus((f) => (f === i ? -1 : i))}
                  className={`-ml-2 flex w-full items-center gap-[9px] rounded-[9px] px-2 py-1.5 transition-[background-color,opacity] duration-200 hover:bg-[var(--cb-well)] ${focus >= 0 && focus !== i ? "opacity-40" : ""}`}
                >
                  <i className="h-2.5 w-2.5 flex-none rounded-[3px]" style={{ background: `var(--cb-c${i + 1})` }} />
                  <span className="cb-muted flex-1 text-left text-[12.5px]">{part.label}</span>
                  <b className="text-[12.5px] font-semibold"><Count value={part.value} format={num} duration={1.1} delay={first.current ? 0.8 : 0.1} /></b>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative aspect-square w-[168px] max-sm:row-start-1 max-sm:w-40 max-sm:justify-self-center">
          <svg viewBox="0 0 160 160" className="block h-full w-full overflow-visible" role="img" aria-label="Setups par classe d'actifs">
            <circle cx="80" cy="80" r="62" fill="none" stroke="var(--cb-well)" strokeWidth={20} />
            {segs.map((s, i) => (
              <motion.circle
                key={i}
                cx="80" cy="80" r="62" fill="none" strokeWidth={20}
                stroke={`var(--cb-c${i + 1})`}
                className="cursor-pointer"
                onPointerEnter={() => setFocus(i)}
                onPointerLeave={() => setFocus(-1)}
                initial={{ pathLength: 0, rotate: -90 }}
                animate={{ pathLength: Math.max(0, s.len - GAP) / 100, rotate: -90 + (s.start + GAP / 2) * 3.6, opacity: focus < 0 || focus === i ? 1 : 0.32, scale: focus === i ? 1.06 : 1 }}
                transition={{ pathLength: { duration: first.current ? 1.1 : 0.9, ease: IN_OUT, delay: first.current ? 0.7 + i * 0.18 : 0.1 }, rotate: { duration: first.current ? 1.1 : 0.9, ease: IN_OUT, delay: first.current ? 0.7 + i * 0.18 : 0.1 }, default: { duration: 0.45, ease: BACK } }}
                style={{ originX: "50%", originY: "50%" }}
              />
            ))}
          </svg>
          <div className="pointer-events-none absolute inset-0 grid place-content-center text-center">
            <b className="cb-hero text-[26px] font-semibold leading-[1.1] tracking-[-0.03em]"><Count value={p ? (p.value / total) * 100 : 0} format={(x) => `${Math.round(x)} %`} duration={0.6} /></b>
            <small className="cb-faint text-xs">{p?.label}</small>
          </div>
        </div>
      </div>
    </>
  );
}

export function DashboardView({ period, onPeriod, pending, onGo, onAnalyze, toast }: {
  period: Period; onPeriod: (p: Period) => void; pending: number; onGo: (v: View) => void; onAnalyze: () => void; toast: (text: string) => void;
}) {
  const [exported, setExported] = useState(false);
  const stats = analytics[period];
  const net = nets(stats);
  const pnl = sum(net);
  const doExport = () => {
    const name = `chartly-${period.replace(" ", "-")}.csv`;
    saveCsv(name, [["Date", "Gains (EUR)", "Pertes (EUR)", "Net (EUR)", "Winrate (%)"], ...stats.axis.map((label, i) => [label, stats.gains[i], stats.losses[i], net[i], stats.winrates[i]])]);
    setExported(true);
    window.setTimeout(() => setExported(false), 1600);
    toast(`Export prêt : ${name}`);
  };
  const left = dailyRisk.limit - dailyRisk.used;
  return (
    <div className="flex flex-col gap-4">
      <motion.div className="flex flex-wrap items-center justify-between gap-2.5" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }}>
        <div className="max-sm:flex-1 max-sm:[&>div]:w-full">
          <Segmented tabs label="Période" items={periods.map((p) => ({ id: p, label: p }))} value={period} onChange={onPeriod} />
        </div>
        <p className="cb-faint flex items-center gap-1.5 text-[12.5px] max-md:hidden"><Clock size={15} aria-hidden="true" />{stats.axis[0]} – {stats.axis[stats.axis.length - 1]} 2026</p>
        <div className="flex gap-2 max-sm:w-full">
          <button type="button" className="cb-btn max-sm:flex-1" onClick={doExport}>
            <motion.span key={String(exported)} initial={{ scale: 0.72 }} animate={{ scale: 1 }} transition={{ duration: 0.55, ease: BACK }} className="inline-flex">
              {exported ? <Check size={16} aria-hidden="true" /> : <Download size={16} aria-hidden="true" />}
            </motion.span>
            Exporter
          </button>
          <button type="button" className="cb-btn cb-btn-ink max-sm:flex-1" onClick={onAnalyze}><ScanLine size={16} aria-hidden="true" />Analyser un graphique</button>
        </div>
      </motion.div>

      <div className="@container" role="tabpanel" aria-label={period}>
        <div className="grid grid-cols-12 gap-4 max-sm:gap-3">
          <section aria-label="Chiffres clés" className="col-span-12 grid grid-cols-2 gap-4 max-sm:gap-2.5 @[760px]:grid-cols-4">
            <KpiTile i={0} tone="sky" label="PnL estimé" tip="Gains moins pertes sur la période." value={pnl} format={eur} delta={parseChange(stats.pnlChange)} more="Voir la performance" onMore={() => onGo("performance")}>
              <MiniBars values={net.slice(-3)} delay={0.45} />
            </KpiTile>
            <KpiTile i={1} tone="mint" label="Setups analysés" tip="Graphiques lus par Chartly sur la période." value={stats.setups} format={num} delta={parseChange(stats.setupsChange)} more="Voir les setups" onMore={() => onGo("setups")}>
              <Spark values={stats.counts} delay={0.45} />
            </KpiTile>
            <KpiTile i={2} tone="lemon" label="Winrate" tip="Part des setups gagnants sur la période." value={stats.winrate} format={pct1} delta={parseChange(stats.winrateChange)} more="Voir la performance" onMore={() => onGo("performance")}>
              <MiniRing share={stats.winrate / 100} delay={0.45} />
            </KpiTile>
            <KpiTile i={3} tone="coral" label="R/R moyen" tip="Gain visé pour 1 de risque, en moyenne. L'échelle monte jusqu'à 3." value={stats.rr} format={ratio2} delta={parseChange(stats.rrChange)} more={`Voir les setups (${pending} à valider)`} onMore={() => onGo("setups")}>
              <Ladder lit={Math.round((stats.rr / 3) * 10)} delay={0.45} />
            </KpiTile>
          </section>

          <Land i={1} className="cb-ocean col-span-12 flex flex-col p-5 max-sm:p-4 @[700px]:grid @[700px]:grid-cols-2 @[700px]:items-center @[700px]:gap-x-6 @[1100px]:col-span-4 @[1100px]:flex" label="Risque du jour">
            <header className="mb-3.5 flex min-h-8 items-center @[700px]:col-span-2"><h2 className="flex items-center gap-1.5 text-[15px] font-semibold">Risque du jour <InfoDot text="Part du capital engagée aujourd'hui, comparée à votre limite quotidienne." /></h2></header>
            <Gauge used={dailyRisk.used} limit={dailyRisk.limit} />
            <div className="flex flex-col @[1100px]:contents">
              <div className="mt-4 grid gap-1">
                <h3 className="text-sm font-semibold">Sous la limite du jour</h3>
                <p className="cb-muted text-[12.5px]">Il reste {pct1(left)} de risque avant d&apos;atteindre la limite de {pct1(dailyRisk.limit)} du capital.</p>
              </div>
              <button type="button" onClick={() => onGo("setups")} className="mt-auto inline-flex items-center gap-1.5 self-start pt-3.5 text-[12.5px] font-semibold underline decoration-[var(--cb-line-2)] underline-offset-[3px] hover:decoration-current">
                Valider les setups en attente <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>
          </Land>

          <Land i={2} className="cb-pane col-span-12 p-5 max-sm:p-4 @[1100px]:col-span-8" label="PnL">
            <PnlChart period={period} />
          </Land>

          <Land i={3} className="cb-pane col-span-12 p-5 max-sm:p-4 @[1100px]:col-span-7" label="Analyses par jour">
            <Heatmap />
          </Land>

          <Land i={4} className="cb-pane col-span-12 p-5 max-sm:p-4 @[1100px]:col-span-5" label="Classes d'actifs">
            <Donut period={period} />
          </Land>
        </div>
      </div>
    </div>
  );
}
