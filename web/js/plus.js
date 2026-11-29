/* miron1126 TechVerse — плюшки 4.0: магазин дня, заказы скупщика, пропуск сезона, промокоды, система дня,
 * центр уведомлений, поиск, горячие клавиши, рамки профиля, напоминания и много мелочей. */
'use strict';
(function (SG) {
const { $, $$, esc, money } = SG;
const UI = SG.ui, PAGES = UI.PAGES, TILES = UI.TILES, S = () => SG.S;
const R = r => SG.RAR[r];
const dayKey = () => { const d = new Date(); return d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate(); };
const monthKey = () => { const d = new Date(); return d.getFullYear() * 100 + d.getMonth() + 1; };
const rngDay = salt => SG.rng(dayKey() * 31 + salt);
const st = () => { const s = S(); s.plus = s.plus || {}; return s.plus; };
UI.startExtra = UI.startExtra || []; UI.sxAct = UI.sxAct || {};

/* ===== мелочь: короткие числа ===== */
SG.short = n => { const a = Math.abs(n); return a >= 1e9 ? (n / 1e9).toFixed(1).replace('.', ',') + ' млрд' : a >= 1e6 ? (n / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace('.', ',') + ' млн' : a >= 1e4 ? Math.round(n / 1e3) + ' тыс' : SG.fmt(n); };
SG.moneyShort = n => '$' + SG.short(n);

/* ===== центр уведомлений ===== */
const toast0 = UI.toast;
UI.toast = o => { try { const P = st(); P.notif = P.notif || []; P.notif.unshift({ t: Date.now(), title: String(o.title || '').replace(/<[^>]+>/g, ''), text: String(o.text || '').replace(/<[^>]+>/g, '') }); if (P.notif.length > 60) P.notif.length = 60; P.unread = (P.unread || 0) + 1; refreshSx(); } catch (e) {} return toast0(o); };
PAGES.notif = {
  title: () => 'уведомления',
  body: () => { const L = st().notif || []; st().unread = 0; SG.save(); setTimeout(refreshSx, 0);
    return L.length ? `<div class="bk-log ts">${L.map(n => `<div class="bkl"><span class="bkl-i in">${SG.ico('bell', 16)}</span><div class="grow"><b>${esc(n.title)}</b><small class="sub">${esc(n.text)}</small></div><small class="sub">${new Date(n.t).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small></div>`).join('')}</div>` : '<p class="sub ts">Пока тихо.</p>'; },
  appbar: () => `<button class="abtn" data-act="clr"><span class="ring">${SG.ico('trash', 20)}</span>очистить</button>`,
  act: a => { if (a === 'clr') { st().notif = []; SG.save(); UI.refresh(); } }
};
UI.startExtra.push(() => `<button class="sxb" data-sx="notif" title="Уведомления">${SG.ico('bell', 16)}${st().unread ? `<span class="bdg">${Math.min(99, st().unread)}</span>` : ''}</button>`);
UI.startExtra.push(() => `<button class="sxb" data-sx="search" title="Поиск систем (/)">${SG.ico('search', 16)}</button>`);
UI.startExtra.push(() => { const D = S().daily; return D && D.streak ? `<span class="sxb streak" title="Серия входов">${SG.ico('fire', 16)}${D.streak}</span>` : ''; });
UI.sxAct.notif = () => UI.go('notif'); UI.sxAct.search = () => UI.go('search');
function refreshSx() { if (UI.cur && UI.cur.name === 'start') { const h = $('.start-head .sx'); if (h) h.innerHTML = UI.startExtra.map(f => f()).join(''); } }
SG.refreshSx = refreshSx;

/* ===== поиск систем ===== */
UI.srch = { q: '' };
const dropCases = it => SG.CASES.filter(c => SG.casePool(c).includes(it) && c.odds[it.r]).map(c => c.n);
PAGES.search = {
  title: () => 'поиск',
  body: () => `<input class="minput ts srch-in" placeholder="Название системы, группа или год…" value="${esc(UI.srch.q)}" autocomplete="off"><div class="srch-res"></div>`,
  mount: node => { const inp = $('.srch-in', node), box = $('.srch-res', node);
    const run = () => { UI.srch.q = inp.value; const q = inp.value.trim().toLowerCase(); if (q.length < 2) { box.innerHTML = `<p class="sub">Введи хотя бы 2 буквы. В базе ${SG.ITEMS.length} систем.</p>`; return; }
      const xs = SG.ITEMS.filter(i => i.name.toLowerCase().includes(q) || String(i.year) === q || SG.GROUP_NAME[i.g].toLowerCase().includes(q)).slice(0, 60);
      box.innerHTML = xs.length ? xs.map(i => { const seen = S().seen[i.id], own = S().inv.filter(x => x.id === i.id).length;
        return `<div class="srow"><span class="semb">${seen ? SG.emb(i) : SG.unknownEmblem(i.r)}</span><div class="grow"><b>${seen ? esc(i.name) : esc(i.name.replace(/[^\s]/g, (c, k) => k < 2 ? c : '•'))}</b><small class="sub">${SG.GROUP_NAME[i.g]} · ${i.concept ? 'концепт' : i.year} · база ${money(SG.RAR[i.r].base)} · ${dropCases(i).join(', ') || 'только контракт'}</small></div><span class="rtxt" style="--rc:${R(i.r).col}">${R(i.r).n}</span><span class="sub">${own ? 'есть ×' + own : seen ? 'было' : 'не найдена'}</span></div>`; }).join('') : '<p class="sub">Ничего не нашлось.</p>'; };
    inp.addEventListener('input', run); run(); setTimeout(() => inp.focus(), 60); }
};

/* ===== система дня ===== */
SG.sysOfDay = () => { const r = rngDay(7), pool = SG.ITEMS.filter(i => 'cur'.includes(i.r)); return pool[Math.floor(r() * pool.length)]; };
const sale1 = SG.saleMul; SG.saleMul = x => sale1(x) * (SG.sysOfDay() && x.id === SG.sysOfDay().id ? 1.5 : 1);

/* ===== магазин дня ===== */
SG.shopItems = () => { const r = rngDay(13), out = [], pool = SG.ITEMS.filter(i => i.r !== 's'); const w = { c: 0, u: 3, r: 4, e: 2.5, l: .5 };
  while (out.length < 4) { const i = pool[Math.floor(r() * pool.length)]; if (out.includes(i) || r() > (w[i.r] || 0) / 4) continue; out.push(i); }
  return out.map((it, k) => ({ it, k, price: Math.round(R(it.r).base * (it.r === 'l' ? 3.2 : 2.4) / 10) * 10 })); };
SG.shopBought = k => (st().shop || {})[dayKey() + ':' + k];
SG.shopBuy = k => { const o = SG.shopItems()[k]; if (!o || SG.shopBought(k) || S().lvl < 5) return null; if (!SG.spend(o.price, 'shop')) return null;
  const x = SG.newInst(o.it.id, 'r'); SG.registerDrop(x, 'shop'); st().shop = st().shop || {}; st().shop[dayKey() + ':' + k] = 1; st().shopN = (st().shopN || 0) + 1; SG.addXP(30); SG.checkAch(); SG.save(); SG.emit('inv'); return x; };

/* ===== заказы скупщика ===== */
const OGROUPS = SG.GROUPS.map(g => g[0]);
SG.orders = () => { const r = rngDay(29), L = S().lvl, out = [];
  for (let i = 0; i < 3; i++) { const g = OGROUPS[Math.floor(r() * OGROUPS.length)], minR = SG.ORDER[Math.min(3, Math.floor(r() * (L < 10 ? 2 : L < 25 ? 3 : 4)))];
    out.push({ i, g, r: minR, k: 1.8 + Math.floor(r() * 5) / 10 }); }
  return out; };
SG.orderDone = i => (st().ord || {})[dayKey() + ':' + i];
SG.orderMatch = o => S().inv.filter(x => { const it = SG.BYID[x.id]; return it.g === o.g && R(it.r).lvl >= R(o.r).lvl && !x.fav; }).sort((a, b) => SG.baseVal(a) - SG.baseVal(b));
SG.orderPay = (o, x) => Math.round((x.val != null ? x.val : SG.baseVal(x)) * o.k);
SG.orderFill = i => { const o = SG.orders()[i]; if (!o || SG.orderDone(i)) return 0; const x = SG.orderMatch(o)[0]; if (!x) return 0;
  const pay = SG.orderPay(o, x); S().inv = S().inv.filter(y => y !== x); st().ord = st().ord || {}; st().ord[dayKey() + ':' + i] = 1; st().ordN = (st().ordN || 0) + 1;
  SG.addMoney(pay, 'order'); SG.addXP(40); seasonAdd(15); SG.checkAch(); SG.save(); SG.emit('inv'); return pay; };

PAGES.shop = {
  title: () => 'рынок',
  pivots: () => [['shop', 'магазин дня'], ['ord', 'заказы']],
  body: p => {
    const left = (() => { const l = new Date(); l.setHours(24, 0, 0, 0); return SG.dur(l - Date.now()); })();
    if ((p.pv || 'shop') === 'shop') return `<p class="sub ts" style="margin-bottom:12px">Четыре системы на продажу без лотереи — дорого, но наверняка. Обновится через ${left}.${S().lvl < 5 ? ' <b>Магазин откроется на 5 уровне.</b>' : ''}</p>
      <div class="shop">${SG.shopItems().map(o => { const b = SG.shopBought(o.k), seen = S().seen[o.it.id];
        return `<div class="shopc ts" style="--rc:${R(o.it.r).col}">${SG.emb(o.it)}<span class="rtxt" style="--rc:${R(o.it.r).col}">${R(o.it.r).n}</span><b>${esc(o.it.name)}</b><small class="sub">${SG.GROUP_NAME[o.it.g]} · ${seen ? 'уже было' : 'новая для коллекции!'}</small>
          ${b ? '<span class="acc">Куплено</span>' : `<button class="mbtn sm ${S().money >= o.price ? 'acc' : ''}" data-act="buy" data-k="${o.k}" ${S().money < o.price || S().lvl < 5 ? 'disabled' : ''}>${money(o.price)}</button>`}</div>`; }).join('')}</div>`;
    return `<p class="sub ts" style="margin-bottom:12px">Скупщик ищет системы и платит больше рынка. Заказы обновятся через ${left}. Избранные системы он не трогает.</p>
      <div class="quests">${SG.orders().map(o => { const done = SG.orderDone(o.i), m = SG.orderMatch(o)[0];
        return `<div class="qst${done ? ' done' : ''}"><div class="qi">${SG.ico(done ? 'check' : 'bag', 26)}</div><div class="grow"><b>${SG.GROUP_NAME[o.g]}: ${R(o.r).n.toLowerCase()} или выше</b><small>платит ×${String(o.k).replace('.', ',')} от стоимости${m ? ` · подойдёт «${esc(SG.BYID[m.id].name)}» за ${money(SG.orderPay(o, m))}` : ' · подходящих систем нет'}</small></div>
          ${done ? '<span class="acc">Выполнено</span>' : m ? `<button class="mbtn sm acc" data-act="fill" data-i="${o.i}">Отдать</button>` : ''}</div>`; }).join('')}</div>`;
  },
  act: async (a, el) => {
    if (a === 'buy') { const x = SG.shopBuy(+el.dataset.k); if (x) { SG.snd.play('buy'); UI.toast({ title: 'Куплено', text: SG.BYID[x.id].name, icon: SG.ico('bag', 24), sound: false }); UI.refresh(); } }
    if (a === 'fill') { const o = SG.orders()[+el.dataset.i], x = SG.orderMatch(o)[0]; if (!x) return; if (R(SG.BYID[x.id].r).lvl >= 3 && !(await UI.confirm('Отдать скупщику?', `«${SG.BYID[x.id].name}» за ${money(SG.orderPay(o, x))}`, 'Отдать'))) return;
      const pay = SG.orderFill(+el.dataset.i); if (pay) { UI.sold(pay, 1); UI.refresh(); } }
  }
};

/* ===== пропуск сезона ===== */
const SEASON_T = 30, SEASON_P = 120;
const seasonRw = t => t % 10 === 0 ? { c: t === 30 ? 'prem' : 'base', m: 0 } : t % 5 === 0 ? { c: 'mini', m: 300 + t * 20 } : { m: 150 + t * 25 };
function seasonSt() { const P = st(); if (!P.sea || P.sea.m !== monthKey()) P.sea = { m: monthKey(), p: 0, got: {} }; return P.sea; }
function seasonAdd(n) { const s = seasonSt(), before = Math.floor(s.p / SEASON_P); s.p += n; if (Math.floor(s.p / SEASON_P) > before && before < SEASON_T) SG.emit('season'); }
SG.seasonAdd = seasonAdd;
SG.on('inv', () => {}); // заглушка для совместимости
const open0 = SG.openCase; SG.openCase = (...a) => { const r = open0(...a); if (r) seasonAdd(r.inst && SG.RAR[SG.BYID[r.inst.id].r].lvl >= 3 ? 8 : 3); if (r && SG.lastForced) { const f = SG.lastForced; SG.lastForced = 0; setTimeout(() => UI.toast({ title: 'Сработала гарантия!', text: f >= 4 ? 'Легендарная система вне очереди' : 'Эпическая система вне очереди', icon: SG.ico('shield', 24), color: '#b45cff' }), 2600); } return r; };
const fin0 = SG.finishSlider; SG.finishSlider = (...a) => { const r = fin0(...a); seasonAdd(4 + (r.jack ? 6 : 0)); return r; };
const sell0 = SG.sell; SG.sell = (...a) => { const p = sell0(...a); if (p) seasonAdd(2); return p; };
const arc0 = SG.arcFinish; if (arc0) SG.arcFinish = (...a) => { const r = arc0(...a); seasonAdd(6); return r; };
const q0 = SG.claimQuest; SG.claimQuest = i => { const r = q0(i); if (r) seasonAdd(25); return r; };
PAGES.season = {
  title: () => 'сезон',
  body: () => { const s = seasonSt(), tier = Math.min(SEASON_T, Math.floor(s.p / SEASON_P)), d = new Date(), end = new Date(d.getFullYear(), d.getMonth() + 1, 1);
    return `<div class="rebh ts"><h2>Сезон «${d.toLocaleDateString('ru-RU', { month: 'long' })}»</h2><p class="sub">Уровень пропуска ${tier}/${SEASON_T} · ${s.p % SEASON_P}/${SEASON_P} очков до следующего · до конца сезона ${Math.ceil((end - d) / 864e5)} дн.</p>
      <div class="bk-prog" style="max-width:600px"><i style="width:${tier >= SEASON_T ? 100 : (s.p % SEASON_P) / SEASON_P * 100}%"></i></div><p class="sub">Очки дают: кейс +3 (эпический и выше +8), оценка +4 (джекпот +10), продажа +2, аркада +6, задание дня +25, заказ скупщика +15.</p></div>
      <div class="sea">${[...Array(SEASON_T)].map((_, i) => { const t = i + 1, rw = seasonRw(t), ok = tier >= t, got = s.got[t];
        return `<div class="seat${ok ? ' ok' : ''}${got ? ' got' : ''}"><small>${t}</small>${SG.ico(rw.c ? 'box' : 'coin', 22)}<b>${rw.c ? SG.CASE[rw.c].n.replace(' кейс', '').replace('Кейс ', '') : money(rw.m)}</b>${rw.c && rw.m ? `<span>+${money(rw.m)}</span>` : ''}${got ? `<i>${SG.ico('check', 14)}</i>` : ok ? `<button class="mbtn sm acc" data-act="claim" data-t="${t}">Забрать</button>` : ''}</div>`; }).join('')}</div>`; },
  act: (a, el) => { if (a !== 'claim') return; const s = seasonSt(), t = +el.dataset.t; if (s.got[t] || Math.floor(s.p / SEASON_P) < t) return; s.got[t] = 1; const rw = seasonRw(t);
    if (rw.m) SG.addMoney(rw.m, 'season'); if (rw.c) S().free[rw.c] = (S().free[rw.c] || 0) + 1; st().seaN = (st().seaN || 0) + 1; SG.checkAch(); SG.save(); SG.snd.play('coin'); UI.refresh(); }
};
SG.on('season', () => UI.toast({ title: 'Новый уровень пропуска сезона!', text: 'Забери награду в «Сезоне»', icon: SG.ico('star', 24), color: '#d89a00', onClick: () => UI.go('season') }));

/* ===== промокоды ===== */
const CODES = { MIRON1126: { m: 1126, c: 'mini', t: 'Привет от автора!' }, SYSGEN: { m: 500, t: 'Добро пожаловать' }, WIN95: { c: 'base', t: 'Старт!' }, HELLOWORLD: { x: 500, t: '+500 XP' }, GITHUB: { c: 'mini', n: 2, t: 'Спасибо за звезду' }, ROOT: { m: 777, t: 'sudo make me rich' }, BSOD: { m: 404, t: 'Страница не найдена, но деньги — да' } };
// многоразовые коды: работают в том мире, где их ввели
const MULTI = {
  SG500K: { t: 'Полмиллиона!', money: 500000 },
  LEVEL100: { t: 'Прокачка', lvls: 100 }
};
const worldNow = () => (S().world || 1);
const multi = (code, c) => { const w = worldNow(); const P = st(); P.multi = P.multi || {}; P.multi[code] = (P.multi[code] || 0) + 1;
  if (w === 2 && SG.W2) { const W2 = SG.W2, ws = W2.st();
    if (c.money) W2.addMoney(c.money, 'promo');
    if (c.lvls) { const to = Math.min(W2.MAX, ws.lvl + c.lvls); let need = 0; for (let l = ws.lvl; l < to; l++) need += W2.xpNeed(l); W2.addXP(need - ws.xp + 1); }
    return { ok: c.t + ' · Мир устройств' + (c.money ? ' · +' + money(c.money) : '') + (c.lvls ? ' · уровень ' + ws.lvl : '') }; }
  if (w === 3 && SG.W3) { const W3 = SG.W3, ws = W3.st();
    if (c.money) W3.addMoney(c.money, 'promo');
    if (c.lvls) { const to = Math.min(W3.MAX, ws.lvl + c.lvls); let need = 0; for (let l = ws.lvl; l < to; l++) need += W3.xpNeed(l); W3.addXP(need - ws.xp + 1); }
    return { ok: c.t + ' · Мир сборки ПК' + (c.money ? ' · +' + money(c.money) : '') + (c.lvls ? ' · уровень ' + ws.lvl : '') }; }
  if (c.money) SG.addMoney(c.money, 'promo');
  if (c.lvls) { const to = Math.min(SG.MAX_LVL, S().lvl + c.lvls); let need = 0; for (let l = S().lvl; l < to; l++) need += SG.xpNeed(l); SG.addXP(need - S().xp + 1); }
  SG.checkAch(); SG.save(); return { ok: c.t + (c.money ? ' · +' + money(c.money) : '') + (c.lvls ? ' · уровень ' + S().lvl : '') }; };
SG.promo = code => { code = String(code || '').trim().toUpperCase().replace(/\s+/g, ''); if (MULTI[code]) return multi(code, MULTI[code]); const c = CODES[code]; const P = st(); P.codes = P.codes || {};
  if (!c) return { err: 'Такого кода нет' }; if (P.codes[code]) return { err: 'Этот код уже использован' };
  P.codes[code] = Date.now(); if (c.m) SG.addMoney(c.m, 'promo'); if (c.x) SG.addXP(c.x); if (c.c) S().free[c.c] = (S().free[c.c] || 0) + (c.n || 1); SG.checkAch(); SG.save(); return { ok: c.t + (c.m ? ` · +${money(c.m)}` : '') + (c.c ? ` · ${SG.CASE[c.c].n}${c.n ? ' ×' + c.n : ''}` : '') }; };

/* ===== рамки профиля ===== */
SG.frame = l => l >= 100 ? 'rainbow' : l >= 75 ? 'diamond' : l >= 50 ? 'gold' : l >= 25 ? 'silver' : l >= 10 ? 'bronze' : '';
const fixFrame = () => { const me = $('.start-head .me'); if (me) { me.dataset.frame = SG.frame(S().lvl); if (SG.isHard && SG.isHard() && !$('.hardb', me)) $('.nick', me).insertAdjacentHTML('beforeend', ' <span class="hardb" title="Хардкор">☠</span>'); } };

/* ===== время в игре и отдых ===== */
let sessT0 = Date.now(), lastRest = Date.now();
setInterval(() => { const s = S(); if (!s || document.hidden) return; s.st.time = (s.st.time || 0) + 30; const P = st(); if (P.dayT !== dayKey()) { P.dayT = dayKey(); P.dayEarn = 0; }
  if (s.set.rest !== false && Date.now() - lastRest > 60 * 60000) { lastRest = Date.now(); UI.toast({ title: 'Ты играешь уже час', text: 'Хорошее время размяться и отдохнуть глазам пару минут', icon: SG.ico('clock', 24), ms: 8000 }); } }, 30000);
document.addEventListener('visibilitychange', () => { if (!document.hidden && Date.now() - lastRest > 10 * 60000) lastRest = Date.now(); });
const am0 = SG.addMoney; SG.addMoney = (n, why) => { if (n > 0 && !['loan', 'dep', 'depout', 'refund', 'help'].includes(why)) { const P = st(); if (P.dayT !== dayKey()) { P.dayT = dayKey(); P.dayEarn = 0; } P.dayEarn = (P.dayEarn || 0) + n; } return am0(n, why); };

/* ===== автоскидывание обычных дубликатов ===== */
const reg0 = SG.registerDrop; SG.registerDrop = (inst, how) => { const isNew = reg0(inst, how); const it = SG.BYID[inst.id];
  if (S().set.autoDump && how === 'case' && it.r === 'c' && inst.ed === 'r' && S().seen[it.id] >= 3) setTimeout(() => { if (S().inv.includes(inst) && inst.val == null) { const p = SG.sell(inst.u, true); SG.emit('inv'); if (p) UI.toast({ title: 'Дубликат скинут', text: `${it.name} · +${money(p)}`, icon: SG.ico('trash', 24), sound: false, ms: 2200 }); } }, 3500);
  return isNew; };

/* ===== достижения ===== */
const A = (id, n, d, g, m, x, test, prog) => SG.ACH.push({ id, n, d, g, m: Math.round(m * .3 / 10) * 10, x, test, prog });
const PP = (k, n) => s => [Math.min(k(s), n), n];
A('shop1', 'Покупатель', 'Купи систему в магазине дня', 'bag', 1000, 80, () => (st().shopN || 0) >= 1);
A('ord5', 'Поставщик', 'Выполни 5 заказов скупщика', 'contract', 5000, 300, () => (st().ordN || 0) >= 5, PP(() => st().ordN || 0, 5));
A('sea10', 'Сезонщик', 'Забери 10 наград пропуска сезона', 'star', 8000, 400, () => (st().seaN || 0) >= 10, PP(() => st().seaN || 0, 10));
A('promo', 'Знаток кодов', 'Активируй промокод', 'gem', 300, 30, () => Object.keys(st().codes || {}).length >= 1);
A('cloud', 'В облаках', 'Войди в аккаунт', 'upload', 1000, 100, () => !!(SG.cloud && SG.cloud.user()));
A('hard10', 'Железный', 'Достигни 10 уровня на хардкоре', 'fire', 6000, 400, s => s.diff === 'hard' && s.lvl >= 10);
A('rom20', 'Прошивальщик', 'Собери 20 кастомных прошивок', 'download', 6000, 300, s => SG.ITEMS.filter(i => i.g === 'rom' && s.seen[i.id]).length >= 20, PP(s => SG.ITEMS.filter(i => i.g === 'rom' && s.seen[i.id]).length, 20));
A('pity', 'Гарантия', 'Получи систему по гарантии', 'shield', 1500, 100, () => (st().pityN || 0) >= 1);
A('time10', 'Завсегдатай', 'Проведи в игре 10 часов', 'clock', 10000, 500, s => (s.st.time || 0) >= 36000, PP(s => Math.floor((s.st.time || 0) / 3600), 10));
A('sod', 'Удачная сделка', 'Продай систему дня', 'sell', 800, 60, () => (st().sodN || 0) >= 1);
const sell2 = SG.sell; SG.sell = (u, silent) => { const x = S().inv.find(y => y.u === u), sod = x && SG.sysOfDay() && x.id === SG.sysOfDay().id; const p = sell2(u, silent); if (p && sod) { st().sodN = (st().sodN || 0) + 1; SG.checkAch(); } return p; };
SG.on('ach', () => {});
const roll0 = SG.rollFromCase; SG.rollFromCase = c => { const it = roll0(c); if (SG.lastForced) { st().pityN = (st().pityN || 0) + 1; } return it; };

/* ===== страницы: доп. разделы ===== */
const casesBody = PAGES.cases.body;
PAGES.cases.body = p => `<div class="pity ts">${SG.ico('shield', 18)}<span>Гарантия: эпическая или выше через <b>${SG.pityLeft('e')}</b> ${SG.plural(SG.pityLeft('e'), ['кейс', 'кейса', 'кейсов'])}, легендарная — через <b>${SG.pityLeft('l')}</b> (мини-кейс не считается)</span></div>` + casesBody(p);
const caseBody = PAGES.case.body;
PAGES.case.body = p => { const c = SG.CASE[p.id]; return caseBody(p) + (c.odds.e ? `<p class="sub ts" style="margin-top:14px">${SG.ico('shield', 14)} До гарантированной эпической: ${SG.pityLeft('e')}, легендарной: ${c.odds.l ? SG.pityLeft('l') : '—'}.</p>` : ''); };
const statsBody = PAGES.stats.body;
PAGES.stats.body = p => { const s = S(), t = s.st.time || 0, hits = s.st.perf + s.st.near + s.st.miss, P = st();
  return statsBody(p) + `<div class="chart ts" style="max-width:1300px"><h4 class="sub" style="font-weight:600;margin-bottom:8px">Ещё статистика</h4><div class="statgrid">
    <div class="stat"><span>Время в игре</span><b>${Math.floor(t / 3600)} ч ${Math.floor(t % 3600 / 60)} мин</b></div><div class="stat"><span>Эта сессия</span><b>${Math.floor((Date.now() - sessT0) / 60000)} мин</b></div>
    <div class="stat"><span>Заработано сегодня</span><b>${money(P.dayT === dayKey() ? P.dayEarn || 0 : 0)}</b></div><div class="stat"><span>Точность (центр)</span><b>${hits ? Math.round(s.st.perf / hits * 100) : 0}%</b></div>
    <div class="stat"><span>Попаданий «рядом»</span><b>${hits ? Math.round(s.st.near / hits * 100) : 0}%</b></div><div class="stat"><span>Сложность</span><b>${s.diff === 'hard' ? '☠ Хардкор' : 'Обычная'}</b></div>
    <div class="stat"><span>Систем в базе</span><b>${SG.ITEMS.length}</b></div><div class="stat"><span>Гарантий сработало</span><b>${P.pityN || 0}</b></div></div>
    <div class="row" style="gap:8px;margin-top:12px"><button class="mbtn sm" data-act="ava">Сменить ник и аватар</button></div></div>`; };
const statsAct = PAGES.stats.act; PAGES.stats.act = async (a, el) => { if (a === 'ava') { await SG.onboard(true); UI.refresh(); return; } if (a === 'nick') { await SG.onboard(true); UI.refresh(); return; } return statsAct(a, el); };
const setBody = PAGES.settings.body;
PAGES.settings.body = p => { const s = S().set, tg = (k, on) => `<span class="tog${on ? ' on' : ''}" data-act="tog2" data-k="${k}"></span>`;
  return setBody(p).replace('<div class="sect ts"><h2>Сохранение</h2>', `<div class="sect ts"><h2>Удобство</h2>
    <div class="setrow"><div class="lbl">Напоминать об отдыхе<small>Раз в час игры</small></div>${tg('rest', s.rest !== false)}</div>
    <div class="setrow"><div class="lbl">Скидывать обычные дубликаты<small>Обычная система из кейса, которая выпала уже 3+ раза, продаётся сама</small></div>${tg('autoDump', !!s.autoDump)}</div>
    <div class="setrow"><div class="lbl">Громкость радио</div><input type="range" class="mrange" min="0" max="1" step=".05" value="${s.radioVol == null ? .6 : s.radioVol}" data-rvol></div>
    <div class="setrow"><div class="lbl">Промокод<small>Коды бывают в описании релизов и у автора</small></div><button class="mbtn sm" data-act="promo">Ввести</button></div>
    <div class="setrow"><div class="lbl">Обновления<small>Версия ${SG.VERSION}</small></div><button class="mbtn sm" data-act="updchk">Проверить</button></div>
    <div class="setrow"><div class="lbl">Горячие клавиши<small>C — кейсы, I — инвентарь, B — банк, M — биржа, U — улучшения, R — рынок, P — сезон, / — поиск, ? — справка</small></div></div></div>
    <div class="sect ts"><h2>Сохранение</h2>`).replace(`${SG.ico('trash', 18)} Сбросить прогресс</button>`, `${SG.ico('trash', 18)} Сбросить прогресс</button><button class="mbtn" data-act="savefile">${SG.ico('download', 18)} В файл</button><button class="mbtn" data-act="loadfile">${SG.ico('upload', 18)} Из файла</button>`); };
const setMount = PAGES.settings.mount; PAGES.settings.mount = node => { setMount && setMount(node); const r = $('[data-rvol]', node); if (r) r.oninput = () => { S().set.radioVol = +r.value; if (SG.radio) SG.radio.vol(); SG.save(); }; };
const setAct = PAGES.settings.act;
PAGES.settings.act = async (a, el) => {
  if (a === 'tog2') { const k = el.dataset.k, s = S().set; s[k] = k === 'rest' ? s.rest === false : !s[k]; SG.save(); UI.refresh(); SG.snd.play('tap'); return; }
  if (a === 'promo') { const v = await UI.dialog({ title: 'Промокод', input: '', max: 30, buttons: [{ t: 'Активировать', v: true, prim: 1 }, { t: 'Отмена', v: null }] }); if (v) { const r = SG.promo(v); r.err ? UI.toast({ title: 'Промокод', text: r.err, icon: SG.ico('info', 24) }) : (SG.snd.play('jack'), UI.toast({ title: 'Промокод активирован!', text: r.ok, icon: SG.ico('gem', 24), sound: false })); } return; }
  if (a === 'updchk') { SG.update && SG.update.check(true); return; }
  if (a === 'savefile') { const blob = new Blob([SG.exportSave()], { type: 'text/plain' }), u = URL.createObjectURL(blob), l = document.createElement('a'); l.href = u; l.download = `system-generator-${S().nick}-${new Date().toISOString().slice(0, 10)}.sgsave`; document.body.appendChild(l); l.click(); l.remove(); setTimeout(() => URL.revokeObjectURL(u), 2000); UI.toast({ title: 'Файл сохранения создан', icon: SG.ico('download', 24) }); return; }
  if (a === 'loadfile') { const i = document.createElement('input'); i.type = 'file'; i.accept = '.sgsave,.txt'; i.onchange = async () => { const f = i.files[0]; if (!f) return; const t = await f.text(); if (await UI.confirm('Загрузить сохранение из файла?', 'Текущий прогресс заменится.', 'Загрузить')) { try { await SG.importSave(t); } catch (e) { UI.dialog({ title: 'Не получилось', text: e.message }); } } }; i.click(); return; }
  return setAct(a, el);
};
if (SG.radio) { const v0 = SG.radio.vol.bind(SG.radio); SG.radio.vol = function () { v0(); if (this.au) this.au.volume = S().set.sound ? Math.min(1, S().set.vol * (S().set.radioVol == null ? .6 : S().set.radioVol)) : 0; }; }

/* ===== плитки ===== */
const at = id => TILES.findIndex(t => t.id === id);
TILES.splice(at('wheel'), 0, { g: 'Игра', id: 'shop', sz: 'm', col: '#b0306a', lab: 'Рынок', page: 'shop', f: () => { const n = SG.orders().filter(o => !SG.orderDone(o.i) && SG.orderMatch(o).length).length; return `<div class="cen" style="flex-direction:column;gap:4px">${SG.ico('bag', 44)}<div class="tline">${n ? 'заказов можно выполнить: ' + n : 'магазин дня и заказы'}</div></div>`; },
  b: () => { const o = SG.shopItems()[(Date.now() / 5000 | 0) % 4]; return `<div class="cen" style="flex-direction:column;gap:4px"><div class="em-s">${S().seen[o.it.id] ? SG.emb(o.it) : SG.unknownEmblem(o.it.r)}</div><div class="tline">${money(o.price)}</div></div>`; } });
TILES.splice(at('ach'), 0, { g: 'Прогресс', id: 'season', sz: 'm', col: '#c27c0e', lab: 'Сезон', page: 'season', f: () => { const s = seasonSt(), t = Math.min(SEASON_T, Math.floor(s.p / SEASON_P)), can = [...Array(t)].some((_, i) => !s.got[i + 1]); return `<div class="cen" style="flex-direction:column;gap:2px"><div class="big" style="font-size:40px">${t}</div><div class="tline">из ${SEASON_T}${can ? ' · есть награда!' : ''}</div></div>`; } });
const ev = TILES.find(t => t.id === 'event'); if (ev) { const b0 = ev.b; ev.b = () => { const d = SG.sysOfDay(); return d ? `<div class="row" style="height:100%;gap:12px"><div class="em-s">${S().seen[d.id] ? SG.emb(d) : SG.unknownEmblem(d.r)}</div><div><div class="tline">Система дня — продажа ×1,5</div><div class="bigline">${S().seen[d.id] ? esc(d.name) : '???'}</div></div></div>` : b0(); }; }
const moneyT = TILES.find(t => t.id === 'money'); if (moneyT) { moneyT.f = () => `<div class="cen" style="flex-direction:column"><div class="big mval" style="font-size:26px">${SG.moneyShort(S().money)}</div></div>`;
  moneyT.b = () => { const L = (S().bank && S().bank.log || []).slice(0, 3); return L.length ? `<div style="padding-top:4px">${L.map(l => `<div class="tline" style="display:flex;justify-content:space-between;gap:6px"><span>${l[1] > 0 ? '+' : '−'}${SG.moneyShort(Math.abs(l[1]))}</span></div>`).join('')}</div>` : '<div class="cen tline">Операций пока нет</div>'; }; }
const lvlT = TILES.find(t => t.id === 'lvl'); if (lvlT) lvlT.b = () => `<div class="cen" style="flex-direction:column"><div class="tline">Серия в центр</div><div class="bigline">${S().streak} · рекорд ${S().st.streakMax}</div></div>`;
const helpT = TILES.find(t => t.id === 'help'); const TIPS = ['Избранные системы не продаются пачкой', 'Гарантия: эпическая каждые 30 кейсов', 'Система дня продаётся ×1,5', 'Скупщик платит больше рынка', 'Курс выше ×1,2 — хороший момент продать', 'Пробел — стоп в любом оценщике', 'Мини-кейс дешёвый, но без эпиков', 'Вклад в банке приносит проценты'];
if (helpT) helpT.b = () => `<div class="cen tline" style="text-align:center;font-size:11px;line-height:1.2">${SG.pick(TIPS)}</div>`;
TILES.forEach(t => { if (!t.tip) t.tip = { cases: 'Открыть кейсы', inv: 'Твои системы', bank: 'Кредиты и вклад', shop: 'Магазин дня и заказы', season: 'Пропуск сезона' }[t.id]; });

/* ===== горячие клавиши ===== */
const HK = { c: 'cases', i: 'inv', b: 'bank', m: 'market', u: 'upgrades', r: 'shop', p: 'season', a: 'ach', s: 'stats', '/': 'search' };
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.altKey || e.metaKey) return; const t = document.activeElement; if (t && /INPUT|TEXTAREA|SELECT/.test(t.tagName)) return;
  const rv = $('.reveal .prize'); if (rv) { const k = e.key.toLowerCase(), b = k === 'enter' ? $('[data-r=run]') : k === 'r' || k === 'к' ? $('[data-r=again]') : k === ' ' ? $('[data-r=keep]') : null; if (b) { e.preventDefault(); b.click(); } return; }
  if ($('.os-ov, .dlg-bg, .onb, .arc-ov, .flyout, .reveal, .w2app, .w3app')) return;
  const map = { 'с': 'c', 'ш': 'i', 'и': 'b', 'ь': 'm', 'г': 'u', 'к': 'r', 'з': 'p', 'ф': 'a', 'ы': 's', '.': '/' }, k = map[e.key.toLowerCase()] || e.key.toLowerCase();
  if (HK[k]) { e.preventDefault(); UI.go(HK[k]); } else if (e.key === '?' || e.key === ',') { e.preventDefault(); UI.go('help'); }
});

/* ===== напоминания при запуске ===== */
setTimeout(() => { const s = S(); if (!s || !s.nickOk) return; if (SG.bonusReady && SG.bonusReady()) UI.toast({ title: 'Бонус дня готов', text: 'Забери в «Ежедневно»', icon: SG.ico('star', 24), onClick: () => UI.go('daily'), ms: 6000 }); }, 4200);
let wheelTold = 0; setInterval(() => { const s = S(); if (!s || !s.nickOk || !SG.wheelLeft) return; if (!SG.wheelLeft() && !wheelTold && !document.querySelector('.os-ov')) { wheelTold = 1; UI.toast({ title: 'Колесо удачи готово', text: 'Бесплатное вращение ждёт', icon: SG.ico('wheel', 24), onClick: () => UI.go('wheel') }); } if (SG.wheelLeft()) wheelTold = 0; }, 60000);
// новый кейс на уровне
SG.on('level', u => { const c = SG.CASES.find(x => x.lvl === u.lvl); if (c) setTimeout(() => UI.toast({ title: 'Открыт новый кейс!', text: c.n, icon: SG.ico('box', 24), color: '#1ba1e2', ms: 6000, onClick: () => UI.go('case', { id: c.id }) }), 3600); });

/* ===== инвентарь: поиск и дубликаты ===== */
UI.inv.q = '';
const invList = PAGES.inv.list; PAGES.inv.list = p => { const q = (UI.inv.q || '').trim().toLowerCase(); const xs = invList(p); return q ? xs.filter(x => SG.BYID[x.id].name.toLowerCase().includes(q)) : xs; };
const invBody = PAGES.inv.body; PAGES.inv.body = p => invBody(p).replace('<div class="rsel">', `<input class="minput invq" placeholder="Поиск…" value="${esc(UI.inv.q || '')}"><div class="rsel">`);
const invMount = PAGES.inv.mount; PAGES.inv.mount = node => { invMount(node); const q = $('.invq', node); if (q) { let t; q.oninput = () => { clearTimeout(t); t = setTimeout(() => { UI.inv.q = q.value; UI.refresh(); const n = $('.invq'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250); }; } };
const card0 = UI.card; UI.card = (x, extra) => { const n = S().inv.filter(y => y.id === x.id).length, mk = S().mk.idx[SG.BYID[x.id].r]; let h = card0(x, extra); if (n > 1) h = h.replace('<div class="rtxt"', `<span class="dupb">×${n}</span><div class="rtxt"`); if (x.val != null) h = h.replace(` · ×${x.m}</div>`, ` · ×${x.m} <i class="trend ${mk >= 1 ? 'up' : 'down'}">${mk >= 1 ? '▲' : '▼'}</i></div>`); return h; };

/* ===== рамка и хардкор на «Пуске», запоминание прокрутки ===== */
let startScroll = 0;
const go0 = UI.go; UI.go = (name, params, opt) => { const st0 = $('.view.start'); if (st0) startScroll = st0.scrollLeft || st0.scrollTop; go0(name, params, opt); if (name === 'start') setTimeout(() => { fixFrame(); const n = $('.view.start'); if (n && startScroll) { if (n.scrollWidth > n.clientWidth) n.scrollLeft = startScroll; else n.scrollTop = startScroll; } }, 200); };
const ref0 = UI.refresh; UI.refresh = () => { ref0(); if (UI.cur && UI.cur.name === 'start') fixFrame(); };
setTimeout(fixFrame, 1500); SG.on('level', () => setTimeout(fixFrame, 300)); SG.on('nick', () => setTimeout(fixFrame, 300));
S() && (S().total = SG.ITEMS.length);
setTimeout(() => { if (S()) S().total = SG.ITEMS.length; }, 500);
})(window.SG);
