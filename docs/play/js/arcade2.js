/* miron1126 TechVerse — аркада, часть 2: ещё 10 игр (открываются на 5, 15, 25 … 95 уровне). */
'use strict';
(function (SG) {
const G = SG.ARC;
const rr = (cx, x, y, w, h, r) => { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); };
const txt = (cx, s, x, y, size = 20, col = '#fff', al = 'center', w = 700) => { cx.fillStyle = col; cx.font = `${w} ${size}px Segoe UI, sans-serif`; cx.textAlign = al; cx.textBaseline = 'middle'; cx.fillText(s, x, y); };
const def = o => G.push(o);

/* 1. Пинг-понг — 5 */
def({ id: 'pong', lvl: 5, n: 'Пинг-понг', g: 'monitor', col: '#00aba9', good: 700,
  d: 'Классический теннис против компьютера до 7 очков. Каждый твой гол — 100 очков, мяч всё быстрее.',
  ctl: 'Веди мышью или пальцем по полю. ← → — клавиатура.',
  run(A) {
    const W = 400, H = 600, { cx, cv } = A.canvas(W, H), PW = 80;
    let px = W / 2, ai = W / 2, me = 0, cpu = 0, ball, keys = {}, pause = 1, flash = 0;
    const serve = dir => { ball = { x: W / 2, y: H / 2, vx: SG.rand(-160, 160), vy: 260 * dir, sp: 1 }; pause = .8; };
    serve(1);
    A.on(cv, 'pointermove', e => { px = A.dead ? px : Math.max(PW / 2, Math.min(W - PW / 2, cvPos(e).x)); });
    A.on(cv, 'pointerdown', e => { px = Math.max(PW / 2, Math.min(W - PW / 2, cvPos(e).x)); });
    const cvPos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W }; };
    A.key(k => { if (k === 'ArrowLeft' || k === 'ArrowRight') { keys[k] = 1; return true; } }); A.on(document, 'keyup', e => keys[e.key] = 0);
    const B = A.buttons([{ k: 'L', t: '◀' }, { k: 'R', t: '▶' }]);
    A.loop(dt => {
      if (keys.ArrowLeft || B.L) px -= 420 * dt; if (keys.ArrowRight || B.R) px += 420 * dt; px = Math.max(PW / 2, Math.min(W - PW / 2, px));
      ai += Math.sign(ball.x - ai) * Math.min(Math.abs(ball.x - ai), (220 + me * 18) * dt);
      if (pause > 0) pause -= dt; else {
        ball.x += ball.vx * ball.sp * dt; ball.y += ball.vy * ball.sp * dt;
        if (ball.x < 8 || ball.x > W - 8) { ball.vx *= -1; ball.x = Math.max(8, Math.min(W - 8, ball.x)); A.snd('tick'); }
        if (ball.vy > 0 && ball.y > H - 40 && ball.y < H - 20 && Math.abs(ball.x - px) < PW / 2 + 8) { ball.vy *= -1; ball.vx = (ball.x - px) * 6; ball.sp = Math.min(2.4, ball.sp + .06); A.snd('tap'); }
        if (ball.vy < 0 && ball.y < 40 && ball.y > 20 && Math.abs(ball.x - ai) < PW / 2 + 8) { ball.vy *= -1; ball.vx = (ball.x - ai) * 6 + SG.rand(-40, 40); A.snd('tap'); }
        if (ball.y < -10) { me++; A.add(100); A.snd('coin'); flash = 1; if (me >= 7) { A.later(A.end, 600); pause = 99; } else serve(-1); }
        if (ball.y > H + 10) { cpu++; A.snd('miss'); A.vib(40); if (cpu >= 7) { A.later(A.end, 600); pause = 99; } else serve(1); }
      }
      flash = Math.max(0, flash - dt * 2);
      cx.fillStyle = '#062a2a'; cx.fillRect(0, 0, W, H); cx.fillStyle = `rgba(0,171,169,${flash * .3})`; cx.fillRect(0, 0, W, H);
      cx.setLineDash([10, 10]); cx.strokeStyle = '#ffffff30'; cx.lineWidth = 3; cx.beginPath(); cx.moveTo(0, H / 2); cx.lineTo(W, H / 2); cx.stroke(); cx.setLineDash([]);
      txt(cx, cpu, W - 30, H / 2 - 40, 44, '#ffffff40', 'center', 300); txt(cx, me, W - 30, H / 2 + 40, 44, '#ffffff80', 'center', 300);
      cx.fillStyle = '#ff6f91'; rr(cx, ai - PW / 2, 20, PW, 12, 6); cx.fill(); cx.fillStyle = '#7fffd4'; rr(cx, px - PW / 2, H - 32, PW, 12, 6); cx.fill();
      cx.shadowColor = '#fff'; cx.shadowBlur = 14; cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(ball.x, ball.y, 8, 0, Math.PI * 2); cx.fill(); cx.shadowBlur = 0;
    });
  } });

