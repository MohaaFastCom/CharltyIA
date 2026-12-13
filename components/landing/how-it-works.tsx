"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ChartArt } from "@/components/shared/chart-art";
import { cn } from "@/lib/utils";

/* ───────────── À RÉGLER ─────────────
   VIDEO_SRC : chemin de la vidéo dans /public  (public/video/chartly-demo.mp4)
   start     : seconde de la vidéo où chaque étape commence                        */
const VIDEO_SRC = "/video/chartly-demo.mp4";

const steps = [
  { title: "Importez votre graphique", start: 0 },
  { title: "L'IA lit la structure du marché", start: 11 },
  { title: "Le plan de trade s'affiche", start: 16 },
  { title: "Retrouvez-le dans vos setups", start: 26 },
];

const reveal = {
  initial: { opacity: 0, y: 36 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { type: "spring" as const, bounce: 0, duration: 0.9 },
};

export function HowItWorks() {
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
    /* fond = bg-ink (#080706) : c'est la même couleur que le fond détouré de la vidéo, ne pas changer */
    <div data-tone="dark" className="relative isolate overflow-clip bg-ink text-cream">
      <section id="comment-ca-marche" className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
        <motion.div {...reveal} className="mx-auto max-w-3xl text-center">
          <h2 className="headline">
            Comment <span className="frame">ça marche</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-[15.5px] leading-relaxed text-cream/60">
            De la capture d&apos;écran au plan de trade : tout le parcours, dans une seule vidéo.
          </p>
        </motion.div>

        <motion.div {...reveal} className="mt-12 grid items-center gap-6 lg:grid-cols-[0.5fr_1.5fr] lg:gap-8">
          {/* étapes : légères, synchronisées avec la vidéo */}
          <ol className="order-2 grid lg:order-1">
            {steps.map((step, index) => {
              const on = index === active;
              return (
                <li key={step.title} className="border-b border-cream/12 first:border-t">
                  <button
                    type="button"
                    aria-current={on ? "step" : undefined}
                    onClick={() => goTo(index)}
                    className={cn(
                      "w-full py-5 pl-0 text-left text-[17px] font-medium tracking-[-0.02em] transition-[color,padding] duration-500",
                      on ? "pl-4 text-champagne shadow-[inset_2px_0_0_var(--color-gold)]" : "text-cream/45 hover:text-cream/80",
                    )}
                  >
                    {step.title}
                  </button>
                </li>
              );
            })}
          </ol>

          {/* ───── VIDÉO UNIQUE ─────
              L'écran est déjà incliné dans la vidéo, détouré (fond noir = fond du site)
              et sa lueur dorée est incluse : aucun cadre, aucune bordure ici. */}
          <div className="relative order-1 aspect-[1920/1140] lg:order-2">
            {/* visuel de secours tant que la vidéo n'est pas chargée (ou absente) */}
            <div
              className={cn(
                "absolute inset-[4%] overflow-hidden rounded-[26px] transition-opacity duration-700",
                ready ? "opacity-0" : "opacity-100",
              )}
            >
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
      </section>
    </div>
  );
}
