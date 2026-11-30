/* miron1126 TechVerse — движок систем: устройство, загрузка, вход, рабочие столы ПК */
'use strict';
(function (SG) {
const { $, $$, esc } = SG;
const OS = SG.OS = {};
const PAR = OS.PAR = {};
let S, cur = null;
const el = h => SG.ui.el(h);
const DEAD = { dead: 1 };
OS.cur = () => cur;

/* ================= запуск ================= */
OS.launch = inst => {
  S = SG.S; if (cur) OS.close(true);
  const it = SG.BYID[inst.id]; if (!it || (!inst.guest && !S.inv.includes(inst))) return;
  const sk = it.skin, rr = SG.RAR[it.r];
  inst.isNew = false;
  const ses = cur = { inst, it, sk, timers: [], cleanups: [], keys: [], wp: 0, k: 1 };
  if (!inst.guest) { S.st.boots++; SG.checkAch(); SG.save(); }
  const ov = el(`<div class="os-ov">
    <div class="os-top"><span class="chip" style="--rc:${rr.col}">${rr.n}</span>${SG.ui.edChip(inst.ed)}<b class="os-name">${esc(it.name)}</b><span class="os-val"></span><span class="grow"></span>
      ${SG.PLATFORM !== 'android' ? `<button class="os-b" data-os="full" title="Во весь экран">${SG.ico('monitor', 18)}</button>` : ''}
      <button class="os-b pw" data-os="power">${SG.ico('power', 18)}<span>Выключить</span></button></div>
    <div class="os-stage"><div class="os-dev"></div></div><div class="os-hint"></div></div>`);
  document.body.appendChild(ov); ses.ov = ov;
  $('[data-os=power]', ov).onclick = () => OS.askOff();
  const fb = $('[data-os=full]', ov); if (fb) fb.onclick = () => SG.ui.fullscreen();
  buildDevice(ses);
  ses.unback = SG.pushBack(() => { if (ses.back && ses.back()) return true; OS.askOff(); return true; });
  const onKey = e => { if (cur !== ses) return; ses.keys.slice().reverse().some(f => f(e) === true); };
  document.addEventListener('keydown', onKey); ses.cleanups.push(() => document.removeEventListener('keydown', onKey));
  const onRs = () => ses.fit(); addEventListener('resize', onRs); ses.cleanups.push(() => removeEventListener('resize', onRs));
  OS.updHint();
  run(ses);
};
OS.askOff = async () => {
  const ses = cur; if (!ses) return;
  if (ses.busy && !(await SG.ui.confirm('Выключить систему?', 'Слайдер ещё не доигран — результат не сохранится, система останется несыгранной.', 'Выключить'))) return;
  OS.shutdown();
};
OS.shutdown = async () => {
  const ses = cur; if (!ses || ses.off) return; ses.off = 1; SG.sysSnd.shutdown(ses);
  const scr = ses.scr; if (scr) { const sh = el(`<div class="osoff"><div class="ld-dots">${'<i></i>'.repeat(5)}</div><div>Завершение работы…</div></div>`); scr.appendChild(sh); }
  await SG.sleep(S.up.ssd ? 350 : 900); if (cur === ses) OS.close();
};
OS.close = () => {
  const ses = cur; if (!ses || ses.closed) return; ses.closed = 1; cur = null;
  ses.timers.forEach(t => { clearInterval(t); clearTimeout(t); }); ses.cleanups.forEach(f => { try { f(); } catch (e) {} });
  if (ses.wm) ses.wm.wins.slice().forEach(w => { try { w.cleanup && w.cleanup(); } catch (e) {} });
  if (ses.appClean) try { ses.appClean(); } catch (e) {}
  ses.unback && ses.unback(); ses.ov.classList.add('out'); setTimeout(() => ses.ov.remove(), 250);
  SG.ui.refresh(); SG.ui.tutorial();
};
OS.updHint = () => {
  const ses = cur; if (!ses) return; const x = ses.inst, h = $('.os-hint', ses.ov), v = $('.os-val', ses.ov);
  if (x.guest) { h.innerHTML = x.hint || ''; v.textContent = x.tag || ''; return; }
  if (!S.inv.includes(x)) { h.innerHTML = 'Система продана — можно выключать'; v.textContent = ''; return; }
  if (x.val != null) { h.innerHTML = `Оценена: <b>×${x.m}</b> · стоимость <b>${SG.money(x.val)}</b> · продажа сейчас <b>${SG.money(SG.price(x))}</b>`; v.textContent = SG.money(SG.price(x)); }
  else { h.innerHTML = `Найди приложение <b>«Слайдер»</b> ${SG.ico('slider', 16)} и оцени систему · база ${SG.money(SG.baseVal(x))}${['pc', 'tv', 'tablet', 'xr'].includes(ses.it.dev) && innerWidth < innerHeight && innerWidth < 700 ? '<br>Совет: поверни телефон горизонтально' : ''}`; v.textContent = ''; }
};
OS.valued = () => { OS.updHint(); };
OS.guestHTML = () => `<div class="sl-done">${SG.ico('chip', 40)}<h3>Это твой собранный ПК</h3><p>Система загружена с носителя в Мире сборки ПК. Оценщики работают только в Мире систем, а здесь можно просто посидеть в системе: открыть приложения, поиграть, послушать звуки.</p></div>`;
const tick = (ses, fn, ms) => { fn(); const t = setInterval(() => { if (cur === ses) fn(); }, ms); ses.timers.push(t); };
OS.tick = tick;
const chk = ses => { if (cur !== ses) throw DEAD; };
const wait = (ses, ms) => new Promise(res => { const t = setTimeout(res, ms * (S.up.ssd ? .2 : 1)); ses.skip = () => { clearTimeout(t); res(); }; }).then(() => chk(ses));
OS.wait = wait; OS.chk = chk;

/* ================= устройство ================= */
function buildDevice(ses) {
  const { it, sk } = ses, d = $('.os-dev', ses.ov), st = $('.os-stage', ses.ov);
  const aw = st.clientWidth, ah = st.clientHeight;
  let dev = sk.p === 'feature' ? 'feat' : it.dev, w, h;
  if (dev === 'pc') [w, h] = (aw < 760 || ah < 470) ? [800, 500] : [1024, 640];
  else if (dev === 'tablet') [w, h] = [1024, 700];
  else if (dev === 'phone') [w, h] = [380, 800];
  else if (dev === 'watch') [w, h] = sk.shape === 'round' ? [260, 260] : [230, 280];
  else if (dev === 'tv') [w, h] = [1280, 720];
  else if (dev === 'xr') [w, h] = [1200, 720];
  else[w, h] = ({ keypad: [240, 320], qwerty: [320, 240], pda: [240, 320], wheel: [320, 240] })[sk.body] || [240, 320];
  if (sk.ui === 'palm') [w, h] = [300, 300];
  ses.W = w; ses.H = h; ses.dev = dev;
  d.className = `os-dev d-${dev} hw-${sk.hw || 'x'} ${sk.crt ? 'crt' : ''} ${sk.body ? 'body-' + sk.body : ''} ${sk.shape === 'round' ? 'round' : ''} ui-${sk.ui || ''}`;
  let extra = '';
  if (dev === 'phone') {
    if (sk.hw === 'home') extra = '<div class="hwrow"><button class="hwb hw-home" data-hw="home"></button></div>';
    else if (sk.hw === 'mback') extra = '<div class="hwrow"><button class="hwb hw-pill" data-hw="home"></button></div>';
    else if (sk.hw === 'keys') extra = `<div class="hwrow keys"><button class="hwb" data-hw="menu">${SG.ico('menu', 16)}</button><button class="hwb" data-hw="home">${SG.ico('home', 16)}</button><button class="hwb" data-hw="back">${SG.ico('back', 16)}</button><button class="hwb" data-hw="search">${SG.ico('search', 16)}</button></div>`;
    else if (sk.hw === 'menu') extra = `<div class="hwrow"><button class="hwb hw-menu" data-hw="home">${SG.ico('menu', 14)}</button></div>`;
  }
  if (dev === 'phone' && sk.p === 'wp') extra = `<div class="hwrow keys wpk"><button class="hwb" data-hw="back">${SG.ico('back', 16)}</button><button class="hwb" data-hw="home">${SG.ico('sparkle', 16)}</button><button class="hwb" data-hw="search">${SG.ico('search', 16)}</button></div>`;
  if (dev === 'watch') extra = '<button class="crown" data-hw="crown"></button>';
  if (dev === 'feat') { d.innerHTML = ''; SG.OS.featBody(ses, d, w, h); }
  else d.innerHTML = `${dev === 'phone' && !['home', 'keys', 'menu', 'mback'].includes(sk.hw) && sk.p !== 'wp' ? '' : '<div class="spk"></div>'}<div class="os-scr" style="width:${w}px;height:${h}px"></div>${extra}${dev === 'tv' ? '<div class="tvstand"></div>' : ''}${dev === 'pc' ? '<div class="chin"><i></i></div>' : ''}`;
  ses.scr = $('.os-scr', d);
  ses.scr.classList.add('p-' + sk.p);
  if (sk.eink) ses.scr.classList.add('eink');
  $$('[data-hw]', d).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); SG.snd.play('tap'); ses.hw && ses.hw(b.dataset.hw); }));
  ses.fit = () => {
    d.style.transform = 'none';
    const aw2 = st.clientWidth - 12, ah2 = st.clientHeight - 12, dw = d.offsetWidth, dh = d.offsetHeight;
    let k = Math.min(aw2 / dw, ah2 / dh); k = Math.min(k, dev === 'watch' ? 2 : dev === 'feat' ? 1.8 : 1.4);
    ses.k = k; d.style.transform = `scale(${k})`;
  };
  ses.fit();
  ses.scr.addEventListener('pointerdown', () => { if (ses.skip) ses.skip(); }, true);
}

