/**
 * Logos des plateformes pour le bandeau défilant.
 * Dépose un PNG à fond transparent dans public/logos/ avec le nom indiqué : il apparaît tout seul.
 * Tant que le fichier manque, le nom de la plateforme s'affiche en texte.
 * `withLabel` : le fichier est un pictogramme seul, le nom s'affiche à côté.
 */
export const LOGO_FILES: Record<string, { src: string; withLabel: boolean }> = {
  tradingview: { src: "/logos/tradingview.svg", withLabel: true },
  binance: { src: "/logos/binance.svg", withLabel: true },
  metatrader: { src: "/logos/metatrader.png", withLabel: false },
  ctrader: { src: "/logos/ctrader.png", withLabel: false },
  ninjatrader: { src: "/logos/ninjatrader.png", withLabel: false },
  prorealtime: { src: "/logos/prorealtime.png", withLabel: false },
  bybit: { src: "/logos/bybit.png", withLabel: false },
};
