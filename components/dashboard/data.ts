import { realizedR, type ClosedTrade, type Outcome } from "@/lib/trade-result";

export const periods = ["7 jours", "30 jours", "90 jours"] as const;
export type Period = (typeof periods)[number];

export type View = "dashboard" | "performance" | "setups";

type Stats = {
  setups: number;
  setupsChange: string;
  winrate: number;
  winrateChange: string;
  rr: number;
  rrChange: string;
  pnlChange: string;
  axis: string[];
  gains: number[];
  losses: number[];
  winrates: number[];
  counts: number[];
  mix: number[];
};

export const analytics: Record<Period, Stats> = {
  "7 jours": {
    setups: 312, setupsChange: "+4,7 %", winrate: 61.2, winrateChange: "+1,9 %", rr: 1.86, rrChange: "+3,1 %", pnlChange: "+6,2 %",
    axis: ["3 déc", "4 déc", "5 déc", "6 déc", "7 déc", "8 déc", "9 déc"],
    gains: [420, 610, 380, 740, 520, 690, 860],
    losses: [260, 300, 410, 290, 340, 280, 310],
    winrates: [57, 62, 54, 66, 59, 63, 67],
    counts: [38, 49, 41, 52, 34, 45, 53],
    mix: [44, 34, 22],
  },
  "30 jours": {
    setups: 1284, setupsChange: "+9,6 %", winrate: 58.4, winrateChange: "+2,4 %", rr: 1.8, rrChange: "+5,3 %", pnlChange: "+8,3 %",
    axis: ["10 nov", "15 nov", "20 nov", "25 nov", "29 nov", "4 déc", "9 déc"],
    gains: [1450, 1820, 1380, 2210, 1960, 2140, 2580],
    losses: [1050, 1180, 1240, 980, 1420, 1190, 1320],
    winrates: [54, 57, 52, 61, 58, 60, 64],
    counts: [162, 188, 171, 204, 176, 183, 200],
    mix: [46, 31, 23],
  },
  "90 jours": {
    setups: 3562, setupsChange: "+17,5 %", winrate: 56.9, winrateChange: "+3,8 %", rr: 1.71, rrChange: "+18,4 %", pnlChange: "+13,4 %",
    axis: ["11 sept", "26 sept", "11 oct", "26 oct", "10 nov", "25 nov", "9 déc"],
    gains: [3900, 4650, 4200, 5100, 5600, 6150, 7300],
    losses: [2900, 3200, 3450, 3050, 3600, 3350, 3800],
    winrates: [52, 55, 53, 57, 58, 60, 62],
    counts: [452, 498, 471, 522, 508, 541, 570],
    mix: [49, 29, 22],
  },
};

export const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

export const assetClasses = ["Forex", "Crypto", "Indices"];

export const pairs = [
  { pair: "XAUUSD", group: "Forex et métaux", setups: 342, winrate: 63.1, pnl: 2140 },
  { pair: "EURUSD", group: "Forex et métaux", setups: 249, winrate: 55.8, pnl: 730 },
  { pair: "BTCUSDT", group: "Crypto", setups: 398, winrate: 57.4, pnl: 1620 },
  { pair: "NAS100", group: "Indices", setups: 214, winrate: 59.3, pnl: 910 },
  { pair: "US30", group: "Indices", setups: 81, winrate: 44.2, pnl: -240 },
];

export const dailyAnalyses = [
  { label: "Jeu", valid: 38, review: 11 },
  { label: "Ven", valid: 46, review: 9 },
  { label: "Sam", valid: 21, review: 6 },
  { label: "Dim", valid: 18, review: 4 },
  { label: "Lun", valid: 44, review: 13 },
  { label: "Mar", valid: 49, review: 10 },
  { label: "Mer", valid: 53, review: 8 },
];

export type ActivityStatus = "Setup A+" | "Risque élevé" | "En attente";
export type ActivityRow = { id: string; chart: string; bias: "Haussier" | "Baissier"; status: ActivityStatus; time: string };

export const initialActivity: ActivityRow[] = [
  { id: "A-108", chart: "XAUUSD H1", bias: "Haussier", status: "Setup A+", time: "10:38" },
  { id: "A-107", chart: "BTCUSDT 15m", bias: "Baissier", status: "Risque élevé", time: "10:24" },
  { id: "A-106", chart: "NASDAQ M5", bias: "Haussier", status: "En attente", time: "10:07" },
  { id: "A-105", chart: "EURUSD H4", bias: "Baissier", status: "Setup A+", time: "09:51" },
  { id: "A-104", chart: "US30 M15", bias: "Haussier", status: "En attente", time: "09:06" },
];

export const setupStatuses = ["À valider", "En cours", "Exécutés", "Alertes"] as const;
export type SetupStatus = (typeof setupStatuses)[number];