/* ================= последовательность ================= */
async function run(ses) {
  try {
    const { sk, it } = ses;
    SG.sysSnd.startup(ses, 'power');
    if (sk.p === 'tty') { if (sk.boot === 'post') await BOOT.post(ses); PAR.tty(ses); return; }
    if (!(OS.bootFor && await OS.bootFor(ses))) {
      if (it.dev === 'pc' && it.year < 2009 && !['menubar'].includes(sk.p) && sk.boot !== 'unix') await BOOT.post(ses);
      if (sk.boot && BOOT[sk.boot] && sk.boot !== 'post') await BOOT[sk.boot](ses);
    }
    ses.skip = null;
    const lg = sk.login && LOGIN[sk.login]; if (lg) await lg(ses);
    chk(ses); ses.skip = null;
    SG.sysSnd.startup(ses, 'desk');
    PAR[sk.p](ses);
    if (ses.inst.val == null && !ses.inst.guest) ses.timers.push(setTimeout(() => { if (cur === ses && ses.notify && !ses.sliderOpened) { ses.notify('Слайдер', 'Оцени эту систему: открой «Слайдер» и попади в центр'); SG.sysSnd.notify(ses); } }, 1500));
  } catch (e) { if (e !== DEAD) console.error(e); }
}

/* ================= загрузка ================= */
const dotsHTML = () => `<div class="ld-dots">${'<i></i>'.repeat(5)}</div>`;
const BOOT = OS.BOOT = {
  async post(ses) {
    const y = ses.it.year;
    const cpu = y < 1990 ? 'SG-286 @ 12 МГц' : y < 1995 ? 'SG-486DX @ 66 МГц' : y < 2000 ? 'SG P6 @ 450 МГц' : y < 2006 ? 'SG HyperCore @ 3,0 ГГц' : 'SG Quantum 8 ядер @ 4,6 ГГц';
    const mem = y < 1988 ? 640 : y < 1993 ? 4096 : y < 1998 ? 32768 : y < 2004 ? 524288 : 16777216;
    const hdd = y < 1990 ? '20 МБ' : y < 1996 ? '540 МБ' : y < 2002 ? '20 ГБ' : y < 2008 ? '160 ГБ' : '1 ТБ';
    ses.scr.innerHTML = `<div class="post"><div class="ph1">SG BIOS v4.${String(y % 100).padStart(2, '0')} · miron1126 TechVerse Labs</div><div>Процессор: ${cpu}</div><div>Проверка памяти: <span class="pm">0</span> КБ</div><div class="pd"></div><div class="pfoot">DEL — настройка · F12 — меню загрузки</div></div>`;
    const pm = $('.pm', ses.scr), t0 = performance.now();
    await new Promise(r => { const f = () => { if (cur !== ses) return r(); const k = Math.min(1, (performance.now() - t0) / (S.up.ssd ? 150 : 800)); pm.textContent = Math.floor(mem * k) + (k >= 1 ? ' ОК' : ''); if (k < 1) requestAnimationFrame(f); else r(); }; f(); });
    chk(ses); const pd = $('.pd', ses.scr);
    pd.innerHTML = `Поиск дисков… HDD-0: SG Disk ${hdd}<br>Загрузка с HDD-0…`;
    await wait(ses, 700);
  },
  async w9x(ses) {
    const { it } = ses;
    ses.scr.innerHTML = `<div class="boot b-w9x" style="background:linear-gradient(170deg, ${SG.light(it.c1, .15)}, ${SG.dark(it.c2, .2)})"><div class="bw">${SG.emb(it)}<div class="bwn">${esc(it.name)}</div></div><div class="bwbar"></div></div>`;
    await wait(ses, 2100);
  },
  async xp(ses) {
    ses.scr.innerHTML = `<div class="boot b-xp"><div class="bemb">${SG.emb(ses.it)}</div><div class="bname">${esc(ses.it.name)}</div><div class="ld-mq"><i></i><i></i><i></i></div></div>`;
    await wait(ses, 2300);
  },
  async aero(ses) {
    ses.scr.innerHTML = `<div class="boot b-aero"><div class="bemb glow">${SG.emb(ses.it)}</div><div class="bsub">Запуск системы</div></div>`;
    await wait(ses, 2300);
  },
  async w8(ses) {
    ses.scr.innerHTML = `<div class="boot b-w8"><div class="bemb">${SG.emb(ses.it)}</div>${dotsHTML()}</div>`;
    await wait(ses, 1900);
  },
  async w10(ses) { return BOOT.w8(ses); },
  async macold(ses) {
    ses.scr.innerHTML = `<div class="boot b-macold"><div class="bemb sm">${SG.emb(ses.it)}</div></div>`;
    await wait(ses, 900);
    $('.b-macold', ses.scr).insertAdjacentHTML('beforeend', `<div class="mwel"><div>Добро пожаловать</div><div class="bprog"><b></b></div></div>`);
    await wait(ses, 1300);
  },
  async macx(ses) {
    const dark = ses.it.year >= 2014;
    ses.scr.innerHTML = `<div class="boot b-macx ${dark ? 'dk' : ''}"><div class="bemb">${SG.emb(ses.it)}</div><div class="bprog thin"><b></b></div></div>`;
    await wait(ses, 2100);
  },
  async linux(ses) {
    const lines = ['Загрузка ядра Linux…', 'Распаковка начального RAM-диска…', '[    0.000000] Linux version 6.' + (ses.it.year % 20) + '.0-sg (gcc 14.2) #1 SMP PREEMPT', '[    0.012000] Command line: BOOT_IMAGE=/vmlinuz root=/dev/sda2 ro quiet splash', '[    0.210000] smpboot: CPU0: SG Quantum Core', '[    0.480000] ACPI: Interrupt Controller initialized',
      ...['Журнал системы', 'Менеджер устройств udev', 'Шина сообщений D-Bus', 'Сетевой менеджер', 'Служба входа', 'Звуковая подсистема', 'Менеджер дисплеев'].map(s => `[  <span class="ok">OK</span>  ] Запущена служба: ${s}.`), `[  <span class="ok">OK</span>  ] Достигнута цель: графический интерфейс.`];
    ses.scr.innerHTML = `<div class="tty boot-text">${lines.map((l, i) => `<div style="animation-delay:${i * .09}s">${l}</div>`).join('')}</div>`;
    await wait(ses, lines.length * 90 + 450);
    if (ses.sk.p !== 'tty') { ses.scr.innerHTML = `<div class="boot b-ply"><div class="bemb sm">${SG.emb(ses.it)}</div><div class="plydots"><i></i><i></i><i></i></div></div>`; await wait(ses, 1100); }
  },
  async unix(ses) {
    const lines = ['Загрузка системы…', 'Copyright (c) miron1126 TechVerse Labs', 'real memory  = 268435456 (256 МБ)', 'avail memory = 251658240', 'cpu0: SG RISC 400 МГц', 'sd0 at scsibus0: <SG, DISK, 1.0>', 'root on sd0a', 'Проверка файловых систем… ок', 'Запуск сетевых служб.', 'Запуск системного журнала.'];
    ses.scr.innerHTML = `<div class="tty boot-text">${lines.map((l, i) => `<div style="animation-delay:${i * .11}s">${l}</div>`).join('')}</div>`;
    await wait(ses, lines.length * 110 + 400);
  },
  async phone(ses) {
    const { it, sk } = ses;
    ses.scr.innerHTML = `<div class="boot b-phone ${sk.p === 'xr' ? 'xr' : ''}"><div class="bemb zoom">${SG.emb(it)}</div><div class="bname">${esc(it.name)}</div></div>`;
    await wait(ses, 2000);
  },
  async wp(ses) {
    ses.scr.innerHTML = `<div class="boot b-w8"><div class="bemb">${SG.emb(ses.it)}</div>${dotsHTML()}</div>`;
    await wait(ses, 1700);
  }
};