/* 2. Астероиды — 15 */
def({ id: 'astro', lvl: 15, n: 'Космический мусор', g: 'sparkle', col: '#3a3aa0', good: 4000,
  d: 'Расстреливай летящие обломки старых спутников. Большие раскалываются. Три жизни.',
  ctl: '← → поворот · ↑ тяга · Пробел — огонь. На телефоне — кнопки.',
  run(A) {
    const W = 600, H = 600, { cx } = A.canvas(W, H);
    const ship = { x: W / 2, y: H / 2, a: -Math.PI / 2, vx: 0, vy: 0, inv: 2 }; let rocks = [], shots = [], lives = 3, wave = 0, cd = 0, keys = {}, parts = [];
    const stars = [...Array(70)].map(() => [Math.random() * W, Math.random() * H, Math.random()]);
    const rock = (x, y, r) => { const n = 9 + Math.floor(Math.random() * 4); return { x, y, r, vx: SG.rand(-60, 60) * (40 / r), vy: SG.rand(-60, 60) * (40 / r), rot: SG.rand(-1, 1), a: 0, sh: [...Array(n)].map(() => SG.rand(.75, 1.15)) }; };
    const newWave = () => { wave++; for (let i = 0; i < 3 + wave; i++) { let x, y; do { x = Math.random() * W; y = Math.random() * H; } while (Math.hypot(x - ship.x, y - ship.y) < 160); rocks.push(rock(x, y, 46)); } };
    newWave();
    A.key(k => { if (['ArrowLeft', 'ArrowRight', 'ArrowUp', ' '].includes(k)) { keys[k] = 1; return true; } }); A.on(document, 'keyup', e => keys[e.key] = 0);
    const B = A.buttons([{ k: 'L', t: '⟲' }, { k: 'U', t: '▲' }, { k: 'F', t: '●' }, { k: 'R', t: '⟳' }]);
    const boom = (x, y, c) => { for (let i = 0; i < 14; i++) parts.push({ x, y, vx: SG.rand(-150, 150), vy: SG.rand(-150, 150), t: .7, c }); };
    A.loop(dt => {
      const L = keys.ArrowLeft || B.L, R = keys.ArrowRight || B.R, U = keys.ArrowUp || B.U, F = keys[' '] || B.F;
      if (lives > 0) { if (L) ship.a -= 4 * dt; if (R) ship.a += 4 * dt; if (U) { ship.vx += Math.cos(ship.a) * 260 * dt; ship.vy += Math.sin(ship.a) * 260 * dt; }
        ship.vx *= Math.pow(.6, dt); ship.vy *= Math.pow(.6, dt); ship.x = (ship.x + ship.vx * dt + W) % W; ship.y = (ship.y + ship.vy * dt + H) % H; ship.inv = Math.max(0, ship.inv - dt);
        cd -= dt; if (F && cd <= 0) { cd = .22; shots.push({ x: ship.x + Math.cos(ship.a) * 16, y: ship.y + Math.sin(ship.a) * 16, vx: Math.cos(ship.a) * 480 + ship.vx, vy: Math.sin(ship.a) * 480 + ship.vy, t: 1.1 }); A.snd('tick'); } }
      shots.forEach(s => { s.x = (s.x + s.vx * dt + W) % W; s.y = (s.y + s.vy * dt + H) % H; s.t -= dt; }); shots = shots.filter(s => s.t > 0);
      rocks.forEach(r => { r.x = (r.x + r.vx * dt + W) % W; r.y = (r.y + r.vy * dt + H) % H; r.a += r.rot * dt; });
      const born = [];
      rocks = rocks.filter(r => { const s = shots.find(s => Math.hypot(s.x - r.x, s.y - r.y) < r.r); if (!s) return true; s.t = 0; A.add(r.r > 40 ? 50 : r.r > 20 ? 100 : 150); A.snd('near'); boom(r.x, r.y, '#c8c8ff'); if (r.r > 15) { born.push(rock(r.x, r.y, r.r / 2), rock(r.x, r.y, r.r / 2)); } return false; });
      rocks.push(...born);
      if (lives > 0 && !ship.inv && rocks.some(r => Math.hypot(r.x - ship.x, r.y - ship.y) < r.r * .85 + 10)) { lives--; boom(ship.x, ship.y, '#ff6f91'); A.snd('miss'); A.vib(80); Object.assign(ship, { x: W / 2, y: H / 2, vx: 0, vy: 0, inv: 2.5 }); if (!lives) A.later(A.end, 1200); }
      if (!rocks.length && lives > 0) { A.add(300); newWave(); ship.inv = 1.5; }
      parts.forEach(p => { p.x += p.vx * dt; p.y += p.vy * dt; p.t -= dt; }); parts = parts.filter(p => p.t > 0);
      cx.fillStyle = '#05051a'; cx.fillRect(0, 0, W, H); stars.forEach(([x, y, b]) => { cx.fillStyle = `rgba(255,255,255,${.2 + b * .6})`; cx.fillRect(x, y, 1.5, 1.5); });
      cx.strokeStyle = '#c8c8ff'; cx.lineWidth = 2; rocks.forEach(r => { cx.beginPath(); r.sh.forEach((k, i) => { const a = r.a + i / r.sh.length * Math.PI * 2, x = r.x + Math.cos(a) * r.r * k, y = r.y + Math.sin(a) * r.r * k; i ? cx.lineTo(x, y) : cx.moveTo(x, y); }); cx.closePath(); cx.stroke(); });
      cx.fillStyle = '#ffd24a'; shots.forEach(s => { cx.beginPath(); cx.arc(s.x, s.y, 2.5, 0, 7); cx.fill(); });
      parts.forEach(p => { cx.fillStyle = p.c; cx.globalAlpha = p.t / .7; cx.fillRect(p.x, p.y, 3, 3); }); cx.globalAlpha = 1;
      if (lives > 0 && (!ship.inv || Math.floor(ship.inv * 8) % 2)) { cx.save(); cx.translate(ship.x, ship.y); cx.rotate(ship.a); cx.strokeStyle = '#7fd8ff'; cx.lineWidth = 2.5; cx.beginPath(); cx.moveTo(16, 0); cx.lineTo(-11, -10); cx.lineTo(-6, 0); cx.lineTo(-11, 10); cx.closePath(); cx.stroke(); if (U) { cx.strokeStyle = '#ff9a3c'; cx.beginPath(); cx.moveTo(-8, -4); cx.lineTo(-18 - Math.random() * 6, 0); cx.lineTo(-8, 4); cx.stroke(); } cx.restore(); }
      for (let i = 0; i < lives; i++) { cx.save(); cx.translate(20 + i * 22, 22); cx.rotate(-Math.PI / 2); cx.strokeStyle = '#7fd8ff'; cx.beginPath(); cx.moveTo(9, 0); cx.lineTo(-6, -6); cx.lineTo(-6, 6); cx.closePath(); cx.stroke(); cx.restore(); }
      txt(cx, 'Волна ' + wave, W - 60, 22, 15, '#ffffff99', 'center', 600);
    });
  } });

