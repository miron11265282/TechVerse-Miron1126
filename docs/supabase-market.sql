-- УСТАРЕЛО: TechVerse теперь в общем проекте Supabase, таблицы tv_* — см. MironHub/supabase/migrations/055_techverse.sql.
-- System Generator: рынок игроков, подарки и чат. Вставь ВЕСЬ файл в SQL Editor и нажми Run (можно запускать повторно).

create table if not exists public.market (
  id bigint generated always as identity primary key,
  seller uuid not null default auth.uid() references auth.users(id) on delete cascade,
  seller_nick text check (length(seller_nick) <= 16),
  world int not null check (world in (1, 2, 3)),
  kind text not null check (kind in ('os', 'phone', 'part', 'pc')),
  iid text not null,
  name text not null check (length(name) <= 80),
  rar text,
  item jsonb not null,
  price bigint not null check (price > 0 and price <= 1000000000000),
  status text not null default 'open' check (status in ('open', 'sold', 'cancelled')),
  buyer uuid,
  buyer_nick text,
  claimed boolean not null default false,
  created_at timestamptz not null default now(),
  sold_at timestamptz
);
create index if not exists market_open on public.market (status, world, created_at desc);
create index if not exists market_iid on public.market (iid, status, sold_at desc);
create index if not exists market_seller on public.market (seller, status);
alter table public.market enable row level security;
drop policy if exists "market: read" on public.market;
drop policy if exists "market: create own" on public.market;
create policy "market: read" on public.market for select to anon, authenticated using (true);
create policy "market: create own" on public.market for insert to authenticated
  with check (seller = auth.uid() and status = 'open' and buyer is null and claimed = false and length(item::text) < 20000);

-- покупка: атомарно, один лот не купят двое
create or replace function public.buy_listing(lid bigint, nick text)
returns setof public.market language sql security definer set search_path = public as $$
  update public.market set status = 'sold', buyer = auth.uid(), buyer_nick = left(nick, 16), sold_at = now()
  where id = lid and status = 'open' and seller <> auth.uid() and auth.uid() is not null
  returning *;
$$;
-- снять свой лот
create or replace function public.cancel_listing(lid bigint)
returns setof public.market language sql security definer set search_path = public as $$
  update public.market set status = 'cancelled'
  where id = lid and status = 'open' and seller = auth.uid()
  returning *;
$$;
-- забрать выручку с проданных лотов
create or replace function public.claim_sales()
returns setof public.market language sql security definer set search_path = public as $$
  update public.market set claimed = true
  where seller = auth.uid() and status = 'sold' and claimed = false
  returning *;
$$;

-- подарки по нику
create table if not exists public.gifts (
  id bigint generated always as identity primary key,
  sender uuid not null references auth.users(id) on delete cascade,
  sender_nick text,
  recipient uuid not null references auth.users(id) on delete cascade,
  world int not null check (world in (1, 2, 3)),
  kind text not null,
  name text not null,
  rar text,
  item jsonb,
  money bigint not null default 0 check (money >= 0 and money <= 1000000000000),
  note text check (length(note) <= 120),
  claimed boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.gifts enable row level security;
drop policy if exists "gifts: read own" on public.gifts;
create policy "gifts: read own" on public.gifts for select to authenticated using (recipient = auth.uid() or sender = auth.uid());

create or replace function public.send_gift(to_nick text, w int, k text, nm text, r text, it jsonb, m bigint, nt text, my_nick text)
returns text language plpgsql security definer set search_path = public as $$
declare rid uuid;
begin
  if auth.uid() is null then raise exception 'not_logged_in'; end if;
  select uid into rid from public.leaders where lower(nick) = lower(trim(to_nick)) order by t desc nulls last limit 1;
  if rid is null then raise exception 'nick_not_found'; end if;
  if rid = auth.uid() then raise exception 'self_gift'; end if;
  if length(coalesce(it::text, '')) > 20000 then raise exception 'too_big'; end if;
  insert into public.gifts (sender, sender_nick, recipient, world, kind, name, rar, item, money, note)
  values (auth.uid(), left(my_nick, 16), rid, w, k, left(nm, 80), r, it, greatest(coalesce(m, 0), 0), left(nt, 120));
  return 'ok';
end; $$;
create or replace function public.claim_gifts()
returns setof public.gifts language sql security definer set search_path = public as $$
  update public.gifts set claimed = true where recipient = auth.uid() and claimed = false returning *;
$$;

-- чат площадки
create table if not exists public.chat (
  id bigint generated always as identity primary key,
  uid uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nick text check (length(nick) <= 16),
  text text not null check (length(text) between 1 and 200),
  created_at timestamptz not null default now()
);
create index if not exists chat_time on public.chat (created_at desc);
alter table public.chat enable row level security;
drop policy if exists "chat: read" on public.chat;
drop policy if exists "chat: write own" on public.chat;
create policy "chat: read" on public.chat for select to anon, authenticated using (true);
create policy "chat: write own" on public.chat for insert to authenticated with check (uid = auth.uid());

grant execute on function public.buy_listing(bigint, text), public.cancel_listing(bigint), public.claim_sales(), public.send_gift(text, int, text, text, text, jsonb, bigint, text, text), public.claim_gifts() to authenticated;
