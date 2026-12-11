"use client";

import Link from "next/link";
import { useState, type FocusEvent, type PointerEvent } from "react";
import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { ChartArt, type Layer } from "@/components/shared/chart-art";
import { Fade } from "@/components/shared/fade";
import { ChapterPlayer } from "@/components/ui/chapter-player";
import { cn } from "@/lib/utils";

const readings: { id: Layer; tab: string; title: string; detail: string }[] = [
  { id: "structure", tab: "Structure", title: "Structure de marché", detail: "La tendance en cours et la cassure qui la confirme ou l'invalide." },
  { id: "liquidity", tab: "Liquidité", title: "Liquidité", detail: "Les creux et sommets où les stops s'accumulent, et ceux déjà balayés." },
  { id: "orderblock", tab: "Order block", title: "Order block", detail: "La zone d'où l'impulsion est partie et où le prix peut revenir." },
  { id: "plan", tab: "Plan de trade", title: "Plan de trade", detail: "Entry, stop loss, take profit et le risk/reward qui en découle." },
];

const chapters = readings.map((reading, index) => ({ label: reading.tab, start: index * 5 }));

const features = [
  ["Multi-timeframes", "Superposez H4, H1 et M15 avant de décider."],
  ["Setups similaires", "Comparez votre graphique aux configurations déjà rencontrées."],
  ["Journal IA", "Chaque analyse est datée, classée et relisible."],
  ["Alertes webhook et API", "Branchez vos setups validés sur vos propres outils."],
  ["Export CSV", "Reprenez vos chiffres dans votre tableur."],
  ["Risque du jour", "Gardez un œil sur la part de capital déjà engagée."],
];

const reveal = {
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { type: "spring" as const, bounce: 0, duration: 0.9 },
};

export function Analysis() {
  const [active, setActive] = useState(0);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const current = readings[active];

  return (
    <>
      <div data-tone="light" className="bg-champagne text-ink-soft">
        <section id="analyse" className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
          <motion.h2 {...reveal} className="headline max-w-3xl">
            Une capture d&apos;écran, <span className="frame frame-ink">quatre lectures</span> du marché.
          </motion.h2>

          <motion.div
            {...reveal}
            className="mt-12 grid items-center gap-8 lg:grid-cols-[0.78fr_1.22fr]"
            onPointerEnter={(event: PointerEvent) => event.pointerType === "mouse" && setHover(true)}
            onPointerLeave={() => setHover(false)}
            onFocusCapture={(event: FocusEvent) => setFocus(event.target.matches(":focus-visible"))}
            onBlurCapture={() => setFocus(false)}
          >
            <div className="grid gap-1">
              {readings.map((reading, index) => {
                const on = index === active;
                return (
                  <button
                    key={reading.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setActive(index)}
                    className={cn(
                      "rounded-3xl border px-5 py-4 text-left transition duration-500 active:scale-[0.985]",
                      on ? "border-white bg-white/70 shadow-[0_18px_40px_-26px_rgb(80_52_10/0.6)]" : "border-transparent hover:bg-white/35",
                    )}
                  >
                    <span className={cn("block text-lg font-semibold tracking-[-0.025em] transition-opacity duration-500", !on && "opacity-60")}>{reading.title}</span>
                    <span className={cn("grid transition-[grid-template-rows,opacity] duration-500 ease-[cubic-bezier(.22,1,.36,1)]", on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0")}>
                      <span className="overflow-hidden">
                        <span className="mt-1 block text-[14.5px] leading-relaxed text-ink-soft/70">{reading.detail}</span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>

            <figure>
              <div className="zoom overflow-hidden rounded-[34px] shadow-[0_50px_90px_-45px_rgb(70_44_6/0.8)]">
                <ChapterPlayer
                  chapters={chapters}
                  duration={chapters.length * 5}
                  chapter={active}
                  onChapterChange={setActive}
                  paused={hover || focus}
                  clickToToggle={false}
                  ariaLabel="Les quatre lectures du marché"
                  style={{ borderRadius: 34 }}
                >
                  <div className="absolute inset-0 bg-[#090807]">
                    <div key={current.id} className="stagger absolute inset-0">
                      <div className="absolute inset-0">
                        <ChartArt layers={[current.id]} className="h-full w-full" />
                      </div>
                      <span className="glass-dark absolute left-3 top-3 rounded-full px-3 py-1.5 text-[11px] font-semibold text-cream sm:left-4 sm:top-4">{current.title}</span>
                    </div>
                  </div>
                </ChapterPlayer>
              </div>
              <figcaption className="flex flex-wrap items-center justify-between gap-3 px-2 pt-5 text-sm text-ink-soft/60">
                Graphique d&apos;exemple
                <Link href="/dashboard?analyser" className="pill pill-ink" style={{ minHeight: 40 }}>
                  Essayer avec le vôtre <ArrowUpRight />
                </Link>
              </figcaption>
            </figure>
          </motion.div>
        </section>

        <section id="fonctionnalites" className="mx-auto max-w-6xl px-5 pb-24">
          <motion.h2 {...reveal} className="headline max-w-2xl">
            Après la lecture, le suivi.
          </motion.h2>
          <motion.dl {...reveal} className="mt-10 grid border-t border-ink/15 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(([term, detail]) => (
              <div key={term} className="border-b border-ink/15 py-6 pr-8">
                <dt className="text-lg font-semibold tracking-[-0.025em]">{term}</dt>
                <dd className="mt-1.5 text-[14.5px] leading-relaxed text-ink-soft/70">{detail}</dd>
              </div>
            ))}
          </motion.dl>
        </section>
      </div>
      <Fade />
    </>
  );
}
