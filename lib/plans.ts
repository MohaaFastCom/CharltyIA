/** Règle gratuite : source unique pour tous les textes du site. */
export const TRIAL_DAYS = 7;
export const FREE_RULE = "5 analyses gratuites par jour pendant 1 semaine (7 jours) à la création d’un compte.";
export const FREE_RULE_AFTER = "Une fois la semaine d’essai écoulée, ou la limite du jour atteinte, il faut passer sur un abonnement payant pour continuer.";

export type PlanId = "starter" | "pro";
export type Interval = "month" | "year";
export type Tier = "guest" | "free" | PlanId;

/** Liens de paiement Stripe (publics). Teste chaque lien une fois : un O et un 0 se ressemblent. */
export const STRIPE_LINKS: Record<PlanId, Record<Interval, string>> = {
  starter: {
    month: "https://buy.stripe.com/14AeVcgBs2OWcDDcdb63K00",
    year: "https://buy.stripe.com/eVq00i70Saho4772CB63K01",
  },
  pro: {
    month: "https://buy.stripe.com/00w3cuetk618eLL7WV63K02",
    year: "https://buy.stripe.com/8x28wO9901KSfPP1yx63K03",
  },
};

export type PlanInfo = {
  id: PlanId;
  name: string;
  /** Prix mensuel en euros. */
  monthly: number;
  /** Prix annuel total en euros. */
  yearlyTotal: number;
  features: string[];
  popular?: boolean;
};

export const PLANS: Record<PlanId, PlanInfo> = {
  starter: {
    id: "starter",
    name: "Starter",
    monthly: 9.99,
    yearlyTotal: 99,
    features: [
      "60 analyses de graphiques par mois",
      "Biais, structure de marché et liquidité",
      "Entry, stop loss, take profit et ratio R/R",
      "Captures TradingView, MetaTrader, cTrader et autres",
    ],
  },
  pro: {
    id: "pro",
    name: "Trader Pro",
    monthly: 19.99,
    yearlyTotal: 199,
    popular: true,
    features: [
      "300 analyses de graphiques par mois",
      "Tout ce qui est inclus dans Starter",
      "Support prioritaire par e-mail",
      "Nouvelles fonctions en avant-première",
    ],
  },
};

/** Quotas par palier. `day` = 24 h glissantes, `month` = 30 jours glissants. Ajuste ici. */
export const QUOTAS: Record<Tier, { limit: number; window: "day" | "month" }> = {
  guest: { limit: 3, window: "day" },
  free: { limit: 5, window: "day" }, // pendant TRIAL_DAYS jours après la création du compte
  starter: { limit: 60, window: "month" },
  pro: { limit: 300, window: "month" },
};

/** Prix Stripe (centimes, hors taxes) vers plan, utilisé par le webhook. */
export const PRICE_TO_PLAN: Record<string, { plan: PlanId; interval: Interval }> = {
  "999:month": { plan: "starter", interval: "month" },
  "9900:year": { plan: "starter", interval: "year" },
  "1999:month": { plan: "pro", interval: "month" },
  "19900:year": { plan: "pro", interval: "year" },
};

export function isPlanId(value: unknown): value is PlanId {
  return value === "starter" || value === "pro";
}
export function isInterval(value: unknown): value is Interval {
  return value === "month" || value === "year";
}

/** Lien Stripe avec l'identifiant utilisateur, pour que le webhook sache qui a payé. */
export function checkoutUrl(plan: PlanId, interval: Interval, user: { id: string; email?: string | null }) {
  const url = new URL(STRIPE_LINKS[plan][interval]);
  url.searchParams.set("client_reference_id", user.id);
  if (user.email) url.searchParams.set("prefilled_email", user.email);
  return url.toString();
}
