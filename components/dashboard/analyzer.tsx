"use client";

import Link from "next/link";
import { useState, type DragEvent } from "react";
import { ImageUp, RotateCcw, UserPlus } from "lucide-react";
import { ChartArt } from "@/components/shared/chart-art";
import { hasLevels, type ChartAnalysis, type UsageInfo } from "@/lib/analysis";
import { requestAnalysis, type AnalyzeError } from "@/lib/analyze-client";
import { buildPlan } from "@/lib/chart-plan";
import { TrialPopup } from "@/components/shared/trial-popup";
import { FREE_RULE, FREE_RULE_AFTER } from "@/lib/plans";
import { price, riskReward } from "./data";
import { PlanActions, PlanViewer } from "./plan-viewer";
import { Sheet, ratio2 } from "./kit";

export { requestAnalysis, type AnalyzeError };

export type Upload = {
  id: number;
  name: string;
  url: string | null;
  status: "loading" | "done" | "error";
  sample: boolean;
  result?: ChartAnalysis;
  error?: AnalyzeError;
  added: boolean;
};

// Tracé de démonstration (positions calées sur le graphique d'exemple ChartArt).
const SAMPLE_PLAN = buildPlan(
  {
    entry_y: 686,
    stop_y: 888,
    target_y: 143,
    trade_x_start: 630,
    trade_x_end: 985,
    zones: [
      { kind: "order_block", label: "Order block", x_left: 402, x_right: 994, y_top: 671, y_bottom: 857 },
      { kind: "sellside_liquidity", label: "Sell-side Liquidity", x_left: 293, x_right: 461, y_top: 756, y_bottom: 756 },
      { kind: "mss", label: "MSS", x_left: 221, x_right: 485, y_top: 484, y_bottom: 484 },
      { kind: "bullish_fvg", label: "Bullish FVG", x_left: 437, x_right: 509, y_top: 547, y_bottom: 640 },
    ],
    path: [
      { x: 630, y: 686 },
      { x: 678, y: 500 },
      { x: 702, y: 531 },
      { x: 750, y: 345 },
      { x: 798, y: 267 },
      { x: 870, y: 143 },
    ],
  },
  { side: "Long", entry: 4182.4, stop: 4169.1, target: 4218.3 },
);

export const SAMPLE_ANALYSIS: ChartAnalysis = {
  instrument: "XAUUSD",
  timeframe: "H1",
  bias: "Haussier",
  side: "Long",
  structure: "BOS haussier",
  liquidity: "Creux balayés",
  zone: "Order block en retest",
  probability: 68,
  confidence: "Moyenne",
  entry: 4182.4,
  stop: 4169.1,
  target: 4218.3,
  summary: "Le prix a balayé les creux puis cassé la structure à la hausse. Le retest de l’order block est le scénario d’entrée.",
  risks: ["Annonce macro proche", "Invalidation sous 4169"],
  plan: SAMPLE_PLAN,
};

function DropZone({ onFile, onSample }: { onFile: (file: File) => void; onSample: () => void }) {
  const [over, setOver] = useState(false);
  const [error, setError] = useState("");
  const take = (file?: File) => {
    if (!file) return;
    if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
      setError("Ce fichier n'est pas pris en charge. Importez un PNG, JPG ou WebP.");
      return;
    }
    setError("");
    onFile(file);
  };
  const drop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setOver(false);
    take(event.dataTransfer.files[0]);
  };
  return (
    <div className="grid gap-3">
      <label className="cb-drop" data-over={over} onDragOver={(event) => { event.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={drop}>
        <ImageUp size={26} aria-hidden="true" />
        <span className="grid gap-1">
          <strong className="text-[15px] font-semibold">Déposez une capture de graphique</strong>
          <small className="cb-faint text-[12.5px]">ou cliquez pour choisir un PNG, JPG ou WebP. L&apos;image est envoyée pour analyse et n&apos;est pas conservée.</small>
        </span>
        <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(event) => { take(event.target.files?.[0]); event.target.value = ""; }} />
      </label>
      <button type="button" className="cb-btn" onClick={onSample}>Voir un exemple d&apos;analyse</button>
      {error && <p className="text-[13px] text-[var(--cb-down)]" role="alert">{error}</p>}
    </div>
  );
}

function UsageLine({ usage }: { usage: UsageInfo | null }) {
  if (!usage) return null;
  const when = usage.window === "day" ? "aujourd’hui" : "ce mois-ci";
  const label = usage.tier === "guest" ? "analyses gratuites" : "analyses";
  return (
    <p className="cb-faint text-[12.5px]">
      {usage.remaining} {label} restantes {when} sur {usage.limit}
    </p>
  );
}

function SignupCard({ signedIn, tier }: { signedIn: boolean; tier: UsageInfo["tier"] | undefined }) {
  if (tier === "starter" || tier === "pro") return null;
  return (
    <div className="cb-well grid gap-3 rounded-2xl p-4 text-[13.5px]">
      <p>
        {signedIn ? "Besoin de plus d’analyses ? Starter en inclut 60 par mois, Trader Pro en inclut 300." : FREE_RULE} {FREE_RULE_AFTER}
      </p>
      <div className="flex flex-wrap gap-2.5">
        {!signedIn && (
          <Link href="/auth?mode=signup&next=/onboarding" className="cb-btn cb-btn-ink"><UserPlus size={15} aria-hidden="true" />Créer un compte gratuit</Link>
        )}
        <Link href="/#pricing" className="cb-btn">Voir les offres</Link>
      </div>
    </div>
  );
}

