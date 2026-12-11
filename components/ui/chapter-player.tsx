"use client"

import * as React from "react"
import { FONT_STACK } from "@/lib/fonts"

/** One chapter of the timeline. */
export interface ChapterPlayerChapter {
  /** Visible tab label for the chapter. */
  label: string
  /** Where the chapter starts, in seconds from the beginning of the video. */
  start: number
}

export interface ChapterPlayerProps {
  /** Video URL to play inside the frame. Leave empty and pass children for custom content. */
  src?: string
  /** Poster image URL shown before the video has a frame. */
  poster?: string
  /** Chapters as { label, start } in seconds. One tab is drawn per chapter. */
  chapters?: ChapterPlayerChapter[]
  /** Start playing as soon as the player mounts. */
  autoPlay?: boolean
  /** Jump back to the start when the end is reached. */
  loop?: boolean
  /** Mute the video (needed for autoplay in most browsers). */
  muted?: boolean
  /** Playback speed, 1 is normal. */
  playbackRate?: number
  /** Position to start from, in seconds. */
  startAt?: number
  /** Length of the timeline in seconds when `children` are shown instead of a video. */
  duration?: number
  /** Custom content shown inside the frame instead of a video. The chapters and timeline then run on an internal clock of `duration` seconds. */
  children?: React.ReactNode
  /** Freeze the internal clock from outside, for example while the pointer is over the section. */
  paused?: boolean
  /** Controlled chapter index: changing it seeks to the start of that chapter. */
  chapter?: number
  /** Clicking the frame toggles play and pause. */
  clickToToggle?: boolean
  /** Called with the chapter index and chapter whenever the playing chapter changes. */
  onChapterChange?: (index: number, chapter: ChapterPlayerChapter) => void
  /** Stage colours from top to bottom: five keys (top, upper, mid, lower, bottom). The smooth ramp between them, and its lift to a pale end below the tabs, is built in code. Any other count is spread evenly. */
  background?: string[]
  /** One tint the right side of the stage leans toward; blended in across the width and strongest in the middle of the ramp. */
  backgroundRight?: string
  /** Colour of the glow that sweeps across the active tab. */
  accent?: string
  /** Colour of the thin light line and its cap inside the active tab. */
  accentLine?: string
  /** Colours of the light that rides around the frame edge, twelve stops clockwise starting at the right edge. */
  edgeColors?: string[]
  /** Background colour of the inactive tabs. */
  tab?: string
  /** Label colour of the inactive tabs. */
  tabText?: string
  /** Background colour of the active tab. */
  tabActive?: string
  /** Label colour of the active tab. */
  tabActiveText?: string
  /** Colour of the timeline ticks. */
  tick?: string
  /** Number of ticks on the timeline. */
  ticks?: number
  /** Brand text shown above the frame and as the watermark inside it. */
  brand?: string
  /** Colour of the brand mark and text above the frame. */
  brandColor?: string
  /** Show the small brand watermark in the top left corner of the frame. */
  watermark?: boolean
  /** Font stack for the tabs and the brand text. */
  font?: string
  /** Accessible name of the player region. */
  ariaLabel?: string
  /** Extra class on the root element. */
  className?: string
  /** Extra inline style on the root element. */
  style?: React.CSSProperties
}

const MARK = "M5.4 10h1.2v2H8v7H6.6v2H5.4v-2H4v-7h1.4zM11.4 6h1.2v2H14v8h-1.4v2h-1.2v-2H10V8h1.4zM17.4 2h1.2v2H20v9h-1.4v2h-1.2v-2H16V4h1.4z"
const MARK_BOX = { x: 3, y: 1.5, w: 18, h: 20 }

/* ---------- layout, in design units of a 720 x 540 stage ---------- */
const STAGE_W = 720
const STAGE_H = 540
const FR = { x: 48.5, y: 55.5, w: 622, h: 351, r: 21 }
const TABS = { x: 54, y: 442, w: 612, h: 46, gap: 10, r: 6, inset: 0 }
const TICKS = { x0: 54, x1: 655, y: 506, h: 12, w: 1.55 }
const EDGE_M = 16
const EDGE_OFF = 2.6

/** Layout in design units for a given scale u (px per unit). Reference proportions hold from about
 * 560 px wide; below that, type, tabs and ticks keep a readable floor and the block grows taller. */
type Lay = {
  H: number; top: number; brand: number; brandY: number; fy: number; tabsY: number; tabH: number; tabGap: number
  tabR: number; label: number; pad: number; tickY: number; tickH: number; tickW: number; ticks: number; wmk: number
}
function layoutFor(u: number, ticksWanted: number): Lay {
  const px = (v: number) => v / Math.max(u, 0.05)
  const brand = Math.max(16, px(11))
  const top = Math.max(FR.y, brand + px(20))
  const fy = top
  const tabsY = fy + FR.h + Math.max(TABS.y - (FR.y + FR.h), px(12))
  const tabH = Math.max(TABS.h, px(30))
  const tickY = tabsY + tabH + Math.max(TICKS.y - (TABS.y + TABS.h), px(10))
  const tickH = Math.max(TICKS.h, px(8))
  const H = tickY + tickH + Math.max(STAGE_H - (TICKS.y + TICKS.h), px(10))
  const span = (TICKS.x1 - TICKS.x0) * u
  const pitch = ((TICKS.x1 - TICKS.x0) / Math.max(1, ticksWanted - 1)) * u
  const ticks = pitch < 10.5 ? Math.max(2, Math.floor(span / 10.5) + 1) : ticksWanted
  return {
    H, top, brand, brandY: top * (24.5 / FR.y), fy, tabsY, tabH, tabGap: Math.max(TABS.gap, px(6)), tabR: Math.max(TABS.r, px(5)),
    label: Math.max(13.8, px(11)), pad: Math.max(6, px(8)), tickY, tickH, tickW: Math.max(TICKS.w, px(1)), ticks, wmk: Math.max(13.2, px(9)),
  }
}
function fitScale(w: number, h: number, ticks: number, fixedAspect: boolean) {
  let u = w / STAGE_W
  if (!fixedAspect) for (let i = 0; i < 4; i++) u = Math.min(w / STAGE_W, h / layoutFor(u, ticks).H)
  return u
}
function gradStops(cols: string[], a: number, b: number) {
  const n = cols.length
  const mid = cols.map((c, i) => `${c} ${(a + ((b - a) * i) / Math.max(1, n - 1)).toFixed(1)}px`)
  return `linear-gradient(to bottom, ${cols[0]} 0px, ${mid.join(", ")}, ${cols[n - 1]} 100%)`
}

