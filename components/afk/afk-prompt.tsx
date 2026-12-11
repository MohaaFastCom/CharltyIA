"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { X } from "lucide-react";
import { useAccount } from "@/components/auth/use-account";
import { PLANS } from "@/lib/plans";

const IDLE_MS = 3 * 60 * 1000;
const SEEN_KEY = "chartly-afk-seen";
const SESSION_KEY = "chartly-session-id";
const SKIP = ["/auth", "/onboarding", "/checkout"];

const OPINIONS = [
  { value: "tres_bien", label: "Très utile" },
  { value: "bien", label: "Plutôt bien" },
  { value: "moyen", label: "Moyen" },
  { value: "decevant", label: "Décevant" },
];
const BLOCKERS = [
  { value: "prix", label: "Le prix" },
  { value: "precision", label: "La précision des analyses" },
  { value: "fonctions", label: "Il manque des fonctions" },
  { value: "tester_plus", label: "Je veux tester davantage" },
  { value: "pas_trader", label: "Je ne suis pas trader" },
  { value: "rien", label: "Rien, je vais m’abonner" },
];

const safeStorage = {
  get: (k: string) => {
    try {
      return window.sessionStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k: string, v: string) => {
    try {
      window.sessionStorage.setItem(k, v);
    } catch {}
  },
};

function sessionId() {
  let id = safeStorage.get(SESSION_KEY);
  if (!id) {
    id = crypto.randomUUID();
    safeStorage.set(SESSION_KEY, id);
  }
  return id;
}

const chip = (on: boolean) =>
  `rounded-full border px-3.5 py-2 text-[13px] transition-[transform,background-color,border-color] duration-100 active:scale-[0.97] ${on ? "border-gold bg-gold/15 text-champagne" : "border-cream/15 bg-white/[0.03] hover:border-cream/30"}`;

/** Après 3 minutes sans activité : rappel des offres et deux questions pour comprendre ce qui freine. */
export function AfkPrompt() {
  const pathname = usePathname();
  const { usage, status } = useAccount();
  const [open, setOpen] = useState(false);
  const [opinion, setOpinion] = useState("");
  const [blockers, setBlockers] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const timer = useRef<number | undefined>(undefined);
  const dialog = useRef<HTMLDivElement>(null);

  const paid = usage?.tier === "starter" || usage?.tier === "pro";
  const enabled = status === "ready" && !paid && !SKIP.some((p) => pathname.startsWith(p));

  const arm = useCallback(() => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      if (safeStorage.get(SEEN_KEY)) return;
      safeStorage.set(SEEN_KEY, "1");
      setOpen(true);
    }, IDLE_MS);
  }, []);

  useEffect(() => {
    if (!enabled || open || safeStorage.get(SEEN_KEY)) return;
    const events = ["pointermove", "pointerdown", "keydown", "scroll", "touchstart", "wheel"] as const;
    arm();
    events.forEach((e) => window.addEventListener(e, arm, { passive: true }));
    return () => {
      window.clearTimeout(timer.current);
      events.forEach((e) => window.removeEventListener(e, arm));
    };
  }, [enabled, open, arm]);

  useEffect(() => {
    if (!open) return;
    dialog.current?.querySelector<HTMLElement>("button")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const send = async () => {
    if (!opinion && blockers.length === 0 && !comment.trim()) return;
    try {
      await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId: sessionId(), opinion, blockers, comment, page: pathname }),
        keepalive: true,
      });
    } catch {}
  };

  const close = () => {
    void send();
    setOpen(false);
  };

  const toggle = (v: string) => setBlockers((b) => (b.includes(v) ? b.filter((x) => x !== v) : [...b, v]));

  return (
    <MotionConfig reducedMotion="user">
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-[200] grid place-items-center bg-black/65 p-4 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onPointerDown={(e) => e.target === e.currentTarget && close()}>
            <motion.div
              ref={dialog}
              role="dialog"
              aria-modal="true"
              aria-labelledby="afk-title"
              className="glass-dark relative max-h-[92dvh] w-full max-w-[520px] overflow-y-auto rounded-[28px] p-6 text-cream sm:p-8"
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ type: "spring", duration: 0.5, bounce: 0 }}
            >
              <button type="button" onClick={close} aria-label="Fermer" className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full text-cream/60 transition-colors hover:text-cream">
                <X size={18} aria-hidden="true" />
              </button>

              <>
                  <h2 id="afk-title" className="headline !text-[1.6rem] pr-8">Toujours là ?</h2>
                  <p className="mt-2 text-[14px] leading-relaxed text-cream/65">
                    Avec Starter ({PLANS.starter.monthly.toFixed(2).replace(".", ",")} €/mois), vous analysez jusqu’à 60 graphiques par mois. Deux questions rapides pour nous aider à améliorer Chartly.
                  </p>

                  <fieldset className="mt-6">
                    <legend className="text-[13.5px] font-medium">Que pensez-vous de Chartly ?</legend>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {OPINIONS.map((o) => (
                        <button key={o.value} type="button" aria-pressed={opinion === o.value} onClick={() => setOpinion(o.value)} className={chip(opinion === o.value)}>{o.label}</button>
                      ))}
                    </div>
                  </fieldset>

                  <fieldset className="mt-6">
                    <legend className="text-[13.5px] font-medium">Qu’est-ce qui vous retient ?</legend>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {BLOCKERS.map((b) => (
                        <button key={b.value} type="button" aria-pressed={blockers.includes(b.value)} onClick={() => toggle(b.value)} className={chip(blockers.includes(b.value))}>{b.label}</button>
                      ))}
                    </div>
                  </fieldset>

                  <label className="mt-6 grid gap-2 text-[13.5px] font-medium">
                    Autre chose à nous dire ? <span className="font-normal text-cream/45">Facultatif</span>
                    <textarea value={comment} onChange={(e) => setComment(e.target.value.slice(0, 1000))} rows={3} className="w-full resize-none rounded-xl border border-cream/15 bg-white/[0.04] px-4 py-3 text-[14px] font-normal outline-none transition-colors placeholder:text-cream/35 focus:border-gold" placeholder="Ce qui vous manque, ce qui vous a surpris…" />
                  </label>

                  <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button type="button" onClick={close} className="pill pill-glass">Plus tard</button>
                    <Link
                      href="/#pricing"
                      onClick={() => {
                        void send();
                        setOpen(false);
                      }}
                      className="pill pill-gold"
                    >
                      Envoyer et voir les offres
                    </Link>
                  </div>
              </>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
