"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronDown, Menu, Play, X } from "lucide-react";
import { Logo } from "@/components/shared/brand";
import { cn } from "@/lib/utils";

const analysis = [
  { title: "Structure de marché", detail: "Tendance, BOS et CHoCH" },
  { title: "Liquidité et order blocks", detail: "Zones balayées et zones de réaction" },
  { title: "Plan de trade", detail: "Entry, SL, TP et risk/reward" },
];

const links = [
  { label: "Fonctionnalités", href: "#fonctionnalites" },
  { label: "Dashboard", href: "/dashboard" },
  { label: "Tarifs", href: "#tarifs" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [light, setLight] = useState(false);
  const [menu, setMenu] = useState(false);
  const [sheet, setSheet] = useState(false);

  useEffect(() => {
    let frame = 0;
    const read = () => {
      frame = 0;
      setScrolled(window.scrollY > 24);
      let tone = "dark";
      document.querySelectorAll<HTMLElement>("[data-tone]").forEach((el) => {
        const box = el.getBoundingClientRect();
        if (box.top <= 44 && box.bottom > 44) tone = el.dataset.tone ?? tone;
      });
      setLight(tone === "light");
    };
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMenu(false);
      setSheet(false);
    };
    read();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    window.addEventListener("keydown", escape);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      window.removeEventListener("keydown", escape);
    };
  }, []);

  const close = () => {
    setMenu(false);
    setSheet(false);
  };
  const item = "rounded-full px-3 py-2 text-[11.5px] font-semibold uppercase tracking-[0.02em] opacity-80 transition hover:opacity-100";
  const surface = light
    ? "border-white/70 bg-[rgb(255_251_242/0.68)] text-ink-soft shadow-[inset_0_1px_0_#fff,0_14px_40px_-20px_rgb(90_60_10/0.45)]"
    : "border-cream/18 bg-[rgb(16_13_10/0.52)] text-cream shadow-[inset_0_1px_0_rgb(243_226_198/0.18),0_14px_40px_-20px_rgb(0_0_0/0.9)]";

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3">
      <nav
        aria-label="Navigation principale"
        className={cn(
          "relative mx-auto flex items-center justify-between gap-3 rounded-full border transition-all duration-500 ease-[cubic-bezier(.22,1,.36,1)]",
          scrolled ? "max-w-[900px] p-1.5 pl-3 backdrop-blur-[30px] backdrop-saturate-150" : "max-w-[1040px] p-2.5 pl-4 backdrop-blur-[20px]",
          surface,
        )}
      >
        <Link href="/" aria-label="Accueil Chartly" onClick={close}>
          <Logo />
        </Link>

        <div className="hidden items-center gap-1 lg:flex">
          <div className="relative" onMouseEnter={() => setMenu(true)} onMouseLeave={() => setMenu(false)}>
            <button type="button" className={cn(item, "flex items-center gap-1")} aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
              Analyse IA <ChevronDown className={cn("size-3.5 transition-transform", menu && "rotate-180")} />
            </button>
            <div className={cn("absolute left-0 top-full w-72 origin-top-left pt-3 transition duration-200", menu ? "visible scale-100 opacity-100" : "invisible scale-95 opacity-0")}>
              <div className="glass-dark rounded-3xl p-2 text-cream">
                {analysis.map((entry) => (
                  <a key={entry.title} href="#analyse" onClick={close} className="block rounded-2xl px-3 py-2.5 hover:bg-cream/10">
                    <span className="block text-sm font-semibold">{entry.title}</span>
                    <span className="block text-xs text-cream/65">{entry.detail}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
          {links.map((link) => (
            <Link key={link.href} href={link.href} className={item}>
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <Link href="/dashboard?analyser" className={cn("pill max-sm:hidden", light ? "pill-ink" : "pill-gold")} style={{ minHeight: 40 }}>
            Essayer Chartly <ArrowUpRight />
          </Link>
          <Link href="/dashboard" aria-label="Ouvrir la démo" className={cn("grid size-10 place-items-center rounded-full border transition active:scale-95", light ? "border-ink/15 bg-white/70" : "border-cream/25 bg-cream/10")}>
            <Play className="size-4" />
          </Link>
          <button type="button" className="grid size-10 place-items-center rounded-full lg:hidden" aria-label="Menu" aria-expanded={sheet} onClick={() => setSheet((v) => !v)}>
            {sheet ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      {sheet && (
        <div className="glass-dark mx-auto mt-2 grid max-w-[1040px] gap-1 rounded-3xl p-3 text-cream lg:hidden">
          {[{ label: "Analyse IA", href: "#analyse" }, ...links].map((link) => (
            <Link key={link.href} href={link.href} onClick={close} className="rounded-2xl px-4 py-3 text-sm font-semibold uppercase hover:bg-cream/10">
              {link.label}
            </Link>
          ))}
          <Link href="/dashboard?analyser" className="pill pill-gold mt-1">
            Essayer Chartly <ArrowUpRight />
          </Link>
        </div>
      )}
    </header>
  );
}
