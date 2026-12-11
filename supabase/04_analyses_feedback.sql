-- 04 · Journal des analyses (quotas + stats) et retours utilisateurs (popup AFK)

create table if not exists public.analyses (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete set null,
  ip_hash text,                 -- visiteur sans compte (IP hachee, jamais en clair)
  instrument text,
  timeframe text,
  bias text,
  side text,
  probability int,
  entry numeric,
  stop numeric,
  target numeric,
  model text,
  created_at timestamptz not null default now()
);

create index if not exists analyses_user_idx on public.analyses (user_id, created_at desc);
create index if not exists analyses_ip_idx on public.analyses (ip_hash, created_at desc);

alter table public.analyses enable row level security;

drop policy if exists "analyses_select_own" on public.analyses;
create policy "analyses_select_own" on public.analyses
  for select using (auth.uid() = user_id);
-- Insertion : uniquement via l'API serveur (service role).

create table if not exists public.feedback (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete set null,
  session_id text,
  source text not null default 'afk_popup',
  opinion text,                 -- tres_bien | bien | moyen | decevant
  blockers text[] default '{}', -- prix | precision | fonctions | tester_plus | pas_trader | rien
  comment text,
  page text,
  created_at timestamptz not null default now()
);

alter table public.feedback enable row level security;
-- Aucune policy : l'API serveur ecrit avec le service role, tu lis depuis Supabase.
