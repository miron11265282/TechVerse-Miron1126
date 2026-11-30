/* miron1126 TechVerse — Перерождение 2: «Мир устройств» (телефоны 1876–2026) в стиле Fluent Design.
 * Своя экономика (деньги, уровни, кейсы, улучшения), свои игры оценки, свой интерфейс. Прогресс мира систем сохраняется. */
'use strict';
(function (SG) {
const { $, $$, esc, money } = SG;
const UI = SG.ui, W2 = SG.W2, S = () => SG.S;
const R = r => W2.RAR[r];
W2.UNLOCK = 200000;

/* ================= состояние ================= */
W2.st = () => { const s = S(); if (!s.w2) s.w2 = {}; const w = s.w2;
  const d = { on: 0, money: 1500, xp: 0, lvl: 1, inv: [], uid: 1, seen: {}, best: {}, free: { desk: 2 }, up: {}, pity: { e: 0, l: 0 }, st: { opened: 0, sales: 0, plays: 0, earned: 0, top: 0 }, evPick: 'dial', dockT: Date.now() };
  for (const k in d) if (w[k] === undefined) w[k] = d[k]; W2.UPG.forEach(u => { if (w.up[u.id] == null) w.up[u.id] = 0; }); return w; };
W2.xpNeed = l => 250 + 90 * l;
W2.MAX = 60;
W2.title = l => [[1, 'Связист'], [5, 'Телефонист'], [10, 'Мастер связи'], [15, 'Коллекционер'], [20, 'Ретро-инженер'], [30, 'Хранитель эпох'], [40, 'Архивариус связи'], [50, 'Легенда сети'], [60, 'Повелитель устройств']].filter(t => l >= t[0]).pop()[1];
W2.emit = () => SG.emit('w2');
W2.addXP = n => { const w = W2.st(); w.xp += Math.round(n * (SG.isHard && SG.isHard() ? 1.3 : 1)); const ups = [];
  while (w.lvl < W2.MAX && w.xp >= W2.xpNeed(w.lvl)) { w.xp -= W2.xpNeed(w.lvl); w.lvl++; const m = 500 + 160 * w.lvl; w.money += m; if (w.lvl % 5 === 0) w.free.desk = (w.free.desk || 0) + 1; ups.push({ lvl: w.lvl, m }); }
  ups.forEach(u => { SG.snd.play('level'); SG.fx.confetti(innerWidth / 2, innerHeight / 3, ['#0078d4', '#ffd24a', '#fff'], 110); UI.toast({ title: 'Мир устройств: уровень ' + u.lvl, text: `+${money(u.m)} · ${W2.title(u.lvl)}`, icon: SG.ico('level', 24), color: '#0078d4', sound: false });
    const c = W2.CASES.find(x => x.lvl === u.lvl); if (c) setTimeout(() => UI.toast({ title: 'Открыт кейс: ' + c.n, text: c.d, icon: SG.ico('box', 24), color: '#0078d4' }), 1500); const g = W2.GAMES.find(x => x.lvl === u.lvl); if (g) setTimeout(() => UI.toast({ title: 'Новый тест: ' + g.n, text: g.d, icon: SG.ico(g.g, 24), color: '#0078d4' }), 2800); });
  SG.checkAch(); SG.save(); W2.emit(); };
W2.addMoney = (n, why) => { const w = W2.st(); w.money = Math.round(w.money + n); if (n > 0 && why !== 'refund') w.st.earned += n; SG.save(); W2.emit(); };
W2.spend = n => { const w = W2.st(); if (w.money < n) return false; w.money -= n; SG.save(); W2.emit(); return true; };
W2.newInst = (id, ed) => { const w = W2.st(); return { u: w.uid++, id, ed, t: Date.now(), sn: 'SN' + SG.randi(100000, 999999) }; };
W2.baseVal = x => R(W2.BYID[x.id].r).base * W2.ED[x.ed].m;
W2.rollEd = () => { const r = W2.st().up.rest, w = Object.keys(W2.ED).map(k => ({ k, w: W2.ED[k].w * (k === 'box' ? 1 + r * .25 : k === 'sealed' ? 1 + r * .4 : k === 'proto' ? 1 + r * .3 : 1) })); return w[SG.wpick(w)].k; };
W2.pool = c => c._pool || (c._pool = W2.ITEMS.filter(c.pool));
W2.odds = c => { const pool = W2.pool(c), have = new Set(pool.map(i => i.r)), luck = W2.st().up.cat, o = {}; let t = 0;
  W2.ORDER.forEach(r => { if (c.odds[r] && have.has(r)) { o[r] = c.odds[r] * (1 + luck * .05 * R(r).lvl); t += o[r]; } }); for (const r in o) o[r] = o[r] / t * 100; return o; };
W2.locked = c => W2.st().lvl < c.lvl;
W2.roll = c => { const w = W2.st(), o = W2.odds(c), lv = r => R(r).lvl; let arr = Object.keys(o).map(r => ({ r, w: o[r] }));
  if (o.l && w.pity.l >= 149) arr = arr.filter(x => lv(x.r) >= 4); else if (o.e && w.pity.e >= 29) arr = arr.filter(x => lv(x.r) >= 3);
  const r = arr[SG.wpick(arr)].r; if (o.e) w.pity.e = lv(r) >= 3 ? 0 : w.pity.e + 1; if (o.l) w.pity.l = lv(r) >= 4 ? 0 : w.pity.l + 1;
  return SG.pick(W2.pool(c).filter(i => i.r === r)); };
W2.open = cid => { const c = W2.CASE[cid], w = W2.st(); if (!c || W2.locked(c)) return null; let free = false;
  if ((w.free[cid] || 0) > 0) { w.free[cid]--; free = true; } else if (!W2.spend(c.price)) return null;
  const it = W2.roll(c), x = W2.newInst(it.id, W2.rollEd()); const isNew = !w.seen[it.id]; w.seen[it.id] = (w.seen[it.id] || 0) + 1; x.isNew = isNew; w.inv.push(x); w.st.opened++;
  W2.addXP(Math.max(6, Math.round(c.price / 40))); SG.checkAch(); SG.save(); return { x, free }; };
// спрос: каждый день свой множитель на каждый вид устройств
W2.demand = kind => { const d = new Date(), r = SG.rng(d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate() + SG.hash(kind) % 97); return Math.round((1 + r() * .25) * 100) / 100; }; // спрос только повышает цену (×1,00…×1,25)
W2.price = x => { const it = W2.BYID[x.id]; return Math.round((x.val != null ? x.val : W2.baseVal(x) * .65) * (1 + .05 * W2.st().up.shop) * W2.demand(it.kind) * (SG.rebSale ? SG.rebSale() : 1)); };
W2.sell = u => { const w = W2.st(), i = w.inv.findIndex(x => x.u === u); if (i < 0) return 0; const x = w.inv[i], p = W2.price(x); w.inv.splice(i, 1); w.st.sales++; w.st.top = Math.max(w.st.top, p); w.best[x.id] = Math.max(w.best[x.id] || 0, p);
  W2.addMoney(p, 'sale'); W2.addXP(Math.min(80, Math.round(p / 150))); return p; };
W2.finish = (x, q, gid) => { const ant = W2.st().up.ant, m = Math.round((1 + 2.2 * Math.pow(Math.max(0, Math.min(1, q)), 1.15)) * 100) / 100;
  x.m = m; x.q = Math.round(q * 100); x.g = gid; x.val = Math.round(W2.baseVal(x) * m); const w = W2.st(); w.st.plays++; W2.addXP(12 + Math.round(q * 30)); SG.save(); return m; };
W2.upCost = id => { const u = W2.UPGM[id], l = W2.st().up[id]; return l >= u.max ? null : u.cost[l]; };
W2.buyUp = id => { const c = W2.upCost(id); if (c == null || !W2.spend(c)) return false; W2.st().up[id]++; W2.addXP(40); return true; };
// док-станция: пассивный доход
setInterval(() => { const s = S(); if (!s || !s.w2 || !s.w2.on) return; const w = W2.st(), lv = w.up.dock; const now = Date.now(); if (!lv) { w.dockT = now; return; }
  const h = Math.min(8, (now - (w.dockT || now)) / 3600e3); if (h < 1 / 60) return; const val = w.inv.filter(x => x.val != null).reduce((a, x) => a + x.val, 0), inc = Math.round(val * .012 * lv * h);
  w.dockT = now; if (inc > 0) { W2.addMoney(inc, 'dock'); } }, 60000);

/* ================= звуки устройств ================= */
const X = SG.sysSnd, H = X.hz;
W2.snd = {
  ring(it) { if (!SG.snd.ok()) return; const c = SG.snd.ctx, y = it.year;
    if (y < 1985) { for (let k = 0; k < 2; k++) for (let i = 0; i < 18; i++) { const t = k * 1.4 + i * .045; X.note(i % 2 ? 1180 : 940, { at: t, d: .05, v: .045, type: 'square', cut: 4000, wet: .25 }); } return; }
    if (y < 1998) { for (let k = 0; k < 3; k++) { X.beep(1300, k * .5, .12); X.beep(1300, k * .5 + .15, .12); } return; }
    const st = W2.BRAND[it.brand].s; this.jingle(st, it, .2); },
  dial() { if (!SG.snd.ok()) return; X.note(425, { d: 1.6, v: .04, type: 'sine', wet: 0 }); },
  click() { SG.snd.noise(.02, .08, 3000, 0, 2); },
  jingle(st, it, at = 0) { const r = SG.rngFor(it.id), b = 72 + Math.floor(r() * 5);
    const motif = { bell: [0, 4, 0, 4], chime: [0, 7, 12], hello: [0, 4, 7, 12, 7], tune: [0, 2, 4, 7, 4, 9], bright: [0, 7, 12, 16], soft: [0, 5, 9, 12], click: [12, 12], luxe: [0, 4, 7, 11, 14] }[st] || [0, 7, 12];
    motif.forEach((s, i) => { if (st === 'tune' || st === 'click') X.note(H(b + s), { at: at + i * .14, d: .13, v: .04, type: 'square', cut: 5000, wet: .2 }); else if (st === 'bell' || st === 'luxe') X.fbell(H(b + s), at + i * .18, .03, 2.2, (i - 1) * .3); else X.ep(H(b + s), at + i * .12, .04, 1.6, (i - 1.5) * .3); }); },
  boot(it) { const st = W2.BRAND[it.brand].s; if (it.year < 1990) { this.click(); return; } X.whoosh && it.year >= 2008 && X.whoosh(0, .8, .025, 400, 4000); this.jingle(st, it, .1); }
};

/* ================= игры оценки ================= */
W2.GAMES = [
  { id: 'dial', n: 'Дисковый набор', lvl: 1, g: 'phone', d: 'Набери номер на диске как можно быстрее и без ошибок' },
  { id: 'signal', n: 'Поймай сеть', lvl: 4, g: 'signal', d: 'Поворачивай антенну за вышкой и держи максимум делений' },
  { id: 't9', n: 'SMS на T9', lvl: 8, g: 'keyboard', d: 'Набери сообщение на кнопочной клавиатуре с мультитапом' },
  { id: 'ring', n: 'Мелодия звонка', lvl: 13, g: 'music', d: 'Повтори мелодию на клавишах телефона' },
  { id: 'pixels', n: 'Битые пиксели', lvl: 18, g: 'target', d: 'Лови вспыхивающие битые пиксели на экране' }
];
W2.gameOpen = g => W2.st().lvl >= g.lvl;
const ease = () => 1 + W2.st().up.ant * .1;
const GAME = {};
// 1. дисковый набор
GAME.dial = (box, done) => {
  const num = String(SG.randi(1000, 9999)) + String(SG.randi(0, 9)), T = 16 * ease();
  box.innerHTML = `<div class="g2-top"><span>Набери:</span><b class="g2-num">${num.split('').map(d => `<i>${d}</i>`).join('')}</b><span class="g2-t"></span></div><svg class="g2-dial" viewBox="0 0 200 200"><circle cx="100" cy="100" r="96" fill="#e8e4d8" stroke="#8a7a5a" stroke-width="3"/><g class="rot">${[...Array(10)].map((_, i) => { const a = (-60 - i * 28) * Math.PI / 180; return `<g data-d="${(i + 1) % 10}"><circle cx="${100 + Math.cos(a) * 70}" cy="${100 + Math.sin(a) * 70}" r="16" fill="#2a2a2a"/><text x="${100 + Math.cos(a) * 70}" y="${100 + Math.sin(a) * 70 + 6}" text-anchor="middle" font-size="18" font-weight="700" fill="#fff">${(i + 1) % 10}</text></g>`; }).join('')}</g><circle cx="100" cy="100" r="34" fill="#c8a050"/><path d="M160 150l22 16" stroke="#555" stroke-width="6" stroke-linecap="round"/></svg>`;
  let pos = 0, err = 0, busy = false, t0 = performance.now(), dead = false; const rot = $('.rot', box), tEl = $('.g2-t', box);
  const tick = () => { if (dead) return; const left = T - (performance.now() - t0) / 1000; tEl.textContent = Math.max(0, left).toFixed(1) + ' с'; if (left <= 0) end(); else requestAnimationFrame(tick); }; tick();
  const end = () => { if (dead) return; dead = true; const tUsed = (performance.now() - t0) / 1000; const q = (pos / num.length) * Math.max(.2, 1 - err * .18) * Math.min(1, .55 + (T - tUsed) / T); done(q, `Набрано ${pos}/${num.length}, ошибок ${err}`); };
  $$('[data-d]', box).forEach(g => g.addEventListener('pointerdown', () => { if (busy || dead) return; const d = +g.dataset.d, ang = ((d || 10)) * 28 + 20; busy = true; W2.snd.click();
    rot.style.transition = `transform ${.12 + ang / 900}s ease-in`; rot.style.transform = `rotate(${ang}deg)`;
    setTimeout(() => { rot.style.transition = `transform ${.25 + ang / 600}s ease-out`; rot.style.transform = 'rotate(0)'; for (let i = 0; i < (d || 10); i++) setTimeout(() => W2.snd.click(), i * 50);
      setTimeout(() => { busy = false; if (String(d) === num[pos]) { $$('.g2-num i', box)[pos].classList.add('ok'); pos++; if (pos >= num.length) end(); } else { err++; SG.snd.play('err'); box.classList.remove('shk'); void box.offsetWidth; box.classList.add('shk'); } }, (.25 + ang / 600) * 1000); }, (.12 + ang / 900) * 1000); }));
  return () => { dead = true; };
};
// 2. поймай сеть
GAME.signal = (box, done) => {
  box.innerHTML = `<div class="g2-top"><span>Держи максимум делений</span><span class="g2-t"></span></div><canvas class="g2-cv" width="360" height="300"></canvas><div class="g2-hint">Тащи мышью/пальцем по кругу или жми ← →</div>`;
  const cv = $('canvas', box), cx = cv.getContext('2d'), T = 12; let a = 0, ta = Math.random() * 6.28, tv = .8, sum = 0, n = 0, dead = false, keys = {}, t0 = performance.now(), last = t0;
  const set = e => { const r = cv.getBoundingClientRect(); a = Math.atan2((e.clientY - r.top) / r.height * 300 - 160, (e.clientX - r.left) / r.width * 360 - 180); };
  cv.addEventListener('pointerdown', e => { set(e); cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointermove', e => { if (e.buttons) set(e); });
  const kd = e => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { keys[e.key] = 1; e.preventDefault(); } }, ku = e => keys[e.key] = 0; addEventListener('keydown', kd); addEventListener('keyup', ku);
  const f = t => { if (dead) return; const dt = Math.min(.05, (t - last) / 1000); last = t; const el = (t - t0) / 1000;
    if (keys.ArrowLeft) a -= 2.4 * dt; if (keys.ArrowRight) a += 2.4 * dt; tv += (Math.random() - .5) * 2 * dt; tv = Math.max(-1.6, Math.min(1.6, tv)); ta += tv * dt / ease();
    const diff = Math.abs(Math.atan2(Math.sin(ta - a), Math.cos(ta - a))), bars = Math.max(0, Math.round(5 * (1 - diff / 1.2) * ease()));
    const b5 = Math.min(5, bars); sum += b5 / 5; n++;
    cx.clearRect(0, 0, 360, 300); cx.fillStyle = '#0b1a2a'; cx.fillRect(0, 0, 360, 300); cx.strokeStyle = '#ffffff18'; [40, 80, 120].forEach(r => { cx.beginPath(); cx.arc(180, 160, r, 0, 7); cx.stroke(); });
    const tx = 180 + Math.cos(ta) * 120, ty = 160 + Math.sin(ta) * 120; cx.fillStyle = '#ffd24a'; cx.beginPath(); cx.moveTo(tx, ty - 14); cx.lineTo(tx - 8, ty + 10); cx.lineTo(tx + 8, ty + 10); cx.fill(); for (let i = 1; i < 4; i++) { cx.strokeStyle = `rgba(255,210,74,${.5 - i * .12})`; cx.beginPath(); cx.arc(tx, ty - 10, i * 8 + (el * 20 % 8), -2.4, -.7); cx.stroke(); }
    cx.save(); cx.translate(180, 160); cx.rotate(a); cx.fillStyle = '#d0d6e2'; cx.fillRect(-10, -16, 34, 32); cx.fillStyle = '#0078d4'; cx.fillRect(24, -3, 46, 6); cx.restore();
    for (let i = 0; i < 5; i++) { cx.fillStyle = i < b5 ? '#2ed069' : '#ffffff22'; cx.fillRect(14 + i * 12, 40 - i * 6, 8, 10 + i * 6); }
    $('.g2-t', box).textContent = Math.max(0, T - el).toFixed(1) + ' с';
    if (el >= T) { dead = true; done(Math.min(1, (sum / n) * 1.12), `Средний сигнал: ${Math.round(sum / n * 5 * 10) / 10} из 5`); return; } requestAnimationFrame(f); };
  requestAnimationFrame(f);
  return () => { dead = true; removeEventListener('keydown', kd); removeEventListener('keyup', ku); };
};
// 3. SMS на T9 (мультитап)
GAME.t9 = (box, done) => {
  const K = { 2: 'ABC', 3: 'DEF', 4: 'GHI', 5: 'JKL', 6: 'MNO', 7: 'PQRS', 8: 'TUV', 9: 'WXYZ', 0: ' ' }, WORDS = ['HELLO', 'CALL ME', 'NOKIA', 'SMS OK', 'GOOD NIGHT', 'WHERE R U', 'LOL', 'SEE YOU', 'SNAKE II', 'HAPPY NY'];
  const word = SG.pick(WORDS), T = (word.length * 2.3 + 4) * ease(); let txt = '', cur = null, cnt = 0, timer = 0, err = 0, dead = false, t0 = performance.now();
  box.innerHTML = `<div class="g2-top"><span>Набери:</span><b class="g2-word">${word}</b><span class="g2-t"></span></div><div class="g2-lcd"><span class="g2-txt"></span><i>_</i></div><div class="g2-keys">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '*', 0, '#'].map(k => `<button data-k="${k}"><b>${k}</b><small>${K[k] ? (k === 0 ? '␣' : K[k]) : k === 1 ? '.,' : ''}</small></button>`).join('')}</div><div class="g2-hint">Жми клавишу несколько раз, чтобы выбрать букву. «#» — стереть. Цифры на клавиатуре тоже работают.</div>`;
  const out = $('.g2-txt', box), show = () => { out.textContent = txt + (cur != null ? K[cur][cnt % K[cur].length] : ''); };
  const commit = () => { if (cur == null) return; const ch = K[cur][cnt % K[cur].length]; txt += ch; if (word[txt.length - 1] !== ch) err++; cur = null; cnt = 0; show(); if (txt === word) end(); };
  const press = k => { if (dead) return; W2.snd.click(); SG.sysSnd.beep(900 + (+k || 10) * 40, 0, .05); clearTimeout(timer);
    if (k === '#') { commit(); txt = txt.slice(0, -1); show(); return; } if (!K[k]) return; if (cur != null && cur !== k) commit(); if (cur === k) cnt++; else { cur = k; cnt = 0; } show(); timer = setTimeout(() => { commit(); }, 900); };
  const end = () => { if (dead) return; dead = true; clearTimeout(timer); const used = (performance.now() - t0) / 1000, ok = [...word].filter((c, i) => txt[i] === c).length / word.length; done(ok * Math.max(.3, 1 - err * .08) * Math.min(1, .6 + (T - used) / T * .6), `Совпало ${Math.round(ok * 100)}%, ошибок ${err}`); };
  $$('[data-k]', box).forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); press(isNaN(b.dataset.k) ? b.dataset.k : +b.dataset.k); }));
  const kd = e => { if (/^[0-9#]$/.test(e.key)) { press(e.key === '#' ? '#' : +e.key); e.preventDefault(); } if (e.key === 'Backspace') { press('#'); e.preventDefault(); } }; addEventListener('keydown', kd);
  const tick = () => { if (dead) return; const l = T - (performance.now() - t0) / 1000; $('.g2-t', box).textContent = Math.max(0, l).toFixed(1) + ' с'; if (l <= 0) end(); else requestAnimationFrame(tick); }; tick();
  return () => { dead = true; clearTimeout(timer); removeEventListener('keydown', kd); };
};
// 4. мелодия звонка
GAME.ring = (box, done) => {
  const notes = { 1: 72, 2: 74, 3: 76, 4: 77, 5: 79, 6: 81, 7: 83, 8: 84, 9: 86 }; let round = 0, seq = [], pos = 0, got = 0, total = 0, dead = false, listen = false;
  box.innerHTML = `<div class="g2-top"><span class="g2-st">Слушай…</span><span class="g2-t"></span></div><div class="g2-keys big">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<button data-k="${k}"><b>${k}</b></button>`).join('')}</div><div class="g2-hint">Повтори мелодию: клавиши 1–9</div>`;
  const keyEl = k => $(`[data-k="${k}"]`, box), play = k => { SG.sysSnd.note(H(notes[k]), { d: .3, v: .06, type: 'square', cut: 3000, wet: .2 }); const b = keyEl(k); b.classList.add('lit'); setTimeout(() => b.classList.remove('lit'), 240); };
  const next = () => { if (dead) return; round++; if (round > 2) { dead = true; done(got / total, `Верно ${got} из ${total} нот`); return; }
    seq = [...Array(4 + round + (round === 2 ? 1 : 0))].map(() => SG.randi(1, 9)); total += seq.length; pos = 0; listen = false; $('.g2-st', box).textContent = 'Слушай… (раунд ' + round + ')';
    const step = 420 / ease(); seq.forEach((k, i) => setTimeout(() => !dead && play(k), 500 + i * step)); setTimeout(() => { listen = true; $('.g2-st', box).textContent = 'Повтори!'; }, 500 + seq.length * step); };
  const press = k => { if (!listen || dead) return; play(k); if (k === seq[pos]) { got++; pos++; } else { SG.snd.play('err'); pos++; } if (pos >= seq.length) { listen = false; setTimeout(next, 600); } };
  $$('[data-k]', box).forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); press(+b.dataset.k); }));
  const kd = e => { if (/^[1-9]$/.test(e.key)) { press(+e.key); e.preventDefault(); } }; addEventListener('keydown', kd);
  next(); return () => { dead = true; removeEventListener('keydown', kd); };
};
// 5. битые пиксели
GAME.pixels = (box, done) => {
  box.innerHTML = `<div class="g2-top"><span>Пиксели: <b class="g2-c">0</b>/20</span><span class="g2-t"></span></div><div class="g2-px"></div><div class="g2-hint">Жми на вспыхнувшие пиксели</div>`;
  const grid = $('.g2-px', box); grid.innerHTML = '<i></i>'.repeat(96); const cells = $$('i', grid); let hit = 0, shown = 0, dead = false, cur = null, rt = 0;
  const spawn = () => { if (dead) return; if (shown >= 20) { dead = true; setTimeout(() => done(Math.min(1, hit / 20 * (1.08 - Math.min(.3, rt / Math.max(1, hit) / 3000))), `Поймано ${hit} из 20`), 300); return; }
    shown++; const i = SG.randi(0, 95), el = cells[i]; el.className = 'on'; cur = { i, t: performance.now() }; const life = 900 * ease();
    setTimeout(() => { if (cur && cur.i === i) { el.className = 'miss'; cur = null; setTimeout(() => el.className = '', 200); } setTimeout(spawn, SG.rand(150, 420)); }, life); };
  cells.forEach((c, i) => c.addEventListener('pointerdown', () => { if (cur && cur.i === i) { hit++; rt += performance.now() - cur.t; c.className = 'hit'; cur = null; $('.g2-c', box).textContent = hit; SG.snd.play('tick'); setTimeout(() => c.className = '', 200); } }));
  setTimeout(spawn, 600); return () => { dead = true; };
};

/* ================= интерфейс Fluent ================= */
const NAV = [['home', 'Главная', 'home'], ['cases', 'Кейсы', 'box'], ['inv', 'Хранилище', 'inv'], ['col', 'Коллекция', 'layers'], ['tests', 'Тесты', 'target'], ['shop', 'Мастерская', 'chip'], ['worlds', 'Миры', 'globe']];
const W = SG.W2UI = { page: 'home', params: {}, sort: 'new', kind: '', open: false };
W.active = () => S() && S().world === 2 && S().w2 && S().w2.on;
const card = (h, cls = '') => `<div class="fl-card ${cls}">${h}</div>`;
const rchip = r => `<span class="fl-r" style="--rc:${R(r).col}">${R(r).n}</span>`;
W.render = () => {
  const view = $('#view'); if (!view) return; const w = W2.st();
  let app = $('.w2app', view);
  if (!app) { view.innerHTML = ''; app = UI.el(`<section class="view w2app"><div class="fl-nav"><button class="fl-ham" data-w2="ham">${SG.ico('menu', 18)}</button>${NAV.map(n => `<button class="fl-ni" data-w2="nav" data-p="${n[0]}">${SG.ico(n[2], 18)}<span>${n[1]}</span></button>`).join('')}<div class="grow"></div><button class="fl-ni" data-w2="nav" data-p="set">${SG.ico('gear', 18)}<span>Настройки</span></button></div>
    <div class="fl-main"><div class="fl-title"><div class="fl-tt"><small>miron1126 TechVerse · Мир устройств</small><b class="fl-ph"></b></div><div class="fl-bal">${SG.ico('coin', 18)}<b class="w2m"></b></div><div class="fl-me"><div class="fl-lvl"></div>${SG.avatar(S().nick, 34)}</div></div><div class="fl-body"></div></div></section>`); view.appendChild(app); bind(app); }
  app.classList.toggle('open', W.open);
  $$('.fl-ni', app).forEach(b => b.classList.toggle('on', b.dataset.p === W.page));
  $('.w2m', app).textContent = money(w.money); $('.fl-lvl', app).innerHTML = `<span>ур. ${w.lvl}</span><i><b style="width:${w.xp / W2.xpNeed(w.lvl) * 100}%"></b></i>`;
  const P = PAGES[W.page] || PAGES.home; $('.fl-ph', app).textContent = P.t; const body = $('.fl-body', app), y = body.scrollTop; body.innerHTML = P.b(W.params); body.scrollTop = W.keepScroll ? y : 0; W.keepScroll = false; P.m && P.m(body);
};
W.go = (p, params = {}) => { W.page = p; W.params = params; W.open = false; SG.snd.play('nav'); W.render(); };
W.refresh = () => { if (!W.active() || $('.w2ov')) return; W.keepScroll = true; W.render(); };
function bind(app) {
  app.addEventListener('click', e => { const b = e.target.closest('[data-w2]'); if (!b) return; const a = b.dataset.w2;
    if (a === 'ham') { W.open = !W.open; app.classList.toggle('open', W.open); return; }
    if (a === 'nav') return W.go(b.dataset.p);
    const P = PAGES[W.page]; P.a && P.a(a, b, e); });
  app.addEventListener('pointermove', e => { const c = e.target.closest('.fl-card, .fl-ni, .fl-btn'); if (c) { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', (e.clientX - r.left) + 'px'); c.style.setProperty('--my', (e.clientY - r.top) + 'px'); } });
}
const devCard = (x, extra = '') => { const it = W2.BYID[x.id]; return `<button class="fl-dev fl-card" data-w2="dev" data-u="${x.u}" style="--rc:${R(it.r).col}">${x.isNew ? '<span class="fl-new">новое</span>' : ''}<div class="fl-dimg">${W2.draw(it, { ed: x.ed })}</div><div class="fl-dn">${esc(it.name)}</div><div class="fl-dm">${rchip(it.r)}<span>${it.year}</span>${x.ed !== 'std' ? `<span class="fl-ed">${W2.ED[x.ed].n}</span>` : ''}</div><div class="fl-dv">${x.val != null ? `<b>${money(W2.price(x))}</b> · ×${x.m}` : `база ${money(W2.baseVal(x))}`}</div>${extra}</button>`; };
const PAGES = {
  home: { t: 'Главная', b: () => { const w = W2.st(), last = w.inv.slice(-6).reverse(), kinds = ['Стационарные', 'Ранняя мобильная связь', 'Кнопочные', 'Со стилусом и QWERTY', 'Сенсорные', 'Складные'];
    return `<div class="fl-hero fl-card"><div><small>Перерождение 2</small><h1>Мир устройств</h1><p>От телефона Белла 1876 года до складных флагманов 2026-го: ${W2.ITEMS.length} моделей. Открывай кейсы эпох, включай устройства, проходи тесты и продавай коллекционерам.</p>
      <div class="fl-row"><button class="fl-btn acc" data-w2="nav" data-p="cases">${SG.ico('box', 16)} Открыть кейс</button><button class="fl-btn" data-w2="nav" data-p="inv">${SG.ico('inv', 16)} Хранилище (${w.inv.length})</button></div></div><div class="fl-herodev">${[...W2.ITEMS].filter((_, i) => i % 41 === 7).slice(0, 5).map(it => W2.draw(it)).join('')}</div></div>
      <div class="fl-grid3">${card(`<small>Коллекция</small><div class="fl-big">${Object.keys(w.seen).length}<span>/${W2.ITEMS.length}</span></div><i class="fl-bar"><b style="width:${Object.keys(w.seen).length / W2.ITEMS.length * 100}%"></b></i>`)}${card(`<small>Уровень</small><div class="fl-big">${w.lvl}</div><span class="sub">${W2.title(w.lvl)}</span>`)}${card(`<small>Заработано в этом мире</small><div class="fl-big">${money(w.st.earned)}</div><span class="sub">лучшая продажа ${money(w.st.top)}</span>`)}</div>
      <h3 class="fl-h">Спрос сегодня</h3><div class="fl-chips">${kinds.map(k => { const d = W2.demand(k); return `<span class="fl-chip ${d >= 1.05 ? 'up' : d <= .95 ? 'down' : ''}">${k} ×${d.toFixed(2).replace('.', ',')}</span>`; }).join('')}</div>
      ${last.length ? `<h3 class="fl-h">Последние находки</h3><div class="fl-devs">${last.map(x => devCard(x)).join('')}</div>` : ''}`; } },
  cases: { t: 'Кейсы', b: () => { const w = W2.st(); return `<div class="fl-note">${SG.ico('shield', 16)} Гарантия: эпическое через ${30 - w.pity.e}, легендарное через ${150 - w.pity.l} открытий.</div><div class="fl-cases">${W2.CASES.map(c => { const lk = W2.locked(c), fr = w.free[c.id] || 0, o = W2.odds(c);
      return `<div class="fl-case fl-card${lk ? ' lk' : ''}" style="--c1:${c.col[0]};--c2:${c.col[1]}"><div class="fl-cart">${SG.ico(lk ? 'lock' : c.g, 40)}</div><div class="grow"><b>${c.n}</b><p>${c.d}</p><div class="fl-odds">${W2.ORDER.filter(r => o[r]).map(r => `<span style="--rc:${R(r).col}">${R(r).n} ${o[r] < 1 ? o[r].toFixed(2) : o[r].toFixed(1)}%</span>`).join('')}</div><small class="sub">Моделей внутри: ${W2.pool(c).length} · собрано ${W2.pool(c).filter(i => w.seen[i.id]).length}</small></div>
        <div class="fl-cbtn">${lk ? `<span class="sub">с ${c.lvl} ур.</span>` : fr ? `<button class="fl-btn acc" data-w2="open" data-id="${c.id}">Бесплатно ×${fr}</button>` : `<button class="fl-btn acc" data-w2="open" data-id="${c.id}" ${w.money < c.price ? 'disabled' : ''}>${money(c.price)}</button>`}</div></div>`; }).join('')}</div>`; },
    a: (a, b) => { if (a === 'open') W.openCase(b.dataset.id); } },
  inv: { t: 'Хранилище', b: () => { const w = W2.st(); let xs = w.inv.slice(); if (W.kind) xs = xs.filter(x => W2.BYID[x.id].kind === W.kind); xs.sort((a, b) => W.sort === 'price' ? W2.price(b) - W2.price(a) : W.sort === 'year' ? W2.BYID[a.id].year - W2.BYID[b.id].year : W.sort === 'rar' ? R(W2.BYID[b.id].r).lvl - R(W2.BYID[a.id].r).lvl : b.u - a.u);
      const tot = w.inv.filter(x => x.val != null).reduce((s, x) => s + W2.price(x), 0);
      return `<div class="fl-row fl-filt"><select data-w2s="sort">${[['new', 'Сначала новые'], ['rar', 'По редкости'], ['price', 'По цене'], ['year', 'По году']].map(o => `<option value="${o[0]}" ${W.sort === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select><select data-w2s="kind"><option value="">Все виды</option>${[...new Set(W2.ITEMS.map(i => i.kind))].map(k => `<option ${W.kind === k ? 'selected' : ''}>${k}</option>`).join('')}</select><span class="sub">${xs.length} шт.${tot ? ' · оценённые на ' + money(tot) : ''}</span><button class="fl-btn" data-w2="sellall">${SG.ico('coin', 16)} Продать оценённые</button></div>
        ${xs.length ? `<div class="fl-devs">${xs.slice(0, 200).map(x => devCard(x)).join('')}</div>` : `<div class="fl-empty">Пусто — открой кейс эпохи.</div>`}`; },
    m: body => $$('[data-w2s]', body).forEach(s => s.onchange = () => { W[s.dataset.w2s] = s.value; W.render(); }),
    a: (a, b) => { if (a === 'dev') W.viewer(+b.dataset.u); if (a === 'sellall') { const xs = W2.st().inv.filter(x => x.val != null); if (!xs.length) return UI.toast({ title: 'Нечего продавать', text: 'Сначала протестируй устройства', icon: SG.ico('info', 24) }); let s = 0; xs.forEach(x => s += W2.sell(x.u)); SG.snd.play('coin'); UI.toast({ title: '+' + money(s), text: 'Продано: ' + xs.length, icon: SG.ico('coin', 24), color: '#0078d4', sound: false }); W.render(); } } },
  col: { t: 'Коллекция', b: () => { const w = W2.st(), kinds = [...new Set(W2.ITEMS.map(i => i.kind))];
      return kinds.map(k => { const xs = W2.ITEMS.filter(i => i.kind === k).sort((a, b) => a.year - b.year), got = xs.filter(i => w.seen[i.id]).length;
        return `<h3 class="fl-h">${k} <span class="sub">${got}/${xs.length}</span></h3><div class="fl-colg">${xs.map(i => w.seen[i.id] ? `<div class="fl-ci" title="${esc(i.name)} · ${i.year}" style="--rc:${R(i.r).col}">${W2.draw(i)}<small>${i.year}</small></div>` : `<div class="fl-ci q" title="${R(i.r).n} · ${i.year}" style="--rc:${R(i.r).col}"><span>?</span><small>${i.year}</small></div>`).join('')}</div>`; }).join(''); } },
  tests: { t: 'Тесты', b: () => `<p class="sub" style="margin-bottom:12px">Устройство оценивается тестом: чем лучше результат, тем дороже продажа (до ×3,2). Тест выбирается при включении устройства, а здесь — какой будет по умолчанию.</p><div class="fl-grid2">${W2.GAMES.map(g => { const op = W2.gameOpen(g); return card(`<div class="fl-row"><span class="fl-gi">${SG.ico(op ? g.g : 'lock', 24)}</span><div class="grow"><b>${g.n}</b><p class="sub">${g.d}</p></div>${op ? (W2.st().evPick === g.id ? '<span class="acc">по умолчанию</span>' : `<button class="fl-btn" data-w2="pick" data-id="${g.id}">Выбрать</button>`) : `<span class="sub">с ${g.lvl} ур.</span>`}</div>`); }).join('')}</div>`,
    a: (a, b) => { if (a === 'pick') { W2.st().evPick = b.dataset.id; SG.save(); W.render(); } } },
  shop: { t: 'Мастерская', b: () => `<div class="fl-grid2">${W2.UPG.map(u => { const l = W2.st().up[u.id], c = W2.upCost(u.id); return card(`<div class="fl-row"><span class="fl-gi">${SG.ico(u.g, 24)}</span><div class="grow"><b>${u.n}</b><p class="sub">${u.d}</p><div class="fl-pips">${[...Array(u.max)].map((_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</div></div>${c == null ? '<span class="acc">Максимум</span>' : `<button class="fl-btn acc" data-w2="up" data-id="${u.id}" ${W2.st().money < c ? 'disabled' : ''}>${money(c)}</button>`}</div>`); }).join('')}</div>`,
    a: (a, b) => { if (a === 'up' && W2.buyUp(b.dataset.id)) { SG.snd.play('buy'); W.render(); } } },
  worlds: { t: 'Миры', b: () => SG.worldsHTML(), a: (a, b) => SG.worldsAct(a, b) },
  set: { t: 'Настройки', b: () => `${card(`<div class="fl-row"><div class="grow"><b>Звук</b><p class="sub">Звуки включения, звонков и тестов</p></div><button class="fl-btn" data-w2="snd">${S().set.sound ? 'Выключить' : 'Включить'}</button></div>`)}${card(`<div class="fl-row"><div class="grow"><b>Тема</b><p class="sub">Светлая или тёмная — общая для всех миров</p></div><button class="fl-btn" data-w2="theme">${S().set.theme === 'light' ? 'Тёмная' : 'Светлая'}</button></div>`)}${card(`<div class="fl-row"><div class="grow"><b>Промокод</b><p class="sub">Действует в этом мире</p></div><input class="fl-promo" placeholder="Код" style="padding:7px 10px;border-radius:5px;border:1px solid var(--fstroke);background:var(--fcard2);color:var(--ffg)"><button class="fl-btn acc" data-w2="promo">Активировать</button></div>`)}${card(`<div class="fl-row"><div class="grow"><b>Все настройки игры</b><p class="sub">Аккаунт, сохранения, графика — в мире систем</p></div><button class="fl-btn" data-w2="w1set">Открыть</button></div>`)}`,
    a: (a, b) => { if (a === 'promo') { const i = $('.fl-promo'), r = SG.promo(i.value); UI.toast({ title: r.err ? 'Промокод' : 'Промокод активирован', text: r.err || r.ok, icon: SG.ico('gem', 24), color: r.err ? '#c04040' : '#0078d4' }); if (!r.err) { i.value = ''; W.render(); } return; } if (a === 'snd') { S().set.sound = !S().set.sound; SG.snd.setVol(); SG.save(); W.render(); } if (a === 'theme') { S().set.theme = S().set.theme === 'light' ? 'dark' : 'light'; UI.applySet(); SG.save(); W.render(); } if (a === 'w1set') { SG.setWorld(1); UI.go('settings'); } } }
};
W.PAGES = PAGES;

/* ---------- открытие кейса ---------- */
W.openCase = cid => {
  const r = W2.open(cid); if (!r) { SG.snd.play('err'); UI.toast({ title: 'Не хватает денег', icon: SG.ico('coin', 24) }); return; }
  const it = W2.BYID[r.x.id], c = W2.CASE[cid], lv = R(it.r).lvl, pool = W2.pool(c), strip = [...Array(28)].map((_, i) => i === 24 ? it : SG.pick(pool));
  const ov = UI.el(`<div class="w2ov fl-reveal"><div class="fl-rv-t">${esc(c.n)}</div><div class="fl-strip"><div class="fl-track">${strip.map(d => `<div class="fl-si" style="--rc:${R(d.r).col}">${W2.draw(d)}</div>`).join('')}</div><i class="fl-needle"></i></div></div>`);
  document.body.appendChild(ov); SG.snd.play('open');
  const tr = $('.fl-track', ov), wpx = 132, target = 24 * wpx - (innerWidth / 2 - wpx / 2) + SG.rand(-40, 40); let t0 = performance.now(), last = -1; const D = S().set.fastReel ? 1800 : 3800;
  const f = t => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 4), x = target * e; tr.style.transform = `translateX(${-x}px)`; const i = Math.floor((x + innerWidth / 2) / wpx); if (i !== last) { last = i; SG.snd.play('tick'); } if (k < 1) requestAnimationFrame(f); else setTimeout(prize, 350); };
  requestAnimationFrame(f);
  const prize = () => { ov.innerHTML = `<div class="fl-prize" style="--rc:${R(it.r).col}"><div class="fl-glow"></div><div class="fl-pd">${W2.draw(it, { ed: r.x.ed })}</div><div class="fl-pr">${R(it.r).n}${r.x.ed !== 'std' ? ' · ' + W2.ED[r.x.ed].n : ''}${r.x.isNew ? ' · новое!' : ''}</div><h2>${esc(it.name)}</h2><p>${it.year} · ${W2.FORM[it.form]} · ${W2.BRAND[it.brand].n} · база ${money(W2.baseVal(r.x))}</p>
    <div class="fl-row"><button class="fl-btn acc" data-a="on">${SG.ico('power', 16)} Включить и протестировать</button><button class="fl-btn" data-a="keep">В хранилище</button>${W2.st().money >= c.price || W2.st().free[cid] ? `<button class="fl-btn" data-a="again">Ещё</button>` : ''}</div></div>`;
    SG.snd.play('reveal', Math.min(4, lv)); if (lv >= 3) SG.fx.confetti(innerWidth / 2, innerHeight / 3, [R(it.r).col, '#fff'], lv >= 4 ? 220 : 110); if (lv >= 4) SG.shake();
    const close = () => { ov.remove(); unb(); }; const unb = SG.pushBack(() => { close(); W.render(); return true; });
    $$('[data-a]', ov).forEach(b => b.onclick = () => { close(); const a = b.dataset.a; if (a === 'on') W.viewer(r.x.u, true); else if (a === 'again') W.openCase(cid); else W.render(); }); };
};

/* ---------- просмотр, включение и тест ---------- */
W.viewer = (u, autoOn) => {
  const w = W2.st(), x = w.inv.find(y => y.u === u); if (!x) return; x.isNew = false; const it = W2.BYID[x.id], { svg, scr } = W2.draw(it, { ed: x.ed, withScreen: true });
  const ov = UI.el(`<div class="w2ov fl-view"><div class="fl-vcard fl-card"><button class="fl-x" data-a="x">${SG.ico('close', 18)}</button>
    <div class="fl-vdev"><div class="fl-vsvg">${svg}<div class="fl-scr"></div></div></div>
    <div class="fl-vinfo"><div>${rchip(it.r)} ${x.ed !== 'std' ? `<span class="fl-ed">${W2.ED[x.ed].n}</span>` : ''}</div><h2>${esc(it.name)}</h2><p class="sub">${it.year} · ${W2.FORM[it.form]} · ${W2.BRAND[it.brand].n} · ${x.sn}</p>
    <div class="fl-kv"><span>Базовая цена</span><b>${money(W2.baseVal(x))}</b><span>Спрос (${it.kind.toLowerCase()})</span><b>×${W2.demand(it.kind).toFixed(2)}</b>${x.val != null ? `<span>Тест «${(W2.GAMES.find(g => g.id === x.g) || {}).n || ''}»</span><b>${x.q}% → ×${x.m}</b><span>Стоимость</span><b>${money(x.val)}</b>` : ''}<span>${x.val != null ? 'Продажа сейчас' : 'Продать без теста'}</span><b class="acc">${money(W2.price(x))}</b></div>
    <div class="fl-act"></div></div></div></div>`);
  document.body.appendChild(ov); const close = () => { stopG && stopG(); ov.remove(); unb(); W.refresh(); }; const unb = SG.pushBack(() => { close(); return true; });
  let stopG = null; const act = $('.fl-act', ov), screen = $('.fl-scr', ov);
  if (scr) Object.assign(screen.style, { left: scr.x / 120 * 100 + '%', top: scr.y / 160 * 100 + '%', width: scr.w / 120 * 100 + '%', height: scr.h / 160 * 100 + '%' });
  const actions = () => { act.innerHTML = `<div class="fl-row">${x.val == null ? `<button class="fl-btn acc" data-a="test">${SG.ico('target', 16)} Протестировать</button>` : ''}<button class="fl-btn ${x.val != null ? 'acc' : ''}" data-a="sell">${SG.ico('coin', 16)} Продать за ${money(W2.price(x))}</button>${['wall', 'candle', 'rotary', 'push', 'cordless', 'pay', 'car'].includes(it.form) ? `<button class="fl-btn" data-a="call">${SG.ico('phone', 16)} Снять трубку</button>` : `<button class="fl-btn" data-a="ring">${SG.ico('bell', 16)} Звонок</button>`}</div>`; };
  const boot = () => { W2.snd.boot(it); if (!scr) { actions(); return; } const old = it.year < 2003, smart = it.form === 'touch' || it.form === 'fold' || it.form === 'clam' || (it.form === 'pda' && it.year >= 2000) || (it.form === 'qwerty' && it.year >= 2007);
    screen.className = 'fl-scr on ' + (old ? 'mono' : smart ? 'smart' : 'color'); screen.innerHTML = `<div class="fl-boot"><b>${esc(W2.BRAND[it.brand].m)}</b></div>`;
    setTimeout(() => { if (!ov.isConnected) return; screen.innerHTML = smart ? `<div class="fl-home">${[...Array(it.form === 'fold' ? 16 : 12)].map((_, i) => `<i style="background:hsl(${(SG.hash(it.id) + i * 37) % 360},60%,${it.year < 2013 ? 45 : 55}%)"></i>`).join('')}</div><div class="fl-clock">${SG.time()}</div>` : `<div class="fl-menu"><small>${esc(W2.BRAND[it.brand].n.split(' ')[0])}</small><b>${SG.time()}</b><span>Меню</span></div>`; actions(); }, 1300); };
  if (autoOn || x.val == null) boot(); else { screen.className = 'fl-scr on ' + (it.year < 2003 ? 'mono' : 'smart'); actions(); }
  ov.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
    if (a === 'x') close();
    if (a === 'sell') { const p = W2.sell(x.u); SG.snd.play('coin'); SG.fx.coins && SG.fx.coins(innerWidth / 2, innerHeight / 2, $('.w2m'), 10); UI.toast({ title: '+' + money(p), text: it.name, icon: SG.ico('coin', 24), color: '#0078d4', sound: false }); close(); }
    if (a === 'call') { W2.snd.dial(); setTimeout(() => W2.snd.ring(it), 1800); }
    if (a === 'ring') W2.snd.ring(it);
    if (a === 'test') pickGame();
    if (a === 'game') runGame(b.dataset.id);
  });
  const pickGame = () => { act.innerHTML = `<p class="sub">Выбери тест:</p><div class="fl-row wrap">${W2.GAMES.map(g => `<button class="fl-btn${W2.st().evPick === g.id ? ' acc' : ''}" data-a="game" data-id="${g.id}" ${W2.gameOpen(g) ? '' : 'disabled'}>${SG.ico(W2.gameOpen(g) ? g.g : 'lock', 16)} ${g.n}${W2.gameOpen(g) ? '' : ' · ' + g.lvl + ' ур.'}</button>`).join('')}</div>`; };
  const runGame = gid => { W2.st().evPick = gid; const box = UI.el(`<div class="g2 g2-${gid}"></div>`); act.innerHTML = ''; act.appendChild(box);
    stopG = GAME[gid](box, (q, txt) => { stopG = null; const m = W2.finish(x, q, gid); if (q >= .85) { SG.snd.play('jack'); SG.fx.confetti(innerWidth / 2, innerHeight / 3, ['#0078d4', '#ffd24a'], 120); } else SG.snd.play(q >= .5 ? 'perfect' : 'near');
      act.innerHTML = `<div class="fl-res"><div class="fl-big">×${m}</div><p>${esc(txt)} · результат ${Math.round(q * 100)}%</p><p>Стоимость: <b>${money(x.val)}</b> · продажа сейчас <b class="acc">${money(W2.price(x))}</b></p><div class="fl-row"><button class="fl-btn acc" data-a="sell">${SG.ico('coin', 16)} Продать за ${money(W2.price(x))}</button><button class="fl-btn" data-a="x">В хранилище</button></div></div>`; }); };
};

