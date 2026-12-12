"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";

const INK = "#09090B";
const CREAM = "#EDE3C8";
const GOLD = "#C8A962";

type Item = { title: string; text: string; soon?: boolean; tone: "cream" | "dark" | "gold" };

/** `soon: true` affiche une pastille « Bientôt ». Retire-la quand la fonction existe. */
const ITEMS: Item[] = [
  { title: "Multi-timeframes", text: "Superposez H4, H1 et M15 avant de décider.", soon: true, tone: "cream" },
  { title: "Setups similaires", text: "Comparez votre graphique aux configurations déjà rencontrées.", soon: true, tone: "dark" },
  { title: "Journal IA", text: "Chaque analyse est datée, classée et relisible.", soon: true, tone: "gold" },
  { title: "Alertes webhook et API", text: "Branchez vos setups validés sur vos propres outils.", soon: true, tone: "dark" },
  { title: "Export CSV", text: "Reprenez vos chiffres dans votre tableur.", soon: true, tone: "gold" },
  { title: "Risque du jour", text: "Gardez un œil sur la part de capital déjà engagée.", soon: true, tone: "cream" },
];

const TONES = {
  cream: { bg: CREAM, fg: INK, sub: "rgb(9 9 11 / 0.68)", chip: "rgb(9 9 11 / 0.1)", border: "transparent" },
  gold: { bg: GOLD, fg: INK, sub: "rgb(9 9 11 / 0.72)", chip: "rgb(9 9 11 / 0.12)", border: "transparent" },
  dark: { bg: "#14120e", fg: CREAM, sub: "rgb(237 227 200 / 0.7)", chip: "rgb(200 169 98 / 0.2)", border: "rgb(200 169 98 / 0.35)" },
} as const;

function CardBody({ item, index }: { item: Item; index: number }) {
  const t = TONES[item.tone];
  return (
    <div className="flex min-h-[13.5rem] flex-col justify-between rounded-[28px] border p-6" style={{ background: t.bg, color: t.fg, borderColor: t.border }}>
      <div className="flex items-start justify-between gap-3">
        <h3 className="m-0 text-[26px] font-semibold leading-[1.1] tracking-[-0.03em]">{item.title}</h3>
        <span className="text-[12px] font-semibold tabular-nums opacity-60">{String(index + 1).padStart(2, "0")}</span>
      </div>
      <div className="grid gap-3">
        <p className="m-0 max-w-[16rem] text-[14.5px] leading-snug" style={{ color: t.sub }}>{item.text}</p>
        {item.soon && (
          <span className="w-fit rounded-full px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide" style={{ background: t.chip }}>Bientôt</span>
        )}
      </div>
    </div>
  );
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

function DealCard({ item, index, progress }: { item: Item; index: number; progress: MotionValue<number> }) {
  const start = 0.05 + index * 0.12;
  const end = start + 0.22;
  const side = index % 2 === 0 ? -1 : 1;
  const y = useTransform(progress, [start, end], ["105vh", "0vh"], { ease: easeOut });
  const x = useTransform(progress, [start, end], [`${side * 26}vw`, "0vw"], { ease: easeOut });
  const rotate = useTransform(progress, [start, end], [side * 14, 0], { ease: easeOut });
  const opacity = useTransform(progress, [start, start + 0.06], [0, 1]);
  return (
    <motion.li style={{ y, x, rotate, opacity }} className="list-none">
      <CardBody item={item} index={index} />
    </motion.li>
  );
}

function Heading() {
  return (
    <div className="mb-8 md:mb-10">
      <h2 className="m-0 text-[clamp(2rem,4.6vw,3.5rem)] font-bold leading-[1.05] tracking-[-0.045em]" style={{ color: CREAM }}>
        Après la lecture, le suivi.
      </h2>
      <p className="mt-3 max-w-xl text-[15px]" style={{ color: "rgb(237 227 200 / 0.65)" }}>
        Ce qui arrive après la lecture : relire, comparer, exporter.
      </p>
    </div>
  );
}

/** Section « Après la lecture, le suivi » : les cartes se posent une à une pendant le scroll (écrans larges). */
export function FollowUp() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  const list = (
    <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2">
      {ITEMS.map((item, i) => (
        <li key={item.title} className="list-none">
          <CardBody item={item} index={i} />
        </li>
      ))}
    </ul>
  );

  return (
    <section id="fonctionnalites" data-tone="dark" style={{ background: INK }}>
      <div className={`mx-auto max-w-6xl px-5 py-20 ${reduce ? "" : "md:hidden"}`}>
        <Heading />
        {list}
      </div>
      {!reduce && (
        <div ref={ref} className="relative hidden h-[300vh] md:block">
          <div className="sticky top-0 flex h-screen items-center overflow-hidden px-10">
            <div className="mx-auto w-full max-w-6xl">
              <Heading />
              <ul className="m-0 grid list-none grid-cols-3 gap-5 p-0">
                {ITEMS.map((item, i) => (
                  <DealCard key={item.title} item={item} index={i} progress={scrollYProgress} />
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
