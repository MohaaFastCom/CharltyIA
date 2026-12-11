# Chartly V3

Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · structure shadcn.

```bash
npm install
npm run typecheck
npm run dev
```

- `/` : landing (navbar, hero + badge, bandeau de plateformes `components/landing/platforms.tsx`, 4 lectures en ChapterPlayer auto 5 s, MarketCard, tarifs Vitra, FAQ LiquidAccordion, footer ChromeArcs + wordmark)
- `/dashboard` : plein écran, vues Dashboard / Performance / Setups, thème clair/sombre, volet d'analyse (`/dashboard?analyser`)
- Splash post-connexion : `/dashboard?welcome` (cible de redirection après connexion). État `isLoadingPostAuth` dans `components/dashboard/client.tsx`, à brancher sur Supabase Auth. Le bouton rond en bas à droite rejoue l'animation ; `NEXT_PUBLIC_SPLASH_TEST=off` le masque.
- Bandeau de plateformes : noms en texte. Pour des logos officiels, passez `src` dans la liste de `platforms.tsx`.

`components/ui` est le dossier par défaut des composants shadcn (`components.json`, alias `@/components/ui`) : `shadcn add` y écrit, et les imports `@/components/ui/...` en dépendent.

Les données sont des exemples. L'analyse d'un graphique importé est simulée côté client : aucun modèle n'est branché.

Police unique : `lib/fonts.ts` (Inter) et `--font-sans` dans `app/globals.css`.

À valider avant mise en ligne : les chiffres du badge (`AwardBadge` : 10 000+ traders, 4,9/5) et les réponses FAQ sur la confidentialité et les abonnements.
