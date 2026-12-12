"use client";

import { motion, useReducedMotion } from "motion/react";
import { Awards } from "@/components/ui/award";
import { AwardBadge } from "@/components/ui/award-badge";

/** Textes des deux badges du hero. Garde ici uniquement des éléments réels et vérifiables. */
export const HERO_BADGES = {
  clients: "+2 590 clients actifs vérifiés",
  diploma: { name: "Noe", title: "Diplôme vérifié en trading" },
};
/** Ancien export, conservé pour ne casser aucun import existant. */
export const HERO_BADGE = { title: HERO_BADGES.clients, sub: `${HERO_BADGES.diploma.name} — ${HERO_BADGES.diploma.title}` };

function Glow() {
  return <span aria-hidden="true" className="absolute -inset-x-4 -inset-y-3 -z-10 rounded-full bg-[#C8A962]/25 blur-2xl" />;
}

export function HeroBadge() {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={{ y: 22, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", bounce: 0, duration: 0.8 }}
      className="mx-auto w-full max-w-3xl"
    >
      <motion.div
        animate={reduce ? undefined : { y: [0, -8, 0] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
        className="flex flex-col items-center justify-center gap-5 sm:flex-row sm:gap-8"
      >
        <div className="relative flex w-full max-w-[330px] justify-center">
          <Glow />
          <AwardBadge type="golden-kitty" eyebrow="Communauté Chartly" label={HERO_BADGES.clients} width={330} />
        </div>
        <div className="relative">
          <Glow />
          <Awards
            variant="award"
            compact
            level="gold"
            title={HERO_BADGES.diploma.name}
            subtitle={HERO_BADGES.diploma.title}
            label={`${HERO_BADGES.diploma.name} — ${HERO_BADGES.diploma.title}`}
          />
        </div>
      </motion.div>
    </motion.div>
  );
}
