/* miron1126 TechVerse — Перерождение 3: «Мир сборки ПК» (компьютеры 1981–2026) в стиле Frutiger Aero.
 * Запчасти из кейсов → сборка перетаскиванием → POST и загрузка эпохальной ОС с носителя → тесты → продажа или офис. */
'use strict';
(function (SG) {
const { $, $$, esc, money } = SG;
const UI = SG.ui, W3 = SG.W3, S = () => SG.S;
const R = r => W3.RAR[r];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
W3.UNLOCK = 60000; W3.NEED2 = 10;

/* ================= состояние ================= */
W3.st = () => { const s = S(); if (!s.w3) s.w3 = {}; const w = s.w3;
  const d = { on: 0, money: 3000, xp: 0, lvl: 1, inv: [], uid: 1, seen: {}, free: { e1parts: 2, e1media: 1, e1core: 1 }, up: {}, pity: { e: 0, l: 0 }, bench: {}, pcs: [], per: {}, bank: 0, offT: Date.now(), evPick: 'paste', st: { opened: 0, built: 0, sold: 0, boots: 0, plays: 0, earned: 0, top: 0, office: 0 } };
  for (const k in d) if (w[k] === undefined) w[k] = d[k]; W3.UPG.forEach(u => { if (w.up[u.id] == null) w.up[u.id] = 0; }); return w; };
W3.xpNeed = l => 150 + 45 * l;
W3.MAX = 60;
W3.title = l => [[1, 'Сборщик-любитель'], [5, 'Паяльщик'], [10, 'Знаток джамперов'], [16, 'Оверклокер'], [22, 'Системный интегратор'], [30, 'Мастер апгрейда'], [40, 'Инженер RGB'], [50, 'Архитектор железа'], [60, 'Легенда сборки']].filter(t => l >= t[0]).pop()[1];
W3.eraUnlocked = e => W3.st().lvl >= W3.ERA[e].lv;
W3.emit = () => SG.emit('w3');
W3.addXP = n => { const w = W3.st(); w.xp += Math.round(n * (SG.isHard && SG.isHard() ? 1.3 : 1)); const ups = [];
  while (w.lvl < W3.MAX && w.xp >= W3.xpNeed(w.lvl)) { w.xp -= W3.xpNeed(w.lvl); w.lvl++; const m = Math.round((700 + 250 * w.lvl) * (w.lvl >= 40 ? 6 : w.lvl >= 16 ? 2.5 : 1)); w.money += m; ups.push({ lvl: w.lvl, m }); }
  ups.forEach(u => { SG.snd.play('level'); SG.fx.confetti(innerWidth / 2, innerHeight / 3, ['#3ac06a', '#3ad0ff', '#fff'], 110); UI.toast({ title: 'Мир сборки ПК: уровень ' + u.lvl, text: `+${money(u.m)} · ${W3.title(u.lvl)}`, icon: SG.ico('level', 24), color: '#2aa84a', sound: false });
    [2, 3].forEach(e => { if (u.lvl === W3.ERA[e].lv) setTimeout(() => UI.toast({ title: 'Новая эпоха: ' + W3.ERA[e].n, text: W3.ERA[e].t + ' — новые кейсы и запчасти', icon: SG.ico('sparkle', 24), color: '#2aa84a', ms: 6000 }), 1400); });
    const c = W3.CASES.find(x => x.lvl === u.lvl && x.lvl > 1); if (c) setTimeout(() => UI.toast({ title: 'Открыт кейс: ' + c.n, text: c.d, icon: SG.ico('box', 24), color: '#2aa84a' }), 2600);
    const g = W3.GAMES.find(x => x.lvl === u.lvl && x.lvl > 1); if (g) setTimeout(() => UI.toast({ title: 'Новый тест: ' + g.n, text: g.d, icon: SG.ico(g.g, 24), color: '#2aa84a' }), 3600); });
  SG.checkAch(); SG.save(); W3.emit(); };
W3.addMoney = (n, why) => { const w = W3.st(); w.money = Math.round(w.money + n); if (n > 0 && why !== 'refund') w.st.earned += n; SG.save(); W3.emit(); };
W3.spend = n => { const w = W3.st(); if (w.money < n) return false; w.money -= n; SG.save(); W3.emit(); return true; };
W3.newInst = id => { const w = W3.st(); return { u: w.uid++, id, t: Date.now() }; };
W3.it = x => W3.BYID[x.id];
const TM = { cpu: 1.25, gpu: 1.25, mb: 1, case: .7, cool: .7, ram: .7, sto: .7, psu: .7, per: 1, media: .5 };
W3.val = it => Math.round(R(it.r).base * W3.ERA[it.era].m * TM[it.t]);
W3.sellPart = x => Math.round(W3.val(W3.it(x)) * .75 * (1 + .04 * W3.st().up.shop));

/* ================= кейсы ================= */
W3.locked = c => W3.st().lvl < c.lvl;
W3.odds = c => { const pool = W3.pool(c), have = new Set(pool.map(i => i.r)), luck = W3.st().up.luck, o = {}; let t = 0;
  W3.ORDER.forEach(r => { if (c.odds[r] && have.has(r)) { o[r] = c.odds[r] * (1 + luck * .06 * R(r).lvl); t += o[r]; } }); for (const r in o) o[r] = o[r] / t * 100; return o; };
W3.roll = c => { const w = W3.st(), o = W3.odds(c), lv = r => R(r).lvl; let arr = Object.keys(o).map(r => ({ r, w: o[r] }));
  if (o.l && w.pity.l >= 149) arr = arr.filter(x => lv(x.r) >= 4); else if (o.e && w.pity.e >= 29) arr = arr.filter(x => lv(x.r) >= 3);
  const r = arr[SG.wpick(arr)].r; if (o.e) w.pity.e = lv(r) >= 3 ? 0 : w.pity.e + 1; if (o.l) w.pity.l = lv(r) >= 4 ? 0 : w.pity.l + 1;
  return SG.pick(W3.pool(c).filter(i => i.r === r)); };
W3.open = cid => { const c = W3.CASE[cid], w = W3.st(); if (!c || W3.locked(c)) return null; let free = false;
  if ((w.free[cid] || 0) > 0) { w.free[cid]--; free = true; } else if (!W3.spend(c.price)) return null;
  const it = W3.roll(c), x = W3.newInst(it.id); x.isNew = !w.seen[it.id]; w.seen[it.id] = (w.seen[it.id] || 0) + 1; w.inv.push(x); w.st.opened++;
  W3.addXP(Math.max(8, Math.round(c.price / 12))); SG.checkAch(); SG.save(); return { x, free }; };
W3.sell = u => { const w = W3.st(), i = w.inv.findIndex(x => x.u === u); if (i < 0) return 0; const p = W3.sellPart(w.inv[i]); w.inv.splice(i, 1); W3.addMoney(p, 'sale'); W3.addXP(5); return p; };

/* ================= магазин обычных запчастей ================= */
W3.SHOPT = ['case', 'mb', 'ram', 'sto', 'psu', 'cool'];
W3.shopPrice = it => Math.round(W3.val(it) * 1.8 * (1 - .06 * W3.st().up.shop));
W3.shopItems = (era, t) => W3.ITEMS.filter(i => i.era === era && (t ? i.t === t : W3.SHOPT.includes(i.t)) && i.r === 'c');
W3.buy = id => { const it = W3.BYID[id]; if (!it || !W3.eraUnlocked(it.era) || !W3.spend(W3.shopPrice(it))) return null; const w = W3.st(), x = W3.newInst(id); w.seen[id] = (w.seen[id] || 0) + 1; w.inv.push(x); W3.addXP(3); SG.save(); return x; };

/* ================= совместимость и сборка ================= */
const P = id => W3.PLAT[id];
W3.need = b => 30 + (b.cpu ? W3.it(b.cpu).tdp : 0) + (b.gpu ? W3.it(b.gpu).tdp : 0) + (b.sto ? 8 : 0) + (b.cool ? 6 : 0);
W3.bench = () => { const w = W3.st(), b = {}; for (const k in w.bench) if (w.bench[k]) b[k] = W3.it(w.bench[k]); return b; };
W3.fit = (b, slot, it) => {
  if (it.t !== slot) return `Сюда ставится ${W3.TYPES[slot].n.toLowerCase()}, а это ${W3.TYPES[it.t].n.toLowerCase()}`;
  const mb = slot === 'mb' ? it : b.mb, cpu = slot === 'cpu' ? it : b.cpu, cs = slot === 'case' ? it : b.case;
  if (cs && mb && cs.form !== mb.form) return `Плата формата ${W3.FORM[mb.form]} не встанет в корпус ${W3.FORM[cs.form]}`;
  if (mb && cpu && cpu.plat !== mb.plat) return `Процессор под ${P(cpu.plat).n} не подходит к плате с ${P(mb.plat).n}`;
  const ram = slot === 'ram' ? it : b.ram; if (mb && ram && ram.ram !== mb.ram) return `Плата ждёт память ${W3.RAM[mb.ram]}, а это ${W3.RAM[ram.ram]}`;
  const gpu = slot === 'gpu' ? it : b.gpu; if (mb && gpu && !P(mb.plat).bus.includes(gpu.bus)) return `На плате нет слота ${W3.BUS[gpu.bus]} (есть: ${P(mb.plat).bus.map(x => W3.BUS[x]).join(', ')})`;
  const sto = slot === 'sto' ? it : b.sto; if (mb && sto && !P(mb.plat).sto.includes(sto.iface)) return `Накопитель ${W3.STO[sto.iface]} не подключить к этой плате (есть: ${P(mb.plat).sto.map(x => W3.STO[x]).join(', ')})`;
  const cool = slot === 'cool' ? it : b.cool; if (cpu && cool && cool.tdp < cpu.tdp) return `Кулер рассчитан на ${cool.tdp} Вт, а процессор греется на ${cpu.tdp} Вт`;
  return null; };
W3.missing = b => { const m = []; ['case', 'mb', 'cpu', 'ram', 'gpu', 'sto', 'psu'].forEach(k => { if (!b[k]) m.push(W3.TYPES[k].n); }); if (b.cpu && b.cpu.tdp > 6 && !b.cool) m.push('Охлаждение (процессор греется)'); if (b.psu && b.psu.w < W3.need(b)) m.push(`Блок питания мощнее ${W3.need(b)} Вт`); return m; };
W3.place = (u, slot) => { const w = W3.st(), i = w.inv.findIndex(x => x.u === u); if (i < 0) return 'Деталь не найдена'; const x = w.inv[i], it = W3.it(x); slot = slot || it.t;
  if (!W3.SLOTS.includes(slot)) return 'Это не ставится внутрь корпуса'; const err = W3.fit(W3.bench(), slot, it); if (err) return err;
  if (w.bench[slot]) w.inv.push(w.bench[slot]); w.inv.splice(w.inv.indexOf(x), 1); x.isNew = false; w.bench[slot] = x; SG.save(); return null; };
W3.unplace = slot => { const w = W3.st(); if (!w.bench[slot]) return; w.inv.push(w.bench[slot]); delete w.bench[slot]; SG.save(); };
W3.clearBench = () => { W3.SLOTS.forEach(W3.unplace); };
W3.pcYear = pc => W3.it(pc.parts.mb).year;
W3.pcBase = pc => Object.values(pc.parts).reduce((s, x) => s + W3.val(W3.it(x)), 0);
W3.pcVal = pc => Math.round(W3.pcBase(pc) * 1.6 * (pc.m || 1) * (pc.osm || 1) * (1 + .04 * W3.st().up.shop));
W3.score = pc => { const p = k => pc.parts[k] ? W3.it(pc.parts[k]) : null; return Math.round((p('cpu').perf * 1.1 + p('gpu').perf * .9 + Math.log2(p('ram').kb + 1) * 30 + (p('sto').kind === 'nvme' ? 300 : p('sto').kind === 'ssd' ? 120 : 20)) * 10); };
W3.build = () => { const w = W3.st(), b = W3.bench(), miss = W3.missing(b); if (miss.length) return { err: 'Не хватает: ' + miss.join(', ') };
  const parts = {}; W3.SLOTS.forEach(k => { if (w.bench[k]) parts[k] = w.bench[k]; }); w.bench = {};
  const yr = Math.max(...Object.values(parts).map(x => W3.it(x).year)), cpu = W3.it(parts.cpu);
  const pc = { u: w.uid++, name: `${W3.short(cpu)} · ${yr}`, parts, t: Date.now(), m: null, osm: 1, os: null, office: false };
  w.pcs.push(pc); w.st.built++; W3.addXP(120 + 25 * W3.it(parts.mb).era); SG.checkAch(); SG.save(); return { pc }; };
W3.disasm = u => { const w = W3.st(), i = w.pcs.findIndex(p => p.u === u); if (i < 0) return; const pc = w.pcs[i]; Object.values(pc.parts).forEach(x => w.inv.push(x)); w.pcs.splice(i, 1); SG.save(); };
W3.sellPC = u => { const w = W3.st(), i = w.pcs.findIndex(p => p.u === u); if (i < 0) return 0; const pc = w.pcs[i], p = W3.pcVal(pc); w.pcs.splice(i, 1); w.st.sold++; w.st.top = Math.max(w.st.top, p); W3.addMoney(p, 'sale'); W3.addXP(Math.min(400, 40 + Math.round(p / 80))); SG.checkAch(); return p; };

/* ================= ОС и носители ================= */
W3.osFit = (pc, m) => { const y = W3.pcYear(pc);
  if (m.year > y + 3) return `${m.name} (${m.year}) слишком новая для железа ${y} года`;
  if (m.year < y - 15) return `${m.name} (${m.year}) слишком старая — не знает такое железо`;
  if (m.kind === 'usb' && y < 2002) return 'Плата не умеет загружаться с USB-флешки';
  if (m.kind === 'cd' && y < 1996) return 'Нет загрузки с компакт-диска (появилась в 1996-м)';
  return null; };

/* ================= офис и периферия ================= */
W3.perBoost = () => { const w = W3.st(); return Object.values(w.per).reduce((s, x) => s + (x ? W3.PBOOST[W3.it(x).r] : 0), 0); };
W3.slots = () => 2 + W3.st().up.slots;
W3.capH = () => 8 + 4 * W3.st().up.ups;
W3.rate = () => { const w = W3.st(); return w.pcs.filter(p => p.office).reduce((s, p) => s + W3.pcVal(p), 0) * .09 * (1 + W3.perBoost()); };
W3.accrue = () => { const w = W3.st(), now = Date.now(); const h = Math.min(W3.capH(), (now - (w.offT || now)) / 3600e3); w.offT = now; const r = W3.rate(); if (r > 0 && h > 0) { const cap = r * W3.capH(); w.bank = Math.min(cap, w.bank + r * h); } return w.bank; };
W3.collect = () => { W3.accrue(); const w = W3.st(), m = Math.floor(w.bank); if (m <= 0) return 0; w.bank -= m; w.st.office += m; W3.addMoney(m, 'office'); return m; };
W3.equip = u => { const w = W3.st(), i = w.inv.findIndex(x => x.u === u); if (i < 0) return; const x = w.inv[i], it = W3.it(x); if (it.t !== 'per') return; W3.accrue(); if (w.per[it.slot]) w.inv.push(w.per[it.slot]); w.inv.splice(w.inv.indexOf(x), 1); x.isNew = false; w.per[it.slot] = x; SG.checkAch(); SG.save(); };
W3.unequip = slot => { const w = W3.st(); if (!w.per[slot]) return; W3.accrue(); w.inv.push(w.per[slot]); delete w.per[slot]; SG.save(); };
setInterval(() => { const s = S(); if (s && s.w3 && s.w3.on) { W3.accrue(); if (W.active() && W.page === 'office') W.refresh(); } }, 30000);

/* ================= звуки железа ================= */
const X = SG.sysSnd, H = X.hz, N = (...a) => SG.snd.noise(...a);
W3.snd = {
  snap() { if (!SG.snd.ok()) return; N(.03, .12, 2600, 0, 3); N(.05, .08, 900, .03, 2); },
  fan(at = 0, v = .05) { if (!SG.snd.ok()) return; for (let i = 0; i < 10; i++) N(.25, v * (i / 10), 300 + i * 90, at + i * .12, .6, 'lowpass'); },
  hdd(at = 0) { if (!SG.snd.ok()) return; for (let i = 0; i < 8; i++) N(.03, .07, 1800 + Math.random() * 1500, at + i * .09 + Math.random() * .05, 4); },
  post(n = 1, long = 0) { if (!SG.snd.ok()) return; let t = 0; for (let i = 0; i < long; i++) { X.beep(1000, t, .6); t += .8; } for (let i = 0; i < n; i++) { X.beep(1000, t, .14); t += .28; } },
  floppy() { X.floppy && X.floppy(0); },
  cd() { if (!SG.snd.ok()) return; X.note(180, { d: 1.2, v: .02, type: 'sawtooth', slide: 4, cut: 1200, wet: 0 }); N(1, .02, 3000, 0, .5); }
};

/* ================= тесты ПК ================= */
W3.GAMES = [
  { id: 'paste', n: 'Термопаста', lvl: 1, g: 'brush', d: 'Выдави ровно столько пасты, сколько нужно — не больше и не меньше' },
  { id: 'cable', n: 'Провода', lvl: 4, g: 'bolt', d: 'Подключи разъёмы блока питания к правильным гнёздам' },
  { id: 'oc', n: 'Разгон', lvl: 9, g: 'fire', d: 'Поднимай частоту и вовремя остановись, пока система стабильна' },
  { id: 'post', n: 'Сигналы POST', lvl: 14, g: 'music', d: 'Послушай писк BIOS и угадай, какая деталь неисправна' }
];
W3.gameOpen = g => W3.st().lvl >= g.lvl;
const ease = () => 1 + W3.st().up.oc * .1;
const GAME = W3.GAME = {};
GAME.paste = (box, done) => {
  box.innerHTML = `<div class="g3-top"><span>Раунд <b class="g3-r">1</b>/2</span><span class="g3-msg">Зажми кнопку, отпусти на нужном объёме</span></div><div class="g3-cpu"><div class="g3-ihs"><i class="g3-target"></i><i class="g3-blob"></i></div></div><button class="ax-btn g3-hold">Выдавить пасту</button>`;
  const blob = $('.g3-blob', box), tgt = $('.g3-target', box), btn = $('.g3-hold', box); let round = 0, sum = 0, size = 0, target = 0, holding = false, dead = false, raf = 0, last = 0;
  const next = () => { round++; if (round > 2) { dead = true; done(sum / 2, `Точность ${Math.round(sum / 2 * 100)}%`); return; } $('.g3-r', box).textContent = round; size = 0; target = SG.rand(.35, .7); tgt.style.setProperty('--s', target); blob.style.setProperty('--s', 0); blob.className = 'g3-blob'; btn.disabled = false; };
  const grow = () => Math.min(1.05, .64 * (Math.exp(.5 * (performance.now() - last) / 1000 / ease()) - 1));
  const loop = () => { if (dead || !holding) return; size = grow(); blob.style.setProperty('--s', size); if (size >= 1.05) up(); else raf = requestAnimationFrame(loop); };
  const down = e => { e && e.preventDefault(); if (dead || holding || btn.disabled) return; holding = true; last = performance.now(); raf = requestAnimationFrame(loop); N(.3, .03, 400, 0, .5, 'lowpass'); };
  const up = () => { if (!holding) return; size = grow(); blob.style.setProperty('--s', size); holding = false; cancelAnimationFrame(raf); btn.disabled = true; const q = Math.max(0, 1 - Math.abs(size - target) / target * 1.5); sum += q; blob.classList.add('spread');
    $('.g3-msg', box).textContent = q > .85 ? 'Идеально!' : size > target ? 'Многовато — потечёт' : 'Маловато — будут пустоты'; SG.snd.play(q > .85 ? 'perfect' : 'near'); setTimeout(next, 1100); };
  btn.addEventListener('pointerdown', down); addEventListener('pointerup', up); const kd = e => { if (e.key === ' ' && !e.repeat) { e.preventDefault(); down(); } }, ku = e => { if (e.key === ' ') up(); }; addEventListener('keydown', kd); addEventListener('keyup', ku);
  next(); return () => { dead = true; cancelAnimationFrame(raf); removeEventListener('pointerup', up); removeEventListener('keydown', kd); removeEventListener('keyup', ku); };
};
GAME.cable = (box, done) => {
  const C = [['24-pin', '#d8c040'], ['CPU 8-pin', '#e8e8e8'], ['PCIe 8-pin', '#3a8aff'], ['SATA', '#e03a3a'], ['Molex', '#3ac06a'], ['Вентилятор', '#b45cff']], left = shuffle(C.slice()).slice(0, 5), right = shuffle(left.slice()), T = 18 * ease();
  box.innerHTML = `<div class="g3-top"><span>Соединено <b class="g3-c">0</b>/5</span><span class="g3-t"></span></div><div class="g3-wires"><div class="g3-col">${left.map((c, i) => `<button class="g3-plug" data-l="${i}" style="--c:${c[1]}">${c[0]}</button>`).join('')}</div><svg class="g3-lines"></svg><div class="g3-col">${right.map((c, i) => `<button class="g3-sock" data-r="${i}" style="--c:${c[1]}">${c[0]}</button>`).join('')}</div></div><div class="g3-hint">Нажми штекер слева, потом гнездо справа</div>`;
  let sel = null, ok = 0, err = 0, dead = false; const t0 = performance.now(), lines = $('.g3-lines', box);
  const draw = (a, b, col) => { const r = lines.getBoundingClientRect(), ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); lines.insertAdjacentHTML('beforeend', `<path d="M0 ${ra.top + ra.height / 2 - r.top}C${r.width / 2} ${ra.top + ra.height / 2 - r.top} ${r.width / 2} ${rb.top + rb.height / 2 - r.top} ${r.width} ${rb.top + rb.height / 2 - r.top}" stroke="${col}" stroke-width="6" fill="none" stroke-linecap="round"/>`); };
  const end = () => { if (dead) return; dead = true; const tu = (performance.now() - t0) / 1000; done(ok / 5 * Math.max(.3, 1 - err * .12) * Math.min(1, .6 + (T - tu) / T * .6), `Подключено ${ok}/5, ошибок ${err}`); };
  box.addEventListener('click', e => { if (dead) return; const l = e.target.closest('[data-l]'), r = e.target.closest('[data-r]');
    if (l && !l.disabled) { $$('.g3-plug', box).forEach(b => b.classList.remove('on')); l.classList.add('on'); sel = l; W3.snd.snap(); }
    if (r && sel && !r.disabled) { const a = left[+sel.dataset.l], b = right[+r.dataset.r]; if (a === b) { ok++; sel.disabled = r.disabled = true; sel.classList.remove('on'); draw(sel, r, a[1]); W3.snd.snap(); $('.g3-c', box).textContent = ok; sel = null; if (ok >= 5) end(); } else { err++; SG.snd.play('err'); box.classList.remove('shk'); void box.offsetWidth; box.classList.add('shk'); } } });
  const tick = () => { if (dead) return; const l = T - (performance.now() - t0) / 1000; $('.g3-t', box).textContent = Math.max(0, l).toFixed(1) + ' с'; if (l <= 0) end(); else requestAnimationFrame(tick); }; tick();
  return () => { dead = true; };
};
GAME.oc = (box, done) => {
  const base = SG.randi(30, 45) * 100, lim = SG.rand(.55, .95), step = .05; let k = 0, dead = false, hist = [];
  box.innerHTML = `<div class="g3-top"><span>Частота: <b class="g3-f">${base}</b> МГц</span><span>Температура: <b class="g3-tmp">40</b>°C</span></div><canvas class="g3-cv" width="420" height="160"></canvas><div class="g3-row"><button class="ax-btn" data-oc="up">+ Поднять частоту</button><button class="ax-btn green" data-oc="ok">Зафиксировать</button></div><div class="g3-hint">Чем ближе к пределу, тем сильнее «дрожит» график стабильности. Перейдёшь предел — синий экран.</div>`;
  const cv = $('canvas', box), cx = cv.getContext('2d');
  const drawG = () => { cx.clearRect(0, 0, 420, 160); cx.fillStyle = '#0a1a2a'; cx.fillRect(0, 0, 420, 160); cx.strokeStyle = '#ffffff14'; for (let i = 1; i < 4; i++) { cx.beginPath(); cx.moveTo(0, i * 40); cx.lineTo(420, i * 40); cx.stroke(); }
    cx.strokeStyle = '#3ad0ff'; cx.lineWidth = 2; cx.beginPath(); hist.forEach((v, i) => { const x = i / 80 * 420, y = 80 - v * 60; i ? cx.lineTo(x, y) : cx.moveTo(x, y); }); cx.stroke(); };
  let t = 0; const iv = setInterval(() => { if (dead) return; t++; const near = k / lim, jit = Math.pow(Math.min(1.2, near), 3) * .9 / ease(); hist.push(Math.sin(t * .4) * .1 + (Math.random() - .5) * jit); if (hist.length > 80) hist.shift(); drawG(); }, 60);
  box.addEventListener('click', e => { const b = e.target.closest('[data-oc]'); if (!b || dead) return;
    if (b.dataset.oc === 'up') { k += step; $('.g3-f', box).textContent = Math.round(base * (1 + k)); $('.g3-tmp', box).textContent = Math.round(40 + k * 90 + Math.random() * 3); W3.snd.fan(0, .02);
      if (k > lim) { dead = true; clearInterval(iv); box.innerHTML = `<div class="g3-bsod"><b>:(</b><p>Система не выдержала разгона.<br>STOP: 0x00000124 (WHEA_UNCORRECTABLE_ERROR)</p></div>`; SG.snd.play('err'); setTimeout(() => done(.12, 'Перегнал — синий экран'), 1600); } }
    if (b.dataset.oc === 'ok') { dead = true; clearInterval(iv); const q = Math.min(1, k / lim); done(q, `Разгон +${Math.round(k * 100)}% (предел был около +${Math.round(lim * 100)}%)`); } });
  drawG(); return () => { dead = true; clearInterval(iv); };
};
GAME.post = (box, done) => {
  const CODES = [[0, 1, 'Всё в порядке'], [0, 3, 'Память'], [1, 2, 'Видеокарта'], [1, 3, 'Видеокарта (нет монитора)'], [0, 5, 'Процессор'], [1, 1, 'Материнская плата']], opts = ['Память', 'Видеокарта', 'Процессор', 'Материнская плата', 'Всё в порядке'];
  let round = 0, got = 0, dead = false, cur = null;
  box.innerHTML = `<div class="g3-top"><span>Раунд <b class="g3-r">1</b>/3</span><button class="ax-btn sm" data-p="again">${SG.ico('vol', 14)} Ещё раз</button></div><table class="g3-tab">${CODES.map(c => `<tr><td>${'▬ '.repeat(c[0])}${'• '.repeat(c[1])}</td><td>${c[2]}</td></tr>`).join('')}</table><div class="g3-row wrap">${opts.map(o => `<button class="ax-btn" data-a="${o}">${o}</button>`).join('')}</div><div class="g3-hint">▬ — длинный сигнал, • — короткий</div>`;
  const play = () => W3.snd.post(cur[1], cur[0]);
  const next = () => { round++; if (round > 3) { dead = true; done(got / 3, `Угадано ${got} из 3`); return; } $('.g3-r', box).textContent = round; cur = SG.pick(CODES); setTimeout(play, 400); };
  box.addEventListener('click', e => { if (dead) return; const b = e.target.closest('[data-a],[data-p]'); if (!b) return; if (b.dataset.p) return play();
    const ans = cur[2].replace(' (нет монитора)', ''); if (b.dataset.a === ans) { got++; SG.snd.play('perfect'); } else SG.snd.play('err'); next(); });
  next(); return () => { dead = true; };
};

/* ================= интерфейс Frutiger Aero ================= */
const NAV = [['home', 'Главная', 'home'], ['cases', 'Кейсы', 'box'], ['inv', 'Склад', 'inv'], ['build', 'Сборка', 'chip'], ['pcs', 'Мои ПК', 'monitor'], ['office', 'Офис', 'chart'], ['per', 'Периферия', 'keyboard'], ['shop', 'Магазин', 'cart'], ['up', 'Улучшения', 'up'], ['worlds', 'Миры', 'globe']];
const W = SG.W3UI = { page: 'home', params: {}, t: '', era: 1, sel: null, rot: { x: -12, y: -38 } };
W.active = () => S() && S().world === 3 && S().w3 && S().w3.on;
const panel = (h, cls = '') => `<div class="ax-panel ${cls}">${h}</div>`;
const rchip = r => `<span class="ax-r" style="--rc:${R(r).col}">${R(r).n}</span>`;
const spec = it => { const p = it.plat && W3.PLAT[it.plat];
  switch (it.t) { case 'cpu': return `${p.n} · ${it.tdp} Вт`; case 'mb': return `${p.n} · ${W3.RAM[it.ram]} · ${W3.FORM[it.form]}`; case 'gpu': return `${W3.BUS[it.bus]} · ${it.tdp} Вт`; case 'ram': return `${W3.RAM[it.ram]} · ${it.kb >= 1048576 ? it.kb / 1048576 + ' ГБ' : it.kb >= 1024 ? it.kb / 1024 + ' МБ' : it.kb + ' КБ'}`;
    case 'sto': return `${W3.STO[it.iface]} · ${it.gb >= 1 ? it.gb + ' ГБ' : Math.round(it.gb * 1000) + ' МБ'}`; case 'psu': return `${it.w} Вт`; case 'case': return W3.FORM[it.form]; case 'cool': return `до ${it.tdp} Вт`;
    case 'per': return `${W3.PSLOT[it.slot]} · +${Math.round(W3.PBOOST[it.r] * 100)}% к офису`; case 'media': return W3.MEDIA[it.kind]; } return ''; };
W.render = () => {
  const view = $('#view'); if (!view) return; const w = W3.st(); W3.accrue();
  let app = $('.w3app', view);
  if (!app) { view.innerHTML = ''; app = UI.el(`<section class="view w3app"><div class="ax-sky"><i class="c1"></i><i class="c2"></i><i class="c3"></i><i class="hill"></i>${[...Array(9)].map((_, i) => `<b class="bub" style="--i:${i}"></b>`).join('')}</div>
    <header class="ax-top"><div class="ax-orb">${SG.ico('chip', 22)}</div><nav class="ax-nav">${NAV.map(n => `<button class="ax-tab" data-w3="nav" data-p="${n[0]}">${SG.ico(n[2], 16)}<span>${n[1]}</span></button>`).join('')}<button class="ax-tab" data-w3="nav" data-p="set">${SG.ico('gear', 16)}<span>Настройки</span></button></nav><div class="ax-bal">${SG.ico('coin', 18)}<b class="w3m"></b></div><div class="ax-lvl"></div></header>
    <main class="ax-body"></main></section>`); view.appendChild(app); bind(app); }
  $$('.ax-tab', app).forEach(b => b.classList.toggle('on', b.dataset.p === W.page));
  $('.w3m', app).textContent = money(w.money); $('.ax-lvl', app).innerHTML = `<span>${w.lvl}</span><i style="--p:${w.xp / W3.xpNeed(w.lvl) * 100}%"></i>`; $('.ax-lvl', app).title = `${W3.title(w.lvl)} · ${w.xp}/${W3.xpNeed(w.lvl)} XP`;
  const Pg = PAGES[W.page] || PAGES.home, body = $('.ax-body', app), y = body.scrollTop; body.innerHTML = `<h1 class="ax-h1">${Pg.t}</h1>` + Pg.b(W.params); body.scrollTop = W.keep ? y : 0; W.keep = false; Pg.m && Pg.m(body);
};
W.go = (p, params = {}) => { W.page = p; W.params = params; W.sel = null; SG.snd.play('nav'); W.render(); };
W.refresh = () => { if (!W.active() || $('.w3ov') || W.drag) return; W.keep = true; W.render(); };
function bind(app) {
  app.addEventListener('click', e => { const b = e.target.closest('[data-w3]'); if (!b) return; const a = b.dataset.w3; if (a === 'nav') return W.go(b.dataset.p); const Pg = PAGES[W.page]; Pg.a && Pg.a(a, b, e); });
}
const partCard = (x, extra = '', cls = '') => { const it = W3.it(x); return `<div class="ax-part ${cls}" data-w3="part" data-u="${x.u}" style="--rc:${R(it.r).col}">${x.isNew ? '<span class="ax-new">новое</span>' : ''}<div class="ax-pimg">${W3.draw(it)}</div><div class="ax-pn">${esc(it.name)}</div><div class="ax-pm">${rchip(it.r)}<span>${it.year}</span></div><div class="ax-ps">${spec(it)}</div>${extra}</div>`; };
const PAGES = {
  home: { t: 'Мир сборки ПК', b: () => { const w = W3.st(), b = W3.bench(), got = Object.keys(w.seen).length; W3.buildMedia();
    return `<div class="ax-hero ax-panel"><div class="grow"><small>Перерождение 3</small><h2>Собери компьютер своей мечты</h2><p>Персональные компьютеры с 1981 по 2026 год: ${W3.ITEMS.filter(i => W3.SLOTS.includes(i.t)).length} запчастей, ${W3.ITEMS.filter(i => i.t === 'per').length} устройств периферии и ${W3.ITEMS.filter(i => i.t === 'media').length} загрузочных носителей с системами. Открывай кейсы, собирай ПК, запускай систему своей эпохи и сдавай компьютеры в офис.</p>
      <div class="ax-row"><button class="ax-btn green" data-w3="nav" data-p="build">${SG.ico('chip', 16)} К сборочному столу</button><button class="ax-btn" data-w3="nav" data-p="cases">${SG.ico('box', 16)} Кейсы</button></div></div><div class="ax-heroimg">${W3.ITEMS.filter(i => i.t === 'case' && [1, 6, 13].includes(W3.ITEMS.filter(j => j.t === 'case').indexOf(i))).map(i => W3.draw(i)).join('')}</div></div>
      <div class="ax-eras">${[1, 2, 3].map(e => `<div class="ax-era ${W3.eraUnlocked(e) ? 'on' : ''}"><b>${W3.ERA[e].n}</b><span>${W3.ERA[e].t}</span><small>${W3.eraUnlocked(e) ? 'открыта' : 'с ' + W3.ERA[e].lv + ' уровня'}</small></div>`).join('')}</div>
      <div class="ax-grid3">${panel(`<small>Уровень</small><div class="ax-big">${w.lvl}</div><span class="sub">${W3.title(w.lvl)}</span>`)}${panel(`<small>Собрано ПК</small><div class="ax-big">${w.st.built}</div><span class="sub">в офисе ${w.pcs.filter(p => p.office).length}/${W3.slots()}</span>`)}${panel(`<small>Коллекция</small><div class="ax-big">${got}<span>/${W3.ITEMS.length}</span></div><span class="sub">заработано ${money(w.st.earned)}</span>`)}</div>
      ${Object.keys(b).length ? panel(`<div class="ax-row"><div class="grow"><b>На сборочном столе</b><p class="sub">${Object.values(b).map(i => esc(i.name)).join(' · ')}</p></div><button class="ax-btn" data-w3="nav" data-p="build">Продолжить</button></div>`) : ''}
      ${panel(`<b>Как это работает</b><ol class="ax-ol"><li>Открой кейсы своей эпохи — в них процессоры, платы, видеокарты и остальное.</li><li>Перетащи детали в корпус: сокет процессора должен совпасть с платой, память — с типом слотов, видеокарта — с шиной.</li><li>Найди загрузочный носитель с системой подходящих лет и включи ПК — пройдёт POST и загрузится ОС.</li><li>Пройди тест, затем продай компьютер или поставь в офис ради пассивного дохода. Периферия увеличивает доход офиса.</li></ol>`)}`; } },
  cases: { t: 'Кейсы', b: () => { const w = W3.st();
      return `<div class="ax-note">${SG.ico('shield', 16)} Гарантия: эпическое через ${30 - w.pity.e}, легендарное через ${150 - w.pity.l} открытий.</div>` + [1, 2, 0, 3].map(e => { const cs = W3.CASES.filter(c => c.era === e); return `<h3 class="ax-h">${e ? `Эпоха ${W3.ERA[e].n} <span class="sub">${W3.ERA[e].t}${W3.eraUnlocked(e) ? '' : ' · с ' + W3.ERA[e].lv + ' уровня'}</span>` : 'Особые'}</h3><div class="ax-cases">${cs.map(c => { const lk = W3.locked(c), fr = w.free[c.id] || 0, o = W3.odds(c);
        return `<div class="ax-case ax-panel${lk ? ' lk' : ''}" style="--c1:${c.col[0]};--c2:${c.col[1]}"><div class="ax-cart">${SG.ico(lk ? 'lock' : c.g, 36)}</div><div class="grow"><b>${c.n}</b><p>${c.d}</p><div class="ax-odds">${W3.ORDER.filter(r => o[r]).map(r => `<span style="--rc:${R(r).col}">${R(r).n} ${o[r] < 1 ? o[r].toFixed(2) : o[r].toFixed(1)}%</span>`).join('')}</div></div>
          <div>${lk ? `<span class="sub">с ${c.lvl} ур.</span>` : fr ? `<button class="ax-btn green" data-w3="open" data-id="${c.id}">Бесплатно ×${fr}</button>` : `<button class="ax-btn" data-w3="open" data-id="${c.id}" ${w.money < c.price ? 'disabled' : ''}>${money(c.price)}</button>`}</div></div>`; }).join('')}</div>`; }).join(''); },
    a: (a, b) => { if (a === 'open') W.openCase(b.dataset.id); } },
  inv: { t: 'Склад', b: () => { const w = W3.st(); let xs = w.inv.slice().reverse(); if (W.t) xs = xs.filter(x => W3.it(x).t === W.t);
      return `<div class="ax-chips">${[['', 'Всё'], ...Object.keys(W3.TYPES).map(k => [k, W3.TYPES[k].nn])].map(([k, n]) => `<button class="ax-chip${W.t === k ? ' on' : ''}" data-w3="t" data-t="${k}">${n} <small>${k ? w.inv.filter(x => W3.it(x).t === k).length : w.inv.length}</small></button>`).join('')}</div>
        ${xs.length ? `<div class="ax-parts">${xs.slice(0, 240).map(x => partCard(x)).join('')}</div>` : '<div class="ax-empty">Пусто — открой кейс или загляни в магазин.</div>'}`; },
    a: (a, b) => { if (a === 't') { W.t = b.dataset.t; W.render(); } if (a === 'part') W.partInfo(+b.dataset.u); } },
  build: { t: 'Сборочный стол', b: () => { const w = W3.st(), b = W3.bench(), miss = W3.missing(b); let xs = w.inv.filter(x => W3.SLOTS.includes(W3.it(x).t)); if (W.t && W3.SLOTS.includes(W.t)) xs = xs.filter(x => W3.it(x).t === W.t);
      xs.sort((p, q) => (W3.fit(b, W3.it(p).t, W3.it(p)) ? 1 : 0) - (W3.fit(b, W3.it(q).t, W3.it(q)) ? 1 : 0) || W3.it(q).year - W3.it(p).year);
      return `<div class="ax-build"><div class="ax-tray ax-panel"><div class="ax-chips sm">${[['', 'Все'], ...W3.SLOTS.map(k => [k, W3.TYPES[k].n])].map(([k, n]) => `<button class="ax-chip${W.t === k ? ' on' : ''}" data-w3="t" data-t="${k}">${n}</button>`).join('')}</div>
          <div class="ax-trayl">${xs.length ? xs.map(x => { const it = W3.it(x), err = W3.fit(b, it.t, it); return `<div class="ax-ti${err ? ' bad' : ''}${W.sel === x.u ? ' sel' : ''}" data-u="${x.u}" title="${esc(err || 'Перетащи в корпус или нажми дважды')}" style="--rc:${R(it.r).col}"><div class="ax-tim">${W3.draw(it)}</div><div class="grow"><b>${esc(it.name)}</b><small>${it.year} · ${spec(it)}</small>${err ? `<em>${esc(err)}</em>` : ''}</div></div>`; }).join('') : '<div class="ax-empty sm">Нет запчастей. Открой кейс или купи в магазине.</div>'}</div></div>
        <div class="ax-bench ax-panel"><div class="ax-board">${W3.inside(b)}${Object.keys(W3.ZONES).map(k => { const z = W3.ZONES[k]; return `<div class="ax-zone${b[k] ? ' full' : ''}" data-slot="${k}" style="left:${z[0]}%;top:${z[1]}%;width:${z[2]}%;height:${z[3]}%"><span>${b[k] ? '' : W3.TYPES[k].n}</span></div>`; }).join('')}</div>
          <div class="ax-slots">${W3.SLOTS.map(k => `<button class="ax-slot${b[k] ? ' on' : ''}" data-w3="unplace" data-slot="${k}" title="${b[k] ? 'Снять: ' + esc(b[k].name) : 'Пусто'}">${SG.ico(W3.TYPES[k].g, 14)}<span>${b[k] ? esc(W3.short(b[k])) : W3.TYPES[k].n}</span>${b[k] ? '<i>×</i>' : ''}</button>`).join('')}</div></div>
        <div class="ax-side"><div class="ax-panel ax-stagep"><div class="ax-stage ax-zone3d" data-slot="case">${W3.case3d(b, true)}</div><small class="sub">Крути корпус мышью или пальцем · сюда же перетаскивается корпус</small></div>
          ${panel(`<div class="ax-kv"><span>Платформа</span><b>${b.mb ? W3.PLAT[b.mb.plat].n : '—'}</b><span>Потребление</span><b>${W3.need(b)} Вт${b.psu ? ' / ' + b.psu.w + ' Вт' : ''}</b><span>Стоимость деталей</span><b>${money(Object.values(b).reduce((s, i) => s + W3.val(i), 0))}</b></div>
            ${miss.length ? `<p class="sub ax-miss">Не хватает: ${miss.join(', ')}</p>` : '<p class="ax-ok">Всё готово к сборке!</p>'}<div class="ax-row"><button class="ax-btn green big" data-w3="build" ${miss.length ? 'disabled' : ''}>${SG.ico('check', 16)} Собрать ПК</button><button class="ax-btn" data-w3="clear" ${Object.keys(b).length ? '' : 'disabled'}>Снять всё</button></div>`)}</div></div>`; },
    m: body => { mountBuild(body); },
    a: (a, b) => { if (a === 't') { W.t = b.dataset.t; W.render(); }
      if (a === 'unplace') { W3.unplace(b.dataset.slot); W3.snd.snap(); W.refresh(); }
      if (a === 'clear') { W3.clearBench(); W.refresh(); }
      if (a === 'build') { const r = W3.build(); if (r.err) return UI.toast({ title: 'Не собрать', text: r.err, icon: SG.ico('info', 24), color: '#c04040' }); SG.snd.play('jack'); W3.snd.fan(); SG.fx.confetti(innerWidth / 2, innerHeight / 3, ['#3ac06a', '#3ad0ff', '#fff'], 140); UI.toast({ title: 'ПК собран!', text: r.pc.name + ' — теперь включи его', icon: SG.ico('chip', 24), color: '#2aa84a' }); W.go('pcs', { hl: r.pc.u }); } } },
  pcs: { t: 'Мои компьютеры', b: p => { const w = W3.st(); if (!w.pcs.length) return `<div class="ax-empty">Собранных ПК пока нет. <button class="ax-btn green" data-w3="nav" data-p="build">К сборочному столу</button></div>`;
      return `<div class="ax-pcs">${w.pcs.slice().reverse().map(pc => { const c = W3.it(pc.parts.case), os = pc.os && SG.BYID[pc.os]; return `<div class="ax-pc ax-panel${p.hl === pc.u ? ' hl' : ''}"><div class="ax-pcimg">${W3.draw(c)}</div><div class="grow"><b>${esc(pc.name)}</b><p class="sub">${['cpu', 'gpu', 'ram', 'sto'].map(k => esc(W3.it(pc.parts[k]).name)).join(' · ')}</p>
        <div class="ax-kv sm"><span>SG Mark</span><b>${W3.score(pc).toLocaleString('ru-RU')}</b><span>Система</span><b>${os ? esc(os.name) : 'не загружалась'}</b><span>Тест</span><b>${pc.m ? `${pc.q}% → ×${pc.m}` : 'не пройден'}</b><span>Стоимость</span><b class="acc">${money(W3.pcVal(pc))}</b></div>
        <div class="ax-row"><button class="ax-btn green" data-w3="boot" data-u="${pc.u}">${SG.ico('power', 16)} Включить</button>${pc.m ? '' : `<button class="ax-btn" data-w3="test" data-u="${pc.u}">${SG.ico('target', 16)} Тест</button>`}<button class="ax-btn" data-w3="office" data-u="${pc.u}">${pc.office ? 'Из офиса' : 'В офис'}</button><button class="ax-btn" data-w3="sellpc" data-u="${pc.u}">${SG.ico('coin', 16)} Продать</button><button class="ax-btn ghost" data-w3="dis" data-u="${pc.u}">Разобрать</button></div></div></div>`; }).join('')}</div>`; },
    a: async (a, b) => { const u = +b.dataset.u, w = W3.st(), pc = w.pcs.find(p => p.u === u); if (!pc) return;
      if (a === 'boot') W.boot(pc);
      if (a === 'test') W.test(pc);
      if (a === 'office') { W3.accrue(); if (!pc.office && w.pcs.filter(p => p.office).length >= W3.slots()) return UI.toast({ title: 'В офисе нет мест', text: 'Купи улучшение «Офис побольше»', icon: SG.ico('home', 24), color: '#c08020' }); pc.office = !pc.office; SG.checkAch(); SG.save(); W.refresh(); }
      if (a === 'sellpc') { if (!(await UI.confirm('Продать компьютер?', `${pc.name} уйдёт коллекционеру за ${money(W3.pcVal(pc))}.`, 'Продать'))) return; W3.accrue(); const m = W3.sellPC(u); SG.snd.play('coin'); UI.toast({ title: '+' + money(m), text: pc.name, icon: SG.ico('coin', 24), color: '#2aa84a', sound: false }); W.refresh(); }
      if (a === 'dis') { if (!(await UI.confirm('Разобрать компьютер?', 'Детали вернутся на склад. Результат теста и бонус системы пропадут.', 'Разобрать'))) return; W3.accrue(); W3.disasm(u); W.refresh(); } } },
  office: { t: 'Офис', b: () => { const w = W3.st(), r = W3.rate(), inOff = w.pcs.filter(p => p.office);
      return `<div class="ax-grid3">${panel(`<small>Доход в час</small><div class="ax-big">${money(Math.round(r))}</div><span class="sub">9% стоимости ПК · периферия +${Math.round(W3.perBoost() * 100)}%</span>`)}${panel(`<small>Накоплено</small><div class="ax-big">${money(Math.floor(w.bank))}</div><span class="sub">копится до ${W3.capH()} ч</span>`)}${panel(`<small>Места</small><div class="ax-big">${inOff.length}<span>/${W3.slots()}</span></div><button class="ax-btn green" data-w3="collect" ${w.bank >= 1 ? '' : 'disabled'}>Забрать ${money(Math.floor(w.bank))}</button>`)}</div>
        <h3 class="ax-h">Компьютеры в офисе</h3><div class="ax-desks">${[...Array(W3.slots())].map((_, i) => { const pc = inOff[i]; return `<div class="ax-desk${pc ? ' on' : ''}">${pc ? `<div class="ax-dimg">${W3.draw(W3.it(pc.parts.case))}${w.per.mon ? `<div class="ax-dmon">${W3.draw(W3.it(w.per.mon))}</div>` : ''}</div><b>${esc(pc.name)}</b><small>${money(Math.round(W3.pcVal(pc) * .09 * (1 + W3.perBoost())))}/ч</small>` : '<div class="ax-dimg empty">+</div><small>Свободный стол</small>'}</div>`; }).join('')}</div>
        <p class="sub" style="margin-top:10px">Поставить ПК в офис можно на странице «Мои ПК». Периферия в разделе «Периферия» увеличивает доход всех компьютеров офиса.</p>`; },
    a: a => { if (a === 'collect') { const m = W3.collect(); if (m) { SG.snd.play('coin'); UI.toast({ title: '+' + money(m), text: 'Доход офиса', icon: SG.ico('chart', 24), color: '#2aa84a', sound: false }); } W.refresh(); } } },
  per: { t: 'Периферия', b: () => { const w = W3.st(), inv = w.inv.filter(x => W3.it(x).t === 'per');
      return `<p class="sub" style="margin-bottom:12px">Подключённая периферия увеличивает доход офиса: сейчас <b class="acc">+${Math.round(W3.perBoost() * 100)}%</b>. В каждый слот — одно устройство.</p><div class="ax-pslots">${Object.keys(W3.PSLOT).map(k => { const x = w.per[k], it = x && W3.it(x), alt = inv.filter(y => W3.it(y).slot === k);
        return `<div class="ax-pslot ax-panel"><div class="ax-row"><b class="grow">${W3.PSLOT[k]}</b>${it ? `<span class="acc">+${Math.round(W3.PBOOST[it.r] * 100)}%</span>` : ''}</div>${it ? `<div class="ax-pimg">${W3.draw(it)}</div><div class="ax-pn">${esc(it.name)}</div><div class="ax-pm">${rchip(it.r)}<span>${it.year}</span></div><button class="ax-btn sm" data-w3="uneq" data-slot="${k}">Отключить</button>` : '<div class="ax-pimg empty">—</div><div class="sub">Не подключено</div>'}
          ${alt.length ? `<div class="ax-alts">${alt.map(y => { const yi = W3.it(y); return `<button class="ax-alt" data-w3="eq" data-u="${y.u}" title="${esc(yi.name)} · +${Math.round(W3.PBOOST[yi.r] * 100)}%" style="--rc:${R(yi.r).col}">${W3.draw(yi)}</button>`; }).join('')}</div>` : ''}</div>`; }).join('')}</div>`; },
    a: (a, b) => { if (a === 'eq') { W3.equip(+b.dataset.u); W3.snd.snap(); W.refresh(); } if (a === 'uneq') { W3.unequip(b.dataset.slot); W.refresh(); } } },
  shop: { t: 'Магазин комплектующих', b: () => { const w = W3.st(), era = W.era;
      return `<p class="sub" style="margin-bottom:10px">Обычные детали можно купить напрямую — так проще закончить сборку. Процессоры, видеокарты и редкие вещи — только в кейсах.</p><div class="ax-chips">${[1, 2, 3].map(e => `<button class="ax-chip${era === e ? ' on' : ''}" data-w3="era" data-e="${e}" ${W3.eraUnlocked(e) ? '' : 'disabled'}>${W3.ERA[e].n}${W3.eraUnlocked(e) ? '' : ' · ' + W3.ERA[e].lv + ' ур.'}</button>`).join('')}</div>
        <div class="ax-parts">${W3.shopItems(era).map(it => `<div class="ax-part" style="--rc:${R(it.r).col}"><div class="ax-pimg">${W3.draw(it)}</div><div class="ax-pn">${esc(it.name)}</div><div class="ax-pm"><span>${W3.TYPES[it.t].n}</span><span>${it.year}</span></div><div class="ax-ps">${spec(it)}</div><button class="ax-btn sm" data-w3="buy" data-id="${it.id}" ${w.money < W3.shopPrice(it) ? 'disabled' : ''}>${money(W3.shopPrice(it))}</button></div>`).join('')}</div>`; },
    a: (a, b) => { if (a === 'era') { W.era = +b.dataset.e; W.render(); } if (a === 'buy') { const x = W3.buy(b.dataset.id); if (x) { SG.snd.play('buy'); UI.toast({ title: 'Куплено', text: W3.it(x).name, icon: SG.ico('cart', 24), color: '#2aa84a', ms: 1800 }); W.refresh(); } } } },
  up: { t: 'Улучшения', b: () => `<div class="ax-grid2">${W3.UPG.map(u => { const l = W3.st().up[u.id], c = l >= u.max ? null : u.cost[l]; return panel(`<div class="ax-row"><span class="ax-gi">${SG.ico(u.g, 24)}</span><div class="grow"><b>${u.n}</b><p class="sub">${u.d}</p><div class="ax-pips">${[...Array(u.max)].map((_, i) => `<i class="${i < l ? 'on' : ''}"></i>`).join('')}</div></div>${c == null ? '<span class="acc">Максимум</span>' : `<button class="ax-btn green" data-w3="up" data-id="${u.id}" ${W3.st().money < c ? 'disabled' : ''}>${money(c)}</button>`}</div>`); }).join('')}</div>
      <h3 class="ax-h">Тесты ПК</h3><div class="ax-grid2">${W3.GAMES.map(g => panel(`<div class="ax-row"><span class="ax-gi">${SG.ico(W3.gameOpen(g) ? g.g : 'lock', 24)}</span><div class="grow"><b>${g.n}</b><p class="sub">${g.d}</p></div>${W3.gameOpen(g) ? '<span class="acc">открыт</span>' : `<span class="sub">с ${g.lvl} ур.</span>`}</div>`)).join('')}</div>`,
    a: (a, b) => { if (a === 'up') { const u = W3.UPGM[b.dataset.id], l = W3.st().up[u.id]; if (l < u.max && W3.spend(u.cost[l])) { W3.accrue(); W3.st().up[u.id]++; W3.addXP(40); SG.snd.play('buy'); W.render(); } } } },
  worlds: { t: 'Миры', b: () => SG.worldsHTML(), a: (a, b) => SG.worldsAct(a, b) },
  set: { t: 'Настройки', b: () => `${panel(`<div class="ax-row"><div class="grow"><b>Звук</b><p class="sub">Писк BIOS, вентиляторы, диски</p></div><button class="ax-btn" data-w3="snd">${S().set.sound ? 'Выключить' : 'Включить'}</button></div>`)}${panel(`<div class="ax-row"><div class="grow"><b>Тема</b><p class="sub">Дневное небо или ночное — общая для всех миров</p></div><button class="ax-btn" data-w3="theme">${S().set.theme === 'light' ? 'Ночное небо' : 'Дневное небо'}</button></div>`)}${panel(`<div class="ax-row"><div class="grow"><b>Промокод</b><p class="sub">Действует в этом мире</p></div><input class="ax-promo" placeholder="Код" style="padding:7px 12px;border-radius:14px;border:1px solid var(--ax-stroke);background:rgba(255,255,255,.2);color:var(--ax-fg)"><button class="ax-btn green" data-w3="promo">Активировать</button></div>`)}${panel(`<div class="ax-row"><div class="grow"><b>Все настройки игры</b><p class="sub">Аккаунт, сохранения, графика — в мире систем</p></div><button class="ax-btn" data-w3="w1set">Открыть</button></div>`)}`,
    a: a => { if (a === 'promo') { const i = $('.ax-promo'), r = SG.promo(i.value); UI.toast({ title: r.err ? 'Промокод' : 'Промокод активирован', text: r.err || r.ok, icon: SG.ico('gem', 24), color: r.err ? '#c04040' : '#2aa84a' }); if (!r.err) { i.value = ''; W.render(); } return; } if (a === 'snd') { S().set.sound = !S().set.sound; SG.snd.setVol(); SG.save(); W.render(); } if (a === 'theme') { S().set.theme = S().set.theme === 'light' ? 'dark' : 'light'; UI.applySet(); SG.save(); W.render(); } if (a === 'w1set') { SG.setWorld(1); UI.go('settings'); } } }
};
W.PAGES = PAGES;

/* ---------- сборка: перетаскивание и вращение ---------- */
function mountBuild(body) {
  const stage = $('.ax-stage', body), cube = $('.w3cube', body);
  const setRot = () => { if (cube) cube.style.transform = `rotateX(${W.rot.x}deg) rotateY(${W.rot.y}deg)`; }; setRot();
  let rd = null; stage.addEventListener('pointerdown', e => { if (W.drag) return; rd = { x: e.clientX, y: e.clientY, rx: W.rot.x, ry: W.rot.y }; stage.setPointerCapture(e.pointerId); stage.classList.add('grab'); });
  stage.addEventListener('pointermove', e => { if (!rd) return; W.rot.y = rd.ry + (e.clientX - rd.x) * .5; W.rot.x = Math.max(-60, Math.min(40, rd.rx - (e.clientY - rd.y) * .4)); setRot(); });
  const stopR = () => { rd = null; stage.classList.remove('grab'); }; stage.addEventListener('pointerup', stopR); stage.addEventListener('pointercancel', stopR);
  let idle = performance.now(); const spin = t => { if (!stage.isConnected) return; if (!rd && !W.drag && t - idle > 2500) { W.rot.y += .12; setRot(); } requestAnimationFrame(spin); }; requestAnimationFrame(spin);
  stage.addEventListener('pointerdown', () => idle = performance.now() + 1e5); stage.addEventListener('pointerup', () => idle = performance.now());
  // перетаскивание деталей
  const zones = () => $$('.ax-zone, .ax-zone3d', body);
  const hl = it => zones().forEach(z => { const s = z.dataset.slot; z.classList.toggle('want', !!it && s === it.t && !W3.fit(W3.bench(), s, it)); z.classList.toggle('nope', !!it && s === it.t && !!W3.fit(W3.bench(), s, it)); });
  const drop = (u, slot) => { const err = W3.place(u, slot); if (err) { SG.snd.play('err'); UI.toast({ title: 'Не подходит', text: err, icon: SG.ico('info', 24), color: '#c04040', ms: 4200 }); return false; }
    W3.snd.snap(); const it = W3.BYID[W3.st().bench[slot].id]; if (slot === 'sto' && it.kind === 'hdd') W3.snd.hdd(.1); if (slot === 'case') W3.snd.fan(0, .01); W.sel = null; W.refresh(); return true; };
  $$('.ax-ti', body).forEach(el => {
    el.addEventListener('pointerdown', e => { if (e.button) return; const u = +el.dataset.u, x = W3.st().inv.find(y => y.u === u); if (!x) return; const it = W3.it(x); const sx = e.clientX, sy = e.clientY; let ghost = null;
      const mv = ev => { if (!ghost && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 6) { W.drag = true; ghost = UI.el(`<div class="ax-ghost">${W3.draw(it)}</div>`); document.body.appendChild(ghost); hl(it); el.classList.add('dragging'); }
        if (ghost) { ghost.style.transform = `translate(${ev.clientX - 45}px, ${ev.clientY - 45}px)`; const z = document.elementsFromPoint(ev.clientX, ev.clientY).find(n => n.dataset && n.dataset.slot); zones().forEach(n => n.classList.toggle('over', n === z)); } };
      const upf = ev => { removeEventListener('pointermove', mv); removeEventListener('pointerup', upf); removeEventListener('pointercancel', upf);
        if (ghost) { ghost.remove(); W.drag = false; el.classList.remove('dragging'); const z = document.elementsFromPoint(ev.clientX, ev.clientY).find(n => n.dataset && n.dataset.slot); hl(null); zones().forEach(n => n.classList.remove('over')); if (z) drop(u, z.dataset.slot); }
        else { // нажатие без перетаскивания: выбрать, повторное — поставить на место
          if (W.sel === u) drop(u, it.t); else { W.sel = u; $$('.ax-ti', body).forEach(n => n.classList.toggle('sel', +n.dataset.u === u)); hl(it); } } };
      addEventListener('pointermove', mv); addEventListener('pointerup', upf); addEventListener('pointercancel', upf); });
  });
  zones().forEach(z => z.addEventListener('click', () => { if (W.sel != null && !W.drag) drop(W.sel, z.dataset.slot); }));
  if (W.sel != null) { const x = W3.st().inv.find(y => y.u === W.sel); if (x) hl(W3.it(x)); }
}

/* ---------- открытие кейса ---------- */
W.openCase = cid => {
  const r = W3.open(cid); if (!r) { SG.snd.play('err'); UI.toast({ title: 'Не хватает денег', icon: SG.ico('coin', 24) }); return; }
  const it = W3.it(r.x), c = W3.CASE[cid], lv = R(it.r).lvl, pool = W3.pool(c), strip = [...Array(30)].map((_, i) => i === 26 ? it : SG.pick(pool));
  const ov = UI.el(`<div class="w3ov ax-reveal"><div class="ax-rv-t">${esc(c.n)}</div><div class="ax-strip"><div class="ax-track">${strip.map(d => `<div class="ax-si" style="--rc:${R(d.r).col}">${W3.draw(d)}</div>`).join('')}</div><i class="ax-needle"></i></div></div>`);
  document.body.appendChild(ov); SG.snd.play('open');
  const tr = $('.ax-track', ov), wpx = 128, target = 26 * wpx - (innerWidth / 2 - wpx / 2) + SG.rand(-40, 40); let t0 = performance.now(), last = -1; const D = S().set.fastReel ? 1800 : 3600;
  const f = t => { const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 4), x = target * e; tr.style.transform = `translateX(${-x}px)`; const i = Math.floor((x + innerWidth / 2) / wpx); if (i !== last) { last = i; SG.snd.play('tick'); } if (k < 1) requestAnimationFrame(f); else setTimeout(prize, 300); };
  requestAnimationFrame(f);
  const prize = () => { ov.innerHTML = `<div class="ax-prize" style="--rc:${R(it.r).col}"><div class="ax-glow"></div><div class="ax-pd">${W3.draw(it)}</div><div class="ax-pr">${R(it.r).n}${r.x.isNew ? ' · новое!' : ''} · ${W3.TYPES[it.t].n}</div><h2>${esc(it.name)}</h2><p>${it.year} · ${spec(it)} · ${money(W3.val(it))}</p>
    <div class="ax-row c">${W3.SLOTS.includes(it.t) ? '<button class="ax-btn green" data-a="bench">На сборочный стол</button>' : it.t === 'per' ? '<button class="ax-btn green" data-a="eq">Подключить</button>' : ''}<button class="ax-btn" data-a="keep">На склад</button>${W3.st().money >= c.price || W3.st().free[cid] ? '<button class="ax-btn" data-a="again">Ещё</button>' : ''}</div></div>`;
    SG.snd.play('reveal', Math.min(4, lv)); if (lv >= 3) SG.fx.confetti(innerWidth / 2, innerHeight / 3, [R(it.r).col, '#fff', '#3ad0ff'], lv >= 4 ? 220 : 110); if (lv >= 4) SG.shake();
    const close = () => { ov.remove(); unb(); }; const unb = SG.pushBack(() => { close(); W.render(); return true; });
    $$('[data-a]', ov).forEach(b => b.onclick = () => { close(); const a = b.dataset.a;
      if (a === 'bench') { const err = W3.place(r.x.u, it.t); if (err) UI.toast({ title: 'Пока не подходит к столу', text: err + '. Деталь на складе.', icon: SG.ico('info', 24), color: '#c08020', ms: 4500 }); W.go('build'); }
      else if (a === 'eq') { W3.equip(r.x.u); W.go('per'); } else if (a === 'again') W.openCase(cid); else W.render(); }); };
};

