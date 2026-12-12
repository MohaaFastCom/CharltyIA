"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import { ImageUp, Lock, RotateCcw } from "lucide-react";
import { useAccount } from "@/components/auth/use-account";
import { price, riskReward } from "@/components/dashboard/data";
import type { ChartAnalysis } from "@/lib/analysis";
import { requestAnalysis, savePendingChart, takePendingChart, type AnalyzeError } from "@/lib/analyze-client";
import { createClient } from "@/lib/supabase/client";

const INK = "#09090B";
const CREAM = "#EDE3C8";
const GOLD = "#C8A962";

type Example = {
  id: string;
  pair: string;
  tf: string;
  side: "Long" | "Short";
  lo: number;
  hi: number;
  seed: number;
  rr: number;
  rows: [string, string][];
};

const EXAMPLES: Example[] = [
  {
    id: "xau", pair: "XAUUSD", tf: "H1", side: "Long", lo: 4150, hi: 4230, seed: 11, rr: 2.7,
    rows: [
      ["Structure de marché", "BOS haussier, plus haut cassé à 4 176"],
      ["Liquidité", "Creux égaux balayés sous 4 165"],
      ["Zone d’entrée", "Order block H1 en retest, 4 180 à 4 184"],
      ["Invalidation", "Clôture H1 sous 4 169,10"],
      ["Cibles", "TP1 4 201 · TP2 4 218,30"],
      ["Ratio R/R", "1 : 2,7"],
    ],
  },
  {
    id: "btc", pair: "BTCUSDT", tf: "M15", side: "Short", lo: 90000, hi: 92000, seed: 7, rr: 2.2,
    rows: [
      ["Structure de marché", "CHoCH baissier après un sommet plus bas"],
      ["Liquidité", "Sommets égaux balayés au-dessus de 91 600"],
      ["Zone d’entrée", "Fair value gap M15, 91 200 à 91 300"],
      ["Invalidation", "Clôture M15 au-dessus de 91 640"],
      ["Cibles", "TP1 90 800 · TP2 90 400"],
      ["Ratio R/R", "1 : 2,2"],
    ],
  },
  {
    id: "eur", pair: "EURUSD", tf: "H4", side: "Short", lo: 1.156, hi: 1.17, seed: 23, rr: 2.3,
    rows: [
      ["Structure de marché", "Tendance baissière, rejet sous la résistance"],
      ["Liquidité", "Sommets égaux au-dessus de 1,1680"],
      ["Zone d’entrée", "Résistance H4, 1,1640 à 1,1655"],
      ["Invalidation", "Clôture H4 au-dessus de 1,1682"],
      ["Cibles", "TP1 1,1610 · TP2 1,1570"],
      ["Ratio R/R", "1 : 2,3"],
    ],
  },
];

const LABELS = ["Structure de marché", "Liquidité", "Zone d’entrée", "Invalidation", "Cibles", "Ratio R/R"];

