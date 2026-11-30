/* miron1126 TechVerse — банк: кредиты с процентами и кредитным рейтингом, вклад,
 * пособие на случай полного банкротства и история всех операций с деньгами. */
'use strict';
(function (SG) {
const { $, $$, esc, money } = SG;
const UI = SG.ui, PAGES = UI.PAGES, TILES = UI.TILES;
const S = () => SG.S;
const MIN = 60000;

const bk = () => { const s = S(); if (!s.bank) s.bank = {}; const b = s.bank;
  if (b.rating == null) b.rating = 50; if (!b.log) b.log = []; if (b.loan === undefined) b.loan = null; if (b.dep === undefined) b.dep = null;
  b.help = b.help || 0; b.loans = b.loans || 0; b.repaid = b.repaid || 0; b.late = b.late || 0; b.interest = b.interest || 0; b.depEarned = b.depEarned || 0; return b; };

/* ---------- история операций ---------- */
const WHY = { sale: 'Продажа системы', arc: 'Аркада', daily: 'Бонус дня', quest: 'Задание дня', wheel: 'Колесо удачи', level: 'Новый уровень', ach: 'Достижение', mines: 'Сапёр', snake: 'Змейка', egg: 'Пасхалка',
  loan: 'Кредит получен', repay: 'Погашение кредита', collect: 'Списание в счёт долга', dep: 'Вклад', depout: 'Снятие вклада', depint: 'Проценты по вкладу', help: 'Пособие', case: 'Покупка кейса', up: 'Улучшение', key: 'Ключ', event: 'Событие дня', rebirth: 'Перерождение', refund: 'Возврат', buy: 'Покупка' };
SG.logTx = (n, why) => { if (!n) return; const L = bk().log; const t = Date.now(), last = L[0];
  if (last && last[2] === why && t - last[0] < 15000 && Math.sign(last[1]) === Math.sign(n)) { last[1] += n; last[0] = t; last[3] = (last[3] || 1) + 1; }
  else L.unshift([t, Math.round(n), why]); if (L.length > 80) L.length = 80; };
const NOEARN = ['loan', 'dep', 'depout', 'refund', 'help'];
const add0 = SG.addMoney, spend0 = SG.spend;
SG.addMoney = (n, why) => {
  if (!n) return; const b = bk(), L = b.loan;
  // просроченный долг: банк забирает часть дохода
  if (n > 0 && L && L.late && !NOEARN.includes(why) && why !== 'depint') {
    const c = Math.min(L.due, Math.round(n * B.CUT)); if (c > 0) { L.due -= c; L.paid += c; n -= c; SG.logTx(-c, 'collect'); if (L.due <= 0) close(false); }
  }
  if (n > 0) SG.logTx(n, why || 'buy');
  add0(n, NOEARN.includes(why) ? 'refund' : why);
};
SG.spend = (n, why) => { const ok = spend0(n); if (ok && n) SG.logTx(-n, why || 'buy'); return ok; };

/* ---------- кредиты ---------- */
const B = SG.bank = {
  CUT: .5,
  rating: () => bk().rating,
  ratingName: r => r >= 80 ? 'Отличный' : r >= 60 ? 'Хороший' : r >= 40 ? 'Средний' : r >= 20 ? 'Плохой' : 'Ужасный',
  ratingCol: r => r >= 80 ? '#2ed069' : r >= 60 ? '#8bc34a' : r >= 40 ? '#f2b23a' : r >= 20 ? '#fa6800' : '#e51400',
  rate: () => { const r = bk().rating; return r >= 80 ? .12 : r >= 60 ? .16 : r >= 40 ? .2 : r >= 20 ? .26 : .32; },
  limit: () => Math.max(500, Math.round((1000 + 400 * S().lvl) * (.6 + bk().rating / 125) / 100) * 100),
  OFFERS: [{ k: 's', n: 'Быстрый', f: .25, min: 15, g: 'bolt' }, { k: 'm', n: 'Стандартный', f: .5, min: 30, g: 'coin' }, { k: 'l', n: 'Крупный', f: 1, min: 60, g: 'gem', lvl: 5 }],
  offer(k) { const o = B.OFFERS.find(x => x.k === k), a = Math.max(500, Math.round(B.limit() * o.f / 100) * 100), rate = B.rate() + (k === 'l' ? .04 : k === 's' ? -.02 : 0); return Object.assign({}, o, { a, rate, due: Math.round(a * (1 + rate)) }); },
  loan: () => bk().loan,
  debtCut: () => { const L = bk().loan; return L && L.late ? B.CUT : 0; },
  take(k) {
    const b = bk(); if (b.loan) return null; const o = B.offer(k); if (o.lvl && S().lvl < o.lvl) return null;
    b.loan = { a: o.a, due: o.due, paid: 0, rate: o.rate, t: Date.now(), until: Date.now() + o.min * MIN, late: 0, pen: 0, k };
    b.loans++; SG.addMoney(o.a, 'loan'); SG.checkAch(); SG.save(); SG.emit('bank'); return b.loan;
  },
  repay(x) {
    const b = bk(), L = b.loan; if (!L) return 0; x = Math.min(Math.round(x), L.due, S().money); if (x <= 0) return 0;
    if (!SG.spend(x, 'repay')) return 0; L.due -= x; L.paid += x;
    if (L.due <= 0) close(Date.now() <= L.until); SG.save(); SG.emit('bank'); return x;
  },
  // вклад
  depCap: () => 2000 + 1500 * S().lvl,
  depRate: .02, depHours: 12,
  depInt() { const d = bk().dep; if (!d) return 0; const h = (Date.now() - d.t) / 3600e3; return h < 1 / 6 ? 0 : Math.round(d.a * B.depRate * Math.min(B.depHours, h)); },
  depPut(x) {
    const b = bk(); if (b.loan && b.loan.late) return 0; const room = B.depCap() - (b.dep ? b.dep.a + B.depInt() : 0); x = Math.min(Math.round(x), room, S().money); if (x <= 0) return 0;
    if (!SG.spend(x, 'dep')) return 0; const i = B.depInt(); b.dep = { a: (b.dep ? b.dep.a : 0) + i + x, t: Date.now() }; if (i) { b.depEarned += i; S().st.earned += i; SG.logTx(i, 'depint'); }
    SG.save(); SG.emit('bank'); return x;
  },
  depTake() { const b = bk(), d = b.dep; if (!d) return 0; const i = B.depInt(); b.dep = null; SG.addMoney(d.a, 'depout'); if (i) { b.depEarned += i; SG.addMoney(i, 'depint'); } SG.checkAch(); SG.save(); SG.emit('bank'); return d.a + i; },
  // пособие
  helpAmt: () => 400 + 20 * S().lvl,
  broke: () => { const s = S(), cheap = Math.min(...SG.CASES.filter(c => !SG.caseLocked(c)).map(c => c.price)); return s.money < cheap && !s.inv.length && !Object.values(s.free).some(v => v > 0) && !(bk().dep); },
  helpLeft: () => Math.max(0, bk().help + 30 * MIN - Date.now()),
  helpReady: () => B.broke() && !B.helpLeft(),
  takeHelp() { if (!B.helpReady()) return 0; const b = bk(), a = B.helpAmt(); b.help = Date.now(); SG.addMoney(a, 'help'); SG.save(); SG.emit('bank'); return a; }
};
function close(onTime) {
  const b = bk(), L = b.loan; if (!L) return; const early = onTime && Date.now() < L.t + (L.until - L.t) / 2;
  b.rating = SG.clamp(b.rating + (onTime ? 8 + (early ? 3 : 0) : 2), 0, 100); b.repaid++; b.interest += Math.max(0, L.paid - L.a); b.loan = null;
  UI.toast({ title: 'Кредит погашен', text: onTime ? `Вовремя! Рейтинг: ${B.ratingName(b.rating)} (${b.rating})` : 'Долг закрыт. Рейтинг немного восстановлен', icon: SG.ico('check', 24) });
  SG.checkAch(); SG.emit('bank');
}
// просрочка: штраф 10%, затем +5% каждые 10 минут (до 6 раз), рейтинг падает, банк забирает половину доходов
setInterval(() => {
  const s = S(); if (!s) return; const b = bk(), L = b.loan; if (!L) return; const now = Date.now();
  if (!L.late && !L.warned && L.until - now < 3 * MIN && L.until > now) { L.warned = 1; SG.save(); UI.toast({ title: 'Скоро срок кредита', text: `Осталось меньше 3 минут — верни ${money(L.due)}, чтобы не было штрафа`, icon: SG.ico('clock', 24), ms: 7000, onClick: () => UI.go('bank') }); }
  if (!L.late && now > L.until) { L.late = 1; L.lateT = now; L.due = Math.round(L.due * 1.1); b.rating = SG.clamp(b.rating - 15, 0, 100); b.late++;
    UI.toast({ title: 'Кредит просрочен!', text: `Штраф 10%. Теперь ${Math.round(B.CUT * 100)}% всех доходов уходит на погашение долга`, icon: SG.ico('info', 24) }); SG.snd.play('err'); SG.save(); SG.emit('bank'); }
  else if (L.late && L.pen < 6 && now > L.lateT + (L.pen + 1) * 10 * MIN) { L.pen++; L.due = Math.round(L.due * 1.05); b.rating = SG.clamp(b.rating - 3, 0, 100); SG.save(); SG.emit('bank'); }
}, 5000);
// деньги кончились — подсказка один раз за пять минут
let hintT = 0;
SG.on('money', () => { if (!S() || !B.broke() || Date.now() - hintT < 5 * MIN || document.querySelector('.os-ov')) return; hintT = Date.now();
  setTimeout(() => UI.toast({ title: 'Деньги закончились?', text: B.helpReady() ? `Забери пособие ${money(B.helpAmt())} или возьми кредит в «Банке»` : 'Можно взять кредит в «Банке» и вернуть его с процентами', icon: SG.ico('coin', 24) }), 900); });

/* ---------- страница ---------- */
const mm = ms => ms <= 0 ? '0:00' : SG.dur(ms);
const ratingBar = r => `<div class="bkr"><div class="bkr-b"><i style="width:${r}%;background:${B.ratingCol(r)}"></i></div><span style="color:${B.ratingCol(r)}">${B.ratingName(r)} · ${r}/100</span></div>`;
PAGES.bank = {
  title: () => 'банк',
  pivots: () => [['loan', 'кредит'], ['dep', 'вклад'], ['log', 'история']],
  body: p => {
    const pv = p.pv || 'loan', b = bk();
    if (pv === 'loan') {
      const L = b.loan, help = B.broke();
      return `<div class="bk-top ts"><div><small class="sub">Кредитный рейтинг</small>${ratingBar(b.rating)}</div><div><small class="sub">Лимит</small><b>${money(B.limit())}</b></div><div><small class="sub">Ставка</small><b>${Math.round(B.rate() * 100)}%</b></div></div>
      ${help ? `<div class="bk-help ts">${SG.ico('shield', 30)}<div class="grow"><b>Пособие для начинающих</b><p class="sub">Нет денег, систем и бесплатных кейсов? Фонд miron1126 TechVerse поможет — ${money(B.helpAmt())} раз в 30 минут, без возврата.</p></div>${B.helpLeft() ? `<span class="sub">через <b data-tm="${b.help + 30 * MIN}">${mm(B.helpLeft())}</b></span>` : `<button class="mbtn acc" data-act="help">Получить ${money(B.helpAmt())}</button>`}</div>` : ''}
      ${L ? `<div class="bk-loan ts${L.late ? ' late' : ''}"><div class="row" style="gap:14px">${SG.ico(L.late ? 'info' : 'contract', 34)}<div class="grow"><small class="sub">${L.late ? 'ПРОСРОЧЕН' : 'Текущий кредит'}</small><div class="bk-due">${money(L.due)}</div><div class="sub">Взято ${money(L.a)} под ${Math.round(L.rate * 100)}% · уже выплачено ${money(L.paid)}</div></div>
          <div class="bk-tm">${L.late ? `<b style="color:#e51400">Просрочка</b><small>${L.pen < 6 ? '+5% через ' + `<b data-tm="${L.lateT + (L.pen + 1) * 10 * MIN}">${mm(L.lateT + (L.pen + 1) * 10 * MIN - Date.now())}</b>` : 'штрафы исчерпаны'}</small>` : `<small>Вернуть до</small><b data-tm="${L.until}">${mm(L.until - Date.now())}</b>`}</div></div>
          <div class="bk-prog"><i style="width:${L.paid / (L.paid + L.due) * 100}%"></i></div>
          ${L.late ? `<p class="bk-warn">Пока долг не погашен, банк забирает ${Math.round(B.CUT * 100)}% всех доходов, а рейтинг падает.</p>` : `<p class="sub">Погасишь в первой половине срока — рейтинг вырастет сильнее.</p>`}
          <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px"><button class="mbtn acc" data-act="repay" data-v="all" ${S().money < 1 ? 'disabled' : ''}>Погасить ${money(Math.min(L.due, S().money))}${S().money < L.due ? ' (всё, что есть)' : ''}</button>${[.25, .5].map(f => { const v = Math.round(L.due * f); return `<button class="mbtn" data-act="repay" data-v="${v}" ${S().money < v ? 'disabled' : ''}>${money(v)}</button>`; }).join('')}</div></div>`
        : `<div class="bk-offers ts">${B.OFFERS.map(o => { const x = B.offer(o.k), lk = o.lvl && S().lvl < o.lvl;
          return `<div class="bk-of${lk ? ' lk' : ''}"><div class="bk-oi">${SG.ico(lk ? 'lock' : o.g, 28)}</div><h3>${o.n}</h3><div class="bk-a">${money(x.a)}</div><div class="sub">Вернуть <b>${money(x.due)}</b> за ${o.min} мин</div><div class="sub">Переплата ${Math.round(x.rate * 100)}%</div>
            ${lk ? `<span class="sub">С ${o.lvl} уровня</span>` : `<button class="mbtn sm acc" data-act="take" data-k="${o.k}">Взять в долг</button>`}</div>`; }).join('')}</div>`}
      <div class="sect ts"><h2>Как это работает</h2><p class="sub">Берёшь деньги сейчас — возвращаешь с процентами до конца срока, частями или сразу. Вовремя погашенный кредит поднимает рейтинг: растёт лимит и падает ставка. Просрочка — штраф 10% и ещё по 5% каждые 10 минут, рейтинг падает, а ${Math.round(B.CUT * 100)}% любого дохода автоматически уходит банку, пока долг не закрыт. Одновременно можно иметь только один кредит.</p>
        <div class="statgrid" style="margin-top:12px"><div class="stat"><span>Кредитов взято</span><b>${b.loans}</b></div><div class="stat"><span>Погашено</span><b>${b.repaid}</b></div><div class="stat"><span>Просрочек</span><b>${b.late}</b></div><div class="stat"><span>Отдано процентов</span><b>${money(b.interest)}</b></div></div></div>`;
    }
    if (pv === 'dep') {
      const d = b.dep, i = B.depInt(), cap = B.depCap(), room = Math.max(0, cap - (d ? d.a + i : 0)), late = b.loan && b.loan.late;
      return `<div class="bk-dep ts"><div class="row" style="gap:16px">${SG.ico('gem', 40)}<div class="grow"><small class="sub">На вкладе</small><div class="bk-due">${money(d ? d.a + i : 0)}</div><div class="sub">${d ? `из них проценты <b class="acc">+${money(i)}</b> · открыт ${mm(Date.now() - d.t)} назад` : 'Вклад не открыт'}</div></div></div>
        <p class="sub" style="margin:10px 0">${Math.round(B.depRate * 100)}% в час, проценты копятся до ${B.depHours} часов (максимум +${Math.round(B.depRate * B.depHours * 100)}%). Первые 10 минут процентов нет. Лимит вклада растёт с уровнем: сейчас ${money(cap)}.</p>
        ${late ? '<p class="bk-warn">С просроченным кредитом пополнять вклад нельзя.</p>' : ''}
        <div class="row" style="gap:8px;flex-wrap:wrap">${[.25, .5, 1].map(f => Math.min(room, Math.round(S().money * f))).map((v, i, a) => a.indexOf(v) !== i ? '' : (f => { `<button class="mbtn ${f === 1 ? 'acc' : ''}" data-act="dep" data-v="${v}" ${v < 1 || late ? 'disabled' : ''}>Положить ${f === 1 ? 'максимум ' : ''}${money(v)}</button>`; })(i === a.length - 1 || a[i + 1] === v ? 1 : 0)).join('')}
        ${d ? `<button class="mbtn" data-act="deptake">Снять всё: ${money(d.a + i)}</button>` : ''}</div></div>
        <div class="statgrid ts" style="margin-top:14px"><div class="stat"><span>Заработано на вкладах</span><b>${money(b.depEarned)}</b></div><div class="stat"><span>Свободный лимит</span><b>${money(room)}</b></div></div>`;
    }
    const L = b.log;
    return L.length ? `<div class="bk-log ts">${L.map(([t, n, w, c]) => `<div class="bkl"><span class="bkl-i ${n > 0 ? 'in' : 'out'}">${SG.ico(n > 0 ? 'download' : 'upload', 16)}</span><div class="grow"><b>${WHY[w] || w}${c > 1 ? ` <small class="sub">×${c}</small>` : ''}</b><small class="sub">${new Date(t).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small></div><b class="${n > 0 ? 'acc' : ''}">${n > 0 ? '+' : '−'}${money(Math.abs(n))}</b></div>`).join('')}</div>` : '<p class="sub ts">Здесь появятся все поступления и траты.</p>';
  },
  mount: node => { const t = setInterval(() => { if (!node.isConnected) { clearInterval(t); return; } let rf = false; $$('[data-tm]', node).forEach(e => { const v = +e.dataset.tm - Date.now(); if (v <= 0) rf = true; e.textContent = mm(v); }); if (rf) UI.refresh(); }, 1000);
    const off = SG.on('bank', () => { if (node.isConnected) UI.refresh(); else off(); }); },
  act: async (a, el) => {
    if (a === 'take') { const o = B.offer(el.dataset.k);
      if (!(await UI.confirm('Взять кредит?', `Получишь ${money(o.a)} сейчас и должен вернуть ${money(o.due)} в течение ${o.min} минут. Просрочка — штраф и списание половины доходов.`, 'Взять'))) return;
      if (B.take(el.dataset.k)) { SG.snd.play('coin'); const r = el.getBoundingClientRect(); SG.fx.sparks(r.left + r.width / 2, r.top, '#ffd24a', 40); UI.toast({ title: 'Кредит выдан', text: `+${money(o.a)} · вернуть ${money(o.due)}`, icon: SG.ico('coin', 24), sound: false }); } UI.refresh(); }
    if (a === 'repay') { const L = bk().loan; if (!L) return; const v = el.dataset.v === 'all' ? L.due : +el.dataset.v; const got = B.repay(v); if (got) { SG.snd.play('buy'); UI.refresh(); } }
    if (a === 'dep') { if (B.depPut(+el.dataset.v)) { SG.snd.play('buy'); UI.refresh(); } }
    if (a === 'deptake') { const v = B.depTake(); if (v) { SG.snd.play('coin'); UI.toast({ title: 'Вклад снят', text: `+${money(v)}`, icon: SG.ico('gem', 24), sound: false }); UI.refresh(); } }
    if (a === 'help') { const v = B.takeHelp(); if (v) { SG.snd.play('jack'); UI.toast({ title: 'Пособие получено', text: `+${money(v)} — удачи!`, icon: SG.ico('shield', 24), sound: false }); UI.refresh(); } }
  }
};

/* ---------- плитка ---------- */
const at = id => TILES.findIndex(t => t.id === id);
TILES.splice(at('wheel'), 0, { g: 'Игра', id: 'bank', sz: 'm', col: '#2d6a4f', lab: 'Банк', page: 'bank',
  f: () => { const L = bk().loan, d = bk().dep;
    if (L) return `<div class="cen" style="flex-direction:column;gap:4px">${SG.ico(L.late ? 'info' : 'contract', 40)}<div class="tline">${L.late ? 'ПРОСРОЧКА' : 'долг'}</div><div class="bigline">${money(L.due)}</div></div>`;
    if (B.helpReady()) return `<div class="cen" style="flex-direction:column;gap:4px">${SG.ico('shield', 44)}<div class="bigline">Пособие!</div></div>`;
    return `<div class="cen" style="flex-direction:column;gap:4px">${SG.ico('coin', 46)}<div class="tline">${d ? 'вклад ' + money(d.a + B.depInt()) : 'кредит до ' + money(B.limit())}</div></div>`; } });
SG.on('bank', () => UI.refreshTile && UI.refreshTile('bank'));
SG.on('money', () => UI.refreshTile && UI.refreshTile('bank'));
})(window.SG);
