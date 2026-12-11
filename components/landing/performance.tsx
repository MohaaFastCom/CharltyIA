"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { MarketCard } from "@/components/ui/market-card";
import { FONT_STACK } from "@/lib/fonts";
import { cn } from "@/lib/utils";

const fr = (value: number, digits: number) => value.toFixed(digits).replace(".", ",");

const metrics = {
  winrate: {
    tab: "Winrate",
    label: "Winrate moyen des setups",
    data: [46.2, 48.1, 52.4, 51.6, 49.8, 50.9, 54.7, 57.2, 56.1, 58.4, 57.0, 59.3, 62.1, 63.0, 61.4, 58.9],
    start: 9,
    format: (value: number) => `${fr(value, 1)}%`,
    mode: "previous" as const,
    tail: "vs le mois précédent.",
  },
  rr: {
    tab: "Risk/reward",
    label: "Risk/reward moyen",
    data: [1.52, 1.5, 1.55, 1.58, 1.54, 1.6, 1.66, 1.63, 1.69, 1.72, 1.7, 1.75, 1.78, 1.76, 1.8, 1.82],
    start: 14,
    format: (value: number) => fr(value, 2),
    mode: "first" as const,
    tail: "de R/R depuis le départ.",
  },
};

type Key = keyof typeof metrics;

export function Performance() {
  const [key, setKey] = useState<Key>("winrate");
  const [index, setIndex] = useState(metrics.winrate.start);
  const metric = metrics[key];

  return (
    <section id="performance" data-tone="dark" className="relative bg-ink px-3 py-20 sm:py-28">
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ type: "spring", bounce: 0, duration: 0.9 }}
        className="mx-auto max-w-5xl"
      >
        <div className="flex flex-wrap items-end justify-between gap-6 px-2">
          <h2 className="headline max-w-xl">Mesurez ce que vos setups donnent vraiment.</h2>
          <div role="group" aria-label="Métrique affichée" className="glass-dark inline-flex rounded-full p-1">
            {(Object.keys(metrics) as Key[]).map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={item === key}
                onClick={() => {
                  setKey(item);
                  setIndex(metrics[item].start);
                }}
                className={cn("min-h-10 rounded-full px-5 text-sm font-semibold transition active:scale-95", item === key ? "bg-sand text-ink" : "text-cream/70")}
              >
                {metrics[item].tab}
              </button>
            ))}
          </div>
        </div>

        <MarketCard
          data={metric.data}
          index={index}
          onIndexChange={setIndex}
          format={metric.format}
          label={metric.label}
          deltaMode={metric.mode}
          deltaLabel={metric.tail}
          className="zoom"
          font={FONT_STACK}
          background="transparent"
          grid={false}
          menu={false}
          fill={1}
          style={{ height: "clamp(200px, 41vw, 470px)", minHeight: 0, marginTop: 24 }}
        />
        <p className="px-2 text-center text-xs text-cream/50">
          Série d&apos;exemple, à des fins de démonstration. Les performances passées ne préjugent pas des performances futures.
        </p>
      </motion.div>
    </section>
  );
}