/* ================= вход в систему ================= */
const userAct = (ses, root, sel = '[data-go]') => new Promise(res => {
  let done = false; const go = () => { if (done) return; done = true; SG.sysSnd.unlock(ses); ses.keys = ses.keys.filter(k => k !== kf); res(); };
  $$(sel, root).forEach(e => e.addEventListener('click', go));
  const kf = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); return true; } };
  ses.keys.push(kf);
});
const pw = () => '•'.repeat(8);
const LOGIN = OS.LOGIN = {
  async w9x(ses) {
    ses.scr.innerHTML = `<div class="desk" style="background:${SG.wall(ses.it)}"><div class="win ch-classic act lgw" style="left:50%;top:42%;width:400px;transform:translate(-50%,-50%)"><div class="wtb"><span class="wtt">Вход в систему</span></div><div class="wbody"><div class="row" style="gap:14px;align-items:flex-start"><div style="color:#000">${SG.ico('lock', 34)}</div><div class="grow"><p style="margin-bottom:8px">Введите имя и пароль для входа.</p>
      <div class="lgf"><label>Имя:</label><span class="cin">${esc(S.nick)}</span></div><div class="lgf"><label>Пароль:</label><span class="cin">${pw()}</span></div></div><div style="display:flex;flex-direction:column;gap:6px"><button class="cbtn" data-go>OK</button><button class="cbtn" data-go>Отмена</button></div></div></div></div></div>`;
    await userAct(ses, ses.scr);
  },
  async nt(ses) {
    ses.scr.innerHTML = `<div class="desk" style="background:${SG.wall(ses.it)}"><div class="win ch-classic act lgw" style="left:50%;top:45%;width:380px;transform:translate(-50%,-50%)"><div class="wtb"><span class="wtt">Начало работы</span></div><div class="wbody" style="text-align:center;padding:18px"><div style="margin-bottom:12px">${SG.emb(ses.it).replace('class="emb"', 'class="emb" width="64" height="64"')}</div>Нажмите <b>Ctrl + Alt + Del</b> для входа<br><br><button class="cbtn" data-go>Войти</button></div></div></div>`;
    await userAct(ses, ses.scr); chk(ses); return LOGIN.w9x(ses);
  },
  async xp(ses) {
    const { it } = ses;
    ses.scr.innerHTML = `<div class="lg-xp"><div class="lgx-top"></div><div class="lgx-mid"><div class="lgx-l"><div class="lgx-emb">${SG.emb(it)}</div><div class="lgx-hint">Чтобы начать работу, щёлкните имя пользователя</div></div><div class="lgx-sep"></div>
      <div class="lgx-r"><div class="lgx-user" data-go>${SG.avatar(S.nick, 52)}<span>${esc(S.nick)}</span></div></div></div><div class="lgx-bot"><span>${SG.ico('power', 18)} Выключить компьютер</span></div></div>`;
    await userAct(ses, ses.scr);
    chk(ses); ses.scr.innerHTML = `<div class="lg-xp"><div class="lgx-top"></div><div class="lgx-mid" style="justify-content:center"><div class="lgx-welcome">добро пожаловать</div></div><div class="lgx-bot"></div></div>`;
    await wait(ses, 900);
  },
  async aero(ses) {
    ses.scr.innerHTML = `<div class="lg-aero" style="background:${SG.wall(ses.it)}"><div class="lga-box"><div class="lga-ava">${SG.avatar(S.nick, 110)}</div><div class="lga-n">${esc(S.nick)}</div><div class="lga-pw"><span>${pw()}</span><button data-go>${SG.ico('fwd', 18)}</button></div></div></div>`;
    await userAct(ses, ses.scr);
    chk(ses); $('.lga-box', ses.scr).innerHTML = `<div class="ld-ring"></div><div class="lga-n">Добро пожаловать</div>`; await wait(ses, 1000);
  },
  async w8(ses) { return lockThenSign(ses, 'w8'); },
  async w10(ses) { return lockThenSign(ses, 'w10'); },
  async w11(ses) { return lockThenSign(ses, 'w11'); },
  async macx(ses) { return macLogin(ses, false); },
  async macx2(ses) { return macLogin(ses, true); },
  async gdm(ses) { return greeter(ses, 'gdm'); },
  async gdm3(ses) { return greeter(ses, 'gdm3'); },
  async lightdm(ses) { return greeter(ses, 'lightdm'); },
  async sddm(ses) { return greeter(ses, 'sddm'); },
  async kdm(ses) { return greeter(ses, 'kdm'); },
  async dtlogin(ses) { return greeter(ses, 'dtlogin'); },
  async chrome(ses) { return greeter(ses, 'chrome'); },
  async tty(ses) {
    const host = ses.it.name.split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '') || 'sg';
    ses.scr.innerHTML = `<div class="tty"><div>${esc(ses.it.name)} (tty1)</div><br><div>${host} login: <span class="lgt"></span></div></div>`;
    const t = $('.lgt', ses.scr); for (const ch of S.nick) { t.textContent += ch; SG.snd.play('key'); await wait(ses, 70); }
    $('.tty', ses.scr).insertAdjacentHTML('beforeend', '<div>Password:</div>'); await wait(ses, 500);
    $('.tty', ses.scr).insertAdjacentHTML('beforeend', `<div>Последний вход: ${SG.dateShort()} в tty1</div><div>$ startx</div>`); await wait(ses, 700);
  }
};
async function lockThenSign(ses, v) {
  const d = new Date();
  ses.scr.innerHTML = `<div class="lg-lock lk-${v}" style="background:${SG.wall(ses.it)}" data-go><div class="lkw"><div class="lktm">${SG.time(d)}</div><div class="lkd">${SG.dateLong(d)}</div></div><div class="lkhint">Нажмите или проведите вверх</div></div>`;
  await userAct(ses, ses.scr); chk(ses);
  ses.scr.innerHTML = `<div class="lg-sign sg-${v}" style="background:${SG.wall(ses.it)}"><div class="sgb"><div class="sga">${SG.avatar(S.nick, 120)}</div><div class="sgn">${esc(S.nick)}</div><div class="sgp"><span>${pw()}</span><button data-go>${SG.ico('fwd', 18)}</button></div><button class="sgin" data-go>Войти</button></div></div>`;
  await userAct(ses, ses.scr); chk(ses);
  $('.sgb', ses.scr).innerHTML = `<div class="ld-dots">${'<i></i>'.repeat(5)}</div><div class="sgn">Добро пожаловать</div>`; await wait(ses, 900);
}
async function macLogin(ses, modern) {
  ses.scr.innerHTML = `<div class="lg-mac ${modern ? 'mod' : ''}" style="background:${SG.wall(ses.it)}"><div class="lgm-box"><div class="lgm-u" data-go>${SG.avatar(S.nick, 96)}<span>${esc(S.nick)}</span></div><div class="lgm-pw"><span>${pw()}</span></div><div class="lgm-hint">Нажмите на пользователя или Enter</div></div></div>`;
  await userAct(ses, ses.scr); chk(ses);
  $('.lgm-box', ses.scr).innerHTML = '<div class="ld-ring"></div>'; await wait(ses, 800);
}
async function greeter(ses, v) {
  const host = SG.esc(ses.it.name);
  ses.scr.innerHTML = `<div class="lg-gr gr-${v}" style="background:${SG.wall(ses.it, 0)}"><div class="grtop"><span>${host}</span><span>${SG.time()}</span></div><div class="grbox">${v === 'dtlogin' ? `<div class="grtitle">Добро пожаловать в ${host}</div>` : `<div class="gra">${SG.avatar(S.nick, 84)}</div>`}<div class="grn">${esc(S.nick)}</div><div class="grp"><span>${pw()}</span><button data-go>${SG.ico('fwd', 16)}</button></div><button class="grbtn" data-go>Войти</button></div></div>`;
  await userAct(ses, ses.scr); chk(ses);
  $('.grbox', ses.scr).innerHTML = '<div class="ld-ring"></div>'; await wait(ses, 700);
}

/* ================= оконный менеджер ================= */
const CHB = { _: ['', 'mzc'], w3: ['s', 'mz'], mac1: ['c', ''], mac7: ['c', 'z'], platinum: ['c', 'zm'], aqua: ['cmz', ''], aqua2: ['cmz', ''], macflat: ['cmz', ''], bigsur: ['cmz', ''], glass: ['cmz', ''], unity: ['cmz', ''], next: ['m', 'c'], be: ['c', 'z'], amiga: ['c', 'zd'], amiga4: ['c', 'zd'], adwaita: ['', 'c'], pantheon: ['c', 'z'], rio: ['', ''], twm: ['m', 'z'], motif: ['s', 'mz'], xerox: ['', 'c'], gem: ['c', 'z'], geos: ['c', ''], os2: ['s', 'mz'], riscos: ['c', 'mz'], w8: ['', 'mc'], menuet: ['', 'mc'] };
const btns = s => s.split('').map(c => `<i class="wb wb-${c}" data-wb="${c}"></i>`).join('');
OS.mkCtx = (ses, rec, mode, close) => ({
  ses, mode, rec, close, dark: !!ses.sk.dark,
  title: t => { if (rec && rec.win) $('.wtt', rec.win).textContent = t; },
  open: id => ses.open(id), notify: (a, b) => ses.notify && ses.notify(a, b),
  onKey: f => { ses.keys.push(f); return () => { ses.keys = ses.keys.filter(x => x !== f); }; },
  isTop: () => !ses.wm || ses.wm.active === rec
});
OS.makeWM = (ses, layer, chrome) => {
  const wm = { wins: [], z: 20, onChange: () => {}, active: null }, lay = CHB[chrome] || CHB._;
  const mk = (title, icon, w, h, max) => {
    const LW = layer.clientWidth || ses.W, LH = layer.clientHeight || ses.H; w = Math.min(w, LW - 12); h = Math.min(h, LH - 12);
    const n = wm.wins.length, x = SG.clamp((LW - w) / 2 + (n % 5) * 24 - 48, 4, Math.max(4, LW - w - 4)), y = SG.clamp((LH - h) / 2.4 + (n % 5) * 22 - 36, 4, Math.max(4, LH - h - 4));
    return el(`<div class="win ch-${chrome}${max ? ' max' : ''}" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px"><div class="wtb"><span class="wbl">${btns(lay[0])}</span><span class="wic">${icon}</span><span class="wtt">${title}</span><span class="wbr">${btns(lay[1])}</span></div><div class="wbody"></div></div>`);
  };
  const wire = rec => {
    const win = rec.win, tb = $('.wtb', win);
    win.addEventListener('pointerdown', () => wm.focus(rec), true);
    tb.addEventListener('pointerdown', e => {
      if (e.target.closest('.wb') || win.classList.contains('max')) return;
      const k = ses.k || 1, sx = e.clientX, sy = e.clientY, ox = win.offsetLeft, oy = win.offsetTop;
      const mv = ev => { win.style.left = SG.clamp(ox + (ev.clientX - sx) / k, -win.offsetWidth + 60, layer.clientWidth - 40) + 'px'; win.style.top = SG.clamp(oy + (ev.clientY - sy) / k, 0, layer.clientHeight - 24) + 'px'; };
      const up = () => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up); };
      addEventListener('pointermove', mv); addEventListener('pointerup', up);
    });
    tb.addEventListener('dblclick', e => { if (!e.target.closest('.wb')) win.classList.toggle('max'); });
    $$('.wb', win).forEach(b => b.addEventListener('click', e => {
      e.stopPropagation(); const c = b.dataset.wb; SG.snd.play('tap');
      if (c === 'c' || c === 's') wm.close(rec); else if (c === 'm') wm.minimize(rec); else if (c === 'z') win.classList.toggle('max'); else if (c === 'd') { win.style.zIndex = 5; }
    }));
  };
  wm.open = (id, o = {}) => {
    const A = SG.APPS[id], I = SG.APPIMPL[id]; if (!A || !I) return null;
    const ex = wm.wins.find(w => w.id === id); if (ex) { wm.restore(ex); return ex; }
    const [w, h] = I.size || [480, 360];
    const win = mk(o.title || A.n, `<span class="wia" style="--ac:${A.c}">${SG.ico(A.g, 13)}</span>`, w, h, o.max || I.max || ses.W < 820 && w > 600);
    win.classList.add('app-' + id); layer.appendChild(win);
    const rec = { id, win, body: $('.wbody', win), title: o.title || A.n };
    wire(rec);
    rec.cleanup = I.render(rec.body, OS.mkCtx(ses, rec, 'win', () => wm.close(rec))) || null;
    wm.wins.push(rec); wm.focus(rec); win.classList.add('wopen'); SG.snd.play('tap');
    return rec;
  };
  wm.custom = (title, html, w, h, opt = {}) => {
    const win = mk(title, opt.icon || '', w, h, opt.max); if (opt.cls) win.classList.add(opt.cls); layer.appendChild(win);
    const rec = { id: opt.id || 'custom', win, body: $('.wbody', win), title, custom: 1, noTask: opt.noTask };
    rec.body.innerHTML = html; wire(rec); if (opt.noClose) $$('.wb-c,.wb-s', win).forEach(b => b.remove());
    wm.wins.push(rec); wm.focus(rec); return rec;
  };
  wm.close = rec => { try { rec.cleanup && rec.cleanup(); } catch (e) {} rec.win.classList.add('wclose'); setTimeout(() => rec.win.remove(), 160); wm.wins = wm.wins.filter(w => w !== rec); if (wm.active === rec) wm.active = null; wm.onChange(); };
  wm.focus = rec => { if (wm.active === rec && rec.win.style.zIndex) return; rec.win.style.zIndex = ++wm.z; wm.active = rec; wm.wins.forEach(w => w.win.classList.toggle('act', w === rec)); wm.onChange(); };
  wm.minimize = rec => { rec.min = true; rec.win.classList.add('wmin'); if (wm.active === rec) wm.active = null; wm.onChange(); };
  wm.restore = rec => { rec.min = false; rec.win.classList.remove('wmin'); wm.active = null; wm.focus(rec); };
  wm.toggle = rec => { if (rec.min) wm.restore(rec); else if (wm.active === rec) wm.minimize(rec); else wm.focus(rec); };
  ses.wm = wm;
  ses.back = () => { const top = wm.wins.filter(w => !w.min && !w.custom).sort((a, b) => b.win.style.zIndex - a.win.style.zIndex)[0]; if (top) { wm.close(top); return true; } return closeMenus(ses); };
  return wm;
};
const closeMenus = ses => { let c = false; $$('.smenu.open,.mdrop.open,.pmenu.open,.ovw.open,.ctx.open', ses.scr).forEach(m => { m.classList.remove('open'); c = true; }); $$('.startb.on,.pmb.on', ses.scr).forEach(b => b.classList.remove('on')); return c; };
OS.closeMenus = closeMenus;