/* ================= миры: переключение и разблокировка ================= */
SG.setWorld = n => { const s = S(); s.world = n; SG.save(); if (n !== 1) $$('.tut').forEach(e => e.remove()); document.body.classList.toggle('world2', n === 2); document.body.classList.toggle('world3', n === 3); SG.emit('world', n);
  if (n === 2) { W.page = 'home'; const v = $('#view'); if (v) v.innerHTML = ''; W.render(); } else if (n === 3 && SG.W3UI) { const v = $('#view'); if (v) v.innerHTML = ''; SG.W3UI.render(); } else { const v = $('#view'); if (v) v.innerHTML = ''; UI.go('start'); } };
SG.worldsHTML = () => { const s = S(), w2 = s.w2 && s.w2.on, w3 = s.w3 && s.w3.on, cur = s.world || 1;
  const worlds = [
    { n: 1, t: 'Мир систем', d: 'Операционные системы и оболочки · стиль Metro', on: true, c: '#1ba1e2' },
    { n: 2, t: 'Мир устройств', d: `Телефоны 1876–2026 · стиль Fluent Design${w2 ? '' : ` · открывается за ${money(W2.UNLOCK)} мира систем`}`, on: w2, c: '#0078d4' },
    { n: 3, t: 'Мир сборки ПК', d: `Компьютеры 1981–2026, запчасти и загрузочные флешки · стиль Frutiger Aero${w3 ? '' : SG.W3 ? ` · ${SG.W3.unlockText()}` : ' · скоро'}`, on: w3, c: '#3ac06a' }
  ];
  return `<div class="worlds">${worlds.map(x => `<div class="world wd${x.n}${x.on ? '' : ' lk'}${cur === x.n ? ' cur' : ''}" style="--wc:${x.c}"><div class="wn">${['I', 'II', 'III'][x.n - 1]}</div><div class="grow"><b>${x.t}</b><p>${x.d}</p></div>
    ${cur === x.n ? '<span class="wcur">Ты здесь</span>' : x.on ? `<button class="mbtn acc fl-btn" data-act="world" data-w2="world" data-n="${x.n}">Перейти</button>` : x.n === 2 ? `<button class="mbtn acc fl-btn" data-act="unlock2" data-w2="unlock2" ${s.money < W2.UNLOCK || cur !== 1 ? 'disabled' : ''}>Открыть за ${money(W2.UNLOCK)}</button>` : x.n === 3 && SG.W3 ? `<button class="mbtn acc fl-btn" data-act="unlock3" data-w2="unlock3" ${SG.W3.canUnlock() ? '' : 'disabled'}>Открыть</button>` : '<span class="sub">скоро</span>'}</div>`).join('')}</div>
    <p class="sub" style="margin-top:12px;max-width:760px">У каждого мира свои деньги, уровни, кейсы и улучшения. Прогресс других миров не пропадает — переключаться можно в любой момент. Достижения, ник, аккаунт и облачные сохранения общие.</p>`; };
