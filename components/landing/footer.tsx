"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowUpRight, Mail } from "lucide-react";
import { Logo } from "@/components/shared/brand";
import { Wordmark } from "@/components/shared/wordmark";
import { ChromeArcs } from "@/components/ui/chrome-arcs";
import { cn } from "@/lib/utils";

const sessions = [
  { city: "New York", zone: "America/New_York", open: 8, close: 17 },
  { city: "Londres", zone: "Europe/London", open: 8, close: 17 },
  { city: "Tokyo", zone: "Asia/Tokyo", open: 9, close: 18 },
];

function read(now: Date, session: (typeof sessions)[number]) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: session.zone, weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(now);
  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? "";
  const hour = Number(get("hour"));
  const weekend = ["Sat", "Sun"].includes(get("weekday"));
  return { time: `${get("hour")}:${get("minute")}`, open: !weekend && hour >= session.open && hour < session.close };
}

function Clocks() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    setNow(new Date());
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <ul className="grid grid-cols-3 gap-4 sm:gap-10 lg:text-right">
      {sessions.map((session) => {
        const state = now ? read(now, session) : null;
        return (
          <li key={session.city}>
            <p className="text-3xl font-light tracking-[-0.03em] text-cream/90">{state?.time ?? "--:--"}</p>
            <p className="text-xl font-semibold tracking-[-0.03em]">{session.city}</p>
            <p className={cn("mt-2 flex items-center gap-1.5 text-xs font-semibold lg:justify-end", state?.open ? "text-[#4ade80]" : "text-cream/50")}>
              <span className="size-1.5 rounded-full bg-current" />
              {state ? (state.open ? "Ouvert" : "Fermé") : "…"}
            </p>
            <p className="mt-1 text-xs text-cream/50">
              {String(session.open).padStart(2, "0")}:00 – {session.close}:00
            </p>
          </li>
        );
      })}
    </ul>
  );
}

export function Footer() {
  return (
    <footer data-tone="dark" className="relative isolate overflow-hidden bg-ink text-cream">
      <ChromeArcs
        aria-hidden="true"
        tint={["#E5C99B", "#C8A46E", "#F3E2C6"]}
        intensity={0.9}
        style={{ position: "absolute", inset: 0, zIndex: -30 }}
      />
      <div aria-hidden="true" className="absolute inset-0 -z-20 bg-[radial-gradient(70%_46%_at_50%_26%,rgb(8_7_6/0.78),transparent_72%),linear-gradient(180deg,#080706_0%,rgb(8_7_6/0.86)_9%,rgb(8_7_6/0.4)_26%,rgb(8_7_6/0.55)_70%,#080706_100%)]" />

      <div className="pointer-events-none relative mx-auto flex max-w-6xl flex-col items-center px-5 pb-20 pt-32 text-center sm:pt-44">
        <h2 className="headline max-w-2xl text-champagne">Votre prochain graphique mérite une seconde lecture.</h2>
        <Link href="/dashboard?analyser" className="pill pill-gold pointer-events-auto mt-9">
          Essayer Chartly <ArrowUpRight />
        </Link>
      </div>

      <div className="pointer-events-none relative mx-auto max-w-6xl px-3 sm:px-5">
        <div className="glass-dark pointer-events-auto grid gap-12 rounded-[32px] p-7 sm:p-10 lg:grid-cols-[1fr_auto]">
          <div className="max-w-md">
            <Logo className="h-7" />
            <p className="mt-4 text-cream/70">La lecture de graphiques assistée par IA.</p>
            <hr className="my-6 border-cream/20" />
            <a href="mailto:contact@chartly.ai" className="inline-flex items-center gap-2 font-semibold hover:text-sand">
              <Mail className="size-4" /> contact@chartly.ai
            </a>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-cream/60">
              {["Mentions légales", "Conditions générales", "Confidentialité et RGPD"].map((label) => (
                <li key={label}>
                  <a href="#" className="hover:text-cream">
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <Clocks />
            <p className="mt-3 text-xs text-cream/50 lg:text-right">Horaires locaux des sessions forex, hors jours fériés.</p>
          </div>
          <p className="border-t border-cream/15 pt-5 text-xs leading-relaxed text-cream/55 lg:col-span-2">
            © 2026 Chartly. Le trading comporte un risque de perte en capital. Les analyses fournies ne constituent pas un conseil en investissement.
          </p>
        </div>
      </div>

      <div aria-hidden="true" className="pointer-events-none relative mt-12 select-none [mask-image:linear-gradient(to_top,#000_58%,transparent)] sm:mt-16">
        <Wordmark letters="#F3E8D2" candles="#C8A46E" className="mx-auto block w-full max-w-[1560px] px-[2.5%] opacity-90" />
      </div>
    </footer>
  );
}
