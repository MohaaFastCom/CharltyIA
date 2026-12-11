"use client";

import { useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { motion } from "motion/react";
import { ArrowDown, ArrowUp, Download, Search } from "lucide-react";
import { analytics, pairs, periods, sum, type ActivityRow, type ActivityStatus, type Period } from "./data";
import { BACK, Count, EXPO, IN_OUT, InfoDot, Land, Segmented, eur, eurAxis, eurSigned, num, pct1, ratio2, saveCsv, useSize } from "./kit";

type Series = { name: string; color: string; values: number[] };

function ticksFor(min: number, max: number, zero: boolean) {
  const lo0 = zero ? Math.min(0, min) : min;
  const range = Math.max(max - lo0, 1);
  const step = [1, 2, 5, 10, 20, 50, 100, 200, 250, 500, 1000, 2000, 2500, 5000].find((s) => s * 4 >= range) ?? 5000;
  const lo = Math.floor(lo0 / step) * step;
  const hi = Math.ceil(max / step) * step;
  const ticks: number[] = [];
  for (let t = lo; t <= hi; t += step) ticks.push(t);
  return { lo, hi, ticks };
}

function LineChart({ title, labels, series, format, zero = true, area = false }: { title: string; labels: string[]; series: Series[]; format: (n: number) => string; zero?: boolean; area?: boolean }) {
  const [ref, size] = useSize<HTMLDivElement>();
  const [hover, setHover] = useState<number | null>(null);
  const W = size.w || 480;
  const H = 230;
  const padL = 54;
  const padR = 16;
  const padT = 14;
  const padB = 28;
  const all = series.flatMap((s) => s.values);
  const { lo, hi, ticks } = ticksFor(Math.min(...all), Math.max(...all), zero);
  const x = (i: number) => padL + (i * (W - padL - padR)) / (labels.length - 1);
  const y = (v: number) => padT + ((hi - v) / (hi - lo)) * (H - padT - padB);
  const at = hover ?? labels.length - 1;
  const move = (clientX: number) => {
    const box = ref.current?.getBoundingClientRect();
    if (!box) return;
    const i = Math.round(((clientX - box.left - padL) / (W - padL - padR)) * (labels.length - 1));
    setHover(Math.max(0, Math.min(labels.length - 1, i)));
  };
  const onKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    setHover(Math.max(0, Math.min(labels.length - 1, at + step)));
  };
  const left = Math.max(0, Math.min(W - 164, x(at) - 82));
  return (
    <div
      ref={ref}
      className="relative outline-offset-4"
      role="group"
      tabIndex={0}
      aria-label={`${title}. Utilisez les flèches pour lire chaque date.`}
      onPointerMove={(e) => { if (e.pointerType === "mouse") move(e.clientX); }}
      onPointerLeave={() => setHover(null)}
      onKeyDown={onKey}
      onBlur={() => setHover(null)}
    >
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="block overflow-visible" aria-hidden="true">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={padL} x2={W - padR} y1={y(t)} y2={y(t)} stroke="var(--cb-line-2)" strokeDasharray={t === 0 && lo < 0 ? undefined : "4 4"} />
            <text x={padL - 10} y={y(t) + 4} textAnchor="end" fontSize={11} fill="var(--cb-faint)">{format(t)}</text>
          </g>
        ))}
        {labels.map((l, i) => <text key={l} x={x(i)} y={H - 6} textAnchor="middle" fontSize={11} fill={i === at ? "var(--cb-text)" : "var(--cb-faint)"} fontWeight={i === at ? 600 : 500}>{l}</text>)}
        {hover !== null && <line x1={x(at)} x2={x(at)} y1={padT} y2={H - padB} stroke="var(--cb-line-2)" />}
        {series.map((s, si) => {
          const pts = s.values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
          const last = s.values.length - 1;
          return (
            <g key={s.name}>
              {area && <motion.path d={`${pts} L${x(last)} ${y(lo)} L${x(0)} ${y(lo)} Z`} fill={s.color} fillOpacity={0.1} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, delay: 0.9 }} />}
              <motion.path d={pts} fill="none" stroke={s.color} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2, ease: IN_OUT, delay: 0.2 + si * 0.15 }} />
              <circle cx={x(at)} cy={y(s.values[at] ?? 0)} r={4.5} fill={s.color} stroke="var(--cb-surface)" strokeWidth={2} />
            </g>
          );
        })}
      </svg>
      <motion.div className="cb-tip pointer-events-none absolute top-0 z-[3] w-[164px] rounded-xl px-3 py-2.5 text-xs" initial={false} animate={{ x: left, opacity: hover !== null ? 1 : 0 }} transition={{ duration: 0.25, ease: BACK }} aria-hidden="true">
        <p className="mb-[7px] font-semibold">{labels[at]}</p>
        <dl className="m-0 grid gap-1">
          {series.map((s) => (
            <div key={s.name} className="flex items-center justify-between gap-3">
              <dt className="flex items-center gap-1.5 opacity-70"><i className="h-[2px] w-3 rounded" style={{ background: s.color }} />{s.name}</dt>
              <dd className="m-0 font-semibold">{format(s.values[at] ?? 0)}</dd>
            </div>
          ))}
        </dl>
      </motion.div>
      <p className="sr-only" aria-live="polite">{labels[at]} : {series.map((s) => `${s.name} ${format(s.values[at] ?? 0)}`).join(", ")}.</p>
      <table className="sr-only">
        <caption>{title}</caption>
        <thead><tr><th scope="col">Date</th>{series.map((s) => <th key={s.name} scope="col">{s.name}</th>)}</tr></thead>
        <tbody>{labels.map((l, i) => <tr key={l}><th scope="row">{l}</th>{series.map((s) => <td key={s.name}>{format(s.values[i] ?? 0)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

function Legend({ entries }: { entries: { name: string; color: string }[] }) {
  return (
    <ul className="m-0 flex list-none gap-3.5 p-0 text-[12px]">
      {entries.map((e) => <li key={e.name} className="cb-muted flex items-center gap-1.5"><i className="h-[2px] w-3.5 rounded" style={{ background: e.color }} />{e.name}</li>)}
    </ul>
  );
}

const STATUS_COLOR: Record<ActivityStatus, string> = { "Setup A+": "var(--cb-up)", "Risque élevé": "var(--cb-down)", "En attente": "var(--cb-warn)" };

function Th({ children, right = false, hide = "" }: { children: string; right?: boolean; hide?: string }) {
  return <th scope="col" className={`whitespace-nowrap border-b border-[var(--cb-line)] px-3.5 py-2.5 font-semibold first:pl-5 last:pr-5 ${right ? "text-right" : ""} ${hide}`}>{children}</th>;
}

export function PerformanceView({ period, onPeriod, rows, toast }: { period: Period; onPeriod: (p: Period) => void; rows: ActivityRow[]; toast: (text: string) => void }) {
  const stats = analytics[period];
  const gains = sum(stats.gains);
  const losses = sum(stats.losses);
  const [query, setQuery] = useState("");
  const shown = rows.filter((row) => `${row.chart} ${row.bias} ${row.status}`.toLowerCase().includes(query.trim().toLowerCase()));
  const tiles = [
    { label: "PnL net", value: gains - losses, f: eur, meta: "Gains moins pertes" },
    { label: "Gains bruts", value: gains, f: eur, meta: `Sur ${period}` },
    { label: "Pertes brutes", value: losses, f: eur, meta: `Sur ${period}` },
    { label: "Profit factor", value: gains / losses, f: ratio2, meta: "Gains ÷ pertes" },
  ];
  const doExport = () => {
    const name = `chartly-performance-${period.replace(" ", "-")}.csv`;
    saveCsv(name, [["Date", "Gains (EUR)", "Pertes (EUR)", "Winrate (%)"], ...stats.axis.map((label, i) => [label, stats.gains[i], stats.losses[i], stats.winrates[i]])]);
    toast(`Export prêt : ${name}`);
  };
  return (
    <div className="flex flex-col gap-4">
      <motion.div className="flex flex-wrap items-center justify-between gap-2.5" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}>
        <Segmented tabs label="Période" items={periods.map((p) => ({ id: p, label: p }))} value={period} onChange={onPeriod} />
        <button type="button" className="cb-btn" onClick={doExport}><Download size={16} aria-hidden="true" />Exporter</button>
      </motion.div>

      <section aria-label="Chiffres de performance" className="grid grid-cols-2 gap-4 max-sm:gap-2.5 xl:grid-cols-4">
        {tiles.map((t, i) => (
          <motion.div key={t.label} className={`${i === 0 ? "cb-tile cb-sky" : "cb-pane"} grid min-w-0 content-start gap-1.5 rounded-[22px] px-5 py-[18px] max-sm:p-4`} initial={{ opacity: 0, y: 26, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.9, ease: EXPO, delay: 0.1 + i * 0.07 }}>
            <p className="cb-muted text-[12.5px] font-semibold">{t.label}</p>
            <p className="cb-hero text-[26px] font-semibold leading-[1.1] tracking-[-0.025em] max-sm:text-[22px]"><Count value={t.value} format={t.f} duration={1.1} delay={0.3} /></p>
            <p className="cb-faint truncate text-[12.5px]">{t.meta}</p>
          </motion.div>
        ))}
      </section>

      <div className="grid grid-cols-12 gap-4 max-sm:gap-3">
        <Land i={2} className="cb-pane col-span-12 p-5 max-sm:p-4 xl:col-span-7" label="Gains et pertes">
          <header className="mb-3.5 flex min-h-8 flex-wrap items-center gap-x-3 gap-y-1">
            <h2 className="flex items-center gap-1.5 text-[15px] font-semibold">Gains et pertes <InfoDot text="Gains et pertes en euros pour chaque date de la période." /></h2>
            <div className="ml-auto"><Legend entries={[{ name: "Gains", color: "var(--cb-up)" }, { name: "Pertes", color: "var(--cb-down)" }]} /></div>
          </header>
          <LineChart title="Gains et pertes par date" labels={stats.axis} format={eurAxis} series={[{ name: "Gains", color: "var(--cb-up)", values: stats.gains }, { name: "Pertes", color: "var(--cb-down)", values: stats.losses }]} />
        </Land>
        <Land i={3} className="cb-pane col-span-12 p-5 max-sm:p-4 xl:col-span-5" label="Winrate">
          <header className="mb-3.5 flex min-h-8 items-center gap-1.5"><h2 className="flex items-center gap-1.5 text-[15px] font-semibold">Winrate <InfoDot text="Part des setups gagnants pour chaque date de la période." /></h2></header>
          <LineChart title="Évolution du winrate" labels={stats.axis} format={(n) => `${num(n)} %`} zero={false} area series={[{ name: "Winrate", color: "var(--cb-c4)", values: stats.winrates }]} />
        </Land>

        <Land i={4} className="cb-pane col-span-12 overflow-hidden xl:col-span-7" label="Performance par paire">
          <header className="px-5 pb-1 pt-5"><h2 className="flex items-center gap-1.5 text-[15px] font-semibold">Performance par paire <InfoDot text="Résultats cumulés sur les 30 derniers jours." /></h2></header>
          <div className="cb-scroll overflow-x-auto">
            <table className="w-full border-collapse text-[13.5px]">
              <thead><tr className="cb-muted bg-[var(--cb-surface-2)] text-left text-xs"><Th>Paire</Th><Th hide="max-sm:hidden">Classe</Th><Th right>Setups</Th><Th right>Winrate</Th><Th right>PnL</Th></tr></thead>
              <tbody>
                {pairs.map((row) => (
                  <tr key={row.pair} className="cb-row border-b border-[var(--cb-line)] last:border-b-0">
                    <td className="h-[52px] whitespace-nowrap py-1.5 pl-5 pr-3.5 font-semibold">{row.pair}</td>
                    <td className="cb-muted whitespace-nowrap px-3.5 py-1.5 max-sm:hidden">{row.group}</td>
                    <td className="whitespace-nowrap px-3.5 py-1.5 text-right">{num(row.setups)}</td>
                    <td className="whitespace-nowrap px-3.5 py-1.5 text-right">{pct1(row.winrate)}</td>
                    <td className={`whitespace-nowrap py-1.5 pl-3.5 pr-5 text-right font-semibold ${row.pnl >= 0 ? "text-[var(--cb-up)]" : "text-[var(--cb-down)]"}`}>{eurSigned(row.pnl)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Land>

        <Land i={5} className="cb-pane col-span-12 overflow-hidden xl:col-span-5" label="Derniers graphiques analysés">
          <header className="flex flex-wrap items-center gap-2.5 px-5 pb-1 pt-5">
            <h2 className="text-[15px] font-semibold">Derniers graphiques</h2>
            <label className="relative ml-auto min-w-0 flex-[1_1_150px] sm:max-w-[200px]">
              <span className="sr-only">Rechercher un graphique</span>
              <Search size={15} className="cb-faint pointer-events-none absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
              <input className="cb-input h-9 rounded-full pl-9 text-[13px] max-md:text-base" placeholder="Rechercher" value={query} onChange={(e) => setQuery(e.target.value)} />
            </label>
          </header>
          <div className="cb-scroll overflow-x-auto">
            <table className="w-full border-collapse text-[13.5px]">
              <thead><tr className="cb-muted bg-[var(--cb-surface-2)] text-left text-xs"><Th>Graphique</Th><Th>Biais</Th><Th>Statut</Th><Th right>Heure</Th></tr></thead>
              <tbody>
                {shown.map((row) => (
                  <tr key={row.id} className="cb-row border-b border-[var(--cb-line)] last:border-b-0">
                    <td className="h-[52px] whitespace-nowrap py-1.5 pl-5 pr-3.5 font-semibold">{row.chart}</td>
                    <td className="whitespace-nowrap px-3.5 py-1.5"><span className="cb-muted inline-flex items-center gap-1">{row.bias === "Haussier" ? <ArrowUp size={14} aria-hidden="true" /> : <ArrowDown size={14} aria-hidden="true" />}{row.bias}</span></td>
                    <td className="whitespace-nowrap px-3.5 py-1.5"><span className="inline-flex items-center gap-1.5 text-[12.5px] font-medium"><span className="h-2 w-2 rounded-full" style={{ background: STATUS_COLOR[row.status] }} aria-hidden="true" />{row.status}</span></td>
                    <td className="cb-muted whitespace-nowrap py-1.5 pl-3.5 pr-5 text-right">{row.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {shown.length === 0 && <p className="cb-muted px-5 py-10 text-center" role="status">Aucun graphique ne correspond. Modifiez la recherche.</p>}
          </div>
        </Land>
      </div>
    </div>
  );
}
