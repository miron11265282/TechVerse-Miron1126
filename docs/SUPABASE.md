# Вход по почте и облачные сохранения через Supabase

Игра умеет работать с Supabase (рекомендуется) или Firebase. Если в `web/js/cloud-config.js` заполнены поля
`supabaseUrl` и `supabaseKey`, используется Supabase, а настройки Firebase игнорируются.

## 1. Создать проект (≈5 минут)

1. Зарегистрируйся на https://supabase.com → **New project**. Регион — ближайший к игрокам (например, Frankfurt).
2. Открой **SQL Editor** → **New query**, вставь SQL ниже и нажми **Run**.
3. **Authentication → Sign In / Providers → Email**: включено по умолчанию.
   * «Confirm email» включён — игрок после регистрации должен нажать ссылку в письме, потом войти.
     Можно выключить, тогда вход будет сразу после регистрации.
4. **Authentication → URL Configuration → Site URL**: адрес игры (например, `https://miron1126.github.io/system-generator/`),
   чтобы ссылки из писем вели туда.
5. **Project Settings → API**: скопируй **Project URL** и публичный ключ **anon / publishable**
   в `web/js/cloud-config.js`:

```js
supabaseUrl: 'https://abcd1234.supabase.co',
supabaseKey: 'eyJhbGciOi...',   // anon / publishable — его можно хранить в игре
```

**Никогда не вставляй ключ `service_role` / `secret` в игру** — он даёт полный доступ к базе в обход правил.

6. Пересобери игру (`tools/build_exe.sh`, `tools/build_apk.py`) — или просто обнови файлы веб-версии.

## 2. SQL: таблицы и правила доступа

```sql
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
```

## 3. Письма

Встроенная почта Supabase предназначена только для проверки: она отправляет **всего несколько писем в час**
на весь проект. Для настоящих игроков подключи свой SMTP: **Authentication → Emails → SMTP Settings**
(например, Resend, Brevo, Mailgun — у них есть бесплатные тарифы на сотни писем в день).

## 4. Вход через Google (необязательно)

**Authentication → Sign In / Providers → Google**: включи и впиши Client ID из Google Cloud
(тот же, что в `googleClientId` в `cloud-config.js`). В exe и apk вход через Google идёт через страницу
`login.html` (поле `loginPage`), там же работает и вход по почте.

## 5. Сколько игроков выдержит бесплатный тариф

| Ограничение Free | Чем занято в игре | Хватит примерно на |
|---|---|---|
| 50 000 активных пользователей в месяц | вход | 50 000 игроков в месяц |
| База 500 МБ | сохранение: новичок ~3–20 КБ, заядлый игрок со всеми тремя мирами ~100–300 КБ | ~25 000–50 000 обычных или ~2 000–5 000 очень активных аккаунтов |
| Трафик 5 ГБ в месяц | загрузка сохранения при входе и таблица лидеров | десятки тысяч входов |
| Встроенная почта: несколько писем в час | подтверждение почты и сброс пароля | только для проверки — нужен свой SMTP |
| Пауза после 7 дней без активности | — | на Pro ($25/мес) паузы нет, 100 000 MAU и 8 ГБ базы |

Одновременный онлайн тут почти не важен: игра шлёт сохранение не чаще раза в минуту и только когда что-то изменилось,
так что даже 1 000 игроков онлайн — это ~17 запросов в секунду, с этим бесплатный проект справляется.
