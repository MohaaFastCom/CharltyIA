/* Résultat d'un setup clôturé et statistiques de performance.
   Tout est exprimé en R (1 R = le risque pris sur le trade), jamais en argent. */

export type Outcome = "win" | "loss" | "breakeven";

export const OUTCOMES: readonly Outcome[] = ["win", "loss", "breakeven"];

export const isOutcome = (value: unknown): value is Outcome => value === "win" || value === "loss" || value === "breakeven";

const round2 = (value: number) => Math.round(value * 100) / 100;

/** R réalisé : +rr si gagné, -1 si perdu, 0 si breakeven. null si le R/R prévu est inutilisable (gagné impossible à chiffrer). */
export function realizedR(outcome: Outcome, rr: number): number | null {
  if (outcome === "loss") return -1;
  if (outcome === "breakeven") return 0;
  return Number.isFinite(rr) && rr > 0 ? round2(rr) : null;
}

/** Choix proposés à la clôture d'un setup. */
export const CLOSE_CHOICES: { outcome: Outcome; label: string }[] = [
  { outcome: "win", label: "Gagné (TP)" },
  { outcome: "loss", label: "Perdu (SL)" },
  { outcome: "breakeven", label: "Breakeven / Annulé" },
];

const plain = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
const fixed = new Intl.NumberFormat("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const sign = (r: number) => (r > 0 ? "+" : r < 0 ? "-" : "");

/** « +2,57 », « -1 », « 0 » */
export const signedR = (r: number) => `${sign(r)}${plain.format(Math.abs(r))}`;

/** « +4,14 R », « -1,00 R », « 0,00 R » (cartes et courbe de performance) */
export const totalR = (r: number) => `${sign(round2(r))}${fixed.format(Math.abs(round2(r)))} R`;

export type BadgeTone = "win" | "loss" | "flat";

/** Texte du badge : « Gagné +2,57R », « Perdu -1R », « Breakeven ». */
export function resultBadge(outcome: Outcome, r: number | null): { text: string; tone: BadgeTone } {
  if (outcome === "win") return { text: r != null ? `Gagné ${signedR(r)}R` : "Gagné", tone: "win" };
  if (outcome === "loss") return { text: `Perdu ${signedR(r ?? -1)}R`, tone: "loss" };
  return { text: "Breakeven", tone: "flat" };
}

export const outcomeWord = (outcome: Outcome) => (outcome === "win" ? "Gagné" : outcome === "loss" ? "Perdu" : "BE");

/** Un trade clôturé, prêt à être compté. `rr` est le R/R prévu au départ. */
export type ClosedTrade = {
  id: string;
  name: string;
  side: "Long" | "Short";
  rr: number;
  outcome: Outcome;
  realizedR: number;
};

export type PerformanceSummary = {
  total: number;
  wins: number;
  losses: number;
  breakevens: number;
  /** Part de trades gagnés sur tous les trades clôturés, en % (un breakeven compte comme non gagné). */
  winrate: number;
  totalR: number;
  /** Moyenne du R/R prévu des trades clôturés. */
  averageRR: number;
  /** Courbe du R cumulé : démarre à 0, puis un point par trade (du plus ancien au plus récent). */
  curve: { index: number; id: string; cumulative: number }[];
};

/** `trades` doit être trié du plus ancien au plus récent. */
export function summarize(trades: ClosedTrade[]): PerformanceSummary {
  const wins = trades.filter((t) => t.outcome === "win").length;
  const losses = trades.filter((t) => t.outcome === "loss").length;
  const total = trades.length;
  let running = 0;
  const curve = [{ index: 0, id: "", cumulative: 0 }];
  trades.forEach((trade, i) => {
    running = round2(running + trade.realizedR);
    curve.push({ index: i + 1, id: trade.id, cumulative: running });
  });
  const rrs = trades.map((t) => t.rr).filter((v) => Number.isFinite(v));
  return {
    total,
    wins,
    losses,
    breakevens: total - wins - losses,
    winrate: total ? (wins / total) * 100 : 0,
    totalR: running,
    averageRR: rrs.length ? round2(rrs.reduce((a, b) => a + b, 0) / rrs.length) : 0,
    curve,
  };
}
