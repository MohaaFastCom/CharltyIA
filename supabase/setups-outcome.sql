-- OPTIONNEL : table des setups avec leur résultat (gagné / perdu / breakeven).
-- Chartly enregistre aujourd'hui les setups dans le navigateur de l'utilisateur (localStorage) : l'application
-- fonctionne SANS ce script. Exécute-le seulement pour préparer une synchronisation par compte (appareils multiples).
-- Supabase : SQL Editor > New query > Run. Sans risque si relancé.

create table if not exists public.setups (
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id          text not null,
  name        text not null,
  description text not null default '',
  source      text not null default 'Import',
  side        text not null check (side in ('Long', 'Short')),
  status      text not null default 'À valider' check (status in ('À valider', 'En cours', 'Exécutés', 'Alertes')),
  time        text not null default '',
  entry       numeric not null,
  stop        numeric not null,
  target      numeric not null,
  outcome     text,                    -- 'win' | 'loss' | 'breakeven' (null tant que le setup n'est pas clôturé)
  realized_r  numeric(8, 2),           -- +R/R si gagné, -1 si perdu, 0 si breakeven
  closed_at   timestamptz,             -- date de clôture (classe les trades dans la courbe de performance)
  created_at  timestamptz not null default now(),
  primary key (user_id, id)
);

-- Si la table existait déjà sans ces colonnes :
alter table public.setups
  add column if not exists outcome text,
  add column if not exists realized_r numeric(8, 2),
  add column if not exists closed_at timestamptz;

alter table public.setups drop constraint if exists setups_outcome_check;
alter table public.setups add constraint setups_outcome_check check (
  (outcome is null and realized_r is null)
  or (outcome = 'win' and realized_r > 0)
  or (outcome = 'loss' and realized_r = -1)
  or (outcome = 'breakeven' and realized_r = 0)
);

-- Chaque utilisateur ne voit et ne modifie que ses propres setups.
alter table public.setups enable row level security;
drop policy if exists "setups_select_own" on public.setups;
drop policy if exists "setups_insert_own" on public.setups;
drop policy if exists "setups_update_own" on public.setups;
drop policy if exists "setups_delete_own" on public.setups;
create policy "setups_select_own" on public.setups for select using (user_id = auth.uid());
create policy "setups_insert_own" on public.setups for insert with check (user_id = auth.uid());
create policy "setups_update_own" on public.setups for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "setups_delete_own" on public.setups for delete using (user_id = auth.uid());
