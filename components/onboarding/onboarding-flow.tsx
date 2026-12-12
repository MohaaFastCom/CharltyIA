"use client";

import { useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ArrowLeft, Check } from "lucide-react";
import { Logo } from "@/components/shared/brand";
import { createClient } from "@/lib/supabase/client";

type Option = { value: string; label: string };
type Step = { key: Key; title: string; hint?: string; multi?: boolean; options: Option[] };
type Key = "experience" | "trading_style" | "markets" | "platforms" | "account_type" | "challenges" | "referral";

const STEPS: Step[] = [
  {
    key: "experience",
    title: "Depuis combien de temps tradez-vous ?",
    options: [
      { value: "debutant", label: "Je débute" },
      { value: "moins_1_an", label: "Moins d’un an" },
      { value: "1_3_ans", label: "1 à 3 ans" },
      { value: "plus_3_ans", label: "Plus de 3 ans" },
    ],
  },
  {
    key: "trading_style",
    title: "Quel est votre style de trading ?",
    options: [
      { value: "scalping", label: "Scalping" },
      { value: "day_trading", label: "Day trading" },
      { value: "swing", label: "Swing trading" },
      { value: "long_terme", label: "Long terme" },
      { value: "inconnu", label: "Je ne sais pas encore" },
    ],
  },
  {
    key: "markets",
    title: "Quels marchés tradez-vous ?",
    hint: "Plusieurs choix possibles.",
    multi: true,
    options: [
      { value: "forex", label: "Forex" },
      { value: "metaux", label: "Or et métaux" },
      { value: "indices", label: "Indices" },
      { value: "crypto", label: "Crypto" },
      { value: "actions", label: "Actions" },
      { value: "matieres_premieres", label: "Matières premières" },
    ],
  },
  {
    key: "platforms",
    title: "Sur quelles plateformes ?",
    hint: "Plusieurs choix possibles.",
    multi: true,
    options: [
      { value: "tradingview", label: "TradingView" },
      { value: "metatrader", label: "MetaTrader" },
      { value: "ctrader", label: "cTrader" },
      { value: "ninjatrader", label: "NinjaTrader" },
      { value: "prorealtime", label: "ProRealTime" },
      { value: "bybit", label: "Bybit" },
      { value: "binance", label: "Binance" },
      { value: "autre", label: "Autre" },
    ],
  },
  {
    key: "account_type",
    title: "Quel type de compte utilisez-vous ?",
    options: [
      { value: "demo", label: "Compte démo" },
      { value: "perso", label: "Compte personnel" },
      { value: "prop_firm", label: "Prop firm (compte financé)" },
      { value: "aucun", label: "Je ne trade pas encore" },
    ],
  },
  {
    key: "challenges",
    title: "Qu’est-ce qui vous bloque le plus ?",
    hint: "Plusieurs choix possibles.",
    multi: true,
    options: [
      { value: "structure", label: "Lire la structure du marché" },
      { value: "niveaux", label: "Placer entrée, stop et objectif" },
      { value: "risque", label: "Gérer le risque" },
      { value: "discipline", label: "Rester discipliné" },
      { value: "setups", label: "Trouver des setups" },
      { value: "emotions", label: "Gérer mes émotions" },
    ],
  },
  {
    key: "referral",
    title: "Comment avez-vous connu Chartly ?",
    options: [
      { value: "tiktok", label: "TikTok" },
      { value: "youtube", label: "YouTube" },
      { value: "instagram", label: "Instagram" },
      { value: "x", label: "X" },
      { value: "ami", label: "Un ami" },
      { value: "google", label: "Google" },
      { value: "autre", label: "Autre" },
    ],
  },
];

type Answers = Partial<Record<Key, string | string[]>>;

