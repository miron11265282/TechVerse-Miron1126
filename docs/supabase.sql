-- УСТАРЕЛО: TechVerse теперь в общем проекте Supabase, таблицы tv_* — см. MironHub/supabase/migrations/055_techverse.sql.
-- System Generator: таблицы для Supabase. Вставь ВЕСЬ этот файл в SQL Editor и нажми Run.
-- сохранения: каждый видит и меняет только своё
create table if not exists public.saves (
  uid uuid primary key references auth.users(id) on delete cascade,
  data text not null,
  ts bigint,
  ver text,
  sum jsonb,
  updated_at timestamptz not null default now()
);
alter table public.saves enable row level security;
create policy "own save: select" on public.saves for select to authenticated using (auth.uid() = uid);
create policy "own save: insert" on public.saves for insert to authenticated with check (auth.uid() = uid and length(data) < 3000000);
create policy "own save: update" on public.saves for update to authenticated using (auth.uid() = uid) with check (auth.uid() = uid and length(data) < 3000000);
create policy "own save: delete" on public.saves for delete to authenticated using (auth.uid() = uid);

-- таблица лидеров: читать могут все, писать — только свою строку
create table if not exists public.leaders (
  uid uuid primary key references auth.users(id) on delete cascade,
  nick text check (length(nick) <= 16),
  lvl int, earned bigint, col int, reb int, hard int, t bigint
);
alter table public.leaders enable row level security;
create policy "leaders: read" on public.leaders for select to anon, authenticated using (true);
create policy "leaders: insert own" on public.leaders for insert to authenticated with check (auth.uid() = uid);
create policy "leaders: update own" on public.leaders for update to authenticated using (auth.uid() = uid) with check (auth.uid() = uid);
create policy "leaders: delete own" on public.leaders for delete to authenticated using (auth.uid() = uid);
create index if not exists leaders_earned on public.leaders (earned desc);
create index if not exists leaders_lvl on public.leaders (lvl desc);
create index if not exists leaders_col on public.leaders (col desc);

-- передача входа из браузера в exe/apk (код из 12 символов, живёт минуту)
create table if not exists public.pair (
  code text primary key check (code ~ '^[A-Z0-9]{12}$'),
  rt text not null,
  t bigint,
  uid uuid not null default auth.uid()
);
alter table public.pair enable row level security;
create policy "pair: write own" on public.pair for insert to authenticated with check (auth.uid() = uid);
create policy "pair: update own" on public.pair for update to authenticated using (auth.uid() = uid);
create policy "pair: read by code" on public.pair for select to anon, authenticated using (true);
create policy "pair: delete own" on public.pair for delete to authenticated using (auth.uid() = uid);
