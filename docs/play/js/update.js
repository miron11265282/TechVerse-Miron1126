/* miron1126 TechVerse — обновления: «Что нового» после обновления и проверка новой версии на GitHub.
 * Ссылка на репозиторий берётся из SG.REPO_URL (data.js) или SG.UPDATE_URL (свой version.json). */
'use strict';
(function (SG) {
const { $, $$, esc } = SG;
const UI = SG.ui, S = () => SG.S;
UI.startExtra = UI.startExtra || [];
UI.sxAct = UI.sxAct || {};
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-sx]'); if (!b) return; const f = UI.sxAct[b.dataset.sx]; if (f) { SG.snd.play('tap'); f(b, e); } });

/* ---------- что нового ---------- */
SG.CHANGES = {
  '5.3.2': ['Мир устройств: спрос больше не снижает цену — только повышает (×1,00…×1,25)', 'Обычные телефоны дороже: $240 (было $150), необычные $480 (было $370); кейсы стали дешевле'],
  '5.3.1': ['Кейсы дешевле: цена считается по обычному выпадению, а легендарки и секретки — бонус сверху (например, «Эпоха проводов» $3 040 → $1 850)'],
  '5.3.0': ['Новое название — miron1126 TechVerse', 'Легендарные выпадают в 3 раза чаще, секретные — в 4, эпические — в 1,5; гарантия: эпическая каждые 30 кейсов, легендарная каждые 150 (во всех мирах)', 'Цены кейсов пересчитаны под новые шансы: средний игрок окупает кейс на ~110%, меткий — на ~150%', 'У каждого ника свой прогресс: новый ник — игра с нуля, старый прогресс сохраняется в «Настройки → Игроки на этом устройстве»'],
  '5.2.0': ['Цены продажи выше во всех мирах: системы ×1,45, телефоны ×1,5, детали и ПК ×1,5–1,8', 'Больше денег за уровни, ежедневный бонус и задания, офис и док-станция приносят больше', 'Многоразовые промокоды SG500K и LEVEL100 — работают в том мире, где введены'],
  '5.1.0': ['Торговая площадка: продавай и покупай системы, телефоны, детали и собранные ПК у других игроков (комиссия 5%)', 'Подарки другу по нику — предметы и деньги', 'Лента сделок, средние цены игроков, общий чат', 'Вход по почте через Supabase, облачные сохранения', 'Исправлено сообщение установщика «нет WebView2», когда он на самом деле есть'],
  '5.0.0': ['Перерождение 2 — «Мир устройств» за $200 000: 331 телефон с 1876 по 2026 год (стационарные, мобильные, кнопочные, со стилусом, сенсорные, складные и секретные), свой стиль Fluent Design, свои кейсы, улучшения и 5 тестов',
    'Перерождение 3 — «Мир сборки ПК»: компьютеры 1981–2026, процессоры, платы, видеокарты, память, диски, блоки питания, корпуса и охлаждение; сборка перетаскиванием, вращающийся 3D-корпус, POST/BIOS и загрузка системы своей эпохи с дискеты, CD или флешки; стиль Frutiger Aero',
    'Периферия в Мире сборки ПК: модемы, мыши, клавиатуры, мониторы, звуковые карты, микрофоны, принтеры, геймпады, камеры — увеличивают доход офиса',
    'Исправлены гигантские плитки на окнах средней ширины (баг с ПК друга)',
    '7 стилей интерфейса, 10 новых игр в аркаде, случайные события, маскот Байтик, свои звуки включения и выключения',
    'Нормальный установщик для Windows: ярлыки, удаление через «Приложения», тихая установка'],
  '4.0.0': ['Легендарные и секретные системы стали по-настоящему редкими (0,4% и 0,04% в базовом кейсе), всё дороже, есть гарантия эпической каждые 50 кейсов и легендарной каждые 400',
    'Новые кейсы: «Мини» и «Прошивки»; 56 новых кастомных прошивок — всего 515 систем',
    'Аккаунт: вход по почте и через Google, облачные сохранения и таблица лидеров',
    'Выбор ника, аватара и сложности (есть «Хардкор»)',
    'Проверка обновлений прямо у «Пуска»',
    'Звуки систем переписаны: электропиано, колокола, струнные, стерео',
    'Магазин дня, заказы скупщика, пропуск сезона, промокоды, центр уведомлений, поиск и десятки мелочей']
};
const cmp = (a, b) => { const x = String(a).replace(/^v/, '').split('.').map(n => parseInt(n) || 0), y = String(b).replace(/^v/, '').split('.').map(n => parseInt(n) || 0); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0) ? 1 : -1; } return 0; };
SG.verCmp = cmp;
function whatsNew() {
  const s = S(); if (!s.nickOk) return; const last = s.lastVer || (s.st.opened > 0 ? '3.0.0' : null); s.lastVer = SG.VERSION; SG.save();
  if (!last || cmp(last, SG.VERSION) >= 0) return;
  const list = Object.keys(SG.CHANGES).filter(v => cmp(v, last) > 0).sort((a, b) => cmp(b, a));
  if (!list.length) return;
  UI.dialog({ title: `Обновлено до ${SG.VERSION}`, html: `<div class="wn">${list.map(v => `<h4>Версия ${v}</h4><ul>${SG.CHANGES[v].map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('')}</div>`, buttons: [{ t: 'Круто!', v: true, prim: 1 }] });
}

/* ---------- проверка новой версии ---------- */
const U = SG.update = { latest: null, checking: false };
U.repo = () => { const m = /github\.com\/([^/\s]+)\/([^/\s#?]+)/i.exec(SG.REPO_URL || ''); return m ? m[1] + '/' + m[2].replace(/\.git$/, '') : ''; };
U.configured = () => !!(SG.UPDATE_URL || U.repo());
U.platformAsset = assets => {
  const P = SG.PLATFORM, arm = /arm|aarch64/i.test(navigator.userAgent + ' ' + (navigator.platform || ''));
  const find = re => assets.find(a => re.test(a.name));
  if (P === 'android') return find(/\.apk$/i);
  if (P === 'desktop') return find(arm ? /arm64.*\.exe$/i : /x64.*\.exe$/i) || find(/\.exe$/i);
  return null;
};
U.check = async (manual) => {
  if (U.checking) return; const s = S(); s.upd = s.upd || {};
  if (!U.configured()) { if (manual) UI.toast({ title: 'Проверка обновлений', text: 'Адрес репозитория не задан (SG.REPO_URL в data.js)', icon: SG.ico('info', 24) }); return; }
  if (!manual && Date.now() - (s.upd.t || 0) < 6 * 3600e3) { U.latest = s.upd.v ? s.upd : null; U.apply(); return; }
  U.checking = true;
  try {
    let info;
    if (SG.UPDATE_URL) { const r = await fetch(SG.UPDATE_URL + (SG.UPDATE_URL.includes('?') ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' }); const j = await r.json(); info = { v: j.version, notes: j.notes || '', url: j.url || '', assets: (j.assets || []).map(a => ({ name: a.name, url: a.url })) }; }
    else { const r = await fetch(`https://api.github.com/repos/${U.repo()}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } }); if (!r.ok) throw new Error('GitHub ответил ' + r.status); const j = await r.json(); info = { v: j.tag_name, notes: j.body || '', url: j.html_url, assets: (j.assets || []).map(a => ({ name: a.name, url: a.browser_download_url, size: a.size })) }; }
    s.upd = Object.assign({ t: Date.now() }, info); SG.save(); U.latest = info; U.apply();
    if (manual) UI.toast({ title: cmp(info.v, SG.VERSION) > 0 ? 'Есть обновление ' + info.v : 'У тебя последняя версия', text: cmp(info.v, SG.VERSION) > 0 ? 'Нажми на значок у «Пуска»' : SG.VERSION, icon: SG.ico('download', 24) });
  } catch (e) { if (manual) UI.toast({ title: 'Не удалось проверить', text: e.message || 'Нет связи', icon: SG.ico('info', 24) }); }
  U.checking = false;
};
U.has = () => U.latest && U.latest.v && cmp(U.latest.v, SG.VERSION) > 0 && S().upd.skip !== U.latest.v;
U.apply = () => { if (UI.cur && UI.cur.name === 'start') { const h = $('.start-head .sx'); if (h) h.innerHTML = UI.startExtra.map(f => f()).join(''); } };
U.show = async () => {
  const L = U.latest; if (!L) return; const a = U.platformAsset(L.assets || []);
  const notes = esc(String(L.notes).replace(/[#*`>]/g, '').trim()).split('\n').filter(Boolean).slice(0, 14).join('<br>');
  const v = await UI.dialog({ title: `Доступна версия ${esc(String(L.v).replace(/^v/, ''))}`, html: `<p class="sub">У тебя ${SG.VERSION}. Прогресс сохранится — он хранится отдельно от программы${SG.cloud && SG.cloud.user() ? ' и в облаке' : ''}.</p><div class="wn">${notes || 'Исправления и улучшения.'}</div>`,
    buttons: [a ? { t: 'Скачать ' + (SG.PLATFORM === 'android' ? 'APK' : 'EXE'), v: 'dl', prim: 1 } : { t: SG.PLATFORM === 'web' ? 'Обновить страницу' : 'Открыть страницу', v: SG.PLATFORM === 'web' ? 'reload' : 'page', prim: 1 }, { t: 'Пропустить версию', v: 'skip' }, { t: 'Позже', v: null }] });
  if (v === 'dl') SG.openURL(a.url); if (v === 'page') SG.openURL(L.url || ('https://github.com/' + U.repo() + '/releases/latest'));
  if (v === 'reload') location.reload(true); if (v === 'skip') { S().upd.skip = L.v; SG.save(); U.apply(); }
};
UI.startExtra.push(() => U.has() ? `<button class="sxb upd" data-sx="upd" title="Доступно обновление">${SG.ico('download', 18)}<span>Обновление ${esc(String(U.latest.v).replace(/^v/, ''))}</span></button>` : '');
UI.sxAct.upd = () => U.show();

setTimeout(() => { whatsNew(); U.check(false); }, 2200); SG.on('nick', () => setTimeout(whatsNew, 600));
setInterval(() => U.check(false), 3 * 3600e3);
})(window.SG);