SG.worldsAct = async (a, b) => {
  if (a === 'world') { SG.snd.play('nav'); worldFx(+b.dataset.n); }
  if (a === 'unlock2') { const s = S(); if (s.money < W2.UNLOCK) return; if (!(await UI.confirm('Перерождение 2', `Открыть Мир устройств за ${money(W2.UNLOCK)}? Деньги спишутся в мире систем, а в новом мире ты начнёшь с ${money(1500)} и двумя бесплатными кейсами.`, 'Открыть'))) return;
    if (!SG.spend(W2.UNLOCK, 'rebirth')) return; W2.st().on = 1; s.st.w2t = Date.now(); SG.checkAch(); SG.save(); SG.snd.play('jack'); worldFx(2); }
  if (a === 'unlock3' && SG.W3) SG.W3.unlock();
};
function worldFx(n) { const f = UI.el(`<div class="worldfx wf${n}"><b>${['', 'Мир систем', 'Мир устройств', 'Мир сборки ПК'][n]}</b></div>`); document.body.appendChild(f); setTimeout(() => SG.setWorld(n), 650); setTimeout(() => f.remove(), 1500); }
SG.worldFx = worldFx;
UI.PAGES.worlds = { title: () => 'миры', body: () => SG.worldsHTML(), act: (a, b) => SG.worldsAct(a, b) };
const TILES = UI.TILES, at = id => TILES.findIndex(t => t.id === id);
TILES.splice(at('reb') >= 0 ? at('reb') : 0, 0, { g: 'Прогресс', id: 'worlds', sz: 'm', col: '#0063b1', lab: 'Миры', page: 'worlds', f: () => { const on = S().w2 && S().w2.on; return `<div class="cen" style="flex-direction:column;gap:4px">${SG.ico('globe', 42)}<div class="tline">${on ? 'Мир устройств открыт' : 'Перерождение 2 — ' + SG.moneyShort(W2.UNLOCK)}</div></div>`; } });
const rb = UI.PAGES.rebirth; if (rb) { const b0 = rb.body; rb.body = p => b0(p) + `<div class="sect ts"><h2>Перерождение 2 и 3</h2><p>Новые миры со своими кейсами, играми и стилем: <b>Мир устройств</b> (телефоны 1876–2026, Fluent Design) и <b>Мир сборки ПК</b> (компьютеры 1981–2026, Frutiger Aero).</p><button class="mbtn acc" data-act="go:worlds" style="margin-top:10px">Открыть «Миры»</button></div>`; }