/* ================= общие элементы рабочего стола ================= */
const ICONSET = (ses, ids, names = {}) => ids.map(id => `<div class="dico" data-app="${id}"><div class="dimg">${SG.appIcon(id === 'computer' ? 'files' : id, ses.sk.ic || 'flat', 'rsq', false)}</div><span>${names[id] || (SG.APPS[id] || { n: id }).n}</span></div>`).join('');
const wireIcons = (ses, root) => {
  $$('.dico', root).forEach(d => {
    d.addEventListener('pointerup', e => {
      $$('.dico.sel', root).forEach(x => x.classList.remove('sel')); d.classList.add('sel');
      const now = Date.now(); if (e.pointerType !== 'mouse' || now - (d._t || 0) < 450) { ses.open(d.dataset.app === 'computer' ? 'files' : d.dataset.app); d._t = 0; } else d._t = now;
    });
  });
};
OS.wireIcons = wireIcons; OS.ICONSET = ICONSET;
const PC_APPS = ['slider', 'browser', 'files', 'mail', 'music', 'photos', 'notes', 'calc', 'clock', 'calendar', 'weather', 'maps', 'video', 'paint', 'mines', 'snake', 'term', 'store', 'settings', 'about'];
OS.PC_APPS = PC_APPS;
const CATS = [['Игры', ['slider', 'mines', 'snake']], ['Стандартные', ['calc', 'notes', 'paint', 'clock', 'calendar']], ['Интернет', ['browser', 'mail', 'weather', 'maps']], ['Мультимедиа', ['music', 'photos', 'video']], ['Система', ['files', 'term', 'store', 'settings', 'about']]];
OS.CATS = CATS;
const appName = (id, ses) => {
  const p = ses.sk.p, win = p === 'taskbar' || p === 'progman' || p === 'metro';
  if (id === 'term') return win ? 'Командная строка' : 'Терминал';
  if (id === 'files') return win ? (ses.sk.tb === 'w10' || ses.sk.tb === 'w11' ? 'Проводник' : 'Мой компьютер') : 'Файлы';
  return SG.APPS[id].n;
};
OS.appName = appName;
const balloon = (ses, box, title, text) => {
  if (!box) return; box.innerHTML = `<b>${SG.ico('slider', 16)} ${esc(title)}</b><span>${esc(text)}</span><i class="bx">×</i>`; box.classList.add('open'); SG.snd.play('notify');
  box.onclick = e => { box.classList.remove('open'); if (!e.target.classList.contains('bx') && title === 'Слайдер') ses.open('slider'); };
  ses.timers.push(setTimeout(() => box.classList.remove('open'), 9000));
};
OS.balloon = balloon;

/* ================= Windows 1–3: Диспетчер программ ================= */
PAR.progman = ses => {
  const { sk, it } = ses;
  ses.scr.innerHTML = `<div class="desk pm-${sk.v}" style="background:${SG.wall(it)}"><div class="wlayer"></div><div class="balloon pm-bal"></div></div>`;
  const layer = $('.wlayer', ses.scr), wm = OS.makeWM(ses, layer, 'w3');
  ses.open = id => wm.open(id, { title: appName(id, ses) });
  ses.notify = (a, b) => balloon(ses, $('.balloon', ses.scr), a, b);
  if (sk.v === 'w1' || sk.v === 'w2') {
    const files = ['SLIDER.EXE', 'CALC.EXE', 'CLOCK.EXE', 'NOTEPAD.EXE', 'PAINT.EXE', 'MINES.EXE', 'SNAKE.EXE', 'COMMAND.COM', 'CONTROL.EXE', 'ABOUT.TXT'];
    const map = { 'SLIDER.EXE': 'slider', 'CALC.EXE': 'calc', 'CLOCK.EXE': 'clock', 'NOTEPAD.EXE': 'notes', 'PAINT.EXE': 'paint', 'MINES.EXE': 'mines', 'SNAKE.EXE': 'snake', 'COMMAND.COM': 'term', 'CONTROL.EXE': 'settings', 'ABOUT.TXT': 'about' };
    const rec = wm.custom('Исполнитель MS-DOS', `<div class="dosx"><div class="dosx-d">A: B: <b>C:</b> &nbsp; C:\\WINDOWS</div><div class="dosx-l">${files.map(f => `<div class="dxf" data-app="${map[f]}">${f}</div>`).join('')}</div></div>`, 600, 330, { noClose: 1, noTask: 1 });
    rec.win.style.left = '10px'; rec.win.style.top = '10px';
    $$('.dxf', rec.body).forEach(f => f.addEventListener('pointerup', e => { $$('.dxf.sel', rec.body).forEach(x => x.classList.remove('sel')); f.classList.add('sel'); const n = Date.now(); if (e.pointerType !== 'mouse' || n - (f._t || 0) < 450) ses.open(f.dataset.app); else f._t = n; }));
    return;
  }
  const groups = [['Главная', ['files', 'settings', 'term', 'about']], ['Стандартные', ['notes', 'calc', 'clock', 'paint', 'calendar']], ['Игры', ['slider', 'mines', 'snake']]];
  const rec = wm.custom(sk.v === 'nt' ? 'Диспетчер программ — ' + esc(S.nick) : 'Диспетчер программ', `<div class="pmg">${groups.map((g, i) => `<div class="pmgw" style="left:${8 + i * 14}px;top:${8 + i * 70}px;width:${[300, 330, 220][i]}px"><div class="pmgt">${g[0]}</div><div class="pmgi">${ICONSET(ses, g[1], { files: 'Файловый менеджер', term: 'Командная строка', settings: 'Панель управления' })}</div></div>`).join('')}<div class="pmmin">${['Автозагрузка', 'Сеть', 'Мультимедиа'].map(n => `<span><i></i>${n}</span>`).join('')}</div></div>`, Math.min(640, ses.W - 30), Math.min(440, ses.H - 30), { noClose: 1, noTask: 1, cls: 'pmwin' });
  rec.win.style.left = '12px'; rec.win.style.top = '10px';
  $$('.pmgw', rec.body).forEach(g => { g.addEventListener('pointerdown', () => { $$('.pmgw', rec.body).forEach(x => x.classList.remove('act')); g.classList.add('act'); }); });
  wireIcons(ses, rec.body);
};

