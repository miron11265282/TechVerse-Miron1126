/* miron1126 TechVerse — ядро: утилиты, звук, эффекты, состояние, экономика */
'use strict';
(function (SG) {

/* ================= утилиты ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
Object.assign(SG, {
  $, $$,
  esc: s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])),
  fmt: n => Math.round(n).toLocaleString('ru-RU'),
  money: n => '$' + Math.round(n).toLocaleString('ru-RU'),
  clamp: (v, a, b) => Math.max(a, Math.min(b, v)),
  lerp: (a, b, t) => a + (b - a) * t,
  rand: (a = 0, b = 1) => a + Math.random() * (b - a),
  randi: (a, b) => Math.floor(a + Math.random() * (b - a + 1)),
  pick: a => a[Math.floor(Math.random() * a.length)],
  sleep: ms => new Promise(r => setTimeout(r, ms)),
  now: () => Date.now()
});
SG.wpick = (arr, key = 'w') => {
  let t = 0; arr.forEach(x => t += x[key]);
  let r = Math.random() * t;
  for (let i = 0; i < arr.length; i++) { r -= arr[i][key]; if (r <= 0) return i; }
  return arr.length - 1;
};
SG.rng = seed => { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
SG.rngFor = s => SG.rng(SG.hash(String(s)));
SG.gauss = () => { let u = 0, v = 0; while (!u) u = Math.random(); while (!v) v = Math.random(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v); };
SG.plural = (n, f) => { n = Math.abs(n) % 100; const n1 = n % 10; if (n > 10 && n < 20) return f[2]; if (n1 > 1 && n1 < 5) return f[1]; if (n1 === 1) return f[0]; return f[2]; };
SG.dur = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), x = s % 60; return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0'); };
SG.time = (d = new Date()) => d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
SG.dateLong = (d = new Date()) => d.toLocaleDateString('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
SG.dateShort = (d = new Date()) => d.toLocaleDateString('ru-RU');
// цвета
const hx = c => { c = c.replace('#', ''); if (c.length === 3) c = c.split('').map(x => x + x).join(''); const n = parseInt(c, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const toHex = a => '#' + a.map(v => Math.round(SG.clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
SG.rgb = hx;
SG.mix = (a, b, t) => { const A = hx(a), B = hx(b); return toHex(A.map((v, i) => v + (B[i] - v) * t)); };
SG.light = (c, t) => SG.mix(c, '#ffffff', t);
SG.dark = (c, t) => SG.mix(c, '#000000', t);
SG.rgba = (c, a) => { const [r, g, b] = hx(c); return `rgba(${r},${g},${b},${a})`; };
SG.lum = c => { const [r, g, b] = hx(c); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
SG.hueShift = (c, deg) => {
  let [r, g, b] = hx(c).map(v => v / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
  if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; }
  h = (h + deg / 360 + 1) % 1;
  const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q;
  const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; };
  return s === 0 ? toHex([l * 255, l * 255, l * 255]) : toHex([f(h + 1 / 3) * 255, f(h) * 255, f(h - 1 / 3) * 255]);
};

/* ================= события ================= */
const EV = {};
SG.on = (e, f) => { (EV[e] = EV[e] || []).push(f); return () => EV[e] = EV[e].filter(x => x !== f); };
SG.emit = (e, d) => (EV[e] || []).slice().forEach(f => { try { f(d); } catch (err) { console.error(err); } });

/* ================= платформа ================= */
const ua = navigator.userAgent || '';
// EXE (WebView2) подкладывает window.SG_NATIVE и функции sgSave/sgFullscreen/sgOpenURL, APK — объект SGAndroid
const NAT = SG.NATIVE = window.SG_NATIVE || null;
SG.PLATFORM = /SystemGenerator-Android/.test(ua) || window.SGAndroid ? 'android' : (window.chrome && window.chrome.webview) || /SystemGenerator-Desktop/.test(ua) ? 'desktop' : 'web';
SG.touch = window.matchMedia && matchMedia('(pointer: coarse)').matches;
SG.openURL = url => {
  if (!/^https?:\/\//i.test(url || '')) return;
  if (window.sgOpenURL) { window.sgOpenURL(url).catch(() => {}); return; }
  // APK: у WebView нет своего обработчика переходов — ссылка откроется в системном браузере
  if (SG.PLATFORM === 'android') { location.href = url; return; }
  window.open(url, '_blank', 'noopener');
};
// в EXE внешние ссылки открываются в браузере по умолчанию, а не во всплывающем окне WebView2
if (window.sgOpenURL) document.addEventListener('click', e => { const a = e.target.closest && e.target.closest('a[href]'); if (a && /^https?:/i.test(a.getAttribute('href'))) { e.preventDefault(); SG.openURL(a.href); } }, true);

/* ================= звук ================= */
const Snd = SG.snd = {
  ctx: null, master: null, musicGain: null,
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try {
      this.ctx = new AC(); this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain(); this.musicGain.gain.value = .32; this.musicGain.connect(this.master);
      this.setVol();
    } catch (e) { this.ctx = null; }
  },
  setVol() { if (this.master) this.master.gain.value = S.set.sound ? S.set.vol : 0; },
  ok() { return this.ctx && S.set.sound && S.set.vol > 0; },
  tone(f, d = .1, type = 'sine', v = .2, when = 0, slide = 0, out) {
    if (!this.ok() && !out) return; const c = this.ctx; if (!c) return;
    const t = c.currentTime + when, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g); g.connect(out || this.master); o.start(t); o.stop(t + d + .02);
  },
  noise(d = .1, v = .1, freq = 3000, when = 0, q = 1, type = 'bandpass', out) {
    if (!this.ok() && !out) return; const c = this.ctx; if (!c) return;
    const t = c.currentTime + when, n = Math.max(1, Math.floor(c.sampleRate * d)), b = c.createBuffer(1, n, c.sampleRate), ch = b.getChannelData(0);
    for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
    const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = c.createGain(); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    s.connect(f); f.connect(g); g.connect(out || this.master); s.start(t);
  },
  chord(fs, step = .07, type = 'triangle', v = .12, d = .35) { fs.forEach((f, i) => this.tone(f, d, type, v, i * step)); },
  play(name, arg) {
    if (!this.ok()) return;
    switch (name) {
      case 'tap': this.tone(1100, .035, 'triangle', .06); break;
      case 'nav': this.noise(.18, .05, 1800, 0, .8); this.tone(520, .12, 'sine', .04, 0, 260); break;
      case 'back': this.noise(.14, .04, 1200, 0, .8); this.tone(640, .1, 'sine', .035, 0, -240); break;
      case 'tick': this.tone(1500, .018, 'square', .025); break;
      case 'flip': this.tone(700, .05, 'sine', .02, 0, 200); break;
      case 'open': this.chord([392, 523, 659, 784], .06, 'triangle', .09, .3); this.noise(.4, .05, 900, 0, .6); break;
      case 'reveal': {
        const l = arg || 0;
        const sets = [[523, 659], [523, 659, 784], [523, 659, 784, 1047], [440, 554, 659, 880, 1109], [392, 494, 587, 784, 988, 1175, 1568], [220, 233, 330, 349, 466, 622, 932, 1245]];
        this.chord(sets[l], l >= 4 ? .085 : .07, l === 5 ? 'sawtooth' : 'triangle', l === 5 ? .06 : .1, l >= 4 ? .9 : .4);
        if (l >= 3) this.noise(1.2, .06, 6000, 0, .4, 'highpass');
        if (l === 5) { this.tone(55, 1.4, 'sawtooth', .12, 0, -20); }
        break;
      }
      case 'perfect': this.chord([1047, 1319, 1568, 2093], .035, 'sine', .1, .25); break;
      case 'near': this.tone(660, .16, 'triangle', .1); this.tone(880, .14, 'triangle', .06, .05); break;
      case 'miss': this.tone(170, .28, 'sawtooth', .07, 0, -80); break;
      case 'jack': this.chord([523, 659, 784, 1047, 1319, 1568, 2093], .07, 'triangle', .1, .5); break;
      case 'coin': this.tone(1319, .07, 'square', .045); this.tone(1760, .16, 'square', .045, .065); break;
      case 'buy': this.chord([660, 990, 1320], .05, 'triangle', .08, .2); break;
      case 'level': this.chord([392, 523, 659, 784, 1047, 1319], .08, 'triangle', .1, .45); break;
      case 'ach': this.chord([880, 1109, 1319, 1760], .09, 'sine', .1, .6); break;
      case 'err': this.tone(140, .2, 'square', .06); this.tone(120, .2, 'square', .05, .1); break;
      case 'notify': this.tone(988, .12, 'sine', .08); this.tone(1319, .2, 'sine', .07, .1); break;
      case 'key': this.noise(.03, .05, 4000, 0, 2); break;
      case 'shutdown': this.chord([784, 659, 523, 392], .14, 'sine', .08, .8); break;
      case 'unlock': this.tone(900, .05, 'triangle', .07); this.tone(1350, .08, 'triangle', .06, .05); break;
      case 'spin': this.tone(600 + Math.random() * 300, .02, 'square', .03); break;
      case 'boot': {
        const r = SG.rngFor(arg || 'x'), base = [196, 220, 247, 262, 294][Math.floor(r() * 5)];
        const scale = [0, 4, 7, 11, 14, 16, 19, 21]; const n = 3 + Math.floor(r() * 3);
        for (let i = 0; i < n; i++) { const f = base * Math.pow(2, scale[Math.floor(r() * scale.length)] / 12); this.tone(f, 1.6, i % 2 ? 'sine' : 'triangle', .05, i * (.08 + r() * .12)); }
        this.tone(base / 2, 1.8, 'sine', .07);
        break;
      }
    }
  }
};
/* ================= звуки систем =================
 * Свои синтезированные мелодии «в духе» каждой эпохи: аккорд при включении Mac,
 * эмбиент-заставка Windows 95, мягкие колокольчики XP, перкуссия Ubuntu…
 * Это не записи оригинальных звуков (они защищены авторским правом), а похожие по характеру. */
const SysSnd = SG.sysSnd = {
  rev: null,
  bus() {
    const c = Snd.ctx; if (!c) return null;
    if (!this.rev) {
      const len = Math.floor(c.sampleRate * 2.6), b = c.createBuffer(2, len, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
      const cv = c.createConvolver(); cv.buffer = b; const g = c.createGain(); g.gain.value = .45; cv.connect(g); g.connect(Snd.master); this.rev = cv;
    }
    return this.rev;
  },
  // нота с огибающей: несколько расстроенных осцилляторов → фильтр → сухой выход + реверберация
  note(f, o = {}) {
    if (!Snd.ok()) return; const c = Snd.ctx, t = c.currentTime + (o.at || 0), d = o.d || 1, a = o.a || .01, v = o.v || .05;
    const g = c.createGain(), fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.Q.value = o.q || .7;
    fl.frequency.setValueAtTime(o.cut || 2400, t); if (o.cut2) fl.frequency.exponentialRampToValueAtTime(o.cut2, t + d);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    (o.det || [0]).forEach(dc => { const os = c.createOscillator(); os.type = o.type || 'sine'; os.frequency.setValueAtTime(f, t); os.detune.value = dc; if (o.slide) os.frequency.exponentialRampToValueAtTime(f * o.slide, t + d); os.connect(fl); os.start(t); os.stop(t + d + .05); });
    fl.connect(g); g.connect(Snd.master); const r = this.bus(); if (r && o.wet !== 0) { const w = c.createGain(); w.gain.value = o.wet == null ? .5 : o.wet; g.connect(w); w.connect(r); }
  },
  bell(f, at = 0, v = .05, d = 1.6) { [[1, 1], [2.76, .35], [5.4, .12]].forEach(([m, k]) => this.note(f * m, { at, v: v * k, d: d / (m > 1 ? 1.8 : 1), a: .004 })); },
  pad(fs, at = 0, o = {}) { fs.forEach((f, i) => this.note(f, Object.assign({ at: at + (o.spread || 0) * i, type: 'sawtooth', det: [-9, 9], cut: 900, cut2: 2600, a: .5, d: 3, v: .022 }, o))); },
  pluck(f, at = 0, v = .07, d = .5, type = 'triangle') { this.note(f, { at, v, d, type, a: .003, cut: 3800, cut2: 900 }); },
  tom(f, at = 0, v = .22) { this.note(f, { at, v, d: .45, a: .002, slide: .55, wet: .25 }); Snd.noise(.05, v * .25, 1800, at, .8); },
  beep(f = 1000, at = 0, d = .14) { this.note(f, { at, v: .05, d, a: .002, type: 'square', cut: 6000, wet: 0 }); },
  hz: n => 440 * Math.pow(2, (n - 69) / 12),
  fam(ses) {
    const { sk = {}, it } = ses, g = it.g, y = it.year || 2010, nm = it.name || '';
    if (it.dev === 'watch') return 'watch'; if (it.dev === 'tv') return 'tv'; if (it.dev === 'xr') return 'xr';
    if (sk.p === 'tty') return g === 'dos' ? 'dos' : 'term';
    if (g === 'win' || g === 'dos') {
      if (sk.p === 'progman') return 'win3';
      if (sk.tb === 'classic') return y >= 2000 ? 'win2k' : 'win95';
      if (sk.tb === 'xp') return 'winxp'; if (sk.tb === 'aero') return 'win7';
      if (sk.p === 'metro') return 'win8'; if (sk.tb === 'w10') return 'win10'; if (sk.tb === 'w11') return 'win11';
      return y < 2001 ? 'win95' : 'win11';
    }
    if (g === 'mac') return y < 1998 ? 'mac68k' : 'mac';
    if (g === 'ios') return 'ios';
    if (g === 'wmob') return y >= 2010 ? 'wp' : 'wm';
    if (g === 'and') return 'android'; if (g === 'sam') return 'samsung'; if (g === 'xia') return 'xiaomi'; if (g === 'hua') return 'huawei';
    if (g === 'bbk' || g === 'oem' || g === 'rom') return 'droid';
    if (g === 'mob') return 'phone';
    if (g === 'lin') return /ubuntu|kubuntu|xubuntu|lubuntu/i.test(nm) ? 'ubuntu' : 'linux';
    if (g === 'unx') return 'unix';
    if (/amiga|morphos|aros/i.test(nm)) return 'amiga'; if (/next/i.test(nm)) return 'next'; if (/beos|haiku/i.test(nm)) return 'beos';
    if (sk.p === 'phone') return 'droid';
    return 'chip';
  },
  // когда звучит мелодия запуска: при включении (Mac, телефоны) или на рабочем столе (Windows, Linux)
  POWER: ['dos', 'term', 'unix', 'mac68k', 'mac', 'android', 'samsung', 'xiaomi', 'huawei', 'droid', 'phone', 'amiga', 'chip', 'next', 'tv', 'watch', 'wm', 'beos'],
  startup(ses, when) {
    Snd.init(); const f = this.fam(ses); if ((this.POWER.includes(f) ? 'power' : 'desk') !== when) return;
    const H = this.hz, r = SG.rngFor(ses.it.id), T = this.TUNES[f]; if (T) T.call(this, H, r, ses);
  },
  TUNES: {
    dos(H) { this.beep(1046, 0, .16); [.5, .62, .74, 1.1].forEach(t => Snd.noise(.07, .07, 700, t, 2)); },
    term(H) { this.beep(880, 0, .12); },
    unix(H) { this.beep(988, 0, .1); },
    win3(H) { [[60, 64, 67], [65, 69, 72], [67, 71, 74, 79]].forEach((c, i) => c.forEach(n => this.note(H(n), { at: i * .16, type: 'sawtooth', det: [-6, 6], cut: 2600, d: i === 2 ? 1.3 : .2, v: .03, a: .01 }))); },
    win95(H) {
      this.pad([51, 58, 63, 67, 70].map(H), 0, { d: 5, a: 1.6, cut: 500, cut2: 3200, v: .02 });
      [82, 79, 75, 70, 67].forEach((n, i) => this.bell(H(n), 1.4 + i * .28, .035, 2.2));
      this.note(H(39), { at: 0, d: 5, a: 1.2, v: .06, cut: 300 });
    },
    win2k(H) { this.pad([55, 62, 67, 71].map(H), 0, { d: 3.6, a: .9, v: .02, cut: 700 }); [67, 71, 74, 79, 83].forEach((n, i) => this.bell(H(n), .5 + i * .2, .03, 1.8)); },
    winxp(H) { this.pad([50, 57, 62, 66].map(H), 0, { d: 3.2, a: .5, v: .018 }); [62, 69, 74, 78].forEach((n, i) => { this.bell(H(n), .15 + i * .32, .04, 2.4); this.note(H(n - 12), { at: .15 + i * .32, d: 1.8, v: .03, type: 'triangle', a: .02 }); }); },
    win7(H) { for (let i = 0; i < 9; i++) this.pluck(H([64, 67, 71, 74, 76, 79, 83, 86, 88][i]), i * .07, .04, 2); this.pad([52, 59, 64, 68].map(H), .1, { d: 3, a: .6, v: .018, type: 'triangle' }); },
    win8(H) { Snd.noise(.5, .05, 1200, 0, .6); this.bell(H(76), .12, .04); this.bell(H(83), .3, .035); },
    win10(H) { [69, 76, 81].forEach((n, i) => this.pluck(H(n), i * .05, .045, 1.4, 'sine')); },
    win11(H) { this.pad([57, 64, 69, 73].map(H), 0, { d: 2.4, a: .3, v: .014, type: 'triangle' }); [73, 76, 81].forEach((n, i) => this.bell(H(n), .1 + i * .18, .04, 1.8)); },
    mac68k(H) { [60, 64, 67, 72].forEach(n => this.note(H(n), { type: 'square', d: 1.2, v: .025, a: .005, cut: 3000, cut2: 1200 })); },
    mac(H) { [41, 53, 57, 60, 65, 69].forEach(n => this.note(H(n), { type: 'sawtooth', det: [-7, 0, 7], d: 3.8, v: .02, a: .02, cut: 2600, cut2: 600, wet: .6 })); this.note(H(29), { d: 3.5, v: .07, a: .02, cut: 400 }); },
    ios(H) { this.bell(H(84), 0, .025, .6); },
    android(H) { this.note(H(48), { slide: 4, d: .6, v: .05, type: 'sawtooth', cut: 900, cut2: 5000, a: .2 }); [72, 79, 84].forEach((n, i) => this.pluck(H(n), .55 + i * .11, .05, .5, 'sine')); },
    samsung(H) { Snd.noise(.9, .04, 2500, 0, .4); [76, 81, 85, 88].forEach((n, i) => this.bell(H(n), .3 + i * .14, .035, 2)); },
    xiaomi(H) { this.pluck(H(79), 0, .06, .6, 'sine'); this.pluck(H(86), .14, .06, .9, 'sine'); },
    huawei(H) { [72, 76, 79, 84].forEach((n, i) => this.note(H(n), { at: i * .2, d: 1.4, v: .04, type: 'triangle', a: .005, cut: 3000, cut2: 800 })); },
    droid(H, r) { const base = 60 + Math.floor(r() * 7), sc = [0, 4, 7, 11, 12, 16]; for (let i = 0; i < 4; i++) this.pluck(H(base + sc[Math.floor(r() * sc.length)]), i * (.1 + r() * .06), .05, .7); },
    phone(H, r) { const base = 72 + Math.floor(r() * 5), sc = [0, 2, 4, 5, 7, 9, 12]; for (let i = 0; i < 6; i++) this.note(H(base + sc[Math.floor(r() * sc.length)]), { at: i * .13, d: .12, v: .035, type: 'square', a: .003, cut: 5000, wet: .1 }); },
    wm(H) { [76, 79, 84].forEach((n, i) => this.bell(H(n), i * .12, .035, 1.2)); },
    wp(H) { Snd.noise(.05, .06, 3000); this.pluck(H(88), .05, .03, .4, 'sine'); },
    ubuntu(H) { [[0, 45], [.28, 45], [.42, 52], [.7, 45], [.84, 48], [1.12, 40]].forEach(([t, n]) => this.tom(H(n), t)); [76, 79, 81, 84].forEach((n, i) => this.note(H(n), { at: 1.3 + i * .16, d: .9, v: .035, type: 'sine', a: .005, wet: .4 })); },
    linux(H) { [64, 71].forEach((n, i) => this.note(H(n), { at: i * .15, d: 1.5, v: .03, type: 'triangle', a: .03 })); },
    amiga(H) { [60, 64, 67, 72, 67, 64, 60, 72].forEach((n, i) => this.note(H(n), { at: i * .06, d: .08, type: 'square', v: .03, a: .002, wet: 0 })); },
    chip(H, r) { const b = 64 + Math.floor(r() * 5); [0, 4, 7, 12].forEach((s, i) => this.note(H(b + s), { at: i * .08, d: .14, type: 'square', v: .03, a: .002, wet: .1 })); },
    next(H) { [57, 64, 69, 73].forEach(n => this.note(H(n), { d: 2.4, v: .03, type: 'sine', a: .01 })); },
    beos(H) { [79, 74, 79].forEach((n, i) => this.bell(H(n), i * .2, .035, 1.5)); },
    tv(H) { this.note(H(36), { d: 1.4, v: .08, a: .3, cut: 300, slide: 1.5 }); [72, 79, 84].forEach(n => this.note(H(n), { at: .9, d: 1.6, v: .02, type: 'sawtooth', det: [-8, 8], cut: 2000, a: .05 })); },
    watch(H) { Snd.noise(.03, .08, 5000); this.bell(H(91), .05, .02, .5); },
    xr(H) { this.pad([60, 67, 74, 79].map(H), 0, { d: 3, a: 1, v: .016, type: 'triangle', cut: 1500 }); }
  },
  shutdown(ses) {
    Snd.init(); const f = this.fam(ses), H = this.hz;
    if (['win95', 'win2k'].includes(f)) { this.pad([63, 58, 55].map(H), 0, { d: 2.2, a: .3, v: .02, spread: .25 }); return; }
    if (f === 'winxp') { [74, 69, 62, 57].forEach((n, i) => this.bell(H(n), i * .22, .035, 1.6)); return; }
    if (f === 'win3' || f === 'dos' || f === 'term' || f === 'unix' || f === 'chip' || f === 'amiga') { this.note(H(60), { d: .25, type: 'square', v: .03, a: .002, slide: .5, wet: 0 }); return; }
    if (['android', 'samsung', 'xiaomi', 'huawei', 'droid', 'ios', 'wp', 'wm', 'phone', 'watch'].includes(f)) { this.note(H(76), { d: .35, v: .04, slide: .5, a: .005 }); return; }
    if (f === 'mac' || f === 'mac68k') { Snd.noise(.06, .06, 900); return; }
    Snd.play('shutdown');
  },
  notify(ses) {
    Snd.init(); const f = this.fam(ses), H = this.hz;
    if (/^win|^dos/.test(f)) { this.pluck(H(81), 0, .045, .4, 'sine'); this.pluck(H(88), .09, .04, .6, 'sine'); return; }
    if (f === 'mac' || f === 'mac68k' || f === 'next') { this.bell(H(93), 0, .03, 1.4); return; }
    if (f === 'ios' || f === 'watch') { [88, 84, 91].forEach((n, i) => this.pluck(H(n), i * .1, .035, .35, 'sine')); return; }
    if (f === 'phone') { this.beep(1760, 0, .08); this.beep(1760, .14, .08); return; }
    if (['android', 'samsung', 'xiaomi', 'huawei', 'droid'].includes(f)) { this.note(H(79), { d: .25, v: .05, slide: 1.5, a: .004 }); this.pluck(H(86), .12, .04, .4, 'sine'); return; }
    Snd.play('notify');
  },
  unlock(ses) {
    const f = this.fam(ses);
    if (f === 'ios' || f === 'watch') { Snd.noise(.025, .12, 4200, 0, 3); Snd.noise(.03, .08, 2600, .03, 3); return; }
    Snd.play('unlock');
  }
};
// фоновая музыка — генеративный чиптюн
SG.music = {
  on: false, timer: null, step: 0, next: 0,
  prog: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]],
  start() {
    Snd.init(); if (!Snd.ctx || this.on) return; this.on = true; this.step = 0; this.next = Snd.ctx.currentTime + .1;
    this.timer = setInterval(() => this.sched(), 40);
  },
  stop() { this.on = false; clearInterval(this.timer); },
  hz: m => 440 * Math.pow(2, (m - 69) / 12),
  sched() {
    const c = Snd.ctx; if (!c || !S.set.music || !S.set.sound) return;
    const spb = 60 / 100 / 4;
    while (this.next < c.currentTime + .15) {
      const s = this.step, bar = Math.floor(s / 16) % 4, ch = this.prog[bar], i = s % 16, t = this.next - c.currentTime, g = Snd.musicGain;
      const arp = ch[[0, 1, 2, 1][i % 4]] + (i >= 8 ? 12 : 0);
      Snd.tone(this.hz(arp + 12), spb * .9, 'square', .03, t, 0, g);
      if (i % 4 === 0) Snd.tone(this.hz(ch[0] - 12), spb * 3.6, 'triangle', .09, t, 0, g);
      if (i % 4 === 2) Snd.noise(.04, .025, 7000, t, 1, 'highpass', g);
      if (i === 0 || i === 10) Snd.tone(this.hz(ch[2] + 12), spb * 5, 'sine', .035, t, 0, g);
      this.step++; this.next += spb;
    }
  }
};
SG.vib = p => { try { if (S.set.vib && navigator.vibrate) navigator.vibrate(p); } catch (e) {} };
document.addEventListener('pointerdown', () => { Snd.init(); if (S.set.music && !SG.music.on) SG.music.start(); }, { capture: true });
document.addEventListener('visibilitychange', () => {
  if (document.hidden && S) SG.saveNow(true);
  if (!Snd.ctx) return;
  if (document.hidden) Snd.ctx.suspend().catch(() => {}); else Snd.ctx.resume().catch(() => {});
});
// вызываются из APK при сворачивании/разворачивании приложения
SG.pause = () => { if (S) SG.saveNow(true); if (Snd.ctx) Snd.ctx.suspend().catch(() => {}); };
SG.resume = () => { if (Snd.ctx && !document.hidden) Snd.ctx.resume().catch(() => {}); };