/* 3. Сборщик байтов — 25 */
def({ id: 'bytes', lvl: 25, n: 'Сборщик байтов', g: 'chip', col: '#ffb020', good: 3000,
  d: 'Собери все байты в лабиринте памяти, пока тебя не поймали вирусы. Каждый лабиринт сложнее.',
  ctl: 'Стрелки или WASD, на телефоне — свайпы или кнопки.',
  run(A) {
    const N = 13, C = 36, W = N * C, H = N * C + 30, { cx, cv } = A.canvas(W, H);
    let maze, dots, me, bugs, dir = null, want = null, lvl = 0, lives = 3, inv = 0, mt = 0;
    const gen = () => { const wall = [...Array(N)].map(() => [...Array(N)].map(() => ({ n: 1, e: 1, s: 1, w: 1, v: 0 }))); const st = [[0, 0]]; wall[0][0].v = 1;
      while (st.length) { const [x, y] = st[st.length - 1], nb = [[0, -1, 'n', 's'], [1, 0, 'e', 'w'], [0, 1, 's', 'n'], [-1, 0, 'w', 'e']].filter(([dx, dy]) => wall[y + dy] && wall[y + dy][x + dx] && !wall[y + dy][x + dx].v);
        if (!nb.length) { st.pop(); continue; } const [dx, dy, a, b] = SG.pick(nb); wall[y][x][a] = 0; wall[y + dy][x + dx][b] = 0; wall[y + dy][x + dx].v = 1; st.push([x + dx, y + dy]); }
      for (let i = 0; i < N * 2; i++) { const x = SG.randi(1, N - 2), y = SG.randi(1, N - 2), d = SG.pick([['e', 1, 0, 'w'], ['s', 0, 1, 'n']]); wall[y][x][d[0]] = 0; wall[y + d[2]][x + d[1]][d[3]] = 0; }
      return wall; };
    const start = () => { lvl++; maze = gen(); dots = new Set(); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) dots.add(y * N + x); me = { x: 0, y: 0, px: 0, py: 0 }; dots.delete(0);
      bugs = [...Array(Math.min(4, 1 + lvl))].map((_, i) => ({ x: N - 1 - i % 2, y: N - 1 - (i >> 1), px: N - 1, py: N - 1, t: 0 })); dir = want = null; inv = 1.5; };
    start();
    const can = (x, y, d) => { const c = maze[y][x]; return d === 'U' ? !c.n : d === 'D' ? !c.s : d === 'L' ? !c.w : !c.e; };
    const D = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };
    A.key(k => { const m = { ArrowUp: 'U', w: 'U', ArrowDown: 'D', s: 'D', ArrowLeft: 'L', a: 'L', ArrowRight: 'R', d: 'R' }[k]; if (m) { want = m; return true; } });
    const B = A.buttons([{ k: 'L', t: '◀', down: () => want = 'L' }, { k: 'U', t: '▲', down: () => want = 'U' }, { k: 'D', t: '▼', down: () => want = 'D' }, { k: 'R', t: '▶', down: () => want = 'R' }]);
    let sx = 0, sy = 0; A.on(cv, 'pointerdown', e => { sx = e.clientX; sy = e.clientY; }); A.on(cv, 'pointerup', e => { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) > 20) want = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'R' : 'L') : (dy > 0 ? 'D' : 'U'); });
    const bfs = (fx, fy, tx, ty) => { const prev = new Map(), q = [[fx, fy]]; prev.set(fy * N + fx, null); while (q.length) { const [x, y] = q.shift(); if (x === tx && y === ty) break; for (const d of 'UDLR') { if (!can(x, y, d)) continue; const nx = x + D[d][0], ny = y + D[d][1], k = ny * N + nx; if (!prev.has(k)) { prev.set(k, [x, y, d]); q.push([nx, ny]); } } }
      let k = ty * N + tx, step = null; while (prev.get(k)) { const [x, y, d] = prev.get(k); step = d; k = y * N + x; if (x === fx && y === fy) break; } return step; };
    A.loop(dt => {
      mt += dt; inv = Math.max(0, inv - dt);
      if (lives > 0 && mt > .14) { mt = 0; if (want && can(me.x, me.y, want)) dir = want; if (dir && can(me.x, me.y, dir)) { me.x += D[dir][0]; me.y += D[dir][1]; const k = me.y * N + me.x; if (dots.has(k)) { dots.delete(k); A.add(10); if (dots.size % 5 === 0) A.snd('tick'); } }
        if (!dots.size) { A.add(500 + lvl * 100); A.snd('jack'); start(); } }
      bugs.forEach((b, i) => { b.t += dt; if (b.t > .3 - Math.min(.12, lvl * .02)) { b.t = 0; const d = Math.random() < .75 - i * .1 ? bfs(b.x, b.y, me.x, me.y) : SG.pick([...'UDLR'].filter(d => can(b.x, b.y, d))); if (d) { b.x += D[d][0]; b.y += D[d][1]; } } });
      if (lives > 0 && !inv && bugs.some(b => b.x === me.x && b.y === me.y)) { lives--; A.snd('miss'); A.vib(80); inv = 2; me.x = me.y = 0; dir = want = null; if (!lives) A.later(A.end, 900); }
      me.px += (me.x - me.px) * Math.min(1, dt * 18); me.py += (me.y - me.py) * Math.min(1, dt * 18); bugs.forEach(b => { b.px += (b.x - b.px) * Math.min(1, dt * 14); b.py += (b.y - b.py) * Math.min(1, dt * 14); });
      cx.fillStyle = '#0b0a14'; cx.fillRect(0, 0, W, H); cx.strokeStyle = '#ffb020'; cx.lineWidth = 3; cx.lineCap = 'round'; cx.beginPath();
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const c = maze[y][x], X = x * C, Y = y * C + 30; if (c.n) { cx.moveTo(X, Y); cx.lineTo(X + C, Y); } if (c.w) { cx.moveTo(X, Y); cx.lineTo(X, Y + C); } if (y === N - 1 && c.s) { cx.moveTo(X, Y + C); cx.lineTo(X + C, Y + C); } if (x === N - 1 && c.e) { cx.moveTo(X + C, Y); cx.lineTo(X + C, Y + C); } }
      cx.stroke(); cx.fillStyle = '#ffe9a8'; dots.forEach(k => { cx.fillRect((k % N) * C + C / 2 - 2, Math.floor(k / N) * C + 30 + C / 2 - 2, 4, 4); });
      if (!inv || Math.floor(inv * 8) % 2) { cx.fillStyle = '#7fffd4'; cx.beginPath(); cx.arc(me.px * C + C / 2, me.py * C + 30 + C / 2, C * .34, 0, 7); cx.fill(); }
      bugs.forEach(b => { const X = b.px * C + C / 2, Y = b.py * C + 30 + C / 2; cx.fillStyle = '#ff4d6d'; cx.beginPath(); cx.arc(X, Y, C * .3, 0, 7); cx.fill(); cx.strokeStyle = '#ff4d6d'; cx.lineWidth = 2; for (let i = -1; i <= 1; i++) { cx.beginPath(); cx.moveTo(X - 13, Y + i * 6); cx.lineTo(X + 13, Y - i * 6); cx.stroke(); } });
      txt(cx, `Лабиринт ${lvl} · жизни ${'●'.repeat(lives)} · осталось ${dots.size}`, W / 2, 15, 14, '#ffb020', 'center', 600);
    });
  } });

