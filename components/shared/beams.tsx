"use client";

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";

export function Beams({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const main = useTransform(scrollYProgress, [0, 1], ["-7%", "7%"]);
  const shafts = useTransform(scrollYProgress, [0, 1], ["4%", "-4%"]);

  return (
    <div ref={ref} aria-hidden="true" className={`grain pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <motion.div className="beam-main" style={{ x: reduced ? 0 : main }} />
      <motion.div className="beam-shafts" style={{ x: reduced ? 0 : shafts }} />
    </div>
  );
}