export type Setup = {
  id: string;
  name: string;
  description: string;
  source: string;
  side: "Long" | "Short";
  status: SetupStatus;
  time: string;
  entry: number;
  stop: number;
  target: number;
  /** Résultat une fois le setup clôturé (status « Exécutés »). */
  outcome?: Outcome | null;
  /** R réalisé : +R/R si gagné, -1 si perdu, 0 si breakeven. */
  realizedR?: number | null;
  /** Date de clôture (ISO 8601). */
  closedAt?: string | null;
};

export const initialSetups: Setup[] = [
  { id: "CH-241", name: "XAUUSD H1", description: "Retest d'un order block haussier après balayage des creux.", source: "TradingView", side: "Long", status: "À valider", time: "10:42", entry: 4182.4, stop: 4169.1, target: 4218.3 },
  { id: "CH-238", name: "EURUSD H4", description: "Rejet sous la résistance, structure baissière intacte.", source: "MetaTrader", side: "Short", status: "À valider", time: "10:16", entry: 1.1648, stop: 1.1682, target: 1.157 },
  { id: "CH-235", name: "BTCUSDT 15m", description: "Cassure confirmée, attente du retour sur la zone.", source: "TradingView", side: "Long", status: "En cours", time: "09:52", entry: 91250, stop: 90600, target: 92900 },
  { id: "CH-232", name: "NAS100 M5", description: "Continuation après prise de liquidité à l'ouverture.", source: "TradingView", side: "Long", status: "En cours", time: "09:23", entry: 25410, stop: 25372, target: 25496 },
  { id: "CH-229", name: "XAUUSD M15", description: "Objectif atteint sur le sommet de la séance asiatique.", source: "MetaTrader", side: "Long", status: "Exécutés", time: "08:48", entry: 4161, stop: 4154, target: 4179 },
  { id: "CH-227", name: "US30 M15", description: "Annonce macro proche : le niveau de risque est relevé.", source: "TradingView", side: "Short", status: "Alertes", time: "08:41", entry: 47320, stop: 47410, target: 47150 },
];

const decimals = (value: number) => (value < 10 ? 4 : value < 10000 ? 2 : 0);
export const price = (value: number) => value.toLocaleString("fr-FR", { minimumFractionDigits: decimals(value), maximumFractionDigits: decimals(value) });
export const riskReward = (setup: Pick<Setup, "entry" | "stop" | "target">) => Math.abs(setup.target - setup.entry) / Math.abs(setup.entry - setup.stop);

const decimal = (digits: number) => new Intl.NumberFormat("fr-FR", { minimumFractionDigits: digits, maximumFractionDigits: digits });
const money = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
const one = decimal(1);
const two = decimal(2);
const whole = decimal(0);

export const formats = {
  number: (value: number) => whole.format(Math.round(value)),
  money: (value: number) => money.format(value),
  percent: (value: number) => `${one.format(value)} %`,
  ratio: (value: number) => two.format(value),
};
export type Format = keyof typeof formats;

export const dailyRisk = { used: 1.2, limit: 2 };

export const parseChange = (value: string) => Number(value.replace(/[^\d,+-]/g, "").replace(",", ".")) / 100;

export const nets = (stats: { gains: number[]; losses: number[] }) => stats.gains.map((gain, i) => gain - stats.losses[i]);

/** Clôture un setup : statut « Exécutés », résultat, R réalisé (+R/R, -1 ou 0) et date. Sans effet si le gain ne peut pas être chiffré. */
export function closeSetup(setups: Setup[], id: string, outcome: Outcome, now: Date = new Date()): Setup[] {
  return setups.map((setup) => {
    if (setup.id !== id || setup.status === "Exécutés") return setup;
    const r = realizedR(outcome, riskReward(setup));
    if (r == null) return setup;
    return { ...setup, status: "Exécutés", outcome, realizedR: r, closedAt: now.toISOString() };
  });
}

/** Trades clôturés avec un résultat, du plus ancien au plus récent (les setups sans date gardent l'ordre de la liste, du plus récent au plus ancien). */
export function closedTrades(setups: Setup[]): ClosedTrade[] {
  return setups
    .map((setup, index) => ({ setup, index }))
    .filter(({ setup }) => setup.status === "Exécutés" && !!setup.outcome && setup.realizedR != null)
    .sort((a, b) => {
      const ta = a.setup.closedAt ? Date.parse(a.setup.closedAt) : Number.NEGATIVE_INFINITY;
      const tb = b.setup.closedAt ? Date.parse(b.setup.closedAt) : Number.NEGATIVE_INFINITY;
      if (ta !== tb) return ta < tb ? -1 : 1;
      return b.index - a.index;
    })
    .map(({ setup }) => ({
      id: setup.id,
      name: setup.name,
      side: setup.side,
      rr: riskReward(setup),
      outcome: setup.outcome as Outcome,
      realizedR: setup.realizedR as number,
    }));
}
