/* miron1126 TechVerse — аркада: 10 мини-игр, новая открывается каждые 10 уровней (или покупается ключом).
 * Награда за игру зависит от счёта: чем ближе к «отличному» результату, тем больше денег и опыта. */
'use strict';
(function (SG) {
const { $, $$, esc } = SG;
const G = SG.ARC = [];
const def = o => G.push(o);

SG.arcOpen = g => SG.S.lvl >= g.lvl || !!SG.S.arc.un[g.id];
SG.arcPrice = g => g.lvl * 500;
SG.arcCap = g => ({ m: 40 + g.lvl * 8, x: 20 + g.lvl * 2 });
// усталость: каждая партия в одну игру за последний час снижает награду на 15% (не ниже 25%)
SG.arcTired = g => { const now = Date.now(), r = (SG.S.arc.recent && SG.S.arc.recent[g.id] || []).filter(t => now - t < 3600e3); return Math.max(.25, 1 - .15 * r.length); };
SG.arcBuy = id => {
  const g = G.find(x => x.id === id); if (!g || SG.arcOpen(g)) return false;
  if (!SG.spend(SG.arcPrice(g), 'key')) return false;
  SG.S.arc.un[id] = 1; SG.addXP(50); SG.checkAch(); SG.save(); SG.emit('arc', id); return true;
};
SG.arcFinish = (g, score) => {
  const S = SG.S, best = S.arc.best[g.id] || 0, cap = SG.arcCap(g), k = Math.min(1, score / g.good), tired = SG.arcTired(g);
  let m = Math.round(cap.m * k * tired); const x = Math.max(5, Math.round(cap.x * k * tired)), rec = score > best && best > 0;
  S.arc.recent = S.arc.recent || {}; S.arc.recent[g.id] = (S.arc.recent[g.id] || []).filter(t => Date.now() - t < 3600e3).concat(Date.now());
  if (rec) m = Math.round(m * 1.2);
  S.arc.best[g.id] = Math.max(best, score); S.arc.plays[g.id] = (S.arc.plays[g.id] || 0) + 1;
  S.st.arcPlays++; S.st.arcEarned += m; if (k >= 1) S.st.arcGood++;
  if (m) SG.addMoney(m, 'arc'); SG.addXP(x); SG.checkAch(); SG.save();
  return { m, x, rec, first: !best, full: k >= 1, tired };
};

const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };
const rr = (cx, x, y, w, h, r) => { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); };

/* ---------- запуск игры ---------- */
function makeApi(ov, g, onEnd) {
  const stage = $('.arc-stage', ov), pad = $('.arc-pad', ov), scEl = $('.arc-sc b', ov);
  const cleanups = []; let raf = 0, dead = false, score = 0;
  const stop = () => { dead = true; cancelAnimationFrame(raf); cleanups.splice(0).forEach(f => { try { f(); } catch (e) {} }); };
  const api = {
    stage, pad, g,
    score(n) { score = Math.max(0, Math.round(n)); scEl.textContent = SG.fmt(score); },
    add(n) { api.score(score + n); },
    get value() { return score; },
    get dead() { return dead; },
    snd: (n, a) => SG.snd.play(n, a),
    vib: p => SG.vib(p),
    on(t, ev, fn, opt) { t.addEventListener(ev, fn, opt); cleanups.push(() => t.removeEventListener(ev, fn, opt)); },
    key(fn) { api.on(document, 'keydown', e => { if (!dead && fn(e.key, e) === true) { e.preventDefault(); e.stopPropagation(); } }, true); },
    timer(fn, ms) { const t = setInterval(() => { if (!dead && !document.hidden) fn(); }, ms); cleanups.push(() => clearInterval(t)); },
    later(fn, ms) { const t = setTimeout(() => { if (!dead) fn(); }, ms); cleanups.push(() => clearTimeout(t)); },
    loop(fn) { let last = performance.now(); const f = t => { if (dead) return; const dt = Math.min(.05, (t - last) / 1000); last = t; if (!document.hidden) fn(dt, t / 1000); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); },
    canvas(w, h) {
      const cv = document.createElement('canvas'); cv.className = 'arc-cv'; stage.appendChild(cv);
      const cx = cv.getContext('2d');
      const o = { cv, cx, w, h, k: 1,
        fit() { const r = stage.getBoundingClientRect(), k = Math.max(.1, Math.min((r.width - 8) / w, (r.height - 8) / h)), d = Math.min(2, devicePixelRatio || 1);
          cv.style.width = w * k + 'px'; cv.style.height = h * k + 'px'; cv.width = Math.round(w * k * d); cv.height = Math.round(h * k * d); cx.setTransform(k * d, 0, 0, k * d, 0, 0); o.k = k; },
        pos(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * w, y: (e.clientY - r.top) / r.height * h }; } };
      o.fit(); api.on(window, 'resize', () => o.fit()); return o;
    },
    buttons(list) {
      pad.innerHTML = list.map(b => `<button data-k="${b.k}" aria-label="${b.k}">${b.t}</button>`).join(''); pad.classList.add('on');
      const st = {};
      $$('button', pad).forEach(btn => {
        const b = list.find(x => x.k === btn.dataset.k);
        btn.addEventListener('pointerdown', e => { e.preventDefault(); st[b.k] = true; b.down && b.down(); SG.vib(6); });
        ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => btn.addEventListener(ev, () => { st[b.k] = false; }));
      });
      return st;
    },
    end() { if (dead) return; stop(); onEnd(score); },
    kill: stop
  };
  return api;
}

