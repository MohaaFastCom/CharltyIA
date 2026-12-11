# Chartly : mise en place

## 1. Fichiers
Copie le contenu du zip dans ton projet (mêmes chemins). Ces fichiers **remplacent** les tiens :
`app/layout.tsx`, `components/ui/chartly-dashboard.tsx`, `components/ui/vitra-glass-pricing.tsx`, `components/ui/logo-marquee.tsx`, `components/dashboard/analyzer.tsx`, `components/dashboard/client.tsx`, `components/landing/pricing.tsx` (je n'avais pas l'ancien, vérifie qu'il ne contenait rien d'autre).

```
npm i @supabase/supabase-js @supabase/ssr stripe
```

## 2. SQL (Supabase > SQL Editor, dans l'ordre)
`01_profiles.sql`, `02_onboarding.sql`, `03_billing.sql`, `04_analyses_feedback.sql`

Lire les réponses des questions : `select * from admin_onboarding;`
Lire les retours de la popup : `select * from feedback order by created_at desc;`

## 3. Supabase Auth
- Authentication > URL Configuration : Site URL = ton domaine Vercel. Redirect URLs : `https://TON-DOMAINE/auth/callback` et `http://localhost:3000/auth/callback`.
- Authentication > Providers > Google : active-le. Crée un client OAuth « Application Web » dans Google Cloud Console, colle Client ID et Secret dans Supabase. Dans Google, l'URI de redirection autorisée est `https://<ref-projet>.supabase.co/auth/v1/callback`.

## 4. Variables Vercel (Settings > Environment Variables)
Voir `.env.example`. `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `STRIPE_SECRET_KEY` et `STRIPE_WEBHOOK_SECRET` ne portent **jamais** le préfixe `NEXT_PUBLIC_`. Redéploie après les avoir ajoutées.

## 5. Stripe : brancher le paiement à Supabase
Le flux : le bouton « S'abonner » ouvre `/checkout`, qui exige un compte puis redirige vers ton lien Stripe avec l'identifiant Supabase de l'utilisateur (`client_reference_id`). Après paiement, Stripe appelle le webhook, qui écrit l'abonnement dans la table `subscriptions`. L'app lit cette table pour savoir quel plan débloquer.

1. Chaque Payment Link > After payment > redirection vers `https://TON-DOMAINE/dashboard?paid=1`.
2. Stripe > Developers > Webhooks > Add endpoint : `https://TON-DOMAINE/api/stripe/webhook`. Événements : `checkout.session.completed`, `customer.subscription.updated`, `customer.subscription.deleted`.
3. Copie le « Signing secret » (`whsec_...`) dans `STRIPE_WEBHOOK_SECRET`.
4. Stripe > Developers > API keys : crée une clé restreinte (lecture Subscriptions) et mets-la dans `STRIPE_SECRET_KEY`.
5. Redéploie, fais un paiement en mode test, vérifie qu'une ligne apparaît dans `subscriptions`. Les liens de test et de production sont différents.
6. Pour que les clients puissent résilier : Stripe > Settings > Billing > Customer portal (non branché dans l'app).

## 6. Quotas et offres
Tout est dans `lib/plans.ts` : liens Stripe, textes des offres, quotas (visiteur 3/jour, compte gratuit 5/jour, Starter 60/mois, Trader Pro 300/mois). Ce sont mes valeurs par défaut, ajuste-les.

## 7. Logos
TradingView et Binance sont en place. Dépose des PNG à fond transparent dans `public/logos/` : `metatrader.png`, `ctrader.png`, `ninjatrader.png`, `prorealtime.png`, `bybit.png`. Ils apparaissent seuls, le nom en texte sert de repli.

## 8. À savoir avant le lancement
- Les boutons « Analyser un graphique » de la landing doivent pointer vers `/dashboard?analyser` (ouvre l'analyseur sans compte). Les boutons de connexion vers `/auth`.
- Gemini en niveau gratuit : Google peut réutiliser les images envoyées. Active la facturation avant d'ouvrir au public.
- Microsoft Clarity enregistre les sessions : en Europe, une bannière de consentement est nécessaire.