/** Stage colour at a point of the block (design units), as the two gradients and their blend paint it. */
function stageAt(L: RGB[], R: RGB[], H: number, x: number, y: number): RGB {
  const pick = (c: RGB[]) => {
    const f = clamp01(y / H) * (c.length - 1)
    const i = Math.min(c.length - 2, Math.floor(f))
    return mixRGB(c[i], c[i + 1], f - i)
  }
  return mixRGB(pick(L), pick(R), clamp01((x - STAGE_W * 0.52) / (STAGE_W * 0.32)))
}

const DEFAULT_CHAPTERS: ChapterPlayerChapter[] = [
  { label: "Structure", start: 0 },
  { label: "Liquidité", start: 5 },
  { label: "Order block", start: 10 },
  { label: "Plan de trade", start: 15 },
]

// Stage keys: top, upper, mid, lower, bottom. The ramp between them is built in code (see stageRamps).
const DEFAULT_BG = ["#090807", "#1a1209", "#8a6a3a", "#d4af7a", "#f0ddb8"]
const DEFAULT_BG_RIGHT = "#b98a45"
const DEFAULT_EDGE = [
  "#c8a46e", "#8a6a43", "#a8863f", "#d4af7a", "#e5c99b", "#f3e2c6",
  "#fffaf0", "#ffffff", "#fffaf0", "#f3e2c6", "#e5c99b", "#d4af7a",
]
const EDGE_STRENGTH = [1, 1, 0.78, 0.6, 0.85, 1, 1, 1, 1, 1, 1, 1]
/* ---------- small helpers ---------- */
const clamp01 = (x: number) => (x < 0 ? 0 : x > 1 ? 1 : x)
const seg = (t: number, a: number, b: number) => clamp01((t - a) / (b - a))
const eOut = (x: number) => 1 - Math.pow(1 - clamp01(x), 3)
const eExpo = (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp01(x)))
const eInOut = (x: number) => {
  x = clamp01(x)
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2
}
const eBack = (x: number) => {
  x = clamp01(x)
  const c = 1.45
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2)
}
const TAU = Math.PI * 2

type RGB = [number, number, number]
function parseColor(c: string): RGB {
  const s = c.trim()
  if (s[0] === "#") {
    const h = s.length === 4 ? s.slice(1).split("").map((q) => q + q).join("") : s.slice(1, 7)
    return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
  }
  const m = s.match(/[\d.]+/g)
  return m ? [+m[0], +m[1], +m[2]] : [255, 255, 255]
}
const mixRGB = (a: RGB, b: RGB, k: number): RGB => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
const rgba = (c: RGB, a = 1) => `rgba(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])}, ${a})`

/* ---------- the stage ramp: few keys in, a smooth measured curve out ---------- */
type OK = [number, number, number]
const lin = (c: number) => ((c /= 255) <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4))
const delin = (c: number) => 255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)
function toOk(c: RGB): OK {
  const r = lin(c[0]), g = lin(c[1]), b = lin(c[2])
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const q = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * q, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * q, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * q]
}
function fromOk(o: OK): RGB {
  const l = (o[0] + 0.3963377774 * o[1] + 0.2158037573 * o[2]) ** 3
  const m = (o[0] - 0.1055613458 * o[1] - 0.0638541728 * o[2]) ** 3
  const q = (o[0] - 0.0894841775 * o[1] - 1.291485548 * o[2]) ** 3
  const f = (v: number) => Math.max(0, Math.min(255, delin(Math.max(0, Math.min(1, v)))))
  return [f(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * q), f(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * q), f(-0.0041960771 * l - 0.7034186147 * m + 1.7076152842 * q)]
}
const okMix = (a: OK, b: OK, k: number): OK => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
const toHex = (c: RGB) => "#" + c.map((v) => Math.round(v).toString(16).padStart(2, "0")).join("")
const STAGE_N = 21
const KEY_POS = [0, 0.25, 0.55, 0.7, 0.9, 1]
const LIFT = 0.55 // how far the bottom key is lifted toward white at the very end of the ramp
const WHITE_OK = toOk([255, 255, 255])
/** Hermite spline through keys at given positions (OKLab), so a rewritten palette stays smooth. */
function splineOk(pos: number[], keys: OK[], t: number): OK {
  let i = 0
  while (i < pos.length - 2 && t > pos[i + 1]) i++
  const a = pos[i], b = pos[i + 1], f = (t - a) / (b - a)
  const p0 = keys[Math.max(0, i - 1)], p1 = keys[i], p2 = keys[i + 1], p3 = keys[Math.min(keys.length - 1, i + 2)]
  const s1 = (b - a) / (pos[Math.min(keys.length - 1, i + 1)] - pos[Math.max(0, i - 1)])
  const s2 = (b - a) / (pos[Math.min(keys.length - 1, i + 2)] - pos[i])
  const f2 = f * f, f3 = f2 * f
  const h00 = 2 * f3 - 3 * f2 + 1, h10 = f3 - 2 * f2 + f, h01 = -2 * f3 + 3 * f2, h11 = f3 - f2
  return [0, 1, 2].map((c) => h00 * p1[c] + h10 * (p2[c] - p0[c]) * s1 + h01 * p2[c] + h11 * (p3[c] - p1[c]) * s2) as OK
}
function keyCurve(keys: string[]): (t: number) => OK {
  const k = keys.length ? keys.map((c) => toOk(parseColor(c))) : [toOk([0, 0, 0])]
  if (k.length === 5) {
    const ks = [...k, okMix(k[4], WHITE_OK, LIFT)]
    return (t) => splineOk(KEY_POS, ks, t)
  }
  const pos = k.length > 1 ? k.map((_, i) => i / (k.length - 1)) : [0, 1]
  const ks = k.length > 1 ? k : [k[0], k[0]]
  return (t) => splineOk(pos, ks, t)
}
/** Left and right stage ramps (21 stops each) plus the frame shade, all from the same few colours. */
function stageRamps(keys: string[], tint: string) {
  const base = keyCurve(keys)
  const T = toOk(parseColor(tint))
  const L: RGB[] = [], R: RGB[] = []
  for (let i = 0; i < STAGE_N; i++) {
    const t = i / (STAGE_N - 1)
    const l = base(t)
    L.push(fromOk(l))
    R.push(fromOk(okMix(l, T, 0.6 * Math.pow(Math.sin(Math.PI * t), 0.9))))
  }
  const deep = toOk(R[15])
  const shade = fromOk([deep[0] * 0.5, deep[1], deep[2]])
  return { L, R, Lhex: L.map(toHex), Rhex: R.map(toHex), shade }
}

