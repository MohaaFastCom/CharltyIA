"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { TRUSTPILOT_LOGO } from "@/components/landing/trustpilot-logo";

type Platform = "instagram" | "linkedin" | "x" | "discord";

type Review = {
  name: string;
  role: string;
  platform: Platform;
  text: string;
};

const REVIEWS: Review[] = [
  {
    name: "Lucas Mercier",
    role: "Trader Forex & Indices (FTMO Funded)",
    platform: "discord",
    text: "Franchement au début j'étais sceptique sur les IA pour le trading, mais Chartly m'a bluffé dès la première capture EURUSD. Ça me sert de deuxième paire d'yeux avant d'entrer en position, surtout pour repérer les zones de liquidité que je rate quand je suis fatigué. J'ai pris le plan Pro direct.",
  },
  {
    name: "Mehdi Benali",
    role: "Trader Crypto & Scalper M15",
    platform: "x",
    text: "En scalping sur le BTC, t'as pas 15 minutes pour tracer tous tes niveaux. J'envoie mon screen TradingView avec Ctrl+V et en quelques secondes j'ai la structure, l'invalidation et le ratio R/R propre. Ça m'a évité pas mal de faux signaux cette semaine.",
  },
  {
    name: "Thomas Carpentier",
    role: "Swing Trader (Forex & Gold)",
    platform: "linkedin",
    text: "Ce que j'aime le plus sur Chartly, c'est la clarté de la lecture. Pas de blabla inutile, ça te donne direct le biais, la zone d'entrée et le stop loss logique. En 7 jours d'essai gratuit j'avais déjà rentabilisé mon abonnement Starter pour l'année.",
  },
  {
    name: "Sarah Khelifi",
    role: "Tradeuse Part-Time (Session New York)",
    platform: "instagram",
    text: "Je trade après mon boulot donc j'ai très peu de temps pour analyser mes graphiques le soir. Chartly me fait gagner un temps fou sur XAUUSD et Nasdaq. L'interface est ultra fluide et les niveaux d'invalidation sont super cohérents.",
  },
  {
    name: "Enzo Vasseur",
    role: "Trader Indépendant (3 ans d'expérience)",
    platform: "discord",
    text: "J'ai testé plein d'indicateurs payants qui servent à rien, et au final c'est un outil simple comme Chartly qui m'aide le plus à rester discipliné. Quand l'IA me montre que le R/R est mauvais, je force pas le trade. Rien que pour ça, ça vaut largement les 19,99 €.",
  },
  {
    name: "Karim Haddad",
    role: "Trader Prop Firm (5ers & FTMO)",
    platform: "x",
    text: "L'outil parfait pour confirmer son biais avant la session de Londres. La détection des sommets égaux et des FVG est super propre sur les captures MetaTrader. Simple, rapide et efficace, je recommande à 100 %.",
  },
  {
    name: "Hugo Lefebvre",
    role: "Débutant en analyse technique",
    platform: "instagram",
    text: "Quand tu débutes, tu sais jamais vraiment où placer ton SL ni si ton trade vaut le coup. Grâce aux analyses de Chartly j'ai enfin compris comment structurer mes plans sur EURUSD sans me faire sortir bêtement.",
  },
  {
    name: "Nathan Moreau",
    role: "Day Trader Indices (US30 / NAS100)",
    platform: "linkedin",
    text: "Ultra réactif et super bien pensé. Le fait de pouvoir coller une capture d'écran directement depuis TradingView sans configurer quoi que ce soit change la vie. C'est devenu mon réflexe chaque matin avant l'ouverture.",
  },
  {
    name: "Yasmine Touati",
    role: "Tradeuse Crypto & Forex",
    platform: "instagram",
    text: "J'ai utilisé les 5 analyses par jour pendant ma semaine d'essai et impossible de revenir en arrière après. La lecture institutionnelle est super claire et ça m'aide énormément à patienter jusqu'aux vraies zones d'entrée.",
  },
];

/** 3 colonnes de 3 cartes, comme la grille de référence. */
const COLUMNS = [
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
];

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("");

function PlatformIcon({ platform }: { platform: Platform }) {
  const common = { width: 26, height: 26, viewBox: "0 0 24 24", "aria-hidden": true as const };
  switch (platform) {
    case "instagram":
      return (
        <svg {...common}>
          <defs>
            <linearGradient id="rv-ig" x1="0" y1="1" x2="1" y2="0">
              <stop offset="0" stopColor="#feda75" />
              <stop offset=".3" stopColor="#fa7e1e" />
              <stop offset=".55" stopColor="#d62976" />
              <stop offset=".8" stopColor="#962fbf" />
              <stop offset="1" stopColor="#4f5bd5" />
            </linearGradient>
          </defs>
          <rect width="24" height="24" rx="6.5" fill="url(#rv-ig)" />
          <rect x="5" y="5" width="14" height="14" rx="4.2" fill="none" stroke="#fff" strokeWidth="1.7" />
          <circle cx="12" cy="12" r="3.3" fill="none" stroke="#fff" strokeWidth="1.7" />
          <circle cx="16.3" cy="7.7" r="1" fill="#fff" />
        </svg>
      );
    case "linkedin":
      return (
        <svg {...common}>
          <rect width="24" height="24" rx="5" fill="#0a66c2" />
          <circle cx="7" cy="7.3" r="1.5" fill="#fff" />
          <rect x="5.8" y="9.7" width="2.4" height="7.5" fill="#fff" />
          <path d="M10.1 9.7h2.3v1.1c.4-.7 1.3-1.3 2.6-1.3 2.4 0 3.1 1.5 3.1 3.7v3.9h-2.4v-3.5c0-1-.1-2-1.3-2s-1.6.9-1.6 2v3.5h-2.7z" fill="#fff" />
        </svg>
      );
    case "x":
      return (
        <svg {...common}>
          <rect width="24" height="24" rx="6" fill="#0d0c0b" />
          <path
            transform="translate(5.2 5.2) scale(0.6)"
            fill="#fff"
            d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"
          />
        </svg>
      );
    case "discord":
      return (
        <svg {...common}>
          <rect width="24" height="24" rx="6" fill="#5865f2" />
          <path
            transform="translate(4.2 4.2) scale(0.65)"
            fill="#fff"
            d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.028C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .079.009c.12.099.246.198.373.292a.077.077 0 0 1-.006.127 12.3 12.3 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.06.06 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.095 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"
          />
        </svg>
      );
  }
}

