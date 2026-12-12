"use client";

import { motion, useReducedMotion } from "motion/react";
import { Glyph } from "@/components/shared/brand";

/**
 * Pastille flottante du hero.
 * Mets ici des chiffres RÉELS (nombre d'utilisateurs, note) le jour où tu les as.
 */
export const HERO_BADGE = { title: "5 analyses gratuites par jour", sub: "Sans carte bancaire" };

export function HeroBadge() {
  const reduce = useReducedMotion();
  return (
    <motion.div
      initial={{ y: 22, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", bounce: 0, duration: 0.8 }}
      className="mx-auto w-fit"
    >
      <motion.div
        animate={reduce ? undefined : { y: [0, -8, 0] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
        className="relative"
      >
        <span aria-hidden="true" className="absolute -inset-x-6 -bottom-5 top-4 -z-10 rounded-full bg-[#C8A962]/30 blur-2xl" />
        <div className="relative flex items-center gap-3.5 overflow-hidden rounded-full border border-[#EDE3C8]/25 bg-[linear-gradient(180deg,rgb(237_227_200/0.14),rgb(237_227_200/0.04))] py-2 pl-2 pr-6 shadow-[inset_0_1px_0_rgb(237_227_200/0.35),0_18px_40px_-18px_rgb(0_0_0/0.9)] backdrop-blur-xl">
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 animate-[swoosh_4.2s_cubic-bezier(0.4,0,0.2,1)_infinite] bg-[linear-gradient(112deg,transparent_38%,rgb(255_244_220/0.32)_50%,transparent_62%)] bg-[length:260%_100%] bg-[position:170%_0] bg-no-repeat" />
          <span className="grid size-11 flex-none place-items-center rounded-full bg-[linear-gradient(160deg,#f6e8cf,#C8A962)] text-[#09090B] shadow-[inset_0_1px_0_rgb(255_255_255/0.7)]">
            <Glyph className="size-5" />
          </span>
          <span className="grid text-left leading-tight">
            <strong className="text-[15px] font-semibold tracking-[-0.01em] text-[#fbf2e0]">{HERO_BADGE.title}</strong>
            <small className="text-[12px] text-[#EDE3C8]/65">{HERO_BADGE.sub}</small>
          </span>
        </div>
      </motion.div>
    </motion.div>
  );
}
