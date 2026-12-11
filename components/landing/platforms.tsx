import { LogoMarquee, type Logo } from "@/components/ui/logo-marquee";

const platforms: Logo[] = ["TradingView", "MetaTrader", "cTrader", "NinjaTrader", "ProRealTime", "Bybit", "Binance"].map((name) => ({ name }));

export function Platforms() {
  return (
    <div data-tone="light" className="bg-champagne text-ink-soft">
      <section aria-labelledby="platforms-title" className="mx-auto max-w-6xl px-5 pt-2 sm:pt-4">
        <p id="platforms-title" className="text-center text-sm font-medium text-ink-soft/60">Lit les captures de vos plateformes, sans connexion à votre compte</p>
        <LogoMarquee logos={platforms} className="mt-3 text-ink-soft/55" />
      </section>
    </div>
  );
}