function TrustStars() {
  return (
    <span role="img" aria-label="5 étoiles sur 5" className="flex gap-[3px]">
      {[0, 1, 2, 3, 4].map((i) => (
        <span key={i} aria-hidden="true" className="flex h-[22px] w-[22px] items-center justify-center bg-[#00b67a]">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#fff">
            <path d="m12 17.3-6.2 3.6 1.6-7L2 9.2l7.2-.6L12 2l2.8 6.6 7.2.6-5.4 4.7 1.6 7z" />
          </svg>
        </span>
      ))}
    </span>
  );
}

function ReviewCard({ review, index }: { review: Review; index: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      animate={reduce ? undefined : { y: [0, -7, 0] }}
      transition={{ duration: 5.2 + (index % 4) * 0.7, delay: index * 0.4, repeat: Infinity, ease: "easeInOut" }}
    >
      <figure className="m-0 rounded-[22px] border border-gold/25 bg-[#fffdf8] p-7 shadow-[0_18px_40px_-26px_rgb(80_52_10/0.4)]">
        <div className="flex items-start justify-between">
          <span aria-hidden="true" className="font-serif text-[46px] leading-[0.8] font-black text-gold">
            ”
          </span>
          <PlatformIcon platform={review.platform} />
        </div>
        <blockquote className="m-0 mt-3 text-[15.5px] leading-[1.45] text-ink">
          <p>{review.text}</p>
        </blockquote>
        <figcaption className="mt-5 flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-[43px] w-[43px] shrink-0 items-center justify-center rounded-full bg-[linear-gradient(160deg,#f6e8cf,#c8a46e)] text-[14px] font-bold text-ink"
          >
            {initials(review.name)}
          </span>
          <span className="flex flex-col leading-tight">
            <span className="text-[14.5px] font-semibold text-ink">{review.name}</span>
            <span className="mt-0.5 text-[13.5px] text-ink/55">{review.role}</span>
          </span>
        </figcaption>
      </figure>
    </motion.div>
  );
}

const FADE = "linear-gradient(to bottom, #000 76%, rgb(0 0 0 / 0.22) 100%)";
/** Fondu depuis le noir de la section précédente vers le crème. */
const EDGE_TOP = "linear-gradient(180deg,#080706 0%,#1a130b 10%,#6a4c2b 28%,#bf9a64 52%,#e4cb9f 78%,#f5ebd6 100%)";
/** Fondu du crème vers le noir de la FAQ. */
const EDGE_BOTTOM = "linear-gradient(180deg,#f6ecd5 0%,#e4cb9f 22%,#bf9a64 48%,#6a4c2b 72%,#1a130b 90%,#080706 100%)";

export function Reviews() {
  return (
    <section
      id="avis"
      data-tone="light"
      className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#f5ebd6,#efdfb9_50%,#f6ecd5)] px-4 pt-[210px] pb-[140px]"
    >
      <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-[260px]" style={{ background: EDGE_TOP }} />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-[210px]" style={{ background: EDGE_BOTTOM }} />
      <h2 className="sr-only">Avis clients</h2>

      {/* Perspective : côté gauche loin, côté droit proche, haut un peu plus loin que le bas. */}
      <div className="mx-auto max-w-[1200px] md:[perspective:1800px]">
        <div
          className="grid grid-cols-1 gap-[15px] md:grid-cols-3 md:items-start md:[transform-origin:50%_35%] md:[transform:rotateX(5deg)_rotateY(-14deg)]"
          style={{ maskImage: FADE, WebkitMaskImage: FADE }}
        >
          {COLUMNS.map((col, i) => (
            <div key={i} className="flex flex-col gap-[15px]">
              {col.map((idx) => (
                <ReviewCard key={REVIEWS[idx].name} review={REVIEWS[idx]} index={idx} />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="mt-14 flex flex-col items-center gap-8">
        <Link href="/dashboard?analyser" className="pill pill-ink">
          Analyser un graphique <ArrowUpRight />
        </Link>

        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={TRUSTPILOT_LOGO} alt="Trustpilot" width={108} height={30} className="h-[30px] w-auto" />
          <TrustStars />
        </div>
      </div>
    </section>
  );
}