/* 4. Поймай баг — 35 */
def({ id: 'bugs', lvl: 35, n: 'Поймай баг', g: 'target', col: '#e51400', good: 2400,
  d: 'Баги вылезают из окон — лови их за 40 секунд. Не задень важные файлы!',
  ctl: 'Клик или касание по багу. Клавиши 1–9 — окна как на цифровой клавиатуре.',
  run(A) {
    const W = 420, H = 480, { cx, cv } = A.canvas(W, H); let T = 40, holes = [...Array(9)].map(() => ({ k: null, t: 0, hit: 0 })), spawn = 0, combo = 0, pops = [];
    const cell = i => ({ x: 20 + (i % 3) * 130, y: 70 + Math.floor(i / 3) * 135, w: 120, h: 120 });
    const whack = i => { const h = holes[i]; if (!h.k || h.hit) return; h.hit = 1; const c = cell(i);
      if (h.k === 'bug') { combo++; const v = 50 + Math.min(combo, 10) * 10; A.add(v); A.snd('perfect'); pops.push({ x: c.x + 60, y: c.y + 40, s: '+' + v, t: 1 }); }
      else { combo = 0; A.add(-100); A.score(Math.max(0, A.value)); A.snd('err'); A.vib(60); pops.push({ x: c.x + 60, y: c.y + 40, s: '−100', t: 1, bad: 1 }); } h.t = Math.min(h.t, .25); };
    A.on(cv, 'pointerdown', e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H; holes.forEach((h, i) => { const c = cell(i); if (x > c.x && x < c.x + c.w && y > c.y && y < c.y + c.h) whack(i); }); });
    A.key(k => { const m = { 7: 0, 8: 1, 9: 2, 4: 3, 5: 4, 6: 5, 1: 6, 2: 7, 3: 8 }[k]; if (m != null) { whack(m); return true; } });
    A.loop(dt => {
      T -= dt; if (T <= 0) { T = 0; A.end(); return; }
      spawn -= dt; if (spawn <= 0) { spawn = Math.max(.32, .85 - (40 - T) * .012); const free = holes.map((h, i) => i).filter(i => !holes[i].k); if (free.length) { const h = holes[SG.pick(free)]; h.k = Math.random() < .78 ? 'bug' : 'file'; h.t = Math.max(.55, 1.3 - (40 - T) * .015); h.hit = 0; } }
      holes.forEach(h => { if (h.k) { h.t -= dt; if (h.t <= 0) { if (h.k === 'bug' && !h.hit) combo = 0; h.k = null; } } });
      cx.fillStyle = '#1a1020'; cx.fillRect(0, 0, W, H); txt(cx, `⏱ ${Math.ceil(T)}`, 20, 32, 22, '#fff', 'left'); txt(cx, combo > 1 ? `комбо ×${combo}` : '', W - 20, 32, 18, '#ffd24a', 'right');
      holes.forEach((h, i) => { const c = cell(i); cx.fillStyle = '#e8ecf4'; rr(cx, c.x, c.y, c.w, c.h, 8); cx.fill(); cx.fillStyle = '#3a6ad0'; cx.fillRect(c.x, c.y + 0, c.w, 20); cx.fillStyle = '#d0d6e2'; cx.fillRect(c.x + 8, c.y + 28, c.w - 16, c.h - 36);
        if (h.k) { const k = Math.min(1, (h.t) * 6), cxp = c.x + 60, cyp = c.y + 74;
          if (h.k === 'bug') { cx.fillStyle = h.hit ? '#888' : '#2a8a2a'; cx.beginPath(); cx.ellipse(cxp, cyp, 22 * k, 28 * k, 0, 0, 7); cx.fill(); cx.strokeStyle = cx.fillStyle; cx.lineWidth = 3; for (let j = -1; j <= 1; j++) { cx.beginPath(); cx.moveTo(cxp - 20 * k, cyp + j * 12); cx.lineTo(cxp - 34 * k, cyp + j * 16); cx.moveTo(cxp + 20 * k, cyp + j * 12); cx.lineTo(cxp + 34 * k, cyp + j * 16); cx.stroke(); } cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(cxp - 7, cyp - 14, 4 * k, 0, 7); cx.arc(cxp + 7, cyp - 14, 4 * k, 0, 7); cx.fill(); }
          else { cx.fillStyle = h.hit ? '#888' : '#ffd24a'; rr(cx, cxp - 22 * k, cyp - 28 * k, 44 * k, 56 * k, 4); cx.fill(); txt(cx, 'ВАЖНО', cxp, cyp, 10 * k, '#5a3a00', 'center', 800); } } });
      pops.forEach(p => { p.t -= dt; p.y -= 40 * dt; cx.globalAlpha = Math.max(0, p.t); txt(cx, p.s, p.x, p.y, 22, p.bad ? '#ff4d6d' : '#2ed069'); }); cx.globalAlpha = 1; pops = pops.filter(p => p.t > 0);
    });
  } });

