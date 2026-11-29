/* miron1126 TechVerse — оценщики: мини-игры, которыми оценивается запущенная система.
 * «Слайдер» доступен сразу, остальные открываются с уровнем (или покупаются заранее).
 * Каждая игра даёт три попытки с результатом «центр / рядом / мимо», как и слайдер,
 * а более поздние оценщики добавляют небольшой бонус к стоимости. */
'use strict';
(function (SG) {
const { $, $$, esc } = SG;
const money = n => SG.money(n);

const EV = SG.EVALS = [
  { id: 'slider', n: 'Слайдер', lvl: 1, g: 'slider', col: '#d89a00', b: 0, d: 'Останови бегунок в зелёной зоне', small: 1 },
  { id: 'ring', n: 'Кольцо', lvl: 3, g: 'rotate', col: '#1ba1e2', b: .02, d: 'Стрелка бежит по кругу — останови её в секторе', small: 1 },
  { id: 'pulse', n: 'Пульс', lvl: 6, g: 'target', col: '#d80073', b: .04, d: 'Круг сжимается — жми, когда он совпадёт с кольцом', small: 1 },
  { id: 'stack', n: 'Башня', lvl: 10, g: 'layers', col: '#60a917', b: .06, d: 'Роняй блоки ровно на башню', small: 1 },
  { id: 'react', n: 'Реакция', lvl: 14, g: 'bolt', col: '#e51400', b: .08, d: 'Жди зелёный и жми как можно быстрее', small: 1 },
  { id: 'memory', n: 'Память', lvl: 18, g: 'chip', col: '#6a00ff', b: .10, d: 'Запомни, какие ячейки загорелись, и повтори', small: 0 },
  { id: 'aim', n: 'Прицел', lvl: 23, g: 'target', col: '#fa6800', b: .12, d: 'Стреляй, когда цель под перекрестием', small: 1 },
  { id: 'wave', n: 'Сигнал', lvl: 28, g: 'signal', col: '#00aba9', b: .14, d: 'Совмести свою волну с эталонной', small: 1 },
  { id: 'slots', n: 'Барабаны', lvl: 34, g: 'dice', col: '#a20025', b: .16, d: 'Останови каждый барабан на эмблеме системы', small: 1 },
  { id: 'radar', n: 'Радар', lvl: 40, g: 'wifi', col: '#008a00', b: .18, d: 'Лови зелёную точку лучом радара', small: 1 },
  { id: 'code', n: 'Взлом', lvl: 48, g: 'lock', col: '#647687', b: .20, d: 'Набери код из символов, пока не вышло время', small: 0 },
  { id: 'balance', n: 'Баланс', lvl: 58, g: 'magnet', col: '#825a2c', b: .22, d: 'Держи — и удерживай маркер в зоне', small: 1, hold: 1 },
  { id: 'metro', n: 'Метроном', lvl: 70, g: 'music', col: '#aa00ff', b: .25, d: 'Жми в такт, когда маятник проходит центр', small: 1 }
];
const EVM = SG.EVM = {}; EV.forEach(e => EVM[e.id] = e);
SG.evOpen = e => SG.S.lvl >= e.lvl || !!(SG.S.evUn && SG.S.evUn[e.id]);
SG.evPrice = e => e.lvl * 450;
SG.evBonus = id => (EVM[id] && EVM[id].b) || 0;
SG.evNext = () => EV.find(e => !SG.evOpen(e));
SG.evBuy = id => {
  const e = EVM[id], S = SG.S; if (!e || SG.evOpen(e)) return false;
  if (!SG.spend(SG.evPrice(e), 'key')) return false;
  S.evUn = S.evUn || {}; S.evUn[id] = 1; SG.addXP(40); SG.checkAch(); SG.save(); SG.emit('ev', id); return true;
};

/* ---------- общие помощники ---------- */
const TAU = Math.PI * 2;
const angDiff = (a, b) => { let d = ((a - b) % 360 + 540) % 360 - 180; return d; };
const glow = (cx, col, b) => { cx.shadowColor = col; cx.shadowBlur = b; };
const KCOL = { p: '#2ed069', n: '#f2b23a', m: '#8a8f9e' };

/* ---------- игры ----------
 * Каждая игра — функция (api) → { press?, next(att), down?, up?, key? }.
 * Ошибка меряется в «единицах слайдера»: 0 — точно в центре, ±cfg.perf/2 — край зелёной зоны. */
const GAMES = {};

GAMES.slider = api => {
  const { cfg } = api;
  api.stage.classList.add('ev-dom');
  api.stage.innerHTML = `<div class="ev-sl"><div class="sl-bar"><div class="sl-z sl-n" style="left:${50 - cfg.perf / 2 - cfg.near}%;width:${cfg.perf + cfg.near * 2}%"></div><div class="sl-z sl-p" style="left:${50 - cfg.perf / 2}%;width:${cfg.perf}%"></div><div class="sl-m"></div></div>
    <div class="sl-lg"><span><i class="p"></i>центр ×${SG.MUL.p}</span><span><i class="n"></i>рядом ×${SG.MUL.n}</span><span><i class="m"></i>мимо ×1</span></div></div>`;
  const bar = $('.sl-bar', api.stage), mk = $('.sl-m', api.stage);
  let pos = SG.rand(5, 95), dir = Math.random() < .5 ? 1 : -1;
  api.loop(dt => {
    if (api.locked()) return; let sp = cfg.speed(api.att()); if (cfg.magnet && Math.abs(pos - 50) < cfg.perf / 2 + 6) sp *= 1 - cfg.magnet * .17;
    pos += dir * sp * dt; if (pos > 100) { pos = 200 - pos; dir = -1; } if (pos < 0) { pos = -pos; dir = 1; } mk.style.left = pos + '%';
  });
  api.on(bar, 'pointerdown', e => { e.preventDefault(); g.press(); });
  const g = {
    press() {
      if (api.locked()) return; const k = SG.hitKind(pos, cfg);
      const m = document.createElement('div'); m.className = 'sl-g g-' + k; m.style.left = pos + '%'; bar.appendChild(m);
      if (k === 'm') { bar.classList.remove('shk'); void bar.offsetWidth; bar.classList.add('shk'); }
      const r = mk.getBoundingClientRect(); api.hit(k, r.left + r.width / 2, r.top + r.height / 2);
    },
    next() { pos = Math.random() < .5 ? 3 : 97; dir = pos < 50 ? 1 : -1; }
  };
  return g;
};

GAMES.ring = api => {
  const { cfg } = api, V = api.cv();
  let a = SG.rand(0, 360), dir = 1, T = SG.rand(0, 360), trail = [];
  const g = {
    press() { if (api.locked()) return; const k = SG.hitKind(50 + angDiff(a, T) / 3.6, cfg); g.kind = k; g.at = a; api.hit(k, ...V.pt(Math.cos((a - 90) * Math.PI / 180) * V.R * .78, Math.sin((a - 90) * Math.PI / 180) * V.R * .78)); },
    next(att) { dir = att % 2 ? -1 : 1; T = (a + dir * SG.rand(140, 250) + 360) % 360; g.kind = null; trail = []; }
  };
  api.loop(dt => {
    if (!api.locked()) { a = (a + dir * cfg.speed(api.att()) * 3.6 * dt * (cfg.magnet && Math.abs(angDiff(a, T)) < cfg.perf * 1.8 + 20 ? 1 - cfg.magnet * .17 : 1) + 360) % 360; trail.push(a); if (trail.length > 14) trail.shift(); }
    const { cx, W, H } = V.begin(), R = V.R = Math.min(W, H) * .4, ox = W / 2, oy = H / 2, rad = d => (d - 90) * Math.PI / 180;
    cx.lineCap = 'round';
    cx.lineWidth = R * .2; cx.strokeStyle = '#ffffff12'; cx.beginPath(); cx.arc(ox, oy, R * .78, 0, TAU); cx.stroke();
    const arc = (half, col, gl) => { cx.save(); cx.strokeStyle = col; if (gl) glow(cx, col, 18); cx.lineCap = 'butt'; cx.beginPath(); cx.arc(ox, oy, R * .78, rad(T - half), rad(T + half)); cx.stroke(); cx.restore(); };
    arc((cfg.perf / 2 + cfg.near) * 3.6, '#f2b23a'); arc(cfg.perf / 2 * 3.6, '#2ed069', 1);
    for (let i = 0; i < 60; i++) { const r1 = R * (i % 5 ? .97 : .93); cx.strokeStyle = i % 5 ? '#ffffff22' : '#ffffff55'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(ox + Math.cos(i * TAU / 60) * r1, oy + Math.sin(i * TAU / 60) * r1); cx.lineTo(ox + Math.cos(i * TAU / 60) * R, oy + Math.sin(i * TAU / 60) * R); cx.stroke(); }
    trail.forEach((t, i) => { cx.strokeStyle = `rgba(255,255,255,${i / trail.length * .25})`; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(ox, oy); cx.lineTo(ox + Math.cos(rad(t)) * R * .9, oy + Math.sin(rad(t)) * R * .9); cx.stroke(); });
    const nc = g.kind ? KCOL[g.kind] : '#fff';
    cx.save(); glow(cx, nc, 16); cx.strokeStyle = nc; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(ox, oy); cx.lineTo(ox + Math.cos(rad(a)) * R * .95, oy + Math.sin(rad(a)) * R * .95); cx.stroke(); cx.restore();
    cx.fillStyle = '#1d2230'; cx.beginPath(); cx.arc(ox, oy, R * .22, 0, TAU); cx.fill(); cx.strokeStyle = nc; cx.lineWidth = 3; cx.stroke();
    V.emb(ox, oy, R * .3);
  });
  api.on(V.c, 'pointerdown', e => { e.preventDefault(); g.press(); });
  return g;
};

GAMES.pulse = api => {
  const { cfg } = api, V = api.cv();
  let r = 100, beat = 0, flash = 0, res = null;
  const g = {
    press() { if (api.locked()) return; res = { r, k: SG.hitKind(50 + (r - 50), cfg) }; flash = 1; api.hit(res.k, ...V.pt(0, 0)); },
    next() { r = 100; res = null; }
  };
  api.loop((dt, t) => {
    if (!api.locked()) { let sp = cfg.speed(api.att()) * .85; if (cfg.magnet && Math.abs(r - 50) < cfg.perf / 2 + 6) sp *= 1 - cfg.magnet * .17; r -= sp * dt; if (r < 0) { r = 100; beat++; } }
    flash = Math.max(0, flash - dt * 2);
    const { cx, W, H } = V.begin(), R = Math.min(W, H) * .46 / 100, ox = W / 2, oy = H / 2;
    const band = (r0, r1, col, gl) => { cx.save(); if (gl) glow(cx, col, 20); cx.strokeStyle = col; cx.lineWidth = Math.max(1, (r1 - r0) * R); cx.beginPath(); cx.arc(ox, oy, (r0 + r1) / 2 * R, 0, TAU); cx.stroke(); cx.restore(); };
    band(50 - cfg.perf / 2 - cfg.near, 50 + cfg.perf / 2 + cfg.near, '#f2b23a55'); band(50 - cfg.perf / 2, 50 + cfg.perf / 2, '#2ed069', 1);
    const hb = 1 + Math.sin(t * 6) * .04; V.emb(ox, oy, 28 * R * hb);
    const rr = res ? res.r : r, col = res ? KCOL[res.k] : '#fff';
    cx.save(); glow(cx, col, 22); cx.strokeStyle = col; cx.lineWidth = 4; cx.beginPath(); cx.arc(ox, oy, Math.max(1, rr * R), 0, TAU); cx.stroke(); cx.restore();
    for (let i = 1; i <= 3; i++) { const e = rr + i * 9; if (e < 100) { cx.strokeStyle = `rgba(255,255,255,${.12 / i})`; cx.lineWidth = 2; cx.beginPath(); cx.arc(ox, oy, e * R, 0, TAU); cx.stroke(); } }
    if (flash) { cx.fillStyle = SG.rgba(col, flash * .25); cx.fillRect(0, 0, W, H); }
  });
  api.on(V.c, 'pointerdown', e => { e.preventDefault(); g.press(); });
  return g;
};

GAMES.stack = api => {
  const { cfg, it } = api, V = api.cv();
  const BW = 30; let x = 0, dir = 1, tower = [{ x: 50, k: 'base' }], drop = null, cam = 0;
  const g = {
    press() { if (api.locked() || drop) return; const k = SG.hitKind(x, cfg); drop = { x, y: 0, k }; api.hit(k, ...V.pt(0, 0)); },
    next() { x = Math.random() < .5 ? 0 : 100; dir = x ? -1 : 1; }
  };
  api.loop(dt => {
    if (!api.locked() && !drop) { let sp = cfg.speed(api.att()); if (cfg.magnet && Math.abs(x - 50) < cfg.perf / 2 + 6) sp *= 1 - cfg.magnet * .17; x += dir * sp * dt; if (x > 100) { x = 200 - x; dir = -1; } if (x < 0) { x = -x; dir = 1; } }
    const { cx, W, H } = V.begin(), U = W / 140, bh = Math.min(34, H / 7), base = H - 16;
    if (drop) { drop.y += dt * 9; if (drop.y >= 1) { tower.push({ x: 50 + (drop.x - 50) * .6, k: drop.k }); drop = null; } }
    const want = Math.max(0, tower.length - 3) * bh; cam += (want - cam) * Math.min(1, dt * 6);
    const gx = W / 2 - 50 * U - 20 * U;
    const block = (bx, y, k) => {
      const px = gx + 20 * U + (bx - BW / 2) * U, w = BW * U, c1 = k === 'base' ? '#3a4255' : k === 'n0' ? SG.light(it.c1, .2) : k === 'p' ? it.c1 : k === 'n' ? SG.mix(it.c1, '#f2b23a', .5) : '#6b7080';
      cx.fillStyle = SG.dark(c1, .35); cx.beginPath(); cx.moveTo(px + w, y); cx.lineTo(px + w + 10, y - 8); cx.lineTo(px + w + 10, y - 8 + bh); cx.lineTo(px + w, y + bh); cx.fill();
      cx.fillStyle = SG.light(c1, .25); cx.beginPath(); cx.moveTo(px, y); cx.lineTo(px + 10, y - 8); cx.lineTo(px + w + 10, y - 8); cx.lineTo(px + w, y); cx.fill();
      const gr = cx.createLinearGradient(0, y, 0, y + bh); gr.addColorStop(0, c1); gr.addColorStop(1, SG.dark(c1, .2)); cx.fillStyle = gr; cx.fillRect(px, y, w, bh);
      if (k === 'p') { cx.save(); glow(cx, '#2ed069', 14); cx.strokeStyle = '#2ed069'; cx.lineWidth = 2; cx.strokeRect(px + 1, y + 1, w - 2, bh - 2); cx.restore(); }
    };
    // направляющие зоны
    const zx = gx + 20 * U + (50 - cfg.perf / 2) * U;
    cx.fillStyle = '#2ed06918'; cx.fillRect(zx, 0, cfg.perf * U, H); cx.fillStyle = '#f2b23a10'; cx.fillRect(zx - cfg.near * U, 0, cfg.near * U, H); cx.fillRect(zx + cfg.perf * U, 0, cfg.near * U, H);
    tower.forEach((b, i) => block(b.x, base - (i + 1) * bh + cam, b.k));
    const top = base - (tower.length + 1) * bh + cam;
    if (drop) block(drop.x, SG.lerp(top - bh * 1.6, top, drop.y * drop.y), drop.k);
    else if (!api.locked()) block(x, top - bh * 1.6, 'n0');
  });
  api.on(V.c, 'pointerdown', e => { e.preventDefault(); g.press(); });
  return g;
};

GAMES.react = api => {
  const { cfg } = api, V = api.cv(), tol = api.tol, pT = 190 + 140 * tol, nT = pT + 170;
  let st = 'wait', tGo = 0, tIn = 0, rt = 0, msg = '';
  const arm = () => { st = 'wait'; tIn = performance.now(); tGo = tIn + SG.rand(1100, 3200) * (SG.S.up.ssd ? .8 : 1); msg = ''; };
  arm();
  const g = {
    press() {
      if (api.locked()) return; const n = performance.now();
      if (st === 'wait') { st = 'res'; msg = 'Фальстарт!'; api.hit('m', ...V.pt(0, 0)); return; }
      if (st === 'go') { rt = n - tGo; st = 'res'; const k = rt <= pT ? 'p' : rt <= nT ? 'n' : 'm'; msg = Math.round(rt) + ' мс'; api.hit(k, ...V.pt(0, 0)); }
    },
    next() { arm(); }
  };
  api.loop(() => {
    const n = performance.now();
    if (st === 'wait' && n >= tGo && !api.locked()) { st = 'go'; SG.snd.play('tick'); }
    if (st === 'go' && n - tGo > 1400 && !api.locked()) { st = 'res'; msg = 'Слишком медленно'; api.hit('m', ...V.pt(0, 0)); }
    const { cx, W, H } = V.begin();
    const col = st === 'wait' ? '#b3261e' : st === 'go' ? '#1f9d4c' : '#1d2230';
    cx.fillStyle = col; cx.fillRect(0, 0, W, H);
    if (st === 'go') { const k = Math.min(1, (n - tGo) / pT); cx.fillStyle = '#ffffff22'; cx.fillRect(0, H - 8, W * k, 8); }
    cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
    const big = Math.min(46, W / 9);
    cx.font = `800 ${big}px Segoe UI, sans-serif`;
    cx.fillText(st === 'wait' ? 'Жди…' : st === 'go' ? 'ЖМИ!' : msg, W / 2, H / 2 - 8);
    cx.font = `400 ${Math.max(11, big * .32)}px Segoe UI, sans-serif`; cx.globalAlpha = .75;
    cx.fillText(st === 'res' ? '' : `центр ≤ ${Math.round(pT)} мс · рядом ≤ ${Math.round(nT)} мс`, W / 2, H / 2 + big * .75); cx.globalAlpha = 1;
  });
  api.on(V.c, 'pointerdown', e => { e.preventDefault(); g.press(); });
  return g;
};

GAMES.memory = api => {
  const { lvl } = api;
  api.stage.classList.add('ev-dom');
  api.stage.innerHTML = `<div class="ev-mem"><div class="evm-t">Смотри…</div><div class="evm-g">${[...Array(9)].map((_, i) => `<button data-i="${i}"><span>${i < 3 ? i + 7 : i < 6 ? i + 1 : i - 5}</span></button>`).join('')}</div></div>`;
  const cells = $$('.evm-g button', api.stage), tt = $('.evm-t', api.stage);
  let seq = [], pos = 0, err = 0, phase = 'show', run = 0;
  const light = (i, cls, ms) => { cells[i].classList.add(cls); api.later(() => cells[i].classList.remove(cls), ms); };
  const show = att => {
    const len = Math.min(7, 3 + att + Math.floor(lvl / 2)), step = Math.max(300, 560 - lvl * 40);
    seq = []; while (seq.length < len) { const i = SG.randi(0, 8); if (i !== seq[seq.length - 1]) seq.push(i); }
    pos = 0; err = 0; phase = 'show'; tt.textContent = `Смотри: ${len} ячеек`; const my = ++run;
    seq.forEach((i, n) => api.later(() => { if (my !== run) return; light(i, 'on', step * .75); SG.snd.tone(330 + i * 70, .12, 'triangle', .06); }, 500 + n * step));
    api.later(() => { if (my !== run) return; phase = 'in'; tt.textContent = 'Повтори!'; }, 500 + len * step);
  };
  const tap = i => {
    if (phase !== 'in' || api.locked()) return;
    if (i === seq[pos]) { light(i, 'ok', 220); SG.snd.tone(330 + i * 70, .1, 'triangle', .06); pos++; }
    else { light(i, 'bad', 300); err++; SG.snd.play('err'); tt.textContent = err === 1 ? 'Ошибка! Ещё одна — и мимо' : 'Мимо'; }
    if (err >= 2) { phase = 'res'; api.hit('m'); return; }
    if (pos >= seq.length) { phase = 'res'; tt.textContent = err ? 'С одной ошибкой' : 'Без ошибок!'; const r = cells[i].getBoundingClientRect(); api.hit(err ? 'n' : 'p', r.left + r.width / 2, r.top + r.height / 2); }
  };
  cells.forEach(b => api.on(b, 'pointerdown', e => { e.preventDefault(); tap(+b.dataset.i); }));
  const KP = { 7: 0, 8: 1, 9: 2, 4: 3, 5: 4, 6: 5, 1: 6, 2: 7, 3: 8 };
  show(0);
  return { key(e) { if (KP[e.key] != null) { tap(KP[e.key]); return true; } }, next(att) { show(att); }, noBtn: 1 };
};

GAMES.aim = api => {
  const { cfg } = api, V = api.cv();
  let t = SG.rand(0, 10), fx = SG.rand(.7, 1.1), fy = SG.rand(1.3, 1.9), ph = SG.rand(0, 3), tx = 50, ty = 50, shot = null, hole = [];
  const g = {
    press() { if (api.locked()) return; const d = Math.hypot(tx - 50, ty - 50) * 1.15, k = SG.hitKind(50 + d, cfg); shot = { k, t: 1 }; hole.push([tx, ty, k]); api.hit(k, ...V.pt(0, 0)); },
    next() { fx = SG.rand(.7, 1.1); fy = SG.rand(1.3, 1.9); ph = SG.rand(0, 3); shot = null; }
  };
  api.loop(dt => {
    if (!api.locked()) { let sp = cfg.speed(api.att()) / 60; if (cfg.magnet && Math.hypot(tx - 50, ty - 50) < cfg.perf / 2 + 6) sp *= 1 - cfg.magnet * .17; t += dt * sp; tx = 50 + 42 * Math.sin(t * fx * 1.6 + ph); ty = 50 + 40 * Math.sin(t * fy * 1.6); }
    const { cx, W, H } = V.begin(), M = Math.min(W, H) / 100, ox = W / 2, oy = H / 2;
    cx.strokeStyle = '#2ed06914'; cx.lineWidth = 1; for (let x = ox % 24; x < W; x += 24) { cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x, H); cx.stroke(); } for (let y = oy % 24; y < H; y += 24) { cx.beginPath(); cx.moveTo(0, y); cx.lineTo(W, y); cx.stroke(); }
    const P = (x, y) => [ox + (x - 50) * M, oy + (y - 50) * M];
    hole.forEach(([x, y, k]) => { const [px, py] = P(x, y); cx.fillStyle = KCOL[k]; cx.beginPath(); cx.arc(px, py, 3, 0, TAU); cx.fill(); });
    const [px, py] = P(tx, ty); const rings = [cfg.perf / 2 + cfg.near, cfg.perf / 2 + cfg.near * .5, cfg.perf / 2];
    rings.forEach((r, i) => { cx.fillStyle = i % 2 ? '#fff' : '#e51400'; cx.beginPath(); cx.arc(px, py, Math.max(3, r / 1.15 * M), 0, TAU); cx.fill(); });
    cx.save(); glow(cx, '#2ed069', 10); cx.strokeStyle = shot ? KCOL[shot.k] : '#2ed069'; cx.lineWidth = 2;
    const cr = Math.max(10, (cfg.perf / 2 + cfg.near) / 1.15 * M);
    cx.beginPath(); cx.arc(ox, oy, cr, 0, TAU); cx.stroke();
    [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([a, b]) => { cx.beginPath(); cx.moveTo(ox + a * cr * .5, oy + b * cr * .5); cx.lineTo(ox + a * cr * 1.7, oy + b * cr * 1.7); cx.stroke(); });
    cx.restore();
    if (shot) { shot.t = Math.max(0, shot.t - dt * 2); cx.fillStyle = `rgba(255,255,255,${shot.t * .35})`; cx.fillRect(0, 0, W, H); }
  });
  api.on(V.c, 'pointerdown', e => { e.preventDefault(); g.press(); });
  return g;
};

GAMES.wave = api => {
  const { cfg } = api, V = api.cv();
  let p = SG.rand(5, 95), dir = 1, res = null;
  const g = {
    press() { if (api.locked()) return; res = SG.hitKind(p, cfg); api.hit(res, ...V.pt(0, 0)); },
    next() { p = Math.random() < .5 ? 4 : 96; dir = p < 50 ? 1 : -1; res = null; }
  };
  api.loop((dt, t) => {
    if (!api.locked()) { let sp = cfg.speed(api.att()); if (cfg.magnet && Math.abs(p - 50) < cfg.perf / 2 + 6) sp *= 1 - cfg.magnet * .17; p += dir * sp * dt; if (p > 100) { p = 200 - p; dir = -1; } if (p < 0) { p = -p; dir = 1; } }
    const { cx, W, H } = V.begin(), A = H * .3, oy = H / 2, k = TAU * 2.2 / W, sh = t * 2.2;
    cx.strokeStyle = '#2ed0691a'; cx.lineWidth = 1;
    for (let x = 0; x <= W; x += W / 10) { cx.beginPath(); cx.moveTo(x, 0); cx.lineTo(x, H); cx.stroke(); }
    for (let y = 0; y <= H; y += H / 6) { cx.beginPath(); cx.moveTo(0, y); cx.lineTo(W, y); cx.stroke(); }
    const wave = (off, col, w, gl) => { cx.save(); if (gl) glow(cx, col, 14); cx.strokeStyle = col; cx.lineWidth = w; cx.beginPath(); for (let x = 0; x <= W; x += 3) { const y = oy - Math.sin(x * k + sh + off) * A * (1 - .25 * Math.cos(x / W * Math.PI * 2)); x ? cx.lineTo(x, y) : cx.moveTo(x, y); } cx.stroke(); cx.restore(); };
    wave(0, '#2ed06955', 6);
    const col = res ? KCOL[res] : '#7fd8ff';
    wave((p - 50) / 50 * Math.PI, col, 3, 1);
    const err = Math.abs(p - 50), q = err <= cfg.perf / 2 ? 'СОВПАДЕНИЕ' : err <= cfg.perf / 2 + cfg.near ? 'близко' : 'нет синхронизации';
    cx.fillStyle = err <= cfg.perf / 2 ? '#2ed069' : err <= cfg.perf / 2 + cfg.near ? '#f2b23a' : '#ffffff88'; cx.font = `700 ${Math.max(11, H / 14)}px Consolas, monospace`; cx.textAlign = 'left'; cx.textBaseline = 'top';
    cx.fillText(`Δφ ${Math.round((p - 50) * 3.6)}° · ${q}`, 10, 8);
  });
  api.on(V.c, 'pointerdown', e => { e.preventDefault(); g.press(); });
  return g;
};

GAMES.slots = api => {
  const { cfg, it } = api, V = api.cv(), CELL = 40, SYM = 5, LOOP = CELL * SYM;
  const glyph = ['★', '◆', '♣', '●', '▲'];
  const reels = [0, 1, 2].map(i => ({ o: SG.rand(0, LOOP), stop: false, k: null, sp: 1 + i * .12 }));
  const g = {
    press() {
      if (api.locked()) return; const r = reels[api.att()]; if (!r || r.stop) return;
      let e = ((r.o % LOOP) + LOOP) % LOOP; if (e > LOOP / 2) e -= LOOP; // смещение эмблемы (позиция 0) от линии выигрыша
      r.stop = true; r.k = SG.hitKind(50 + e / 1.6, cfg); r.snap = e; api.hit(r.k, ...V.pt((api.att() - 1) * V.cw, 0));
    },
    next() {}
  };
  api.loop(dt => {
    reels.forEach((r, i) => { if (!r.stop) { let sp = cfg.speed(api.att()) * 1.6 * r.sp; const e = Math.abs((((r.o % LOOP) + LOOP) % LOOP + LOOP / 2) % LOOP - LOOP / 2); if (cfg.magnet && i === api.att() && e < cfg.perf * .8 + 10) sp *= 1 - cfg.magnet * .17; r.o += sp * dt; } });
    const { cx, W, H } = V.begin(), cw = V.cw = Math.min(W / 3.4, H * .9), ch = H * .3, x0 = W / 2 - cw * 1.5, U = ch / CELL;
    reels.forEach((r, i) => {
      const x = x0 + i * cw + 4, w = cw - 8, act = i === api.att() && !r.stop;
      const gr = cx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0a0c12'); gr.addColorStop(.5, act ? '#2a3046' : '#20242f'); gr.addColorStop(1, '#0a0c12');
      cx.fillStyle = gr; cx.fillRect(x, 0, w, H);
      cx.save(); cx.beginPath(); cx.rect(x, 0, w, H); cx.clip();
      for (let s = -3; s <= 3; s++) {
        const idx = ((Math.round(r.o / CELL) + s) % SYM + SYM) % SYM, off = (r.o / CELL - Math.round(r.o / CELL)) * CELL;
        const y = H / 2 + (-s * CELL + off) * U, a = 1 - Math.min(1, Math.abs(y - H / 2) / (H * .6));
        cx.globalAlpha = a;
        if (idx === 0) V.emb(x + w / 2, y, ch * .38);
        else { cx.fillStyle = ['', '#7fd8ff', '#c48bff', '#ffb35c', '#ff6f91'][idx]; cx.font = `700 ${ch * .55}px Segoe UI Symbol, sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(glyph[idx], x + w / 2, y); }
      }
      cx.restore(); cx.globalAlpha = 1;
      if (r.k) { cx.save(); glow(cx, KCOL[r.k], 16); cx.strokeStyle = KCOL[r.k]; cx.lineWidth = 3; cx.strokeRect(x + 2, H / 2 - ch / 2, w - 4, ch); cx.restore(); }
      else if (act) { cx.strokeStyle = '#ffffff66'; cx.lineWidth = 2; cx.setLineDash([6, 5]); cx.strokeRect(x + 2, 2, w - 4, H - 4); cx.setLineDash([]); }
    });
    // линия выигрыша и зоны
    const pz = cfg.perf / 2 * 1.6 * U, nz = (cfg.perf / 2 + cfg.near) * 1.6 * U;
    cx.fillStyle = '#f2b23a12'; cx.fillRect(x0, H / 2 - nz, cw * 3, nz * 2); cx.fillStyle = '#2ed06922'; cx.fillRect(x0, H / 2 - pz, cw * 3, pz * 2);
    cx.save(); glow(cx, '#ff3b3b', 10); cx.strokeStyle = '#ff3b3b'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(x0 - 6, H / 2); cx.lineTo(x0 + cw * 3 + 6, H / 2); cx.stroke(); cx.restore();
  });
  api.on(V.c, 'pointerdown', e => { e.preventDefault(); g.press(); });
  return g;
};

GAMES.radar = api => {
  const { cfg } = api, V = api.cv();
  let a = SG.rand(0, 360), B = 0, dec = [], seen = 0, res = null, drift = 0;
  const arm = () => { B = (a + SG.rand(120, 300)) % 360; dec = [...Array(3)].map(() => [SG.rand(0, 360), SG.rand(.35, .9)]); res = null; drift = SG.rand(-14, 14); };
  arm();
  const g = {
    press() { if (api.locked()) return; res = SG.hitKind(50 + angDiff(a, B) / 3.6, cfg); api.hit(res, ...V.pt(0, 0)); },
    next() { arm(); }
  };
  api.loop(dt => {
    if (!api.locked()) { let sp = cfg.speed(api.att()) * 3.6 * .8; if (cfg.magnet && Math.abs(angDiff(a, B)) < cfg.perf * 1.8 + 20) sp *= 1 - cfg.magnet * .17; a = (a + sp * dt) % 360; B = (B + drift * dt + 360) % 360; }
    const { cx, W, H } = V.begin(), R = Math.min(W, H) * .45, ox = W / 2, oy = H / 2, rad = d => (d - 90) * Math.PI / 180;
    cx.fillStyle = '#04140a'; cx.beginPath(); cx.arc(ox, oy, R, 0, TAU); cx.fill();
    cx.strokeStyle = '#2ed06933'; cx.lineWidth = 1; [.33, .66, 1].forEach(k => { cx.beginPath(); cx.arc(ox, oy, R * k, 0, TAU); cx.stroke(); });
    cx.beginPath(); cx.moveTo(ox - R, oy); cx.lineTo(ox + R, oy); cx.moveTo(ox, oy - R); cx.lineTo(ox, oy + R); cx.stroke();
    // сектор зоны (подсказка)
    const arc = (half, col) => { cx.fillStyle = col; cx.beginPath(); cx.moveTo(ox, oy); cx.arc(ox, oy, R, rad(B - half), rad(B + half)); cx.fill(); };
    arc((cfg.perf / 2 + cfg.near) * 3.6, '#f2b23a14'); arc(cfg.perf / 2 * 3.6, '#2ed06926');
    for (let i = 0; i < 40; i++) { const d = a - i * 1.6; cx.fillStyle = `rgba(46,208,105,${(1 - i / 40) * .22})`; cx.beginPath(); cx.moveTo(ox, oy); cx.arc(ox, oy, R, rad(d - 1.6), rad(d)); cx.fill(); }
    cx.save(); glow(cx, '#2ed069', 12); cx.strokeStyle = '#7dffaa'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(ox, oy); cx.lineTo(ox + Math.cos(rad(a)) * R, oy + Math.sin(rad(a)) * R); cx.stroke(); cx.restore();
    const blip = (ang, dist, col, sz) => { const age = ((a - ang) % 360 + 360) % 360, al = Math.max(.25, 1 - age / 300); cx.save(); glow(cx, col, 14); cx.fillStyle = col; cx.globalAlpha = al; cx.beginPath(); cx.arc(ox + Math.cos(rad(ang)) * R * dist, oy + Math.sin(rad(ang)) * R * dist, sz, 0, TAU); cx.fill(); cx.restore(); };
    dec.forEach(([d, r]) => blip(d, r, '#ff4d4d', 4));
    blip(B, .62, res ? KCOL[res] : '#7dffaa', 7);
    cx.strokeStyle = '#2ed06977'; cx.lineWidth = 2; cx.beginPath(); cx.arc(ox, oy, R, 0, TAU); cx.stroke();
  });
  api.on(V.c, 'pointerdown', e => { e.preventDefault(); g.press(); });
  return g;
};

GAMES.code = api => {
  const tol = api.tol, SY = ['▲', '●', '■', '◆', '★', '✚'], SC = ['#ff6f91', '#7fd8ff', '#ffd24a', '#c48bff', '#2ed069', '#ff9a3c'];
  api.stage.classList.add('ev-dom');
  api.stage.innerHTML = `<div class="ev-code"><div class="evc-tgt"></div><div class="evc-in"></div><div class="evc-tm"><b></b></div><div class="evc-k">${SY.map((s, i) => `<button data-i="${i}" style="--sc:${SC[i]}"><b>${s}</b><small>${i + 1}</small></button>`).join('')}</div></div>`;
  const tgt = $('.evc-tgt', api.stage), inp = $('.evc-in', api.stage), bar = $('.evc-tm b', api.stage);
  let code = [], pos = 0, err = 0, T = 0, t0 = 0, live = false;
  const draw = () => { tgt.innerHTML = code.map((c, i) => `<i class="${i < pos ? 'ok' : ''}" style="color:${SC[c]}">${SY[c]}</i>`).join(''); inp.innerHTML = code.map((c, i) => `<i>${i < pos ? `<b style="color:${SC[c]}">${SY[c]}</b>` : '·'}</i>`).join(''); };
  const arm = att => { const len = 4 + Math.floor((att + api.lvl) / 3); code = [...Array(len)].map(() => SG.randi(0, 5)); pos = 0; err = 0; T = (len * .75 + .8 + 2 * tol) * 1000 * (1 + SG.S.up.slow * .05); t0 = performance.now(); live = true; draw(); };
  const tap = i => {
    if (!live || api.locked()) return;
    if (i === code[pos]) { pos++; SG.snd.play('key'); draw(); }
    else { err++; SG.snd.play('err'); inp.classList.remove('shk'); void inp.offsetWidth; inp.classList.add('shk'); }
    if (err >= 2) { live = false; api.hit('m'); return; }
    if (pos >= code.length) { live = false; const used = (performance.now() - t0) / T; api.hit(!err && used < .65 ? 'p' : 'n'); }
  };
  $$('.evc-k button', api.stage).forEach(b => api.on(b, 'pointerdown', e => { e.preventDefault(); tap(+b.dataset.i); }));
  api.loop(() => { if (!live) return; const k = (performance.now() - t0) / T; bar.style.width = Math.max(0, 100 - k * 100) + '%'; bar.style.background = k < .65 ? '#2ed069' : k < .9 ? '#f2b23a' : '#e51400'; if (k >= 1 && !api.locked()) { live = false; api.hit('m'); } });
  arm(0);
  return { key(e) { if (/^[1-6]$/.test(e.key)) { tap(+e.key - 1); return true; } }, next(att) { arm(att); }, noBtn: 1 };
};

GAMES.balance = api => {
  const { cfg } = api, V = api.cv(), DUR = 3200;
  let v = 50, vel = 0, hold = false, z = 50, zt = SG.rand(0, 9), t0 = 0, live = false, inP = 0, inN = 0, tot = 0, res = null, trail = [];
  const arm = () => { v = SG.rand(20, 80); vel = 0; t0 = performance.now() + 700; live = true; inP = inN = tot = 0; res = null; trail = []; };
  arm();
  const g = {
    down() { hold = true; }, up() { hold = false; },
    next() { arm(); }, holdBtn: 1
  };
  api.loop((dt) => {
    const n = performance.now(), go = live && n >= t0 && !api.locked(), sp = cfg.speed(api.att()) / 60;
    zt += dt * .9 * sp; z = 50 + Math.sin(zt) * 26 + Math.sin(zt * 2.3) * 8;
    if (live && !api.locked()) {
      vel += (hold ? 150 : -150) * sp * dt + SG.rand(-60, 60) * dt; vel *= Math.pow(.25, dt); v += vel * dt;
      if (v < 0) { v = 0; vel = Math.abs(vel) * .3; } if (v > 100) { v = 100; vel = -Math.abs(vel) * .3; }
      if (go) { tot += dt; const d = Math.abs(v - z); if (d <= cfg.perf / 2 + 3) inP += dt; else if (d <= cfg.perf / 2 + cfg.near + 3) inN += dt;
        if (n - t0 >= DUR) { live = false; const fp = inP / tot, fn = (inP + inN) / tot; res = fp >= .6 ? 'p' : fn >= .6 ? 'n' : 'm'; api.hit(res, ...V.pt(0, 0)); } }
    }
    trail.push(v); if (trail.length > 90) trail.shift();
    const { cx, W, H } = V.begin(), U = (W - 40) / 100, x0 = 20, yb = H * .62;
    cx.fillStyle = '#ffffff10'; cx.fillRect(x0, yb - 18, W - 40, 36);
    const zone = (half, col, gl) => { cx.save(); if (gl) glow(cx, col, 14); cx.fillStyle = col; cx.fillRect(x0 + (z - half) * U, yb - 18, half * 2 * U, 36); cx.restore(); };
    zone(cfg.perf / 2 + cfg.near + 3, '#f2b23a55'); zone(cfg.perf / 2 + 3, '#2ed069', 1);
    cx.strokeStyle = '#7fd8ff55'; cx.lineWidth = 2; cx.beginPath(); trail.forEach((tv, i) => { const x = x0 + tv * U, y = yb - 26 - (trail.length - i) * (yb - 50) / 90; i ? cx.lineTo(x, y) : cx.moveTo(x, y); }); cx.stroke();
    const col = res ? KCOL[res] : hold ? '#7fd8ff' : '#fff';
    cx.save(); glow(cx, col, 16); cx.fillStyle = col; cx.fillRect(x0 + v * U - 4, yb - 26, 8, 52); cx.restore();
    const k = live ? Math.max(0, Math.min(1, (n - t0) / DUR)) : 1;
    cx.fillStyle = '#ffffff22'; cx.fillRect(x0, H - 22, W - 40, 6); cx.fillStyle = '#2ed069'; cx.fillRect(x0, H - 22, (W - 40) * k, 6);
    cx.fillStyle = '#ffffffaa'; cx.font = `600 ${Math.max(11, H / 16)}px Segoe UI, sans-serif`; cx.textAlign = 'left'; cx.textBaseline = 'top';
    cx.fillText(live && n < t0 ? 'Приготовься…' : `в зоне: ${tot ? Math.round(inP / tot * 100) : 0}%`, x0, 8);
  });
  api.on(V.c, 'pointerdown', e => { e.preventDefault(); g.down(); });
  api.on(V.c, 'pointerup', () => g.up()); api.on(V.c, 'pointerleave', () => g.up());
  return g;
};

GAMES.metro = api => {
  const { cfg, lvl } = api, V = api.cv(), tol = api.tol;
  const BPM = 84 + lvl * 9, beat = 60000 / BPM, COUNT = 2, TAPS = 4;
  let t0 = 0, taps = [], errs = [], done = false, flash = [];
  const arm = () => { t0 = performance.now() + 400; taps = []; errs = []; done = false; };
  arm();
  const beatAt = i => t0 + (COUNT + i) * beat;
  const g = {
    press() {
      if (api.locked() || done) return; const n = performance.now(), i = Math.round((n - t0) / beat) - COUNT;
      if (i < 0 || i >= TAPS || taps.includes(i)) return; taps.push(i); const e = Math.abs(n - beatAt(i)); errs.push(Math.min(e, 320)); flash.push([n, e]);
      SG.snd.tone(e < 70 ? 1320 : 880, .06, 'square', .04);
    },
    next() { arm(); }
  };
  let lastTick = -9;
  api.loop(() => {
    const n = performance.now(), ph = (n - t0) / beat, bi = Math.floor(ph);
    if (bi !== lastTick && bi >= 0 && bi < COUNT + TAPS && !done) { lastTick = bi; SG.snd.tone(bi < COUNT ? 660 : 990, .05, 'triangle', .05); }
    if (!done && !api.locked() && n > beatAt(TAPS - 1) + beat * .55) {
      done = true; for (let i = 0; i < TAPS; i++) if (!taps.includes(i)) errs.push(320);
      const avg = errs.reduce((s, e) => s + e, 0) / errs.length, k = avg <= 45 + 45 * tol ? 'p' : avg <= 150 + 60 * tol ? 'n' : 'm';
      g.avg = Math.round(avg); api.hit(k, ...V.pt(0, 0));
    }
    const { cx, W, H } = V.begin(), ox = W / 2, oy = H * .92, L = H * .78;
    const ang = Math.sin(Math.max(0, ph) * Math.PI) * .55 * (ph < 0 ? 0 : 1);
    cx.fillStyle = '#2a2f3d'; cx.beginPath(); cx.moveTo(ox - L * .45, oy); cx.lineTo(ox + L * .45, oy); cx.lineTo(ox + L * .2, oy - L * .95); cx.lineTo(ox - L * .2, oy - L * .95); cx.fill();
    cx.strokeStyle = '#2ed06966'; cx.lineWidth = 2; cx.setLineDash([4, 4]); cx.beginPath(); cx.moveTo(ox, oy - L); cx.lineTo(ox, oy - 4); cx.stroke(); cx.setLineDash([]);
    const tx = ox + Math.sin(ang) * L * .9, ty = oy - Math.cos(ang) * L * .9;
    cx.save(); glow(cx, '#ffd24a', 12); cx.strokeStyle = '#ffd24a'; cx.lineWidth = 4; cx.beginPath(); cx.moveTo(ox, oy - 6); cx.lineTo(tx, ty); cx.stroke(); cx.fillStyle = '#ffd24a'; cx.fillRect(ox + Math.sin(ang) * L * .55 - 9, oy - Math.cos(ang) * L * .55 - 6, 18, 12); cx.restore();
    for (let i = 0; i < COUNT + TAPS; i++) { const x = 18 + i * 20, on = bi === i; cx.fillStyle = i < COUNT ? (on ? '#fff' : '#ffffff33') : taps.includes(i - COUNT) ? '#2ed069' : on ? '#ffd24a' : '#ffffff22'; cx.beginPath(); cx.arc(x, 18, 6, 0, TAU); cx.fill(); }
    cx.fillStyle = '#ffffffaa'; cx.font = `600 ${Math.max(11, H / 16)}px Segoe UI, sans-serif`; cx.textAlign = 'right'; cx.textBaseline = 'top';
    cx.fillText(ph < COUNT ? 'Отсчёт…' : done ? `ошибка ${g.avg || 0} мс` : 'Жми в такт!', W - 10, 8);
    flash = flash.filter(([t]) => n - t < 400); flash.forEach(([t, e]) => { cx.fillStyle = `rgba(${e < 70 ? '46,208,105' : '242,178,58'},${(1 - (n - t) / 400) * .3})`; cx.fillRect(0, 0, W, H); });
  });
  api.on(V.c, 'pointerdown', e => { e.preventDefault(); g.press(); });
  return g;
};
SG.EVGAMES = GAMES;

/* ---------- приложение «Слайдер» (оценка системы) ---------- */
const embImg = {};
const embFor = (it, ed) => { const k = it.id + (ed || ''); if (embImg[k]) return embImg[k]; let s = SG.emb(it, ed); if (!/xmlns=/.test(s)) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'); const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); return embImg[k] = im; };

SG.APPIMPL.slider.size = [620, 540];
SG.APPIMPL.slider.render = (body, ctx) => {
  body.classList.add('ab', 'am-' + ctx.mode, ctx.dark ? 'adark' : 'alight');
  const S = SG.S, ses = ctx.ses, x = ses.inst, it = ses.it; ses.sliderOpened = true;
  let cleanup = [], dead = false;
  const off = () => { cleanup.splice(0).forEach(f => { try { f(); } catch (e) {} }); };
  const sold = () => { off(); body.innerHTML = `<div class="sl-done">${SG.ico('check', 40)}<h3>Система продана</h3><p>Деньги уже на балансе. Можно выключать систему.</p><div class="sl-btns"><button class="sbtn acc" data-off>${SG.ico('power', 16)} Выключить</button><button class="sbtn" data-cl>Остаться</button></div></div>`; $('[data-off]', body).onclick = () => SG.OS.shutdown(); $('[data-cl]', body).onclick = () => ctx.close(); };
  const summary = r => {
    off(); const p = SG.price(x), idx = S.mk.idx[it.r], ev = EVM[x.ev];
    body.innerHTML = `<div class="sl-sum">${r ? `<div class="sl-res">${x.res.map(k => `<i class="h-${k}">${k === 'p' ? 'центр' : k === 'n' ? 'рядом' : 'мимо'}</i>`).join('')}</div>${r.jack ? `<div class="sl-jack">ДЖЕКПОТ ×${String(SG.MUL.jack).replace('.', ',')}</div>` : ''}` : '<div class="sl-old">Эта система уже оценена</div>'}
      <div class="sl-mult">×${x.m}</div>${ev && ev.b ? `<div class="sl-evb">${SG.ico(ev.g, 13)} ${ev.n}: бонус +${Math.round(ev.b * 100)}%</div>` : ''}<div class="sl-val">Стоимость: <b>${money(x.val)}</b></div><div class="sl-pr">Продажа сейчас (курс ×${idx.toFixed(2)}${S.mk.hype && S.mk.hype.g === it.g ? ', ажиотаж ×' + S.mk.hype.m : ''}): <b>${money(p)}</b></div>
      <div class="sl-btns"><button class="sbtn acc" data-sell>${SG.ico('coin', 16)} Продать за ${money(p)}</button><button class="sbtn" data-keep>Оставить</button></div><div class="sl-tip">${SG.bank && SG.bank.debtCut() ? `Идёт погашение просроченного долга: ${Math.round(SG.bank.debtCut() * 100)}% продажи уйдёт банку. ` : ''}Оставь, если курс низкий — на бирже он меняется каждые 20 секунд.</div></div>`;
    $('[data-sell]', body).onclick = () => { const got = SG.sell(x.u); SG.ui.sold(got, 1); SG.OS.updHint(); sold(); };
    $('[data-keep]', body).onclick = () => ctx.close();
  };
  const unlocked = EV.filter(SG.evOpen), tiny = ctx.mode === 'small' || ctx.mode === 'watch';
  const pickDefault = () => { const e = EVM[S.evPick]; return e && SG.evOpen(e) && (!tiny || e.small) ? e.id : 'slider'; };

  const chooser = () => {
    off(); const cur = pickDefault();
    body.innerHTML = `<div class="evch"><div class="evch-h"><div class="sl-e">${SG.emb(it, x.ed)}</div><div><b>${esc(it.name)}</b><span>Выбери, чем оценить систему · база ${money(SG.baseVal(x))}</span></div></div>
      <div class="evch-g">${EV.map(e => { const o = SG.evOpen(e); return `<button class="evk${o ? '' : ' lk'}${e.id === cur ? ' on' : ''}" data-ev="${e.id}" style="--ec:${e.col}" ${o ? '' : 'disabled'} title="${esc(e.d)}"><span class="evk-i">${SG.ico(o ? e.g : 'lock', 22)}</span><b>${e.n}</b><small>${o ? (e.b ? '+' + Math.round(e.b * 100) + '% к цене' : 'классика') : e.lvl + ' ур.'}</small></button>`; }).join('')}</div>
      <div class="evch-f">${esc(EVM[cur].d)} · <b>Enter</b> — начать</div></div>`;
    $$('.evk:not(.lk)', body).forEach(b => b.addEventListener('click', () => { SG.snd.play('tap'); start(b.dataset.ev); }));
    const unk = ctx.onKey(e => { if (!ctx.isTop()) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); start(cur); return true; } }); cleanup.push(unk);
  };

  const start = id => {
    off(); const e = EVM[id]; S.evPick = id; SG.save();
    const cfg = SG.sliderCfg(x), N = cfg.attempts, lvl = SG.RAR[it.r].lvl;
    body.innerHTML = `<div class="sl ev ev-${id}"><div class="sl-h"><div class="sl-e">${SG.emb(it, x.ed)}</div><div class="sl-ht"><b>${esc(it.name)}</b><span>${SG.ico(e.g, 12)} ${e.n} · попытка <i class="sl-a">1</i>/${N}</span></div><div class="sl-st" title="Серия попаданий в центр подряд">${SG.ico('fire', 14)}<i class="sl-sv">${S.streak}</i></div></div>
      <div class="ev-stage"></div><div class="sl-f">&nbsp;</div>${e.hold ? '<button class="sl-stop hold">ДЕРЖИ</button>' : '<button class="sl-stop">СТОП</button>'}<div class="sl-hits">${'<i>—</i>'.repeat(N)}</div></div>`;
    const stage = $('.ev-stage', body), fl = $('.sl-f', body), stopB = $('.sl-stop', body);
    let att = 0, lock = false, done = false, raf = 0, last = performance.now(); const hits = [], loops = [];
    ses.busy = true; S.st.ev = S.st.ev || {};
    const api = {
      stage, cfg, it, x, lvl, N, tol: Math.max(.3, cfg.perf / 10),
      att: () => att, locked: () => lock || done,
      loop: f => loops.push(f),
      on: (el, ev, f, o) => { el.addEventListener(ev, f, o); cleanup.push(() => el.removeEventListener(ev, f, o)); },
      later: (f, ms) => { const t = setTimeout(() => { if (!dead) f(); }, ms); cleanup.push(() => clearTimeout(t)); },
      cv() {
        const c = document.createElement('canvas'); c.className = 'ev-cv'; stage.appendChild(c); const cx = c.getContext('2d');
        const V = { c, cx, W: 1, H: 1, R: 1, cw: 1,
          begin() { const r = stage.getBoundingClientRect(), k = ses.k || 1, w = Math.max(40, stage.clientWidth), h = Math.max(40, stage.clientHeight), d = Math.min(2.5, (window.devicePixelRatio || 1) * Math.max(1, r.width / w));
            if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); }
            V.W = w; V.H = h; cx.setTransform(d, 0, 0, d, 0, 0); cx.clearRect(0, 0, w, h); cx.shadowBlur = 0; cx.globalAlpha = 1; return { cx, W: w, H: h }; },
          pt(dx, dy) { const r = c.getBoundingClientRect(), s = r.width / V.W; return [r.left + (V.W / 2 + dx) * s, r.top + (V.H / 2 + dy) * s]; },
          emb(px, py, sz) { const im = embFor(it, x.ed); if (im.complete && im.naturalWidth) cx.drawImage(im, px - sz / 2, py - sz / 2, sz, sz); else { cx.fillStyle = it.c1; cx.beginPath(); cx.arc(px, py, sz / 2, 0, TAU); cx.fill(); } }
        };
        return V;
      },
      hit(k, cxp, cyp) {
        if (lock || done) return; lock = true;
        const m = SG.registerHit(k); hits.push({ k, m });
        if (cxp == null) { const r = stage.getBoundingClientRect(); cxp = r.left + r.width / 2; cyp = r.top + r.height / 2; }
        if (k === 'p') { SG.snd.play('perfect'); SG.vib(40); SG.fx.sparks(cxp, cyp, '#2ed069', 36); fl.innerHTML = `<b class="f-p">ИДЕАЛЬНО ×${m}</b>`; }
        else if (k === 'n') { SG.snd.play('near'); SG.vib(20); SG.fx.sparks(cxp, cyp, '#f2b23a', 16); fl.innerHTML = `<b class="f-n">РЯДОМ ×${SG.MUL.n}</b>`; }
        else { SG.snd.play('miss'); SG.vib([10, 30, 10]); stage.classList.remove('shk'); void stage.offsetWidth; stage.classList.add('shk'); fl.innerHTML = `<b class="f-m">МИМО ×1</b>`; }
        const sv = $('.sl-sv', body); sv.textContent = S.streak; sv.parentElement.classList.toggle('hot', S.streak >= 3);
        const hs = $$('.sl-hits i', body); hs[att].className = 'h-' + k; hs[att].textContent = '×' + m;
        att++;
        if (att >= N) api.later(finish, 800);
        else api.later(() => { if (done) return; lock = false; $('.sl-a', body).textContent = att + 1; fl.innerHTML = '&nbsp;'; game.next && game.next(att); }, 800);
      }
    };
    const finish = () => {
      done = true; ses.busy = false; S.st.ev[id] = (S.st.ev[id] || 0) + 1;
      const r = SG.finishSlider(x, hits, id); SG.OS.valued();
      if (r.jack) { SG.snd.play('jack'); SG.fx.confetti(innerWidth / 2, innerHeight / 2, ['#2ed069', '#ffd24a'], 200); SG.shake(); SG.vib([50, 50, 120]); }
      else if (r.mult >= 2.5) SG.fx.confetti(innerWidth / 2, innerHeight / 2, ['#ffd24a'], 70);
      summary(r);
    };
    const game = GAMES[id](api);
    if (game.noBtn) stopB.remove();
    else if (game.holdBtn) { const dn = ev => { ev.preventDefault(); game.down(); stopB.classList.add('dn'); }, up = () => { game.up(); stopB.classList.remove('dn'); }; api.on(stopB, 'pointerdown', dn); api.on(stopB, 'pointerup', up); api.on(stopB, 'pointerleave', up); api.on(stopB, 'pointercancel', up); }
    else api.on(stopB, 'pointerdown', ev => { ev.preventDefault(); game.press && game.press(); });
    const typing = () => { const a = document.activeElement; return a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA') && !a.classList.contains('tghost'); };
    const unk = ctx.onKey(ev => {
      if (done || typing() || !ctx.isTop()) return;
      if (game.key && game.key(ev) === true) return true;
      if (ev.key === ' ' || ev.key === 'Enter') { ev.preventDefault && ev.preventDefault(); if (game.holdBtn) { game.down(); if (ev.fake) api.later(() => game.up(), 260); } else game.press && game.press(); return true; }
    });
    cleanup.push(unk);
    if (game.holdBtn) api.on(document, 'keyup', ev => { if (ev.key === ' ' || ev.key === 'Enter') game.up(); });
    const frame = t => { if (dead) return; const dt = Math.min(.05, (t - last) / 1000); last = t; loops.forEach(f => { try { f(dt, t / 1000); } catch (err) { console.error(err); } }); raf = requestAnimationFrame(frame); };
    raf = requestAnimationFrame(frame); cleanup.push(() => cancelAnimationFrame(raf));
    cleanup.push(() => { if (!done) ses.busy = false; });
  };

  if (x.guest) body.innerHTML = SG.OS.guestHTML();
  else if (!S.inv.includes(x)) sold();
  else if (x.val != null) summary(null);
  else if (unlocked.length > 1 && !tiny) chooser();
  else start(pickDefault());
  return () => { dead = true; off(); };
};
})(window.SG);
