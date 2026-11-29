/* miron1126 TechVerse — ежедневный бонус, задания дня, галерея HD-обоев и радио с саундтреком */
'use strict';
(function (SG) {
const { $, $$, esc, money } = SG;
const UI = SG.ui, PAGES = UI.PAGES, TILES = UI.TILES;
const S = () => SG.S;
const A = () => SG.ASSETS || { wall: [], music: [] };

/* ================= день ================= */
const today = () => { const d = new Date(); return `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`; };
const dayNum = s => Math.round(new Date(s).getTime() / 864e5);
const QUESTS = [
  { k: 'opened', n: [3, 6], t: n => `Открой ${n} ${SG.plural(n, ['кейс', 'кейса', 'кейсов'])}`, g: 'box' },
  { k: 'plays', n: [2, 5], t: n => `Оцени ${n} ${SG.plural(n, ['систему', 'системы', 'систем'])} в «Слайдере»`, g: 'slider' },
  { k: 'perf', n: [3, 7], t: n => `Попади в центр слайдера ${n} ${SG.plural(n, ['раз', 'раза', 'раз'])}`, g: 'target' },
  { k: 'sales', n: [3, 7], t: n => `Продай ${n} ${SG.plural(n, ['систему', 'системы', 'систем'])}`, g: 'sell' },
  { k: 'boots', n: [3, 6], t: n => `Запусти ${n} ${SG.plural(n, ['систему', 'системы', 'систем'])}`, g: 'power' },
  { k: 'arcPlays', n: [2, 4], t: n => `Сыграй в аркаде ${n} ${SG.plural(n, ['раз', 'раза', 'раз'])}`, g: 'dice', ok: () => SG.ARC.some(g => SG.arcOpen(g)) },
  { k: 'earned', n: [0, 0], t: n => `Заработай ${money(n)}`, g: 'coin', amount: () => Math.round((800 + S().lvl * 60) / 100) * 100 },
  { k: 'trades', n: [1, 1], t: () => 'Подпиши контракт обмена', g: 'contract', ok: () => S().inv.length >= 5 }
];
SG.dailyRoll = () => {
  const s = S(), D = s.daily, t = today(); if (D.day === t) return;
  if (D.got && dayNum(t) - dayNum(D.got) > 1) D.streak = 0;
  const pool = QUESTS.filter(q => !q.ok || q.ok()).sort(() => Math.random() - .5).slice(0, 3);
  D.day = t; D.qd = {}; D.all = 0;
  D.q = pool.map(q => ({ k: q.k, n: q.amount ? q.amount() : SG.randi(q.n[0], q.n[1]), b: s.st[q.k] || 0 }));
  SG.save(); SG.emit('daily');
};
SG.questProg = q => Math.min(q.n, Math.max(0, (S().st[q.k] || 0) - q.b));
SG.questRw = () => ({ m: 300 + S().lvl * 30, x: 60 + S().lvl * 4 });
SG.bonusRw = day => { const k = 1 + S().lvl / 60; return { m: Math.round([250, 350, 450, 600, 750, 900, 1500][day - 1] * k / 10) * 10, c: day === 7 ? 'prem' : day === 4 ? 'base' : null }; };
SG.bonusReady = () => S().daily.got !== today();
SG.claimBonus = () => {
  const D = S().daily; if (!SG.bonusReady()) return null;
  D.streak = D.streak % 7 + 1; D.got = today(); const r = SG.bonusRw(D.streak);
  SG.addMoney(r.m, 'daily'); if (r.c) S().free[r.c] = (S().free[r.c] || 0) + 1; SG.addXP(30 + D.streak * 10); SG.save(); return r;
};
SG.claimQuest = i => {
  const D = S().daily, q = D.q[i]; if (!q || D.qd[i] || SG.questProg(q) < q.n) return null;
  D.qd[i] = 1; const r = SG.questRw(); SG.addMoney(r.m, 'quest'); SG.addXP(r.x);
  if (!D.all && D.q.every((_, j) => D.qd[j])) { D.all = 1; S().free.base = (S().free.base || 0) + 1; SG.addXP(100); r.all = 1; }
  SG.save(); return r;
};
SG.questsReady = () => { const D = S().daily; return D.q.filter((q, i) => !D.qd[i] && SG.questProg(q) >= q.n).length; };
setInterval(() => { if (S()) SG.dailyRoll(); }, 60000);

/* ================= радио ================= */
const R = SG.radio = {
  au: null, i: 0, playing: false,
  list: () => A().music || [],
  el() { if (!this.au) { this.au = new Audio(); this.au.preload = 'none'; this.au.addEventListener('ended', () => this.next()); this.au.addEventListener('timeupdate', () => SG.emit('radio-t')); this.vol(); } return this.au; },
  vol() { if (this.au) this.au.volume = S().set.sound ? Math.min(1, S().set.vol * .6) : 0; },
  load(i) { const l = this.list(); if (!l.length) return; this.i = (i + l.length) % l.length; S().set.radioT = this.i; this.el().src = `assets/music/${l[this.i].id}.mp3`; },
  play(i) { if (!this.list().length) return; if (i != null || !this.au || !this.au.src) this.load(i != null ? i : S().set.radioT || 0); this.playing = true; this.el().play().catch(() => { this.playing = false; SG.emit('radio'); }); SG.emit('radio'); },
  pause() { this.playing = false; if (this.au) this.au.pause(); SG.emit('radio'); },
  toggle() { this.playing ? this.pause() : this.play(); },
  next() { this.play(this.i + 1); }, prev() { this.play(this.i - 1); },
  cur() { return this.list()[this.i]; }
};
// фоновая музыка игры: если есть саундтрек — играет он вместо встроенного чиптюна
if (R.list().length) {
  SG.music.start = () => { SG.music.on = true; R.play(); };
  SG.music.stop = () => { SG.music.on = false; R.pause(); };
}
const setVol = SG.snd.setVol.bind(SG.snd); SG.snd.setVol = () => { setVol(); R.vol(); };
let wasPlaying = false;
document.addEventListener('visibilitychange', () => { if (document.hidden) { wasPlaying = R.playing; if (R.playing) { R.au.pause(); } } else if (wasPlaying && R.au) R.au.play().catch(() => {}); });
const fmtT = s => isFinite(s) ? Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0') : '0:00';
const cover = (tr, sz) => { const h = SG.hash(tr.id) % 360; return `<div class="rcov" style="width:${sz}px;height:${sz}px;background:linear-gradient(135deg,hsl(${h},70%,45%),hsl(${(h + 70) % 360},70%,25%))">${SG.ico('music', sz * .42)}</div>`; };

/* ================= страницы ================= */
PAGES.daily = {
  title: () => 'ежедневно',
  body: () => {
    SG.dailyRoll(); const D = S().daily, ready = SG.bonusReady(), next = ready ? D.streak % 7 + 1 : D.streak;
    const left = new Date(); left.setHours(24, 0, 0, 0);
    return `<div class="sect ts"><h2>Бонус за вход</h2><p class="sub">Заходи каждый день: награда растёт до 7-го дня, на 4-й — бесплатный кейс, на 7-й — премиум кейс. Пропуск дня сбрасывает серию.</p>
      <div class="dstreak">${[1, 2, 3, 4, 5, 6, 7].map(d => { const r = SG.bonusRw(d), got = d <= D.streak && !(ready && D.streak === 7); const now = ready && d === next;
        return `<div class="dday${got ? ' got' : ''}${now ? ' now' : ''}"><small>День ${d}</small>${SG.ico(r.c ? 'box' : 'coin', 26)}<b>${money(r.m)}</b>${r.c ? `<span>+ ${r.c === 'prem' ? 'премиум' : 'базовый'} кейс</span>` : ''}</div>`; }).join('')}</div>
      ${ready ? `<button class="mbtn acc" data-act="bonus">${SG.ico('star', 18)} Забрать бонус дня ${next}</button>` : `<p class="sub">Следующий бонус через <b data-dl>${SG.dur(left - Date.now())}</b></p>`}</div>
    <div class="sect ts"><h2>Задания дня</h2><p class="sub">Три задания на сегодня. За каждое — ${money(SG.questRw().m)} и ${SG.questRw().x} XP, за все три — ещё базовый кейс.</p>
      <div class="quests">${D.q.map((q, i) => { const Q = QUESTS.find(x => x.k === q.k), p = SG.questProg(q), done = D.qd[i];
        return `<div class="qst${done ? ' done' : ''}"><div class="qi">${SG.ico(done ? 'check' : Q.g, 26)}</div><div class="grow"><b>${Q.t(q.n)}</b><div class="qbar"><i style="width:${p / q.n * 100}%"></i></div><small>${q.k === 'earned' ? money(p) + ' / ' + money(q.n) : p + ' / ' + q.n}</small></div>
          ${done ? '<span class="acc">Готово</span>' : p >= q.n ? `<button class="mbtn sm acc" data-act="quest" data-i="${i}">Забрать</button>` : ''}</div>`; }).join('')}</div>
      ${D.all ? '<p class="acc" style="margin-top:10px">Все задания выполнены — новые завтра!</p>' : ''}</div>`;
  },
  mount: () => { const t = setInterval(() => { const e = $('[data-dl]'); if (!e) { clearInterval(t); return; } const l = new Date(); l.setHours(24, 0, 0, 0); e.textContent = SG.dur(l - Date.now()); if (l - Date.now() < 1000) UI.refresh(); }, 1000); },
  act: (a, el) => {
    if (a === 'bonus') { const r = SG.claimBonus(); if (!r) return; SG.snd.play('jack'); const b = el.getBoundingClientRect(); SG.fx.confetti(b.left + b.width / 2, b.top, ['#ffd24a', '#1ba1e2'], 120);
      UI.toast({ title: 'Бонус дня ' + S().daily.streak, text: `+${money(r.m)}${r.c ? ' и бесплатный кейс' : ''}`, icon: SG.ico('star', 24), sound: false }); UI.refresh(); }
    if (a === 'quest') { const r = SG.claimQuest(+el.dataset.i); if (!r) return; SG.snd.play('coin'); const b = el.getBoundingClientRect(); SG.fx.coins && SG.fx.coins(b.left, b.top); SG.fx.sparks(b.left + b.width / 2, b.top + b.height / 2, '#ffd24a', 30);
      UI.toast({ title: r.all ? 'Все задания дня!' : 'Задание выполнено', text: `+${money(r.m)} · +${r.x} XP${r.all ? ' · бесплатный базовый кейс' : ''}`, icon: SG.ico('check', 24), sound: false }); UI.refresh(); }
  }
};

SG.wallLvl = i => 1 + Math.floor(i * 1.3);
PAGES.gallery = {
  title: () => 'обои',
  body: () => { const W = A().wall; if (!W.length) return '<p class="sub ts">HD-обои не входят в эту сборку. Они есть в программе для Windows, в APK и в полной веб-версии.</p>';
    const open = W.filter((_, i) => S().lvl >= SG.wallLvl(i)).length;
    return `<p class="sub ts" style="margin-bottom:14px">${W.length} обоев в разрешении Full HD${SG.PLATFORM === 'desktop' ? ' и 4K' : ''}. Новые открываются с уровнем: у тебя ${open} из ${W.length}. Эти же обои стоят на рабочих столах современных систем в игре. Любые можно поставить фоном «Пуска».</p>
      <div class="wgal">${W.map((w, i) => { const lk = S().lvl < SG.wallLvl(i);
        return `<button class="wgt ts${lk ? ' lock' : ''}${S().set.bg === w.id ? ' on' : ''}" data-act="${lk ? 'wlock' : 'wopen'}" data-id="${w.id}" style="background-image:url('assets/wall/thumb/${w.id}.jpg')">${lk ? `<span>${SG.ico('lock', 22)} ур. ${SG.wallLvl(i)}</span>` : `<small>${esc(w.n)}</small>`}</button>`; }).join('')}</div>`; },
  appbar: () => S().set.bg ? `<button class="abtn" data-act="nobg">${SG.ico('close', 22)}<span>убрать фон</span></button>` : '',
  act: async (a, el) => {
    if (a === 'wlock') { UI.toast({ title: 'Пока закрыто', text: 'Эти обои откроются на более высоком уровне', icon: SG.ico('lock', 24) }); return; }
    if (a === 'nobg') { S().set.bg = ''; UI.applySet(); SG.save(); UI.refresh(); return; }
    if (a !== 'wopen') return; const w = A().wall.find(x => x.id === el.dataset.id);
    const big = SG.PLATFORM === 'desktop' && w.k4 && A().k4 ? '4k' : 'hd';
    const v = await UI.dialog({ title: w.n, html: `<img class="wbig" src="assets/wall/${big}/${w.id}.jpg" alt="">`, buttons: [{ t: 'Фон «Пуска»', v: 'bg', prim: 1 }, { t: 'Закрыть', v: null }] });
    if (v === 'bg') { S().set.bg = w.id; UI.applySet(); SG.save(); UI.refresh(); SG.snd.play('buy'); }
  }
};

PAGES.radio = {
  title: () => 'радио',
  body: () => { const L = R.list(); if (!L.length) return '<p class="sub ts">Саундтрек не входит в эту сборку — играет встроенная музыка.</p>';
    const c = R.cur() || L[S().set.radioT || 0] || L[0];
    return `<div class="rnow ts">${cover(c, 180)}<div class="grow"><small class="sub">СЕЙЧАС ${R.playing ? 'ИГРАЕТ' : 'НА ПАУЗЕ'}</small><h2>${esc(c.n)}</h2><p class="sub">System Generator OST · ${c.bpm} BPM</p>
      <div class="rprog" data-act="seek"><i></i></div><div class="rtime"><span data-rt>0:00</span><span>${fmtT(c.dur)}</span></div>
      <div class="row rctl"><button class="rbtn" data-act="prev" aria-label="Назад">${SG.ico('prev', 26)}</button><button class="rbtn big" data-act="toggle" aria-label="Пауза">${SG.ico(R.playing ? 'pause' : 'playb', 34)}</button><button class="rbtn" data-act="next" aria-label="Далее">${SG.ico('next', 26)}</button></div></div></div>
      <div class="rlist ts">${L.map((t, i) => `<button class="rtr${i === R.i && R.au && R.au.src ? ' on' : ''}" data-act="play" data-i="${i}"><span class="n">${i + 1}</span>${cover(t, 40)}<b>${esc(t.n)}</b><span class="sub">${fmtT(t.dur)}</span></button>`).join('')}</div>
      <p class="sub ts" style="margin-top:12px">Вся музыка синтезирована специально для игры. Громкость — в настройках звука.</p>`; },
  mount: node => { const upd = () => { const a = R.au, p = $('.rprog i', node), t = $('[data-rt]', node); if (!a || !p) return; p.style.width = (a.currentTime / (a.duration || 1) * 100) + '%'; t.textContent = fmtT(a.currentTime); };
    upd(); const off = SG.on('radio-t', upd), off2 = SG.on('radio', () => { if (UI.cur && UI.cur.name === 'radio') UI.refresh(); }); const o = new MutationObserver(() => { if (!node.isConnected) { off(); off2(); o.disconnect(); } }); o.observe(document.body, { childList: true, subtree: true }); },
  act: (a, el, e) => {
    SG.snd.init();
    if (a === 'toggle') { R.toggle(); S().set.music = R.playing; SG.music.on = R.playing; SG.save(); }
    if (a === 'next') { R.next(); S().set.music = true; SG.save(); } if (a === 'prev') { R.prev(); S().set.music = true; SG.save(); }
    if (a === 'play') { R.play(+el.dataset.i); S().set.music = true; SG.music.on = true; SG.save(); }
    if (a === 'seek' && R.au && R.au.duration) { const r = el.getBoundingClientRect(); R.au.currentTime = (e.clientX - r.left) / r.width * R.au.duration; }
  }
};

/* ================= плитки ================= */
const at = id => TILES.findIndex(t => t.id === id);
TILES.splice(at('arcade'), 0, { g: 'Игра', id: 'daily', sz: 'm', col: '#e3a21a', lab: 'Ежедневно', page: 'daily',
  f: () => { SG.dailyRoll(); const q = SG.questsReady(), D = S().daily, done = D.q.filter((_, i) => D.qd[i]).length;
    return SG.bonusReady() ? `<div class="cen" style="flex-direction:column;gap:6px">${SG.ico('star', 46)}<div class="bigline">Бонус готов!</div></div>` : `<div class="cen" style="flex-direction:column;gap:6px">${SG.ico('calendar', 46)}<div class="bigline">Задания ${done}/3</div>${q ? '<div class="tline">есть награда!</div>' : ''}</div>`; } });
TILES.push({ g: 'Медиа', id: 'radio', sz: 'w', col: '#c1004f', lab: 'Радио', page: 'radio', f: () => { const c = R.cur() || R.list()[S().set.radioT || 0];
  return c ? `<div class="row" style="height:100%;gap:14px">${cover(c, 76)}<div><div class="tline">${R.playing ? 'Сейчас играет' : 'Саундтрек игры'}</div><div class="bigline">${esc(c.n)}</div>${R.playing ? '<div class="eq"><i></i><i></i><i></i><i></i></div>' : `<div class="tline">${R.list().length} треков</div>`}</div></div>` : `<div class="cen">${SG.ico('music', 54)}</div>`; } });
TILES.push({ g: 'Медиа', id: 'gallery', sz: 'm', col: '#1b6ac9', lab: 'Обои', page: 'gallery', f: () => { const W = A().wall; const w = W.length ? W[(Date.now() / 3e5 | 0) % Math.min(W.length, W.filter((_, i) => S().lvl >= SG.wallLvl(i)).length || 1)] : null;
  return w ? `<div class="tbg" style="background-image:url('assets/wall/thumb/${w.id}.jpg')"></div><div class="tcount" style="font-size:20px;top:8px">${W.length}</div>` : `<div class="cen">${SG.ico('photo', 54)}</div>`; } });
SG.on('radio', () => UI.refreshTile && UI.refreshTile('radio'));
})(window.SG);