/* ================= панель задач (Windows 95 — 11 и подобные) ================= */
PAR.taskbar = ses => {
  const { sk, it } = ses, era = sk.tb || 'classic';
  const startLbl = { classic: `<span class="sbi">${SG.ico('sparkle', 14)}</span>Пуск`, xp: '<span>пуск</span>', aero: `<span class="orb">${SG.ico('sparkle', 18)}</span>`, w10: SG.ico('sparkle', 18), w11: SG.ico('sparkle', 20), w8: SG.ico('sparkle', 18) }[era];
  const pins = era === 'classic' || era === 'xp' ? ['browser', 'files', 'term'] : ['files', 'browser', 'mail', 'music', 'slider'];
  ses.scr.innerHTML = `<div class="desk tbd tb-${era} tbc-${sk.tbc || 'x'}${sk.dark ? ' dark' : ''}${sk.glass ? ' glass' : ''}${sk.center ? ' center' : ''}" style="background:${SG.wall(it, ses.wp)}">
    <div class="dicons"></div>${sk.side ? `<div class="sidebar"><div class="sbclock"><b class="sbt"></b><span class="sbd"></span></div><div class="sbw">${SG.ico('weather', 20)} +${SG.randi(-10, 25)}°</div><div class="sbw sbs" data-app="slider">${SG.ico('slider', 20)} Слайдер</div></div>` : ''}
    <div class="wlayer"></div><div class="smenu"></div><div class="balloon"></div>
    <div class="taskbar"><button class="startb">${startLbl}</button>${era === 'w10' ? `<div class="tsearch">${SG.ico('search', 14)} Поиск</div>` : ''}
      ${sk.ql || era !== 'classic' ? `<div class="ql">${pins.map(p => `<button class="qlb" data-app="${p}" title="${appName(p, ses)}"><span class="wia" style="--ac:${SG.APPS[p].c}">${SG.ico(SG.APPS[p].g, era === 'classic' ? 14 : 18)}</span></button>`).join('')}</div>` : ''}
      <div class="tasks"></div><div class="tray">${SG.ico('vol', 14)}${SG.ico('wifi', 14)}<span class="tclock"></span></div></div></div>`;
  const desk = $('.desk', ses.scr), layer = $('.wlayer', desk), wm = OS.makeWM(ses, layer, sk.w || 'classic');
  ses.open = id => { closeMenus(ses); return wm.open(id, { title: appName(id, ses) }); };
  ses.notify = (a, b) => balloon(ses, $('.balloon', desk), a, b);
  const icons = era === 'classic' ? ['computer', 'trash', 'slider', 'browser', 'term'] : era === 'xp' ? ['computer', 'trash', 'slider', 'browser', 'mines'] : ['trash', 'computer', 'slider', 'browser'];
  $('.dicons', desk).innerHTML = ICONSET(ses, icons, { computer: appName('files', ses), term: appName('term', ses) });
  wireIcons(ses, desk);
  $$('[data-app]', $('.taskbar', desk)).forEach(b => b.onclick = () => ses.open(b.dataset.app));
  const sbs = $('.sbs', desk); if (sbs) sbs.onclick = () => ses.open('slider');
  // часы
  tick(ses, () => { const d = new Date(); $('.tclock', desk).innerHTML = era === 'w10' || era === 'w11' || era === 'aero' ? `${SG.time(d)}<br>${SG.dateShort(d)}` : SG.time(d); const sbt = $('.sbt', desk); if (sbt) { sbt.textContent = SG.time(d); $('.sbd', desk).textContent = SG.dateLong(d); } }, 10000);
  // задачи
  const tasks = $('.tasks', desk);
  wm.onChange = () => {
    tasks.innerHTML = wm.wins.filter(w => !w.noTask).map((w, i) => { const A = SG.APPS[w.id]; return `<button class="tbtn${wm.active === w ? ' on' : ''}${w.min ? ' min' : ''}" data-i="${i}"><span class="wia" style="--ac:${A ? A.c : '#888'}">${SG.ico(A ? A.g : 'info', era === 'w10' || era === 'w11' ? 18 : 14)}</span><span class="tbl">${esc(w.title)}</span></button>`; }).join('');
    const list = wm.wins.filter(w => !w.noTask); $$('.tbtn', tasks).forEach(b => b.onclick = () => wm.toggle(list[+b.dataset.i]));
  };
  // меню Пуск
  const sm = $('.smenu', desk), sb = $('.startb', desk);
  sb.onclick = e => { e.stopPropagation(); SG.snd.play('tap'); if (sm.classList.contains('open')) { closeMenus(ses); return; } closeMenus(ses); sm.innerHTML = startMenu(ses, era); sm.className = 'smenu sm-' + era + ' open'; sb.classList.add('on'); wireStart(ses, sm); };
  desk.addEventListener('pointerdown', e => { if (!e.target.closest('.smenu,.startb')) { if (sm.classList.contains('open')) closeMenus(ses); } if (e.target === desk || e.target === layer) $$('.dico.sel', desk).forEach(x => x.classList.remove('sel')); });
  if (era === 'w8') sb.onclick = () => ses.toStart && ses.toStart();
};
function startMenu(ses, era) {
  const it = ses.it, nick = esc(S.nick);
  const item = (id, big) => `<div class="smi" data-app="${id}"><span class="wia" style="--ac:${SG.APPS[id].c}">${SG.ico(SG.APPS[id].g, big ? 22 : 16)}</span><span>${appName(id, ses)}</span></div>`;
  const off = `<div class="smi smoff" data-off="1">${SG.ico('power', 16)}<span>Завершение работы…</span></div>`;
  if (era === 'classic') return `<div class="sm-side"><span>${esc(it.name)}</span></div><div class="sm-list"><div class="smi has" data-sub="progs">${SG.ico('folder', 18)}<span>Программы</span><i>▸</i></div><div class="smi" data-app="files">${SG.ico('notes', 18)}<span>Документы</span></div><div class="smi" data-app="settings">${SG.ico('gear', 18)}<span>Настройка</span></div><div class="smi" data-app="browser">${SG.ico('search', 18)}<span>Найти</span></div><div class="smi" data-app="about">${SG.ico('info', 18)}<span>Справка</span></div><div class="smi" data-app="term">${SG.ico('term', 18)}<span>Выполнить…</span></div><hr>${off}
    <div class="sm-sub" data-subof="progs">${CATS.map(c => c[1].map(id => item(id)).join('')).join('<hr>')}</div></div>`;
  if (era === 'xp') return `<div class="smx-h">${SG.avatar(S.nick, 40)}<b>${nick}</b></div><div class="smx-b"><div class="smx-l">${item('browser', 1)}${item('mail', 1)}<hr>${['slider', 'mines', 'paint', 'notes', 'calc', 'music'].map(i => item(i, 1)).join('')}<hr><div class="smi has" data-sub="all"><b>Все программы</b> <i>▸</i></div></div><div class="smx-r">${item('files')}${item('photos')}${item('music')}<hr>${item('settings')}${item('about')}${item('term')}</div>
    <div class="sm-sub" data-subof="all">${CATS.map(c => c[1].map(id => item(id)).join('')).join('<hr>')}</div></div><div class="smx-f"><span data-off="1">${SG.ico('lock', 16)} Выход из системы</span><span data-off="1">${SG.ico('power', 16)} Выключение</span></div>`;
  if (era === 'aero') return `<div class="sma-l">${['slider', 'browser', 'mail', 'paint', 'notes', 'calc', 'mines', 'snake', 'music'].map(i => item(i, 1)).join('')}<div class="sma-s">${SG.ico('search', 14)} Найти программы и файлы</div></div><div class="sma-r"><div class="sma-ava">${SG.avatar(S.nick, 48)}</div><b>${nick}</b>${['files', 'photos', 'music', 'settings', 'about', 'term'].map(i => `<div class="smi" data-app="${i}">${appName(i, ses)}</div>`).join('')}<div class="sma-off" data-off="1">${SG.ico('power', 14)} Завершение работы</div></div>`;
  if (era === 'w10' || era === 'w8') return `<div class="sm10-rail"><span title="${nick}">${SG.ico('user', 18)}</span><span data-app="files">${SG.ico('notes', 18)}</span><span data-app="settings">${SG.ico('gear', 18)}</span><span data-off="1">${SG.ico('power', 18)}</span></div><div class="sm10-list">${PC_APPS.slice().sort((a, b) => appName(a, ses).localeCompare(appName(b, ses))).map(i => item(i)).join('')}</div>
    <div class="sm10-tiles"><div class="sm10-g">Игры и развлечения</div><div class="sm10-t">${['slider', 'mines', 'snake', 'music', 'photos', 'weather'].map((i, n) => `<div class="mt${n === 0 ? ' w' : ''}" data-app="${i}" style="--ac:${SG.APPS[i].c}">${SG.ico(SG.APPS[i].g, n === 0 ? 30 : 24)}<span>${SG.APPS[i].n}</span></div>`).join('')}</div></div>`;
  return `<div class="sm11-s">${SG.ico('search', 15)} <span>Поиск приложений, параметров и документов</span></div><div class="sm11-h"><b>Закреплённые</b><span>Все ›</span></div><div class="sm11-g">${PC_APPS.slice(0, 18).map(i => `<div class="sm11-a" data-app="${i}"><span class="aicon st-flat sh-rsq" style="--ac:${SG.APPS[i].c}"><span class="aig">${SG.ico(SG.APPS[i].g, 20)}</span></span><span>${appName(i, ses)}</span></div>`).join('')}</div>
    <div class="sm11-h"><b>Рекомендуем</b></div><div class="sm11-r"><div data-app="slider">${SG.ico('slider', 18)} <span>Оцените систему<br><small>Только что</small></span></div><div data-app="notes">${SG.ico('notes', 18)} <span>Заметки.txt<br><small>Вчера</small></span></div></div>
    <div class="sm11-f"><span>${SG.avatar(S.nick, 28)} ${nick}</span><span data-off="1">${SG.ico('power', 18)}</span></div>`;
}
function wireStart(ses, sm) {
  $$('[data-app]', sm).forEach(e => e.addEventListener('click', ev => { ev.stopPropagation(); ses.open(e.dataset.app); }));
  $$('[data-off]', sm).forEach(e => e.addEventListener('click', ev => { ev.stopPropagation(); closeMenus(ses); OS.askOff(); }));
  $$('[data-sub]', sm).forEach(e => { const sub = $(`[data-subof="${e.dataset.sub}"]`, sm); const show = () => sub.classList.add('open'); e.addEventListener('mouseenter', show); e.addEventListener('click', ev => { ev.stopPropagation(); sub.classList.toggle('open'); }); });
}