/* ---------- карточка детали ---------- */
W.partInfo = u => { const w = W3.st(), x = w.inv.find(y => y.u === u); if (!x) return; x.isNew = false; const it = W3.it(x);
  const ov = UI.el(`<div class="w3ov ax-modal"><div class="ax-panel ax-mcard"><button class="ax-x" data-a="x">${SG.ico('close', 18)}</button><div class="ax-mimg">${W3.draw(it)}</div><div class="grow"><div>${rchip(it.r)} <span class="sub">${W3.TYPES[it.t].n}</span></div><h2>${esc(it.name)}</h2><p class="sub">${it.year} · ${spec(it)}</p>
    ${it.t === 'media' ? `<p>Система: <b>${esc((SG.BYID[it.os] || {}).name || it.name)}</b>. Подходит для ПК примерно с ${it.year - 3} по ${it.year + 15} год.</p>` : ''}
    <div class="ax-kv"><span>Ценность</span><b>${money(W3.val(it))}</b><span>Продать сейчас</span><b class="acc">${money(W3.sellPart(x))}</b></div>
    <div class="ax-row">${W3.SLOTS.includes(it.t) ? '<button class="ax-btn green" data-a="bench">На сборочный стол</button>' : it.t === 'per' ? '<button class="ax-btn green" data-a="eq">Подключить</button>' : ''}<button class="ax-btn" data-a="sell">${SG.ico('coin', 16)} Продать</button></div></div></div></div>`);
  document.body.appendChild(ov); const close = () => { ov.remove(); unb(); W.refresh(); }; const unb = SG.pushBack(() => { close(); return true; });
  ov.addEventListener('click', e => { if (e.target === ov) return close(); const b = e.target.closest('[data-a]'); if (!b) return; const a = b.dataset.a;
    if (a === 'x') close(); if (a === 'sell') { const p = W3.sell(u); SG.snd.play('coin'); UI.toast({ title: '+' + money(p), text: it.name, icon: SG.ico('coin', 24), color: '#2aa84a', sound: false }); close(); }
    if (a === 'bench') { const err = W3.place(u, it.t); close(); if (err) UI.toast({ title: 'Не подходит', text: err, icon: SG.ico('info', 24), color: '#c04040', ms: 4200 }); else { W3.snd.snap(); W.go('build'); } }
    if (a === 'eq') { W3.equip(u); close(); W.go('per'); } });
};

