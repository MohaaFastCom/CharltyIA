"use client";

import { useEffect, useRef } from "react";
import { WORDMARK_LETTERS } from "@/components/shared/wordmark";

const CREAM = "#EDE3C8";
const GOLD = "#C8A962";
const BG = "#000000";
const S = 1254;
const CX = 627;
const CY = 640;
const BASE = 710;
const OX = 106;
const OY = 510;
const DURATION = 4.5;
const FADE_MS = 900;

const CANDLE_X = [1080.5, 1122.5, 1164.5];
const WICK = [[606, 738], [562, 695], [512, 648]];
const BODY = [[635, 708], [592, 665], [543, 618]];
const PA = [CX + 20, CY + 70, CX + 140, CY - 170, CX - 190, CY - 250, CX - 420, CY - 80];
const PB = [CX + 10, CY + 60, CX + 60, CY - 260, CX - 200, CY - 300, CX - 440, CY - 150];
const SL = [160, 740, 230, 665, 300, 590, 360, 525];
const G1 = [130, 640, 330, 470, 560, 470, 700, 610];
const G2 = [300, 720, 520, 560, 760, 560, 900, 700];
const G3 = [500, 520, 720, 470, 900, 500, 1010, 640];
const CR = [760, 500, 900, 420, 1040, 520, 1075, 700];

type Glyph = { path: Path2D; cx: number };

const cl = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const rg = (t: number, a: number, b: number) => cl((t - a) / (b - a));
const lerp = (a: number, b: number, u: number) => a + (b - a) * u;
const eo = (x: number) => 1 - Math.pow(1 - x, 3);
const eio = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const spring = (x: number) => (x >= 1 ? 1 : x <= 0 ? 0 : 1 - Math.exp(-6 * x) * Math.cos(9 * x));
const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const mix = (a: string, b: string, u: number) => {
  const to = channels(b);
  return `rgb(${channels(a).map((v, i) => Math.round(lerp(v, to[i], u))).join(",")})`;
};
const bezier = (p: number[], u: number) => {
  const m = 1 - u;
  return [m * m * m * p[0] + 3 * m * m * u * p[2] + 3 * m * u * u * p[4] + u * u * u * p[6], m * m * m * p[1] + 3 * m * m * u * p[3] + 3 * m * u * u * p[5] + u * u * u * p[7]];
};

function buildGlyphs(): Glyph[] {
  const items = (WORDMARK_LETTERS.match(/M[^M]+/g) ?? []).map((d) => {
    const xs = (d.match(/-?\d+\.?\d*/g) ?? []).map(Number).filter((_, i) => i % 2 === 0);
    return { d, x0: Math.min(...xs), x1: Math.max(...xs) };
  });
  const inside = (a: (typeof items)[number], b: (typeof items)[number]) => a !== b && a.x0 >= b.x0 && a.x1 <= b.x1;
  const outer = items.filter((a) => !items.some((b) => inside(a, b))).sort((a, b) => a.x0 - b.x0);
  return outer.map((o) => {
    const d = o.d + items.filter((i) => inside(i, o)).map((i) => i.d).join("");
    return { path: new Path2D(d), cx: (o.x0 + o.x1) / 2 + OX };
  });
}

