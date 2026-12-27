-- One row per person per app. Every small app shares this table; `app` keeps them apart.
create table if not exists public.app_state (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  app text not null check (app ~ '^[a-z0-9][a-z0-9-]{0,39}$'),
  data jsonb not null check (octet_length(data::text) <= 1000000),
  rev bigint not null default 1,
  updated_at timestamptz not null default now(),
  primary key (user_id, app)
);

alter table public.app_state enable row level security;
revoke all on public.app_state from anon, authenticated;
grant select, insert, update, delete on public.app_state to authenticated;

drop policy if exists "Read own state" on public.app_state;
drop policy if exists "Add own state" on public.app_state;
drop policy if exists "Change own state" on public.app_state;
drop policy if exists "Delete own state" on public.app_state;
create policy "Read own state" on public.app_state for select to authenticated using ((select auth.uid()) = user_id);
create policy "Add own state" on public.app_state for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "Change own state" on public.app_state for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Delete own state" on public.app_state for delete to authenticated using ((select auth.uid()) = user_id);

-- The database counts revisions, so two devices can't overwrite each other unnoticed.
create or replace function public.bump_app_state() returns trigger language plpgsql set search_path = '' as $$
begin
  new.rev := old.rev + 1;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists bump_app_state on public.app_state;
create trigger bump_app_state before update on public.app_state for each row execute function public.bump_app_state();
