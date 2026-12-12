-- 05 · Corrige "Vos réponses n'ont pas pu être enregistrées" et les droits d'accès.
-- A coller dans SQL Editor et Run. Sans danger si les tables existent déjà.

create table if not exists public.trader_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  experience text,
  trading_style text,
  markets text[] default '{}',
  platforms text[] default '{}',
  account_type text,
  challenges text[] default '{}',
  referral text,
  skipped boolean not null default false,
  completed_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.trader_profiles enable row level security;

drop policy if exists "trader_profiles_select_own" on public.trader_profiles;
create policy "trader_profiles_select_own" on public.trader_profiles for select using (auth.uid() = user_id);
drop policy if exists "trader_profiles_insert_own" on public.trader_profiles;
create policy "trader_profiles_insert_own" on public.trader_profiles for insert with check (auth.uid() = user_id);
drop policy if exists "trader_profiles_update_own" on public.trader_profiles;
create policy "trader_profiles_update_own" on public.trader_profiles for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Droits explicites (les nouveaux projets Supabase ne les donnent plus toujours automatiquement)
grant usage on schema public to anon, authenticated, service_role;
grant select, insert, update on public.trader_profiles to authenticated;
grant select, update on public.profiles to authenticated;
grant select on public.subscriptions to authenticated;
grant select on public.analyses to authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to service_role;