SG.arcPlay = id => {
  const g = G.find(x => x.id === id); if (!g || !SG.arcOpen(g)) return;
  SG.snd.init();
  const ov = el(`<div class="arc-ov" style="--gc:${g.col}"><div class="arc-top"><button class="arc-x" aria-label="Назад">${SG.ico('back', 22)}</button>
    <div class="arc-t"><small>АРКАДА · УР. ${g.lvl}</small><b>${g.n}</b></div><div class="arc-sc"><span>счёт</span><b>0</b></div>
    <div class="arc-bs"><span>рекорд</span><b>${SG.fmt(SG.S.arc.best[g.id] || 0)}</b></div></div><div class="arc-stage"></div><div class="arc-pad"></div></div>`);
  document.body.appendChild(ov);
  let api = null;
  const close = () => { if (api) api.kill(); unback(); ov.classList.add('out'); setTimeout(() => ov.remove(), 200); SG.snd.play('back'); SG.ui && SG.ui.refresh(); };
  const unback = SG.pushBack(() => { close(); return true; });
  $('.arc-x', ov).onclick = close;
  const stage = $('.arc-stage', ov), pad = $('.arc-pad', ov);
  SG._arc = () => api; // для автотестов
  const cap = SG.arcCap(g);
  const menu = (res) => {
    if (api) api.kill(); api = null; stage.innerHTML = ''; pad.innerHTML = ''; pad.classList.remove('on');
    const best = SG.S.arc.best[g.id] || 0;
    $('.arc-bs b', ov).textContent = SG.fmt(best);
    const card = el(`<div class="arc-card">${res ? `<div class="arc-big">${SG.fmt(res.score)}</div><div class="arc-sub">${res.rec ? '<b class="acc">Новый рекорд! +20% к награде</b>' : res.first ? 'Первый результат' : 'Рекорд: ' + SG.fmt(best)}</div>
      <div class="arc-rw"><span>${SG.ico('coin', 20)} +${SG.money(res.m)}</span><span>${SG.ico('star', 20)} +${res.x} XP</span></div>${res.full ? '<div class="arc-sub">Максимальная награда!</div>' : ''}${res.tired < 1 ? `<div class="arc-sub">Усталость: награда ×${res.tired.toFixed(2).replace('.', ',')} — сыграй в другую игру или вернись позже</div>` : ''}`
      : `<div class="arc-gi">${SG.ico(g.g, 64)}</div><h2>${g.n}</h2><p>${g.d}</p><p class="arc-ctl">${g.ctl}</p><div class="arc-rw"><span>${SG.ico('coin', 20)} до ${SG.money(cap.m)}</span><span>${SG.ico('star', 20)} до ${cap.x} XP</span></div><div class="arc-sub">Максимум за ${SG.fmt(g.good)} очков${best ? ' · рекорд ' + SG.fmt(best) : ''}</div>`}
      <div class="row arc-btns"><button class="mbtn acc" data-a="play">${SG.ico('playb', 18)} ${res ? 'Ещё раз' : 'Играть'}</button>${res ? '<button class="mbtn" data-a="exit">К аркаде</button>' : ''}</div></div>`);
    stage.appendChild(card);
    $('[data-a=play]', card).onclick = start; const ex = $('[data-a=exit]', card); if (ex) ex.onclick = close;
    setTimeout(() => { const b = $('[data-a=play]', card); b && b.focus(); }, 50);
  };
  const start = () => {
    stage.innerHTML = ''; $('.arc-sc b', ov).textContent = '0'; SG.snd.play('open');
    api = makeApi(ov, g, score => {
      const r = SG.arcFinish(g, score);
      if (r.rec || r.full) { SG.snd.play('jack'); SG.fx.confetti(innerWidth / 2, innerHeight / 3, [g.col, '#ffd24a'], 140); } else SG.snd.play('coin');
      setTimeout(() => { if (ov.isConnected) menu(Object.assign({ score }, r)); }, 450);
    });
    try { g.run(api); } catch (e) { console.error(e); api.end(); }
  };
  menu();
};

/* ======================================================================
   1. Тетрикс — уровень 10
   ====================================================================== */
def({ id: 'blocks', lvl: 10, n: 'Тетрикс', g: 'layers', col: '#1ba1e2', good: 4000,
  d: 'Собирай сплошные линии из падающих блоков. Каждые 10 линий — быстрее и дороже.',
  ctl: '← → двигать · ↑ повернуть · ↓ быстрее · Пробел — сбросить. На телефоне — кнопки внизу, касание поля — поворот.',
  run(A) {
    const C = 10, R = 20, Z = 30, { cx, cv } = A.canvas(C * Z, R * Z);
    const SH = { I: [[0, 1], [1, 1], [2, 1], [3, 1]], O: [[1, 0], [2, 0], [1, 1], [2, 1]], T: [[1, 0], [0, 1], [1, 1], [2, 1]], S: [[1, 0], [2, 0], [0, 1], [1, 1]], Z: [[0, 0], [1, 0], [1, 1], [2, 1]], J: [[0, 0], [0, 1], [1, 1], [2, 1]], L: [[2, 0], [0, 1], [1, 1], [2, 1]] };
    const COL = { I: '#1ba1e2', O: '#f0a30a', T: '#aa00ff', S: '#60a917', Z: '#e51400', J: '#0050ef', L: '#fa6800' };
    const board = Array.from({ length: R }, () => Array(C).fill(null));
    let bag = [], cur, nx, lines = 0, lvl = 0, acc = 0, over = false, flash = 0;
    const take = () => { if (!bag.length) bag = Object.keys(SH).sort(() => Math.random() - .5); return bag.pop(); };
    const spawn = () => { const t = nx || take(); nx = take(); cur = { t, c: SH[t].map(p => p.slice()), x: 3, y: 0 }; if (hit(cur.c, cur.x, cur.y)) { over = true; A.snd('miss'); A.later(A.end, 600); } };
    const hit = (cs, x, y) => cs.some(([a, b]) => { const X = a + x, Y = b + y; return X < 0 || X >= C || Y >= R || (Y >= 0 && board[Y][X]); });
    const move = (dx, dy) => { if (over || hit(cur.c, cur.x + dx, cur.y + dy)) return false; cur.x += dx; cur.y += dy; return true; };
    const rot = () => { if (over || cur.t === 'O') return; const n = cur.c.map(([a, b]) => [3 - b, a]); const mx = Math.min(...n.map(p => p[0])); n.forEach(p => p[0] -= mx - Math.min(...cur.c.map(q => q[0])));
      for (const k of [0, -1, 1, -2, 2]) if (!hit(n, cur.x + k, cur.y)) { cur.c = n; cur.x += k; A.snd('tap'); return; } };
    const lock = () => {
      cur.c.forEach(([a, b]) => { if (b + cur.y >= 0) board[b + cur.y][a + cur.x] = cur.t; });
      let n = 0; for (let y = R - 1; y >= 0; y--) if (board[y].every(Boolean)) { board.splice(y, 1); board.unshift(Array(C).fill(null)); n++; y++; }
      if (n) { lines += n; A.add([0, 100, 300, 500, 800][n] * (lvl + 1)); lvl = Math.floor(lines / 10); flash = .25; A.snd(n >= 4 ? 'jack' : 'perfect'); A.vib(30); } else A.snd('tick');
      spawn();
    };
    const drop = () => { if (over) return; let d = 0; while (move(0, 1)) d++; A.add(d * 2); lock(); };
    A.key(k => { if (k === 'ArrowLeft' || k === 'a') { move(-1, 0); return true; } if (k === 'ArrowRight' || k === 'd') { move(1, 0); return true; }
      if (k === 'ArrowDown' || k === 's') { if (move(0, 1)) A.add(1); return true; } if (k === 'ArrowUp' || k === 'w' || k === 'x') { rot(); return true; } if (k === ' ') { drop(); return true; } });
    const st = A.buttons([{ t: '◀', k: 'l', down: () => move(-1, 0) }, { t: '⟳', k: 'r', down: rot }, { t: '▶', k: 'rt', down: () => move(1, 0) }, { t: '▼', k: 'dn' }, { t: '⤓', k: 'drop', down: drop }]);
    A.on(cv, 'pointerdown', () => rot());
    let rep = 0;
    spawn();
    const cell = (x, y, c, a = 1) => { cx.globalAlpha = a; cx.fillStyle = c; cx.fillRect(x + 1, y + 1, Z - 2, Z - 2); cx.fillStyle = '#ffffff40'; cx.fillRect(x + 1, y + 1, Z - 2, 4); cx.fillStyle = '#00000040'; cx.fillRect(x + 1, y + Z - 5, Z - 2, 4); cx.globalAlpha = 1; };
    A.loop(dt => {
      if (!over) {
        acc += dt; const sp = Math.max(.07, .75 - lvl * .07);
        rep += dt; if (rep > .09) { rep = 0; if (st.l && !st.r) move(-1, 0); if (st.rt) move(1, 0); if (st.dn && move(0, 1)) A.add(1); }
        if (acc >= sp) { acc = 0; if (!move(0, 1)) lock(); }
      }
      cx.fillStyle = '#05070c'; cx.fillRect(0, 0, C * Z, R * Z);
      cx.strokeStyle = '#ffffff0d'; for (let x = 1; x < C; x++) { cx.beginPath(); cx.moveTo(x * Z, 0); cx.lineTo(x * Z, R * Z); cx.stroke(); } for (let y = 1; y < R; y++) { cx.beginPath(); cx.moveTo(0, y * Z); cx.lineTo(C * Z, y * Z); cx.stroke(); }
      board.forEach((row, y) => row.forEach((t, x) => t && cell(x * Z, y * Z, COL[t])));
      if (!over) { let gy = cur.y; while (!hit(cur.c, cur.x, gy + 1)) gy++; cur.c.forEach(([a, b]) => cell((a + cur.x) * Z, (b + gy) * Z, COL[cur.t], .18)); cur.c.forEach(([a, b]) => b + cur.y >= 0 && cell((a + cur.x) * Z, (b + cur.y) * Z, COL[cur.t])); }
      if (flash > 0) { flash -= dt; cx.fillStyle = `rgba(255,255,255,${flash})`; cx.fillRect(0, 0, C * Z, R * Z); }
      cx.fillStyle = '#000000a0'; rr(cx, 214, 8, 78, 70, 6); cx.fill(); cx.fillStyle = '#fff'; cx.font = '600 11px Segoe UI, sans-serif'; cx.fillText('ДАЛЕЕ', 222, 22);
      SH[nx].forEach(([a, b]) => { cx.fillStyle = COL[nx]; cx.fillRect(226 + a * 14, 32 + b * 14, 12, 12); });
      cx.fillStyle = '#ffffffb0'; cx.font = '600 12px Segoe UI, sans-serif'; cx.fillText(`Линии ${lines} · ур. ${lvl + 1}`, 8, 18);
    });
  } });