/* 5. Офлайн-забег — 45 */
def({ id: 'runner', lvl: 45, n: 'Офлайн-забег', g: 'floppy', col: '#647687', good: 4000,
  d: 'Интернета нет — беги! Дискета перепрыгивает через ошибки и провода. Можно прыгнуть дважды.',
  ctl: 'Пробел, ↑, клик или касание — прыжок (в воздухе — второй прыжок).',
  run(A) {
    const W = 640, H = 300, { cx, cv } = A.canvas(W, H), GY = 240;
    let y = GY, vy = 0, jumps = 0, sp = 300, obs = [], spawn = 1, dist = 0, alive = true, clouds = [...Array(5)].map(() => [Math.random() * W, 30 + Math.random() * 80]);
    const jump = () => { if (!alive) return; if (jumps < 2) { vy = jumps ? -480 : -560; jumps++; A.snd('tick'); } };
    A.on(cv, 'pointerdown', jump); A.key(k => { if (k === ' ' || k === 'ArrowUp') { jump(); return true; } });
    A.loop(dt => {
      if (alive) { sp += dt * 9; dist += sp * dt; A.score(dist / 10); vy += 1700 * dt; y = Math.min(GY, y + vy * dt); if (y >= GY) { jumps = 0; vy = 0; }
        spawn -= dt; if (spawn <= 0) { spawn = SG.rand(.8, 1.6) * Math.max(.55, 300 / sp); const t = SG.pick(['err', 'cable', 'tall', 'bird']); obs.push({ x: W + 20, t, w: t === 'tall' ? 22 : t === 'cable' ? 44 : 28, h: t === 'tall' ? 56 : t === 'cable' ? 18 : 30, y: t === 'bird' ? GY - 78 : GY }); }
        obs.forEach(o => o.x -= sp * dt); obs = obs.filter(o => o.x > -60);
        if (obs.some(o => 40 < o.x + o.w - 4 && 40 + 26 > o.x + 4 && y > o.y - o.h + 4 && y - 30 < o.y - 2)) { alive = false; A.snd('miss'); A.vib(80); A.later(A.end, 900); } }
      cx.fillStyle = '#f2f4f8'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#d6dbe6'; clouds.forEach(c => { c[0] -= sp * .15 * dt; if (c[0] < -60) c[0] = W + 40; cx.beginPath(); cx.ellipse(c[0], c[1], 34, 12, 0, 0, 7); cx.fill(); });
      cx.fillStyle = '#5a6070'; cx.fillRect(0, GY + 1, W, 2); for (let x = -(dist % 40); x < W; x += 40) cx.fillRect(x, GY + 10, 14, 2);
      obs.forEach(o => { if (o.t === 'err') { cx.fillStyle = '#e51400'; rr(cx, o.x, o.y - o.h, o.w, o.h, 4); cx.fill(); txt(cx, '!', o.x + o.w / 2, o.y - o.h / 2, 20, '#fff', 'center', 900); }
        else if (o.t === 'cable') { cx.strokeStyle = '#333'; cx.lineWidth = 5; cx.beginPath(); cx.moveTo(o.x, o.y - 4); cx.bezierCurveTo(o.x + 15, o.y - 22, o.x + 30, o.y + 8, o.x + o.w, o.y - 10); cx.stroke(); }
        else if (o.t === 'tall') { cx.fillStyle = '#3a3a4a'; rr(cx, o.x, o.y - o.h, o.w, o.h, 3); cx.fill(); cx.fillStyle = '#2ed069'; cx.fillRect(o.x + 5, o.y - o.h + 8, 4, 4); }
        else { cx.fillStyle = '#5a5aaa'; cx.beginPath(); cx.moveTo(o.x, o.y - 15); cx.lineTo(o.x + 14, o.y - 30 + (Math.sin(dist / 20) * 8)); cx.lineTo(o.x + 28, o.y - 15); cx.lineTo(o.x + 14, o.y - 8); cx.fill(); } });
      cx.fillStyle = alive ? '#2a5ad0' : '#888'; rr(cx, 40, y - 30, 26, 30, 3); cx.fill(); cx.fillStyle = '#c8d4ea'; cx.fillRect(46, y - 30, 14, 9); cx.fillStyle = '#fff'; cx.fillRect(45, y - 15, 16, 12);
      txt(cx, Math.floor(dist / 10) + ' м', W - 16, 22, 16, '#5a6070', 'right', 700);
    });
  } });

/* 6. Посадка модуля — 55 */
def({ id: 'lander', lvl: 55, n: 'Посадка модуля', g: 'plane', col: '#2d6a4f', good: 3000,
  d: 'Посади модуль на площадку мягко и ровно. Топливо ограничено. Три попытки.',
  ctl: '↑ — тяга, ← → — боковые двигатели. На телефоне — кнопки.',
  run(A) {
    const W = 600, H = 460, { cx } = A.canvas(W, H); let tries = 3, m, ground, pad, keys = {}, msg = '', msgT = 0, round = 0;
    const reset = () => { round++; m = { x: SG.rand(80, W - 80), y: 40, vx: SG.rand(-30, 30), vy: 0, fuel: 100, done: 0 }; ground = []; const px = SG.randi(2, 8);
      for (let i = 0; i <= 12; i++) ground.push(H - 40 - Math.random() * (90 + round * 10)); ground[px + 1] = ground[px]; pad = { i: px, x: px * W / 12, w: W / 12, y: ground[px] }; };
    reset();
    A.key(k => { if (['ArrowUp', 'ArrowLeft', 'ArrowRight', ' '].includes(k)) { keys[k === ' ' ? 'ArrowUp' : k] = 1; return true; } }); A.on(document, 'keyup', e => { keys[e.key === ' ' ? 'ArrowUp' : e.key] = 0; });
    const B = A.buttons([{ k: 'L', t: '◀' }, { k: 'U', t: '▲' }, { k: 'R', t: '▶' }]);
    const gy = x => { const i = Math.max(0, Math.min(11, Math.floor(x / (W / 12)))), t = x / (W / 12) - i; return ground[i] + (ground[i + 1] - ground[i]) * t; };
    A.loop(dt => {
      const U = keys.ArrowUp || B.U, L = keys.ArrowLeft || B.L, R = keys.ArrowRight || B.R;
      if (!m.done) { m.vy += 60 * dt; if (m.fuel > 0) { if (U) { m.vy -= 140 * dt; m.fuel -= 14 * dt; } if (L) { m.vx -= 60 * dt; m.fuel -= 5 * dt; } if (R) { m.vx += 60 * dt; m.fuel -= 5 * dt; } } m.fuel = Math.max(0, m.fuel); m.x += m.vx * dt; m.y += m.vy * dt;
        if (m.x < 10 || m.x > W - 10) m.vx *= -.5, m.x = Math.max(10, Math.min(W - 10, m.x));
        if (m.y + 14 >= gy(m.x)) { m.done = 1; const onPad = m.x > pad.x + 6 && m.x < pad.x + pad.w - 6, soft = m.vy < 45 && Math.abs(m.vx) < 25;
          if (onPad && soft) { const s = 500 + Math.round(m.fuel * 5); A.add(s); A.snd('jack'); msg = `Посадка! +${s}`; } else { tries--; A.snd('miss'); A.vib(80); msg = onPad ? 'Слишком жёстко!' : 'Мимо площадки'; }
          msgT = 1.6; A.later(() => { if (tries <= 0) A.end(); else reset(); }, 1600); } }
      msgT -= dt;
      cx.fillStyle = '#04060c'; cx.fillRect(0, 0, W, H); for (let i = 0; i < 40; i++) { cx.fillStyle = '#ffffff40'; cx.fillRect((i * 97) % W, (i * 53) % 260, 1.5, 1.5); }
      cx.fillStyle = '#3a3f4f'; cx.beginPath(); cx.moveTo(0, H); ground.forEach((g, i) => cx.lineTo(i * W / 12, g)); cx.lineTo(W, H); cx.fill();
      cx.fillStyle = '#2ed069'; cx.fillRect(pad.x, pad.y - 3, pad.w, 5);
      cx.save(); cx.translate(m.x, m.y); cx.fillStyle = '#d0d6e2'; rr(cx, -12, -14, 24, 20, 5); cx.fill(); cx.fillStyle = '#1ba1e2'; cx.beginPath(); cx.arc(0, -6, 5, 0, 7); cx.fill(); cx.strokeStyle = '#d0d6e2'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(-10, 6); cx.lineTo(-15, 14); cx.moveTo(10, 6); cx.lineTo(15, 14); cx.stroke();
      if (!m.done && m.fuel > 0 && U) { cx.fillStyle = '#ff9a3c'; cx.beginPath(); cx.moveTo(-5, 7); cx.lineTo(0, 16 + Math.random() * 10); cx.lineTo(5, 7); cx.fill(); } cx.restore();
      txt(cx, `Топливо ${Math.round(m.fuel)}%`, 14, 18, 14, m.fuel < 20 ? '#ff6b5a' : '#fff', 'left', 600); txt(cx, `Скорость ↓${Math.round(m.vy)} →${Math.round(m.vx)}`, 14, 38, 13, m.vy < 45 ? '#2ed069' : '#ffd24a', 'left', 600); txt(cx, `Попытки: ${tries}`, W - 14, 18, 14, '#fff', 'right', 600);
      if (msgT > 0) txt(cx, msg, W / 2, H / 2 - 40, 28, '#fff', 'center', 800);
    });
  } });

