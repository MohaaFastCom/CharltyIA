"use client";

import { useRef, type CSSProperties, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";

const INK = "#09090B";
const CREAM = "#EDE3C8";

type Tone = "cream" | "gold" | "dark";
type Item = { title: string; text: string; soon?: boolean; tone: Tone };

/** `soon: true` affiche « Bientôt ». Retire-le quand la fonction existe vraiment. */
const ITEMS: Item[] = [
  { title: "Multi-timeframes", text: "Superposez H4, H1 et M15 avant de décider.", soon: true, tone: "cream" },
  { title: "Setups similaires", text: "Comparez votre graphique aux configurations déjà rencontrées.", soon: true, tone: "gold" },
  { title: "Journal IA", text: "Chaque analyse est datée, classée et relisible.", soon: true, tone: "dark" },
  { title: "Risque du jour", text: "Gardez un œil sur la part de capital déjà engagée.", soon: true, tone: "cream" },
];

const TONES: Record<Tone, { bg: string; glow: string; fg: string; sub: string; chip: string; border: string; shadow: string; sweep: string }> = {
  cream: {
    bg: "#EDE3C8",
    glow: "radial-gradient(circle at 100% 0%, rgb(200 169 98 / 0.9) 0%, rgb(200 169 98 / 0) 52%)",
    fg: INK,
    sub: "rgb(9 9 11 / 0.66)",
    chip: "rgb(9 9 11 / 0.1)",
    border: "rgb(255 255 255 / 0.5)",
    shadow: "inset 0 1px 0 rgb(255 255 255 / 0.7), 0 40px 70px -40px rgb(200 169 98 / 0.55)",
    sweep: "rgb(255 255 255 / 0.65)",
  },
  gold: {
    bg: "linear-gradient(135deg, #dcc088, #C8A962 55%, #a98a45)",
    glow: "radial-gradient(circle at 0% 100%, rgb(255 244 214 / 0.65) 0%, rgb(255 244 214 / 0) 48%)",
    fg: INK,
    sub: "rgb(9 9 11 / 0.7)",
    chip: "rgb(9 9 11 / 0.12)",
    border: "rgb(255 244 214 / 0.55)",
    shadow: "inset 0 1px 0 rgb(255 255 255 / 0.55), 0 40px 70px -40px rgb(200 169 98 / 0.7)",
    sweep: "rgb(255 250 235 / 0.7)",
  },
  dark: {
    bg: "#12100c",
    glow: "radial-gradient(circle at 100% 100%, rgb(200 169 98 / 0.4) 0%, rgb(200 169 98 / 0) 56%)",
    fg: CREAM,
    sub: "rgb(237 227 200 / 0.7)",
    chip: "rgb(200 169 98 / 0.2)",
    border: "rgb(200 169 98 / 0.4)",
    shadow: "inset 0 1px 0 rgb(237 227 200 / 0.18), 0 40px 70px -40px rgb(0 0 0 / 0.9)",
    sweep: "rgb(237 227 200 / 0.2)",
  },
};

function CardFace({ item, index, sweep }: { item: Item; index: number; sweep?: ReactNode }) {
  const t = TONES[item.tone];
  return (
    <div
      className="relative isolate flex min-h-[15rem] flex-col justify-between overflow-hidden rounded-[30px] border p-7 md:min-h-[16.5rem] md:p-8"
      style={{ background: t.bg, color: t.fg, borderColor: t.border, boxShadow: t.shadow }}
    >
      <span aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: t.glow }} />
      {sweep}
      <div className="relative z-10 flex items-start justify-between gap-3">
        <h3 className="m-0 text-[clamp(1.6rem,2.8vw,2.2rem)] font-semibold leading-[1.05] tracking-[-0.035em]">{item.title}</h3>
        <span className="text-[12px] font-semibold tabular-nums opacity-55">{String(index + 1).padStart(2, "0")}</span>
      </div>
      <div className="relative z-10 grid gap-3.5">
        <p className="m-0 max-w-[17rem] text-[15.5px] leading-snug" style={{ color: t.sub }}>{item.text}</p>
        {item.soon && (
          <span className="w-fit rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.1em]" style={{ background: t.chip }}>Bientôt</span>
        )}
      </div>
    </div>
  );
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

/** Départ de chaque carte : hors champ, penchée, comme distribuée sur la table. */
const FROM = [
  { x: "-38vw", y: "40vh", r: -18 },
  { x: "38vw", y: "40vh", r: 15 },
  { x: "-30vw", y: "95vh", r: 12 },
  { x: "32vw", y: "100vh", r: -14 },
];

function DealCard({ item, index, progress }: { item: Item; index: number; progress: MotionValue<number> }) {
  const start = 0.04 + index * 0.14;
  const end = start + 0.28;
  const from = FROM[index];
  const y = useTransform(progress, [start, end], [from.y, "0vh"], { ease: easeOut });
  const x = useTransform(progress, [start, end], [from.x, "0vw"], { ease: easeOut });
  const rotate = useTransform(progress, [start, end], [from.r, 0], { ease: easeOut });
  const opacity = useTransform(progress, (p) => Math.min(1, Math.max(0, (p - start) / 0.06)));
  const light = useTransform(progress, (p) => `${170 - 240 * Math.min(1, Math.max(0, (p - (start + 0.1)) / (end + 0.32 - (start + 0.1))))}%`);
  const t = TONES[item.tone];
  const sweepStyle = {
    backgroundImage: `linear-gradient(105deg, transparent 36%, ${t.sweep} 50%, transparent 64%)`,
    backgroundSize: "300% 100%",
    backgroundRepeat: "no-repeat",
    backgroundPositionX: light,
  } as unknown as CSSProperties;
  return (
    <motion.li style={{ y, x, rotate, opacity }} className="list-none will-change-transform">
      <CardFace item={item} index={index} sweep={<motion.span aria-hidden="true" className="pointer-events-none absolute inset-0 z-0" style={sweepStyle} />} />
    </motion.li>
  );
}

function Heading() {
  return (
    <div className="mb-10 text-center md:mb-12">
      <h2 className="m-0 text-[clamp(2rem,4.6vw,3.5rem)] font-bold leading-[1.05] tracking-[-0.045em]" style={{ color: CREAM }}>
        Après la lecture, le suivi.
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-[15px]" style={{ color: "rgb(237 227 200 / 0.65)" }}>
        Ce qui arrive ensuite pour relire, comparer et suivre vos setups.
      </p>
    </div>
  );
}

/** Section « Après la lecture, le suivi » : les cartes se posent une à une au scroll, avec un reflet de lumière. */
export function FollowUp() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  return (
    <section id="fonctionnalites" data-tone="dark" style={{ background: INK }}>
      <div className={`mx-auto max-w-4xl px-5 py-20 ${reduce ? "" : "md:hidden"}`}>
        <Heading />
        <ul className="m-0 grid list-none gap-4 p-0 sm:grid-cols-2">
          {ITEMS.map((item, i) => (
            <li key={item.title} className="list-none">
              <CardFace item={item} index={i} />
            </li>
          ))}
        </ul>
      </div>
      {!reduce && (
        <div ref={ref} className="relative hidden h-[300vh] md:block">
          <div className="sticky top-0 flex h-screen items-center overflow-hidden px-10">
            <div className="mx-auto w-full max-w-4xl">
              <Heading />
              <ul className="m-0 grid list-none grid-cols-2 gap-5 p-0">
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