function rng(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function Candles({ ex, plan, axis = false }: { ex: Example; plan: boolean; axis?: boolean }) {
  const { candles, entry, stop, tp } = useMemo(() => {
    const rand = rng(ex.seed);
    const n = 28;
    const long = ex.side === "Long";
    const base = (t: number) => {
      const v = t < 0.58 ? 0.84 - 0.62 * (t / 0.58) : 0.22 + 0.26 * ((t - 0.58) / 0.42);
      return long ? v : 1 - v;
    };
    let prev = base(0);
    const list: { o: number; c: number; h: number; l: number }[] = [];
    for (let i = 0; i < n; i++) {
      const c = base(i / (n - 1)) + (rand() - 0.5) * 0.07;
      const o = prev;
      list.push({ o, c, h: Math.max(o, c) + rand() * 0.035, l: Math.min(o, c) - rand() * 0.035 });
      prev = c;
    }
    const last = list[n - 1].c;
    const risk = 0.075;
    return long
      ? { candles: list, entry: last, stop: last - risk, tp: last + risk * ex.rr }
      : { candles: list, entry: last, stop: last + risk, tp: last - risk * ex.rr };
  }, [ex]);

  const W = 640;
  const H = 360;
  const cw = 11;
  const gap = 6;
  const y = (v: number) => H - (v * 0.86 + 0.07) * H;
  const x = (i: number) => 18 + i * (cw + gap);
  const xEnd = x(candles.length) + 6;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full" role="img" aria-label={`Graphique en chandeliers illustratif ${ex.pair} ${ex.tf}`}>
      {[0.2, 0.4, 0.6, 0.8].map((g) => (
        <g key={g}>
          <line x1="0" x2={W} y1={H * g} y2={H * g} stroke={CREAM} strokeOpacity="0.07" />
          {axis && (
            <text x={W - 6} y={H * g - 4} textAnchor="end" fontSize="10" fill={CREAM} fillOpacity="0.4">
              {price(ex.lo + (((H - H * g) / H - 0.07) / 0.86) * (ex.hi - ex.lo))}
            </text>
          )}
        </g>
      ))}
      {plan && (
        <g>
          <rect x={xEnd} y={Math.min(y(entry), y(tp))} width={W - xEnd - 10} height={Math.abs(y(tp) - y(entry))} fill={GOLD} fillOpacity="0.12" />
          <rect x={xEnd} y={Math.min(y(entry), y(stop))} width={W - xEnd - 10} height={Math.abs(y(stop) - y(entry))} fill={CREAM} fillOpacity="0.07" />
          {[
            [tp, "TP", GOLD, ""],
            [entry, "Entry", CREAM, ""],
            [stop, "SL", CREAM, "5 4"],
          ].map(([v, label, color, dash]) => (
            <g key={label as string}>
              <line x1={xEnd} x2={W - 10} y1={y(v as number)} y2={y(v as number)} stroke={color as string} strokeWidth="1.4" strokeDasharray={dash as string} />
              <text x={xEnd + 8} y={y(v as number) - 5} textAnchor="start" fontSize="11" fontWeight="700" fill={color as string}>{label as string}</text>
            </g>
          ))}
        </g>
      )}
      {candles.map((c, i) => {
        const up = c.c >= c.o;
        const col = up ? CREAM : GOLD;
        return (
          <g key={i}>
            <line x1={x(i) + cw / 2} x2={x(i) + cw / 2} y1={y(c.h)} y2={y(c.l)} stroke={col} strokeWidth="1.4" />
            <rect x={x(i)} y={y(Math.max(c.o, c.c))} width={cw} height={Math.max(3, Math.abs(y(c.o) - y(c.c)))} rx="1.2" fill={col} fillOpacity={up ? 0.92 : 0.7} />
          </g>
        );
      })}
    </svg>
  );
}

type Phase = "idle" | "scanning" | "gate" | "loading" | "done" | "error";
type Reading = { title: string; badge: string; rows: [string, string][]; note: string };

const fr = (n: number) => n.toFixed(1).replace(".", ",");

function readingFromAnalysis(a: ChartAnalysis): Reading {
  const hasLevels = a.side !== "Aucun" && a.entry != null && a.stop != null && a.target != null;
  return {
    title: [a.instrument, a.timeframe].filter(Boolean).join(" · ") || "Votre graphique",
    badge: a.bias,
    note: "Lecture générée par IA, à titre informatif. Ce n’est pas un conseil en investissement.",
    rows: [
      [LABELS[0], a.structure],
      [LABELS[1], a.liquidity],
      [LABELS[2], a.entry != null ? `${a.zone} · ${price(a.entry)}` : a.zone],
      [LABELS[3], a.stop != null ? `Clôture au-delà de ${price(a.stop)}` : (a.risks[0] ?? "Non déterminée")],
      [LABELS[4], a.target != null ? `TP ${price(a.target)}` : "Non déterminées"],
      [LABELS[5], hasLevels ? `1 : ${fr(riskReward({ entry: a.entry!, stop: a.stop!, target: a.target! }))}` : "Indisponible"],
    ],
  };
}

const STYLES = `
@keyframes hs-scan{0%{transform:translateX(-12%)}100%{transform:translateX(112%)}}
@keyframes hs-row{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes hs-pulse{0%,100%{opacity:.35}50%{opacity:.8}}
.hs-scan{position:absolute;inset:0;pointer-events:none;overflow:hidden}
.hs-scan.slow::before{animation-duration:5.5s;opacity:.8}
.hs-scan::before{content:"";position:absolute;top:0;bottom:0;left:0;width:34%;
  background:linear-gradient(90deg,transparent,rgb(200 169 98/.14) 70%,rgb(237 227 200/.5) 99%,transparent 100%);
  animation:hs-scan 1.5s cubic-bezier(.4,0,.2,1) infinite}
.hs-row{animation:hs-row .55s cubic-bezier(.22,1,.36,1) both;animation-delay:calc(var(--i)*90ms)}
.hs-skel{animation:hs-pulse 1.2s ease-in-out infinite;animation-delay:calc(var(--i)*120ms)}
@media (prefers-reduced-motion:reduce){.hs-scan::before,.hs-row,.hs-skel{animation:none}}
`;

