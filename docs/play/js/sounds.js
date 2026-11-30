/* miron1126 TechVerse — звуки систем 4.0: FM-электропиано, колокола, струнные пэды, стерео и длинная
 * реверберация. Мелодии свои — по характеру близки к эпохам (тембр, гармония, длина, «воздух»),
 * но не повторяют записи оригинальных звуков. */
'use strict';
(function (SG) {
const Snd = SG.snd, X = SG.sysSnd, S = () => SG.S;

// стерео-реверберация с предзадержкой
X.bus = function () {
  const c = Snd.ctx; if (!c) return null;
  if (!this.rev || this.rev.context !== c) {
    const len = Math.floor(c.sampleRate * 3.4), b = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let lp = 0; for (let i = 0; i < len; i++) { const n = Math.random() * 2 - 1; lp = lp * .55 + n * .45; d[i] = lp * Math.pow(1 - i / len, 2.2) * (i < c.sampleRate * .012 ? i / (c.sampleRate * .012) : 1); } }
    const cv = c.createConvolver(); cv.buffer = b; const pre = c.createDelay(.2); pre.delayTime.value = .025;
    const g = c.createGain(); g.gain.value = 1.1; pre.connect(cv); cv.connect(g); g.connect(Snd.master); this.rev = pre;
  }
  return this.rev;
};
const out = (g, o) => { // выход ноты: панорама + сухой сигнал + посыл в реверберацию
  const c = Snd.ctx; let node = g;
  if (o.pan && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = o.pan; g.connect(p); node = p; }
  if (!X.boost || X.boost.context !== c) { X.boost = c.createGain(); X.boost.gain.value = 2.2; X.boost.connect(Snd.master); }
  node.connect(X.boost); const r = X.bus(); if (r && o.wet !== 0) { const w = c.createGain(); w.gain.value = o.wet == null ? .5 : o.wet; node.connect(w); w.connect(r); }
};
// FM-нота: несущая + модулятор с затухающим индексом (электропиано, колокол, маримба)
X.fm = function (f, o = {}) {
  if (!Snd.ok()) return; const c = Snd.ctx, t = c.currentTime + (o.at || 0), d = o.d || 1.6, v = o.v || .05;
  const car = c.createOscillator(), mod = c.createOscillator(), mg = c.createGain(), g = c.createGain();
  car.frequency.value = f; mod.frequency.value = f * (o.ratio || 1);
  const idx = (o.index || 2) * f; mg.gain.setValueAtTime(idx, t); mg.gain.exponentialRampToValueAtTime(Math.max(1, idx * (o.indexEnd || .08)), t + d * (o.bright || .5));
  mod.connect(mg); mg.connect(car.frequency); car.connect(g);
  g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + (o.a || .004)); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  out(g, o); car.start(t); mod.start(t); car.stop(t + d + .05); mod.stop(t + d + .05);
  if (o.tine) { const tn = c.createOscillator(), tg = c.createGain(); tn.frequency.value = f * 14; tg.gain.setValueAtTime(v * .15, t); tg.gain.exponentialRampToValueAtTime(.0001, t + .06); tn.connect(tg); out(tg, o); tn.start(t); tn.stop(t + .08); }
};
X.ep = function (f, at = 0, v = .05, d = 2.4, pan = 0) { this.fm(f, { at, v, d, ratio: 1, index: 1.6, bright: .35, pan, tine: 1, wet: .55 }); this.fm(f * 2, { at, v: v * .18, d: d * .6, ratio: 1, index: .6, pan, wet: .5 }); };
X.fbell = function (f, at = 0, v = .04, d = 3, pan = 0) { this.fm(f, { at, v, d, ratio: 3.5, index: 2.4, bright: .6, pan, wet: .65 }); };
X.marimba = function (f, at = 0, v = .06, pan = 0) { this.fm(f, { at, v, d: .6, ratio: 4, index: 1.2, bright: .15, pan, wet: .35 }); };
// струнный/хоровой пэд: много расстроенных пил, медленная атака, движущийся фильтр
X.strings = function (fs, at = 0, o = {}) {
  if (!Snd.ok()) return; const c = Snd.ctx, t0 = c.currentTime + at, d = o.d || 4, a = o.a || 1.2, v = o.v || .014;
  fs.forEach((f, i) => {
    const fl = c.createBiquadFilter(), g = c.createGain(); fl.type = 'lowpass'; fl.Q.value = .8;
    fl.frequency.setValueAtTime(o.cut || 500, t0); fl.frequency.linearRampToValueAtTime(o.cut2 || 2400, t0 + a * 1.4); fl.frequency.linearRampToValueAtTime((o.cut || 500) * 1.2, t0 + d);
    g.gain.setValueAtTime(.0001, t0); g.gain.exponentialRampToValueAtTime(v, t0 + a); g.gain.setValueAtTime(v, t0 + d * .6); g.gain.exponentialRampToValueAtTime(.0001, t0 + d);
    [-11, -4, 4, 11].forEach(dc => { const os = c.createOscillator(); os.type = 'sawtooth'; os.frequency.value = f; os.detune.value = dc + (Math.random() - .5) * 4; os.connect(fl); os.start(t0); os.stop(t0 + d + .1); });
    fl.connect(g); out(g, { pan: (i / Math.max(1, fs.length - 1) - .5) * .7, wet: o.wet == null ? .6 : o.wet });
  });
};
X.sub = function (f, at = 0, d = 3, v = .07) { this.note(f, { at, d, v, a: .25, cut: 220, wet: .2 }); };
X.whoosh = function (at = 0, d = 1.2, v = .05, f1 = 400, f2 = 5000) {
  if (!Snd.ok()) return; const c = Snd.ctx, t = c.currentTime + at, n = Math.floor(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), ch = b.getChannelData(0);
  for (let i = 0; i < n; i++) ch[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = b; const f = c.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(f2, t + d * .8);
  const g = c.createGain(); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d * .55); g.gain.exponentialRampToValueAtTime(.0001, t + d);
  s.connect(f); f.connect(g); out(g, { wet: .6 }); s.start(t);
};
// шум дисковода: двигатель + шаги головки
X.floppy = function (at = 0) {
  if (!Snd.ok()) return; this.note(60, { at, d: 1.6, v: .025, type: 'sawtooth', cut: 180, wet: 0 });
  for (let i = 0; i < 14; i++) Snd.noise(.012, .09, 1400 + Math.random() * 600, at + .15 + i * (.045 + Math.random() * .04), 3);
};
const H = X.hz;

