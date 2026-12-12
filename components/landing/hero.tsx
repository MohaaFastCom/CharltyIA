"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowUpRight, ScanLine } from "lucide-react";
import { HeroAnalyzer } from "@/components/landing/hero-analyzer";
import { Beams } from "@/components/shared/beams";
import { ContainerScroll } from "@/components/ui/container-scroll";

const rise = (delay: number) => ({
  initial: { y: 22, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { delay, type: "spring" as const, bounce: 0, duration: 0.8 },
});

export function Hero() {
  return (
    <section data-tone="dark" className="relative overflow-hidden bg-ink pt-32 sm:pt-40">
      <Beams />
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(58%_38%_at_46%_28%,rgb(8_7_6/0.82),transparent_100%)]" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[560px] bg-[linear-gradient(180deg,transparent,rgb(200_164_110/0.55)_42%,#dfc496_62%,#f5ebd6)]" />
      <div data-tone="light" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[300px]" />

      <div className="relative">
        <ContainerScroll
          titleComponent={
            <div className="px-5">
              <motion.p {...rise(0)} className="mx-auto inline-flex items-center gap-2 rounded-full border border-cream/20 bg-ink/50 px-4 py-2 text-[13px] text-cream backdrop-blur-xl">
                <ScanLine className="size-4 text-sand" />
                Propulsé par Vision IA Trading
              </motion.p>

              <motion.h1 {...rise(0.08)} className="display mt-7 text-[clamp(2.7rem,7.6vw,6rem)] text-[#fbf2e0]">
                Vos graphiques de trading <span className="frame">décryptés</span> par l&apos;IA
              </motion.h1>

              <motion.p {...rise(0.16)} className="mx-auto mt-7 max-w-[62ch] text-[17px] leading-relaxed text-cream/80 sm:text-lg">
                Importez une simple capture d&apos;écran TradingView ou MetaTrader. Obtenez la structure de marché, les niveaux de liquidité, le ratio R/R et les probabilités de setup.
              </motion.p>

              <motion.div {...rise(0.24)} className="mt-9 flex flex-wrap justify-center gap-3">
                <Link href="/dashboard?analyser" className="pill pill-gold">
                  Analyser un graphique <ArrowUpRight />
                </Link>
                <Link href="/dashboard" className="pill pill-glass">
                  Voir le dashboard <ArrowUpRight />
                </Link>
              </motion.div>

              <motion.p {...rise(0.32)} className="mt-6 text-[13px] text-cream/60">
                5 analyses gratuites par jour avec un compte. Aucune carte bancaire.
              </motion.p>
            </div>
          }
        >
          <HeroAnalyzer />
        </ContainerScroll>
      </div>
    </section>
  );
}
