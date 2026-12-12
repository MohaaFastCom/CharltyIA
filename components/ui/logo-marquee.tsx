"use client";

import { memo, useEffect, useRef, useState, type ReactNode } from "react";
import { animate, motion, useMotionValue, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { LOGO_FILES } from "@/lib/platform-logos";

export type Logo = {
  name: string;
  src?: string;
  width?: number;
  height?: number;
};

function useMeasure<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      if (entry) setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

type InfiniteSliderProps = {
  children: ReactNode;
  gap?: number;
  duration?: number;
  durationOnHover?: number;
  reverse?: boolean;
  className?: string;
};

const InfiniteSlider = memo(function InfiniteSlider({ children, gap = 16, duration = 25, durationOnHover, reverse = false, className }: InfiniteSliderProps) {
  const [currentDuration, setCurrentDuration] = useState(duration);
  const [ref, { width }] = useMeasure<HTMLDivElement>();
  const translation = useMotionValue(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [key, setKey] = useState(0);

  useEffect(() => {
    if (!width) return;
    const contentSize = width + gap;
    const from = reverse ? -contentSize / 2 : 0;
    const to = reverse ? 0 : -contentSize / 2;
    const controls = isTransitioning
      ? animate(translation, [translation.get(), to], {
          ease: "linear",
          duration: currentDuration * Math.abs((translation.get() - to) / contentSize),
          onComplete: () => {
            setIsTransitioning(false);
            setKey((prev) => prev + 1);
          },
        })
      : animate(translation, [from, to], {
          ease: "linear",
          duration: currentDuration,
          repeat: Infinity,
          repeatType: "loop",
          repeatDelay: 0,
          onRepeat: () => translation.set(from),
        });
    return () => controls.stop();
  }, [key, translation, currentDuration, width, gap, isTransitioning, reverse]);

  const hoverProps = durationOnHover
    ? {
        onHoverStart: () => {
          setIsTransitioning(true);
          setCurrentDuration(durationOnHover);
        },
        onHoverEnd: () => {
          setIsTransitioning(true);
          setCurrentDuration(duration);
        },
      }
    : {};

  return (
    <div className={cn("overflow-hidden", className)}>
      <motion.div ref={ref} className="flex w-max" style={{ x: translation, gap: `${gap}px` }} {...hoverProps}>
        {children}
        {children}
      </motion.div>
    </div>
  );
});

const logoKey = (name: string) => name.toLowerCase().replace(/[^a-z0-9]/g, "");

const LogoItem = memo(function LogoItem({ logo, tone }: { logo: Logo; tone: "light" | "dark" }) {
  const [failed, setFailed] = useState(false);
  const file = logo.src ? { src: logo.src, withLabel: false, h: 24 } : LOGO_FILES[logoKey(logo.name)];
  const label = <span className="select-none whitespace-nowrap text-[19px] font-semibold tracking-[-0.02em] md:text-[23px]">{logo.name}</span>;
  if (!file || failed) return label;
  return (
    <span className="inline-flex items-center gap-2.5">
      <img
        alt={file.withLabel ? "" : logo.name}
        src={file.src}
        width={logo.width}
        height={logo.height}
        loading="lazy"
        onError={() => setFailed(true)}
        style={{ height: file.h }}
        className={cn("pointer-events-none w-auto max-w-none select-none", tone === "dark" ? "opacity-75 [filter:grayscale(1)_invert(1)]" : "opacity-60 [filter:brightness(0)]")}
      />
      {file.withLabel && label}
    </span>
  );
});

export const LogoMarquee = memo(function LogoMarquee({ logos, className, label = "Plateformes compatibles", tone = "light" }: { logos: Logo[]; className?: string; label?: string; tone?: "light" | "dark" }) {
  const reduce = useReducedMotion();
  if (reduce) {
    return (
      <ul aria-label={label} className={cn("mx-auto flex max-w-5xl list-none flex-wrap justify-center gap-x-10 gap-y-4 p-0 py-4", className)}>
        {logos.map((logo) => <li key={logo.name}><LogoItem logo={logo} tone={tone} /></li>)}
      </ul>
    );
  }
  return (
    <div role="group" aria-label={label} className={cn("mx-auto max-w-7xl overflow-hidden py-4 [mask-image:linear-gradient(to_right,transparent,black_18%,black_82%,transparent)]", className)}>
      <InfiniteSlider gap={64} reverse duration={46} durationOnHover={140}>
        {[...logos, ...logos].map((logo, i) => <LogoItem key={`${logo.name}-${i}`} logo={logo} tone={tone} />)}
      </InfiniteSlider>
    </div>
  );
});

export default LogoMarquee;