/* ---------- frame-edge geometry: the rounded rect the riding light travels on ---------- */
type EdgePt = { x: number; y: number; a: number }
function framePath(o: number, N: number): EdgePt[] {
  const L = FR.x - o, T = FR.y - o, R = FR.x + FR.w + o, B = FR.y + FR.h + o, r = FR.r + o
  const W = R - L - 2 * r, H = B - T - 2 * r, arc = (Math.PI * r) / 2
  const segs: [string, number][] = [["t", W], ["a1", arc], ["r", H], ["a2", arc], ["b", W], ["a3", arc], ["l", H], ["a0", arc]]
  const P = 2 * W + 2 * H + 4 * arc
  const cx = FR.x + FR.w / 2, cy = FR.y + FR.h / 2
  const out: EdgePt[] = []
  for (let i = 0; i < N; i++) {
    let s = (P * i) / N
    let name = "t"
    for (const [n, ln] of segs) {
      name = n
      if (s <= ln) break
      s -= ln
    }
    let x = 0, y = 0
    if (name === "t") (x = L + r + s), (y = T)
    else if (name === "r") (x = R), (y = T + r + s)
    else if (name === "b") (x = R - r - s), (y = B)
    else if (name === "l") (x = L), (y = B - r - s)
    else {
      const k: Record<string, [number, number, number]> = { a1: [R - r, T + r, -90], a2: [R - r, B - r, 0], a3: [L + r, B - r, 90], a0: [L + r, T + r, 180] }
      const [kx, ky, a0] = k[name]
      const ang = ((a0 + (90 * s) / arc) * Math.PI) / 180
      x = kx + r * Math.cos(ang)
      y = ky + r * Math.sin(ang)
    }
    let a = (Math.atan2(y - cy, x - cx) * 180) / Math.PI
    if (a < 0) a += 360
    out.push({ x, y, a })
  }
  return out
}
const EDGE_PTS: EdgePt[] = framePath(EDGE_OFF, 1400)
const EDGE_STEP = (() => {
  const p = EDGE_PTS
  let len = 0
  for (let i = 0; i < p.length; i++) {
    const q = p[(i + 1) % p.length]
    len += Math.hypot(q.x - p[i].x, q.y - p[i].y)
  }
  return len / p.length
})()
function edgeIndexForAngle(deg: number) {
  const a = ((deg % 360) + 360) % 360
  let best = 0, bd = 999
  for (let i = 0; i < EDGE_PTS.length; i++) {
    let d = Math.abs(EDGE_PTS[i].a - a)
    if (d > 180) d = 360 - d
    if (d < bd) (bd = d), (best = i)
  }
  return best
}

const useIsoLayoutEffect = typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect

/* ---------- the component ---------- */
export function ChapterPlayer({
  src = undefined,
  poster = undefined,
  chapters = DEFAULT_CHAPTERS,
  autoPlay = true,
  loop = true,
  muted = true,
  playbackRate = 1,
  startAt = 0,
  duration = 20,
  children = undefined,
  paused = false,
  chapter = undefined,
  clickToToggle = true,
  onChapterChange = undefined,
  background = DEFAULT_BG,
  backgroundRight = DEFAULT_BG_RIGHT,
  accent = "#c8a46e",
  accentLine = "#f3e2c6",
  edgeColors = DEFAULT_EDGE,
  tab = "#fffaf0",
  tabText = "#17120a",
  tabActive = "#080706",
  tabActiveText = "#f3e2c6",
  tick = "rgba(70, 48, 12, 0.36)",
  ticks = 44,
  brand = "chartly",
  brandColor = "rgba(243, 226, 198, 0.62)",
  watermark = false,
  font = FONT_STACK,
  ariaLabel = "Lecteur de chapitres",
  className = undefined,
  style = undefined,
}: ChapterPlayerProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const edgeRef = React.useRef<HTMLCanvasElement>(null)
  const rimRef = React.useRef<HTMLCanvasElement>(null)
  const videoRef = React.useRef<HTMLVideoElement>(null)
  const barRefs = React.useRef<(HTMLDivElement | null)[]>([])
  const tabRefs = React.useRef<(HTMLButtonElement | null)[]>([])
  const sliderRef = React.useRef<HTMLDivElement>(null)

  const [u, setU] = React.useState(1)
  const [box, setBox] = React.useState({ w: STAGE_W, h: STAGE_H })
  const [mediaDur, setMediaDur] = React.useState(0)
  const [failed, setFailed] = React.useState(false)
  const [flash, setFlash] = React.useState<{ n: number; play: boolean }>({ n: 0, play: true })
  const [playing, setPlaying] = React.useState(autoPlay)
  const [active, setActive] = React.useState(0)
  const [reduced, setReduced] = React.useState(false)
  const [hover, setHover] = React.useState<number | null>(null)

  const mode: "video" | "children" = src ? "video" : "children"
  const chsAll = chapters && chapters.length ? chapters : DEFAULT_CHAPTERS
  // a video shorter than the chapter list drops the chapters that start past its end
  const chs = React.useMemo(
    () => (mode === "video" && mediaDur > 0 ? chsAll.filter((c, i) => i === 0 || c.start < mediaDur - 0.05) : chsAll),
    [chsAll, mode, mediaDur],
  )
  const ramps = React.useMemo(() => stageRamps(background, backgroundRight), [background.join(","), backgroundRight]) // eslint-disable-line react-hooks/exhaustive-deps
  const fixedAspect = !(style && (style.height != null || style.aspectRatio != null || style.inset != null || style.minHeight != null))
  const lay = React.useMemo(() => layoutFor(u, ticks), [u, ticks])

  const st = React.useRef({
    t: startAt,
    wall: 0,
    last: -1,
    visible: true,
    raf: 0,
    active: -1,
    // until a video reports its length, the last chapter start plus a little stands in for it
    dur: mode === "video" ? Math.max(1, ...(chapters && chapters.length ? chapters : DEFAULT_CHAPTERS).map((c) => c.start + 1)) : duration,
    dragging: false,
    playing: autoPlay,
    mix: [] as number[],
  })
  const tabCols = React.useMemo(
    () => ({ bg0: parseColor(tab), bg1: parseColor(tabActive), fg0: parseColor(tabText), fg1: parseColor(tabActiveText) }),
    [tab, tabActive, tabText, tabActiveText],
  )
  const live = React.useRef({ chs, onChapterChange, playbackRate, loop, mode, edgeColors, reduced, duration, u, tabCols, ticks, fixedAspect, paused })
  live.current = { chs, onChapterChange, playbackRate, loop, mode, edgeColors, reduced, duration, u, tabCols, ticks, fixedAspect, paused }
  const firstActive = React.useRef(-1)
  if (firstActive.current < 0) {
    let i = 0
    for (let k = 0; k < chs.length; k++) if (startAt >= chs[k].start - 1e-6) i = k
    firstActive.current = i
  }
  st.current.playing = playing
  if (mode !== "video") st.current.dur = duration

  // reduced motion
  React.useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const on = () => setReduced(mq.matches)
    on()
    mq.addEventListener?.("change", on)
    return () => mq.removeEventListener?.("change", on)
  }, [])

  // scale the 720 x 540 design to the box
  useIsoLayoutEffect(() => {
    const el = rootRef.current
    if (!el) return
    const fit = () => {
      const r = el.getBoundingClientRect()
      if (!r.width || !r.height) return
      setBox({ w: r.width, h: r.height })
      setU(fitScale(r.width, r.height, live.current.ticks, live.current.fixedAspect))
    }
    fit()
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(fit) : null
    ro?.observe(el)
    window.addEventListener("resize", fit)
    return () => {
      ro?.disconnect()
      window.removeEventListener("resize", fit)
    }
  }, [fixedAspect, ticks])

  // canvas backing stores follow size and DPR
  React.useEffect(() => {
    const dpr = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 3)
    const size = (c: HTMLCanvasElement | null, w: number, h: number) => {
      if (!c) return
      const W = Math.max(1, Math.round(w * u * dpr)), H = Math.max(1, Math.round(h * u * dpr))
      if (c.width !== W) c.width = W
      if (c.height !== H) c.height = H
    }
    size(edgeRef.current, FR.w + EDGE_M * 2, FR.h + EDGE_M * 2)
    st.current.last = -1
    draw(0)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [u, mode, reduced, failed])

  // the frame rim: a hairline outside that greys the stage behind it, and a hairline inside that
  // lets the stage tint leak over the film, the way the reference edge reads on light and dark film
  React.useEffect(() => {
    const c = rimRef.current
    if (!c) return
    const dpr = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 3)
    const M = 4
    const W = Math.round((FR.w + M * 2) * u * dpr), Hh = Math.round((FR.h + M * 2) * u * dpr)
    if (c.width !== W) c.width = W
    if (c.height !== Hh) c.height = Hh
    const ctx = c.getContext("2d")
    if (!ctx) return
    const k = u * dpr
    ctx.setTransform(1, 0, 0, 1, 0, 0)
    ctx.clearRect(0, 0, W, Hh)
    ctx.setTransform(k, 0, 0, k, (M - FR.x) * k, (M - FR.y) * k)
    const Lc = ramps.L, Rc = ramps.R
    const lw = Math.max(1, u) / u // one CSS pixel at small sizes, one design unit above
    const dy = lay.fy - FR.y
    const ring = (off: number, paint: (c: RGB) => string) => {
      const pts = framePath(off, 900)
      ctx.lineWidth = lw
      for (let i = 0; i < pts.length; i++) {
        const a = pts[i], b = pts[(i + 1) % pts.length]
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.strokeStyle = paint(stageAt(Lc, Rc, lay.H, a.x, a.y + dy))
        ctx.stroke()
      }
    }
    ring(lw / 2, (c) => {
      const l = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]
      return rgba(mixRGB(c, [l, l, l], 0.5).map((v) => v * 0.92) as RGB)
    })
    ring(-lw / 2, (c) => {
      const l = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]
      return rgba(c.map((v) => Math.max(0, Math.min(255, l + (v - l) * 1.7))) as RGB, 0.24)
    })
  }, [u, lay, ramps])

  const chapterAt = (t: number) => {
    const list = live.current.chs
    let i = 0
    for (let k = 0; k < list.length; k++) if (t >= list[k].start - 1e-6) i = k
    return i
  }

  const draw = (dt: number) => {
    const s = st.current
    const L = live.current
    const v = videoRef.current
    if (L.mode === "video" && v) {
      s.t = v.currentTime || 0
      if (isFinite(v.duration) && v.duration > 0) s.dur = v.duration
    } else if (s.playing && !s.dragging && !L.paused) {
      s.t += dt * L.playbackRate
      if (s.t >= s.dur) {
        if (L.loop) s.t = s.t % s.dur
        else {
          s.t = s.dur
          s.playing = false
          setPlaying(false)
        }
      }
    }
    if (!L.reduced) s.wall += dt

    // chapter state and the light sweep inside each tab
    const list = L.chs
    const idx = chapterAt(s.t)
    if (idx !== s.active) {
      s.active = idx
      setActive(idx)
      L.onChapterChange?.(idx, list[idx])
    }
    const gap = layoutFor(L.u, L.ticks).tabGap
    const tw = (TABS.w - gap * (list.length - 1)) / list.length
    // tab hand-off: a short linear cross-fade with a breath of blur, timed on the wall clock
    if (s.mix.length !== list.length) s.mix = list.map((_, i) => (i === idx ? 1 : 0))
    for (let i = 0; i < list.length; i++) {
      const target = i === idx ? 1 : 0
      const m0 = s.mix[i]
      const m = L.reduced ? target : m0 < target ? Math.min(target, m0 + dt / 0.167) : Math.max(target, m0 - dt / 0.167)
      s.mix[i] = m
      const b = tabRefs.current[i]
      const bar = barRefs.current[i]
      if (b) {
        const C = L.tabCols
        b.style.backgroundColor = rgba(mixRGB(C.bg0, C.bg1, m))
        b.style.color = rgba(mixRGB(C.fg0, C.fg1, m))
        const bl = m > 0.001 && m < 0.999 ? Math.sin(Math.PI * m) * 0.9 * L.u : 0
        b.style.filter = bl > 0.01 ? `blur(${bl.toFixed(2)}px)` : ""
      }
      if (bar) bar.style.opacity = m.toFixed(3)
    }
    for (let i = 0; i < list.length; i++) {
      const el = barRefs.current[i]
      if (!el) continue
      const a = list[i].start
      const b = i + 1 < list.length ? list[i + 1].start : s.dur
      const p = b > a ? clamp01((s.t - a) / (b - a)) : 0
      const x = TABS.inset + p * tw
      el.style.transform = `translateX(${x.toFixed(3)}em)`
    }
    if (sliderRef.current) {
      sliderRef.current.setAttribute("aria-valuenow", s.t.toFixed(1))
      sliderRef.current.setAttribute("aria-valuemax", s.dur.toFixed(1))
      sliderRef.current.setAttribute("aria-valuetext", `${fmt(s.t)} sur ${fmt(s.dur)}, ${list[idx]?.label ?? ""}`)
    }

    // the light that rides the frame edge
    const ec = edgeRef.current
    if (ec) {
      const ctx = ec.getContext("2d")
      if (ctx) drawEdge(ctx, ec, L.reduced ? 1.5 : s.wall, L.edgeColors)
    }
  }

  // main loop: pauses offscreen and in hidden tabs
  React.useEffect(() => {
    const s = st.current
    let alive = true
    const tickFn = () => {
      if (!alive) return
      const now = performance.now()
      const dt = s.last < 0 ? 0 : Math.min(0.1, (now - s.last) / 1000)
      s.last = now
      draw(dt)
      s.raf = requestAnimationFrame(tickFn)
    }
    const start = () => {
      if (s.raf || !alive) return
      s.last = -1
      s.raf = requestAnimationFrame(tickFn)
    }
    const stop = () => {
      if (s.raf) cancelAnimationFrame(s.raf)
      s.raf = 0
    }
    const sync = () => (s.visible && !document.hidden ? start() : stop())
    const io =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver((e) => {
            s.visible = e[0]?.isIntersecting ?? true
            sync()
          })
        : null
    if (rootRef.current) io?.observe(rootRef.current)
    document.addEventListener("visibilitychange", sync)
    sync()
    return () => {
      alive = false
      stop()
      io?.disconnect()
      document.removeEventListener("visibilitychange", sync)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // a new source starts clean
  React.useEffect(() => {
    setFailed(false)
    setMediaDur(0)
    st.current.mix = []
  }, [src])

  // keep the video element in step with play state and rate
  React.useEffect(() => {
    const v = videoRef.current
    if (!v) return
    v.muted = muted
    v.playbackRate = playbackRate
    if (playing) {
      const pr = v.play()
      if (pr && typeof pr.catch === "function") pr.catch(() => setPlaying(false))
    } else v.pause()
  }, [playing, playbackRate, src, muted])

  const seek = (t: number) => {
    const s = st.current
    const T = Math.max(0, Math.min(s.dur - 0.001, t))
    s.t = T
    const v = videoRef.current
    if (live.current.mode === "video" && v) v.currentTime = T
    draw(0)
  }
  const toggle = () => {
    if (failed) return
    const next = !st.current.playing
    st.current.playing = next
    st.current.last = -1
    setPlaying(next)
    setFlash((f) => ({ n: f.n + 1, play: next }))
  }

  const seekChapter = (i: number) => {
    const list = live.current.chs
    const k = Math.max(0, Math.min(list.length - 1, i))
    seek(list[k].start)
  }

  React.useEffect(() => {
    if (chapter === undefined) return
    const list = live.current.chs
    if (chapter < 0 || chapter >= list.length) return
    if (chapterAt(st.current.t) !== chapter) seek(list[chapter].start)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chapter])

  const onKey = (e: React.KeyboardEvent) => {
    const tag = (e.target as HTMLElement).tagName
    if ((e.key === " " || e.key === "Enter") && tag === "BUTTON") return
    const s = st.current
    if (e.key === " " || e.key === "k" || e.key === "K") {
      if (!clickToToggle) return
      e.preventDefault()
      toggle()
    } else if (e.key === "ArrowRight") {
      e.preventDefault()
      if (e.shiftKey) seekChapter(chapterAt(s.t) + 1)
      else seek(s.t + 5)
    } else if (e.key === "ArrowLeft") {
      e.preventDefault()
      if (e.shiftKey) {
        const i = chapterAt(s.t)
        seekChapter(s.t - live.current.chs[i].start > 1.5 ? i : i - 1)
      } else seek(s.t - 5)
    } else if (e.key === "ArrowUp") {
      e.preventDefault()
      seekChapter(chapterAt(s.t) - 1)
    } else if (e.key === "ArrowDown") {
      e.preventDefault()
      seekChapter(chapterAt(s.t) + 1)
    } else if (e.key === "Home") {
      e.preventDefault()
      seek(0)
    } else if (e.key === "End") {
      e.preventDefault()
      seek(s.dur - 0.05)
    }
  }

  // scrubbing on the tick timeline
  const xToTime = (clientX: number) => {
    const el = sliderRef.current
    if (!el) return 0
    const r = el.getBoundingClientRect()
    const k = clamp01((clientX - r.left - (12 / (TICKS.x1 - TICKS.x0 + 24)) * r.width) / ((r.width * (TICKS.x1 - TICKS.x0)) / (TICKS.x1 - TICKS.x0 + 24)))
    return k * st.current.dur
  }
  const xToDesign = (clientX: number) => {
    const el = sliderRef.current
    if (!el) return null
    const r = el.getBoundingClientRect()
    return ((clientX - r.left) / r.width) * (TICKS.x1 - TICKS.x0 + 24) - 12 + TICKS.x0 // design x
  }
  const onScrubDown = (e: React.PointerEvent) => {
    e.preventDefault()
    ;(e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId)
    st.current.dragging = true
    seek(xToTime(e.clientX))
    setHover(xToDesign(e.clientX))
  }
  const onScrubMove = (e: React.PointerEvent) => {
    setHover(xToDesign(e.clientX))
    if (st.current.dragging) seek(xToTime(e.clientX))
  }
  const onScrubUp = (e: React.PointerEvent) => {
    st.current.dragging = false
    st.current.last = -1
    if (e.pointerType !== "mouse") setHover(null)
  }

  const E = (v: number) => `${v}em`
  const nTabs = chs.length
  const tabW = (TABS.w - lay.tabGap * (nTabs - 1)) / nTabs
  const ox = (box.w / u - STAGE_W) / 2
  const oy = fixedAspect ? 0 : (box.h / u - lay.H) / 2
  // the stage gradient is pinned to the player block; extra room above and below continues its end colours
  const gTop = oy * u
  const gBot = (oy + lay.H) * u
  const bgL = gradStops(ramps.Lhex, gTop, gBot)
  const bgR = gradStops(ramps.Rhex, gTop, gBot)
  const mA = (ox + STAGE_W * 0.52) * u
  const mB = (ox + STAGE_W * 0.84) * u
  const rightMask = `linear-gradient(to right, transparent ${mA.toFixed(1)}px, #000 ${mB.toFixed(1)}px)`
  const tickStep = lay.ticks > 1 ? (TICKS.x1 - TICKS.x0) / (lay.ticks - 1) : 0
  const hitM = Math.max(12, 10 / u)
  const markH = (lay.brand * 15) / 16
  const markW = (MARK_BOX.w / MARK_BOX.h) * markH
  const wmkH = (lay.wmk * 12.5) / 13.2
  const flashSize = Math.max(52, 36 / u)
  const fy = lay.fy

  return (
    <div
      ref={rootRef}
      className={className ? `lscp-root ${className}` : "lscp-root"}
      role="region"
      aria-label={ariaLabel}
      tabIndex={0}
      onKeyDown={onKey}
      style={{
        position: "relative",
        width: "100%",
        aspectRatio: fixedAspect ? `${STAGE_W} / ${lay.H.toFixed(2)}` : undefined,
        overflow: "hidden",
        background: ramps.Lhex[STAGE_N - 1],
        fontFamily: font,
        outline: "none",
        userSelect: "none",
        WebkitUserSelect: "none",
        WebkitTapHighlightColor: "transparent",
        ["--lscp-ring" as string]: accent,
        ...style,
      }}
    >
      <style>{CSS}</style>
      {/* stage: two vertical gradients, blended left to right */}
      <div aria-hidden style={{ position: "absolute", inset: 0, background: bgL }} />
      <div aria-hidden style={{ position: "absolute", inset: 0, background: bgR, WebkitMaskImage: rightMask, maskImage: rightMask }} />
      <div
        style={{
          position: "absolute",
          left: ox * u,
          top: oy * u,
          width: STAGE_W * u,
          height: lay.H * u,
          fontSize: `${u}px`,
        }}
      >
        {/* brand above the frame */}
        <div
          aria-hidden
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: E(lay.brandY - lay.brand * 0.625),
            height: E(lay.brand * 1.25),
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: E(markH * 0.3),
            color: brandColor,
          }}
        >
          <svg viewBox={`${MARK_BOX.x} ${MARK_BOX.y} ${MARK_BOX.w} ${MARK_BOX.h}`} style={{ width: E(markW), height: E(markH), display: "block" }}>
            <path d={MARK} fill="currentColor" />
          </svg>
          <span style={{ fontSize: E(lay.brand), fontWeight: 600, letterSpacing: "-0.025em", lineHeight: 1, transform: "translateY(-0.04em)", whiteSpace: "nowrap" }}>{brand}</span>
        </div>

        {/* soft shade the frame casts on the stage */}
        <div
          aria-hidden
          style={{
            position: "absolute",
            left: E(FR.x + 30),
            top: E(fy + FR.h - 44),
            width: E(FR.w - 60),
            height: E(60),
            borderRadius: E(40),
            background: rgba(ramps.shade, 0.3),
            filter: `blur(${20 * u}px)`,
          }}
        />

        {/* the player frame */}
        <div
          role={clickToToggle ? "button" : undefined}
          aria-label={clickToToggle ? (failed ? "Vidéo indisponible" : playing ? "Pause" : "Lecture") : undefined}
          onClick={clickToToggle ? toggle : undefined}
          style={{
            position: "absolute",
            left: E(FR.x),
            top: E(fy),
            width: E(FR.w),
            height: E(FR.h),
            borderRadius: E(FR.r),
            overflow: "hidden",
            isolation: "isolate",
            background: "#000000",
            cursor: failed || !clickToToggle ? "default" : "pointer",
            transform: "translateZ(0)",
          }}
        >
          {mode === "video" && (
            <video
              ref={videoRef}
              src={src}
              poster={poster}
              muted={muted}
              loop={loop}
              autoPlay={autoPlay}
              playsInline
              preload="metadata"
              onLoadedMetadata={(e) => {
                const d = e.currentTarget.duration
                setMediaDur(isFinite(d) ? d : 0)
                setFailed(false)
              }}
              onError={() => {
                setFailed(true)
                setPlaying(false)
              }}
              onEnded={() => !loop && setPlaying(false)}
              style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            />
          )}
          {mode === "children" && <div style={{ position: "absolute", inset: 0 }}>{children}</div>}
          {failed && (
            <div
              role="status"
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: E(Math.max(10, 8 / u)),
                background: "radial-gradient(120% 90% at 50% 40%, #2a2012 0%, #14100a 60%, #090807 100%)",
                color: "rgba(245, 235, 214, 0.66)",
              }}
            >
              <svg viewBox="0 0 24 24" style={{ width: E(Math.max(26, 20 / u)), height: E(Math.max(26, 20 / u)), display: "block" }}>
                <rect x="3" y="5.5" width="13" height="13" rx="3" fill="none" stroke="currentColor" strokeWidth="1.6" />
                <path d="M16 10.2l4.2-2.4c.4-.2.8.1.8.5v7.4c0 .4-.4.7-.8.5L16 13.8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                <path d="M4 4l16 16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
              <span style={{ fontSize: E(Math.max(14, 11 / u)), fontWeight: 500, letterSpacing: "-0.01em" }}>Vidéo indisponible</span>
            </div>
          )}
          {watermark && (
            <div
              aria-hidden
              style={{
                position: "absolute",
                left: E(12),
                top: E(13.5),
                display: "flex",
                alignItems: "center",
                gap: E(wmkH * 0.29),
                color: "#c8c8ca",
                mixBlendMode: "luminosity",
                opacity: 0.7,
                pointerEvents: "none",
              }}
            >
              <svg viewBox={`${MARK_BOX.x} ${MARK_BOX.y} ${MARK_BOX.w} ${MARK_BOX.h}`} style={{ width: E((MARK_BOX.w / MARK_BOX.h) * wmkH), height: E(wmkH), display: "block" }}>
                <path d={MARK} fill="currentColor" />
              </svg>
              <span style={{ fontSize: E(lay.wmk), fontWeight: 600, letterSpacing: "-0.025em", lineHeight: 1, whiteSpace: "nowrap" }}>{brand}</span>
            </div>
          )}
          {/* resting play affordance while paused */}
          <div
            aria-hidden
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              width: E(flashSize * 1.1),
              height: E(flashSize * 1.1),
              margin: E(-flashSize * 0.55),
              borderRadius: "50%",
              background: "rgba(9, 8, 7, 0.42)",
              backdropFilter: `blur(${10 * u}px)`,
              WebkitBackdropFilter: `blur(${10 * u}px)`,
              boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.28), 0 6px 24px rgba(40, 24, 4, 0.3)",
              opacity: playing || failed || !clickToToggle ? 0 : 1,
              transform: playing || failed || !clickToToggle ? "scale(0.86)" : "scale(1)",
              transition: playing
                ? "opacity 160ms ease, transform 220ms ease"
                : "opacity 260ms ease 320ms, transform 420ms cubic-bezier(0.2, 0.9, 0.2, 1.15) 320ms",
              pointerEvents: "none",
            }}
          >
            <svg viewBox="0 0 24 24" style={{ position: "absolute", left: "50%", top: "50%", width: "40%", height: "40%", transform: "translate(-42%, -50%)" }}>
              <path d="M7 4.8v14.4c0 .8.9 1.3 1.6.9l11-7.2c.6-.4.6-1.3 0-1.7l-11-7.2C7.9 3.5 7 4 7 4.8z" fill="#ffffff" />
            </svg>
          </div>
          {/* short flash on every toggle */}
          {flash.n > 0 && (
            <div
              key={flash.n}
              aria-hidden
              className="lscp-flash"
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: E(flashSize),
                height: E(flashSize),
                margin: E(-flashSize / 2),
                borderRadius: "50%",
                background: "rgba(9, 8, 7, 0.46)",
                boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.24)",
                pointerEvents: "none",
              }}
            >
              <svg viewBox="0 0 24 24" style={{ position: "absolute", left: "50%", top: "50%", width: "42%", height: "42%", transform: flash.play ? "translate(-42%, -50%)" : "translate(-50%, -50%)" }}>
                {flash.play ? (
                  <path d="M7 4.8v14.4c0 .8.9 1.3 1.6.9l11-7.2c.6-.4.6-1.3 0-1.7l-11-7.2C7.9 3.5 7 4 7 4.8z" fill="#ffffff" />
                ) : (
                  <>
                    <rect x="5.5" y="4.5" width="4.6" height="15" rx="1.4" fill="#ffffff" />
                    <rect x="13.9" y="4.5" width="4.6" height="15" rx="1.4" fill="#ffffff" />
                  </>
                )}
              </svg>
            </div>
          )}
        </div>

        {/* the frame rim: hairlines that sit under the riding light */}
        <canvas
          ref={rimRef}
          aria-hidden
          style={{
            position: "absolute",
            left: E(FR.x - 4),
            top: E(fy - 4),
            width: E(FR.w + 8),
            height: E(FR.h + 8),
            pointerEvents: "none",
          }}
        />
        <div
          aria-hidden
          className="lscp-rim"
          style={{
            position: "absolute",
            left: E(FR.x),
            top: E(fy),
            width: E(FR.w),
            height: E(FR.h),
            borderRadius: E(FR.r),
            pointerEvents: "none",
          }}
        />

        {/* the riding light and its halo, drawn just outside the frame */}
        <canvas
          ref={edgeRef}
          aria-hidden
          style={{
            position: "absolute",
            left: E(FR.x - EDGE_M),
            top: E(fy - EDGE_M),
            width: E(FR.w + EDGE_M * 2),
            height: E(FR.h + EDGE_M * 2),
            pointerEvents: "none",
          }}
        />

        {/* chapter tabs */}
        <div role="group" aria-label="Chapitres" style={{ position: "absolute", left: E(TABS.x), top: E(lay.tabsY), width: E(TABS.w), height: E(lay.tabH) }}>
          {chs.map((c, i) => {
            const on = i === active
            return (
              <button
                key={i}
                ref={(el) => {
                  tabRefs.current[i] = el
                }}
                type="button"
                className="lscp-tab"
                title={c.label}
                aria-current={on ? "true" : undefined}
                aria-label={`${c.label}, chapitre ${i + 1}, à ${fmt(c.start)}`}
                onClick={() => {
                  seekChapter(i)
                  if (!st.current.playing && !failed) {
                    st.current.playing = true
                    st.current.last = -1
                    setPlaying(true)
                  }
                }}
                style={{
                  position: "absolute",
                  left: E(i * (tabW + lay.tabGap)),
                  top: 0,
                  width: E(tabW),
                  height: E(lay.tabH),
                  borderRadius: E(lay.tabR),
                  border: "none",
                  padding: `0 ${E(lay.pad)}`,
                  margin: 0,
                  cursor: "pointer",
                  background: i === firstActive.current ? tabActive : tab,
                  color: i === firstActive.current ? tabActiveText : tabText,
                  fontFamily: font,
                  fontSize: E(1),
                  fontWeight: 600,
                  lineHeight: 1,
                  isolation: "isolate",
                }}
              >
                <span
                  style={{
                    position: "relative",
                    zIndex: 1,
                    display: "block",
                    maxWidth: "100%",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    fontSize: E(lay.label),
                    letterSpacing: "-0.022em",
                    lineHeight: 1.2,
                    transform: "translateY(0.12em)",
                    whiteSpace: "nowrap",
                  }}
                >
                  {c.label}
                </span>
                <div aria-hidden style={{ position: "absolute", inset: 0, borderRadius: "inherit", overflow: "hidden", pointerEvents: "none", zIndex: 2 }}>
                  <div
                    ref={(el) => {
                      barRefs.current[i] = el
                    }}
                    className="lscp-bar"
                    style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 0, opacity: i === firstActive.current ? 1 : 0, fontSize: `${u}px` }}
                  >
                    {!reduced && (
                      <div
                        style={{
                          position: "absolute",
                          left: E(-32),
                          width: E(64),
                          top: 0,
                          bottom: 0,
                          WebkitMaskImage: "linear-gradient(to bottom, #000 0%, rgba(0,0,0,0.82) 30%, rgba(0,0,0,0.5) 70%, rgba(0,0,0,0.26) 100%)",
                          maskImage: "linear-gradient(to bottom, #000 0%, rgba(0,0,0,0.82) 30%, rgba(0,0,0,0.5) 70%, rgba(0,0,0,0.26) 100%)",
                        }}
                      >
                        <div style={{ position: "absolute", inset: 0, background: accent, opacity: 0.9, WebkitMaskImage: GAUSS, maskImage: GAUSS }} />
                      </div>
                    )}
                    <div
                      style={{
                        position: "absolute",
                        left: E(-0.95),
                        width: E(1.9),
                        top: 0,
                        bottom: 0,
                        background: `linear-gradient(to bottom, ${accentLine}, ${accentLine} 78%, rgba(255, 255, 255, 0.55))`,
                        boxShadow: `0 0 ${2 * u}px ${accentLine}`,
                        opacity: 0.95,
                      }}
                    />
                    {!reduced && (
                      <div
                        style={{
                          position: "absolute",
                          left: E(-5.4),
                          top: E(0.8),
                          width: E(11),
                          height: E(9.5),
                          background: `linear-gradient(to bottom, #ffffff, ${accentLine})`,
                          clipPath: "polygon(0 0, 100% 0, 60% 100%, 40% 100%)",
                          filter: `drop-shadow(0 0 ${3 * u}px ${accent})`,
                        }}
                      />
                    )}
                  </div>
                </div>
              </button>
            )
          })}
        </div>

        {/* tick timeline: click or drag to scrub */}
        <div
          ref={sliderRef}
          role="slider"
          tabIndex={0}
          aria-label="Chronologie"
          aria-valuemin={0}
          aria-valuemax={st.current.dur}
          aria-valuenow={0}
          className="lscp-slider"
          onPointerDown={onScrubDown}
          onPointerMove={onScrubMove}
          onPointerUp={onScrubUp}
          onPointerCancel={onScrubUp}
          onPointerLeave={() => !st.current.dragging && setHover(null)}
          style={{
            position: "absolute",
            left: E(TICKS.x0 - 12),
            width: E(TICKS.x1 - TICKS.x0 + 24),
            top: E(lay.tickY - hitM),
            height: E(lay.tickH + hitM * 2),
            cursor: "pointer",
            touchAction: "none",
            borderRadius: E(8),
          }}
        >
          <svg
            aria-hidden
            viewBox={`${TICKS.x0 - 12} ${lay.tickY - hitM} ${TICKS.x1 - TICKS.x0 + 24} ${lay.tickH + hitM * 2}`}
            preserveAspectRatio="none"
            style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block", overflow: "visible" }}
          >
            {Array.from({ length: lay.ticks }, (_, i) => {
              const x = TICKS.x0 + i * tickStep
              const d = hover == null ? 99 : Math.abs(x - hover) / 18
              const k = hover == null ? 0 : Math.exp(-d * d)
              const w = lay.tickW * (1 + k * 0.45)
              const h = lay.tickH * (1 + k * 0.6)
              return <rect key={i} x={x - w / 2} y={lay.tickY + lay.tickH / 2 - h / 2} width={w} height={h} rx={w / 2} fill={tick} />
            })}
          </svg>
        </div>
      </div>
    </div>
  )
}

