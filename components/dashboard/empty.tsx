"use client";

import { ScanLine } from "lucide-react";
import type { UsageInfo } from "@/lib/analysis";
import { closedTrades, type Setup } from "./data";
import { LivePerformance } from "./live-performance";

/** Vues Dashboard et Performance d'un compte neuf : tout à zéro, aucune donnée inventée.
 *  Dès que `setups` contient un trade clôturé, la vue Performance affiche les vrais chiffres. */
export function EmptyPanel({ kind, usage, pending, running, executed, onAnalyze, setups }: { kind: "dashboard" | "performance"; usage: UsageInfo | null; pending: number; running: number; executed: number; onAnalyze: () => void; setups?: Setup[] }) {
  const trades = setups ? closedTrades(setups) : [];
  // Page Performance : uniquement les vrais chiffres dès qu'un trade est clôturé.
  if (kind === "performance" && trades.length > 0) return <LivePerformance trades={trades} />;
  const tiles = [
    { label: "Analyses restantes", value: usage ? `${usage.remaining} / ${usage.limit}` : "—", meta: usage?.window === "month" ? "Ce mois-ci" : "Aujourd’hui" },
    { label: "À valider", value: String(pending), meta: "Setups en attente" },
    { label: "En cours", value: String(running), meta: "Positions suivies" },
    { label: "Exécutés", value: String(executed), meta: "Objectifs atteints" },
  ];
  return (
    <div className="flex flex-col gap-4">
      {kind === "dashboard" && (
        <section aria-label="Vos chiffres" className="grid grid-cols-2 gap-4 max-sm:gap-2.5 xl:grid-cols-4">
          {tiles.map((t, i) => (
            <div key={t.label} className={`${i === 0 ? "cb-tile cb-sky" : "cb-pane"} grid min-w-0 content-start gap-1.5 rounded-[22px] px-5 py-[18px] max-sm:p-4`}>
              <p className="cb-muted text-[12.5px] font-semibold">{t.label}</p>
              <p className="cb-hero text-[26px] font-semibold leading-[1.1] tracking-[-0.025em] max-sm:text-[22px]">{t.value}</p>
              <p className="cb-faint truncate text-[12.5px]">{t.meta}</p>
            </div>
          ))}
        </section>
      )}
      {kind === "dashboard" && trades.length > 0 ? (
        // Tableau de bord : mêmes chiffres, courbe et derniers trades que la page Performance, sous les compteurs.
        <LivePerformance trades={trades} />
      ) : (
      <div className="cb-pane grid place-items-center gap-3 rounded-[22px] px-6 py-16 text-center">
        <ScanLine size={28} aria-hidden="true" className="cb-faint" />
        <p className="text-[17px] font-semibold">{kind === "dashboard" ? "Rien à afficher pour l’instant" : "Aucun trade exécuté pour l’instant"}</p>
        <p className="cb-muted max-w-md text-[14px]">
          {kind === "dashboard"
            ? "Analysez votre premier graphique, puis ajoutez-le à vos setups. Vos chiffres commencent à zéro."
            : "Le PnL et le winrate sont calculés à partir de vos setups exécutés. Clôturez un setup en cours (gagné, perdu ou breakeven) pour les voir apparaître."}
        </p>
        <button type="button" className="cb-btn cb-btn-ink mt-2" onClick={onAnalyze}>Analyser un graphique</button>
      </div>
      )}
    </div>
  );
}
