"use client";

import { useEffect, useId, useRef, useState, type MouseEvent } from "react";
import { cn } from "@/lib/utils";

interface AwardBadgeProps {
  title?: string;
  caption?: string;
  link?: string;
  className?: string;
}

const identity = "1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1";
const maxRotate = 0.25;
const minRotate = -0.25;
const maxScale = 1;
const minScale = 0.97;
const hues = ["hsl(38 90% 58%)", "hsl(30 100% 48%)", "hsl(46 100% 62%)", "hsl(24 70% 46%)", "hsl(40 60% 70%)", "hsl(34 80% 40%)", "hsl(44 40% 60%)", "transparent", "transparent", "white"];
const STAR = "M5 0l1.45 3.1 3.4.4-2.5 2.35.65 3.35L5 7.5 2 9.2l.65-3.35L.15 3.5l3.4-.4z";

export function AwardBadge({ title = "10 000+ traders actifs", caption = "Noté 4,9/5", link, className }: AwardBadgeProps) {
  const uid = useId().replace(/:/g, "");
  const ref = useRef<HTMLAnchorElement>(null);
  const timers = useRef<number[]>([]);
  const [overlay, setOverlay] = useState(0);
  const [matrix, setMatrix] = useState(identity);
  const [current, setCurrent] = useState(identity);
  const [instant, setInstant] = useState(true);
  const [still, setStill] = useState(false);
  const [ready, setReady] = useState(false);

  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timers.current.push(id);
    return id;
  };
  const clearAll = () => {
    timers.current.forEach((id) => window.clearTimeout(id));
    timers.current = [];
  };
  useEffect(() => clearAll, []);

  const box = () => {
    const r = ref.current?.getBoundingClientRect();
    return { left: r?.left ?? 0, right: r?.right ?? 0, top: r?.top ?? 0, bottom: r?.bottom ?? 0 };
  };

  const tilt = (x: number, y: number) => {
    const { left, right, top, bottom } = box();
    const cx = (left + right) / 2;
    const cy = (top + bottom) / 2;
    const dx = Math.abs(cx - x);
    const dy = Math.abs(cy - y);
    const s = [
      maxScale - ((maxScale - minScale) * dx) / (cx - left),
      maxScale - ((maxScale - minScale) * dy) / (cy - top),
      maxScale - ((maxScale - minScale) * (dx + dy)) / (cx - left + cy - top),
    ];
    const along = maxRotate - ((maxRotate - minRotate) * Math.abs(right - x)) / (right - left);
    const vert = maxRotate - ((maxRotate - minRotate) * (top - y)) / (top - bottom);
    return [s[0], 0, -along, 0, 0.25 * ((cy - y) / cy - (cx - x) / cx), s[1], 0.2 - (0.8 * (top - y)) / (top - bottom), 0, along, vert, s[2], 0, 0, 0, 0, 1].join(", ");
  };

  const mirror = (m: string, y: number, entering = false) => {
    const { top, bottom } = box();
    const opposite = bottom - y + top;
    const weak = entering ? 0.7 : 4;
    const dir = entering ? -1 : 1;
    const vert = (maxRotate - ((maxRotate - minRotate) * (top - opposite)) / (top - bottom)) / weak;
    return m
      .split(", ")
      .map((v, i) => {
        if (i === 2 || i === 4 || i === 8) return (-parseFloat(v) * dir) / weak;
        if (i === 0 || i === 5 || i === 10) return "1";
        if (i === 6) return dir * vert;
        if (i === 9) return vert;
        return v;
      })
      .join(", ");
  };

  const spread = (e: MouseEvent) => {
    const { left, right, top, bottom } = box();
    return (Math.abs((left + right) / 2 - e.clientX) + Math.abs((top + bottom) / 2 - e.clientY)) / 1.5;
  };

  const enter = (e: MouseEvent<HTMLAnchorElement>) => {
    clearAll();
    setStill(true);
    setInstant(false);
    later(() => setInstant(true), 350);
    requestAnimationFrame(() => requestAnimationFrame(() => setOverlay(spread(e))));
    setMatrix(mirror(tilt(e.clientX, e.clientY), e.clientY, true));
    setReady(false);
    later(() => setReady(true), 200);
  };

  const move = (e: MouseEvent<HTMLAnchorElement>) => {
    later(() => setOverlay(spread(e)), 150);
    if (ready) setCurrent(tilt(e.clientX, e.clientY));
  };

  const leave = (e: MouseEvent<HTMLAnchorElement>) => {
    setCurrent(mirror(matrix, e.clientY));
    later(() => setCurrent(identity), 200);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        setInstant(false);
        later(() => setOverlay(-overlay / 4), 150);
        later(() => setOverlay(0), 300);
        later(() => {
          setStill(false);
          setInstant(true);
        }, 500);
      }),
    );
  };

  useEffect(() => {
    if (ready) setMatrix(current);
  }, [current, ready]);

  const keyframes = hues.map((_, i) => `@keyframes ab-${uid}-${i}{0%,100%{transform:rotate(${i * 10}deg)}50%{transform:rotate(${(i + 1) * 10}deg)}}`).join("");
  const grad = `${uid}g`;
  const blur = `${uid}b`;
  const mask = `${uid}m`;

  return (
    <a
      ref={ref}
      href={link}
      aria-label={`${title}, ${caption}`}
      className={cn("block h-auto w-[236px] select-none sm:w-[288px]", link ? "cursor-pointer" : "cursor-default", className)}
      onMouseEnter={enter}
      onMouseMove={move}
      onMouseLeave={leave}
    >
      <style>{`${keyframes}@media (prefers-reduced-motion:reduce){.ab-${uid}{animation:none!important}}`}</style>
      <div style={{ transform: `perspective(700px) matrix3d(${matrix})`, transformOrigin: "center", transition: "transform 200ms ease-out", filter: "drop-shadow(0 18px 26px rgb(0 0 0 / .45))" }}>
        <svg viewBox="0 0 260 54" className="block h-auto w-full" aria-hidden="true">
          <defs>
            <linearGradient id={grad} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#f8efdc" />
              <stop offset="1" stopColor="#dfc496" />
            </linearGradient>
            <filter id={blur}>
              <feGaussianBlur stdDeviation="3" />
            </filter>
            <mask id={mask}>
              <rect width="260" height="54" rx="10" fill="white" />
            </mask>
          </defs>
          <rect width="260" height="54" rx="10" fill={`url(#${grad})`} />
          <rect x="4" y="4" width="252" height="46" rx="8" fill="none" stroke="#a5813f" strokeOpacity=".55" strokeDasharray="3 3" />
          <g transform="translate(14 14)" fill="#17120a">
            <path d="M5.4 10h1.2v2H8v7H6.6v2H5.4v-2H4v-7h1.4zM11.4 6h1.2v2H14v8h-1.4v2h-1.2v-2H10V8h1.4zM17.4 2h1.2v2H20v9h-1.4v2h-1.2v-2H16V4h1.4z" transform="scale(1.3) translate(-2 -1)" />
          </g>
          <g transform="translate(54 12)" fill="#8a6a43">
            {[0, 1, 2, 3, 4].map((i) => (
              <path key={i} d={STAR} transform={`translate(${i * 11} 0)`} />
            ))}
          </g>
          <text x="114" y="20.3" fontSize="9" fontWeight="700" letterSpacing=".6" fill="#5c4524" style={{ textTransform: "uppercase", fontVariantNumeric: "tabular-nums" }}>
            {caption}
          </text>
          <text x="53" y="41" fontSize="15" fontWeight="700" letterSpacing="-.3" fill="#17120a" style={{ fontVariantNumeric: "tabular-nums" }}>
            {title}
          </text>
          <g style={{ mixBlendMode: "overlay" }} mask={`url(#${mask})`}>
            {hues.map((fill, i) => (
              <g
                key={i}
                className={`ab-${uid}`}
                style={{
                  transform: `rotate(${overlay + i * 10}deg)`,
                  transformOrigin: "center",
                  transition: instant ? "none" : "transform 200ms ease-out",
                  animation: still ? "none" : `ab-${uid}-${i} 5s infinite`,
                  willChange: "transform",
                }}
              >
                <polygon points="0,0 260,54 260,0 0,54" fill={fill} filter={`url(#${blur})`} opacity=".5" />
              </g>
            ))}
          </g>
        </svg>
      </div>
    </a>
  );
}