/* ================= Metro (Windows 8, System Generator OS) ================= */
PAR.metro = ses => {
  const { sk, it } = ses, acc = it.c2;
  const T = [['slider', 'w', '#d89a00'], ['browser', 'm', '#1e88e5'], ['mail', 'w', '#0050ef'], ['photos', 'm', '#a20025'], ['music', 'm', '#d80073'], ['weather', 'w', '#1ba1e2'], ['desk', 'm', '#008a00'], ['calendar', 'm', '#6a00ff'], ['store', 'm', '#60a917'], ['calc', 's', '#555'], ['clock', 's', '#647687'], ['mines', 's', '#87794e'], ['snake', 's', '#6d8764'], ['maps', 'm', '#aa00ff'], ['video', 'm', '#e51400'], ['notes', 's', '#f0a30a'], ['term', 's', '#333'], ['settings', 's', '#76608a'], ['paint', 's', '#825a2c'], ['about', 's', '#00aba9']];
  ses.scr.innerHTML = `<div class="desk metro${sk.sgos ? ' sgos' : ''}" style="background:${sk.sgos ? '#000' : SG.dark(it.c1, .2)}"><div class="mst"><div class="msth"><h1>Пуск</h1><div class="mstu"><span>${esc(S.nick)}</span>${SG.avatar(S.nick, 40)}</div></div>
    <div class="mstt">${T.map(([id, sz, c]) => { const A = id === 'desk' ? { n: 'Рабочий стол', g: 'monitor' } : SG.APPS[id]; return `<div class="mtile mt-${sz}" data-app="${id}" style="background:${sk.sgos ? (id === 'slider' ? '#d89a00' : acc) : c}"><div class="mti">${SG.ico(A.g, sz === 's' ? 26 : 38)}</div>${sz !== 's' ? `<span>${A.n}</span>` : ''}${id === 'weather' ? `<div class="mlive">${SG.randi(-5, 28)}°<small>Облачно</small></div>` : ''}${id === 'calendar' ? `<div class="mlive">${new Date().getDate()}<small>${new Date().toLocaleDateString('ru-RU', { weekday: 'long' })}</small></div>` : ''}${id === 'slider' ? `<div class="mlive" style="font-size:15px">Оцени систему<small>${SG.money(SG.baseVal(ses.inst))} база</small></div>` : ''}</div>`; }).join('')}</div></div>
    <div class="mtapp"><div class="maph"><button class="mback">${SG.ico('back', 22)}</button><span class="mapt"></span></div><div class="mapb"></div></div><div class="mtoast"></div><div class="mdesk"></div></div>`;
  const desk = $('.desk', ses.scr), app = $('.mtapp', desk);
  let clean = null;
  const closeApp = () => { if (!app.classList.contains('open')) return false; try { clean && clean(); } catch (e) {} clean = null; app.classList.remove('open'); $('.mapb', app).innerHTML = ''; ses.busy = false; return true; };
  ses.appClean = () => { try { clean && clean(); } catch (e) {} };
  const openFull = id => {
    const I = SG.APPIMPL[id]; if (!I) return; closeApp();
    $('.mapt', app).textContent = SG.APPS[id].n; app.classList.add('open'); app.style.setProperty('--acc', sk.sgos ? acc : SG.APPS[id].c);
    clean = I.render($('.mapb', app), OS.mkCtx(ses, null, 'full', closeApp)) || null;
  };
  $('.mback', app).onclick = closeApp;
  ses.toStart = () => { $('.mdesk', desk).classList.remove('open'); };
  const openDesk = () => { const md = $('.mdesk', desk); md.classList.add('open'); if (!md.firstChild) buildW8Desk(ses, md); };
  ses.open = id => { if (id === 'desk') return openDesk(); if ($('.mdesk', desk).classList.contains('open') && ses.deskOpen) return ses.deskOpen(id); openFull(id); };
  ses.notify = (a, b) => { const t = $('.mtoast', desk); t.innerHTML = `<div class="mtt">${SG.ico('slider', 26)}<div><b>${esc(a)}</b><span>${esc(b)}</span></div></div>`; t.classList.add('open'); SG.snd.play('notify'); t.onclick = () => { t.classList.remove('open'); if (a === 'Слайдер') ses.open('slider'); }; ses.timers.push(setTimeout(() => t.classList.remove('open'), 7000)); };
  ses.back = () => { if (closeApp()) return true; const md = $('.mdesk', desk); if (md.classList.contains('open')) { if (ses.back2 && ses.back2()) return true; md.classList.remove('open'); return true; } return false; };
  $$('.mtile', desk).forEach(t => { t.addEventListener('click', () => ses.open(t.dataset.app)); t.addEventListener('pointerdown', e => { const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; t.style.transform = `perspective(500px) rotateX(${-y * 12}deg) rotateY(${x * 12}deg) scale(.96)`; }); ['pointerup', 'pointerleave'].forEach(ev => t.addEventListener(ev, () => t.style.transform = '')); });
  tick(ses, () => { const t = $$('.mtile.mt-m,.mtile.mt-w', desk); if (!t.length || S.set.fx === 'off') return; const x = SG.pick(t); x.classList.toggle('flipped'); }, 3500);
};
function buildW8Desk(ses, md) {
  const it = ses.it;
  const prevBack = ses.back;
  md.innerHTML = `<div class="desk tbd tb-w8" style="background:${SG.wall(it, 1)}"><div class="dicons"></div><div class="wlayer"></div><div class="balloon"></div><div class="taskbar"><button class="startb">${SG.ico('sparkle', 18)}</button><div class="ql">${['files', 'browser'].map(p => `<button class="qlb" data-app="${p}"><span class="wia" style="--ac:${SG.APPS[p].c}">${SG.ico(SG.APPS[p].g, 18)}</span></button>`).join('')}</div><div class="tasks"></div><div class="tray">${SG.ico('vol', 14)}<span class="tclock"></span></div></div></div>`;
  const desk = $('.desk', md), wm = OS.makeWM(ses, $('.wlayer', desk), 'w8');
  ses.back2 = () => { const top = wm.wins.filter(w => !w.min).sort((a, b) => b.win.style.zIndex - a.win.style.zIndex)[0]; if (top) { wm.close(top); return true; } return false; };
  ses.back = prevBack;
  ses.deskOpen = id => wm.open(id, { title: appName(id, ses) });
  $('.dicons', desk).innerHTML = ICONSET(ses, ['trash', 'computer', 'slider'], { computer: 'Компьютер' }); wireIcons(Object.assign({}, ses, { open: ses.deskOpen }), desk);
  $$('.qlb', desk).forEach(b => b.onclick = () => ses.deskOpen(b.dataset.app));
  $('.startb', desk).onclick = () => ses.toStart();
  tick(ses, () => { const c = $('.tclock', desk); if (c) c.innerHTML = SG.time() + '<br>' + SG.dateShort(); }, 10000);
  const tasks = $('.tasks', desk);
  wm.onChange = () => { tasks.innerHTML = wm.wins.map((w, i) => `<button class="tbtn${wm.active === w ? ' on' : ''}" data-i="${i}"><span class="wia" style="--ac:${SG.APPS[w.id].c}">${SG.ico(SG.APPS[w.id].g, 18)}</span></button>`).join(''); $$('.tbtn', tasks).forEach(b => b.onclick = () => wm.toggle(wm.wins[+b.dataset.i])); };
}

