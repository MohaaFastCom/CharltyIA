import { LiquidAccordion } from "@/components/ui/liquid-glass-accordion";
import { FREE_RULE, FREE_RULE_AFTER, PLANS } from "@/lib/plans";

const eur = (n: number) => `${n.toFixed(2).replace(".", ",")} €`;

const items = [
  {
    question: "Quels formats de capture d'écran sont acceptés ?",
    answer: "PNG, JPG et WebP, depuis TradingView, MetaTrader ou toute autre plateforme. Cadrez le graphique entier avec l'échelle de prix visible : c'est ce qui donne les lectures les plus fiables. Glissez le fichier dans le dashboard ou sélectionnez-le.",
  },
  {
    question: "Quels marchés et quelles unités de temps sont lus ?",
    answer: "Forex, indices, matières premières, crypto et actions : tout graphique en chandeliers japonais, de M1 au mensuel. Chartly lit ce qui est affiché, vous n'avez rien à déclarer.",
  },
  {
    question: "Comment la liquidité et les order blocks sont-ils détectés ?",
    answer: "L'IA repère les creux et sommets où les stops s'accumulent, signale ceux déjà balayés, puis isole la zone d'où l'impulsion est partie : l'order block. Chaque zone est tracée sur votre graphique avec la cassure de structure qui la justifie. Ce sont des lectures, la décision reste la vôtre.",
  },
  {
    question: "D'où vient le ratio risk/reward ?",
    answer: "À partir des niveaux détectés, Chartly propose une entrée, un stop loss et un take profit, puis calcule le risk/reward qui en découle. Ces niveaux sont des propositions à vérifier sur votre propre plan de trade.",
  },
  {
    question: "Quels sont les abonnements ?",
    answer: `${FREE_RULE} ${FREE_RULE_AFTER} Starter coûte ${eur(PLANS.starter.monthly)} par mois (60 analyses) et Trader Pro ${eur(PLANS.pro.monthly)} par mois (300 analyses). Les deux offres existent aussi en facturation annuelle.`,
  },
  {
    question: "Que deviennent mes captures d'écran ?",
    answer: "Elles servent à produire l'analyse et à alimenter votre journal IA, que vous seul consultez. Elles ne sont pas publiées. Les détails figurent dans la politique de confidentialité et RGPD.",
  },
];

export function Faq() {
  return (
    <section id="faq" data-tone="dark" className="relative isolate overflow-hidden bg-ink px-4 py-24 sm:py-32">
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(56%_46%_at_70%_44%,rgb(200_164_110/0.16),transparent_72%),radial-gradient(40%_38%_at_18%_80%,rgb(229_201_155/0.07),transparent_70%)]" />
      <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.72fr_1.28fr] lg:items-start">
        <div className="lg:sticky lg:top-32">
          <h2 className="headline">Les réponses avant votre première capture.</h2>
          <p className="mt-4 max-w-sm text-cream/70">Une autre question ? Écrivez-nous, l&apos;équipe répond directement.</p>
          <a href="mailto:contact@chartly.ai" className="pill pill-glass mt-7">
            contact@chartly.ai
          </a>
        </div>
        <LiquidAccordion items={items} tone="dark" defaultOpen={0} headingLevel={3} style={{ maxWidth: 720 }} />
      </div>
    </section>
  );
}