/* 7. Удали спам — 65 */
def({ id: 'spam', lvl: 65, n: 'Удали спам', g: 'mail', col: '#d80073', good: 3000,
  d: 'Письма вылетают снизу. Рассекай спам взмахом — важные письма не трогай. Три жизни.',
  ctl: 'Веди мышью с зажатой кнопкой или пальцем по письмам.',
  run(A) {
    const W = 480, H = 600, { cx, cv } = A.canvas(W, H); let items = [], trail = [], down = false, lives = 3, spawn = .6, t = 0, bits = [];
    const SUB = ['ВЫ ВЫИГРАЛИ!!!', 'Дешёвые кейсы', 'Ваш ПК заражён', 'Принц ждёт ответа', '100% бесплатно', 'Срочно! Клик!'], OK = ['Счёт за свет', 'Мама', 'Отчёт', 'Сборка готова'];
    const pos = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H }; };
    A.on(cv, 'pointerdown', e => { down = true; trail = [pos(e)]; }); A.on(cv, 'pointermove', e => { if (down) { trail.push(pos(e)); if (trail.length > 10) trail.shift(); } }); A.on(window, 'pointerup', () => { down = false; trail = []; });
    A.loop(dt => {
      t += dt; spawn -= dt; if (spawn <= 0 && lives > 0) { spawn = Math.max(.35, .9 - t * .01); const good = Math.random() < .22; items.push({ x: SG.rand(60, W - 60), y: H + 30, vx: SG.rand(-70, 70), vy: -SG.rand(560, 700), good, s: good ? SG.pick(OK) : SG.pick(SUB), cut: 0, a: 0 }); }
      items.forEach(o => { o.vy += 640 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.a += dt * (o.vx > 0 ? 1 : -1);
        if (!o.cut && down && trail.length > 1) { const p = trail[trail.length - 1], q = trail[trail.length - 2]; if (Math.hypot(p.x - q.x, p.y - q.y) > 4 && Math.hypot(p.x - o.x, p.y - o.y) < 40) { o.cut = 1;
          if (o.good) { lives--; A.snd('err'); A.vib(80); if (!lives) A.later(A.end, 800); } else { A.add(50); A.snd('near'); for (let i = 0; i < 10; i++) bits.push({ x: o.x, y: o.y, vx: SG.rand(-200, 200), vy: SG.rand(-200, 50), t: .6 }); } } } });
      items = items.filter(o => { if (o.y > H + 60 && o.vy > 0) { if (!o.good && !o.cut && lives > 0) { lives--; A.snd('miss'); if (!lives) A.later(A.end, 800); } return false; } return !o.cut || o.good; });
      bits.forEach(b => { b.vy += 500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.t -= dt; }); bits = bits.filter(b => b.t > 0);
      cx.fillStyle = '#1a0a14'; cx.fillRect(0, 0, W, H);
      items.forEach(o => { cx.save(); cx.translate(o.x, o.y); cx.rotate(o.a * .3); cx.fillStyle = o.good ? '#e8f4ff' : '#fff0f4'; rr(cx, -46, -28, 92, 56, 6); cx.fill(); cx.strokeStyle = o.good ? '#1ba1e2' : '#d80073'; cx.lineWidth = 2; cx.beginPath(); cx.moveTo(-46, -26); cx.lineTo(0, 4); cx.lineTo(46, -26); cx.stroke();
        txt(cx, o.s, 0, 16, 10, o.good ? '#0a4a7a' : '#a0004a', 'center', 800); if (o.good) txt(cx, '★', 36, -16, 12, '#ffb020'); cx.restore(); });
      bits.forEach(b => { cx.fillStyle = '#ff6f91'; cx.globalAlpha = b.t / .6; cx.fillRect(b.x, b.y, 4, 4); }); cx.globalAlpha = 1;
      if (trail.length > 1) { cx.strokeStyle = '#fff'; cx.lineWidth = 4; cx.lineCap = 'round'; cx.beginPath(); trail.forEach((p, i) => i ? cx.lineTo(p.x, p.y) : cx.moveTo(p.x, p.y)); cx.stroke(); }
      txt(cx, '♥'.repeat(lives), 16, 22, 20, '#ff6f91', 'left');
    });
  } });

