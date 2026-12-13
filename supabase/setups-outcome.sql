-- Résultat d'un setup clôturé (gagné / perdu / breakeven).
-- À exécuter dans Supabase : SQL Editor > New query > Run.
-- Sans risque : si la table public.setups n'existe pas, il ne fait rien ; si les colonnes existent déjà, il les garde.

do $$
begin
  if to_regclass('public.setups') is null then
    raise notice 'La table public.setups n''existe pas : rien à modifier.';
    return;
  end if;

  -- outcome : 'win' | 'loss' | 'breakeven' (null tant que le setup n'est pas clôturé)
  -- realized_r : +R/R si gagné, -1 si perdu, 0 si breakeven
  -- closed_at : date de clôture (sert à classer les trades dans la courbe de performance)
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
end $$;
