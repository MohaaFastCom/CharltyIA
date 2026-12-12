"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";

/**
 * Tablette 3D qui se redresse au scroll. Palette Chartly : #09090B, #EDE3C8, #C8A962.
 * `titleComponent` s'affiche au-dessus de la tablette et remonte légèrement pendant le scroll.
 */
export function ContainerScroll({ titleComponent, children }: { titleComponent: ReactNode; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const [mobile, setMobile] = useState(false);

  useEffect(() => {
    const check = () => setMobile(window.innerWidth <= 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const rotate = useTransform(scrollYProgress, [0, 0.4], reduce ? [0, 0] : [20, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.4], reduce ? [1, 1] : mobile ? [0.82, 0.96] : [1.05, 1]);
  const translate = useTransform(scrollYProgress, [0, 0.4], reduce ? [0, 0] : [0, -60]);

  return (
    <div ref={ref} className="relative flex items-start justify-center px-2 pb-16 md:px-10 md:pb-28">
      <div className="relative w-full max-w-6xl" style={{ perspective: "1000px" }}>
        <Header translate={translate}>{titleComponent}</Header>
        <Card rotate={rotate} scale={scale}>
          {children}
        </Card>
      </div>
    </div>
  );
}

function Header({ translate, children }: { translate: MotionValue<number>; children: ReactNode }) {
  return (
    <motion.div style={{ translateY: translate }} className="mx-auto max-w-5xl text-center">
      {children}
    </motion.div>
  );
}

function Card({ rotate, scale, children }: { rotate: MotionValue<number>; scale: MotionValue<number>; children: ReactNode }) {
  return (
    <motion.div
      style={{
        rotateX: rotate,
        scale,
        boxShadow: "0 0 0 1px rgb(200 169 98 / 0.28), 0 30px 90px -30px rgb(200 169 98 / 0.35), 0 60px 120px -40px rgb(0 0 0 / 0.9)",
      }}
      className="mx-auto mt-10 w-full max-w-5xl rounded-[28px] border-[3px] border-[#C8A962]/35 bg-[#09090B] p-2 md:mt-14 md:p-4"
    >
      <div className="min-h-[36rem] w-full overflow-hidden rounded-[20px] bg-[#0d0c0b] md:min-h-[38rem]">{children}</div>
    </motion.div>
  );
}