export function HeroAnalyzer() {
  const account = useAccount();
  const accountRef = useRef(account);
  accountRef.current = account;
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const blob = useRef<Blob | null>(null);
  const resumed = useRef(false);
  const visible = useRef(false);

  const [phase, setPhase] = useState<Phase>("idle");
  const [example, setExample] = useState<Example | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<ChartAnalysis | null>(null);
  const [error, setError] = useState<AnalyzeError | null>(null);
  const [over, setOver] = useState(false);
  const [fileError, setFileError] = useState("");
  const [signing, setSigning] = useState(false);

  const clear = useCallback(() => {
    window.clearTimeout(timer.current);
    setPreview((url) => {
      if (url) URL.revokeObjectURL(url);
      return null;
    });
    blob.current = null;
    setExample(null);
    setAnalysis(null);
    setError(null);
    setFileError("");
    setPhase("idle");
  }, []);

  const runReal = useCallback(async (file: Blob) => {
    setPhase("loading");
    try {
      const { analysis: a, usage } = await requestAnalysis(file);
      accountRef.current.setUsage(usage);
      setAnalysis(a);
      setPhase("done");
    } catch (e) {
      setError(e as AnalyzeError);
      setPhase("error");
    }
  }, []);

  const pickExample = (ex: Example) => {
    clear();
    setExample(ex);
    setPhase("scanning");
    timer.current = window.setTimeout(() => setPhase("done"), 1900);
  };

  const takeFile = useCallback(
    (file?: File | null) => {
      if (!file) return;
      if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
        setFileError("Importez un PNG, JPG ou WebP.");
        return;
      }
      if (file.size > 15_000_000) {
        setFileError("Image trop lourde (15 Mo maximum).");
        return;
      }
      clear();
      blob.current = file;
      setPreview(URL.createObjectURL(file));
      setPhase("scanning");
      timer.current = window.setTimeout(() => {
        if (accountRef.current.user) void runReal(file);
        else setPhase("gate");
      }, 2600);
    },
    [clear, runReal],
  );

  // Ctrl+V : uniquement quand l'outil est à l'écran
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => (visible.current = !!entry?.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    const onPaste = (event: ClipboardEvent) => {
      if (!visible.current) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) return;
      const item = Array.from(event.clipboardData?.items ?? []).find((i) => i.type.startsWith("image/"));
      const file = item?.getAsFile();
      if (file) {
        event.preventDefault();
        takeFile(file);
      }
    };
    document.addEventListener("paste", onPaste);
    return () => {
      io.disconnect();
      document.removeEventListener("paste", onPaste);
    };
  }, [takeFile]);

  // Retour de la connexion : relance l'analyse de l'image mise de côté
  useEffect(() => {
    if (account.status !== "ready" || resumed.current) return;
    const url = new URL(window.location.href);
    if (!url.searchParams.has("resume")) return;
    resumed.current = true;
    url.searchParams.delete("resume");
    window.history.replaceState(null, "", url);
    if (!account.user) return;
    void takePendingChart().then((pending) => {
      if (!pending) return;
      blob.current = pending;
      setPreview(URL.createObjectURL(pending));
      root.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      void runReal(pending);
    });
  }, [account.status, account.user, runReal]);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  const loginNext = "/?resume=1";
  const google = async () => {
    setSigning(true);
    if (blob.current) await savePendingChart(blob.current);
    const { error: err } = await createClient().auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(loginNext)}` },
    });
    if (err) {
      setSigning(false);
      setFileError("La connexion Google a échoué. Réessayez ou utilisez votre e-mail.");
    }
  };
  const email = async () => {
    setSigning(true);
    if (blob.current) await savePendingChart(blob.current);
    window.location.assign(`/auth?mode=signup&next=${encodeURIComponent(loginNext)}`);
  };

  const drop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setOver(false);
    takeFile(event.dataTransfer.files[0]);
  };

  const reading: Reading | null =
    phase === "done" && example
      ? {
          title: `${example.pair} · ${example.tf}`,
          badge: example.side === "Long" ? "Haussier" : "Baissier",
          rows: example.rows,
          note: "Exemple illustratif. Ce n’est pas un conseil en investissement.",
        }
      : phase === "done" && analysis
        ? readingFromAnalysis(analysis)
        : null;

  const busy = phase === "scanning" || phase === "loading";
  const showChart = !!example || !!preview;
  const usage = account.usage;

  return (
    <div ref={root} className="grid gap-3 p-3 text-left md:grid-cols-[1.12fr_0.88fr] md:gap-4 md:p-5" style={{ color: CREAM, background: INK }}>
      <style>{STYLES}</style>

      {/* Gauche : import / graphique */}
      <section className="flex min-h-[18rem] flex-col gap-3" aria-label="Importer un graphique">
        <div className="relative flex-1 overflow-hidden rounded-2xl border" style={{ borderColor: "rgb(200 169 98 / 0.25)", background: "#0d0c0b" }}>
          {!showChart ? (
            <div className="relative h-full min-h-[22rem]">
              <div className="absolute inset-x-0 top-0 h-[70%]" aria-hidden="true">
                <Candles ex={EXAMPLES[0]} plan={false} axis />
              </div>
              <span className="hs-scan slow" aria-hidden="true" />
              <label
                className="absolute inset-0 flex cursor-pointer items-end justify-center p-3 transition-colors"
                style={{ background: over ? "rgb(200 169 98 / 0.14)" : "transparent" }}
                onDragOver={(e) => { e.preventDefault(); setOver(true); }}
                onDragLeave={() => setOver(false)}
                onDrop={drop}
              >
                <span
                  className="flex w-full flex-col items-center gap-3 rounded-2xl border px-5 py-4 text-center backdrop-blur-md sm:flex-row sm:text-left"
                  style={{ background: "rgb(9 9 11 / 0.78)", borderColor: over ? GOLD : "rgb(200 169 98 / 0.45)", borderStyle: "dashed" }}
                >
                  <ImageUp size={26} color={GOLD} className="flex-none" aria-hidden="true" />
                  <span className="grid flex-1 gap-0.5">
                    <strong className="text-[14.5px] font-semibold">Déposez une capture de votre graphique</strong>
                    <small className="text-[12px]" style={{ color: "rgb(237 227 200 / 0.65)" }}>
                      ou collez-la avec Ctrl+V. PNG, JPG ou WebP.
                    </small>
                  </span>
                  <span className="flex-none rounded-full px-4 py-2 text-[12px] font-bold uppercase tracking-wide" style={{ background: GOLD, color: INK }}>Choisir un fichier</span>
                </span>
                <input type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(e) => { takeFile(e.target.files?.[0]); e.target.value = ""; }} />
              </label>
            </div>
          ) : (
            <div className="relative h-full min-h-[16rem] w-full">
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="Votre capture" className="h-full w-full object-cover" />
              ) : (
                example && <Candles ex={example} plan={phase === "done"} />
              )}
              {busy && <span className="hs-scan" aria-hidden="true" />}
              <span className="absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-semibold" style={{ background: "rgb(9 9 11 / 0.75)", border: "1px solid rgb(200 169 98 / 0.35)", color: GOLD }}>
                {busy ? (phase === "loading" ? "Analyse en cours" : "Capture détectée") : phase === "gate" ? "Capture reçue" : example ? `${example.pair} ${example.tf}` : "Votre capture"}
              </span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Exemples">
          <span className="mr-1 text-[12px]" style={{ color: "rgb(237 227 200 / 0.55)" }}>Essayer un exemple</span>
          {EXAMPLES.map((ex) => (
            <button
              key={ex.id}
              type="button"
              onClick={() => pickExample(ex)}
              aria-pressed={example?.id === ex.id}
              className="rounded-full border px-3.5 py-2 text-[12.5px] font-semibold transition-[transform,background-color] duration-100 active:scale-[0.97]"
              style={{
                borderColor: example?.id === ex.id ? GOLD : "rgb(200 169 98 / 0.35)",
                background: example?.id === ex.id ? "rgb(200 169 98 / 0.18)" : "transparent",
                color: CREAM,
              }}
            >
              {ex.pair} {ex.tf}
            </button>
          ))}
          {showChart && (
            <button type="button" onClick={clear} className="ml-auto inline-flex items-center gap-1.5 text-[12px] underline-offset-4 hover:underline" style={{ color: "rgb(237 227 200 / 0.7)" }}>
              <RotateCcw size={13} aria-hidden="true" />Nouveau graphique
            </button>
          )}
        </div>
        {fileError && <p role="alert" className="text-[12.5px]" style={{ color: GOLD }}>{fileError}</p>}
      </section>

      {/* Droite : lecture institutionnelle */}
      <section className="relative flex flex-col overflow-hidden rounded-2xl border p-4 md:p-5" style={{ borderColor: "rgb(200 169 98 / 0.25)", background: "rgb(237 227 200 / 0.04)" }} aria-label="Lecture institutionnelle" aria-live="polite">
        <header className="mb-3 flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em]" style={{ color: GOLD }}>Lecture institutionnelle</p>
            <p className="mt-1 text-[15px] font-semibold">{reading?.title ?? "En attente d’un graphique"}</p>
          </div>
          {reading && (
            <span className="rounded-full px-2.5 py-1 text-[11.5px] font-bold" style={{ background: "rgb(200 169 98 / 0.18)", color: GOLD }}>{reading.badge}</span>
          )}
        </header>

        <ul className="m-0 grid list-none gap-0 p-0" style={phase === "gate" ? { filter: "blur(7px)", opacity: 0.6 } : undefined} aria-hidden={phase === "gate"}>
          {LABELS.map((label, i) => (
            <li key={label} className="border-b py-2.5 last:border-b-0" style={{ borderColor: "rgb(237 227 200 / 0.1)" }}>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.1em]" style={{ color: "rgb(237 227 200 / 0.5)" }}>{label}</p>
              {reading ? (
                <p key={reading.title + i} className="hs-row mt-0.5 text-[13.5px] font-medium" style={{ ["--i" as string]: i }}>{reading.rows[i][1]}</p>
              ) : busy ? (
                <span className="hs-skel mt-1.5 block h-3 rounded" style={{ ["--i" as string]: i, width: `${55 + ((i * 17) % 35)}%`, background: "rgb(237 227 200 / 0.14)" }} />
              ) : (
                <p className="mt-0.5 text-[13.5px]" style={{ color: "rgb(237 227 200 / 0.3)" }}>{phase === "gate" ? "Analyse verrouillée" : "—"}</p>
              )}
            </li>
          ))}
        </ul>

        {phase === "gate" && (
          <div className="absolute inset-0 grid place-items-center p-4" style={{ background: "rgb(9 9 11 / 0.55)" }}>
            <div className="w-full max-w-[19rem] rounded-2xl border p-5 text-center" style={{ borderColor: "rgb(200 169 98 / 0.4)", background: "rgb(9 9 11 / 0.94)" }}>
              <Lock size={20} color={GOLD} className="mx-auto" aria-hidden="true" />
              <p className="mt-2 text-[15px] font-semibold">Connectez-vous pour lancer l’analyse</p>
              <p className="mt-1.5 text-[12.5px] leading-relaxed" style={{ color: "rgb(237 227 200 / 0.65)" }}>
                Votre capture est gardée le temps de la connexion. Compte gratuit : 5 analyses par jour, sans carte bancaire.
              </p>
              <button
                type="button"
                onClick={google}
                disabled={signing}
                className="mt-4 flex h-11 w-full items-center justify-center gap-2.5 rounded-xl text-[13.5px] font-semibold transition-[transform,filter] duration-100 hover:brightness-105 active:scale-[0.985] disabled:opacity-60"
                style={{ background: CREAM, color: INK }}
              >
                <svg viewBox="0 0 24 24" className="h-[17px] w-[17px]" aria-hidden="true">
                  <path fill="#4285F4" d="M23.52 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.81z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.91l-3.88-3a7.2 7.2 0 0 1-10.72-3.78H1.35v3.09A12 12 0 0 0 12 24z" />
                  <path fill="#FBBC05" d="M5.34 14.31a7.2 7.2 0 0 1 0-4.62V6.6H1.35a12 12 0 0 0 0 10.8l3.99-3.09z" />
                  <path fill="#EA4335" d="M12 4.75c1.76 0 3.34.61 4.59 1.8l3.44-3.44A11.5 11.5 0 0 0 12 0 12 12 0 0 0 1.35 6.6l3.99 3.09A7.15 7.15 0 0 1 12 4.75z" />
                </svg>
                Continuer avec Google
              </button>
              <button type="button" onClick={email} disabled={signing} className="mt-3 text-[12.5px] underline-offset-4 hover:underline disabled:opacity-60" style={{ color: "rgb(237 227 200 / 0.7)" }}>
                Utiliser mon e-mail
              </button>
            </div>
          </div>
        )}

        {phase === "error" && error && (
          <div role="alert" className="mt-3 rounded-xl border p-3.5 text-[13px]" style={{ borderColor: "rgb(200 169 98 / 0.4)", background: "rgb(200 169 98 / 0.08)" }}>
            <p>{error.message}</p>
            {error.code === "quota" && (
              <a href="#pricing" className="mt-2 inline-block font-semibold underline underline-offset-4" style={{ color: GOLD }}>Voir les offres</a>
            )}
          </div>
        )}

        <p className="mt-auto pt-3 text-[11.5px]" style={{ color: "rgb(237 227 200 / 0.5)" }}>
          {reading?.note ?? "Les exemples sont illustratifs. Votre capture n’est pas conservée."}
          {phase === "done" && analysis && usage && ` ${usage.remaining} analyses restantes ${usage.window === "day" ? "aujourd’hui" : "ce mois-ci"}.`}
        </p>
      </section>
    </div>
  );
}