const GAUSS =
  "linear-gradient(to right, rgba(0,0,0,0) 0%, rgba(0,0,0,0.02) 14%, rgba(0,0,0,0.08) 24%, rgba(0,0,0,0.22) 33%, rgba(0,0,0,0.45) 40%, rgba(0,0,0,0.72) 45%, #000 50%, rgba(0,0,0,0.72) 55%, rgba(0,0,0,0.45) 60%, rgba(0,0,0,0.22) 67%, rgba(0,0,0,0.08) 76%, rgba(0,0,0,0.02) 86%, rgba(0,0,0,0) 100%)" // ls:keep

const CSS = `
.lscp-tab{-webkit-font-smoothing:antialiased;display:flex;align-items:center;justify-content:center;box-sizing:border-box;outline:none}
.lscp-tab:focus-visible,.lscp-slider:focus-visible{outline:none;box-shadow:0 0 0 2px rgba(255,255,255,.95),0 0 0 4px var(--lscp-ring)}
.lscp-slider{outline:none}
.lscp-root:focus-visible .lscp-rim{box-shadow:0 0 0 3px rgba(255,255,255,.95),0 0 0 5px var(--lscp-ring)}
.lscp-flash{animation:lscp-flash 640ms cubic-bezier(.2,.7,.3,1) forwards}
@keyframes lscp-flash{0%{opacity:0;transform:scale(.72)}18%{opacity:1;transform:scale(1)}100%{opacity:0;transform:scale(1.28)}}
@media (prefers-reduced-motion: reduce){.lscp-flash{animation:lscp-fade 520ms ease forwards}@keyframes lscp-fade{0%{opacity:1}100%{opacity:0}}}
`

