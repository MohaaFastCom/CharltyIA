"use client";

import Link from "next/link";
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, ScanLine } from "lucide-react";
import { Beams } from "@/components/shared/beams";
import { ChartArt } from "@/components/shared/chart-art";
import { AwardBadge } from "@/components/ui/award-badge";

const rise = (delay: number) => ({
  initial: { y: 22, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { delay, type: "spring" as const, bounce: 0, duration: 0.8 },
});

export function Hero() {
  const fan = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: fan, offset: ["start end", "end start"] });
  const leftY = useTransform(scrollYProgress, [0, 1], [70, -60]);
  const leftR = useTransform(scrollYProgress, [0, 1], [-4, -10]);
  const centerY = useTransform(scrollYProgress, [0, 1], [26, -26]);
  const rightY = useTransform(scrollYProgress, [0, 1], [96, -84]);
  const rightR = useTransform(scrollYProgress, [0, 1], [4, 11]);

  return (
    <section data-tone="dark" className="relative overflow-hidden bg-ink pb-20 pt-32 sm:pb-28 sm:pt-40">
      <Beams />
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(58%_38%_at_46%_28%,rgb(8_7_6/0.82),transparent_100%)]" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[560px] bg-[linear-gradient(180deg,transparent,rgb(200_164_110/0.55)_42%,#dfc496_62%,#f5ebd6)]" />
      <div data-tone="light" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[300px]" />

      <div className="relative mx-auto max-w-5xl px-5 text-center">
        <motion.p {...rise(0)} className="mx-auto inline-flex items-center gap-2 rounded-full border border-cream/20 bg-ink/50 px-4 py-2 text-[13px] text-cream backdrop-blur-xl">
          <ScanLine className="size-4 text-sand" />
          Propulsé par Vision IA Trading
        </motion.p>

        <motion.h1 {...rise(0.08)} className="display mt-7 text-[clamp(2.7rem,7.6vw,6rem)] text-[#fbf2e0]">
          Vos graphiques de trading <span className="frame">décryptés</span> par l&apos;IA
        </motion.h1>

        <motion.p {...rise(0.16)} className="mx-auto mt-7 max-w-[62ch] text-[17px] leading-relaxed text-cream/80 sm:text-lg">
          Importez une simple capture d&apos;écran TradingView ou MetaTrader. Obtenez instantanément la structure de marché, les niveaux de liquidité, le ratio R/R et les probabilités de setup.
        </motion.p>

        <motion.div {...rise(0.24)} className="mt-9 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard?analyser" className="pill pill-gold">
            Analyser un graphique <ArrowUpRight />
          </Link>
          <Link href="/dashboard" className="pill pill-glass">
            Voir le dashboard <ArrowUpRight />
          </Link>
        </motion.div>

        <motion.div {...rise(0.32)} className="mt-9 flex justify-center">
          <AwardBadge />
        </motion.div>
      </div>

      <div ref={fan} className="relative mx-auto mt-16 h-[290px] max-w-6xl sm:mt-20 sm:h-[400px] lg:h-[450px]">
        <motion.article
          style={reduced ? { rotate: -6 } : { y: leftY, rotate: leftR }}
          className="zoom glass-dark absolute left-[1%] top-20 xl:left-[-5%] w-[42%] max-w-[318px] rounded-[26px] p-4 sm:p-6"
        >
          <p className="text-xs text-cream/65 sm:text-sm">Probabilité du setup</p>
          <p className="mt-1 text-4xl font-semibold tracking-[-0.05em] sm:text-6xl">68 %</p>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-cream/12">
            <div className="h-full w-[68%] rounded-full bg-sand" />
          </div>
          <dl className="mt-5 grid gap-2.5 text-xs sm:text-sm">
            {[
              ["Entry", "4 182,40"],
              ["Stop loss", "4 169,10"],
              ["Take profit", "4 218,30"],
              ["Risk/reward", "1 : 2,7"],
            ].map(([term, value]) => (
              <div key={term} className="flex justify-start gap-4 border-b border-cream/10 pb-2 xl:justify-between xl:gap-2">
                <dt className="text-cream/60">{term}</dt>
                <dd className="font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </motion.article>

        <motion.article
          style={reduced ? { rotate: 7 } : { y: rightY, rotate: rightR }}
          className="zoom absolute right-[1%] top-24 text-right xl:right-[-5%] xl:text-left w-[42%] max-w-[340px] rounded-[26px] border border-white/70 bg-[rgb(250_241_222/0.72)] p-4 text-ink-soft shadow-[inset_0_1px_0_#fff,0_36px_70px_-30px_rgb(60_36_0/0.65)] backdrop-blur-2xl sm:p-6"
        >
          <p className="text-xs font-medium sm:text-sm">PnL estimé, 30 jours</p>
          <p className="mt-1 text-3xl font-semibold tracking-[-0.05em] sm:text-5xl">+5 160 €</p>
          <div className="mt-5 flex h-28 items-end gap-2" aria-hidden="true">
            {[42, 58, 38, 74, 52, 68, 94].map((height, i) => (
              <span key={i} className="flex-1 rounded-t-md bg-ink-soft" style={{ height: `${height}%` }} />
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-[11px] sm:text-xs">
            {[
              ["Winrate", "58,4 %"],
              ["R/R", "1,80"],
              ["Setups", "1 284"],
            ].map(([term, value]) => (
              <div key={term} className="rounded-xl bg-white/55 p-2 text-left">
                <span className="block opacity-65">{term}</span>
                <strong>{value}</strong>
              </div>
            ))}
          </div>
        </motion.article>

        <motion.article
          style={reduced ? { x: "-50%" } : { x: "-50%", y: centerY, rotate: -0.8 }}
          className="zoom glass-dark absolute left-1/2 top-0 z-10 w-[82%] max-w-[610px] rounded-[28px] p-3 sm:w-[50%] sm:p-4 lg:w-[46%] xl:w-[54%]"
        >
          <header className="flex items-center justify-between px-1 pb-3">
            <p className="text-sm font-semibold">
              XAUUSD <span className="font-normal text-cream/55">H1</span>
            </p>
            <span className="rounded-full bg-[#4ade80]/15 px-3 py-1 text-xs font-semibold text-[#4ade80]">Setup A+</span>
          </header>
          <ChartArt layers={["liquidity", "orderblock", "plan"]} className="w-full rounded-2xl bg-ink" />
          <p className="px-1 pt-3 text-xs text-cream/55">Aperçu de l&apos;interface avec des données d&apos;exemple.</p>
        </motion.article>
      </div>
    </section>
  );
}
