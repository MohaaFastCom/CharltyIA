"use client";

import { useEffect, useMemo, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { motion } from "motion/react";
import { ArrowDown, ArrowUp, Check, Search, TriangleAlert } from "lucide-react";
import { CLOSE_CHOICES, realizedR, signedR, type Outcome } from "@/lib/trade-result";
import { price, riskReward, setupStatuses, type Setup, type SetupStatus } from "./data";
import { ResultBadge } from "./result-badge";
import { Avatar, BACK, Count, EXPO, Land, Segmented, Sheet, num, ratio2 } from "./kit";

export const FLOW: SetupStatus[] = ["À valider", "En cours", "Exécutés"];
export const NEXT: Partial<Record<SetupStatus, { status: SetupStatus; label: string }>> = {
  "À valider": { status: "En cours", label: "Valider le setup" },
  "En cours": { status: "Exécutés", label: "Marquer comme exécuté" },
};
const DOT: Record<SetupStatus, string> = { "À valider": "var(--cb-warn)", "En cours": "var(--cb-sea)", "Exécutés": "var(--cb-up)", "Alertes": "var(--cb-down)" };
const initials = (name: string) => name.slice(0, 2).toUpperCase();

export function StatusDot({ s }: { s: SetupStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-[12.5px] font-medium">
      <span className="h-2 w-2 rounded-full" style={{ background: DOT[s] }} aria-hidden="true" />
      {s}
    </span>
  );
}

type Tab = "Tous" | SetupStatus;
type Side = "all" | "Long" | "Short";

export function SetupsView({ setups, onOpen }: { setups: Setup[]; onOpen: (id: string) => void }) {
  const [tab, setTab] = useState<Tab>("Tous");
  const [side, setSide] = useState<Side>("all");
  const [q, setQ] = useState("");
  const counts = useMemo(() => {
    const c: Partial<Record<Tab, number>> = { Tous: setups.length };
    setupStatuses.forEach((s) => { c[s] = setups.filter((x) => x.status === s).length; });
    return c;
  }, [setups]);
  const shown = setups.filter((s) => (tab === "Tous" || s.status === tab) && (side === "all" || s.side === side) && (!q.trim() || `${s.id} ${s.name} ${s.description} ${s.source}`.toLowerCase().includes(q.trim().toLowerCase())));
  const stats = [
    { label: "À valider", value: counts["À valider"] ?? 0, meta: "Vérifiez niveaux et risque" },
    { label: "En cours", value: counts["En cours"] ?? 0, meta: "Positions suivies" },
    { label: "Exécutés", value: counts["Exécutés"] ?? 0, meta: "Objectifs atteints" },
    { label: "Alertes", value: counts["Alertes"] ?? 0, meta: "À surveiller" },
  ];
  return (
    <div className="flex flex-col gap-4">
      <section aria-label="Chiffres des setups" className="grid grid-cols-2 gap-4 max-sm:gap-2.5 xl:grid-cols-4">
        {stats.map((s, i) => (
          <motion.div key={s.label} className={`${i === 0 ? "cb-tile cb-sky" : "cb-pane"} grid min-w-0 content-start gap-1.5 rounded-[22px] px-5 py-[18px] max-sm:p-4`} initial={{ opacity: 0, y: 26, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} transition={{ duration: 0.9, ease: EXPO, delay: 0.1 + i * 0.07 }}>
            <p className="cb-muted text-[12.5px] font-semibold">{s.label}</p>
            <p className="cb-hero text-[26px] font-semibold leading-[1.1] tracking-[-0.025em] max-sm:text-[22px]"><Count value={s.value} format={num} duration={1.1} delay={0.3} /></p>
            <p className="cb-faint truncate text-[12.5px]">{s.meta}</p>
          </motion.div>
        ))}
      </section>

      <motion.div className="grid gap-3" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}>
        <div className="cb-noscroll -m-[3px] overflow-x-auto p-[3px]">
          <div className="min-w-max">
            <Segmented tabs label="Statut du setup" items={(["Tous", ...setupStatuses] as Tab[]).map((id) => ({ id, label: id }))} value={tab} onChange={setTab} counts={counts} />
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Sens">
            {([["all", "Tous les sens"], ["Long", "Long"], ["Short", "Short"]] as const).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={side === id} onClick={() => setSide(id)} className={`h-8 rounded-full px-[13px] text-[12.5px] font-semibold transition-colors ${side === id ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]" : "cb-muted bg-[var(--cb-glass-2)] shadow-[inset_0_0_0_1px_var(--cb-line)] hover:text-[var(--cb-text)]"}`}>{label}</button>
            ))}
          </div>
          <label className="relative ml-auto min-w-0 flex-[1_1_220px] sm:max-w-[320px]">
            <span className="sr-only">Rechercher un setup</span>
            <Search size={16} className="cb-faint pointer-events-none absolute left-[13px] top-1/2 -translate-y-1/2" aria-hidden="true" />
            <input className="cb-input rounded-full pl-9 max-md:text-base" placeholder="Référence, paire ou source" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
        </div>
      </motion.div>

      <Land i={4} className="cb-pane overflow-hidden" label="Setups">
        <div className="cb-scroll overflow-x-auto">
          <table className="w-full border-collapse text-[13.5px]">
            <thead>
              <tr className="cb-muted bg-[var(--cb-surface-2)] text-left text-xs">
                <th scope="col" className="whitespace-nowrap border-b border-[var(--cb-line)] py-2.5 pl-5 pr-3.5 font-semibold max-sm:pl-4">Graphique</th>
                <th scope="col" className="whitespace-nowrap border-b border-[var(--cb-line)] px-3.5 py-2.5 font-semibold max-md:hidden">Heure</th>
                <th scope="col" className="whitespace-nowrap border-b border-[var(--cb-line)] px-3.5 py-2.5 font-semibold max-lg:hidden">Source</th>
                <th scope="col" className="whitespace-nowrap border-b border-[var(--cb-line)] px-3.5 py-2.5 font-semibold">Sens</th>
                <th scope="col" className="whitespace-nowrap border-b border-[var(--cb-line)] px-3.5 py-2.5 text-right font-semibold max-md:hidden">R/R</th>
                <th scope="col" className="whitespace-nowrap border-b border-[var(--cb-line)] py-2.5 pl-3.5 pr-5 font-semibold">Statut</th>
              </tr>
            </thead>
            <tbody key={`${tab}-${side}`}>
              {shown.map((s, i) => (
                <motion.tr
                  key={s.id}
                  tabIndex={0}
                  aria-label={`Setup ${s.id}, ${s.name}, ${s.status}`}
                  onClick={() => onOpen(s.id)}
                  onKeyDown={(e: ReactKeyboardEvent) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(s.id); } }}
                  className="cb-row cursor-pointer border-b border-[var(--cb-line)] last:border-b-0 focus-visible:outline-offset-[-2px]"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, ease: BACK, delay: Math.min(i, 10) * 0.035 + 0.1 }}
                >
                  <td className="whitespace-nowrap py-1.5 pl-5 pr-3.5 max-sm:pl-4">
                    <span className="flex h-[52px] items-center gap-2.5 leading-[1.3]">
                      <Avatar label={initials(s.name)} size={30} />
                      <span className="min-w-0"><b className="block font-semibold">{s.name}</b><small className="cb-faint block max-w-[300px] truncate text-xs">{s.id} · {s.description}</small></span>
                    </span>
                  </td>
                  <td className="cb-muted whitespace-nowrap px-3.5 py-1.5 max-md:hidden">{s.time}</td>
                  <td className="cb-muted whitespace-nowrap px-3.5 py-1.5 max-lg:hidden">{s.source}</td>
                  <td className="whitespace-nowrap px-3.5 py-1.5"><span className="inline-flex items-center gap-1 font-semibold">{s.side === "Long" ? <ArrowUp size={14} aria-hidden="true" /> : <ArrowDown size={14} aria-hidden="true" />}{s.side}</span></td>
                  <td className="whitespace-nowrap px-3.5 py-1.5 text-right max-md:hidden">1 : {ratio2(riskReward(s))}</td>
                  <td className="whitespace-nowrap py-1.5 pl-3.5 pr-5"><span className="inline-flex items-center gap-2"><StatusDot s={s.status} />{s.status === "Exécutés" && s.outcome ? <ResultBadge outcome={s.outcome} r={s.realizedR} /> : null}</span></td>
                </motion.tr>
              ))}
            </tbody>
          </table>
          {!shown.length && (
            <div className="cb-muted grid place-items-center gap-1.5 px-4 py-14 text-center" role="status">
              <b className="font-semibold text-[var(--cb-text)]">{setups.length ? "Aucun setup ici" : "Aucun setup pour l’instant"}</b>
              <span>{setups.length ? "Changez de statut ou effacez la recherche." : "Analysez un graphique, puis ajoutez-le aux setups."}</span>
            </div>
          )}
        </div>
      </Land>
    </div>
  );
}

