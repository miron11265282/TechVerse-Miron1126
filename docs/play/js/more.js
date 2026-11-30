/* miron1126 TechVerse — плюшки 3.0: событие дня, перерождение (престиж), страница оценщиков,
 * новые достижения и подсказки. */
'use strict';
(function (SG) {
const { $, $$, esc, money } = SG;
const UI = SG.ui, PAGES = UI.PAGES, TILES = UI.TILES;
const S = () => SG.S;

/* ================= событие дня ================= */
const MOB = ['phone', 'tablet', 'watch', 'pda', 'keypad', 'qwerty', 'wheel'];
const EVENTS = SG.EVENTS = [
  { id: 'oss', n: 'Неделя открытого кода', d: 'Linux и Unix продаются на 25% дороже', g: 'term', col: '#e95420', sale: it => /^(lin|unx)$/.test(it.g) ? 1.25 : 1 },
  { id: 'retro', n: 'Ретро-фестиваль', d: 'Системы до 2000 года продаются на 30% дороже', g: 'floppy', col: '#8a6d3b', sale: it => it.year < 2000 ? 1.3 : 1 },
  { id: 'mobile', n: 'Мобильный бум', d: 'Телефоны, планшеты и часы продаются на 20% дороже', g: 'phone', col: '#00aba9', sale: it => MOB.includes(it.dev) ? 1.2 : 1 },
  { id: 'sale', n: 'Распродажа кейсов', d: 'Все кейсы на 15% дешевле', g: 'box', col: '#d80073' },
  { id: 'xp', n: 'Полуторный опыт', d: 'Весь опыт ×1,5', g: 'level', col: '#6a00ff' },
  { id: 'val', n: 'День ценителя', d: 'Оценка систем на 10% выше', g: 'slider', col: '#d89a00' },
  { id: 'luck', n: 'Удачный день', d: 'Редкие системы и особые издания выпадают чаще', g: 'clover', col: '#2d7d32' },
  { id: 'arc', n: 'Аркадный день', d: 'Награды аркады ×1,5', g: 'dice', col: '#5c2d91' },
  { id: 'bank', n: 'Льготный кредит', d: 'Ставки по кредитам на 5% ниже', g: 'coin', col: '#2d6a4f' },
  { id: 'apple', n: 'Яблочный день', d: 'Mac и iOS продаются на 25% дороже', g: 'monitor', col: '#8e8e93', sale: it => /^(mac|ios)$/.test(it.g) ? 1.25 : 1 },
  { id: 'win', n: 'День окон', d: 'Windows и DOS продаются на 25% дороже', g: 'layers', col: '#0078d7', sale: it => /^(win|dos|wmob)$/.test(it.g) ? 1.25 : 1 },
  { id: 'droid', n: 'Зелёный робот', d: 'Android и его оболочки продаются на 25% дороже', g: 'chip', col: '#3ddc84', sale: it => /^(and|sam|xia|hua|bbk|oem|rom)$/.test(it.g) ? 1.25 : 1 }
];
const dayIdx = () => { const d = new Date(); return Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5); };
SG.eventToday = () => { const i = dayIdx(), r = SG.rng(i * 7919 + 11); let k = 0; for (let j = 0; j < 3; j++) k = Math.floor(r() * EVENTS.length); return EVENTS[k]; };
SG.eventIs = id => SG.eventToday().id === id;
SG.eventMul = (kind, inst) => { const e = SG.eventToday();
  if (kind === 'val') return e.id === 'val' ? 1.1 : 1;
  if (kind === 'sale' && inst && e.sale) return e.sale(SG.BYID[inst.id]);
  return 1; };

/* ================= перерождение ================= */
SG.REB_MAX = 10;
SG.reb = () => S().reb || 0;
SG.rebSale = () => 1 + .1 * SG.reb();
SG.rebXP = () => 1 + .05 * SG.reb();
SG.rebReady = () => S().lvl >= SG.MAX_LVL && SG.reb() < SG.REB_MAX && !(S().bank && S().bank.loan);
SG.rebirth = () => {
  if (!SG.rebReady()) return false; const s = S();
  if (s.bank && s.bank.dep) SG.bank.depTake();
  s.reb = SG.reb() + 1; s.rebT = Date.now();
  s.lvl = 1; s.xp = 0; s.money = 1000 + 500 * s.reb; s.inv = []; s.free = { base: 3, prem: 1 }; s.streak = 0;
  Object.keys(s.up).forEach(k => s.up[k] = 0);
  SG.logTx(s.money, 'rebirth'); SG.checkAch(); SG.saveNow(true); SG.emit('inv'); SG.emit('money', 0); return true;
};
// бонусы: продажа и опыт
const saleMul0 = SG.saleMul; SG.saleMul = x => saleMul0(x) * SG.rebSale() * SG.eventMul('sale', x);
const addXP0 = SG.addXP; SG.addXP = n => addXP0(n ? Math.round(n * SG.rebXP() * (SG.eventIs('xp') ? 1.5 : 1)) : n);
const add0 = SG.addMoney; SG.addMoney = (n, why) => add0(why === 'arc' && n > 0 && SG.eventIs('arc') ? Math.round(n * 1.5) : n, why);
const odds0 = SG.effOdds, ed0 = SG.rollEdition;
const lucky = f => (...a) => { if (!SG.eventIs('luck')) return f(...a); S().up.luck += 3; try { return f(...a); } finally { S().up.luck -= 3; } };
SG.effOdds = lucky(odds0); SG.rollEdition = lucky(ed0);
if (SG.bank) { const r0 = SG.bank.rate; SG.bank.rate = () => Math.max(.05, r0() - (SG.eventIs('bank') ? .05 : 0)); }
const title0 = SG.title; SG.title = l => (SG.reb() && l == null ? '★' + SG.reb() + ' ' : '') + title0(l);
// скидка на кейсы
const casePrices = SG.casePrices = () => { const k = (SG.eventIs('sale') ? .85 : 1) * (SG.isHard && SG.isHard() ? 1.2 : 1); SG.CASES.forEach(c => { if (c._base == null) c._base = c.price; c.price = Math.round(c._base * k / 10) * 10; }); };
casePrices(); setInterval(casePrices, 60000); SG.on('nick', casePrices); setTimeout(casePrices, 0);

/* ================= достижения ================= */
const A = (id, n, d, g, m, x, test, prog) => SG.ACH.push({ id, n, d, g, m: Math.round(m * .3 / 10) * 10, x, test, prog });
const P = (k, n) => s => [Math.min(k(s), n), n];
const evUsed = s => Object.keys((s.st && s.st.ev) || {}).length;
A('ev3', 'Мультиоценщик', 'Оцени системы тремя разными оценщиками', 'slider', 2000, 150, s => evUsed(s) >= 3, P(evUsed, 3));
A('evall', 'Мастер оценки', 'Попробуй все оценщики', 'target', 40000, 1500, s => evUsed(s) >= SG.EVALS.length, P(evUsed, SG.EVALS.length));
A('loan1', 'В долг', 'Возьми первый кредит в банке', 'coin', 300, 40, s => !!(s.bank && s.bank.loans));
A('repay5', 'Надёжный заёмщик', 'Погаси 5 кредитов', 'contract', 6000, 300, s => (s.bank && s.bank.repaid || 0) >= 5, P(s => s.bank && s.bank.repaid || 0, 5));
A('rating90', 'Золотой рейтинг', 'Подними кредитный рейтинг до 90', 'shield', 15000, 600, s => (s.bank && s.bank.rating || 0) >= 90, P(s => s.bank && s.bank.rating || 0, 90));
A('invest', 'Инвестор', 'Заработай $5 000 на вкладах', 'gem', 8000, 400, s => (s.bank && s.bank.depEarned || 0) >= 5000, P(s => s.bank && s.bank.depEarned || 0, 5000));
A('reb1', 'Новая жизнь', 'Пройди перерождение', 'sparkle', 0, 0, s => (s.reb || 0) >= 1);
A('reb5', 'Бессмертный', 'Пройди 5 перерождений', 'crown', 0, 0, s => (s.reb || 0) >= 5, P(s => s.reb || 0, 5));
A('fav', 'Любимчик', 'Добавь систему в избранное', 'star', 200, 20, s => s.inv.some(x => x.fav));

/* ================= страницы ================= */
PAGES.evals = {
  title: () => 'оценщики',
  body: () => `<p class="sub ts" style="margin-bottom:14px;max-width:760px">Оценщики — мини-игры, которыми система оценивается перед продажей. «Слайдер» есть сразу, остальные открываются с уровнем или покупаются заранее. Каждый новый добавляет бонус к стоимости. Выбрать оценщика можно в окне «Слайдера» внутри любой системы.</p>
    <div class="evlist">${SG.EVALS.map(e => { const o = SG.evOpen(e), n = (S().st.ev || {})[e.id] || 0, pr = SG.evPrice(e);
      return `<div class="evr ts${o ? '' : ' lk'}" style="--ec:${e.col}"><div class="evr-i">${SG.ico(o ? e.g : 'lock', 30)}</div><div class="grow"><h3>${e.n} ${e.b ? `<span class="chip" style="--rc:${e.col}">+${Math.round(e.b * 100)}% к цене</span>` : ''}</h3><p class="sub">${esc(e.d)}</p>
        <small class="sub">${o ? `Оценок: ${n}${S().evPick === e.id ? ' · выбран по умолчанию' : ''}` : `Откроется на ${e.lvl} уровне`}</small></div>
        ${o ? (S().evPick === e.id ? '' : `<button class="mbtn sm" data-act="evpick" data-id="${e.id}">По умолчанию</button>`) : `<button class="mbtn sm ${S().money >= pr ? 'acc' : ''}" data-act="buyev" data-id="${e.id}" ${S().money < pr ? 'disabled' : ''}>Купить — ${money(pr)}</button>`}</div>`; }).join('')}</div>`,
  act: (a, el) => {
    if (a === 'evpick') { S().evPick = el.dataset.id; SG.save(); SG.snd.play('tap'); UI.refresh(); }
    if (a === 'buyev') { if (SG.evBuy(el.dataset.id)) { const e = SG.EVM[el.dataset.id]; SG.snd.play('buy'); const r = el.getBoundingClientRect(); SG.fx.sparks(r.left + r.width / 2, r.top + r.height / 2, e.col, 30); UI.toast({ title: 'Оценщик открыт', text: e.n, icon: SG.ico(e.g, 24), color: e.col, sound: false }); UI.refresh(); } }
  }
};
PAGES.rebirth = {
  title: () => 'перерождение',
  body: () => { const r = SG.reb(), ready = SG.rebReady();
    return `<div class="rebh ts"><div class="rebs">${[...Array(SG.REB_MAX)].map((_, i) => `<i class="${i < r ? 'on' : ''}">${SG.ico('star', 26)}</i>`).join('')}</div>
      <h2>${r ? `Перерождений: ${r}` : 'Ещё не перерождался'}</h2><p class="sub">Сейчас: продажа систем <b>+${Math.round((SG.rebSale() - 1) * 100)}%</b>, опыт <b>+${Math.round((SG.rebXP() - 1) * 100)}%</b> навсегда.</p></div>
    <div class="sect ts"><h2>Как это работает</h2><p>Достигнув ${SG.MAX_LVL} уровня, можно начать заново: уровень, деньги, улучшения и инвентарь сбрасываются, а взамен ты получаешь звезду перерождения — <b>+10% к цене продажи</b> и <b>+5% опыта</b> навсегда (до ${SG.REB_MAX} звёзд). Коллекция, достижения, рекорды аркады, купленные ключи и банковский рейтинг сохраняются. На старт дают ${money(1000 + 500 * (r + 1))}, три базовых и премиум кейс.</p>
      <p class="sub" style="margin-top:8px">Перед перерождением нужно закрыть кредит; вклад снимется автоматически.</p>
      <div style="margin-top:16px">${ready ? `<button class="mbtn acc" data-act="reb">${SG.ico('sparkle', 18)} Переродиться (звезда ${r + 1})</button>` : `<button class="mbtn" disabled>${r >= SG.REB_MAX ? 'Все звёзды собраны' : S().bank && S().bank.loan ? 'Сначала погаси кредит' : `Нужен ${SG.MAX_LVL} уровень (сейчас ${S().lvl})`}</button>`}</div></div>`; },
  act: async a => {
    if (a !== 'reb') return;
    if (!(await UI.confirm('Переродиться?', 'Уровень, деньги, улучшения и инвентарь обнулятся. Взамен — звезда: +10% к продажам и +5% опыта навсегда.', 'Переродиться'))) return;
    if (SG.rebirth()) { SG.snd.play('jack'); SG.fx.confetti(innerWidth / 2, innerHeight / 3, ['#ffd24a', '#fff', '#d80073'], 260); SG.flash && SG.flash('#ffd24a', 500); UI.toast({ title: 'Перерождение!', text: `Звезда ${SG.reb()}: продажи +${Math.round((SG.rebSale() - 1) * 100)}%`, icon: SG.ico('sparkle', 26), color: '#d89a00', sound: false }); UI.go('start'); }
  }
};
const evPage = PAGES.upgrades.body;
PAGES.upgrades.body = p => evPage(p) + (SG.EVALS.some(e => !SG.evOpen(e)) ? `<h2 class="ts" style="font-weight:300;font-size:26px;margin:26px 0 12px">Оценщики заранее</h2><div class="ups">${SG.EVALS.filter(e => !SG.evOpen(e)).map(e => { const pr = SG.evPrice(e);
  return `<div class="upc ts"><div class="uico" style="background:${e.col}">${SG.ico(e.g, 30)}</div><div class="grow"><h3>${e.n}</h3><p>${esc(e.d)} · +${Math.round(e.b * 100)}% к цене</p><p class="sub">Без покупки откроется на ${e.lvl} уровне.</p><button class="mbtn sm ${S().money >= pr ? 'acc' : ''}" data-act="buyev" data-id="${e.id}" ${S().money < pr ? 'disabled' : ''}>Купить — ${money(pr)}</button></div></div>`; }).join('')}</div>` : '');
const upAct = PAGES.upgrades.act; PAGES.upgrades.act = (a, el) => a === 'buyev' ? PAGES.evals.act(a, el) : upAct(a, el);
const help0 = PAGES.help.body;
PAGES.help.body = p => help0(p) + `<div class="sect ts"><h2>Новое в 3.0</h2><p>• <b>Оценщики</b> — кроме слайдера есть ещё 12 мини-игр оценки (кольцо, пульс, башня, реакция, память, прицел, сигнал, барабаны, радар, взлом, баланс, метроном). Открываются с уровнем, каждая следующая даёт бонус к цене.<br>
  • <b>Банк</b> — кредит, если деньги кончились: взял $1 000 — вернул ~$1 200. Вовремя — рейтинг растёт, просрочка — штрафы и списание половины доходов. Есть вклад под проценты и пособие при полном банкротстве.<br>
  • <b>Событие дня</b> — каждый день своё: скидки на кейсы, полуторный опыт, дорогие ретро-системы…<br>
  • <b>Перерождение</b> — после ${SG.MAX_LVL} уровня начни заново со звездой: +10% к продажам навсегда.<br>
  • <b>Избранное</b> — отметь систему звездой, и она не продастся пачкой.<br>
  • <b>Живой фон</b> и качество графики — в настройках.</p></div>`;

/* ================= плитки ================= */
const at = id => TILES.findIndex(t => t.id === id);
const evTile = () => { const e = SG.eventToday(), l = new Date(); l.setHours(24, 0, 0, 0); return e; };
TILES.splice(at('inv'), 0, { g: 'Игра', id: 'event', sz: 'w', col: '#b8336a', lab: 'Событие дня', page: 'help',
  f: () => { const e = evTile(); return `<div class="row" style="height:100%;gap:14px"><div class="evt-i" style="background:${e.col}">${SG.ico(e.g, 40)}</div><div><div class="tline">Сегодня</div><div class="bigline">${e.n}</div><div class="tline">${e.d}</div></div></div>`; },
  b: () => { const l = new Date(); l.setHours(24, 0, 0, 0); return `<div class="cen" style="flex-direction:column"><div class="tline">до конца события</div><div class="bigline">${SG.dur(l - Date.now())}</div></div>`; } });
TILES.splice(at('contract'), 0, { g: 'Игра', id: 'evals', sz: 's', col: '#d89a00', lab: 'Оценщики', page: 'evals', f: () => `<div class="cen" style="flex-direction:column">${SG.ico('slider', 30)}<small style="font-size:12px">${SG.EVALS.filter(SG.evOpen).length}/${SG.EVALS.length}</small></div>` });
TILES.splice(at('stats'), 0, { g: 'Прогресс', id: 'reb', sz: 's', col: '#b8860b', lab: 'Престиж', page: 'rebirth', f: () => `<div class="cen" style="flex-direction:column">${SG.ico('sparkle', 30)}${SG.reb() ? `<small style="font-size:12px">★${SG.reb()}</small>` : ''}</div>` });
// событие дня — при запуске
setTimeout(() => { const e = SG.eventToday(), s = S(); if (!s || s.evSeen === dayIdx()) return; s.evSeen = dayIdx(); SG.save(); UI.toast({ title: 'Событие дня: ' + e.n, text: e.d, icon: SG.ico(e.g, 24), color: e.col, ms: 7000 }); }, 2600);
// новый оценщик на уровне
SG.on('level', u => { const e = SG.EVALS.find(x => x.lvl === u.lvl && !(S().evUn || {})[x.id]); if (e) setTimeout(() => UI.toast({ title: 'Новый оценщик!', text: `${e.n}: ${e.d}`, icon: SG.ico(e.g, 26), color: e.col, ms: 6500, onClick: () => UI.go('evals') }), 2400); });
SG.on('ev', () => UI.refreshTile && UI.refreshTile('evals'));
})(window.SG);