// перехват навигации Metro, когда активен другой мир
const go0 = UI.go, ref0 = UI.refresh;
UI.go = (name, params, opt) => { const s = S(); if (s && s.world === 2 && s.w2 && s.w2.on) { if (name === 'start') { document.body.classList.add('world2'); return W.render(); } if (W.PAGES[name]) return W.go(name, params); SG.setWorld(1); } if (s && s.world === 3 && SG.W3UI && s.w3 && s.w3.on) { if (name === 'start') { document.body.classList.add('world3'); return SG.W3UI.render(); } if (SG.W3UI.PAGES[name]) return SG.W3UI.go(name, params); SG.setWorld(1); } return go0(name, params, opt); };
UI.refresh = () => { const s = S(); if (s && s.world === 2 && s.w2 && s.w2.on) return W.refresh(); if (s && s.world === 3 && s.w3 && s.w3.on && SG.W3UI) return SG.W3UI.refresh(); return ref0(); };
SG.on('w2', () => { if (W.active()) { const m = $('.w2m'); if (m) m.textContent = money(W2.st().money); } });
// старт в последнем мире
setTimeout(() => { const s = S(); if (s && s.world === 2 && s.w2 && s.w2.on) { document.body.classList.add('world2'); W.render(); } }, 60);

/* ================= достижения ================= */
const A = (id, n, d, g, m, x, test, prog) => SG.ACH.push({ id, n, d, g, m: Math.round(m * .3 / 10) * 10, x, test, prog });
A('w2', 'Перерождение 2', 'Открой Мир устройств', 'globe', 0, 500, s => !!(s.w2 && s.w2.on));
A('w2c50', 'Телефонный архив', 'Собери 50 разных устройств', 'phone', 20000, 600, s => s.w2 && Object.keys(s.w2.seen || {}).length >= 50, s => [Math.min(50, s.w2 ? Object.keys(s.w2.seen || {}).length : 0), 50]);
A('w2land', 'Алло, барышня!', 'Собери 15 стационарных телефонов', 'home', 8000, 300, s => s.w2 && W2.ITEMS.filter(i => i.kind === 'Стационарные' && s.w2.seen[i.id]).length >= 15, s => [Math.min(15, s.w2 ? W2.ITEMS.filter(i => i.kind === 'Стационарные' && s.w2.seen[i.id]).length : 0), 15]);
A('w2leg', 'Музейный экспонат', 'Получи легендарное устройство', 'crown', 10000, 400, s => s.w2 && W2.ITEMS.some(i => i.r === 'l' && s.w2.seen[i.id]));
A('w2l20', 'Мастер связи', 'Достигни 20 уровня в Мире устройств', 'level', 30000, 0, s => s.w2 && s.w2.lvl >= 20, s => [Math.min(20, s.w2 ? s.w2.lvl : 0), 20]);
})(window.SG);