/** Choix du résultat à la clôture d'un setup « En cours ». */
function OutcomePicker({ rr, value, onChange }: { rr: number; value: Outcome | null; onChange: (outcome: Outcome) => void }) {
  return (
    <div role="radiogroup" aria-label="Résultat du trade" className="grid gap-2">
      <p className="text-[13px] font-semibold">Résultat du trade</p>
      {CLOSE_CHOICES.map(({ outcome, label }) => {
        const r = realizedR(outcome, rr);
        const on = value === outcome;
        return (
          <button
            key={outcome}
            type="button"
            role="radio"
            aria-checked={on}
            disabled={r == null}
            onClick={() => onChange(outcome)}
            className={`cb-well flex items-center justify-between gap-3 rounded-2xl px-4 py-3 text-left transition-shadow disabled:opacity-40 ${on ? "shadow-[inset_0_0_0_2px_var(--cb-pill)]" : "hover:shadow-[inset_0_0_0_1px_var(--cb-line)]"}`}
          >
            <span className="flex items-center gap-2.5 text-[14.5px] font-semibold">
              <span className={`grid h-[18px] w-[18px] place-items-center rounded-full ${on ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]" : "shadow-[inset_0_0_0_1.5px_var(--cb-line)]"}`} aria-hidden="true">{on && <Check size={12} strokeWidth={3} />}</span>
              {label}
            </span>
            <span className="cb-faint text-[12.5px]">{r == null ? "—" : outcome === "breakeven" ? "0 R" : `${signedR(r)} R`}</span>
          </button>
        );
      })}
    </div>
  );
}

