"use client";

import Link from "next/link";
import { useCallback } from "react";
import { FREE_RULE, FREE_RULE_AFTER } from "@/lib/plans";
import VitraPricing, { type VitraBilling, type VitraPlan } from "@/components/ui/vitra-glass-pricing";

export function Pricing() {
  const select = useCallback((plan: VitraPlan, billing: VitraBilling) => {
    window.location.assign(`/checkout?plan=${plan.id}&interval=${billing === "yearly" ? "year" : "month"}`);
  }, []);

  return (
    <div id="pricing" className="scroll-mt-20">
      <VitraPricing
        onSelect={select}
        heading={
          <div className="mx-auto max-w-2xl px-4">
            <h2 className="headline text-champagne">Choisissez votre volume d’analyses</h2>
            <p className="mt-4 text-[15px] leading-relaxed text-cream/75">
              Chaque lecture donne le biais, la structure, la liquidité, l’entrée, le stop, l’objectif et le ratio R/R.
            </p>
            <p className="mt-3 text-[13.5px] text-cream/60">
              {FREE_RULE} {FREE_RULE_AFTER}{" "}
              <Link href="/dashboard?analyser" className="text-gold underline underline-offset-4 hover:text-champagne">
                Lancer une analyse
              </Link>
              . Paiement sécurisé par Stripe.
            </p>
          </div>
        }
      />
    </div>
  );
}
