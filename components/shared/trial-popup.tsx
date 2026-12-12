"use client";

import Link from "next/link";
import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { FREE_RULE, FREE_RULE_AFTER, PLANS } from "@/lib/plans";

const eur = (n: number) => `${n.toFixed(2).replace(".", ",")} €`;

/**
 * Pop-up affiché dès qu'un visiteur lance une analyse.
 * Non bloquant : l'analyse continue derrière, on ferme avec la croix, Échap ou un clic à côté.
 */
export function TrialPopup({ open, onClose, onSignup }: { open: boolean; onClose: () => void; onSignup?: () => void }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-end justify-center p-4 sm:items-center" onClick={onClose}>
      <div aria-hidden="true" className="absolute inset-0 bg-black/55 backdrop-blur-[2px]" />
      <div
        role="dialog"
        aria-labelledby="trial-popup-title"
        onClick={(event) => event.stopPropagation()}
        className="glass-dark relative w-full max-w-[420px] rounded-3xl p-6 text-left text-cream motion-safe:animate-[rise_0.5s_cubic-bezier(0.22,1,0.36,1)_both]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="absolute right-3.5 top-3.5 grid size-9 place-items-center rounded-full text-cream/70 transition hover:bg-cream/10 hover:text-cream"
        >
          <X size={18} aria-hidden="true" />
        </button>

        <h2 id="trial-popup-title" className="pr-8 text-[22px] font-bold leading-tight tracking-[-0.03em] text-[#fbf2e0]">
          Profitez de 5 analyses gratuites par jour pendant 1 semaine
        </h2>
        <p className="mt-3 text-[14.5px] leading-relaxed text-cream/85">{FREE_RULE}</p>
        <p className="mt-2 text-[13.5px] leading-relaxed text-cream/65">
          {FREE_RULE_AFTER} Offres actuelles : Starter à {eur(PLANS.starter.monthly)} par mois, Trader Pro à {eur(PLANS.pro.monthly)} par mois.
        </p>

        <div className="mt-6 grid gap-2.5">
          {onSignup ? (
            <button type="button" onClick={onSignup} className="pill pill-gold">Créer un compte / Se connecter</button>
          ) : (
            <Link href="/auth?mode=signup&next=/onboarding" onClick={onClose} className="pill pill-gold">Créer un compte / Se connecter</Link>
          )}
          <Link href="/#pricing" onClick={onClose} className="pill pill-glass">Voir les tarifs</Link>
        </div>
      </div>
    </div>,
    document.body,
  );
}