/* ---------- тест ПК ---------- */
W.test = pc => {
  const ov = UI.el(`<div class="w3ov ax-modal"><div class="ax-panel ax-mcard col"><button class="ax-x" data-a="x">${SG.ico('close', 18)}</button><h2>Тест: ${esc(pc.name)}</h2><p class="sub">От результата зависит стоимость ПК (до ×2,6). Пройти тест можно один раз.</p><div class="ax-gbox"><div class="ax-row wrap">${W3.GAMES.map(g => `<button class="ax-btn${W3.st().evPick === g.id ? ' green' : ''}" data-a="g" data-id="${g.id}" ${W3.gameOpen(g) ? '' : 'disabled'}>${SG.ico(W3.gameOpen(g) ? g.g : 'lock', 16)} ${g.n}${W3.gameOpen(g) ? '' : ' · ' + g.lvl + ' ур.'}</button>`).join('')}</div></div></div></div>`);
  document.body.appendChild(ov); let stop = null; const close = () => { stop && stop(); ov.remove(); unb(); W.refresh(); }; const unb = SG.pushBack(() => { close(); return true; });
  ov.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b) return; if (b.dataset.a === 'x') close();
    if (b.dataset.a === 'g') { const gid = b.dataset.id; W3.st().evPick = gid; const box = UI.el(`<div class="g3 g3-${gid}"></div>`), gb = $('.ax-gbox', ov); gb.innerHTML = ''; gb.appendChild(box);
      stop = GAME[gid](box, (q, txt) => { stop = null; const m = Math.round((1 + 1.6 * Math.pow(Math.max(0, Math.min(1, q)), 1.1)) * 100) / 100; pc.m = m; pc.q = Math.round(q * 100); W3.st().st.plays++; W3.addXP(20 + Math.round(q * 50)); SG.save();
        if (q >= .85) { SG.snd.play('jack'); SG.fx.confetti(innerWidth / 2, innerHeight / 3, ['#3ac06a', '#3ad0ff'], 120); } else SG.snd.play(q >= .5 ? 'perfect' : 'near');
        gb.innerHTML = `<div class="ax-res"><div class="ax-big">×${m}</div><p>${esc(txt)} · результат ${pc.q}%</p><p>Стоимость ПК: <b class="acc">${money(W3.pcVal(pc))}</b></p><div class="ax-row"><button class="ax-btn green" data-a="x">Готово</button></div></div>`; }); } });
};

