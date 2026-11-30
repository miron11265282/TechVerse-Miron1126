/* miron1126 TechVerse — 5.0: стили интерфейса, случайные встречи, талисман Байтик и свои звуки систем. */
'use strict';
(function (SG) {
const { $, $$, esc, money } = SG;
const UI = SG.ui, PAGES = UI.PAGES, S = () => SG.S;
const P = () => { const s = S(); s.plus = s.plus || {}; return s.plus; };
UI.startExtra = UI.startExtra || []; UI.sxAct = UI.sxAct || {};

/* ================= стили интерфейса ================= */
SG.STYLES = [
  { id: 'metro', n: 'Metro', d: 'Плоские плитки Windows Phone', pv: ['#1ba1e2', '#d80073', '#60a917'] },
  { id: 'glass', n: 'Стекло', d: 'Полупрозрачные плитки с размытием', pv: ['#1ba1e260', '#d8007360', '#60a91760'], r: 10 },
  { id: 'neon', n: 'Неон', d: 'Тёмные плитки со светящейся рамкой', pv: ['#07070f', '#07070f', '#07070f'], b: ['#1ba1e2', '#d80073', '#60a917'] },
  { id: 'gradient', n: 'Градиент', d: 'Объёмные цветные виджеты', pv: ['linear-gradient(135deg,#3ec0ff,#0a5a8a)', 'linear-gradient(135deg,#ff5aa0,#7a0040)', 'linear-gradient(135deg,#8ae04a,#2a5a10)'], r: 12 },
  { id: 'material', n: 'Material', d: 'Пастельные карточки с большими скруглениями', pv: ['#8fd0f0', '#f08cc0', '#b0e08c'], r: 16 },
  { id: 'retro', n: 'Ретро 95', d: 'Серые окна с синими заголовками', pv: ['#c0c0c0', '#c0c0c0', '#c0c0c0'], b: ['#000080', '#000080', '#000080'] },
  { id: 'terminal', n: 'Терминал', d: 'Зелёный текст на чёрном, развёртка ЭЛТ', pv: ['#000', '#000', '#000'], b: ['#33ff66', '#33ff66', '#33ff66'] }
];
const apply0 = UI.applySet;
UI.applySet = () => { apply0(); const st = S().set.style || 'metro'; SG.STYLES.forEach(x => document.body.classList.toggle('st-' + x.id, x.id === st && st !== 'metro')); };
const setBody = PAGES.settings.body;
PAGES.settings.body = p => setBody(p).replace('<div class="sect ts"><h2>Внешний вид</h2>', `<div class="sect ts"><h2>Стиль интерфейса</h2><div class="stylegrid">${SG.STYLES.map(x => `<button class="stylec${(S().set.style || 'metro') === x.id ? ' on' : ''}" data-act="style" data-v="${x.id}"><div class="sv" style="background:${x.id === 'retro' ? '#008080' : '#111'}">${x.pv.map((c, i) => `<i style="background:${c};border-radius:${x.r || 0}px;${x.b ? `border:2px solid ${x.b[i]};${x.id === 'neon' ? 'box-shadow:0 0 8px ' + x.b[i] : ''}` : ''}"></i>`).join('')}</div><b>${x.n}</b><small>${x.d}</small></button>`).join('')}</div></div><div class="sect ts"><h2>Внешний вид</h2>`);
const setAct = PAGES.settings.act;
PAGES.settings.act = async (a, el, e) => { if (a === 'style') { S().set.style = el.dataset.v; S().st.styles = Object.assign(S().st.styles || {}, { [el.dataset.v]: 1 }); UI.applySet(); SG.save(); SG.snd.play('tap'); SG.checkAch(); UI.refresh(); return; } return setAct(a, el, e); };

/* ================= талисман Байтик ================= */
const PET_SAY = ['Привет, ' + '{nick}' + '! Сегодня отличный день для кейсов.', 'Знаешь, что Windows 1.0 вышла в 1985? Я тогда был ещё байтом.', 'Совет: продавай, когда курс выше ×1,2.', 'Гарантия эпической близко — не сдавайся!', 'Я бы купил ретро-кейс. Но у меня лапки.', 'Пробел работает во всех оценщиках!', 'Скупщик платит больше рынка — загляни в «Рынок».', 'Ты играешь уже давно — может, попьёшь воды?', 'Bzzt! Это я пищу как модем.', 'Секретные системы выпадают 1 раз из 2500. Удачи!', 'Хардкор — для настоящих сисадминов.', 'Не забывай про пропуск сезона!'];
const petSvg = mood => `<svg viewBox="0 0 64 64"><rect x="10" y="12" width="44" height="44" rx="6" fill="${mood ? '#1ba1e2' : '#5a6a8a'}"/><rect x="18" y="12" width="26" height="14" fill="#c8d4ea"/><rect x="36" y="15" width="5" height="8" fill="#5a6a8a"/><rect x="16" y="34" width="32" height="18" rx="2" fill="#fff"/><circle cx="25" cy="42" r="${mood ? 3.4 : 2.6}" fill="#123"/><circle cx="39" cy="42" r="${mood ? 3.4 : 2.6}" fill="#123"/><path d="${mood ? 'M27 48q5 4 10 0' : 'M28 49h8'}" stroke="#123" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M32 12V5" stroke="#ffd24a" stroke-width="2"/><circle cx="32" cy="4" r="3" fill="#ffd24a"/></svg>`;
UI.startExtra.push(() => S().set.pet === false ? '' : `<span class="pet" data-sx="pet" title="Байтик">${petSvg(SG.petGift())}</span>`);
SG.petGift = () => Date.now() - (P().petT || 0) > 3600e3;
UI.sxAct.pet = b => {
  $$('.pet .bub').forEach(x => x.remove()); const gift = SG.petGift(); let say = SG.pick(PET_SAY).replace('{nick}', S().nick);
  if (gift) { const m = 50 + S().lvl * 6; P().petT = Date.now(); P().petN = (P().petN || 0) + 1; SG.addMoney(m, 'pet'); say = `Держи подарок: ${money(m)}! Загляни через час.`; SG.snd.play('coin'); SG.checkAch(); SG.save(); } else SG.snd.play('tap');
  b.classList.remove('happy'); void b.offsetWidth; b.classList.add('happy'); b.insertAdjacentHTML('beforeend', `<div class="bub">${esc(say)}</div>`); setTimeout(() => { const x = $('.bub', b); if (x) x.remove(); }, 4500);
  b.innerHTML = petSvg(SG.petGift()) + b.innerHTML.replace(/^<svg[\s\S]*?<\/svg>/, '');
};

/* ================= случайные встречи ================= */
const ENC = [
  { id: 'collector', w: 3, ok: () => S().inv.length > 0, make() { const x = SG.pick(S().inv.filter(y => !y.fav) .length ? S().inv.filter(y => !y.fav) : S().inv), it = SG.BYID[x.id], pay = Math.round((x.val != null ? x.val : SG.baseVal(x)) * 2.2);
    return { t: 'Коллекционер', g: 'user', c: '#b8860b', p: `Хочет купить «${esc(it.name)}» за ${money(pay)} — это в 2,2 раза дороже её стоимости.`, b: [['Продать', () => { if (!S().inv.includes(x)) return 'Системы уже нет'; S().inv = S().inv.filter(y => y !== x); SG.addMoney(pay, 'enc'); SG.emit('inv'); return `+${money(pay)}`; }], ['Не продаю']] }; } },
  { id: 'virus', w: 2, ok: () => S().money > 1000, make() { const fee = Math.round(S().money * .04);
    return { t: 'Вирус на рабочем столе!', g: 'shield', c: '#e51400', p: `Антивирус почистит за ${money(fee)}. Или рискнуть: 50% — ничего, 50% — потеряешь 8% денег.`, b: [['Почистить', () => { SG.spend(fee, 'enc'); return 'Вирус удалён'; }], ['Рискнуть', () => { if (Math.random() < .5) return 'Повезло — вирус сам удалился!'; const l = Math.round(S().money * .08); SG.spend(l, 'enc'); return `Вирус съел ${money(l)}`; }]] }; } },
  { id: 'attic', w: 2, make: () => ({ t: 'Находка на чердаке', g: 'box', c: '#825a2c', p: 'В старой коробке нашёлся нераспечатанный мини-кейс!', b: [['Забрать', () => { S().free.mini = (S().free.mini || 0) + 1; return 'Мини-кейс в «Кейсах»'; }]] }) },
  { id: 'sale', w: 2, make: () => ({ t: 'Флеш-распродажа', g: 'tag', c: '#d80073', p: 'Следующий кейс в ближайшие 5 минут — на 40% дешевле.', b: [['Отлично!', () => { P().disc = { k: .6, until: Date.now() + 5 * 60000 }; return 'Скидка активна 5 минут'; }]] }) },
  { id: 'hacker', w: 2, ok: () => S().lvl >= 5, make() { const pr = Math.round(SG.CASE.base._base * 1.6);
    return { t: 'Подозрительный хакер', g: 'term', c: '#2ec27e', p: `Продаёт «кейс из даркнета» за ${money(pr)}: 50% — премиум-кейс, 50% — пусто.`, b: [['Рискну', () => { if (!SG.spend(pr, 'enc')) return 'Не хватает денег'; if (Math.random() < .5) { S().free.prem = (S().free.prem || 0) + 1; return 'Повезло — премиум-кейс твой!'; } return 'Обманул… кейс пустой'; }], ['Мимо']] }; } },
  { id: 'boom', w: 2, make: () => ({ t: 'Бум на бирже', g: 'chart', c: '#a20025', p: 'Новость про ретро-технику: все курсы подскочили на 15%. Самое время продавать!', b: [['На биржу', () => { SG.ORDER.forEach(r => S().mk.idx[r] = Math.min(1.5, Math.round(S().mk.idx[r] * 1.15 * 1000) / 1000)); SG.emit('market'); UI.go('market'); return ''; }], ['Позже', () => { SG.ORDER.forEach(r => S().mk.idx[r] = Math.min(1.5, Math.round(S().mk.idx[r] * 1.15 * 1000) / 1000)); SG.emit('market'); return 'Курсы выросли'; }]] }) },
  { id: 'friend', w: 2, make: () => ({ t: 'Старый друг', g: 'chat', c: '#1ba1e2', p: 'Прислал ссылку на архив с документацией к древним ОС. Почитаешь?', b: [['Почитать', () => { SG.addXP(150 + S().lvl * 10); return `+${150 + S().lvl * 10} XP`; }]] }) },
  { id: 'quiz', w: 3, make() { let a, b; do { a = SG.pick(SG.ITEMS); b = SG.pick(SG.ITEMS); } while (a.year === b.year || a.concept || b.concept); const rw = 150 + S().lvl * 15, old = a.year < b.year ? a : b;
    const pick = x => () => { if (x === old) { SG.addMoney(rw, 'enc'); return `Верно! ${esc(old.name)} — ${old.year}. +${money(rw)}`; } return `Нет: ${esc(old.name)} вышла в ${old.year}, а ${esc(x.name)} — в ${x.year}`; };
    return { t: 'Викторина', g: 'question', c: '#6a00ff', p: 'Какая система вышла раньше?', b: [[esc(a.name), pick(a)], [esc(b.name), pick(b)]] }; } },
  { id: 'boxes', w: 2, make() { const prizes = SG.pick([[100, 300, 'mini'], [50, 'mini', 600], ['mini', 200, 400]]).map(v => v === 'mini' ? v : v + S().lvl * 10);
    const open = i => () => { const v = prizes[i]; if (v === 'mini') { S().free.mini = (S().free.mini || 0) + 1; return 'Мини-кейс!'; } SG.addMoney(v, 'enc'); return `+${money(v)}`; };
    return { t: 'Три коробки', g: 'gem', c: '#fa6800', p: 'Курьер оставил три коробки. Можно открыть только одну.', b: [['Левая', open(0)], ['Средняя', open(1)], ['Правая', open(2)]] }; } }
];
let encT = Date.now() + 4 * 60000, open = null;
function showEnc() {
  const pool = ENC.filter(e => !e.ok || e.ok()); const e = pool[SG.wpick(pool)].make();
  const el = UI.el(`<div class="enc" style="--ec:${e.c}"><div class="tmr" style="animation-duration:30s"></div><h4>${SG.ico(e.g, 20)} ${e.t}</h4><p>${e.p}</p><div class="row">${e.b.map((b, i) => `<button class="mbtn sm${i ? '' : ' acc'}" data-i="${i}">${b[0]}</button>`).join('')}</div></div>`);
  document.body.appendChild(el); open = el; SG.snd.play('notify');
  const close = () => { if (el.isConnected) { el.style.animation = 'fadeOut .25s forwards'; setTimeout(() => el.remove(), 260); } open = null; };
  $$('button', el).forEach(b => b.onclick = () => { const f = e.b[+b.dataset.i][1]; let r = ''; if (f) r = f(); P().encN = (P().encN || 0) + 1; SG.checkAch(); SG.save(); SG.emit('inv'); if (r) UI.toast({ title: e.t, text: r, icon: SG.ico(e.g, 24), color: e.c }); close(); });
  setTimeout(close, 30000);
}
setInterval(() => {
  const s = S(); if (!s || !s.nickOk || s.set.enc === false || open || document.hidden || $('.os-ov, .arc-ov, .reveal, .dlg-bg, .onb, .w2app, .w3app, .w2ov')) return;
  if (Date.now() > encT) { encT = Date.now() + SG.rand(6, 11) * 60000; showEnc(); }
}, 5000);
SG.encNow = showEnc; // для автотестов
// скидка флеш-распродажи
const oc0 = SG.openCase;
SG.openCase = (cid, o) => { const d = P().disc, c = SG.CASE[cid]; if (!d || Date.now() > d.until || !c || (S().free[cid] || 0) > 0) return oc0(cid, o);
  const pr = c.price; c.price = Math.round(pr * d.k / 10) * 10; try { const r = oc0(cid, o); if (r) { P().disc = null; UI.toast({ title: 'Скидка использована', text: `Кейс за ${money(c.price)}`, icon: SG.ico('tag', 24) }); } return r; } finally { c.price = pr; } };

/* ================= свои звуки систем ================= */
const FAMN = { win3: 'Windows 1–3', win95: 'Windows 95/98', win2k: 'Windows 2000', winxp: 'Windows XP', win7: 'Windows Vista/7', win8: 'Windows 8', win10: 'Windows 10', win11: 'Windows 11', wp: 'Windows Phone', wm: 'Windows Mobile', mac68k: 'Классический Mac', mac: 'Mac OS X / macOS', ios: 'iOS', android: 'Android', samsung: 'Samsung', xiaomi: 'Xiaomi', huawei: 'Huawei', droid: 'Другие Android', phone: 'Кнопочные телефоны', ubuntu: 'Ubuntu', linux: 'Linux', unix: 'Unix/BSD', dos: 'DOS', term: 'Терминалы', amiga: 'Amiga', beos: 'BeOS', next: 'NeXT', chip: 'Ретро и экзотика', tv: 'Телевизоры', watch: 'Часы', xr: 'VR/AR' };
SG.SNDFAM = FAMN;
const DB = { db: null, urls: {} };
const idb = () => new Promise((res, rej) => { if (DB.db) return res(DB.db); if (!window.indexedDB) return rej(new Error('Нет хранилища')); const r = indexedDB.open('sysgen-sounds', 1); r.onupgradeneeded = () => r.result.createObjectStore('s'); r.onsuccess = () => res(DB.db = r.result); r.onerror = () => rej(r.error); });
const tx = (mode, f) => idb().then(db => new Promise((res, rej) => { const t = db.transaction('s', mode), st = t.objectStore('s'), q = f(st); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }));
SG.ownSnd = {
  async load() { try { const keys = await tx('readonly', st => st.getAllKeys()); for (const k of keys || []) { const b = await tx('readonly', st => st.get(k)); if (b) DB.urls[k] = URL.createObjectURL(b); } } catch (e) {} },
  has: k => !!DB.urls[k], keys: () => Object.keys(DB.urls),
  async put(k, blob) { await tx('readwrite', st => st.put(blob, k)); if (DB.urls[k]) URL.revokeObjectURL(DB.urls[k]); DB.urls[k] = URL.createObjectURL(blob); },
  async del(k) { await tx('readwrite', st => st.delete(k)); if (DB.urls[k]) URL.revokeObjectURL(DB.urls[k]); delete DB.urls[k]; },
  play(k) { const u = DB.urls[k]; if (!u || !S().set.sound) return false; const a = new Audio(u); a.volume = Math.min(1, S().set.vol); a.play().catch(() => {}); return true; }
};
SG.ownSnd.load();
const X = SG.sysSnd, st0 = X.startup.bind(X), sh0 = X.shutdown.bind(X);
X.startup = (ses, when) => { const f = X.fam(ses), at = X.POWER.includes(f) ? 'power' : 'desk'; if (SG.ownSnd.has(f + ':on')) { if (at === when) SG.ownSnd.play(f + ':on'); return; } st0(ses, when); };
X.shutdown = ses => { const f = X.fam(ses); if (SG.ownSnd.play(f + ':off')) return; sh0(ses); };
PAGES.sounds = {
  title: () => 'свои звуки',
  body: () => `<div class="sect ts"><p>Встроенные звуки систем синтезируются игрой «в духе» оригиналов — сами записи Microsoft, Apple и других защищены авторским правом, поэтому в игру они не входят. Но ты можешь поставить свои файлы: любой MP3, WAV или OGG — например, записи, которые у тебя уже есть. Они хранятся только на этом устройстве.</p></div>
    <div class="sndlist ts">${Object.keys(FAMN).map(f => `<div class="sndr"><b>${FAMN[f]}</b>${['on', 'off'].map(k => { const key = f + ':' + k, has = SG.ownSnd.has(key);
      return `<span class="sndc"><small>${k === 'on' ? 'включение' : 'выключение'}</small>${has ? `<button class="mbtn sm" data-act="sp" data-k="${key}">${SG.ico('playb', 14)}</button><button class="mbtn sm" data-act="sd" data-k="${key}">${SG.ico('trash', 14)}</button>` : `<button class="mbtn sm" data-act="su" data-k="${key}">${SG.ico('upload', 14)} файл</button>`}</span>`; }).join('')}</div>`).join('')}</div>`,
  act: async (a, el) => {
    const k = el.dataset.k;
    if (a === 'sp') SG.ownSnd.play(k);
    if (a === 'sd') { await SG.ownSnd.del(k); UI.refresh(); }
    if (a === 'su') { const i = document.createElement('input'); i.type = 'file'; i.accept = 'audio/*,.mp3,.wav,.ogg,.m4a'; i.onchange = async () => { const f = i.files[0]; if (!f) return; if (f.size > 8e6) { UI.toast({ title: 'Файл слишком большой', text: 'До 8 МБ', icon: SG.ico('info', 24) }); return; } try { await SG.ownSnd.put(k, f); SG.ownSnd.play(k); UI.refresh(); } catch (e) { UI.dialog({ title: 'Не получилось', text: e.message }); } }; i.click(); }
  }
};
PAGES.settings.body = (b => p => b(p).replace('<div class="sect ts"><h2>Игра</h2>', `<div class="sect ts"><h2>Звуки систем</h2><div class="setrow"><div class="lbl">Свои звуки включения и выключения<small>Поставь свои MP3/WAV для любого семейства систем · сейчас своих: ${SG.ownSnd.keys().length}</small></div><button class="mbtn sm" data-act="go:sounds">Настроить</button></div>
  <div class="setrow"><div class="lbl">Случайные встречи<small>Коллекционер, вирус, викторина и другие сюрпризы раз в 6–11 минут</small></div><span class="tog${S().set.enc !== false ? ' on' : ''}" data-act="tog3" data-k="enc"></span></div>
  <div class="setrow"><div class="lbl">Талисман Байтик<small>Живёт рядом с «Пуском», раз в час дарит подарок</small></div><span class="tog${S().set.pet !== false ? ' on' : ''}" data-act="tog3" data-k="pet"></span></div></div><div class="sect ts"><h2>Игра</h2>`))(PAGES.settings.body);
PAGES.settings.act = (a0 => async (a, el, e) => { if (a === 'tog3') { const k = el.dataset.k; S().set[k] = S().set[k] === false; SG.save(); UI.refresh(); SG.snd.play('tap'); return; } return a0(a, el, e); })(PAGES.settings.act);

/* ================= достижения ================= */
const A = (id, n, d, g, m, x, test, prog) => SG.ACH.push({ id, n, d, g, m: Math.round(m * .3 / 10) * 10, x, test, prog });
A('style', 'Стилист', 'Попробуй 4 стиля интерфейса', 'brush', 1000, 100, s => Object.keys(s.st.styles || {}).length >= 4, s => [Math.min(4, Object.keys(s.st.styles || {}).length), 4]);
A('enc10', 'Случайный прохожий', 'Ответь на 10 случайных встреч', 'chat', 4000, 300, () => (P().encN || 0) >= 10, () => [Math.min(10, P().encN || 0), 10]);
A('pet', 'Друг Байтика', 'Получи 5 подарков от Байтика', 'gem', 2000, 150, () => (P().petN || 0) >= 5, () => [Math.min(5, P().petN || 0), 5]);
A('arc20', 'Игроман', 'Сыграй во все игры аркады хотя бы раз', 'dice', 20000, 1000, s => SG.ARC.every(g => (s.arc.plays[g.id] || 0) > 0), s => [SG.ARC.filter(g => (s.arc.plays[g.id] || 0) > 0).length, SG.ARC.length]);
})(window.SG);
