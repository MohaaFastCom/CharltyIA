"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { HeroAnalyzer } from "@/components/landing/hero-analyzer";
import { HeroBadge } from "@/components/landing/hero-badge";
import { Beams } from "@/components/shared/beams";
import { ChromeArcs } from "@/components/ui/chrome-arcs";
import { ContainerScroll } from "@/components/ui/container-scroll";
import { LogoMarquee } from "@/components/ui/logo-marquee";
import { HERO_LOGOS } from "@/lib/platform-logos";

const rise = (delay: number) => ({
  initial: { y: 22, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { delay, type: "spring" as const, bounce: 0, duration: 0.8 },
});

function useWide() {
  const [wide, setWide] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const on = () => setWide(mq.matches);
    on();
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return wide;
}

export function Hero() {
  const wide = useWide();
  return (
    <section data-tone="dark" className="relative overflow-hidden bg-ink pt-28 sm:pt-32">
      {wide ? (
        <ChromeArcs interactive={false} tint={["#d9ab5f", "#f7e6bd"]} intensity={0.8} label="" style={{ position: "absolute", inset: 0 }} />
      ) : (
        <Beams />
      )}
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(80%_62%_at_50%_42%,rgb(8_7_6/0.82),rgb(8_7_6/0.4)_65%,transparent_100%)]" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[560px] bg-[linear-gradient(180deg,transparent,rgb(200_164_110/0.5)_42%,#dfc496_62%,#f5ebd6)]" />
      <div data-tone="light" aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[300px]" />

      <div className="relative">
        <ContainerScroll
          titleComponent={
            <div className="px-5">
              <HeroBadge />

              <motion.h1 {...rise(0.08)} className="display mt-7 text-[clamp(2.5rem,11vw,3.6rem)] text-[#fbf2e0] sm:text-[clamp(2.4rem,5.3vw,4.4rem)]">
                <span className="sm:block sm:whitespace-nowrap">Vos graphiques de trading</span>{" "}
                <span className="sm:block sm:whitespace-nowrap">
                  <span className="frame">décryptés</span> par l&apos;IA
                </span>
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

              <motion.div {...rise(0.32)} className="mx-auto mt-12 max-w-4xl">
                <p className="text-[13px] text-cream/60">Lit les captures de vos plateformes, sans accès à votre compte de trading</p>
                <LogoMarquee logos={HERO_LOGOS} tone="dark" className="mt-3 text-cream/75" />
              </motion.div>
            </div>
          }
        >
          <HeroAnalyzer />
        </ContainerScroll>
      </div>
    </section>
  );
}
