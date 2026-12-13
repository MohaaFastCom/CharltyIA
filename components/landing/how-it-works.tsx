"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { motion, useReducedMotion } from "motion/react";
import { ChartArt } from "@/components/shared/chart-art";
import { cn } from "@/lib/utils";

/* ───────────── À RÉGLER ─────────────
   VIDEO_SRC : la vidéo           → public/video/chartly-demo.mp4
   MASK_SRC  : forme de l'écran   → public/video/screen-mask.png    (découpe l'écran, fond transparent)
   SHADOW_SRC: ombre portée       → public/video/screen-shadow.png
   start     : seconde de la vidéo où chaque étape commence                              */
const VIDEO_SRC = "/video/chartly-demo.mp4";
const MASK_SRC = "/video/screen-mask.png";
const SHADOW_SRC = "/video/screen-shadow.png";

const steps = [
  { title: "Importez votre graphique", start: 0 },
  { title: "L'IA lit la structure du marché", start: 11 },
  { title: "Le plan de trade s'affiche", start: 16 },
  { title: "Retrouvez-le dans vos setups", start: 26 },
];

/* Fond : champagne (comme la section du dessus) → or → noir, d'après ton image */
const background = `linear-gradient(to bottom,
  var(--color-champagne) 0%, var(--color-champagne) 30%,
  #ebd8b4 36.7%, #ddc294 43.5%, #caa976 50.2%, #ab8857 57%,
  #7c5d37 64.9%, #45321c 71.6%, #140f09 78.4%, #080706 84%, #080706 100%)`;

const maskStyle: CSSProperties = {
  WebkitMaskImage: `url(${MASK_SRC})`,
  maskImage: `url(${MASK_SRC})`,
  WebkitMaskSize: "100% 100%",
  maskSize: "100% 100%",
  WebkitMaskRepeat: "no-repeat",
  maskRepeat: "no-repeat",
};

const reveal = {
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { type: "spring" as const, bounce: 0, duration: 0.9 },
};

export function HowItWorks() {
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  // Lecture uniquement quand la vidéo est visible (sauf si l'utilisateur limite les animations)
  useEffect(() => {
    const video = videoRef.current;
    if (!video || failed) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.controls = true;
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => (entry.isIntersecting ? video.play().catch(() => {}) : video.pause()),
      { threshold: 0.35 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [failed]);

  // L'étape active suit le temps de la vidéo
  const onTimeUpdate = () => {
    const t = videoRef.current?.currentTime ?? 0;
    let index = 0;
    steps.forEach((step, i) => {
      if (t >= step.start) index = i;
    });
    setActive(index);
  };

  const goTo = (index: number) => {
    const video = videoRef.current;
    setActive(index);
    if (video && ready) {
      video.currentTime = steps[index].start;
      video.play().catch(() => {});
    }
  };

  return (
    <div className="relative isolate overflow-clip text-cream" style={{ background }}>
      <section id="comment-ca-marche" className="mx-auto max-w-6xl px-5 pb-24 pt-4 sm:pb-32 sm:pt-8">
        {/* titre sur la partie claire */}
        <div data-tone="light" className="mx-auto max-w-3xl text-center text-ink-soft">
          <motion.h2 {...reveal} className="headline">
            Comment <span className="frame frame-ink">ça marche</span>
          </motion.h2>
          <motion.p {...reveal} className="mx-auto mt-6 max-w-xl text-[15.5px] leading-relaxed text-ink-soft/65">
            De la capture d&apos;écran au plan de trade : tout le parcours, dans une seule vidéo.
          </motion.p>
        </div>

        <div data-tone="dark" className="mt-10 grid gap-6 lg:grid-cols-[0.5fr_1.5fr] lg:gap-8">
          {/* étapes : en bas à gauche, sur la partie sombre */}
          <motion.ol {...reveal} className="order-2 grid lg:order-1 lg:self-end lg:pb-[5%]">
            {steps.map((step, index) => {
              const on = index === active;
              return (
                <li key={step.title} className="border-b border-cream/15 first:border-t">
                  <button
                    type="button"
                    aria-current={on ? "step" : undefined}
                    onClick={() => goTo(index)}
                    className={cn(
                      "w-full py-5 pl-0 text-left text-[17px] font-medium tracking-[-0.02em] transition-[color,padding] duration-500",
                      on ? "pl-4 text-champagne shadow-[inset_2px_0_0_var(--color-gold)]" : "text-cream/55 hover:text-cream/85",
                    )}
                  >
                    {step.title}
                  </button>
                </li>
              );
            })}
          </motion.ol>

          {/* ───── VIDÉO UNIQUE ───── */}
          {/* 1) entrée : léger zoom-out */}
          <motion.div
            initial={reduce ? false : { opacity: 0, scale: 1.07 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ type: "spring", bounce: 0, duration: 1.8 }}
            className="relative order-1 aspect-[1920/1140] lg:order-2"
          >
            {/* ombre portée : reste au sol, s'allège un peu quand l'écran monte */}
            <motion.div
              aria-hidden
              animate={reduce ? undefined : { scale: [1, 0.985, 1], opacity: [1, 0.86, 1] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="pointer-events-none absolute"
              style={{ left: "-6.25%", top: "-10.53%", width: "112.5%", height: "121.05%" }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={SHADOW_SRC} alt="" className="h-full w-full select-none" draggable={false} />
            </motion.div>

            {/* 2) flottement très léger */}
            <motion.div
              animate={reduce ? undefined : { y: [0, -8, 0], rotate: [0, 0.12, 0] }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-0 will-change-transform"
            >
              {/* écran découpé par le masque : plus de fond, plus de bordure */}
              <div className="absolute inset-0" style={maskStyle}>
                <div className={cn("absolute inset-[4%] overflow-hidden rounded-[26px] bg-[#090807] transition-opacity duration-700", ready ? "opacity-0" : "opacity-100")}>
                  <ChartArt layers={["structure", "liquidity", "orderblock", "plan"]} className="h-full w-full" />
                </div>
                {!failed && (
                  <video
                    ref={videoRef}
                    src={VIDEO_SRC}
                    muted
                    loop
                    playsInline
                    preload="auto"
                    disablePictureInPicture
                    aria-label="Démonstration de Chartly, de l'import du graphique au plan de trade"
                    onLoadedData={() => setReady(true)}
                    onError={() => setFailed(true)}
                    onTimeUpdate={onTimeUpdate}
                    className={cn("absolute inset-0 h-full w-full transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}
                  />
                )}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