export function SetupSheet({ setup, onClose, onAdvance, onResult }: { setup: Setup | null; onClose: () => void; onAdvance: (id: string) => void; onResult?: (id: string, outcome: Outcome) => void }) {
  const [held, setHeld] = useState<Setup | null>(setup);
  const [picked, setPicked] = useState<{ id: string; outcome: Outcome } | null>(null);
  useEffect(() => { if (setup) setHeld(setup); }, [setup]);
  const s = setup ?? held;
  const reach = s ? FLOW.indexOf(s.status) : 0;
  const next = s ? NEXT[s.status] : undefined;
  // Un setup « En cours » se clôture en choisissant son résultat ; sans `onResult`, l'ancien bouton reste en place.
  const closing = !!s && !!onResult && s.status === "En cours";
  const choice = s && picked?.id === s.id ? picked.outcome : null;
  return (
    <Sheet
      open={!!setup}
      onClose={onClose}
      title={s ? s.name : "Setup"}
      footer={s && (closing ? (
        <>
          <button type="button" className="cb-btn cb-btn-ghost" onClick={onClose}>Annuler</button>
          <button type="button" className="cb-btn cb-btn-ink" disabled={!choice} onClick={() => choice && onResult?.(s.id, choice)}>Valider le résultat</button>
        </>
      ) : next ? <button type="button" className="cb-btn cb-btn-ink" onClick={() => onAdvance(s.id)}>{next.label}</button> : <button type="button" className="cb-btn cb-btn-ink" onClick={onClose}>Fermer</button>)}
    >
      {s && (
        <>
          <div className="cb-faint flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px]">
            <StatusDot s={s.status} />{s.status === "Exécutés" && s.outcome ? <ResultBadge outcome={s.outcome} r={s.realizedR} /> : null}<span>Analysé à {s.time}</span><span>{s.source}</span>
          </div>
          <p className="cb-muted text-[14px]">{s.description}</p>
          {reach >= 0 ? (
            <ol className="relative m-0 grid list-none grid-cols-3 p-0" aria-label={`Avancement : ${s.status}`}>
              <span className="cb-well absolute left-[16.67%] right-[16.67%] top-[13px] h-[3px] rounded-full" aria-hidden="true">
                <motion.span className="block h-full origin-left rounded-full bg-[var(--cb-primary)]" initial={{ scaleX: 0 }} animate={{ scaleX: reach / 2 }} transition={{ duration: 0.8, ease: EXPO, delay: 0.25 }} />
              </span>
              {FLOW.map((step, i) => {
                const done = i <= reach;
                return (
                  <li key={step} className="relative grid justify-items-center gap-1.5 text-center" aria-current={i === reach ? "step" : undefined}>
                    <span className={`grid h-[27px] w-[27px] place-items-center rounded-full text-xs font-bold ${done ? "bg-[var(--cb-pill)] text-[var(--cb-on-pill)]" : "cb-well cb-faint"}`}>{done ? <Check size={14} strokeWidth={2.6} aria-hidden="true" /> : i + 1}</span>
                    <span className={`text-xs ${i === reach ? "font-bold" : "cb-muted font-medium"}`}>{step}</span>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="cb-well flex items-start gap-2.5 rounded-2xl p-3.5 text-[13.5px]"><TriangleAlert size={18} className="mt-px flex-none text-[var(--cb-down)]" aria-hidden="true" />Alerte active : surveillez ce niveau avant d&apos;entrer.</p>
          )}
          {closing && <OutcomePicker rr={riskReward(s)} value={choice} onChange={(outcome) => setPicked({ id: s.id, outcome })} />}
          <dl className="m-0 grid grid-cols-2 gap-2.5">
            {[["Entry", price(s.entry)], ["Stop loss", price(s.stop)], ["Take profit", price(s.target)], ["Risk/reward", `1 : ${ratio2(riskReward(s))}`], ["Sens", s.side], ["Référence", s.id], ...(s.status === "Exécutés" && s.outcome ? [["Résultat", s.outcome === "win" ? "Gagné" : s.outcome === "loss" ? "Perdu" : "Breakeven"], ["R réalisé", `${signedR(s.realizedR ?? 0)} R`]] : [])].map(([label, value]) => (
              <div key={label} className="cb-well grid gap-0.5 rounded-2xl px-3.5 py-3"><dt className="cb-faint text-xs">{label}</dt><dd className="m-0 text-[15px] font-semibold">{value}</dd></div>
            ))}
          </dl>
        </>
      )}
    </Sheet>
  );
}
