/**
 * Logos du bandeau défilant (fichiers dans public/logos/, fond transparent).
 * `withLabel` : pictogramme seul, le nom s'affiche à côté. `h` : hauteur en px.
 * Une plateforme sans fichier ici s'affiche en texte.
 */
export const LOGO_FILES: Record<string, { src: string; withLabel: boolean; h: number }> = {
  tradingview: { src: "/logos/tradingview.svg", withLabel: true, h: 26 },
  metatrader: { src: "/logos/metatrader.png", withLabel: false, h: 54 },
  ctrader: { src: "/logos/ctrader.png", withLabel: true, h: 28 },
  ninjatrader: { src: "/logos/ninjatrader.png", withLabel: false, h: 46 },
  bybit: { src: "/logos/bybit.png", withLabel: false, h: 22 },
  binance: { src: "/logos/binance.svg", withLabel: true, h: 26 },
};

/** Plateformes affichées dans le hero. */
export const HERO_LOGOS = [{ name: "TradingView" }, { name: "MetaTrader" }, { name: "cTrader" }, { name: "NinjaTrader" }, { name: "Bybit" }, { name: "Binance" }];