/* ---------- включение: POST, выбор носителя, загрузка ОС ---------- */
W.boot = pc => {
  const w = W3.st(), y = W3.pcYear(pc), it = k => W3.it(pc.parts[k]), cpu = it('cpu'), ram = it('ram'), sto = it('sto'), gpu = it('gpu'), mb = it('mb');
  const mon = w.per.mon ? W3.it(w.per.mon) : null, crt = mon ? mon.year < 2003 : y < 2003, mono = mon ? /монохром|5151/i.test(mon.name) : y < 1984;
  const ov = UI.el(`<div class="w3ov ax-boot"><div class="ax-monitor ${crt ? 'crt' : 'lcd'}${mono ? ' mono' : ''}"><div class="ax-screen"><pre class="ax-bios"></pre></div><i class="ax-led"></i></div><div class="ax-row c"><button class="ax-btn" data-a="x">${SG.ico('power', 16)} Выключить</button></div></div>`);
  document.body.appendChild(ov); const scr = $('.ax-bios', ov), screen = $('.ax-screen', ov); let dead = false; const T = []; const later = (f, ms) => T.push(setTimeout(() => !dead && f(), ms));
  const close = () => { dead = true; T.forEach(clearTimeout); ov.remove(); unb(); W.refresh(); }; const unb = SG.pushBack(() => { close(); return true; });
  $('[data-a=x]', ov).onclick = close;
  const line = (s, ms) => later(() => { scr.insertAdjacentHTML('beforeend', s + '\n'); }, ms);
  const kb = ram.kb; W3.snd.fan(0, .04); later(() => W3.snd.post(1, 0), 700); w.st.boots++; SG.checkAch();
  let t = 900;
  if (y >= 2012) { screen.classList.add('uefi'); scr.innerHTML = `<div class="ax-uefi"><b>${esc(mb.name.split(' ')[0])}</b><small>Нажмите DEL, чтобы войти в настройки UEFI</small><i class="ax-spin"></i></div>`; t = 2200; }
  else if (y >= 1990) { line(`<span class="ax-bl">SG Modular BIOS v${y < 2000 ? '4.51PG' : '6.00PG'}, An Energy Friendly Ally</span>`, t); line(`Copyright (C) ${y - 2}-${y}, miron1126 TechVerse Software, Inc.`, t += 150); line('', t += 50); line(`${esc(mb.name)} · ${W3.PLAT[mb.plat].n}`, t += 200); line('', t += 50); line(`Main Processor : ${esc(cpu.name)}`, t += 300);
    const memT = t += 300; later(() => { const ln = document.createElement('span'); scr.appendChild(ln); const t0 = performance.now(); const f = () => { if (dead) return; const k = Math.min(1, (performance.now() - t0) / 900); ln.textContent = `Memory Testing : ${Math.floor(kb * k)}K${k >= 1 ? ' OK' : ''}\n`; if (k < 1) requestAnimationFrame(f); }; f(); }, memT);
    line('', t += 1000); line(`Detecting Primary Master ... ${esc(sto.name)}`, t += 400); line(`Display Adapter : ${esc(gpu.name)}`, t += 300); later(() => W3.snd.hdd(), t - 300); t += 500; }
  else { line(`SG-BIOS (C) ${y} miron1126 TechVerse`, t); const memT = t += 300; later(() => { const ln = document.createElement('span'); scr.appendChild(ln); const t0 = performance.now(); const f = () => { if (dead) return; const k = Math.min(1, (performance.now() - t0) / 1100); ln.textContent = `${Math.floor(kb * k)} KB OK\n`; if (k < 1) requestAnimationFrame(f); }; f(); }, memT); line('', t += 1300); later(() => W3.snd.hdd(), t); t += 500; }
  // выбор носителя
  later(() => { const media = w.inv.filter(x => W3.it(x).t === 'media').map(x => ({ x, m: W3.it(x) })).map(o => Object.assign(o, { err: W3.osFit(pc, o.m) })).sort((a, b) => (a.err ? 1 : 0) - (b.err ? 1 : 0) || Math.abs(a.m.year - y) - Math.abs(b.m.year - y));
    screen.classList.remove('uefi');
    const box = UI.el(`<div class="ax-bootmenu"><b>${y >= 2012 ? 'Меню загрузки' : 'Boot Device Menu'}</b>${media.length ? '' : `<p class="ax-nodisk">${y < 1990 ? 'Non-System disk or disk error<br>Replace and press any key when ready' : 'NO BOOT DEVICE AVAILABLE'}</p><p class="sub">Нужен загрузочный носитель с системой подходящих лет — ищи в кейсах «${y < 2000 ? 'Дискеты и компакт-диски' : y < 2011 ? 'CD, DVD и первые флешки' : 'Флешки с системами'}».</p>`}<div class="ax-media">${media.slice(0, 30).map(o => `<button class="ax-mi${o.err ? ' bad' : ''}" data-u="${o.x.u}" ${o.err ? 'disabled' : ''} title="${esc(o.err || '')}"><span class="ax-mic">${W3.draw(o.m)}</span><span class="grow"><b>${esc(o.m.name)}</b><small>${W3.MEDIA[o.m.kind]} · ${o.m.year}${o.err ? ' — ' + esc(o.err) : Math.abs(o.m.year - y) <= 2 ? ' · идеально для этого ПК' : ''}</small></span></button>`).join('')}</div></div>`);
    scr.innerHTML = ''; scr.appendChild(box);
    box.addEventListener('click', e => { const b = e.target.closest('.ax-mi'); if (!b || b.disabled) return; const o = media.find(q => q.x.u === +b.dataset.u); go(o.m); }); }, t + 300);
  const go = m => { scr.innerHTML = `${y < 2012 ? `Booting from ${W3.MEDIA[m.kind]}...\n` : ''}<span class="ax-cur">_</span>`; if (m.kind.startsWith('fd')) W3.snd.floppy(); else if (m.kind === 'cd') W3.snd.cd(); else W3.snd.hdd();
    const perfect = Math.abs(m.year - y) <= 2, first = !pc.os; pc.os = m.os; pc.osm = Math.max(pc.osm || 1, perfect ? 1.25 : 1.1); W3.addXP(first ? 60 : 15); SG.checkAch(); SG.save();
    later(() => { close(); const os = SG.BYID[m.os]; if (!os) return; const g = { u: -1, id: m.os, ed: 'r', guest: 1, hint: `Твой ПК «${esc(pc.name)}» · загружено с носителя «${esc(W3.MEDIA[m.kind])}»${perfect ? ' · система своей эпохи: +25% к стоимости' : ' · +10% к стоимости'}`, tag: 'Мир сборки ПК' }; SG.OS.launch(g); }, 1200); };
};