/* 8. Пятнашки — 75 */
def({ id: 'fifteen', lvl: 75, n: 'Пятнашки', g: 'layers', col: '#825a2c', good: 3000,
  d: 'Собери плитки по порядку от 1 до 15. Чем меньше ходов и времени — тем выше счёт.',
  ctl: 'Клик по плитке рядом с пустой клеткой или стрелки.',
  run(A) {
    const S = 4, C = 100, W = S * C, H = S * C + 40, { cx, cv } = A.canvas(W, H); let b = [...Array(16)].map((_, i) => (i + 1) % 16), moves = 0, t = 0, done = false, anim = {};
    const idx = v => b.indexOf(v), mv = i => { const e = idx(0), ex = e % S, ey = e / S | 0, x = i % S, y = i / S | 0; if (Math.abs(ex - x) + Math.abs(ey - y) !== 1) return false; anim[b[i]] = { fx: x, fy: y, t: 0 }; b[e] = b[i]; b[i] = 0; return true; };
    for (let k = 0; k < 220; k++) { const e = idx(0), nb = [e - 1, e + 1, e - S, e + S].filter(n => n >= 0 && n < 16 && (Math.abs((n % S) - (e % S)) + Math.abs((n / S | 0) - (e / S | 0)) === 1)); mv(SG.pick(nb)); } anim = {};
    const tryMove = i => { if (done) return; if (mv(i)) { moves++; A.snd('tick'); A.score(Math.max(0, 3000 - moves * 8 - t * 4)); if (b.every((v, k) => v === (k + 1) % 16)) { done = true; A.score(Math.max(300, 3000 - moves * 8 - t * 4)); A.snd('jack'); A.later(A.end, 1200); } } };
    A.on(cv, 'pointerdown', e => { const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H - 40; if (y < 0) return; tryMove((y / C | 0) * S + (x / C | 0)); });
    A.key(k => { const e = idx(0), m = { ArrowLeft: e + 1, ArrowRight: e - 1, ArrowUp: e + S, ArrowDown: e - S }[k]; if (m != null) { if (m >= 0 && m < 16 && ((k === 'ArrowLeft' || k === 'ArrowRight') ? (m / S | 0) === (e / S | 0) : true)) tryMove(m); return true; } });
    A.score(3000);
    A.loop(dt => {
      if (!done) { t += dt; A.score(Math.max(0, 3000 - moves * 8 - t * 4)); }
      cx.fillStyle = '#2a1c10'; cx.fillRect(0, 0, W, H); txt(cx, `Ходов: ${moves} · ${Math.floor(t)} с`, W / 2, 20, 16, '#ffd9a8', 'center', 600);
      b.forEach((v, i) => { if (!v) return; let x = i % S, y = i / S | 0; const a = anim[v]; if (a) { a.t = Math.min(1, a.t + dt * 9); x = a.fx + (x - a.fx) * a.t; y = a.fy + (y - a.fy) * a.t; if (a.t >= 1) delete anim[v]; }
        const ok = v === i + 1, g = cx.createLinearGradient(0, y * C + 40, 0, y * C + 40 + C); g.addColorStop(0, ok ? '#ffb85c' : '#d8a060'); g.addColorStop(1, ok ? '#c87a20' : '#9a6a30'); cx.fillStyle = g; rr(cx, x * C + 4, y * C + 44, C - 8, C - 8, 10); cx.fill();
        txt(cx, v, x * C + C / 2, y * C + 40 + C / 2, 38, '#3a2008', 'center', 800); });
    });
  } });

/* 9. Скоростная печать — 85 */
def({ id: 'typing', lvl: 85, n: 'Скоростная печать', g: 'keyboard', col: '#1e6fd9', good: 3500,
  d: 'Команды падают сверху — набирай их, пока не долетели до низа. Три жизни.',
  ctl: 'Печатай с клавиатуры. На телефоне — поле ввода внизу.',
  run(A) {
    const W = 560, H = 460, { cx } = A.canvas(W, H);
    const WORDS = ['ls', 'cd', 'sudo', 'git', 'ping', 'exit', 'help', 'kernel', 'boot', 'shell', 'dir', 'cls', 'echo', 'mount', 'grep', 'chmod', 'reboot', 'format', 'driver', 'update', 'install', 'system', 'pixel', 'sector', 'cursor', 'window', 'linux', 'android', 'desktop', 'monitor', 'ядро', 'файл', 'диск', 'окно', 'пуск', 'сеть', 'папка', 'драйвер', 'загрузка', 'система', 'терминал'];
    let words = [], typed = '', lives = 3, spawn = 0, t = 0, pops = [];
    A.pad.innerHTML = '<input class="arc-type" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="набирай здесь…">'; A.pad.classList.add('on'); const inp = A.pad.querySelector('input'); setTimeout(() => inp.focus(), 100);
    const check = () => { const w = words.find(w => w.s === typed.trim().toLowerCase()); if (w) { words = words.filter(x => x !== w); A.add(w.s.length * 15); A.snd('coin'); pops.push({ x: w.x, y: w.y, s: '+' + w.s.length * 15, t: .8 }); typed = ''; inp.value = ''; } };
    A.on(inp, 'input', () => { typed = inp.value.toLowerCase(); check(); });
    A.on(inp, 'keydown', e => { if (e.key === 'Enter') { typed = ''; inp.value = ''; } e.stopPropagation(); });
    A.loop(dt => {
      t += dt; spawn -= dt; if (spawn <= 0 && lives > 0) { spawn = Math.max(.9, 2.2 - t * .02); const s = SG.pick(WORDS); words.push({ s, x: SG.rand(50, W - 110), y: -10, v: 32 + t * .9 + Math.random() * 14 }); }
      words.forEach(w => w.y += w.v * dt); words = words.filter(w => { if (w.y > H - 20) { lives--; A.snd('miss'); A.vib(50); if (lives <= 0) A.later(A.end, 600); return false; } return true; });
      cx.fillStyle = '#060a14'; cx.fillRect(0, 0, W, H); cx.fillStyle = '#ff4d6d22'; cx.fillRect(0, H - 22, W, 22);
      words.forEach(w => { const pre = typed && w.s.startsWith(typed) ? typed : ''; cx.font = '700 20px Consolas, monospace'; cx.textAlign = 'left'; cx.textBaseline = 'middle'; cx.fillStyle = '#2ed069'; cx.fillText(pre, w.x, w.y); cx.fillStyle = '#c8e8ff'; cx.fillText(w.s.slice(pre.length), w.x + cx.measureText(pre).width, w.y); });
      pops.forEach(p => { p.t -= dt; p.y -= 30 * dt; cx.globalAlpha = Math.max(0, p.t); txt(cx, p.s, p.x, p.y, 16, '#ffd24a', 'left'); }); cx.globalAlpha = 1; pops = pops.filter(p => p.t > 0);
      txt(cx, '♥'.repeat(Math.max(0, lives)), 14, 18, 18, '#ff4d6d', 'left'); txt(cx, '> ' + typed + (Math.floor(t * 2) % 2 ? '_' : ''), W - 14, 18, 16, '#2ed069', 'right', 700);
    });
  } });

