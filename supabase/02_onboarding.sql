-- 02 · Questions apres inscription (onboarding)

create table if not exists public.trader_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  experience text,            -- debutant | moins_1_an | 1_3_ans | plus_3_ans
  trading_style text,         -- scalping | day_trading | swing | long_terme | inconnu
  markets text[] default '{}',
  platforms text[] default '{}',
  account_type text,          -- demo | perso | prop_firm | aucun
  challenges text[] default '{}',
  referral text,              -- tiktok | youtube | instagram | x | ami | google | autre
  skipped boolean not null default false,
  completed_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.trader_profiles enable row level security;

drop policy if exists "trader_profiles_select_own" on public.trader_profiles;
create policy "trader_profiles_select_own" on public.trader_profiles
  for select using (auth.uid() = user_id);

drop policy if exists "trader_profiles_insert_own" on public.trader_profiles;
create policy "trader_profiles_insert_own" on public.trader_profiles
  for insert with check (auth.uid() = user_id);

drop policy if exists "trader_profiles_update_own" on public.trader_profiles;
create policy "trader_profiles_update_own" on public.trader_profiles
  for update using (auth.uid() = user_id);

-- Vue pratique pour toi (Table Editor > Views). Lecture reservee au service role / SQL Editor.
create or replace view public.admin_onboarding as
select p.email, t.*
from public.trader_profiles t
join public.profiles p on p.id = t.user_id;

revoke all on public.admin_onboarding from anon, authenticated;