export function AnalyzerSheet({ open, upload, usage, signedIn, onClose, onFile, onSample, onAdd, onReset }: {
  open: boolean; upload: Upload | null; usage: UsageInfo | null; signedIn: boolean; onClose: () => void; onFile: (file: File) => void; onSample: () => void; onAdd: () => void; onReset: () => void;
}) {
  const [popup, setPopup] = useState(false);
  const [viewerFor, setViewerFor] = useState<number | null>(null);
  const launch = (file: File) => {
    if (!signedIn) setPopup(true);
    onFile(file);
  };
  const result = upload?.result;
  const done = upload?.status === "done" && !!result;
  const levels = done && hasLevels(result);
  return (
    <>
    <Sheet
      open={open}
      onClose={onClose}
      title="Analyser un graphique"
      footer={upload && upload.status !== "loading" ? (
        <>
          <button type="button" className="cb-btn cb-btn-ghost" onClick={onReset}><RotateCcw size={15} aria-hidden="true" />{upload.status === "error" ? "Réessayer" : "Autre graphique"}</button>
          {done && (
            <button type="button" className="cb-btn cb-btn-ink" disabled={upload.added || upload.sample || !levels} onClick={onAdd}>{upload.added ? "Ajouté aux setups" : "Ajouter aux setups"}</button>
          )}
        </>
      ) : undefined}
    >
      {!upload ? (
        <>
          <p className="cb-muted text-[14px]">Capture TradingView, MetaTrader, cTrader ou autre plateforme. Chartly lit la structure, la liquidité et propose un plan de trade.</p>
          <DropZone onFile={launch} onSample={onSample} />
          <UsageLine usage={usage} />
        </>
      ) : (
        <>
          <p className="cb-faint text-[12.5px]">{upload.name}</p>
          <div className="cb-well relative aspect-[16/9] overflow-hidden rounded-2xl">
            {upload.url ? <img src={upload.url} alt="Graphique importé" className="h-full w-full object-cover" /> : <ChartArt layers={done ? ["liquidity", "orderblock", "plan"] : []} className="h-full w-full" />}
            {upload.status === "loading" && <span className="cb-scan" aria-hidden="true" />}
          </div>
          <div role="status" className="grid gap-4">
            {upload.status === "loading" && <p className="cb-muted text-[14px]">Lecture du graphique en cours. Comptez 10 à 20 secondes.</p>}

            {upload.status === "error" && upload.error && (
              <>
                <p className="cb-well rounded-2xl p-3.5 text-[13.5px]" role="alert">{upload.error.message}</p>
                {upload.error.code === "quota" && <SignupCard signedIn={signedIn} tier={usage?.tier} />}
              </>
            )}

            {done && (
              <>
                <p className="cb-well rounded-2xl p-3.5 text-[13px]">
                  {upload.sample
                    ? "Exemple de démonstration. Ce n’est pas l’analyse d’une image."
                    : "Lecture technique générée par IA, à titre informatif. Ce n’est pas un conseil en investissement."}
                </p>
                {(result.instrument || result.timeframe) && (
                  <p className="text-[15px] font-semibold">{[result.instrument, result.timeframe].filter(Boolean).join(" · ")}</p>
                )}
                {result.summary && <p className="cb-muted text-[14px]">{result.summary}</p>}
                {levels ? (
                  <dl className="m-0 grid grid-cols-2 gap-2.5">
                    {[["Entry", price(result.entry!)], ["Stop loss", price(result.stop!)], ["Take profit", price(result.target!)], ["R/R", `1 : ${ratio2(riskReward({ entry: result.entry!, stop: result.stop!, target: result.target! }))}`]].map(([label, value]) => (
                      <div key={label} className="cb-well grid gap-0.5 rounded-2xl px-3.5 py-3"><dt className="cb-faint text-xs">{label}</dt><dd className="m-0 text-[15px] font-semibold">{value}</dd></div>
                    ))}
                  </dl>
                ) : (
                  <p className="cb-well rounded-2xl p-3.5 text-[13px]">Aucun plan de trade fiable n’a pu être tiré de cette capture. Vérifiez que l’échelle des prix est visible.</p>
                )}
                <ul className="m-0 grid list-none gap-0 p-0 text-[13.5px]">
                  {[["Biais", result.bias], ["Structure", result.structure], ["Liquidité", result.liquidity], ["Zone", result.zone], ["Probabilité du setup", `${result.probability} %`], ["Fiabilité de la lecture", result.confidence]].map(([label, value]) => (
                    <li key={label} className="flex justify-between gap-4 border-b border-[var(--cb-line)] py-2.5 last:border-b-0"><span className="cb-muted">{label}</span><strong className="text-right font-semibold">{value}</strong></li>
                  ))}
                </ul>
                <PlanActions analysis={result} onPush={() => setViewerFor(upload.id)} />
                {result.risks.length > 0 && (
                  <div className="grid gap-1.5">
                    <p className="text-[13px] font-semibold">Points de vigilance</p>
                    <ul className="cb-muted m-0 grid list-disc gap-1 pl-5 text-[13px]">{result.risks.map((r) => <li key={r}>{r}</li>)}</ul>
                  </div>
                )}
                {!upload.sample && <UsageLine usage={usage} />}
                <SignupCard signedIn={signedIn} tier={usage?.tier} />
              </>
            )}
          </div>
        </>
      )}
    </Sheet>
    <TrialPopup open={popup} onClose={() => setPopup(false)} />
    {upload && done && result.plan ? <PlanViewer open={viewerFor === upload.id} onClose={() => setViewerFor(null)} analysis={result} imageUrl={upload.url} /> : null}
    </>
  );
}