/* ======================================================================
   2. 2048: Версии — уровень 20
   ====================================================================== */
def({ id: 'v2048', lvl: 20, n: '2048: Версии', g: 'plus', col: '#f0a30a', good: 9000,
  d: 'Сдвигай плитки, соединяй одинаковые версии — получится следующая. Дойдёшь до «12»?',
  ctl: 'Стрелки или WASD, на телефоне — свайпы по полю.',
  run(A) {
    const N = 4, Z = 100, P = 8, { cx, cv } = A.canvas(N * Z + P, N * Z + P);
    const L = ['DOS', '3.1', '95', '98', '2000', 'XP', 'Vista', '7', '8', '10', '11', '12', 'X', 'Ω'];
    const COLS = ['#3a3f4a', '#4a5a7a', '#1f7a7a', '#2a8a4a', '#6a8a2a', '#245edb', '#2a9a6a', '#3aa0e8', '#5a2d9a', '#0078d4', '#4a6ad8', '#d80073', '#ffd24a', '#ffffff'];
    let b = Array(N * N).fill(0), anim = {}, over = false;
    const add = () => { const e = b.map((v, i) => v ? -1 : i).filter(i => i >= 0); if (!e.length) return; const i = SG.pick(e); b[i] = Math.random() < .9 ? 1 : 2; anim[i] = { t: 0, k: 'new' }; };
    add(); add();
    const line = (idx) => { const v = idx.map(i => b[i]).filter(Boolean), out = []; let gain = 0, merged = [];
      for (let i = 0; i < v.length; i++) { if (v[i] === v[i + 1]) { out.push(v[i] + 1); gain += Math.pow(2, v[i] + 1); merged.push(out.length - 1); i++; } else out.push(v[i]); }
      while (out.length < N) out.push(0); return { out, gain, merged }; };
    const go = dir => {
      if (over) return; let moved = false, gain = 0; anim = {};
      for (let k = 0; k < N; k++) {
        const idx = [...Array(N)].map((_, j) => dir === 'L' ? k * N + j : dir === 'R' ? k * N + N - 1 - j : dir === 'U' ? j * N + k : (N - 1 - j) * N + k);
        const r = line(idx); idx.forEach((i, j) => { if (b[i] !== r.out[j]) moved = true; b[i] = r.out[j]; }); r.merged.forEach(j => anim[idx[j]] = { t: 0, k: 'pop' }); gain += r.gain;
      }
      if (!moved) return; A.add(gain); A.snd(gain ? 'near' : 'tick'); if (gain >= 256) A.vib(20); add();
      const can = b.some(v => !v) || b.some((v, i) => (i % N < N - 1 && v === b[i + 1]) || (i < N * (N - 1) && v === b[i + N]));
      if (!can) { over = true; A.snd('miss'); A.later(A.end, 900); }
    };
    A.key(k => { const m = { ArrowLeft: 'L', a: 'L', ArrowRight: 'R', d: 'R', ArrowUp: 'U', w: 'U', ArrowDown: 'D', s: 'D' }[k]; if (m) { go(m); return true; } });
    let sx = 0, sy = 0;
    A.on(cv, 'pointerdown', e => { sx = e.clientX; sy = e.clientY; });
    A.on(cv, 'pointerup', e => { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return; go(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U')); });
    A.loop(dt => {
      cx.fillStyle = '#14161c'; rr(cx, 0, 0, N * Z + P, N * Z + P, 10); cx.fill();
      for (let i = 0; i < N * N; i++) {
        const x = (i % N) * Z + P, y = Math.floor(i / N) * Z + P, v = b[i], a = anim[i]; let s = 1;
        if (a) { a.t += dt; s = a.k === 'new' ? Math.min(1, .5 + a.t * 5) : 1 + Math.max(0, .15 - Math.abs(a.t - .1)) * 1.2; }
        cx.fillStyle = '#ffffff10'; rr(cx, x, y, Z - P, Z - P, 8); cx.fill();
        if (!v) continue;
        const w = (Z - P) * s, o = (Z - P - w) / 2; cx.fillStyle = COLS[Math.min(v - 1, COLS.length - 1)]; rr(cx, x + o, y + o, w, w, 8); cx.fill();
        const t = L[Math.min(v - 1, L.length - 1)]; cx.fillStyle = v >= 13 ? '#222' : '#fff'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
        cx.font = `700 ${t.length > 3 ? 22 : 30}px Segoe UI, sans-serif`; cx.fillText(t, x + (Z - P) / 2, y + (Z - P) / 2 - 6);
        cx.font = '600 11px Segoe UI, sans-serif'; cx.globalAlpha = .7; cx.fillText(Math.pow(2, v), x + (Z - P) / 2, y + Z - P - 14); cx.globalAlpha = 1;
      }
      cx.textAlign = 'left'; cx.textBaseline = 'alphabetic';
    });
  } });

/* ======================================================================
   3. Синий экран (арканоид) — уровень 30
   ====================================================================== */
def({ id: 'bsod', lvl: 30, n: 'Синий экран', g: 'monitor', col: '#0050ef', good: 5000,
  d: 'Разбей мячиком «синий экран»: блоки с жучками дают больше очков. 3 жизни.',
  ctl: 'Мышь или палец — двигать платформу; ← → тоже работают. Клик или Пробел — запустить мяч.',
  run(A) {
    const W = 480, H = 640, { cx, cv, pos } = A.canvas(W, H);
    let px = W / 2, lives = 3, wave = 0, bricks = [], ball, speed, keys = {};
    const build = () => { bricks = []; wave++; const rows = Math.min(8, 4 + wave);
      for (let r = 0; r < rows; r++) for (let c = 0; c < 8; c++) bricks.push({ x: 14 + c * 57, y: 70 + r * 26, w: 52, h: 20, bug: Math.random() < .12, hp: r < wave - 2 ? 2 : 1 });
      speed = 300 + wave * 30; reset(); };
    const reset = () => { ball = { x: px, y: 580, vx: 0, vy: 0, stuck: true }; };
    const launch = () => { if (!ball.stuck) return; const a = SG.rand(-.5, .5); ball.vx = Math.sin(a) * speed; ball.vy = -Math.cos(a) * speed; ball.stuck = false; A.snd('tap'); };
    A.on(cv, 'pointermove', e => { px = SG.clamp(pos(e).x, 50, W - 50); });
    A.on(cv, 'pointerdown', e => { px = SG.clamp(pos(e).x, 50, W - 50); launch(); });
    A.key((k, e) => { if (k === ' ') { launch(); return true; } if (k === 'ArrowLeft' || k === 'ArrowRight') { keys[k] = true; return true; } });
    A.on(document, 'keyup', e => { keys[e.key] = false; });
    build();
    A.loop(dt => {
      if (keys.ArrowLeft) px = Math.max(50, px - 520 * dt); if (keys.ArrowRight) px = Math.min(W - 50, px + 520 * dt);
      if (ball.stuck) { ball.x = px; ball.y = 584; }
      else {
        const steps = 3; for (let s = 0; s < steps; s++) {
          ball.x += ball.vx * dt / steps; ball.y += ball.vy * dt / steps;
          if (ball.x < 8) { ball.x = 8; ball.vx = Math.abs(ball.vx); } if (ball.x > W - 8) { ball.x = W - 8; ball.vx = -Math.abs(ball.vx); } if (ball.y < 48) { ball.y = 48; ball.vy = Math.abs(ball.vy); }
          if (ball.vy > 0 && ball.y > 590 && ball.y < 606 && Math.abs(ball.x - px) < 56) { const o = (ball.x - px) / 56, sp = Math.hypot(ball.vx, ball.vy); ball.vx = o * sp * .85; ball.vy = -Math.sqrt(Math.max(1, sp * sp - ball.vx * ball.vx)); A.snd('tick'); }
          for (const br of bricks) { if (br.dead) continue;
            if (ball.x > br.x - 7 && ball.x < br.x + br.w + 7 && ball.y > br.y - 7 && ball.y < br.y + br.h + 7) {
              const ox = Math.min(ball.x - (br.x - 7), br.x + br.w + 7 - ball.x), oy = Math.min(ball.y - (br.y - 7), br.y + br.h + 7 - ball.y);
              if (ox < oy) ball.vx *= -1; else ball.vy *= -1;
              if (--br.hp <= 0) { br.dead = true; A.add(br.bug ? 150 : 50); A.snd(br.bug ? 'near' : 'tap'); } else A.snd('tick');
              break; } }
        }
        if (ball.y > H + 10) { lives--; A.snd('miss'); A.vib(40); if (lives <= 0) { A.end(); return; } reset(); }
        if (bricks.every(b => b.dead)) { A.add(500); A.snd('level'); build(); }
      }
      const gr = cx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0a2a9a'); gr.addColorStop(1, '#061a6a'); cx.fillStyle = gr; cx.fillRect(0, 0, W, H);
      cx.fillStyle = '#ffffff'; cx.font = '600 13px Consolas, monospace'; cx.fillText(`:(  Волна ${wave}`, 12, 26); cx.textAlign = 'right'; cx.fillText('♥'.repeat(lives), W - 12, 26); cx.textAlign = 'left';
      for (const br of bricks) { if (br.dead) continue; cx.fillStyle = br.bug ? '#e85a4a' : br.hp > 1 ? '#c8d8ff' : '#ffffff'; rr(cx, br.x, br.y, br.w, br.h, 3); cx.fill();
        cx.fillStyle = br.bug ? '#fff' : '#0a2a9a'; cx.font = '700 11px Consolas, monospace'; cx.fillText(br.bug ? 'BUG' : '0x' + ((br.x * 7 + br.y) % 255).toString(16).padStart(2, '0'), br.x + 9, br.y + 14); }
      cx.fillStyle = '#fff'; rr(cx, px - 50, 596, 100, 12, 6); cx.fill();
      cx.beginPath(); cx.arc(ball.x, ball.y, 7, 0, Math.PI * 2); cx.fillStyle = '#ffd24a'; cx.fill();
      if (ball.stuck) { cx.fillStyle = '#ffffffb0'; cx.textAlign = 'center'; cx.font = '600 15px Segoe UI, sans-serif'; cx.fillText('Нажми, чтобы запустить', W / 2, 540); cx.textAlign = 'left'; }
    });
  } });

/* ======================================================================
   4. Пары — уровень 40
   ====================================================================== */
def({ id: 'pairs', lvl: 40, n: 'Пары', g: 'eye', col: '#a20025', good: 2400,
  d: 'Найди все пары систем. Чем меньше ошибок и чем быстрее — тем больше очков. Три раунда.',
  ctl: 'Нажимай на карточки.',
  run(A) {
    let round = 0, total = 0, liveFn = () => 0;
    A.timer(() => A.score(total + liveFn()), 500);
    const next = () => {
      round++; const pairs = 4 + round * 2, its = [...SG.ITEMS].sort(() => Math.random() - .5).slice(0, pairs);
      const cards = [...its, ...its].sort(() => Math.random() - .5); let open = [], found = 0, miss = 0; const t0 = performance.now();
      A.stage.innerHTML = `<div class="arc-mem c${cards.length}"><div class="arc-r">Раунд ${round} из 3</div>${cards.map((it, i) => `<button class="mc" data-i="${i}"><div class="mci"><div class="mcf">${SG.ico('question', 30)}</div><div class="mcb">${SG.emb(it)}<small>${esc(it.name)}</small></div></div></button>`).join('')}</div>`;
      const live = () => Math.max(100, 1000 + pairs * 60 - miss * 50 - Math.floor((performance.now() - t0) / 1000) * 6);
      liveFn = live;
      $$('.mc', A.stage).forEach(b => b.onclick = () => {
        const i = +b.dataset.i; if (open.length >= 2 || b.classList.contains('on')) return;
        b.classList.add('on'); open.push([i, b]); A.snd('flip');
        if (open.length === 2) {
          const [[a, ba], [c, bc]] = open;
          if (cards[a].id === cards[c].id) { open = []; found++; ba.classList.add('ok'); bc.classList.add('ok'); A.snd('near');
            if (found === pairs) { total += live(); liveFn = () => 0; A.score(total); A.snd('perfect'); A.later(() => round < 3 ? next() : A.end(), 700); } }
          else { miss++; A.later(() => { ba.classList.remove('on'); bc.classList.remove('on'); open = []; A.snd('tick'); }, 750); }
        }
      });
    };
    next();
  } });

/* ======================================================================
   5. Полёт курсора — уровень 50
   ====================================================================== */
def({ id: 'cursor', lvl: 50, n: 'Полёт курсора', g: 'plane', col: '#60a917', good: 3000,
  d: 'Проведи курсор между окнами, которые выскакивают со всех сторон. Каждое пройденное окно — 100 очков.',
  ctl: 'Клик, касание или Пробел — подлететь вверх.',
  run(A) {
    const W = 400, H = 600, { cx, cv } = A.canvas(W, H);
    let y = H / 2, vy = 0, started = false, dead = false, t = 0, pipes = [], spawnT = 0, passed = 0;
    const flap = () => { if (dead) return; started = true; vy = -360; A.snd('tick'); };
    A.on(cv, 'pointerdown', flap); A.key(k => { if (k === ' ' || k === 'ArrowUp') { flap(); return true; } });
    const win = (x, y0, h, top) => { cx.fillStyle = '#e8ecf4'; rr(cx, x, y0, 70, h, 6); cx.fill(); const by = top ? y0 + h - 22 : y0; const g = cx.createLinearGradient(0, by, 0, by + 22); g.addColorStop(0, '#3a7ad8'); g.addColorStop(1, '#245edb'); cx.fillStyle = g; cx.fillRect(x, by, 70, 22);
      cx.fillStyle = '#e04a3a'; cx.fillRect(x + 52, by + 5, 12, 12); cx.fillStyle = '#c8d0e0'; for (let i = 0; i < Math.floor((h - 30) / 16); i++) cx.fillRect(x + 8, (top ? y0 + 6 : y0 + 30) + i * 16, 54 - (i % 3) * 12, 6); };
    A.loop(dt => {
      t += dt;
      if (started && !dead) {
        vy += 1150 * dt; y += vy * dt; spawnT -= dt;
        const gap = Math.max(130, 175 - passed * 2), sp = 170 + passed * 3;
        if (spawnT <= 0) { spawnT = 1.45; const gy = SG.rand(90, H - 90 - gap); pipes.push({ x: W + 10, gy, gap, done: false }); }
        pipes.forEach(p => { p.x -= sp * dt; if (!p.done && p.x + 70 < 80) { p.done = true; passed++; A.add(100); A.snd('coin'); } });
        pipes = pipes.filter(p => p.x > -80);
        const hitP = pipes.some(p => 80 + 14 > p.x && 80 - 6 < p.x + 70 && (y - 10 < p.gy || y + 14 > p.gy + p.gap));
        if (hitP || y > H - 20 || y < -40) { dead = true; A.snd('miss'); A.vib(60); A.later(A.end, 800); }
      } else if (!started) y = H / 2 + Math.sin(t * 3) * 10;
      else { vy += 1150 * dt; y = Math.min(H - 14, y + vy * dt); }
      const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#3a8ad8'); g.addColorStop(1, '#8ac8f0'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      cx.fillStyle = '#ffffff50'; for (let i = 0; i < 5; i++) { const x = ((i * 120 - t * 30) % (W + 120) + W + 120) % (W + 120) - 60; cx.beginPath(); cx.ellipse(x, 80 + i * 90 % 300, 50, 16, 0, 0, Math.PI * 2); cx.fill(); }
      pipes.forEach(p => { win(p.x, -10, p.gy + 10, true); win(p.x, p.gy + p.gap, H - p.gy - p.gap + 10, false); });
      cx.fillStyle = '#4a8a2a'; cx.fillRect(0, H - 12, W, 12);
      cx.save(); cx.translate(80, y); cx.rotate(SG.clamp(vy / 900, -.5, .9));
      cx.beginPath(); cx.moveTo(-6, -12); cx.lineTo(-6, 12); cx.lineTo(0, 6); cx.lineTo(5, 16); cx.lineTo(9, 14); cx.lineTo(4, 4); cx.lineTo(12, 4); cx.closePath(); cx.fillStyle = '#fff'; cx.fill(); cx.lineWidth = 2; cx.strokeStyle = '#000'; cx.stroke(); cx.restore();
      if (!started) { cx.fillStyle = '#fff'; cx.textAlign = 'center'; cx.font = '600 18px Segoe UI, sans-serif'; cx.fillText('Нажми, чтобы взлететь', W / 2, H / 2 + 60); cx.textAlign = 'left'; }
    });
  } });

/* ======================================================================
   6. Антивирус — уровень 60
   ====================================================================== */
def({ id: 'antivirus', lvl: 60, n: 'Антивирус', g: 'shield', col: '#e51400', good: 1100,
  d: 'Вирусы выскакивают в окнах — удаляй их! Не трогай файлы пользователя. 40 секунд, серия даёт бонус.',
  ctl: 'Нажимай на вирусы.',
  run(A) {
    const W = 480, H = 520, { cx, cv, pos } = A.canvas(W, H);
    const slots = [...Array(9)].map((_, i) => ({ x: 20 + (i % 3) * 152, y: 70 + Math.floor(i / 3) * 148, k: null, t: 0, life: 0, hit: 0 }));
    let left = 40, spawnT = .5, combo = 0, shake = 0;
    A.on(cv, 'pointerdown', e => {
      const p = pos(e); const s = slots.find(s => p.x > s.x && p.x < s.x + 136 && p.y > s.y && p.y < s.y + 132); if (!s || !s.k || s.hit) return;
      if (s.k === 'v') { combo++; A.add(10 + Math.min(combo, 20)); s.hit = .25; A.snd('near'); SG.fx.sparks(e.clientX, e.clientY, '#e51400', 14); }
      else { combo = 0; A.add(-30); s.hit = .25; shake = .25; A.snd('err'); A.vib(50); }
    });
    A.loop(dt => {
      left -= dt; if (left <= 0) { A.end(); return; }
      spawnT -= dt; const pace = 1 - left / 40;
      if (spawnT <= 0) { spawnT = SG.rand(.35, .75) - pace * .2; const fr = slots.filter(s => !s.k); if (fr.length) { const s = SG.pick(fr); s.k = Math.random() < .72 ? 'v' : 'f'; s.t = 0; s.life = SG.rand(.9, 1.4) - pace * .4; s.hit = 0; } }
      slots.forEach(s => { if (!s.k) return; s.t += dt; if (s.hit) { s.hit -= dt; if (s.hit <= 0) { s.k = null; s.hit = 0; } } else if (s.t > s.life) { if (s.k === 'v') combo = 0; s.k = null; } });
      if (shake > 0) shake -= dt;
      cx.save(); if (shake > 0) cx.translate(SG.rand(-5, 5), SG.rand(-5, 5));
      cx.fillStyle = '#101820'; cx.fillRect(-10, -10, W + 20, H + 20);
      cx.fillStyle = '#ffffff20'; cx.fillRect(20, 24, W - 40, 10); cx.fillStyle = left < 10 ? '#e51400' : '#60a917'; cx.fillRect(20, 24, (W - 40) * left / 40, 10);
      cx.fillStyle = '#fff'; cx.font = '600 13px Segoe UI, sans-serif'; cx.fillText(`${Math.ceil(left)} с`, 20, 54); cx.textAlign = 'right'; cx.fillText(combo > 1 ? `серия ×${combo}` : '', W - 20, 54); cx.textAlign = 'left';
      slots.forEach(s => {
        cx.fillStyle = '#d8dde8'; rr(cx, s.x, s.y, 136, 132, 6); cx.fill(); cx.fillStyle = '#5a6a8a'; cx.fillRect(s.x, s.y, 136, 20); cx.fillStyle = '#e04a3a'; cx.fillRect(s.x + 118, s.y + 4, 12, 12);
        if (!s.k) return; const k = Math.min(1, s.t * 7) * (s.hit ? s.hit * 4 : 1), cxp = s.x + 68, cyp = s.y + 80;
        cx.save(); cx.translate(cxp, cyp); cx.scale(k, k);
        if (s.k === 'v') { cx.fillStyle = '#c0281c'; cx.beginPath(); cx.ellipse(0, 0, 26, 32, 0, 0, Math.PI * 2); cx.fill(); cx.strokeStyle = '#300'; cx.lineWidth = 4;
          for (const sd of [-1, 1]) for (let i = -1; i <= 1; i++) { cx.beginPath(); cx.moveTo(sd * 22, i * 14); cx.lineTo(sd * 40, i * 18 - 6); cx.stroke(); }
          cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(-9, -12, 6, 0, 7); cx.arc(9, -12, 6, 0, 7); cx.fill(); cx.fillStyle = '#000'; cx.beginPath(); cx.arc(-8, -11, 3, 0, 7); cx.arc(10, -11, 3, 0, 7); cx.fill(); }
        else { cx.fillStyle = '#fff'; cx.beginPath(); cx.moveTo(-24, -32); cx.lineTo(12, -32); cx.lineTo(24, -20); cx.lineTo(24, 32); cx.lineTo(-24, 32); cx.closePath(); cx.fill(); cx.strokeStyle = '#245edb'; cx.lineWidth = 3; cx.stroke();
          cx.fillStyle = '#245edb'; for (let i = 0; i < 4; i++) cx.fillRect(-15, -12 + i * 10, 30 - (i % 2) * 10, 4); }
        cx.restore();
      });
      cx.restore();
    });
  } });

/* ======================================================================
   7. Пиксельное вторжение — уровень 70
   ====================================================================== */
def({ id: 'invaders', lvl: 70, n: 'Пиксельное вторжение', g: 'bolt', col: '#6a00ff', good: 5000,
  d: 'Отбей волны пиксельных жуков. Корабль стреляет сам — уворачивайся и целься. 3 жизни.',
  ctl: 'Мышь или палец — двигать корабль, ← → тоже работают.',
  run(A) {
    const W = 480, H = 640, { cx, cv, pos } = A.canvas(W, H);
    const SPR = ['00100100', '00011000', '01111110', '11011011', '11111111', '10111101', '10100101', '01000010'];
    let px = W / 2, lives = 3, wave = 0, inv = [], dir = 1, step = 0, shots = [], bombs = [], fireT = 0, keys = {}, hurt = 0, stars = [...Array(50)].map(() => [Math.random() * W, Math.random() * H, Math.random()]);
    const build = () => { wave++; inv = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 8; c++) inv.push({ x: 50 + c * 50, y: 70 + r * 42, r }); dir = 1; };
    A.on(cv, 'pointermove', e => { px = SG.clamp(pos(e).x, 24, W - 24); }); A.on(cv, 'pointerdown', e => { px = SG.clamp(pos(e).x, 24, W - 24); });
    A.key(k => { if (k === 'ArrowLeft' || k === 'ArrowRight') { keys[k] = true; return true; } }); A.on(document, 'keyup', e => { keys[e.key] = false; });
    build();
    A.loop((dt, t) => {
      if (keys.ArrowLeft) px = Math.max(24, px - 420 * dt); if (keys.ArrowRight) px = Math.min(W - 24, px + 420 * dt);
      fireT -= dt; if (fireT <= 0) { fireT = .33; shots.push({ x: px, y: 590 }); A.snd('tick'); }
      const sp = (30 + wave * 8) * (1 + (32 - inv.length) / 10); let edge = false;
      inv.forEach(v => { v.x += dir * sp * dt; if (v.x < 20 || v.x > W - 20) edge = true; });
      if (edge) { dir *= -1; inv.forEach(v => { v.y += 18; v.x += dir * 4; }); }
      if (inv.some(v => v.y > 560)) { A.snd('miss'); A.end(); return; }
      if (Math.random() < dt * (.8 + wave * .25) && inv.length) { const v = SG.pick(inv); bombs.push({ x: v.x, y: v.y + 14 }); }
      shots.forEach(s => s.y -= 520 * dt); bombs.forEach(b => b.y += (200 + wave * 15) * dt);
      shots = shots.filter(s => { if (s.y < 0) return false; const v = inv.find(v => Math.abs(v.x - s.x) < 18 && Math.abs(v.y - s.y) < 16); if (v) { inv.splice(inv.indexOf(v), 1); A.add([40, 30, 20, 20][v.r] * wave); A.snd('tap'); return false; } return true; });
      bombs = bombs.filter(b => { if (b.y > H) return false; if (Math.abs(b.x - px) < 20 && b.y > 584 && b.y < 612) { lives--; hurt = .6; A.snd('miss'); A.vib(60); if (lives <= 0) A.later(A.end, 300); return false; } return true; });
      if (!inv.length) { A.add(300 * wave); A.snd('level'); build(); }
      if (hurt > 0) hurt -= dt;
      cx.fillStyle = '#05030c'; cx.fillRect(0, 0, W, H);
      stars.forEach(s => { s[1] = (s[1] + (20 + s[2] * 60) * dt) % H; cx.fillStyle = `rgba(255,255,255,${.3 + s[2] * .6})`; cx.fillRect(s[0], s[1], 2, 2); });
      const fr = Math.floor(t * 3) % 2;
      inv.forEach(v => { cx.fillStyle = ['#e85aff', '#5ac8ff', '#60e070', '#ffd24a'][v.r]; SPR.forEach((row, yy) => [...row].forEach((ch, xx) => { const on = ch === '1' && !(fr && yy === 7 && (xx === 1 || xx === 6)); if (on) cx.fillRect(v.x - 16 + xx * 4, v.y - 16 + yy * 4, 4, 4); })); });
      cx.fillStyle = '#ffd24a'; shots.forEach(s => cx.fillRect(s.x - 2, s.y - 8, 4, 12)); cx.fillStyle = '#ff5a4a'; bombs.forEach(b => cx.fillRect(b.x - 3, b.y - 5, 6, 10));
      if (!(hurt > 0 && Math.floor(hurt * 12) % 2)) { cx.fillStyle = '#fff'; cx.beginPath(); cx.moveTo(px, 580); cx.lineTo(px + 20, 610); cx.lineTo(px - 20, 610); cx.closePath(); cx.fill(); cx.fillStyle = '#1ba1e2'; cx.fillRect(px - 4, 592, 8, 8); }
      cx.fillStyle = '#fff'; cx.font = '600 13px Segoe UI, sans-serif'; cx.fillText(`Волна ${wave}`, 12, 26); cx.textAlign = 'right'; cx.fillText('♥'.repeat(Math.max(0, lives)), W - 12, 26); cx.textAlign = 'left';
    });
  } });

/* ======================================================================
   8. Угадай систему — уровень 80
   ====================================================================== */
def({ id: 'quiz', lvl: 80, n: 'Угадай систему', g: 'question', col: '#00aba9', good: 1700,
  d: '10 вопросов про историю систем: что вышло раньше, в каком году и к какой группе относится. Быстрый ответ — больше очков.',
  ctl: 'Выбирай ответ кнопкой или клавишами 1–4.',
  run(A) {
    const pool = SG.ITEMS.filter(i => !i.concept && i.year);
    let n = 0, right = 0, tLeft = 12, lock = false, opts = [], ans = 0;
    const years = it => it.year;
    const gen = () => {
      const type = SG.pick(['early', 'year', 'group']);
      if (type === 'early') { let xs; do { xs = [...pool].sort(() => Math.random() - .5).slice(0, 4); } while (new Set(xs.map(years)).size < 4); const mn = Math.min(...xs.map(years)); return { q: 'Какая из этих систем вышла раньше всех?', opts: xs.map(i => i.name), ans: xs.findIndex(i => i.year === mn), it: null }; }
      const it = SG.pick(pool);
      if (type === 'year') { const ys = new Set([it.year]); while (ys.size < 4) ys.add(it.year + SG.pick([-6, -4, -3, -2, -1, 1, 2, 3, 4, 6])); const o = [...ys].sort((a, b) => a - b); return { q: `В каком году вышла ${esc(it.name)}?`, opts: o.map(String), ans: o.indexOf(it.year), it }; }
      const gs = new Set([it.g]); while (gs.size < 4) gs.add(SG.pick(SG.GROUPS)[0]); const o = [...gs].sort(() => Math.random() - .5); return { q: `К какой группе относится ${esc(it.name)}?`, opts: o.map(g => SG.GROUP_NAME[g]), ans: o.indexOf(it.g), it };
    };
    const show = () => {
      if (n >= 10) { A.end(); return; }
      n++; tLeft = 12; lock = false; const q = gen(); opts = q.opts; ans = q.ans;
      A.stage.innerHTML = `<div class="arc-quiz"><div class="aq-h"><span>Вопрос ${n} из 10</span><span>верно: ${right}</span></div><div class="aq-bar"><b></b></div>
        ${q.it ? `<div class="aq-em">${SG.emb(q.it)}</div>` : ''}<h2>${q.q}</h2><div class="aq-o">${opts.map((o, i) => `<button class="mbtn" data-i="${i}"><b>${i + 1}</b> ${esc(o)}</button>`).join('')}</div></div>`;
      $$('.aq-o button', A.stage).forEach(b => b.onclick = () => pickA(+b.dataset.i));
    };
    const pickA = i => {
      if (lock) return; lock = true; const bs = $$('.aq-o button', A.stage);
      bs[ans] && bs[ans].classList.add('good');
      if (i === ans) { right++; A.add(100 + Math.round(tLeft * 6)); A.snd('perfect'); } else { if (bs[i]) bs[i].classList.add('bad'); A.snd('miss'); A.vib(30); }
      A.later(show, 1100);
    };
    A.key(k => { if (/^[1-4]$/.test(k)) { pickA(+k - 1); return true; } });
    A.loop(dt => { if (lock) return; tLeft -= dt; const b = $('.aq-bar b', A.stage); if (b) b.style.width = Math.max(0, tLeft / 12 * 100) + '%'; if (tLeft <= 0) pickA(-1); });
    show();
  } });

/* ======================================================================
   9. Ритм загрузки — уровень 90
   ====================================================================== */
def({ id: 'rhythm', lvl: 90, n: 'Ритм загрузки', g: 'music', col: '#d80073', good: 9000,
  d: 'Ноты падают по четырём дорожкам — нажимай в момент, когда они касаются линии. Серия попаданий умножает очки.',
  ctl: 'Клавиши D F J K или касание дорожек.',
  run(A) {
    const W = 400, H = 640, HL = 560, SPD = 380, BPM = 124, LEN = 56, { cx, cv, pos } = A.canvas(W, H);
    const beat = 60 / BPM, notes = [], keysL = ['d', 'f', 'j', 'k'], cols = ['#1ba1e2', '#60a917', '#f0a30a', '#d80073'], pent = [0, 3, 5, 7, 10];
    for (let b = 4; b < LEN / beat - 2; b += .5) { const dens = .35 + Math.min(.4, b / 300); if (Math.random() < dens * (b % 1 ? .6 : 1)) notes.push({ t: b * beat, l: SG.randi(0, 3) }); }
    let t0 = performance.now() / 1000 + .3, combo = 0, flash = [0, 0, 0, 0], msg = '', msgT = 0, lastBeat = -1, hits = 0;
    const now = () => performance.now() / 1000 - t0;
    const press = l => {
      flash[l] = .15; const tn = now(); const n = notes.find(n => !n.done && n.l === l && Math.abs(n.t - tn) < .14);
      if (!n) { combo = 0; msg = 'мимо'; msgT = .4; return; }
      n.done = 1; const d = Math.abs(n.t - tn), p = d < .06; hits++; combo++;
      A.add((p ? 300 : 120) * (1 + Math.min(combo, 60) / 20)); msg = p ? 'ИДЕАЛЬНО' : 'хорошо'; msgT = .4;
      SG.snd.tone(440 * Math.pow(2, (pent[l] + 12 * (combo % 2)) / 12), .18, 'triangle', .06);
    };
    A.key(k => { const i = keysL.indexOf(k.toLowerCase()); if (i >= 0) { press(i); return true; } });
    A.on(cv, 'pointerdown', e => press(SG.clamp(Math.floor(pos(e).x / (W / 4)), 0, 3)));
    A.loop(() => {
      const tn = now();
      const bi = Math.floor(tn / beat); if (bi !== lastBeat && tn > 0) { lastBeat = bi; SG.snd.tone(70, .16, 'sine', .14, 0, -40); if (bi % 2) SG.snd.noise(.05, .04, 7000, 0, 1); }
      notes.forEach(n => { if (!n.done && tn - n.t > .16) { n.done = 2; combo = 0; } });
      if (tn > LEN) { A.end(); return; }
      cx.fillStyle = '#0a0612'; cx.fillRect(0, 0, W, H);
      for (let l = 0; l < 4; l++) { cx.fillStyle = flash[l] > 0 ? cols[l] + '40' : '#ffffff08'; cx.fillRect(l * 100 + 2, 0, 96, H); flash[l] = Math.max(0, flash[l] - .016); }
      cx.fillStyle = '#ffffffb0'; cx.fillRect(0, HL - 2, W, 4);
      for (let l = 0; l < 4; l++) { cx.strokeStyle = cols[l]; cx.lineWidth = 3; rr(cx, l * 100 + 14, HL - 16, 72, 32, 8); cx.stroke(); cx.fillStyle = '#ffffff80'; cx.font = '700 14px Segoe UI, sans-serif'; cx.textAlign = 'center'; cx.fillText(keysL[l].toUpperCase(), l * 100 + 50, HL + 46); }
      notes.forEach(n => { if (n.done) return; const y = HL - (n.t - tn) * SPD; if (y < -30 || y > H) return; cx.fillStyle = cols[n.l]; rr(cx, n.l * 100 + 14, y - 14, 72, 28, 8); cx.fill(); cx.fillStyle = '#ffffff60'; cx.fillRect(n.l * 100 + 20, y - 10, 60, 4); });
      cx.fillStyle = '#ffffffd0'; cx.font = '700 16px Segoe UI, sans-serif'; cx.fillText(combo > 2 ? `серия ${combo}` : '', W / 2, 40);
      if (msgT > 0) { msgT -= .016; cx.globalAlpha = Math.min(1, msgT * 3); cx.font = '800 26px Segoe UI, sans-serif'; cx.fillText(msg, W / 2, HL - 60); cx.globalAlpha = 1; }
      cx.fillStyle = '#ffffff30'; cx.fillRect(0, 0, W * Math.min(1, tn / LEN), 4); cx.textAlign = 'left';
    });
  } });

/* ======================================================================
   10. Дефрагментация — уровень 100
   ====================================================================== */
def({ id: 'defrag', lvl: 100, n: 'Дефрагментация', g: 'disk', col: '#008a00', good: 9000,
  d: 'Меняй соседние кластеры местами и собирай ряды из трёх и больше. Цепочки дают множитель. 30 ходов.',
  ctl: 'Перетащи кластер на соседний или нажми два соседних по очереди.',
  run(A) {
    const N = 8, Z = 60, TOP = 50, { cx, cv, pos } = A.canvas(N * Z, N * Z + TOP);
    const COL = ['#1f5fd8', '#2ec8e0', '#e04a3a', '#f0c030', '#40b040', '#e8e8e8'];
    let b = [], moves = 30, sel = null, busy = false, chain = 0, swap = null, drag = null;
    const at = (r, c) => b[r * N + c];
    const fill = () => { for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) { let t; do { t = SG.randi(0, 5); } while ((c > 1 && at(r, c - 1).t === t && at(r, c - 2).t === t) || (r > 1 && at(r - 1, c).t === t && at(r - 2, c).t === t)); b[r * N + c] = { t, y: r - N - 2 + c * .1, f: 0 }; } };
    const matches = () => { const m = new Set();
      for (let r = 0; r < N; r++) for (let c = 0; c < N - 2; c++) { const t = at(r, c).t; if (t >= 0 && at(r, c + 1).t === t && at(r, c + 2).t === t) [0, 1, 2].forEach(k => m.add(r * N + c + k)); }
      for (let c = 0; c < N; c++) for (let r = 0; r < N - 2; r++) { const t = at(r, c).t; if (t >= 0 && at(r + 1, c).t === t && at(r + 2, c).t === t) [0, 1, 2].forEach(k => m.add((r + k) * N + c)); }
      return [...m]; };
    const anyMove = () => { for (let i = 0; i < N * N; i++) for (const j of [i + 1, i + N]) { if (j >= N * N || (j === i + 1 && i % N === N - 1)) continue; [b[i], b[j]] = [b[j], b[i]]; const ok = matches().length; [b[i], b[j]] = [b[j], b[i]]; if (ok) return true; } return false; };
    const resolve = () => {
      const m = matches();
      if (!m.length) { chain = 0; busy = false; if (moves <= 0) A.later(A.end, 500); else if (!anyMove()) { b.forEach(x => x.t = SG.randi(0, 5)); A.snd('flip'); A.later(resolve, 300); busy = true; } return; }
      chain++; A.add(m.length * 15 * chain); A.snd(chain > 1 ? 'perfect' : 'near'); if (chain > 2) A.vib(20);
      m.forEach(i => b[i].f = .22);
      A.later(() => {
        m.forEach(i => b[i].t = -1);
        for (let c = 0; c < N; c++) { const col = []; for (let r = N - 1; r >= 0; r--) if (at(r, c).t >= 0) col.push(at(r, c)); let k = 0;
          for (let r = N - 1; r >= 0; r--) { if (k < col.length) b[r * N + c] = col[k++]; else b[r * N + c] = { t: SG.randi(0, 5), y: -1 - (N - 1 - r) * .1 - (r * .3), f: 0 }; } }
        A.later(resolve, 380);
      }, 230);
    };
    const trySwap = (i, j) => {
      if (busy || moves <= 0) return; const ri = Math.floor(i / N), ci = i % N, rj = Math.floor(j / N), cj = j % N; if (Math.abs(ri - rj) + Math.abs(ci - cj) !== 1) return;
      busy = true; [b[i], b[j]] = [b[j], b[i]]; swap = { i, j, t: 0 }; A.snd('tap');
      A.later(() => { swap = null; if (matches().length) { moves--; resolve(); } else { [b[i], b[j]] = [b[j], b[i]]; swap = { i, j, t: 0 }; A.snd('err'); A.later(() => { swap = null; busy = false; }, 160); } }, 160);
    };
    const cellAt = e => { const p = pos(e); const c = Math.floor(p.x / Z), r = Math.floor((p.y - TOP) / Z); return r >= 0 && r < N && c >= 0 && c < N ? r * N + c : -1; };
    A.on(cv, 'pointerdown', e => { const i = cellAt(e); if (i < 0) return; drag = { i, x: e.clientX, y: e.clientY }; });
    A.on(cv, 'pointermove', e => { if (!drag) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (Math.max(Math.abs(dx), Math.abs(dy)) > 18) { const i = drag.i, r = Math.floor(i / N), c = i % N;
      const j = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? (c < N - 1 ? i + 1 : -1) : (c > 0 ? i - 1 : -1)) : (dy > 0 ? (r < N - 1 ? i + N : -1) : (r > 0 ? i - N : -1)); drag = null; sel = null; if (j >= 0) trySwap(i, j); } });
    A.on(cv, 'pointerup', e => { if (!drag) return; const i = drag.i; drag = null; if (sel == null) { sel = i; A.snd('tick'); } else if (sel === i) sel = null; else { const s = sel; sel = null; trySwap(s, i); } });
    fill(); busy = true; A.later(() => { busy = false; }, 900);
    A.loop(dt => {
      cx.fillStyle = '#c8ccd4'; cx.fillRect(0, 0, N * Z, N * Z + TOP);
      cx.fillStyle = '#1a2a6a'; cx.fillRect(0, 0, N * Z, TOP); cx.fillStyle = '#fff'; cx.font = '600 15px Segoe UI, sans-serif'; cx.fillText(`Ходов: ${moves}`, 12, 31); cx.textAlign = 'right'; cx.fillText(chain > 1 ? `цепочка ×${chain}` : 'Дефрагментация диска C:', N * Z - 12, 31); cx.textAlign = 'left';
      for (let r = 0; r < N; r++) for (let c = 0; c < N; c++) {
        const i = r * N + c, x = at(r, c); if (!x || x.t < 0) continue;
        x.y += (r - x.y) * Math.min(1, dt * 14); if (Math.abs(r - x.y) < .01) x.y = r;
        let X = c * Z, Y = TOP + x.y * Z;
        if (swap && (i === swap.i || i === swap.j)) { const o = i === swap.i ? swap.j : swap.i, k = 1 - Math.min(1, (swap.t += dt / 2) / .16 * 2); X += ((o % N) - c) * Z * k; Y += (Math.floor(o / N) - r) * Z * k; }
        let s = 1; if (x.f > 0) { x.f -= dt; s = Math.max(.1, x.f / .22); }
        const w = (Z - 6) * s, o2 = (Z - w) / 2;
        cx.fillStyle = COL[x.t]; cx.fillRect(X + o2, Y + o2, w, w); cx.fillStyle = '#ffffff50'; cx.fillRect(X + o2, Y + o2, w, 6); cx.fillStyle = '#00000030'; cx.fillRect(X + o2, Y + o2 + w - 6, w, 6);
        if (sel === i) { cx.strokeStyle = '#000'; cx.lineWidth = 4; cx.strokeRect(X + 3, Y + 3, Z - 6, Z - 6); }
      }
    });
  } });

/* ---------- страница аркады ---------- */
SG.arcNext = () => G.find(g => !SG.arcOpen(g));
})(window.SG);
