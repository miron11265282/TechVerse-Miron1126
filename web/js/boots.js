/* miron1126 TechVerse — загрузочные экраны. У каждого семейства систем своя загрузка
 * «как в жизни»: меню GRUB и текст ядра у Linux, облака у 95-й, световые сферы у «семёрки»,
 * парад расширений у старых Mac, шары у Android, предупреждение загрузчика у кастомных прошивок…
 * Логотипы и надписи — свои (эмблемы игры), без чужих товарных знаков. */
'use strict';
(function (SG) {
const { $, $$, esc } = SG;
const OS = SG.OS;
const TAU = Math.PI * 2;
const W8 = (ses, ms) => OS.wait(ses, ms);
const emb = (ses, cls = '') => `<div class="bemb ${cls}">${SG.emb(ses.it)}</div>`;
const nm = ses => esc(ses.it.name);
const set = (ses, h) => { ses.scr.innerHTML = h; return ses.scr.firstElementChild; };
const fast = () => SG.S.up.ssd;

// холст во весь экран системы + цикл анимации, который сам останавливается при смене экрана
function canvas(ses, root, draw) {
  const c = document.createElement('canvas'); c.className = 'bcv'; root.prepend(c);
  const d = Math.min(2, (window.devicePixelRatio || 1) * Math.max(1, ses.k || 1)), W = ses.W, H = ses.H;
  c.width = Math.round(W * d); c.height = Math.round(H * d); const cx = c.getContext('2d'); cx.scale(d, d);
  const t0 = performance.now(); let last = t0;
  const f = t => { if (OS.cur() !== ses || !c.isConnected) return; const dt = Math.min(.05, (t - last) / 1000); last = t; cx.clearRect(0, 0, W, H); draw(cx, Math.max(0, t - t0) / 1000 * (fast() ? 2.5 : 1), W, H, dt); requestAnimationFrame(f); };
  requestAnimationFrame(f); return c;
}
// изображение эмблемы для холста
const embCache = {};
const embImg = it => { if (embCache[it.id]) return embCache[it.id]; let s = SG.emb(it); if (!/xmlns=/.test(s)) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'); const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); return embCache[it.id] = im; };
const drawEmb = (cx, it, x, y, sz, a = 1) => { const im = embImg(it); if (!im.complete || !im.naturalWidth) return; cx.globalAlpha = a; cx.drawImage(im, x - sz / 2, y - sz / 2, sz, sz); cx.globalAlpha = 1; };
// печать строк текста по одной
async function typeLines(ses, box, lines, ms = 70) { for (const l of lines) { const d = document.createElement('div'); d.innerHTML = l; box.appendChild(d); box.scrollTop = 1e6; await W8(ses, ms); } }
const OK = '[  <span class="ok">OK</span>  ]';
const hashN = (s, n) => SG.hash(String(s)) % n;

/* ====================== Windows ====================== */
const B = {};
B.win3 = async ses => {
  await OS.BOOT.post(ses);
  const box = set(ses, `<div class="tty boot-text b-dos"></div>`);
  await typeLines(ses, box, ['Запуск DOS…', '', 'HIMEM: менеджер расширенной памяти готов.', 'SMARTDRV: кэш диска 2 048 КБ', '', 'C:\\&gt; <span class="tcur2">win</span>'], 160);
  await W8(ses, 400);
  set(ses, `<div class="boot b-w3"><div class="w3box">${emb(ses)}<div><div class="w3n">${nm(ses)}</div><div class="w3s">Графическая среда · версия ${ses.it.year}</div><div class="w3c">© miron1126 TechVerse Labs</div></div></div></div>`);
  await W8(ses, 1700);
};
B.win95 = async ses => {
  const { it } = ses;
  const root = set(ses, `<div class="boot b-w95"><div class="w95t">${emb(ses)}<div><div class="w95n">${nm(ses)}</div><div class="w95s">miron1126 TechVerse</div></div></div><div class="bwbar"></div></div>`);
  const clouds = [...Array(9)].map(() => ({ x: Math.random(), y: Math.random() * .85, s: SG.rand(.9, 1.9), v: SG.rand(.008, .02) }));
  const top = SG.light(it.c1, .2), bot = SG.mix(it.c1, '#6fa8ff', .5);
  canvas(ses, root, (cx, t, W, H) => {
    const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, SG.dark(top, .25)); g.addColorStop(1, bot); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
    clouds.forEach(c => { const x = ((c.x + t * c.v) % 1.3 - .15) * W, y = c.y * H, r = 60 * c.s;
      for (let i = 0; i < 9; i++) { const gx = x + (i - 4) * r * .32, gy = y + Math.sin(i * 1.7) * r * .16 - Math.cos(i / 8 * Math.PI) * 0, rr = r * (.6 + .3 * Math.sin(i * 2.1 + 1)) * (1 - Math.abs(i - 4) * .08); const gr = cx.createRadialGradient(gx, gy - rr * .2, 0, gx, gy, rr); gr.addColorStop(0, 'rgba(255,255,255,.7)'); gr.addColorStop(.55, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = gr; cx.beginPath(); cx.arc(gx, gy, rr, 0, TAU); cx.fill(); } });
  });
  await W8(ses, 2600);
};
B.win2k = async ses => {
  const { it } = ses;
  set(ses, `<div class="boot b-w2k"><div class="w2t"><div class="w2l">${emb(ses)}<div><div class="w2n">${nm(ses)}</div><div class="w2s">Профессиональная платформа · сборка ${2195 + it.year % 100}</div></div></div></div>
    <div class="w2m" style="--c1:${it.c1};--c2:${it.c2}"></div><div class="w2b"><div class="w2tx">Запуск…</div><div class="w2p"><i></i></div><div class="w2f">© miron1126 TechVerse Labs</div></div></div>`);
  const p = $('.w2p i', ses.scr); const t0 = performance.now();
  await new Promise(r => { const f = () => { if (OS.cur() !== ses) return r(); const k = Math.min(1, (performance.now() - t0) / (fast() ? 400 : 2400)); p.style.width = Math.floor(k * 20) * 5 + '%'; k < 1 ? requestAnimationFrame(f) : r(); }; f(); });
  OS.chk(ses); await W8(ses, 200);
};
B.winxp = async ses => {
  set(ses, `<div class="boot b-xp">${emb(ses)}<div class="xpn">${nm(ses)}<sup>®</sup></div><div class="ld-mq"><i></i><i></i><i></i></div><div class="xpc">© miron1126 TechVerse Labs</div><div class="xpm">SG</div></div>`);
  await W8(ses, 2500);
};
B.win7 = async ses => {
  const { it } = ses, vista = it.year < 2009;
  if (vista) { set(ses, `<div class="boot b-vista"><div class="vsbar"><i></i></div><div class="xpc">© miron1126 TechVerse Labs</div></div>`); await W8(ses, 1500); }
  const root = set(ses, `<div class="boot b-w7"><div class="w7t">Запуск системы</div><div class="xpc">© miron1126 TechVerse Labs</div></div>`);
  const cols = [it.c1, it.c2 || '#ffb900', SG.hueShift(it.c1, 120), SG.hueShift(it.c1, 240)];
  const orbs = cols.map((c, i) => ({ c, a: i / 4 * TAU, r: 1 }));
  canvas(ses, root, (cx, t, W, H) => {
    const ox = W / 2, oy = H * .42, k = Math.min(1, t / 1.8), e = 1 - Math.pow(1 - k, 3), R = Math.min(W, H) * .28 * (1 - e) + 4;
    cx.globalCompositeOperation = 'lighter';
    orbs.forEach((o, i) => { const a = o.a + t * (1.8 - e), x = ox + Math.cos(a) * R, y = oy + Math.sin(a) * R * .7;
      for (let j = 0; j < 7; j++) { const tt = t - j * .03, aa = o.a + tt * (1.8 - e), xx = ox + Math.cos(aa) * R, yy = oy + Math.sin(aa) * R * .7, rr = 26 - j * 2.5; const g = cx.createRadialGradient(xx, yy, 0, xx, yy, rr); g.addColorStop(0, SG.rgba(o.c, .5 - j * .06)); g.addColorStop(1, SG.rgba(o.c, 0)); cx.fillStyle = g; cx.beginPath(); cx.arc(xx, yy, rr, 0, TAU); cx.fill(); }
      const g = cx.createRadialGradient(x, y, 0, x, y, 30); g.addColorStop(0, '#fff'); g.addColorStop(.25, SG.rgba(o.c, .9)); g.addColorStop(1, SG.rgba(o.c, 0)); cx.fillStyle = g; cx.beginPath(); cx.arc(x, y, 30, 0, TAU); cx.fill(); });
    cx.globalCompositeOperation = 'source-over';
    if (k > .7) { const a = Math.min(1, (k - .7) / .3 + Math.max(0, t - 1.8)); const gl = cx.createRadialGradient(ox, oy, 0, ox, oy, 110); gl.addColorStop(0, `rgba(255,255,255,${.35 * a})`); gl.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = gl; cx.fillRect(0, 0, W, H); drawEmb(cx, it, ox, oy, 96, a); }
  });
  await W8(ses, 2900);
};
const winRing = (ses, cls, extra = '') => set(ses, `<div class="boot ${cls}"><div class="wtop">${emb(ses)}</div><div class="ld-dots">${'<i></i>'.repeat(5)}</div>${extra}</div>`);
B.win8 = async ses => { winRing(ses, 'b-w8n'); await W8(ses, 2200); };
B.win10 = async ses => { winRing(ses, 'b-w10n', '<div class="w10oem">SG</div>'); await W8(ses, 2300); };
B.win11 = async ses => { set(ses, `<div class="boot b-w11n"><div class="wtop">${emb(ses)}</div><div class="w11sp"><svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="16"/></svg></div></div>`); await W8(ses, 2300); };
B.wp = async ses => {
  set(ses, `<div class="boot b-wp">${emb(ses, 'pulse')}<div class="wprun">${'<i></i>'.repeat(5)}</div></div>`); await W8(ses, 2300);
};
B.wm = async ses => {
  set(ses, `<div class="boot b-wm">${emb(ses, 'sm')}<div class="wmn">${nm(ses)}</div><div class="wmbar"><i></i></div><div class="wmf">Загрузка…</div></div>`); await W8(ses, 2100);
};

/* ====================== Apple-подобные ====================== */
B.mac68k = async ses => {
  const { it } = ses, color = it.year >= 1991;
  set(ses, `<div class="boot b-macold ${color ? 'clr' : ''}">${emb(ses, 'sm')}</div>`); await W8(ses, 900);
  $('.b-macold', ses.scr).insertAdjacentHTML('beforeend', `<div class="mwel"><div>Добро пожаловать в ${nm(ses)}</div><div class="bprog"><b></b></div></div><div class="mext"></div>`);
  if (it.year >= 1988) { const ex = $('.mext', ses.scr), ic = ['monitor', 'vol', 'disk', 'globe', 'clock', 'calc', 'music', 'chip', 'floppy', 'bell', 'keyboard', 'camera'];
    for (let i = 0; i < 9; i++) { ex.insertAdjacentHTML('beforeend', `<span>${SG.ico(ic[(i + SG.hash(it.name)) % ic.length] || 'chip', 22)}</span>`); await W8(ses, 160); } }
  await W8(ses, 600);
};
B.mac = async ses => {
  const { it } = ses;
  if (it.year < 2014) { set(ses, `<div class="boot b-macg">${emb(ses)}<div class="mspin">${'<i></i>'.repeat(12)}</div></div>`); await W8(ses, 2400); return; }
  set(ses, `<div class="boot b-macx ${it.year >= 2020 ? 'dk' : 'dk'}">${emb(ses)}<div class="bprog thin"><b></b></div></div>`); await W8(ses, 2300);
};
B.next = async ses => {
  set(ses, `<div class="boot b-next"><div class="nxw"><div class="nxh">${emb(ses, 'sm')}<b>${nm(ses)}</b></div><div class="nxl"></div><div class="bprog"><b></b></div></div></div>`);
  const l = $('.nxl', ses.scr); for (const s of ['Проверка дисков…', 'Монтирование файловых систем', 'Запуск сетевых служб', 'Запуск оконного сервера', 'Вход в рабочую среду']) { l.textContent = s; await W8(ses, 420); }
};
B.ios = async ses => {
  const { it, sk } = ses;
  if (sk.body === 'wheel' || it.dev === 'pda') { set(ses, `<div class="boot b-ipod">${emb(ses, 'sm')}<div class="ipl">Загрузка…</div></div>`); await W8(ses, 1800); return; }
  set(ses, `<div class="boot b-ios">${emb(ses, 'slow')}${it.year >= 2014 ? '<div class="iosbar"><i></i></div>' : ''}</div>`); await W8(ses, 2400);
};
B.watch = async ses => {
  const { it } = ses, v = /wear/i.test(it.name) ? 'dots' : /tizen/i.test(it.name) ? 'ring' : 'pulse';
  set(ses, `<div class="boot b-watch v-${v}">${emb(ses, v === 'pulse' ? 'pulse' : 'sm')}${v === 'dots' ? '<div class="adots">' + '<i></i>'.repeat(4) + '</div>' : v === 'ring' ? '<div class="ld-ring"></div>' : ''}</div>`);
  await W8(ses, 2000);
};
B.tv = async ses => {
  const { it } = ses;
  const root = set(ses, `<div class="boot b-tv"><div class="tvl">${emb(ses)}<div class="tvn">${nm(ses)}</div></div>${/steam|batocera|libre/i.test(it.name) ? '<div class="ld-ring"></div>' : ''}</div>`);
  canvas(ses, root, (cx, t, W, H) => { const x = (t * .55 % 1.6 - .3) * W; const g = cx.createLinearGradient(x - 200, 0, x + 200, H); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, SG.rgba(it.c1, .28)); g.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = g; cx.fillRect(0, 0, W, H); });
  await W8(ses, 2500);
};
B.xr = async ses => {
  const { it } = ses;
  const root = set(ses, `<div class="boot b-xr"><div class="xrn">${nm(ses)}</div></div>`);
  const P = [...Array(220)].map(() => { const a = Math.random() * TAU, b = Math.acos(SG.rand(-1, 1)); return { a, b, r: SG.rand(1.6, 3.2), c: Math.random() < .5 ? it.c1 : (it.c2 || '#fff') }; });
  canvas(ses, root, (cx, t, W, H) => {
    const k = Math.min(1, t / 2), e = 1 - Math.pow(1 - k, 3), ox = W / 2, oy = H * .45, R = 90;
    P.forEach(p => { const rr = R * (p.r * (1 - e) + e), a = p.a + t * .6, x = Math.sin(p.b) * Math.cos(a), z = Math.sin(p.b) * Math.sin(a), y = Math.cos(p.b), s = 1 / (1.6 - z * .6);
      cx.fillStyle = SG.rgba(p.c, .35 + .6 * s * .6); cx.beginPath(); cx.arc(ox + x * rr * s, oy + y * rr * s * .9, 1.6 * s, 0, TAU); cx.fill(); });
    if (k > .8) drawEmb(cx, it, ox, oy, 70, Math.min(1, (k - .8) * 5 + Math.max(0, t - 2)));
  });
  await W8(ses, 2700);
};

/* ====================== Android и телефоны ====================== */
const AND = {};
// бренд по буквам (как у многих производителей)
AND.brand = async ses => {
  const n = ses.it.name.replace(/\(.*\)/, '').trim(), fs = Math.min(46, Math.round(ses.W / (n.length * .78)));
  set(ses, `<div class="boot b-abrand"><div class="abt" style="font-size:${fs}px">${[...n].map((c, i) => `<span style="animation-delay:${i * .08}s">${esc(c)}</span>`).join('')}</div></div>`); await W8(ses, 1500);
  set(ses, `<div class="boot b-abrand">${emb(ses, 'glow')}<div class="abs">${nm(ses)}</div></div>`); await W8(ses, 1300);
};
// логотип и «на базе Android» внизу
AND.powered = async ses => {
  set(ses, `<div class="boot b-apow">${emb(ses)}<div class="apw">на базе Android</div></div>`); await W8(ses, 1600);
  set(ses, `<div class="boot b-apow"><div class="apn" style="color:${ses.it.c1}">${nm(ses)}</div><div class="plydots"><i></i><i></i><i></i></div></div>`); await W8(ses, 1100);
};
// четыре цветных шара
AND.balls = async ses => {
  const { it } = ses, cols = ['#4285f4', '#ea4335', '#fbbc05', '#34a853'].map((c, i) => i === 0 ? it.c1 : c);
  const root = set(ses, `<div class="boot b-aballs"></div>`);
  canvas(ses, root, (cx, t, W, H) => {
    const ox = W / 2, oy = H / 2, ph = t * 2.4;
    cols.forEach((c, i) => { const a = ph + i * TAU / 4, mix = (Math.sin(t * 1.3) + 1) / 2, r = 26 + 12 * Math.sin(t * 2 + i), x = ox + Math.cos(a) * r * (1 - mix) + (i - 1.5) * 26 * mix, y = oy + Math.sin(a) * r * (1 - mix) + Math.sin(t * 6 + i) * 10 * mix;
      cx.fillStyle = c; cx.beginPath(); cx.arc(x, y, 9, 0, TAU); cx.fill(); });
    if (t > 2) { cx.fillStyle = `rgba(255,255,255,${Math.min(1, t - 2)})`; cx.font = '300 24px Segoe UI, sans-serif'; cx.textAlign = 'center'; cx.fillText(ses.it.name, ox, oy + 70); }
  });
  await W8(ses, 2800);
};
// блик по надписи
AND.shine = async ses => { set(ses, `<div class="boot b-ashine"><div class="ashn" style="--c:${ses.it.c1}">${nm(ses)}</div></div>`); await W8(ses, 2600); };
// точечная матрица
AND.dots = async ses => {
  const { it } = ses, root = set(ses, `<div class="boot b-adots"></div>`), txt = it.name.split(' ')[0].toUpperCase().slice(0, 8);
  const off = document.createElement('canvas'); off.width = 120; off.height = 24; const oc = off.getContext('2d'); oc.fillStyle = '#fff'; oc.font = '900 20px Consolas, monospace'; oc.textAlign = 'center'; oc.textBaseline = 'middle'; oc.fillText(txt, 60, 12);
  const px = oc.getImageData(0, 0, 120, 24).data, pts = [];
  for (let y = 0; y < 24; y += 2) for (let x = 0; x < 120; x += 2) if (px[(y * 120 + x) * 4 + 3] > 120) pts.push([x, y, Math.random()]);
  canvas(ses, root, (cx, t, W, H) => { const s = Math.min(W / 130, 4), ox = W / 2 - 60 * s, oy = H / 2 - 12 * s;
    pts.forEach(([x, y, r]) => { const a = Math.max(0, Math.min(1, (t * 1.3 - r * .8))); if (!a) return; cx.fillStyle = Math.random() < .002 ? '#e51400' : `rgba(255,255,255,${a})`; cx.beginPath(); cx.arc(ox + x * s, oy + y * s, s * .7, 0, TAU); cx.fill(); });
    if (t > 1.8) { cx.fillStyle = '#e51400'; cx.beginPath(); cx.arc(W / 2, oy + 40 * s, 3 + Math.sin(t * 5) * 1.5, 0, TAU); cx.fill(); } });
  await W8(ses, 2700);
};
// рябь
AND.ripple = async ses => {
  const { it } = ses, root = set(ses, `<div class="boot b-arip">${emb(ses, 'sm late')}<div class="arn">${nm(ses)}</div></div>`);
  canvas(ses, root, (cx, t, W, H) => { for (let i = 0; i < 5; i++) { const k = ((t * .6 + i / 5) % 1), r = k * Math.max(W, H) * .6; cx.strokeStyle = SG.rgba(it.c1, (1 - k) * .55); cx.lineWidth = 2 + (1 - k) * 4; cx.beginPath(); cx.arc(W / 2, H * .45, r, 0, TAU); cx.stroke(); } });
  await W8(ses, 2600);
};
// бегущие точки по кругу
AND.chase = async ses => {
  const { it } = ses, root = set(ses, `<div class="boot b-achase"><div class="acn">${nm(ses)}</div></div>`);
  canvas(ses, root, (cx, t, W, H) => { const ox = W / 2, oy = H * .44; for (let i = 0; i < 8; i++) { const a = t * 3.2 - i * .32, r = 30; cx.fillStyle = SG.rgba(it.c1, 1 - i / 8); cx.beginPath(); cx.arc(ox + Math.cos(a) * r, oy + Math.sin(a) * r, 6 - i * .5, 0, TAU); cx.fill(); } });
  await W8(ses, 2500);
};
// предупреждение разблокированного загрузчика + анимация прошивки
AND.rom = async ses => {
  const { it } = ses;
  set(ses, `<div class="boot b-arom"><div class="arw">${SG.ico('info', 40)}<b>Загрузчик разблокирован</b><p>Целостность программного обеспечения не может быть гарантирована. Ваши данные могут быть уязвимы.</p><small>Нажмите кнопку питания, чтобы приостановить загрузку</small></div></div>`);
  await W8(ses, 1500);
  const root = set(ses, `<div class="boot b-arom2"><div class="arn">${nm(ses)}</div></div>`);
  canvas(ses, root, (cx, t, W, H) => { const ox = W / 2, oy = H * .42; cx.lineCap = 'round';
    for (let i = 0; i < 3; i++) { const r = 24 + i * 14, a = t * (2 + i * .7) * (i % 2 ? -1 : 1); cx.strokeStyle = i === 1 ? it.c1 : SG.rgba(it.c2 || '#fff', .8); cx.lineWidth = 5; cx.beginPath(); cx.arc(ox, oy, r, a, a + Math.PI * (.6 + .4 * Math.sin(t * 2 + i))); cx.stroke(); }
    cx.fillStyle = it.c1; cx.beginPath(); cx.arc(ox, oy, 7, 0, TAU); cx.fill(); });
  await W8(ses, 1900);
};
// кнопочные телефоны: приветствие
AND.hello = async ses => {
  set(ses, `<div class="boot b-hello">${emb(ses, 'sm')}<div class="hln">${nm(ses)}</div></div>`); await W8(ses, 1200);
  set(ses, `<div class="boot b-hello2"><div class="hlw">Добро пожаловать!</div><div class="hlo">SG Mobile</div></div>`); await W8(ses, 1100);
};
// заполнение эмблемы снизу вверх
AND.fill = async ses => { set(ses, `<div class="boot b-afill"><div class="afe">${SG.emb(ses.it)}<div class="afm">${SG.emb(ses.it)}</div></div><div class="afn">${nm(ses)}</div></div>`); await W8(ses, 2500); };

const andStyle = ses => {
  const { it } = ses, n = it.name, f = SG.sysSnd.fam(ses);
  if (/cyanogen|paranoid|lineage|graphene|\/e\/|miron|bliss/i.test(n) || (it.g === 'rom' && !/phoenix|remix|prime/i.test(n))) return 'rom';
  if (/nothing/i.test(n)) return 'dots';
  if (/color|oxygen|hydrogen|realme|origin|funtouch/i.test(n)) return 'chase';
  if (f === 'samsung') return /bada|tizen/i.test(n) ? 'fill' : 'brand';
  if (f === 'xiaomi') return 'powered';
  if (f === 'huawei') return 'ripple';
  if (f === 'android') return /fuchsia/i.test(n) ? 'ripple' : it.year < 2014 ? 'shine' : 'balls';
  if (/htc|motorola|lg |sony|xperia|asus|lenovo|zte|nubia/i.test(n + ' ')) return 'brand';
  if (f === 'phone') return /blackberry/i.test(n) ? 'fill' : /palm|webos|sailfish|meego|maemo|ubuntu|firefox|аврора|postmarket/i.test(n) ? 'ripple' : 'hello';
  return ['powered', 'chase', 'fill', 'brand'][hashN(n, 4)];
};
const android = async ses => { await AND[andStyle(ses)](ses); };
['android', 'samsung', 'xiaomi', 'huawei', 'droid', 'phone'].forEach(f => B[f] = android);

/* ====================== Linux и Unix ====================== */
async function grub(ses, entries) {
  const it = ses.it, list = entries || [nm(ses), `Дополнительные параметры для ${nm(ses)}`, 'Проверка памяти (memtest)', 'Настройки прошивки UEFI'];
  set(ses, `<div class="grub"><div class="grh">GNU GRUB  версия 2.${it.year % 10}</div><div class="grl">${list.map((e, i) => `<div class="${i ? '' : 'on'}">${i ? '' : '*'}${e}</div>`).join('')}</div>
    <div class="grf">Используйте ↑ и ↓ для выбора. Нажмите Enter, чтобы загрузить выбранную ОС, «e» — изменить команды.<br>Выбранный пункт будет загружен автоматически через <b class="grc">3</b> с.</div></div>`);
  const c = $('.grc', ses.scr); for (let i = 3; i > 0; i--) { c.textContent = i; await W8(ses, 420); }
  set(ses, `<div class="tty boot-text"><div>Загрузка ${nm(ses)}…</div><div>Загрузка начального RAM-диска…</div></div>`); await W8(ses, 450);
}
const kernel = (ses, n = 14) => {
  const it = ses.it, svc = ['Журнал системы', 'Менеджер устройств udev', 'Шина сообщений D-Bus', 'Сетевой менеджер', 'Служба времени', 'Служба входа', 'Звуковая подсистема', 'Bluetooth', 'Планировщик задач', 'Брандмауэр', 'Служба печати', 'Менеджер дисплеев'];
  const t = i => `[${(i * .137 + .0001).toFixed(6).padStart(12, ' ')}]`;
  return [`${t(0)} Linux version ${it.year < 2000 ? '2.0.36' : it.year < 2011 ? '2.6.' + (it.year % 30) : (it.year - 2018 > 0 ? 6 : 4) + '.' + (it.year % 20)}-sg (gcc) #1 SMP`, `${t(1)} Command line: BOOT_IMAGE=/vmlinuz root=/dev/sda2 ro quiet`, `${t(2)} smpboot: CPU0: SG Quantum Core`, `${t(3)} ACPI: Interrupt Controller initialized`, `${t(4)} EXT4-fs (sda2): mounted filesystem`,
    ...svc.slice(0, n - 5).map(s => `${OK} Запущена служба: ${s}.`), `${OK} Достигнута цель: ${ses.sk.p === 'tty' ? 'многопользовательский режим' : 'графический интерфейс'}.`];
};
const LX = {};
LX.text = async ses => { const box = set(ses, `<div class="tty boot-text b-ktext"></div>`); await typeLines(ses, box, kernel(ses, 16), 75); await W8(ses, 300); };
LX.ply = async ses => { set(ses, `<div class="boot b-ply">${emb(ses, 'sm')}<div class="plydots" style="--pc:${ses.it.c1}"><i></i><i></i><i></i><i></i><i></i></div></div>`); await W8(ses, 2000); };
LX.spin = async ses => { set(ses, `<div class="boot b-lspin">${emb(ses, 'sm')}<div class="ld-ring" style="border-top-color:${ses.it.c1}"></div></div>`); await W8(ses, 2000); };
LX.fill = async ses => AND.fill(ses);
LX.chrome = async ses => { set(ses, `<div class="boot b-chrome">${emb(ses)}</div>`); await W8(ses, 1500); };
LX.pi = async ses => {
  set(ses, `<div class="boot b-rainbow"></div>`); await W8(ses, 900);
  const box = set(ses, `<div class="tty boot-text b-ktext"><div class="pi4">${SG.emb(ses.it).repeat(4)}</div></div>`); await typeLines(ses, box, kernel(ses, 12), 70); await W8(ses, 250);
};
LX.qubes = async ses => {
  set(ses, `<div class="boot b-lspin b-qubes">${emb(ses, 'sm')}<div class="qpw">Введите парольную фразу для диска<div class="qin"></div></div></div>`);
  const q = $('.qin', ses.scr); for (let i = 0; i < 10; i++) { q.textContent += '●'; SG.snd.play('key'); await W8(ses, 90); }
  await W8(ses, 400); $('.qpw', ses.scr).outerHTML = '<div class="ld-ring"></div>'; await W8(ses, 1200);
};
const lxStyle = ses => {
  const { it } = ses, n = it.name, f = SG.sysSnd.fam(ses);
  if (/chrome/i.test(n)) return ['chrome'];
  if (/raspberry/i.test(n)) return ['pi'];
  if (/qubes/i.test(n)) return ['grub', 'qubes'];
  if (f === 'ubuntu') return ['ply'];
  if (it.year < 2004 || /kali|parrot|blackarch|tiny|damn|puppy|antix|arch|gentoo|slackware/i.test(n)) return ['grub', 'text'];
  if (/red hat|fedora|centos|mandr/i.test(n)) return ['grub', 'fill'];
  return ['grub', 'spin'];
};
B.linux = async ses => { for (const s of lxStyle(ses)) { if (s === 'grub') await grub(ses); else await LX[s](ses); OS.chk(ses); } };
B.ubuntu = B.linux;
B.unix = async ses => {
  const { it } = ses, n = it.name;
  if (/bsd/i.test(n)) {
    const box = set(ses, `<div class="tty boot-text b-bsd"></div>`);
    await typeLines(ses, box, [`>> ${esc(n.split(' ')[0])}/amd64 BOOT ${it.year % 10}.${it.year % 100}`, 'boot&gt; <span class="tcur2"></span>', 'booting hd0a:/bsd: 18213604+4632592 [1124632+128] = 0x1f0e4c8', 'entry point at 0xffffffff81001000', '', `Copyright (c) miron1126 TechVerse Labs`, 'real mem = 17079058432 (16288MB)', 'avail mem = 16542547968 (15776MB)', 'mainbus0 at root', 'cpu0: SG Quantum Core, 4600 MHz', 'root on sd0a (swap on sd0b, dump on sd0b)', 'starting network daemons: sshd ntpd.', 'starting local daemons: cron.'], 85);
    await W8(ses, 300); return;
  }
  if (/solaris|sunos/i.test(n)) {
    const box = set(ses, `<div class="tty boot-text b-sun"></div>`);
    await typeLines(ses, box, ['SG Workstation, клавиатура: русская', 'ROM Rev. 4.0, 256 МБ памяти установлено', '', 'Rebooting with command: boot', `Boot device: disk  File and args:`, `SunOS Release 5.${it.year % 10 + 1} Version Generic 64-bit`, 'Copyright (c) miron1126 TechVerse Labs', 'Hostname: sg-station', 'Configuring devices.', 'Loading smf(5) service descriptions: 172/172', `${OK} Starting desktop login service`], 110);
    await W8(ses, 300); return;
  }
  if (/irix/i.test(n)) { set(ses, `<div class="boot b-irix"><div class="irw"><div class="irh">Система запускается</div><div class="iri">${emb(ses, 'sm')}<span>Пожалуйста, подождите…</span></div><div class="bprog"><b></b></div></div></div>`); await W8(ses, 2300); return; }
  if (/qnx/i.test(n)) { set(ses, `<div class="boot b-qnx">${SG.ico('floppy', 64)}<div>Загрузка с дискеты 1,44 МБ…</div><div class="bprog"><b></b></div></div>`); await W8(ses, 2200); return; }
  if (/plan 9/i.test(n)) { const box = set(ses, `<div class="tty boot-text b-p9"></div>`); await typeLines(ses, box, ['Plan 9', 'E820: 0 9fc00 memory', 'cpu0: 4600MHz SG Quantum', 'ELCR: 0C20', '#l0: i82557: 100Mbps port 0xE000 irq 11', '2048M memory: 256M kernel data, 1792M user', 'root is from (tcp, local)[local!#S/sdC0/fossil]:', 'fossil(#S/sdC0/fossil)...', 'time...', 'init: starting /bin/rc'], 110); await W8(ses, 300); return; }
  await LX.text(ses);
};

/* ====================== прочие ====================== */
B.amiga = async ses => {
  const { it } = ses;
  if (it.year >= 2000) { set(ses, `<div class="boot b-amiga4">${emb(ses, 'glow')}<div class="amn">${nm(ses)}</div><div class="bprog thin"><b></b></div></div>`); await W8(ses, 2300); return; }
  set(ses, `<div class="boot b-kick"><div class="kdrv"><div class="kslot"></div><div class="kdisk">${SG.ico('floppy', 70)}</div></div><div class="ktx">Вставьте загрузочную дискету</div></div>`);
  await W8(ses, 1500); $('.b-kick', ses.scr).classList.add('in'); SG.snd.noise(.3, .06, 600); await W8(ses, 900);
  set(ses, `<div class="boot b-amcol"></div>`); await W8(ses, 500);
};
B.beos = async ses => {
  set(ses, `<div class="boot b-beos">${emb(ses)}<div class="beic">${['disk', 'chip', 'floppy', 'globe', 'monitor', 'vol', 'user'].map(i => `<span>${SG.ico(i, 26)}</span>`).join('')}</div></div>`);
  const ic = $$('.beic span', ses.scr); for (const s of ic) { s.classList.add('on'); await W8(ses, 300); } await W8(ses, 300);
};
B.chip = async ses => {
  const { it, sk } = ses, n = it.name;
  if (sk.boot === 'post' || (it.dev === 'pc' && it.year < 2009)) await OS.BOOT.post(ses);
  if (/os\/2/i.test(n)) { set(ses, `<div class="boot b-os2"><div class="o2blob"></div></div>`); await W8(ses, 900); set(ses, `<div class="boot b-os2w">${emb(ses)}<div class="o2n">${nm(ses)}</div><div class="o2s">Warp-скорость…</div></div>`); await W8(ses, 1900); return; }
  if (/atari|tos/i.test(n)) { set(ses, `<div class="boot b-tos">${SG.ico('clock', 48)}<div>${nm(ses)}</div></div>`); await W8(ses, 1600); return; }
  if (/geos/i.test(n)) { set(ses, `<div class="boot b-geos"><div class="gbox">${emb(ses, 'sm')}<b>${nm(ses)}</b><span>Загрузка рабочего стола…</span></div></div>`); await W8(ses, 1900); return; }
  if (/risc os/i.test(n)) { const box = set(ses, `<div class="tty boot-text b-risc"></div>`); await typeLines(ses, box, [`SG Archimedes 4096K`, '', `${nm(ses)} (${it.year})`, '', 'Инициализация модулей…', 'Выполнение !Boot', 'Запуск рабочего стола'], 160); await W8(ses, 300); return; }
  if (/xerox/i.test(n)) { set(ses, `<div class="boot b-xerox"><div class="xx">Загрузка Star…</div><div class="xxn">8010 · ${it.year}</div></div>`); await W8(ses, 1800); return; }
  if (/system generator/i.test(n)) { await B.win8(ses); return; }
  const v = hashN(n, 3);
  if (v === 0) { const box = set(ses, `<div class="tty boot-text b-ktext"></div>`); await typeLines(ses, box, [`${nm(ses)} — загрузчик`, 'Проверка памяти… ок', 'Инициализация драйверов', `${OK} Ядро`, `${OK} Файловая система`, `${OK} Графика`, 'Запуск оболочки…'], 140); await W8(ses, 300); }
  else if (v === 1) { set(ses, `<div class="boot b-lspin">${emb(ses)}<div class="bprog thin"><b></b></div><div class="arn">${nm(ses)}</div></div>`); await W8(ses, 2200); }
  else { set(ses, `<div class="boot b-afill"><div class="afe">${SG.emb(it)}<div class="afm">${SG.emb(it)}</div></div><div class="afn">${nm(ses)}</div></div>`); await W8(ses, 2300); }
};

SG.BOOTS = B; SG.BOOTSTYLE = { android: andStyle, linux: lxStyle };
// вызывается из OS.run: true — загрузка показана
OS.bootFor = async ses => {
  const f = SG.sysSnd.fam(ses), fn = B[f];
  if (!fn || ses.sk.p === 'tty') return false;
  const { it, sk } = ses;
  if (it.dev === 'pc' && it.year < 2009 && sk.p !== 'menubar' && sk.boot !== 'unix' && !['win3', 'chip', 'unix', 'amiga', 'beos', 'next'].includes(f)) await OS.BOOT.post(ses);
  OS.chk(ses); await fn(ses); OS.chk(ses); return true;
};
})(window.SG);