Object.assign(X.TUNES, {
  dos() { this.beep(1000, 0, .2); X.floppy(.35); Snd.noise(.4, .02, 120, .3, .5, 'lowpass'); },
  win3() { this.strings([60, 64, 67, 72].map(H), 0, { d: 2.2, a: .08, v: .012, cut: 1600, cut2: 3000 }); [72, 76, 79, 84].forEach((n, i) => this.marimba(H(n), .05 + i * .12, .05, (i - 1.5) * .3)); },
  win95() { // эмбиент: медленный рассвет струнных, восходящие колокола, бас
    this.strings([51, 58, 62, 65, 70].map(H), 0, { d: 6, a: 2.2, v: .011, cut: 400, cut2: 2800 }); this.sub(H(39), 0, 6, .07);
    [70, 74, 77, 82, 86].forEach((n, i) => this.fbell(H(n), 1.6 + i * .32, .028, 3.4, (i - 2) * .3));
    this.whoosh(.2, 2.6, .025, 300, 2200); this.ep(H(63), 3.4, .035, 3, -.2); this.ep(H(70), 3.42, .03, 3, .2);
  },
  win2k() { this.strings([55, 62, 67, 71, 74].map(H), 0, { d: 4.2, a: 1, v: .012, cut: 700, cut2: 3200 }); this.sub(H(43), 0, 4); [67, 71, 74, 79, 83].forEach((n, i) => this.fbell(H(n), .6 + i * .22, .026, 2.6, (i - 2) * .25)); },
  winxp() { // тёплый пэд, электропиано по нотам аккорда, мягкий бас, «вздох»
    this.whoosh(0, 1.4, .03, 600, 4000); this.strings([50, 57, 62, 66, 69].map(H), 0, { d: 4.2, a: .9, v: .012, cut: 800, cut2: 3000 }); this.sub(H(38), .1, 4);
    [62, 66, 69, 74].forEach((n, i) => this.ep(H(n), .25 + i * .34, .045, 3, (i - 1.5) * .35)); this.fbell(H(86), 1.6, .02, 3, .4);
  },
  win7() { this.whoosh(0, 1, .03, 800, 6000); [64, 68, 71, 75, 76].forEach((n, i) => this.ep(H(n), .1 + i * .09, .04, 2.6, (i - 2) * .3)); this.strings([52, 59, 64, 68].map(H), .1, { d: 3.4, a: .7, v: .011, cut: 900 }); this.sub(H(40), .1, 3.4); },
  win8() { this.whoosh(0, .7, .035, 1500, 7000); this.ep(H(76), .15, .045, 2); this.ep(H(83), .3, .04, 2.2, .2); },
  win10() { [69, 76, 81, 85].forEach((n, i) => this.ep(H(n), i * .045, .04, 2.2, (i - 1.5) * .3)); this.sub(H(45), 0, 2.2, .05); },
  win11() { this.strings([57, 64, 69, 73].map(H), 0, { d: 2.8, a: .35, v: .01, cut: 1200, cut2: 2600 }); [73, 76, 81].forEach((n, i) => this.ep(H(n), .12 + i * .2, .04, 2.4, (i - 1) * .35)); this.fbell(H(88), .55, .018, 2.4); },
  mac68k() { [60, 64, 67, 72].forEach(n => this.note(H(n), { type: 'square', d: 1.4, v: .022, a: .004, cut: 2600, cut2: 900, wet: .3 })); this.note(H(48), { type: 'triangle', d: 1.4, v: .05, a: .004, wet: .2 }); },
  mac() { // мощный аккорд: расстроенные пилы + суббас, закрывающийся фильтр, длинный хвост
    [42, 54, 58, 61, 66, 70].forEach((n, i) => this.note(H(n), { type: 'sawtooth', det: [-9, -3, 3, 9], d: 4.6, v: .018, a: .015, cut: 3400, cut2: 380, wet: .7, pan: (i - 2.5) * .12 }));
    this.note(H(30), { d: 4.2, v: .09, a: .02, cut: 260, wet: .2 }); this.note(H(42), { type: 'triangle', d: 4, v: .04, a: .01, cut: 900, wet: .3 });
  },
  ios() { this.fbell(H(84), 0, .02, 1.2); },
  android() { this.whoosh(0, .9, .03, 200, 3000); this.note(H(48), { slide: 4, d: .7, v: .04, type: 'sawtooth', det: [-6, 6], cut: 800, cut2: 5000, a: .25 }); [72, 79, 84].forEach((n, i) => this.marimba(H(n), .65 + i * .1, .05, (i - 1) * .4)); },
  samsung() { this.whoosh(0, 1.1, .03, 1200, 7000); [76, 81, 85, 88, 93].forEach((n, i) => this.fbell(H(n), .25 + i * .12, .028, 2.2, (i - 2) * .3)); this.strings([64, 69, 73].map(H), .2, { d: 2.6, a: .4, v: .009, cut: 1500 }); },
  xiaomi() { this.marimba(H(79), 0, .06); this.marimba(H(86), .13, .06, .3); this.ep(H(91), .26, .025, 1.2, -.2); },
  huawei() { [72, 76, 79, 84].forEach((n, i) => this.ep(H(n), i * .18, .04, 1.8, (i - 1.5) * .3)); this.whoosh(.4, 1.4, .02, 500, 3000); },
  droid(H2, r) { const base = 60 + Math.floor(r() * 7), sc = [0, 4, 7, 11, 12, 16]; for (let i = 0; i < 4; i++) this.ep(H(base + sc[Math.floor(r() * sc.length)]), i * (.1 + r() * .06), .04, 1.6, (i - 1.5) * .3); },
  ubuntu() { // барабаны и маримба — «африканское» настроение
    [[0, 45], [.26, 45], [.4, 52], [.66, 45], [.8, 48], [1.06, 40], [1.2, 45]].forEach(([t, n]) => this.tom(H(n), t, .24));
    [.13, .53, .93].forEach(t => Snd.noise(.06, .05, 5000, t, 1.2, 'highpass'));
    [76, 79, 81, 84, 81].forEach((n, i) => this.marimba(H(n), 1.3 + i * .15, .055, (i - 2) * .25));
  },
  linux() { [64, 71, 76].forEach((n, i) => this.ep(H(n), i * .15, .035, 2, (i - 1) * .3)); },
  wm() { [76, 79, 84].forEach((n, i) => this.fbell(H(n), i * .12, .03, 1.6, (i - 1) * .3)); },
  wp() { this.whoosh(0, .35, .04, 2000, 8000); this.marimba(H(88), .08, .04); },
  beos() { [79, 74, 79, 86].forEach((n, i) => this.fbell(H(n), i * .2, .03, 1.8)); },
  next() { this.strings([57, 64, 69, 73].map(H), 0, { d: 3, a: .2, v: .012, cut: 1400 }); this.fbell(H(81), .2, .025, 2.6); },
  tv() { this.note(H(31), { d: 1.6, v: .1, a: .3, cut: 260, slide: 1.6 }); this.whoosh(.2, 1.4, .03, 300, 4000); this.strings([60, 67, 72, 76].map(H), .8, { d: 2.4, a: .3, v: .011, cut: 1400 }); },
  watch() { Snd.noise(.025, .08, 5000); this.fbell(H(91), .04, .02, .8); },
  xr() { this.strings([60, 67, 74, 79].map(H), 0, { d: 3.4, a: 1.1, v: .011, cut: 900, cut2: 3000 }); this.fbell(H(91), 1.2, .02, 3, -.4); this.fbell(H(98), 1.5, .016, 3, .4); }
});

