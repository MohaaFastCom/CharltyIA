-- 03 · Abonnements (ecrits uniquement par le webhook Stripe, via service role)

create table if not exists public.subscriptions (
  user_id uuid primary key references auth.users (id) on delete cascade,
  plan text not null check (plan in ('starter', 'pro')),
  billing_interval text not null check (billing_interval in ('month', 'year')),
  status text not null default 'active',   -- active | canceled | past_due ...
  stripe_customer_id text,
  stripe_subscription_id text unique,
  current_period_end timestamptz,
  updated_at timestamptz not null default now()
);

alter table public.subscriptions enable row level security;

-- Un utilisateur peut lire SON abonnement. Aucune policy d'ecriture : seul le service role ecrit.
drop policy if exists "subscriptions_select_own" on public.subscriptions;
create policy "subscriptions_select_own" on public.subscriptions
  for select using (auth.uid() = user_id);

create index if not exists subscriptions_customer_idx on public.subscriptions (stripe_customer_id);
