import { resultBadge, type Outcome } from "@/lib/trade-result";

/** Badge discret du résultat d'un setup clôturé : « Gagné +2,57R », « Perdu -1R », « Breakeven ». */
export function ResultBadge({ outcome, r }: { outcome: Outcome; r: number | null | undefined }) {
  const { text, tone } = resultBadge(outcome, r ?? null);
  const color = tone === "win" ? "var(--cb-up)" : tone === "loss" ? "var(--cb-down)" : null;
  return (
    <span
      className={`inline-flex h-[22px] items-center whitespace-nowrap rounded-full px-2.5 text-[11.5px] font-semibold ${color ? "" : "cb-well cb-muted"}`}
      style={color ? { color, background: `color-mix(in srgb, ${color} 14%, transparent)` } : undefined}
    >
      {text}
    </span>
  );
}
