"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { ChartArt } from "@/components/shared/chart-art";
import { cn } from "@/lib/utils";

/* ───────────── À RÉGLER ─────────────
   1) VIDEO_SRC : chemin de ta vidéo dans le dossier /public (ex. public/videos/chartly-demo.mp4)
   2) start    : seconde de la vidéo où chaque étape commence                       */
const VIDEO_SRC = "/videos/chartly-demo.mp4";

const steps = [
  { title: "Importez votre graphique", start: 0 },
  { title: "L'IA lit la structure du marché", start: 11 },
  { title: "Le plan de trade s'affiche", start: 16 },
  { title: "Retrouvez-le dans vos setups", start: 26 },
];

/* Ta vidéo est déjà filmée en perspective (dashboard incliné, fond crème) :
   on n'ajoute donc PAS d'inclinaison CSS par-dessus pour éviter le double effet.
   Passe TILT à true si tu veux incliner aussi le cadre. */
const TILT = false;
const tiltClass = TILT
  ? "[transform-style:preserve-3d] [transform-origin:center] [transform:rotateY(-6deg)_rotateX(4deg)] lg:[transform-origin:left_center] lg:[transform:rotateY(-14deg)_rotateX(6deg)_rotateZ(1.2deg)]"
  : "";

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

  // Lecture uniquement quand la vidéo est visible (et pas si l'utilisateur limite les animations)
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

  // Étape active = celle qui correspond au temps de la vidéo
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
    <div data-tone="dark" className="relative isolate overflow-clip bg-ink text-cream">
      {/* lueur dorée derrière la vidéo */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-[12%] top-[28%] -z-10 aspect-square w-[62%] rounded-full bg-[radial-gradient(closest-side,rgb(200_164_110/0.2),transparent_70%)] blur-2xl"
      />

      <section id="comment-ca-marche" className="mx-auto max-w-6xl px-5 py-24 sm:py-32">
        <motion.div {...reveal} className="mx-auto max-w-3xl text-center">
          <h2 className="headline">
            Comment <span className="frame">ça marche</span>
          </h2>
          <p className="mx-auto mt-6 max-w-xl text-[15.5px] leading-relaxed text-cream/60">
            De la capture d&apos;écran au plan de trade : tout le parcours, dans une seule vidéo.
          </p>
        </motion.div>

        <motion.div {...reveal} className="mt-16 grid items-center gap-10 lg:grid-cols-[0.6fr_1.4fr] lg:gap-14">
          {/* étapes : légères, synchronisées avec la vidéo */}
          <ol className="order-2 grid gap-0 lg:order-1">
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

          {/* ───── VIDÉO UNIQUE · inclinaison 3D + ombre portée ───── */}
          <div className="order-1 [perspective:1800px] [perspective-origin:30%_40%] lg:order-2">
            <div className="relative pb-10 pt-2">
              {/* ombre posée sous la vidéo */}
              <div
                aria-hidden
                className="absolute inset-x-[6%] bottom-2 h-14 rounded-[50%] bg-black/90 blur-2xl"
              />
              <div
                className={cn(
                  "relative overflow-hidden rounded-[26px] bg-[#090807]",
                  tiltClass,
                  "shadow-[0_0_0_1px_rgb(243_226_198/0.2),inset_0_1px_0_rgb(255_244_214/0.3),0_30px_50px_-12px_rgb(0_0_0/0.85),0_80px_120px_-30px_rgb(0_0_0/0.95),0_0_90px_-24px_rgb(200_164_110/0.35)]",
                )}
              >
                <div className="relative aspect-video">
                  {/* visuel de secours tant que la vidéo n'est pas chargée (ou absente) */}
                  <ChartArt layers={["structure", "liquidity", "orderblock", "plan"]} className="absolute inset-0 h-full w-full" />
                  {!failed && (
                    <video
                      ref={videoRef}
                      src={VIDEO_SRC}
                      muted
                      loop
                      playsInline
                      preload="metadata"
                      aria-label="Démonstration de Chartly, de l'import du graphique au plan de trade"
                      onLoadedData={() => setReady(true)}
                      onError={() => setFailed(true)}
                      onTimeUpdate={onTimeUpdate}
                      className={cn("absolute inset-0 h-full w-full object-cover transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}
                    />
                  )}
                </div>
                {/* reflet diagonal */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgb(255_244_214/0.12),transparent_32%)]"
                />
              </div>
            </div>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
