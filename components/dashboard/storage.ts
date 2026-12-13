import { isOutcome } from "@/lib/trade-result";
import { setupStatuses, type Setup } from "./data";

/* Enregistrement local des setups (navigateur de l'utilisateur) : sans lui, ils disparaissent au rechargement de la page. */

const MAX_SETUPS = 500;
const text = (value: unknown, fallback = "") => (typeof value === "string" ? value : fallback);
const finite = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

/** Remet en forme des données lues dans le navigateur : tout ce qui est invalide est écarté, rien ne fait planter la page. */
export function parseSetups(raw: unknown): Setup[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const out: Setup[] = [];
  for (const item of raw.slice(0, MAX_SETUPS)) {
    if (!item || typeof item !== "object") continue;
    const r = item as Record<string, unknown>;
    const status = setupStatuses.find((s) => s === r.status);
    const side = r.side === "Long" || r.side === "Short" ? r.side : null;
    if (typeof r.id !== "string" || !r.id || seen.has(r.id) || !status || !side) continue;
    if (!finite(r.entry) || !finite(r.stop) || !finite(r.target)) continue;
    seen.add(r.id);
    const realizedR = isOutcome(r.outcome) && finite(r.realizedR) ? r.realizedR : null;
    out.push({
      id: r.id,
      name: text(r.name, r.id),
      description: text(r.description),
      source: text(r.source, "Import"),
      side,
      status,
      time: text(r.time),
      entry: r.entry,
      stop: r.stop,
      target: r.target,
      outcome: realizedR != null && isOutcome(r.outcome) ? r.outcome : null,
      realizedR,
      closedAt: typeof r.closedAt === "string" ? r.closedAt : null,
    });
  }
  return out;
}

export function loadSetups(key: string): Setup[] {
  try {
    const stored = window.localStorage.getItem(key);
    return stored ? parseSetups(JSON.parse(stored)) : [];
  } catch {
    return [];
  }
}

export function saveSetups(key: string, setups: Setup[]) {
  try {
    window.localStorage.setItem(key, JSON.stringify(setups.slice(0, MAX_SETUPS)));
  } catch {}
}