function render(ctx: CanvasRenderingContext2D, glyphs: Glyph[], t: number, width: number, height: number, dpr: number) {
  const K = (Math.min(width, height) / S) * dpr;
  const W = width * dpr;
  const H = height * dpr;
  const C = CREAM;
  const G = GOLD;

  const trail = (p: number[], u0: number, u1: number, w: number, col: string) => {
    if (u1 - u0 < 0.004) return;
    ctx.save();
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.lineCap = ctx.lineJoin = "round";
    ctx.shadowColor = col;
    ctx.shadowBlur = w * 0.8 * K;
    ctx.beginPath();
    for (let i = 0; i <= 28; i++) {
      const [x, y] = bezier(p, lerp(u0, u1, i / 28));
      if (i) ctx.lineTo(x, y);
      else ctx.moveTo(x, y);
    }
    ctx.stroke();
    ctx.restore();
  };
  const sweep = (p: number[], a: number, b: number, w: number, col: string) => trail(p, eo(rg(t, a + (b - a) * 0.45, b + (b - a) * 0.45)), eo(rg(t, a, b)), w, col);
  const ring = (x: number, y: number, r: number, a: number, w = 3, col = G) => {
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.strokeStyle = col;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 7);
    ctx.stroke();
    ctx.restore();
  };
  const disc = (x: number, y: number, r: number, col: string) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(r, 0), 0, 7);
    ctx.fill();
  };

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = BG;
  ctx.fillRect(0, 0, W, H);
  ctx.setTransform(K, 0, 0, K, (W - S * K) / 2, (H - S * K) / 2);

  if (t < 0.75) {
    const a = eo(rg(t, 0, 0.25));
    const b = eio(rg(t, 0.25, 0.5));
    const len = lerp(0, 56, a) * (1 - b) + 14 * b * (t > 0.25 ? 1 : 0);
    const cy = lerp(CY, CY + 70, b);
    ctx.save();
    ctx.globalAlpha = 1 - eo(rg(t, 0.58, 0.75));
    ctx.strokeStyle = C;
    ctx.lineWidth = lerp(18, 20, a) * (1 - 0.3 * b);
    ctx.lineCap = "round";
    if (len < 1) disc(CX, cy, 9 * (1 - 0.22 * b), C);
    else {
      ctx.beginPath();
      ctx.moveTo(CX, cy - len / 2);
      ctx.lineTo(CX, cy + len / 2);
      ctx.stroke();
    }
    ctx.restore();
    const r = eo(rg(t, 0.2, 0.5));
    const by = lerp(CY - len / 2 - 4, CY - 70, r);
    const op = rg(t, 0.2, 0.25) * (1 - rg(t, 0.5, 0.62));
    if (op > 0) {
      ctx.save();
      ctx.globalAlpha = op;
      ctx.strokeStyle = G;
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(CX, by);
      ctx.lineTo(CX, by - lerp(20, 130, r));
      ctx.stroke();
      ctx.restore();
    }
    const q = rg(t, 0.5, 0.62);
    const on = t > 0.5 ? 1 : 0;
    ring(CX, CY + 70, lerp(10, 38, eo(q)), (1 - rg(t, 0.7, 0.9)) * on);
    ring(CX, CY + 70, lerp(10, 54, eo(q)), 0.35 * (1 - rg(t, 0.7, 0.9)) * on, 2);
  }

  sweep(PA, 0.55, 1.05, 24, C);
  sweep(PB, 0.62, 1.1, 7, G);
  sweep(SL, 1.18, 1.36, 22, C);
  sweep(G1, 1.22, 1.55, 6, G);

  const u = eio(rg(t, 3.7, 4.15));
  const ga = 1 - eo(rg(t, 3.85, 4.2));
  if (ga > 0) {
    ctx.save();
    const s = 1 - 0.1 * u;
    ctx.translate(CX, CY);
    ctx.scale(s, s);
    ctx.translate(-CX, -CY);
    ctx.globalAlpha = ga;
    if (u > 0 && "filter" in ctx) ctx.filter = `blur(${u * 10 * dpr}px)`;

    glyphs.forEach((g, i) => {
      const ts = 1.3 + i * 0.075;
      const p = spring(rg(t, ts, ts + 0.6));
      const a = cl(rg(t, ts, ts + 0.16));
      if (a <= 0) return;
      ctx.save();
      ctx.globalAlpha = ga * a;
      ctx.translate(g.cx, BASE);
      ctx.scale(1 + (1 - p) * 0.18, 0.35 + 0.65 * p);
      ctx.translate(-g.cx, -BASE + (1 - p) * -24);
      ctx.translate(OX, OY);
      ctx.fillStyle = C;
      ctx.shadowColor = G;
      ctx.shadowBlur = (1 - cl(p)) * 26 * K;
      ctx.fill(g.path, "evenodd");
      ctx.restore();
    });

    sweep(G1, 1.38, 1.78, 8, G);
    sweep(G2, 1.5, 1.9, 7, G);
    sweep(G3, 1.62, 2.02, 8, G);
    sweep(CR, 1.6, 1.98, 22, C);

    for (let k = 0; k < 3; k++) {
      const ts = 1.95 + k * 0.22;
      const p = spring(rg(t, ts, ts + 0.7));
      const a = cl(rg(t, ts, ts + 0.12));
      const x = CANDLE_X[k];
      const [w0, w1] = WICK[k];
      const [b0, b1] = BODY[k];
      trail([x - 160, w1 + 90, x - 100, w1 - 40, x - 40, w1 + 30, x, w1], eo(rg(t, ts - 0.2, ts) * 0.9 + 0.1 * rg(t, ts - 0.2, ts)), eo(rg(t, ts - 0.3, ts)), 6, G);
      if (a > 0) {
        const idle = Math.sin(Math.PI * rg(t, 2.9, 3.7)) * Math.sin((t - 2.9) * 3 + k) * 2.5;
        ctx.save();
        ctx.globalAlpha = ga * a;
        ctx.translate(x, w1 + (1 - p) * 36 + idle);
        ctx.scale(1, Math.max(p, 0.001));
        ctx.fillStyle = G;
        ctx.fillRect(-3, w0 - w1, 6, w1 - w0);
        ctx.fillRect(-14.5, b0 - w1, 29, b1 - b0);
        ctx.restore();
        const q = rg(t, ts, ts + 0.4);
        ring(x, b1, lerp(8, k === 2 ? 46 : 28, eo(q)), (1 - q) * (k === 2 ? 1 : 0.7));
      }
    }
    ctx.restore();
  }

  if (t > 4) {
    const q = rg(t, 4.1, 4.65);
    ring(CX, CY, lerp(9, 42, eo(q)), 1 - q);
    disc(CX, CY, lerp(2, 9, eo(rg(t, 4, 4.25))), mix(G, C, rg(t, 4.3, 4.8)));
  }
}

