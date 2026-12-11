"use client";

import Link from "next/link";
import { useState, type DragEvent } from "react";
import { ImageUp, RotateCcw, UserPlus } from "lucide-react";
import { ChartArt } from "@/components/shared/chart-art";
import { hasLevels, type ChartAnalysis, type UsageInfo } from "@/lib/analysis";
import { price, riskReward } from "./data";
import { Sheet, ratio2 } from "./kit";

export type AnalyzeError = { code: string; message: string };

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
};

/** Réduit l'image avant l'envoi : l'analyse reste lisible et Vercel limite le corps à 4,5 Mo. */
async function shrink(file: File): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.88));
    return blob ?? file;
  } catch {
    return file;
  }
}

export async function requestAnalysis(file: File): Promise<{ analysis: ChartAnalysis; usage: UsageInfo }> {
  const body = new FormData();
  body.append("file", await shrink(file), "chart.jpg");
  let res: Response;
  try {
    res = await fetch("/api/analyze", { method: "POST", body });
  } catch {
    throw { code: "network", message: "Connexion impossible. Vérifiez votre réseau et réessayez." } satisfies AnalyzeError;
  }
  const data = (await res.json().catch(() => null)) as { analysis?: ChartAnalysis; usage?: UsageInfo; error?: AnalyzeError } | null;
  if (!res.ok || !data?.analysis || !data.usage) {
    throw (data?.error ?? { code: "unknown", message: "L’analyse a échoué. Réessayez." }) satisfies AnalyzeError;
  }
  return { analysis: data.analysis, usage: data.usage };
}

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
        {signedIn
          ? "Besoin de plus d’analyses ? Starter en inclut 60 par mois, Trader Pro en inclut 300."
          : "Créez un compte gratuit pour passer à 5 analyses par jour. Quelques secondes suffisent."}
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
  const result = upload?.result;
  const done = upload?.status === "done" && !!result;
  const levels = done && hasLevels(result);
  return (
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
          <DropZone onFile={onFile} onSample={onSample} />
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
  );
}