/* 10. Кабели — 95 */
def({ id: 'pipes', lvl: 95, n: 'Кабели', g: 'wifi', col: '#5c2d91', good: 4000,
  d: 'Поверни куски кабеля так, чтобы ток от сервера дошёл до каждого компьютера. 2 минуты на всё.',
  ctl: 'Клик или касание по клетке — повернуть.',
  run(A) {
    let N = 5, C, W = 480, H = 520, grid, src, T = 120, solved = 0, flash = 0; const { cx, cv } = A.canvas(W, H);
    const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    const gen = () => { C = Math.floor(W / N); grid = [...Array(N * N)].map(() => ({ m: 0, r: 0 })); src = Math.floor(N / 2) * N + Math.floor(N / 2); const seen = new Set([src]), st = [src];
      while (st.length) { const c = st[st.length - 1], x = c % N, y = c / N | 0, nb = [0, 1, 2, 3].filter(d => { const nx = x + DIR[d][0], ny = y + DIR[d][1]; return nx >= 0 && ny >= 0 && nx < N && ny < N && !seen.has(ny * N + nx); });
        if (!nb.length || Math.random() < .12 && st.length > 2) { st.pop(); continue; } const d = SG.pick(nb), n = (y + DIR[d][1]) * N + x + DIR[d][0]; grid[c].m |= 1 << d; grid[n].m |= 1 << ((d + 2) % 4); seen.add(n); st.push(n); }
      grid.forEach(g => g.r = SG.randi(0, 3)); };
    const rot = (m, r) => { let o = 0; for (let d = 0; d < 4; d++) if (m & (1 << d)) o |= 1 << ((d + r) % 4); return o; };
    const lit = () => { const on = new Set([src]), q = [src]; while (q.length) { const c = q.shift(), x = c % N, y = c / N | 0, m = rot(grid[c].m, grid[c].r); for (let d = 0; d < 4; d++) { if (!(m & (1 << d))) continue; const nx = x + DIR[d][0], ny = y + DIR[d][1]; if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue; const n = ny * N + nx; if (on.has(n)) continue; if (rot(grid[n].m, grid[n].r) & (1 << ((d + 2) % 4))) { on.add(n); q.push(n); } } } return on; };
    gen();
    A.on(cv, 'pointerdown', e => { if (T <= 0) return; const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H - 40; if (y < 0) return; const i = Math.floor(y / C) * N + Math.floor(x / C); if (grid[i]) { grid[i].r = (grid[i].r + 1) % 4; A.snd('tick');
      if (lit().size === N * N) { solved++; A.add(600 + Math.round(T * 4) + N * 50); A.snd('jack'); flash = 1; N = Math.min(8, N + 1); gen(); } } });
    A.loop(dt => {
      T -= dt; if (T <= 0) { T = 0; A.end(); return; } flash = Math.max(0, flash - dt);
      const on = lit(); cx.fillStyle = '#120a20'; cx.fillRect(0, 0, W, H); txt(cx, `⏱ ${Math.ceil(T)} с · схем: ${solved}`, W / 2, 20, 16, '#c8a8ff', 'center', 600);
      grid.forEach((g, i) => { const x = (i % N) * C, y = Math.floor(i / N) * C + 40, m = rot(g.m, g.r), live = on.has(i), cxp = x + C / 2, cyp = y + C / 2;
        cx.fillStyle = '#1e1430'; rr(cx, x + 2, y + 2, C - 4, C - 4, 6); cx.fill(); cx.strokeStyle = live ? '#7dffaa' : '#5a4a7a'; cx.lineWidth = C * .16; cx.lineCap = 'round';
        if (live) { cx.shadowColor = '#7dffaa'; cx.shadowBlur = 10; } cx.beginPath(); for (let d = 0; d < 4; d++) if (m & (1 << d)) { cx.moveTo(cxp, cyp); cx.lineTo(cxp + DIR[d][0] * C / 2, cyp + DIR[d][1] * C / 2); } cx.stroke(); cx.shadowBlur = 0;
        const deg = [0, 1, 2, 3].filter(d => g.m & (1 << d)).length;
        if (i === src) { cx.fillStyle = '#ffd24a'; rr(cx, cxp - C * .22, cyp - C * .22, C * .44, C * .44, 4); cx.fill(); } else if (deg === 1) { cx.fillStyle = live ? '#7dffaa' : '#8a7aaa'; rr(cx, cxp - C * .18, cyp - C * .14, C * .36, C * .26, 3); cx.fill(); } });
      if (flash) { cx.fillStyle = `rgba(125,255,170,${flash * .3})`; cx.fillRect(0, 0, W, H); }
    });
  } });

G.sort((a, b) => a.lvl - b.lvl);
// тексты под новую аркаду
const ach = SG.ACH && SG.ACH.find(a => a.id === 'arcall'); if (ach) { ach.d = `Открой все ${G.length} игр аркады`; ach.prog = () => [G.filter(g => SG.arcOpen(g)).length, G.length]; }
const pg = SG.ui && SG.ui.PAGES.arcade; if (pg) { const b0 = pg.body; pg.body = p => b0(p).replace('новая открывается каждые 10 уровней', 'новая открывается каждые 5 уровней'); }
})(window.SG);