function fmt(s: number) {
  const v = Math.max(0, Math.round(s))
  return `${Math.floor(v / 60)}:${String(v % 60).padStart(2, "0")}`
}

function drawEdge(ctx: CanvasRenderingContext2D, c: HTMLCanvasElement, wall: number, colors: string[]) {
  const sx = c.width / (FR.w + EDGE_M * 2)
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, c.width, c.height)
  ctx.setTransform(sx, 0, 0, sx, (EDGE_M - FR.x) * sx, (EDGE_M - FR.y) * sx)
  const cols = (colors && colors.length ? colors : DEFAULT_EDGE).map(parseColor)
  const n = cols.length
  const colorAt = (deg: number): [RGB, number] => {
    const f = ((((deg % 360) + 360) % 360) / 360) * n
    const i = Math.floor(f) % n
    const k = f - Math.floor(f)
    const j = (i + 1) % n
    const si = EDGE_STRENGTH[Math.floor((i / n) * 12) % 12]
    const sj = EDGE_STRENGTH[Math.floor((j / n) * 12) % 12]
    return [mixRGB(cols[i], cols[j], k), si + (sj - si) * k]
  }
  // the head moves at a steady angle around the frame centre: one lap every 12 s, starting at the top
  const head = edgeIndexForAngle(270 + 30 * wall)
  const sigma = 30 / EDGE_STEP
  const span = Math.ceil(sigma * 3.2)
  const N = EDGE_PTS.length
  ctx.lineCap = "round"
  for (let pass = 0; pass < 2; pass++) {
    for (let d = -span; d < span; d += 1) {
      const i0 = (head + d + N) % N
      const i1 = (head + d + 1 + N) % N
      const p0 = EDGE_PTS[i0], p1 = EDGE_PTS[i1]
      const g = Math.exp(-0.5 * ((d + 0.5) / sigma) ** 2)
      if (g < 0.01) continue
      const [col, str] = colorAt(p0.a)
      ctx.beginPath()
      ctx.moveTo(p0.x, p0.y)
      ctx.lineTo(p1.x, p1.y)
      if (pass === 0) {
        ctx.lineWidth = 5.5 * g
        ctx.strokeStyle = rgba(col, 0.22 * g * str)
      } else {
        ctx.lineWidth = 0.5 + 1.6 * g
        ctx.strokeStyle = rgba(col, Math.min(1, 1.15 * g * str))
      }
      ctx.stroke()
    }
  }
}

export default ChapterPlayer