export function LogoSplash({ fading, onEnd, onGone }: { fading: boolean; onEnd: () => void; onGone: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const end = useRef(onEnd);
  const gone = useRef(onGone);
  end.current = onEnd;
  gone.current = onGone;

  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) {
      end.current();
      return;
    }
    const glyphs = buildGlyphs();
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let t = still ? 3.2 : 0;
    let frame = 0;
    let last = performance.now();
    let done = false;

    const fit = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      el.width = Math.round(window.innerWidth * dpr);
      el.height = Math.round(window.innerHeight * dpr);
      render(ctx, glyphs, t, window.innerWidth, window.innerHeight, dpr);
    };
    const finish = () => {
      if (done) return;
      done = true;
      end.current();
    };
    const tick = (now: number) => {
      t = Math.min(t + Math.min((now - last) / 1000, 0.05), DURATION);
      last = now;
      render(ctx, glyphs, t, window.innerWidth, window.innerHeight, Math.min(window.devicePixelRatio || 1, 2));
      if (t >= DURATION) finish();
      else frame = requestAnimationFrame(tick);
    };

    fit();
    window.addEventListener("resize", fit);
    const hold = still ? window.setTimeout(finish, 1200) : 0;
    if (!still) frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(hold);
      window.removeEventListener("resize", fit);
    };
  }, []);

  useEffect(() => {
    if (!fading) return;
    const timer = window.setTimeout(() => gone.current(), FADE_MS + 250);
    return () => window.clearTimeout(timer);
  }, [fading]);

  return (
    <div
      role="status"
      aria-label="Chargement de votre espace Chartly"
      className="fixed inset-0 z-50 h-screen w-screen select-none bg-[#000000]"
      style={{ opacity: fading ? 0 : 1, pointerEvents: fading ? "none" : "auto", transition: `opacity ${FADE_MS}ms cubic-bezier(.65,0,.35,1)` }}
      onTransitionEnd={(event) => {
        if (fading && event.propertyName === "opacity") gone.current();
      }}
    >
      <canvas ref={canvas} aria-hidden="true" className="block h-full w-full" />
    </div>
  );
}