/* ================= разблокировка и интеграция ================= */
W3.canUnlock = () => { const s = S(); return !!(s.w2 && s.w2.on && s.w2.lvl >= W3.NEED2 && s.w2.money >= W3.UNLOCK && s.world === 2); };
W3.unlockText = () => { const s = S(); return !(s.w2 && s.w2.on) ? 'сначала открой Мир устройств' : `нужен ${W3.NEED2} уровень и ${money(W3.UNLOCK)} в Мире устройств`; };
W3.unlock = async () => { if (!W3.canUnlock()) { UI.toast({ title: 'Пока закрыто', text: 'Мир сборки ПК: ' + W3.unlockText() + (S().world !== 2 ? ' (открывается из Мира устройств)' : ''), icon: SG.ico('lock', 24) }); return; }
  if (!(await UI.confirm('Перерождение 3', `Открыть Мир сборки ПК за ${money(W3.UNLOCK)} Мира устройств? Ты получишь ${money(3000)}, бесплатные кейсы и стартовый набор деталей IBM PC 1981 года.`, 'Открыть'))) return;
  if (!SG.W2.spend(W3.UNLOCK)) return; const w = W3.st(); w.on = 1; S().st.w3t = Date.now(); W3.buildMedia();
  ['Бежевый десктоп в стиле IBM PC', 'XT-клон Turbo 10 МГц', 'Intel 8088 4,77 МГц', 'DIP-микросхемы 64 КБ', 'IBM MDA (монохромный текст)', 'Miniscribe 3425 20 МБ', 'Блок питания XT 63 Вт', 'MS-DOS 1.25'].forEach(n => { const it = W3.ITEMS.find(i => i.name === n); if (it) { const x = W3.newInst(it.id); x.isNew = true; w.inv.push(x); w.seen[it.id] = 1; } });
  SG.checkAch(); SG.save(); SG.snd.play('jack'); SG.worldFx(3); };