/* ================= частицы и эффекты ================= */
const FX = SG.fx = {
  cv: null, cx: null, parts: [], run: false,
  init() {
    this.cv = document.getElementById('fx'); if (!this.cv) return; this.cx = this.cv.getContext('2d');
    const rs = () => { const d = Math.min(2, window.devicePixelRatio || 1); this.cv.width = innerWidth * d; this.cv.height = innerHeight * d; this.cx.setTransform(d, 0, 0, d, 0, 0); };
    rs(); addEventListener('resize', rs);
  },
  lvl() { return S.set.fx === 'off' ? 0 : S.set.fx === 'low' ? .4 : 1; },
  add(p) { this.parts.push(p); if (!this.run) { this.run = true; requestAnimationFrame(t => this.loop(t)); } },
  burst(x, y, o = {}) {
    const k = this.lvl(); if (!k || !this.cx) return;
    const n = Math.round((o.n || 60) * k), cols = o.colors || ['#fff'];
    for (let i = 0; i < n; i++) {
      const a = o.dir != null ? o.dir + SG.rand(-o.spread || -.6, o.spread || .6) : Math.random() * Math.PI * 2, sp = SG.rand(.3, 1) * (o.speed || 9);
      this.add({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - (o.up || 0), g: o.g == null ? .25 : o.g, s: SG.rand(.6, 1.2) * (o.size || 7), c: SG.pick(cols), r: Math.random() * 6, vr: SG.rand(-.3, .3), life: 0, max: (o.life || 90) * SG.rand(.7, 1.2), shape: o.shape || 'rect', drag: o.drag || .985 });
    }
  },
  confetti(x, y, colors, n = 120) { this.burst(x, y, { n, colors: colors.concat(['#ffffff', '#ffd24a']), speed: 13, up: 4, size: 8, life: 130 }); },
  sparks(x, y, c, n = 30) { this.burst(x, y, { n, colors: [c, '#ffffff'], speed: 7, size: 3, g: .05, life: 45, shape: 'dot' }); },
  coins(x, y, el, n = 12) {
    const k = this.lvl(); if (!k || !el || !this.cx) return; const r = el.getBoundingClientRect(); const tx = r.left + r.width / 2, ty = r.top + r.height / 2;
    for (let i = 0; i < Math.round(n * k); i++) this.add({ x: x + SG.rand(-30, 30), y: y + SG.rand(-30, 30), tx, ty, home: 1, d: i * 3, s: 9, c: '#ffd24a', life: 0, max: 70 + i * 3, shape: 'coin', r: 0, vr: 0 });
  },
  loop() {
    const c = this.cx; c.clearRect(0, 0, innerWidth, innerHeight);
    this.parts = this.parts.filter(p => p.life < p.max);
    for (const p of this.parts) {
      p.life++;
      if (p.home) {
        if (p.d > 0) { p.d--; continue; }
        const t = Math.min(1, (p.life - 0) / (p.max * .9)); const e = t * t * (3 - 2 * t);
        p.cx = p.cx == null ? p.x : p.cx; p.cy = p.cy == null ? p.y : p.cy;
        p.px = SG.lerp(p.cx, p.tx, e); p.py = SG.lerp(p.cy, p.ty, e) - Math.sin(e * Math.PI) * 80;
      } else {
        p.vx *= p.drag; p.vy = p.vy * p.drag + p.g; p.x += p.vx; p.y += p.vy; p.r += p.vr; p.px = p.x; p.py = p.y;
      }
      const a = Math.min(1, (p.max - p.life) / 25);
      c.globalAlpha = a; c.fillStyle = p.c;
      if (p.shape === 'dot') { c.beginPath(); c.arc(p.px, p.py, p.s / 2, 0, 7); c.fill(); }
      else if (p.shape === 'coin') { c.beginPath(); c.ellipse(p.px, p.py, p.s / 2 * Math.abs(Math.cos(p.life / 5)) + 1, p.s / 2, 0, 0, 7); c.fill(); c.strokeStyle = '#b77a00'; c.stroke(); }
      else { c.save(); c.translate(p.px, p.py); c.rotate(p.r); c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); c.restore(); }
    }
    c.globalAlpha = 1;
    if (this.parts.length) requestAnimationFrame(t => this.loop(t)); else { this.run = false; c.clearRect(0, 0, innerWidth, innerHeight); }
  }
};
SG.shake = (el = document.getElementById('app'), cls = 'shake') => {
  if (!el || S.set.fx === 'off') return; el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), 600);
};
SG.flash = (color = '#fff', ms = 400) => {
  if (S.set.fx === 'off') return; const f = document.createElement('div'); f.className = 'flash'; f.style.background = color; f.style.animationDuration = ms + 'ms';
  document.body.appendChild(f); setTimeout(() => f.remove(), ms + 50);
};
SG.animNum = (el, from, to, ms = 700, pre = '$') => {
  if (!el) return; const t0 = performance.now();
  const f = t => { const k = Math.min(1, (t - t0) / ms), e = 1 - Math.pow(1 - k, 3); el.textContent = pre + SG.fmt(from + (to - from) * e); if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
};

/* ================= состояние ================= */
const KEY = 'sysgen.save.v2';
const DEF = () => ({
  v: 2, money: 800, xp: 0, lvl: 1, nick: 'miron1126', created: Date.now(),
  inv: [], uid: 1, seen: {}, best: {}, streak: 0, notes: '',
  st: { opened: 0, earned: 0, spent: 0, sales: 0, plays: 0, perf: 0, near: 0, miss: 0, jack: 0, streakMax: 0, arcPlays: 0, arcEarned: 0, arcGood: 0, trades: 0, wheel: 0, wjack: 0, mines: 0, snakeBest: 0, cmds: 0, boots: 0, golds: 0, night: 0, accent: 0, hiSale: 0, konami: 0, call1126: 0, bestSale: 0, byR: { c: 0, u: 0, r: 0, e: 0, l: 0, s: 0 }, byG: {} },
  up: { slow: 0, wide: 0, magnet: 0, combo: 0, extra: 0, luck: 0, trader: 0, ssd: 0, analyst: 0 },
  ach: {}, free: {}, wheelT: 0, wheelPending: null, arc: { un: {}, best: {}, plays: {} },
  mk: { t: Date.now(), idx: { c: 1, u: 1, r: 1, e: 1, l: 1, s: 1 }, hist: { c: [], u: [], r: [], e: [], l: [], s: [] }, hype: null },
  bal: [], recent: [],
  set: { accent: '#1ba1e2', theme: 'dark', mono: 0, sound: true, vol: .7, music: false, vib: true, fx: 'full', confirm: true, fastReel: false, bg: '', hd: true, radioT: 0, live: 'aurora', gfx: SG.PLATFORM === 'android' ? 'low' : 'mid' },
  daily: { day: '', streak: 0, got: '', q: [], qd: {}, all: 0 },
  tut: 0
});
const merge = (d, s) => { for (const k in d) { if (s[k] === undefined || s[k] === null && d[k] !== null) s[k] = d[k]; else if (d[k] && typeof d[k] === 'object' && !Array.isArray(d[k]) && typeof s[k] === 'object' && !Array.isArray(s[k])) merge(d[k], s[k]); } return s; };
let S;
SG.load = () => {
  let s = null, n = null;
  try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  // копия сохранения в файле (EXE): берём более свежую
  try { if (NAT && NAT.save) n = JSON.parse(NAT.save); } catch (e) {}
  if (n && n.v === 2 && (!s || s.v !== 2 || (n.ts || 0) > (s.ts || 0))) s = n;
  S = SG.S = s && s.v === 2 ? merge(DEF(), s) : DEF();
  if (!s) migrateV1();
  // восстановление полей
  S.inv = S.inv.filter(x => SG.BYID[x.id]);
  if (!S.bal.length) S.bal.push([Date.now(), S.money]);
  return S;
};
function migrateV1() {
  let o = null; try { o = JSON.parse(localStorage.getItem('osdrop_v1')); } catch (e) {}
  if (!o || typeof o.money !== 'number') return;
  const v1id = n => n.toLowerCase().replace(/[^a-zа-я0-9]+/gi, '-');
  const map = {}; SG.ITEMS.forEach(i => map[v1id(i.name)] = i.id);
  S.money = Math.max(S.money, o.money);
  for (const k in (o.seen || {})) if (map[k]) S.seen[map[k]] = o.seen[k];
  (o.inv || []).forEach(e => { const id = map[e.id]; if (!id) return; const x = SG.newInst(id, 'r'); if (e.price != null) { x.val = e.price; x.m = e.mult || 1; } S.inv.push(x); });
  SG.migrated = true;
}
let saveT = null, natT = null, natJ = null;
// файл-копия сохранения в EXE: не чаще раза в 1,5 с
const natFlush = () => { clearTimeout(natT); natT = null; if (natJ == null || !window.sgSave) return; const j = natJ; natJ = null; try { window.sgSave(j).catch(() => {}); } catch (e) {} };
SG.save = () => { clearTimeout(saveT); saveT = setTimeout(SG.saveNow, 250); };
let frozen = false; // после сброса/импорта страница перезагружается — старое состояние больше не сохраняем
SG.saveNow = flush => {
  clearTimeout(saveT); if (frozen) return; S.ts = Date.now(); let j = null;
  try { j = JSON.stringify(S); localStorage.setItem(KEY, j); } catch (e) {}
  if (j && window.sgSave) { natJ = j; if (flush) natFlush(); else if (!natT) natT = setTimeout(natFlush, 1500); }
};
addEventListener('pagehide', () => SG.saveNow(true));
const natWrite = async j => { if (!window.sgSave) return; clearTimeout(natT); natT = null; natJ = null; try { await window.sgSave(j); } catch (e) {} };
SG.freshState = () => DEF();
SG.replaceSave = async json => { clearTimeout(saveT); frozen = true; try { localStorage.setItem(KEY, json); } catch (e) {} await natWrite(json); location.reload(); };
SG.reset = async () => { clearTimeout(saveT); frozen = true; try { localStorage.removeItem(KEY); localStorage.removeItem('osdrop_v1'); } catch (e) {} await natWrite(''); location.reload(); };
SG.exportSave = () => { SG.saveNow(true); return 'SG2:' + btoa(unescape(encodeURIComponent(JSON.stringify(S)))); };
SG.importSave = async code => {
  const t = String(code || '').replace(/\s+/g, ''); if (!t.startsWith('SG2:')) throw new Error('Это не код сохранения miron1126 TechVerse');
  let o = null; try { o = JSON.parse(decodeURIComponent(escape(atob(t.slice(4))))); } catch (e) {}
  if (!o || o.v !== 2) throw new Error('Код повреждён — скопируй его целиком');
  clearTimeout(saveT); frozen = true; o.ts = Date.now(); const j = JSON.stringify(o);
  localStorage.setItem(KEY, j); await natWrite(j); location.reload();
};

/* ================= экономика ================= */
SG.uniq = () => Object.keys(S.seen).filter(k => SG.BYID[k]).length;
SG.addMoney = (n, why) => {
  if (!n) return; S.money = Math.round(S.money + n);
  if (n > 0 && why !== 'refund') S.st.earned += n;
  const last = S.bal[S.bal.length - 1], t = Date.now();
  if (!last || t - last[0] > 20000) S.bal.push([t, S.money]); else last[1] = S.money;
  if (S.bal.length > 400) S.bal.splice(0, S.bal.length - 400);
  SG.emit('money', n); SG.checkAch(); SG.save();
};
SG.spend = n => { if (S.money < n) return false; S.money -= n; S.st.spent += n; const t = Date.now(), last = S.bal[S.bal.length - 1]; if (!last || t - last[0] > 20000) S.bal.push([t, S.money]); else last[1] = S.money; SG.emit('money', -n); SG.save(); return true; };
// до 100 уровня: каждый следующий уровень дороже на 50 XP (1→2: 200 XP, 99→100: 5100 XP)
SG.MAX_LVL = 100;
// множители слайдера: центр, рядом, мимо, джекпот (три центра)
SG.MUL = { p: 2.5, n: 1.5, m: 1, jack: 1.25 };
SG.xpNeed = l => 200 + 70 * l;
SG.TITLES = [[1, 'Новичок'], [3, 'Юзер'], [5, 'Продвинутый'], [8, 'Сисадмин'], [12, 'Инженер'], [16, 'Хакер'], [20, 'Архитектор ядра'], [25, 'Легенда'], [30, 'Создатель систем'], [40, 'Гуру прошивок'], [50, 'Повелитель ядер'], [60, 'Мастер загрузчиков'], [70, 'Хранитель архива'], [80, 'Архитектор миров'], [90, 'Бог битов'], [100, 'miron1126 TechVerse']];
SG.title = (l = S.lvl) => SG.TITLES.filter(t => l >= t[0]).pop()[1];
SG.addXP = n => {
  if (!n) return; S.xp += Math.round(n); const ups = [];
  while (S.lvl < SG.MAX_LVL && S.xp >= SG.xpNeed(S.lvl)) {
    S.xp -= SG.xpNeed(S.lvl); S.lvl++;
    const rw = { money: 400 + 110 * S.lvl, cases: [] };
    if (S.lvl % 5 === 0) rw.cases.push(S.lvl % 10 ? 'mini' : 'base');
    if (S.lvl % 25 === 0) rw.cases.push('prem');
    rw.cases.forEach(c => S.free[c] = (S.free[c] || 0) + 1);
    S.money += rw.money; SG.logTx && SG.logTx(rw.money, 'level'); ups.push({ lvl: S.lvl, rw });
  }
  if (S.lvl >= SG.MAX_LVL) S.xp = Math.min(S.xp, SG.xpNeed(S.lvl));
  SG.emit('xp', n); ups.forEach(u => SG.emit('level', u)); if (ups.length) SG.checkAch(); SG.save();
};
SG.newInst = (id, ed = 'r') => ({ u: S.uid++, id, ed, b: SG.randi(1000, 9999) + '.' + SG.randi(10, 999), t: Date.now() });
SG.baseVal = x => SG.RAR[SG.BYID[x.id].r].base * SG.ED[x.ed].m;

/* --- кейсы --- */
SG.casePool = c => c._pool || (c._pool = SG.ITEMS.filter(c.pool));
SG.effOdds = c => {
  const pool = SG.casePool(c), have = new Set(pool.map(i => i.r)), luck = S.up.luck, o = {}; let tot = 0;
  SG.ORDER.forEach(r => { if (c.odds[r] && have.has(r)) { const w = c.odds[r] * (1 + luck * .05 * SG.RAR[r].lvl); o[r] = w; tot += w; } });
  for (const r in o) o[r] = o[r] / tot * 100; return o;
};
SG.rollEdition = () => {
  const l = S.up.luck, w = [['r', 85], ['b', 10 * (1 + l * .1)], ['d', 4 * (1 + l * .15)], ['g', 1 * (1 + l * .3)]].map(x => ({ k: x[0], w: x[1] }));
  return w[SG.wpick(w)].k;
};
// гарантия: каждые 50 открытий без эпической и выше — эпическая; каждые 400 без легендарной — легендарная
SG.PITY = { e: 30, l: 150 };
SG.pityLeft = k => { const p = S.pity || {}; return SG.PITY[k] - (p[k] || 0); };
SG.rollFromCase = c => {
  const o = SG.effOdds(c), lv = r => SG.RAR[r].lvl; S.pity = S.pity || { e: 0, l: 0 };
  let arr = Object.keys(o).map(r => ({ r, w: o[r] })), forced = 0;
  if (o.l && S.pity.l >= SG.PITY.l - 1) { arr = arr.filter(x => lv(x.r) >= 4); forced = 4; }
  else if (o.e && S.pity.e >= SG.PITY.e - 1) { arr = arr.filter(x => lv(x.r) >= 3); forced = 3; }
  const r = arr[SG.wpick(arr)].r;
  if (o.e) S.pity.e = lv(r) >= 3 ? 0 : S.pity.e + 1;
  if (o.l) S.pity.l = lv(r) >= 4 ? 0 : S.pity.l + 1;
  if (forced) SG.lastForced = forced;
  const pool = SG.casePool(c).filter(i => i.r === r); return SG.pick(pool);
};
SG.caseLocked = c => S.lvl < c.lvl;
SG.canOpen = (c, n = 1) => !SG.caseLocked(c) && ((S.free[c.id] || 0) >= n || S.money >= c.price * n);
SG.registerDrop = (inst, how) => {
  const it = SG.BYID[inst.id];
  const isNew = !S.seen[it.id]; S.seen[it.id] = (S.seen[it.id] || 0) + 1;
  S.st.byR[it.r] = (S.st.byR[it.r] || 0) + 1; S.st.byG[it.g] = (S.st.byG[it.g] || 0) + 1;
  if (inst.ed === 'g') S.st.golds++;
  if (it.r === 's') S.st.secrets = (S.st.secrets || 0) + 1;
  S.inv.push(inst); S.recent.unshift(inst.id); S.recent = S.recent.slice(0, 12);
  inst.isNew = isNew; return isNew;
};
SG.openCase = (cid, opts = {}) => {
  const c = SG.CASE[cid]; if (!c || SG.caseLocked(c)) return null;
  let free = false;
  if ((S.free[cid] || 0) > 0) { S.free[cid]--; free = true; }
  else if (!SG.spend(c.price, 'case')) return null;
  const it = SG.rollFromCase(c), inst = SG.newInst(it.id, SG.rollEdition());
  SG.registerDrop(inst, 'case'); S.st.opened++;
  SG.addXP(Math.max(5, Math.round(c.price / 40)));
  SG.emit('inv'); SG.checkAch(); SG.save();
  return { inst, free };
};

/* --- слайдер --- */
SG.sliderCfg = inst => {
  const it = SG.BYID[inst.id], lv = SG.RAR[it.r].lvl, wide = 1 + S.up.wide * .12;
  return {
    perf: (10 - lv * 1.1) * wide, near: (15 - lv * 1.2) * wide,
    speed: a => (52 + lv * 14 + a * 10) * (1 - S.up.slow * .07),
    magnet: S.up.magnet, attempts: S.up.extra ? 4 : 3
  };
};
SG.hitKind = (pos, cfg) => { const d = Math.abs(pos - 50); return d <= cfg.perf / 2 ? 'p' : d <= cfg.perf / 2 + cfg.near ? 'n' : 'm'; };
SG.registerHit = k => {
  let m = 1;
  if (k === 'p') { S.streak++; S.st.perf++; S.st.streakMax = Math.max(S.st.streakMax, S.streak); m = SG.MUL.p + Math.min(S.streak - 1, 10) * (.04 + .03 * S.up.combo); }
  else if (k === 'n') { S.st.near++; m = SG.MUL.n; }
  else { S.st.miss++; S.streak = 0; m = 1; }
  SG.save(); return Math.round(m * 100) / 100;
};
SG.finishSlider = (inst, hits, ev) => {
  const counted = hits.slice().sort((a, b) => b.m - a.m).slice(0, 3);
  const avg = counted.reduce((s, h) => s + h.m, 0) / 3, jack = counted.length === 3 && counted.every(h => h.k === 'p');
  const bonus = SG.evBonus ? SG.evBonus(ev) : 0, evm = SG.eventMul ? SG.eventMul('val', inst) : 1;
  const mult = Math.round(avg * (jack ? SG.MUL.jack : 1) * (1 + bonus) * evm * 100) / 100;
  inst.m = mult; inst.ev = ev || 'slider'; inst.res = hits.map(h => h.k); inst.val = Math.round(SG.baseVal(inst) * mult);
  S.st.plays++; if (jack) S.st.jack++;
  SG.addXP((10 + hits.filter(h => h.k === 'p').length * 6 + (jack ? 30 : 0) + Math.round(bonus * 40)) * (SG.eventMul ? SG.eventMul('xp') : 1));
  SG.emit('inv'); SG.checkAch(); SG.save();
  return { mult, jack, val: inst.val, avg };
};

/* --- биржа --- */
SG.mkStep = (silent) => {
  const mk = S.mk;
  SG.ORDER.forEach(r => {
    const vol = r === 's' ? .07 : r === 'l' ? .055 : .04;
    let v = mk.idx[r]; v += (1 - v) * .07 + SG.gauss() * vol; v = SG.clamp(v, .6, 1.5); mk.idx[r] = Math.round(v * 1000) / 1000;
    mk.hist[r].push(mk.idx[r]); if (mk.hist[r].length > 96) mk.hist[r].shift();
  });
  const t = Date.now();
  if (mk.hype && t > mk.hype.until) { mk.hype = null; if (!silent) SG.emit('hypeEnd'); }
  if (!mk.hype && Math.random() < .07) { const g = SG.pick(SG.GROUPS)[0]; mk.hype = { g, m: Math.round(SG.rand(1.15, 1.45) * 100) / 100, until: t + SG.randi(4, 9) * 60000 }; if (!silent) SG.emit('hype', mk.hype); }
  mk.t = t; if (!silent) SG.emit('market'); SG.save();
};
SG.mkCatchUp = () => { const n = Math.min(96, Math.floor((Date.now() - S.mk.t) / 20000)); for (let i = 0; i < n; i++) SG.mkStep(true); if (!S.mk.hist.c.length) for (let i = 0; i < 40; i++) SG.mkStep(true); };
SG.forecast = r => { const v = S.mk.idx[r]; return v < .95 ? 1 : v > 1.05 ? -1 : 0; };

/* --- продажа --- */
SG.setBonus = () => SG.GROUPS.filter(g => SG.groupDone(g[0])).length * .02;
SG.saleMul = x => {
  const it = SG.BYID[x.id]; let m = S.mk.idx[it.r] * (1 + .04 * S.up.trader + SG.setBonus());
  if (S.mk.hype && S.mk.hype.g === it.g) m *= S.mk.hype.m; return m;
};
SG.price = x => Math.round((x.val != null ? x.val : SG.baseVal(x) * .5) * SG.saleMul(x));
SG.sell = (u, silent) => {
  const i = S.inv.findIndex(x => x.u === u); if (i < 0) return 0; const x = S.inv[i], p = SG.price(x), it = SG.BYID[x.id];
  S.inv.splice(i, 1); S.st.sales++; S.st.bestSale = Math.max(S.st.bestSale, p); S.best[x.id] = Math.max(S.best[x.id] || 0, p);
  if (S.mk.idx[it.r] >= 1.4 && x.val != null) S.st.hiSale++;
  SG.addXP(Math.min(60, Math.round(p / 120)));
  SG.addMoney(p, 'sale'); if (!silent) SG.emit('inv'); return p;
};
SG.sellMany = list => { let sum = 0; list.forEach(x => sum += SG.sell(x.u, true)); SG.emit('inv'); return sum; };

/* --- контракт --- */
SG.tradeUp = uids => {
  const xs = uids.map(u => S.inv.find(x => x.u === u)).filter(Boolean); if (xs.length !== 5) return null;
  const r = SG.BYID[xs[0].id].r; if (r === 's' || xs.some(x => SG.BYID[x.id].r !== r)) return null;
  const nr = SG.ORDER[SG.ORDER.indexOf(r) + 1];
  S.inv = S.inv.filter(x => !uids.includes(x.u));
  const ed = xs.some(x => x.ed === 'g') && Math.random() < .25 ? 'g' : SG.rollEdition();
  const inst = SG.newInst(SG.pick(SG.POOL[nr]).id, ed);
  SG.registerDrop(inst, 'trade'); S.st.trades++; SG.addXP(40 + SG.RAR[nr].lvl * 20);
  SG.emit('inv'); SG.checkAch(); SG.save(); return inst;
};

/* --- улучшения --- */
SG.upCost = id => { const u = SG.UPGM[id]; return S.up[id] >= u.max ? null : u.cost[S.up[id]]; };
SG.buyUp = id => { const c = SG.upCost(id); if (c == null || !SG.spend(c, 'up')) return false; S.up[id]++; SG.addXP(25 + S.up[id] * 15); SG.emit('up', id); SG.checkAch(); SG.save(); return true; };

/* --- колесо --- */
SG.wheelLeft = () => Math.max(0, S.wheelT + SG.WHEEL_CD - Date.now());
SG.spinWheel = () => {
  if (SG.wheelLeft() > 0 || S.wheelPending != null) return null;
  const i = SG.wpick(SG.WHEEL); S.wheelPending = i; S.wheelT = Date.now(); SG.saveNow(); return i;
};
SG.applyWheel = () => {
  const i = S.wheelPending; if (i == null) return null; const p = SG.WHEEL[i]; S.wheelPending = null; S.st.wheel++;
  if (p.jack) S.st.wjack++;
  if (p.t === 'money') SG.addMoney(p.v, 'wheel'); else if (p.t === 'xp') SG.addXP(p.v); else if (p.t === 'case') S.free[p.c] = (S.free[p.c] || 0) + 1;
  SG.checkAch(); SG.save(); SG.emit('wheel', p); return p;
};

/* --- коллекция --- */
SG.groupItems = g => SG.ITEMS.filter(i => i.g === g);
SG.groupDone = g => SG.groupItems(g).every(i => S.seen[i.id]);

/* ================= достижения ================= */
// награды за достижения — умеренные, чтобы не ломать экономику
const A = (id, n, d, g, m, x, test, prog) => ({ id, n, d, g, m: Math.round(m * .3 / 10) * 10, x, test, prog });
const P = (k, n) => S => [Math.min(k(S), n), n];
SG.ACH = [
  A('first', 'Первый шаг', 'Открой первый кейс', 'box', 100, 20, S => S.st.opened >= 1),
  A('open50', 'Распаковщик', 'Открой 50 кейсов', 'box', 1000, 100, S => S.st.opened >= 50, P(S => S.st.opened, 50)),
  A('open500', 'Конвейер', 'Открой 500 кейсов', 'box', 12000, 600, S => S.st.opened >= 500, P(S => S.st.opened, 500)),
  A('col10', 'Коллекционер', 'Собери 10 разных систем', 'grid', 300, 50, () => SG.uniq() >= 10, P(() => SG.uniq(), 10)),
  A('col100', 'Музейщик', 'Собери 100 разных систем', 'grid', 5000, 300, () => SG.uniq() >= 100, P(() => SG.uniq(), 100)),
  A('col250', 'Архивариус', 'Собери 250 разных систем', 'grid', 25000, 900, () => SG.uniq() >= 250, P(() => SG.uniq(), 250)),
  A('colall', 'Все системы мира', 'Собери вообще все системы', 'crown', 250000, 5000, () => SG.uniq() >= SG.ITEMS.length, P(() => SG.uniq(), SG.ITEMS.length)),
  A('group', 'Полная серия', 'Собери все системы одной группы', 'grid', 8000, 400, () => SG.GROUPS.some(g => SG.groupDone(g[0]))),
  A('epic', 'Эпично!', 'Получи эпическую систему', 'gem', 300, 50, S => S.st.byR.e >= 1),
  A('leg', 'Легенда', 'Получи легендарную систему', 'gem', 1500, 150, S => S.st.byR.l >= 1),
  A('secret', 'Секрет раскрыт', 'Получи секретную систему', 'question', 5000, 400, S => S.st.byR.s >= 1),
  A('allsecret', 'Хранитель тайн', 'Собери все секретные системы', 'question', 50000, 2000, S => SG.POOL.s.every(i => S.seen[i.id]), P(S => SG.POOL.s.filter(i => S.seen[i.id]).length, SG.POOL.s.length)),
  A('gold', 'Золотая сборка', 'Получи золотое издание', 'star', 2000, 200, S => S.st.golds >= 1),
  A('perfect', 'Снайпер', 'Попади в центр слайдера', 'target', 100, 20, S => S.st.perf >= 1),
  A('jack', 'Хет-трик', 'Три идеальных попадания за одну игру', 'target', 1000, 150, S => S.st.jack >= 1),
  A('streak10', 'В ударе', 'Серия из 10 идеальных попаданий подряд', 'fire', 5000, 400, S => S.st.streakMax >= 10, P(S => S.st.streakMax, 10)),
  A('play100', 'Тестировщик', 'Оцени 100 систем в слайдере', 'slider', 3000, 300, S => S.st.plays >= 100, P(S => S.st.plays, 100)),
  A('sell100', 'Торговец', 'Продай 100 систем', 'coin', 2000, 200, S => S.st.sales >= 100, P(S => S.st.sales, 100)),
  A('rich', 'Богач', 'Накопи $100 000 на балансе', 'coin', 5000, 300, S => S.money >= 100000, P(S => S.money, 100000)),
  A('million', 'Миллионер', 'Заработай $1 000 000 за всё время', 'coin', 50000, 2000, S => S.st.earned >= 1e6, P(S => S.st.earned, 1e6)),
  A('market', 'Биржевой гений', 'Продай оценённую систему при курсе ×1,4 и выше', 'chart', 3000, 300, S => S.st.hiSale >= 1),
  A('trade', 'Контрактник', 'Подпиши 5 контрактов', 'contract', 2000, 200, S => S.st.trades >= 5, P(S => S.st.trades, 5)),
  A('wheel', 'Счастливчик', 'Покрути колесо удачи 10 раз', 'wheel', 1500, 150, S => S.st.wheel >= 10, P(S => S.st.wheel, 10)),
  A('wjack', 'Джекпот!', 'Выиграй джекпот на колесе', 'wheel', 0, 500, S => S.st.wjack >= 1),
  A('up', 'Апгрейд', 'Купи первое улучшение', 'up', 200, 50, S => Object.keys(S.up).some(k => S.up[k] > 0)),
  A('upmax', 'Максимум', 'Прокачай любое улучшение до предела', 'up', 10000, 500, S => SG.UPG.some(u => S.up[u.id] >= u.max)),
  A('lvl10', 'Опытный', 'Достигни 10 уровня', 'level', 3000, 0, S => S.lvl >= 10, P(S => S.lvl, 10)),
  A('lvl25', 'Ветеран', 'Достигни 25 уровня', 'level', 20000, 0, S => S.lvl >= 25, P(S => S.lvl, 25)),
  A('lvl50', 'Полсотни', 'Достигни 50 уровня', 'level', 60000, 0, S => S.lvl >= 50, P(S => S.lvl, 50)),
  A('lvl100', 'miron1126 TechVerse', 'Достигни 100 уровня', 'crown', 300000, 0, S => S.lvl >= 100, P(S => S.lvl, 100)),
  A('arc1', 'Игровой автомат', 'Сыграй в любую игру аркады', 'dice', 500, 50, S => S.st.arcPlays >= 1),
  A('arcgood', 'Рекордсмен', 'Набери в игре аркады максимальную награду', 'target', 3000, 300, S => S.st.arcGood >= 1),
  A('arcall', 'Все автоматы', 'Открой все 10 игр аркады', 'dice', 50000, 2000, S => SG.ARC && SG.ARC.every(g => SG.arcOpen(g)), P(S => SG.ARC ? SG.ARC.filter(g => SG.arcOpen(g)).length : 0, 10)),
  A('boots', 'Админ', 'Запусти 50 систем', 'power', 2000, 200, S => S.st.boots >= 50, P(S => S.st.boots, 50)),
  A('mines', 'Сапёр', 'Выиграй в сапёра внутри любой системы', 'mine', 500, 100, S => S.st.mines >= 1),
  A('snake', 'Змеелов', 'Набери 20 очков в змейке', 'snake', 800, 100, S => S.st.snakeBest >= 20, P(S => S.st.snakeBest, 20)),
  A('term', 'Хакер', 'Введи 25 команд в терминале', 'term', 700, 100, S => S.st.cmds >= 25, P(S => S.st.cmds, 25)),
  A('night', 'Ночная смена', 'Поиграй между 0:00 и 5:00', 'moon', 500, 100, S => S.st.night >= 1),
  A('accent', 'Дизайнер', 'Смени цвет акцента в настройках', 'brush', 100, 20, S => S.st.accent >= 1),
  A('konami', 'Старая школа', 'Введи легендарный код ↑↑↓↓←→←→BA', 'question', 1126, 112, S => S.st.konami >= 1),
  A('call', 'Алло?', 'Набери секретный номер в «Телефоне»', 'phone', 1126, 100, S => S.st.call1126 >= 1)
];
SG.checkAch = () => {
  if (!S) return;
  for (const a of SG.ACH) {
    if (S.ach[a.id]) continue;
    let ok = false; try { ok = a.test(S); } catch (e) {}
    if (ok) { S.ach[a.id] = Date.now(); if (a.m) { S.money += a.m; S.st.earned += a.m; SG.logTx && SG.logTx(a.m, 'ach'); } if (a.x) S.xp += a.x; SG.emit('ach', a); }
  }
};

/* ================= прочее ================= */
// секретный код
(() => {
  const code = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']; let i = 0;
  addEventListener('keydown', e => {
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key; i = k === code[i] ? i + 1 : (k === code[0] ? 1 : 0);
    if (i === code.length) { i = 0; if (!S.st.konami) { S.st.konami = 1; SG.checkAch(); SG.save(); } SG.emit('konami'); }
  });
})();
// назад (Esc, кнопка «Назад» Android)
SG.backStack = [];
SG.pushBack = f => { SG.backStack.push(f); return () => { const i = SG.backStack.lastIndexOf(f); if (i >= 0) SG.backStack.splice(i, 1); }; };
SG.back = () => { const f = SG.backStack[SG.backStack.length - 1]; if (f) { return f() !== false; } return false; };
addEventListener('keydown', e => { if (e.key === 'Escape' && !e.defaultPrevented) { SG.back(); } });
// ночная смена
SG.nightCheck = () => { const h = new Date().getHours(); if (h < 5 && !S.st.night) { S.st.night = 1; SG.checkAch(); SG.save(); } };

})(window.SG);