/* ================= строка меню (Mac и подобные) ================= */
PAR.menubar = ses => {
  const { sk, it } = ses, mb = sk.mb || 'flat', dock = sk.dock || 'none';
  const menus = { mac1: ['Файл', 'Правка', 'Вид', 'Особое'], mac7: ['Файл', 'Правка', 'Вид', 'Ярлык', 'Особое'], platinum: ['Файл', 'Правка', 'Вид', 'Особое', 'Справка'], lisa: ['Файл', 'Правка', 'Оформление'], xerox: ['Документ', 'Правка', 'Вид'], gem: ['Рабочий стол', 'Файл', 'Вид', 'Настройки'], geos: ['Файл', 'Вид', 'Диск', 'Специальное'], amiga: ['Workbench', 'Окно', 'Значки', 'Сервис'], next: [] }[mb] || ['Файл', 'Правка', 'Вид', 'Переход', 'Окно', 'Справка'];
  const dockApps = ['files', 'browser', 'mail', 'music', 'photos', 'slider', 'notes', 'calendar', 'term', 'settings', 'trash'];
  ses.scr.innerHTML = `<div class="desk mbd mb-${mb}${sk.dark ? ' dark' : ''}${sk.mono ? ' mono' : ''}" style="background:${SG.wall(it, ses.wp)}">
    ${mb === 'next' ? '' : `<div class="mbar"><span class="mlogo" data-m="logo">${SG.ico(mb === 'amiga' ? 'chip' : 'gem', 15)}</span><span class="mapp">${mb === 'amiga' ? esc(it.name) : 'Рабочий стол'}</span>${menus.map(m => `<span class="mm" data-m="${m}">${m}</span>`).join('')}<span class="grow"></span><span class="mtr">${['flat', 'bigsur', 'glass', 'aqua'].includes(mb) ? SG.ico('wifi', 14) + SG.ico('battery', 16) : ''}<span class="mclock"></span></span></div>`}
    <div class="dicons right"></div><div class="wlayer"></div>${dock !== 'none' ? `<div class="dock dk-${dock}">${dockApps.map(a => `<div class="dki" data-app="${a}" title="${SG.APPS[a].n}">${SG.appIcon(a, sk.ic === 'retro' ? 'gloss' : sk.ic || 'squircle', 'rsq', false)}<i class="run"></i></div>`).join('')}</div>` : ''}<div class="mdrop"></div><div class="balloon mbal"></div></div>`;
  const desk = $('.desk', ses.scr), layer = $('.wlayer', desk), wm = OS.makeWM(ses, layer, sk.w || 'macflat');
  ses.open = id => { closeMenus(ses); const r = wm.open(id); const d = $(`.dki[data-app="${id}"]`, desk); if (d) { d.classList.add('bounce', 'on'); setTimeout(() => d.classList.remove('bounce'), 700); } const ma = $('.mapp', desk); if (ma && r) ma.textContent = SG.APPS[id].n; return r; };
  ses.notify = (a, b) => balloon(ses, $('.balloon', desk), a, b);
  const icons = mb === 'next' ? ['files', 'term', 'slider'] : ['files', 'slider', 'trash'];
  $('.dicons', desk).innerHTML = ICONSET(ses, icons, { files: mb === 'amiga' ? 'Workbench' : 'Диск' }); wireIcons(ses, desk);
  wm.onChange = () => { $$('.dki', desk).forEach(d => d.classList.toggle('on', wm.wins.some(w => w.id === d.dataset.app))); const ma = $('.mapp', desk); if (ma && mb !== 'amiga') ma.textContent = wm.active ? SG.APPS[wm.active.id].n : 'Рабочий стол'; };
  $$('.dki', desk).forEach(d => d.onclick = () => { const w = wm.wins.find(x => x.id === d.dataset.app); if (w) wm.restore(w); else ses.open(d.dataset.app); });
  const dk = $('.dock', desk);
  if (dk && ['aqua', 'shelf', 'flat', 'bigsur', 'glass'].includes(dock) && !SG.touch) {
    dk.addEventListener('mousemove', e => { $$('.dki', dk).forEach(d => { const r = d.getBoundingClientRect(), dx = Math.abs(e.clientX - (r.left + r.width / 2)) / (ses.k || 1), s = 1 + Math.max(0, 1 - dx / 110) * .55; d.style.setProperty('--s', s.toFixed(3)); }); });
    dk.addEventListener('mouseleave', () => $$('.dki', dk).forEach(d => d.style.setProperty('--s', 1)));
  }
  tick(ses, () => { const c = $('.mclock', desk); if (c) c.textContent = ['flat', 'bigsur', 'glass'].includes(mb) ? new Date().toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' }) + '  ' + SG.time() : SG.time(); }, 10000);
  const drop = $('.mdrop', desk);
  $$('.mm,.mlogo', desk).forEach(m => m.addEventListener('click', e => {
    e.stopPropagation(); const open = drop.classList.contains('open') && drop.dataset.m === m.dataset.m; closeMenus(ses); if (open) return;
    const items = m.dataset.m === 'logo' ? [['about', 'Об этой системе'], null, ['settings', 'Настройки системы…'], ['store', 'Магазин приложений…'], null, ['off', 'Выключить…']] : m.dataset.m === 'Файл' || m.dataset.m === 'Документ' || m.dataset.m === 'Workbench' || m.dataset.m === 'Рабочий стол' ? [['files', 'Новое окно'], ['notes', 'Новая заметка'], null, ['close', 'Закрыть окно'], null, ['off', 'Выключить…']] : m.dataset.m === 'Справка' ? [['about', 'Справка по системе'], ['browser', 'Сайт поддержки']] : m.dataset.m === 'Особое' || m.dataset.m === 'Специальное' || m.dataset.m === 'Сервис' ? [['trash', 'Очистить корзину'], ['slider', 'Слайдер'], null, ['off', 'Выключить']] : [['slider', 'Слайдер'], ['calc', 'Калькулятор'], ['clock', 'Часы'], ['paint', 'Рисовалка'], null, ['mines', 'Сапёр'], ['snake', 'Змейка']];
    drop.innerHTML = items.map(x => x ? `<div class="mdi" data-a="${x[0]}">${x[1]}</div>` : '<hr>').join('');
    const r = m.getBoundingClientRect(), dr = desk.getBoundingClientRect(); drop.style.left = (r.left - dr.left) / (ses.k || 1) + 'px'; drop.dataset.m = m.dataset.m; drop.classList.add('open'); m.classList.add('on');
    $$('.mdi', drop).forEach(i => i.onclick = ev => { ev.stopPropagation(); closeMenus(ses); $$('.mm.on,.mlogo.on', desk).forEach(x => x.classList.remove('on')); const a = i.dataset.a; if (a === 'off') OS.askOff(); else if (a === 'close') { if (wm.active) wm.close(wm.active); } else ses.open(a); });
  }));
  desk.addEventListener('pointerdown', e => { if (!e.target.closest('.mdrop,.mm,.mlogo')) { closeMenus(ses); $$('.mm.on,.mlogo.on', desk).forEach(x => x.classList.remove('on')); } });
};

/* ================= панели (Linux, Unix, OS/2, BeOS, RISC OS…) ================= */
PAR.panels = ses => {
  const { sk, it } = ses, pn = sk.pn || 'none';
  const panels = pn === 'none' ? [] : pn.split('|').map(s => { const [pos, items] = s.split(':'); return { pos, items: items.split(',') }; });
  const dockApps = ['files', 'browser', 'mail', 'music', 'photos', 'slider', 'notes', 'term', 'settings'];
  const W = w => {
    const M = (lbl, ico) => `<button class="pmb" data-menu="1">${ico ? SG.ico(ico, 16) : ''}${lbl ? `<span>${lbl}</span>` : ''}</button>`;
    switch (w) {
      case 'menu': return M('Меню', 'dots');
      case 'menu2': return `<button class="pmb" data-menu="1"><span>Приложения</span></button><button class="pmb" data-app="files"><span>Переходы</span></button><button class="pmb" data-app="settings"><span>Система</span></button>`;
      case 'kmenu': case 'fmenu': case 'lmenu': case 'rmenu': case 'zmenu': case 'bmenu': case 'emenu': return M('', 'sparkle');
      case 'xmenu': return M('Приложения', 'sparkle');
      case 'mmenu': return M('Меню', 'sparkle');
      case 'fly': return M('Пуск', 'sparkle');
      case 'apps': return M('Приложения', '');
      case 'activities': return `<button class="pmb" data-ovw="1"><span>Обзор</span></button>`;
      case 'launcher': return `<button class="pmb launcher" data-ovw="1"><i></i></button>`;
      case 'toolchest': return M('Инструменты', 'dots');
      case 'tasks': return '<div class="ptasks"></div>';
      case 'quick': return `<div class="pquick">${['browser', 'files', 'term'].map(a => `<button data-app="${a}" title="${SG.APPS[a].n}">${SG.ico(SG.APPS[a].g, 16)}</button>`).join('')}</div>`;
      case 'shelfc': return `<div class="pshelf">${['browser', 'files', 'mail', 'music', 'slider', 'settings'].map(a => `<button data-app="${a}"><span class="aicon st-flat sh-circle" style="--ac:${SG.APPS[a].c}"><span class="aig">${SG.ico(SG.APPS[a].g, 16)}</span></span></button>`).join('')}</div>`;
      case 'ws': return `<div class="pws">${[1, 2, 3, 4].map(i => `<i class="${i === 1 ? 'on' : ''}"></i>`).join('')}</div>`;
      case 'tray': return `<div class="ptray">${SG.ico('wifi', 14)}${SG.ico('vol', 14)}${SG.ico('battery', 16)}</div>`;
      case 'clock': return '<span class="pclock"></span>';
      case 'clockc': return '<span class="pclock c"></span>';
      case 'spacer': return '<span class="grow"></span>';
      case 'show': return `<button data-show="1" title="Рабочий стол">${SG.ico('monitor', 14)}</button>`;
      case 'trash': return `<button data-app="trash">${SG.ico('trash', 14)}</button>`;
      case 'title': return `<span class="ptitle">${esc(it.name)}</span>`;
      case 'warp': return `<button class="pmb" data-menu="1">${SG.ico('sparkle', 14)}<span>Рабочий стол</span></button><div class="ptasks"></div><span class="grow"></span><span class="pclock"></span>`;
      case 'iconbar': return `<div class="pquick">${['files', 'term'].map(a => `<button data-app="${a}">${SG.ico(a === 'files' ? 'disk' : 'term', 22)}<small>${a === 'files' ? ':0' : 'Задачи'}</small></button>`).join('')}</div><span class="grow"></span><div class="pquick">${['slider', 'notes', 'paint', 'settings'].map(a => `<button data-app="${a}">${SG.ico(SG.APPS[a].g, 22)}<small>${SG.APPS[a].n}</small></button>`).join('')}</div><button class="pmb" data-menu="1">${SG.ico('dots', 18)}</button>`;
      case 'deskbar': return `<button class="pmb" data-menu="1">${SG.ico('sparkle', 16)}<span>${esc(it.name.split(' ')[0])}</span></button><div class="pdb"><span class="pclock"></span>${SG.ico('vol', 13)}</div><div class="ptasks v"></div>`;
      case 'cde': return `<div class="cdep"><span class="pclock big"></span><button data-app="calendar">${SG.ico('calendar', 26)}</button><button data-app="files">${SG.ico('folder', 26)}</button><button data-app="notes">${SG.ico('notes', 26)}</button><div class="cdews">${['Один', 'Два', 'Три', 'Четыре'].map((n, i) => `<i class="${i ? '' : 'on'}">${n}</i>`).join('')}</div><button data-app="mail">${SG.ico('mail', 26)}</button><button data-app="slider">${SG.ico('slider', 26)}</button><button class="pmb" data-menu="1">${SG.ico('dots', 26)}</button><button data-off="1">${SG.ico('power', 26)}</button></div>`;
      case 'shelf': return `<div class="pquick v">${['files', 'term', 'browser', 'slider', 'notes', 'settings'].map(a => `<button data-app="${a}">${SG.ico(SG.APPS[a].g, 22)}</button>`).join('')}</div>`;
      default: return '';
    }
  };
  ses.scr.innerHTML = `<div class="desk pdk pw-${sk.w}${sk.dark ? ' dark' : ''}${sk.qubes ? ' qubes' : ''}${sk.dgrid ? ' dgrid' : ''}" style="background:${SG.wall(it, ses.wp)};--pc:${SG.dark(it.c1, .15)};--acc2:${it.c2}">
    ${panels.map(p => `<div class="pnl pnl-${p.pos} pst-${sk.w}">${p.items.map(W).join('')}</div>`).join('')}
    <div class="dicons"></div><div class="wlayer"></div>
    ${sk.dk ? `<div class="ldock ld-${sk.dks} ldp-${sk.dk}">${(sk.dks === 'ubuntu' || sk.dks === 'unity' ? dockApps.concat(['__grid']) : sk.dks === 'deepin' ? ['__grid'].concat(dockApps) : dockApps).map(a => a === '__grid' ? `<div class="ldi" data-ovw="1">${SG.ico('dots', 22)}</div>` : `<div class="ldi" data-app="${a}" title="${SG.APPS[a].n}">${SG.appIcon(a, sk.ic === 'retro' ? 'flat' : sk.ic || 'flat', sk.ic === 'round' ? 'circle' : 'rsq', false)}<i class="run"></i></div>`).join('')}${sk.dks === 'deepin' ? `<div class="ldtray"><span class="pclock"></span></div>` : ''}</div>` : ''}
    <div class="pmenu"></div><div class="ovw"><div class="ovs">${SG.ico('search', 16)} <span>Поиск приложений</span></div><div class="ovg">${PC_APPS.map(a => `<div class="ovi" data-app="${a}">${SG.appIcon(a, 'flat', sk.ic === 'round' ? 'circle' : 'rsq', false)}<span>${appName(a, ses)}</span></div>`).join('')}</div></div><div class="balloon pbal"></div><div class="ctx"></div></div>`;
  const desk = $('.desk', ses.scr), layer = $('.wlayer', desk), wm = OS.makeWM(ses, layer, sk.w || 'adwaita');
  ses.open = id => { closeMenus(ses); return wm.open(id); };
  ses.notify = (a, b) => balloon(ses, $('.balloon', desk), a, b);
  if (sk.di || sk.dclick || sk.dgrid) { $('.dicons', desk).innerHTML = ICONSET(ses, sk.dgrid ? PC_APPS.slice(0, 12) : ['files', 'trash', 'slider', 'term'], { files: 'Домашняя папка' }); wireIcons(ses, desk); }
  $$('[data-app]', desk).forEach(b => { if (!b.closest('.dicons,.ovw')) b.onclick = e => { e.stopPropagation(); const w = wm.wins.find(x => x.id === b.dataset.app); if (w) wm.restore(w); else ses.open(b.dataset.app); }; });
  $$('[data-off]', desk).forEach(b => b.onclick = () => OS.askOff());
  const ovw = $('.ovw', desk); ovw.classList.add('ov-' + (sk.menu || 'overview'));
  $$('.ovi', ovw).forEach(i => i.onclick = () => ses.open(i.dataset.app));
  ovw.onclick = e => { if (e.target === ovw) closeMenus(ses); };
  $$('[data-ovw]', desk).forEach(b => b.onclick = e => { e.stopPropagation(); const o = ovw.classList.contains('open'); closeMenus(ses); if (!o) { ovw.classList.add('open'); SG.snd.play('nav'); } });
  const pm = $('.pmenu', desk);
  $$('[data-menu]', desk).forEach(b => b.onclick = e => {
    e.stopPropagation(); const o = pm.classList.contains('open') && pm._b === b; closeMenus(ses); if (o) return;
    if (['grid', 'overview', 'dash', 'chrome'].includes(sk.menu)) { ovw.classList.add('open'); return; }
    pm.className = 'pmenu pm-' + (sk.menu || 'simple') + ' open'; pm._b = b; b.classList.add('on');
    pm.innerHTML = `<div class="pmh">${SG.avatar(S.nick, 30)} <b>${esc(S.nick)}</b></div>` + CATS.map(c => `<div class="pmc"><div class="pmct">${c[0]}</div>${c[1].map(a => `<div class="pmi" data-app="${a}">${SG.ico(SG.APPS[a].g, 16)}<span>${appName(a, ses)}</span></div>`).join('')}</div>`).join('') + `<div class="pmi off" data-off="1">${SG.ico('power', 16)}<span>Выход…</span></div>`;
    const r = b.getBoundingClientRect(), dr = desk.getBoundingClientRect(), k = ses.k || 1, top = (r.top - dr.top) / k;
    pm.style.left = Math.min((r.left - dr.left) / k, ses.W - 280) + 'px';
    if (top > ses.H / 2) { pm.style.top = 'auto'; pm.style.bottom = (ses.H - top + 2) + 'px'; } else { pm.style.bottom = 'auto'; pm.style.top = (top + r.height / k + 2) + 'px'; }
    $$('[data-app]', pm).forEach(i => i.onclick = ev => { ev.stopPropagation(); ses.open(i.dataset.app); });
    $$('[data-off]', pm).forEach(i => i.onclick = ev => { ev.stopPropagation(); closeMenus(ses); OS.askOff(); });
  });
  $$('[data-show]', desk).forEach(b => b.onclick = () => wm.wins.forEach(w => wm.minimize(w)));
  // меню по клику на рабочий стол (fvwm, Plan 9, BeOS…)
  const ctx = $('.ctx', desk);
  desk.addEventListener('pointerdown', e => { if (!e.target.closest('.pmenu,.pmb,.ovw,.ctx,[data-ovw]')) closeMenus(ses); });
  if (sk.dclick || !panels.length) desk.addEventListener('click', e => {
    if (e.target !== desk && e.target !== layer) return; const dr = desk.getBoundingClientRect(), k = ses.k || 1;
    ctx.innerHTML = `<div class="ctxt">${esc(it.name)}</div>` + PC_APPS.slice(0, 12).map(a => `<div class="ctxi" data-app="${a}">${appName(a, ses)}</div>`).join('') + '<div class="ctxi" data-off="1">Выход</div>';
    ctx.style.left = Math.min((e.clientX - dr.left) / k, ses.W - 180) + 'px'; ctx.style.top = Math.min((e.clientY - dr.top) / k, ses.H - 330) + 'px'; ctx.classList.add('open');
    $$('[data-app]', ctx).forEach(i => i.onclick = ev => { ev.stopPropagation(); ses.open(i.dataset.app); }); $$('[data-off]', ctx).forEach(i => i.onclick = () => OS.askOff());
  });
  if (!panels.length && !sk.dk) ses.timers.push(setTimeout(() => { if (cur === ses) balloon(ses, $('.balloon', desk), 'Подсказка', 'Нажми на пустое место рабочего стола — откроется меню программ'); }, 600));
  if (sk.pager) desk.insertAdjacentHTML('beforeend', `<div class="pager">${[1, 2, 3, 4].map(i => `<i class="${i === 1 ? 'on' : ''}"></i>`).join('')}</div>`);
  tick(ses, () => $$('.pclock', desk).forEach(c => c.textContent = c.classList.contains('c') ? new Date().toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric', month: 'short' }) + ' ' + SG.time() : SG.time()), 10000);
  const pt = $$('.ptasks', desk);
  wm.onChange = () => {
    pt.forEach(p => { p.innerHTML = wm.wins.map((w, i) => `<button class="ptb${wm.active === w ? ' on' : ''}" data-i="${i}">${SG.ico(SG.APPS[w.id].g, 14)}<span>${esc(w.title)}</span></button>`).join(''); $$('.ptb', p).forEach(b => b.onclick = () => wm.toggle(wm.wins[+b.dataset.i])); });
    $$('.ldi[data-app]', desk).forEach(d => d.classList.toggle('on', wm.wins.some(w => w.id === d.dataset.app)));
  };
};

/* ================= текстовая консоль ================= */
PAR.tty = ses => {
  const { sk, it } = ses, t = sk.t || 'dos';
  ses.scr.innerHTML = `<div class="ttyw tty-${t}"><div class="ttyh"></div></div>`;
  const host = it.name.split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '') || 'sg';
  const term = SG.Term($('.ttyh', ses.scr), { ses, flavor: t === 'dos' ? 'dos' : t === 'cpm' ? 'cpm' : 'unix', host, full: true, onExit: () => OS.askOff() });
  ses.open = id => { if (id === 'slider') term.run('slider'); };
  ses.notify = () => term.hint();
  ses.back = () => false;
  ses.cleanups.push(() => term.destroy());
  term.boot();
};

})(window.SG);