// уведомления и выключение — тоже живее
const notify0 = X.notify.bind(X), shut0 = X.shutdown.bind(X);
X.notify = function (ses) {
  Snd.init(); const f = this.fam(ses);
  if (/^win(7|8|10|11)/.test(f)) { this.ep(H(81), 0, .04, 1.2, -.2); this.ep(H(88), .09, .035, 1.4, .2); return; }
  if (f === 'ios') { [88, 84, 91].forEach((n, i) => this.marimba(H(n), i * .09, .04, (i - 1) * .3)); return; }
  if (['android', 'samsung', 'xiaomi', 'huawei', 'droid'].includes(f)) { this.marimba(H(79), 0, .05); this.marimba(H(86), .11, .045, .3); return; }
  notify0(ses);
};
X.shutdown = function (ses) {
  Snd.init(); const f = this.fam(ses);
  if (f === 'winxp') { this.strings([62, 57, 50].map(H), 0, { d: 2.6, a: .3, v: .011, cut: 1200, cut2: 600 }); [74, 69, 62, 57].forEach((n, i) => this.ep(H(n), i * .24, .04, 2, (1.5 - i) * .3)); return; }
  if (f === 'win7' || f === 'win10' || f === 'win11') { [76, 71, 64].forEach((n, i) => this.ep(H(n), i * .16, .035, 1.8)); return; }
  if (f === 'win95' || f === 'win2k') { this.strings([63, 58, 55, 51].map(H), 0, { d: 2.6, a: .3, v: .012, cut: 1500, cut2: 500 }); return; }
  shut0(ses);
};
})(window.SG);