export function OnboardingFlow({ next }: { next: string }) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Answers>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const step = STEPS[index];
  const last = index === STEPS.length - 1;
  const current = answers[step.key];
  const picked = Array.isArray(current) ? current : current ? [current] : [];

  const save = async (data: Answers, skipped: boolean) => {
    setSaving(true);
    setError("");
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error("session");
      const { error: err } = await supabase.from("trader_profiles").upsert(
        {
          user_id: user.id,
          experience: (data.experience as string) ?? null,
          trading_style: (data.trading_style as string) ?? null,
          markets: (data.markets as string[]) ?? [],
          platforms: (data.platforms as string[]) ?? [],
          account_type: (data.account_type as string) ?? null,
          challenges: (data.challenges as string[]) ?? [],
          referral: (data.referral as string) ?? null,
          skipped,
          completed_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" },
      );
      if (err) throw err;
      window.location.assign(next);
    } catch (e) {
      console.error("[onboarding]", e);
      const detail = (e as { code?: string; message?: string } | null)?.code ?? (e as { message?: string } | null)?.message ?? "";
      setSaving(false);
      setError(`Vos réponses n’ont pas pu être enregistrées.${detail ? ` (${detail})` : ""}`);
    }
  };

  const advance = (data: Answers) => {
    if (last) void save(data, false);
    else setIndex((i) => i + 1);
  };

  const choose = (value: string) => {
    if (saving) return;
    if (step.multi) {
      const set = new Set(picked);
      if (set.has(value)) set.delete(value);
      else set.add(value);
      setAnswers((a) => ({ ...a, [step.key]: [...set] }));
      return;
    }
    const data = { ...answers, [step.key]: value };
    setAnswers(data);
    window.setTimeout(() => advance(data), 160);
  };

  return (
    <MotionConfig reducedMotion="user">
      <main className="relative grid min-h-svh place-items-center overflow-hidden bg-ink px-4 py-10 text-cream">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_45%_at_50%_0%,rgb(200_164_110/0.18),transparent_70%)]" aria-hidden="true" />
        <div className="relative w-full max-w-[560px]">
          <div className="mb-8 flex items-center justify-between">
            <Logo className="h-[20px]" />
            <button type="button" disabled={saving} onClick={() => save({}, true)} className="text-[12.5px] text-cream/50 underline-offset-4 hover:text-cream/80 hover:underline disabled:opacity-50">
              Passer
            </button>
          </div>

          <div className="glass-dark rounded-[28px] p-6 sm:p-8">
            <div className="mb-6 flex items-center gap-4">
              {index > 0 && (
                <button type="button" onClick={() => setIndex((i) => i - 1)} disabled={saving} aria-label="Question précédente" className="grid h-9 w-9 flex-none place-items-center rounded-full border border-cream/15 transition-transform active:scale-95">
                  <ArrowLeft size={16} aria-hidden="true" />
                </button>
              )}
              <div className="grid flex-1 gap-2">
                <div className="h-1 overflow-hidden rounded-full bg-cream/10" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={index + 1} aria-label="Progression">
                  <motion.div className="h-full rounded-full bg-gold" initial={false} animate={{ width: `${((index + 1) / STEPS.length) * 100}%` }} transition={{ type: "spring", duration: 0.5, bounce: 0 }} />
                </div>
                <p className="text-[12px] text-cream/50">Question {index + 1} sur {STEPS.length}</p>
              </div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={step.key} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
                <h1 className="headline !text-[clamp(1.5rem,3.4vw,2rem)]">{step.title}</h1>
                {step.hint && <p className="mt-2 text-[13px] text-cream/55">{step.hint}</p>}

                <div role={step.multi ? "group" : "radiogroup"} aria-label={step.title} className="mt-6 grid gap-2.5 sm:grid-cols-2">
                  {step.options.map((o) => {
                    const on = picked.includes(o.value);
                    return (
                      <button
                        key={o.value}
                        type="button"
                        role={step.multi ? undefined : "radio"}
                        aria-checked={step.multi ? undefined : on}
                        aria-pressed={step.multi ? on : undefined}
                        onClick={() => choose(o.value)}
                        className={`flex min-h-[52px] items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left text-[14px] transition-[transform,background-color,border-color] duration-100 active:scale-[0.98] ${on ? "border-gold bg-gold/15 text-champagne" : "border-cream/12 bg-white/[0.03] hover:border-cream/30 hover:bg-white/[0.06]"}`}
                      >
                        {o.label}
                        {on && <Check size={16} className="flex-none text-gold" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>

                {step.multi && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => advance(answers)}
                    className="mt-6 h-12 w-full rounded-xl bg-gradient-to-b from-[#f6e8cf] to-[#d8b985] text-[14px] font-semibold text-[#0d0c0b] shadow-[inset_0_1px_0_rgb(255_255_255/0.75),0_14px_34px_-14px_rgb(229_201_155/0.6)] transition-transform duration-100 active:scale-[0.985] disabled:opacity-60"
                  >
                    {last ? "Terminer" : picked.length ? "Continuer" : "Passer cette question"}
                  </button>
                )}
              </motion.div>
            </AnimatePresence>

            <div aria-live="polite" className="mt-4">
              {saving && <p className="text-center text-[13px] text-cream/60">Enregistrement…</p>}
              {error && (
                <div role="alert" className="grid gap-2 text-center text-[13px] text-red-200">
                  <p>{error}</p>
                  <span className="flex justify-center gap-5">
                    {last && (
                      <button type="button" onClick={() => save(answers, false)} className="text-gold underline-offset-4 hover:underline">
                        Réessayer
                      </button>
                    )}
                    <button type="button" onClick={() => window.location.assign(next)} className="text-cream/70 underline-offset-4 hover:underline">
                      Continuer vers le dashboard
                    </button>
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </MotionConfig>
  );
}