SG.on('w3', () => { if (W.active()) { const m = $('.w3m'); if (m) m.textContent = money(W3.st().money); } });
setTimeout(() => { const s = S(); if (s && s.world === 3 && s.w3 && s.w3.on) { document.body.classList.add('world3'); W.render(); } }, 70);

/* ================= достижения ================= */
const A = (id, n, d, g, m, x, test, prog) => SG.ACH.push({ id, n, d, g, m: Math.round(m * .3 / 10) * 10, x, test, prog });
A('w3', 'Перерождение 3', 'Открой Мир сборки ПК', 'chip', 0, 800, s => !!(s.w3 && s.w3.on));
A('w3pc', 'Первая сборка', 'Собери свой первый компьютер', 'chip', 3000, 200, s => s.w3 && s.w3.st.built >= 1);
A('w3pc10', 'Сборочный цех', 'Собери 10 компьютеров', 'layers', 15000, 500, s => s.w3 && s.w3.st.built >= 10, s => [Math.min(10, s.w3 ? s.w3.st.built : 0), 10]);
A('w3boot', 'Загрузка пошла', 'Включи собранный ПК', 'power', 2000, 150, s => s.w3 && s.w3.st.boots >= 1);
A('w3era3', 'Эпоха RGB', 'Достигни 40 уровня в Мире сборки ПК', 'sparkle', 60000, 0, s => s.w3 && s.w3.lvl >= 40, s => [Math.min(40, s.w3 ? s.w3.lvl : 0), 40]);
A('w3off', 'Свой офис', 'Поставь 3 компьютера в офис', 'chart', 10000, 300, s => s.w3 && (s.w3.pcs || []).filter(p => p.office).length >= 3);
A('w3per', 'Полный стол', 'Подключи периферию во все 9 слотов', 'keyboard', 25000, 500, s => s.w3 && Object.keys(s.w3.per || {}).filter(k => s.w3.per[k]).length >= 9);
})(window.SG);
