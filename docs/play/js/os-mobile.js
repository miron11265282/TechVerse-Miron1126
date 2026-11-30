/* miron1126 TechVerse — мобильные и прочие устройства: смартфоны, Windows Phone,
 * кнопочные телефоны и КПК, часы, телевизоры, гарнитуры */
'use strict';
(function (SG) {
const { $, $$, esc } = SG;
const OS = SG.OS, PAR = OS.PAR;
const el = h => SG.ui.el(h);
let S;
const ICO = (id, st, sh) => SG.appIcon(id, st, sh, false);

/* ================= смартфоны и планшеты ================= */
const PHONE_APPS = ['slider', 'phone', 'msgs', 'browser', 'camera', 'photos', 'music', 'mail', 'maps', 'clock', 'calendar', 'weather', 'notes', 'calc', 'contacts', 'store', 'video', 'files', 'paint', 'mines', 'snake', 'term', 'settings', 'about'];
const sbIcons = () => `${SG.ico('signal', 13)}${SG.ico('wifi', 13)}${SG.ico('battery', 17)}`;
function clockWidget(ses, kind) {
  const d = new Date(), hh = String(d.getHours()).padStart(2, '0'), mm = String(d.getMinutes()).padStart(2, '0'), date = SG.dateLong(d);
  const temp = SG.randi(-8, 27);
  switch (kind) {
    case 'flip': return `<div class="w-flip"><div class="wfc"><span>${hh}</span><span>${mm}</span></div><div class="wfd">${SG.ico('weather', 18)} ${temp}° · ${date}</div></div>`;
    case 'stacked': return `<div class="w-stack"><b>${hh}</b><b>${mm}</b><span>${date}</span></div>`;
    case 'glance': return `<div class="w-glance"><b>${date}</b><span>${SG.ico('weather', 16)} ${temp}°</span></div>`;
    case 'big': return `<div class="w-big"><b>${hh}:${mm}</b><span>${date}</span></div>`;
    case 'dots': return `<div class="w-dots"><b>${hh}<i>:</i>${mm}</b><span>${date.toUpperCase()}</span></div>`;
    case 'analog': { const h = d.getHours() % 12 * 30 + d.getMinutes() / 2, m = d.getMinutes() * 6; return `<div class="w-analog"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#888" stroke-width="3"/>${Array.from({ length: 12 }, (_, i) => `<path d="M50 8v7" stroke="#555" stroke-width="2.4" transform="rotate(${i * 30} 50 50)"/>`).join('')}<path d="M50 50V26" stroke="#222" stroke-width="5" stroke-linecap="round" transform="rotate(${h} 50 50)"/><path d="M50 50V14" stroke="#222" stroke-width="3" stroke-linecap="round" transform="rotate(${m} 50 50)"/><circle cx="50" cy="50" r="4" fill="#c00"/></svg></div>`; }
    case 'thin': return `<div class="w-thin"><b>${hh}:${mm}</b><span>${date.toUpperCase()}</span></div>`;
    default: return '';
  }
}
PAR.phone = ses => {
  S = SG.S;
  const { sk, it } = ses, era = sk.era || 'mat', tablet = it.dev === 'tablet';
  const iosish = /^ios|meego/.test(era), oldios = era === 'ios1' || era === 'ios4';
  const shape = sk.shape || 'rsq', ist = sk.ic === 'gloss' ? 'gloss' : sk.mono ? 'mono' : 'flat';
  const cols = sk.cols || 4, drawer = !!sk.drawer;
  const clk = sk.clk || (era === 'and1' || era === 'and2' ? 'analog' : era === 'holo' || era === 'kitkat' ? 'thin' : era === 'you' || era === 'exp' ? 'glance' : '');
  const homeApps = drawer ? ['slider', 'browser', 'photos', 'music', 'maps', 'weather', 'store', 'mail'] : PHONE_APPS;
  const dockApps = iosish ? ['phone', 'mail', 'browser', 'music'] : ['phone', 'msgs', 'browser', 'camera'];
  const perPage = tablet ? cols * 4 : cols * (cols === 3 ? 4 : 5);
  const rest = homeApps.filter(a => !dockApps.includes(a));
  const pages = []; for (let i = 0; i < rest.length; i += perPage - (pages.length === 0 && (clk || sk.widgets || sk.tiles) ? cols * (tablet ? 1 : 2) : 0)) { const n = perPage - (pages.length === 0 && (clk || sk.widgets || sk.tiles) ? cols * (tablet ? 1 : 2) : 0); pages.push(rest.slice(i, i + n)); if (pages.length > 4) break; }
  const icon = id => `<div class="pi${sk.tiles && (id === 'slider' || id === 'browser') ? ' big' : ''}" data-app="${id}">${ICO(id, ist, shape)}<span>${SG.APPS[id].n}</span></div>`;
  const widgetsHTML = sk.widgets ? `<div class="wrow"><div class="wid wid-sl" data-app="slider">${SG.ico('slider', 22)}<b>Слайдер</b><span>Оцени систему</span><em>${SG.money(SG.baseVal(ses.inst))}</em></div><div class="wid wid-we">${SG.ico('weather', 22)}<b>${SG.randi(-5, 26)}°</b><span>Переменная облачность</span></div></div>` : clk ? `<div class="wclk">${clockWidget(ses, clk)}</div>` : '';
  const navHTML = { nav3: `<div class="pnav n3"><button data-nav="back">${SG.ico('back', 18)}</button><button data-nav="home"><i class="nh"></i></button><button data-nav="recent"><i class="nr"></i></button></div>`, pill: `<div class="pnav np"><button data-nav="back">${SG.ico('back', 16)}</button><button data-nav="home"><i class="npl"></i></button><span></span></div>`, gest: `<div class="pnav ng"><button data-nav="home"><i class="ngl"></i></button></div>` }[sk.hw] || (sk.ind ? `<div class="pnav ng ios"><button data-nav="home"><i class="ngl"></i></button></div>` : '');
  const dockHTML = sk.dock === 'none' ? '' : `<div class="pdock dk-${sk.dock || 'glass'}">${sk.dock === 'tab' ? `<div class="dtab" data-drawer="1">${SG.ico('up', 16)}</div>` : ''}${(sk.dock === 'btn' ? [dockApps[0], dockApps[1], '__d', dockApps[2], dockApps[3]] : dockApps).map(a => a === '__d' ? `<div class="pi dbtn" data-drawer="1"><div class="aicon st-flat sh-circle" style="--ac:#ffffff33"><span class="aig">${SG.ico('dots', 22)}</span></div></div>` : `<div class="pi" data-app="${a}">${ICO(a, ist, shape)}</div>`).join('')}</div>`;
  ses.scr.innerHTML = `<div class="ph era-${era} sh-${shape}${sk.dark ? ' dark' : ''}${sk.glass ? ' glass' : ''}${sk.mono ? ' mono' : ''}${sk.gamer ? ' gamer' : ''}${tablet ? ' tablet' : ''} sb-${sk.sb || 'clear'} ah-${sk.ah || 'mat'}" style="--acc:${it.c2};--cols:${cols}">
    <div class="phwall" style="background:${sk.home === 'black' ? '#000' : SG.wall(it, ses.wp, !tablet)}"></div>
    <div class="sbar"><span class="sbl">${oldios ? 'SG' : SG.time()}</span><span class="sbc">${oldios ? SG.time() : ''}</span><span class="sbr">${sbIcons()}</span></div>
    <div class="phhome"><div class="phpages">${pages.map((p, i) => `<div class="phpage">${i === 0 ? widgetsHTML : ''}${sk.search === 'top' && i === 0 ? `<div class="psearch top">${SG.ico('search', 16)}<span>Поиск</span></div>` : ''}<div class="pgrid">${p.map(icon).join('')}</div></div>`).join('')}</div>
      ${pages.length > 1 ? `<div class="pdots">${pages.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>` : ''}
      ${sk.search === 'bottom' ? `<div class="psearch bot">${SG.ico('search', 16)}<span>Поиск</span>${SG.ico('sparkle', 16)}</div>` : ''}
      ${drawer && sk.dock === 'swipe' ? `<div class="pswipe" data-drawer="1">${SG.ico('up', 18)}</div>` : ''}${dockHTML}</div>
    ${drawer ? `<div class="pdrawer"><div class="pds">${SG.ico('search', 16)}<span>Поиск приложений</span></div><div class="pdg">${PHONE_APPS.slice().sort((a, b) => SG.APPS[a].n.localeCompare(SG.APPS[b].n)).map(icon).join('')}</div></div>` : ''}
    <div class="papp"><div class="pah"><button class="pab">${SG.ico('back', 20)}<span>${iosish ? 'Домой' : ''}</span></button><span class="pat"></span></div><div class="pabody"></div></div>
    <div class="pshade qs-${sk.qs || 'mat'}"><div class="psh-h"><b class="psh-t"></b><span>${SG.dateLong()}</span></div>
      <div class="qgrid">${[['wifi', 'Wi-Fi', 1], ['vol', 'Звук', 1], ['flash', 'Фонарик', 0], ['plane', 'Полёт', 0], ['rotate', 'Поворот', 1], ['moon', 'Не беспокоить', 0], ['sun', 'Яркость', 1], ['lock', 'Блокировка', 0]].map(q => `<button class="qt${q[2] ? ' on' : ''}" data-q="${q[0]}">${SG.ico(q[0], 20)}<span>${q[1]}</span></button>`).join('')}</div>
      <div class="qbright">${SG.ico('sun', 16)}<input type="range" min="40" max="100" value="100"></div><div class="pnotes"></div><div class="psh-close">${SG.ico('up', 18)}</div></div>
    <div class="plock lk-${sk.lock || 'up'}"></div>
    <div class="pbanner"></div>${navHTML}${sk.hw === 'notch' ? '<div class="notch"></div>' : sk.hw === 'island' || sk.hw === 'gest' && era === 'exp' ? '<div class="island"></div>' : ''}${sk.launcher === 'left' ? `<div class="ubl">${dockApps.concat(['slider', 'files', 'settings']).map(a => `<div class="pi" data-app="${a}">${ICO(a, 'flat', 'rsq')}</div>`).join('')}</div>` : ''}</div>`;
  const ph = $('.ph', ses.scr), app = $('.papp', ph), shade = $('.pshade', ph), lock = $('.plock', ph), dr = $('.pdrawer', ph);
  let clean = null;
  const closeApp = () => { if (!app.classList.contains('open')) return false; try { clean && clean(); } catch (e) {} clean = null; app.classList.remove('open'); app.classList.add('closing'); setTimeout(() => { app.classList.remove('closing'); $('.pabody', app).innerHTML = ''; }, 260); ses.busy = false; return true; };
  ses.appClean = () => { try { clean && clean(); } catch (e) {} };
  const openApp = (id, srcEl) => {
    const I = SG.APPIMPL[id]; if (!I) return; closeApp(); closeAll();
    $('.pat', app).textContent = SG.APPS[id].n; app.style.setProperty('--ac', SG.APPS[id].c);
    if (srcEl) { const r = srcEl.getBoundingClientRect(), pr = ph.getBoundingClientRect(), k = ses.k || 1; app.style.transformOrigin = `${(r.left - pr.left + r.width / 2) / k}px ${(r.top - pr.top + r.height / 2) / k}px`; } else app.style.transformOrigin = '50% 50%';
    app.classList.add('open'); SG.snd.play('tap'); $('.pbanner', ph).classList.remove('open');
    clean = I.render($('.pabody', app), OS.mkCtx(ses, null, tablet ? 'full' : 'phone', closeApp)) || null;
  };
  const closeAll = () => { shade.classList.remove('open'); dr && dr.classList.remove('open'); };
  ses.open = id => openApp(id);
  ses.notify = (a, b) => {
    const bn = $('.pbanner', ph); bn.innerHTML = `<div class="pbn">${ICO('slider', ist, shape)}<div><b>${esc(a)}</b><span>${esc(b)}</span></div><small>сейчас</small></div>`; bn.classList.add('open'); SG.snd.play('notify'); SG.vib(30);
    bn.onclick = () => { bn.classList.remove('open'); if (a === 'Слайдер') openApp('slider'); }; ses.timers.push(setTimeout(() => bn.classList.remove('open'), 6000));
    $('.pnotes', ph).innerHTML = `<div class="pnote" data-app="slider">${SG.ico('slider', 18)}<div><b>${esc(a)}</b><span>${esc(b)}</span></div></div>`; $('.pnote', ph).onclick = () => openApp('slider');
  };
  ses.back = () => { if (shade.classList.contains('open')) { shade.classList.remove('open'); return true; } if (closeApp()) return true; if (dr && dr.classList.contains('open')) { dr.classList.remove('open'); return true; } const pg = $('.phpages', ph); if (pg && pg.scrollLeft > 10) { pg.scrollTo({ left: 0, behavior: 'smooth' }); return true; } return false; };
  ses.hw = k => { if (k === 'home') { if (!lock.classList.contains('gone')) { unlock(); return; } closeAll(); closeApp(); const pg = $('.phpages', ph); pg && pg.scrollTo({ left: 0, behavior: 'smooth' }); } else if (k === 'back') ses.back(); else if (k === 'menu') { if (dr) dr.classList.toggle('open'); else shade.classList.toggle('open'); } else if (k === 'search') openApp('browser'); };
  // жесты и клики
  $$('[data-app]', ph).forEach(a => a.addEventListener('click', e => { e.stopPropagation(); openApp(a.dataset.app, a); }));
  $$('[data-drawer]', ph).forEach(a => a.addEventListener('click', e => { e.stopPropagation(); dr && dr.classList.add('open'); SG.snd.play('nav'); }));
  $('.pab', app).onclick = closeApp;
  $$('[data-nav]', ph).forEach(b => b.onclick = e => { e.stopPropagation(); SG.snd.play('tap'); SG.vib(8); const n = b.dataset.nav; if (n === 'back') ses.back(); else if (n === 'home') ses.hw('home'); else shade.classList.toggle('open'); });
  $('.sbar', ph).onclick = () => { shade.classList.toggle('open'); SG.snd.play('nav'); };
  $('.psh-close', ph).onclick = () => shade.classList.remove('open');
  $$('.qt', ph).forEach(q => q.onclick = () => { q.classList.toggle('on'); SG.snd.play('tap'); if (q.dataset.q === 'vol') { S.set.sound = q.classList.contains('on'); SG.snd.setVol(); SG.save(); } if (q.dataset.q === 'flash') ph.classList.toggle('torch', q.classList.contains('on')); });
  $('.qbright input', ph).oninput = e => ses.scr.style.filter = `brightness(${e.target.value / 100})`;
  // свайп вниз от строки состояния / вверх для ящика
  let sy = null, sx = 0;
  ph.addEventListener('pointerdown', e => { const r = ph.getBoundingClientRect(), y = (e.clientY - r.top) / (ses.k || 1); sy = y; sx = e.clientX; });
  ph.addEventListener('pointerup', e => {
    if (sy == null) return; const r = ph.getBoundingClientRect(), y = (e.clientY - r.top) / (ses.k || 1), dy = y - sy; const start = sy; sy = null;
    if (!lock.classList.contains('gone')) return;
    if (start < 50 && dy > 60) { shade.classList.add('open'); return; }
    if (dy < -80 && start > ses.H * .55 && dr && !app.classList.contains('open') && !shade.classList.contains('open')) dr.classList.add('open');
    if (dy < -80 && sk.ind && start > ses.H - 60 && app.classList.contains('open')) closeApp();
  });
  const pg = $('.phpages', ph);
  if (pg) { pg.addEventListener('scroll', () => { const i = Math.round(pg.scrollLeft / pg.clientWidth); $$('.pdots i', ph).forEach((d, j) => d.classList.toggle('on', i === j)); }); pg.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { pg.scrollLeft += e.deltaY > 0 ? pg.clientWidth : -pg.clientWidth; e.preventDefault(); } }, { passive: false }); $$('.pdots i', ph).forEach((d, j) => d.onclick = () => pg.scrollTo({ left: j * pg.clientWidth, behavior: 'smooth' })); }
  // часы
  OS.tick(ses, () => { const t = SG.time(); const l = $('.sbl', ph), c = $('.sbc', ph); if (oldios) c.textContent = t; else l.textContent = t; $('.psh-t', ph).textContent = t; $$('.lkt b', ph).forEach(b => b.textContent = t); }, 10000);
  // экран блокировки
  const d = new Date(), lk = sk.lock || 'up';
  const lockInner = {
    slide: `<div class="lkbar top"><b>${SG.time(d)}</b><span>${SG.dateLong(d)}</span></div><div class="lkbar bot"><div class="slt"><div class="slk">${SG.ico('fwd', 22)}</div><span>разблокируйте</span></div></div>`,
    swipe: `<div class="lkt c"><b>${SG.time(d)}</b><span>${SG.dateLong(d)}</span></div><div class="lkh">‹ Смахните, чтобы разблокировать</div>`,
    up: `<div class="lkt c"><b>${SG.time(d)}</b><span>${SG.dateLong(d)}</span></div><div class="lknote">${SG.ico('slider', 16)} <span>Слайдер · оцени эту систему</span></div><div class="lkh">${SG.ico('up', 16)} Проведите вверх, чтобы открыть</div>`,
    drag: `<div class="lkt l"><b>${SG.time(d)}</b><span>${SG.dateLong(d)}</span></div><div class="lktab">${SG.ico('lock', 20)}<span>Потяните, чтобы разблокировать</span></div>`,
    circle: `<div class="lkt c thin"><b>${SG.time(d)}</b><span>${SG.dateLong(d).toUpperCase()}</span></div><div class="lkring"><i>${SG.ico('lock', 26)}</i></div><div class="lkh">Нажмите на замок</div>`
  }[lk] || '';
  lock.innerHTML = `<div class="lkwall" style="background:${SG.wall(it, 1, !tablet)}"></div>${lockInner}`;
  const unlock = () => { if (lock.classList.contains('gone')) return; lock.classList.add('gone'); SG.sysSnd.unlock(ses); SG.vib(15); };
  if (lk === 'slide') {
    const knob = $('.slk', lock), track = $('.slt', lock); let x0 = null;
    knob.addEventListener('pointerdown', e => { x0 = e.clientX; knob.setPointerCapture(e.pointerId); });
    knob.addEventListener('pointermove', e => { if (x0 == null) return; const dx = SG.clamp((e.clientX - x0) / (ses.k || 1), 0, track.clientWidth - knob.clientWidth - 8); knob.style.transform = `translateX(${dx}px)`; if (dx >= track.clientWidth - knob.clientWidth - 12) { x0 = null; unlock(); } });
    knob.addEventListener('pointerup', () => { x0 = null; knob.style.transform = ''; });
    lock.addEventListener('click', e => { if (!e.target.closest('.slk')) { track.classList.add('nudge'); setTimeout(() => track.classList.remove('nudge'), 500); } });
    knob.addEventListener('click', unlock);
  } else lock.addEventListener('click', unlock);
  ses.keys.push(e => { if (!lock.classList.contains('gone') && (e.key === 'Enter' || e.key === ' ')) { unlock(); return true; } });
};

/* ================= Windows Phone ================= */
PAR.wp = ses => {
  S = SG.S;
  const { it } = ses, acc = it.c2;
  const T = [['phone', 'm'], ['msgs', 'm'], ['slider', 'w'], ['mail', 'm'], ['browser', 'm'], ['photos', 'w'], ['music', 'm'], ['store', 'm'], ['maps', 's'], ['clock', 's'], ['calc', 's'], ['weather', 's'], ['calendar', 'w'], ['camera', 'm'], ['contacts', 'm'], ['mines', 's'], ['snake', 's'], ['notes', 's'], ['settings', 's']];
  const all = SG.APP_ORDER.slice().sort((a, b) => SG.APPS[a].n.localeCompare(SG.APPS[b].n));
  let letter = '';
  ses.scr.innerHTML = `<div class="wpw" style="--acc:${acc}"><div class="sbar wpsb"><span class="grow"></span>${SG.ico('signal', 12)}${SG.ico('battery', 16)}<span class="wpt">${SG.time()}</span></div>
    <div class="wpscroll"><div class="wpstart"><div class="wptiles">${T.map(([id, sz]) => `<div class="wpt-${sz} wpti" data-app="${id}"><div class="wpf">${SG.ico(SG.APPS[id].g, sz === 's' ? 26 : 40)}</div>${id === 'slider' ? `<div class="wpb"><b>Слайдер</b><span>Оцени систему · ${SG.money(SG.baseVal(ses.inst))}</span></div>` : id === 'calendar' ? `<div class="wpb"><b>${new Date().getDate()}</b><span>${new Date().toLocaleDateString('ru-RU', { weekday: 'long' })}</span></div>` : id === 'photos' ? `<div class="wpb ph">${SG.emb(it)}</div>` : ''}${sz !== 's' ? `<span class="wpl">${SG.APPS[id].n}</span>` : ''}</div>`).join('')}</div><button class="wparr">${SG.ico('fwd', 20)}</button></div>
    <div class="wplist"><div class="wpls">${SG.ico('search', 16)}</div>${all.map(a => { const L = SG.APPS[a].n[0].toLowerCase(); const h = L !== letter ? `<div class="wplh">${L}</div>` : ''; letter = L; return h + `<div class="wpli" data-app="${a}"><span class="wpi">${SG.ico(SG.APPS[a].g, 22)}</span>${SG.APPS[a].n}</div>`; }).join('')}</div></div>
    <div class="wpapp"><div class="wpah"><small></small><h1></h1></div><div class="wpab"></div></div><div class="wpbn"></div>
    <div class="wplock"><div class="wplk-b" style="background:${SG.wall(it, 1, true)}"></div><div class="wplk-t"><b>${SG.time()}</b><span>${SG.dateLong()}</span></div></div></div>`;
  const w = $('.wpw', ses.scr), app = $('.wpapp', w), sc = $('.wpscroll', w); let clean = null;
  const closeApp = () => { if (!app.classList.contains('open')) return false; try { clean && clean(); } catch (e) {} clean = null; app.classList.remove('open'); $('.wpab', app).innerHTML = ''; ses.busy = false; return true; };
  ses.appClean = () => { try { clean && clean(); } catch (e) {} };
  const open = id => { const I = SG.APPIMPL[id]; if (!I) return; closeApp(); $('small', app).textContent = SG.APPS[id].n.toUpperCase(); $('h1', app).textContent = SG.APPS[id].n.toLowerCase(); app.classList.add('open'); SG.snd.play('tap'); clean = I.render($('.wpab', app), OS.mkCtx(ses, null, 'phone', closeApp)) || null; };
  ses.open = open;
  ses.notify = (a, b) => { const n = $('.wpbn', w); n.innerHTML = `<b>${esc(a)}</b> ${esc(b)}`; n.classList.add('open'); n.onclick = () => { n.classList.remove('open'); open('slider'); }; ses.timers.push(setTimeout(() => n.classList.remove('open'), 6000)); };
  ses.back = () => closeApp() || (sc.scrollLeft > 10 ? (sc.scrollTo({ left: 0, behavior: 'smooth' }), true) : false);
  ses.hw = k => { if (k === 'back') ses.back(); else if (k === 'home') { closeApp(); sc.scrollTo({ left: 0, behavior: 'smooth' }); $('.wplock', w).classList.add('gone'); } else open('browser'); };
  $$('[data-app]', w).forEach(t => t.addEventListener('click', () => open(t.dataset.app)));
  $('.wparr', w).onclick = () => sc.scrollTo({ left: sc.clientWidth, behavior: 'smooth' });
  const lk = $('.wplock', w); lk.onclick = () => { lk.classList.add('gone'); SG.sysSnd.unlock(ses); };
  ses.keys.push(e => { if (!lk.classList.contains('gone') && e.key === 'Enter') { lk.click(); return true; } });
  OS.tick(ses, () => { $('.wpt', w).textContent = SG.time(); }, 10000);
  OS.tick(ses, () => { const t = $$('.wpt-m,.wpt-w', w); if (!t.length || S.set.fx === 'off') return; SG.pick(t).classList.toggle('flipped'); }, 3000);
};

/* ================= кнопочные телефоны, КПК, плееры ================= */
OS.featBody = (ses, d, w, h) => {
  const b = ses.sk.body;
  const num = '<div class="fnum">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map(k => `<button data-k="${k}">${k}</button>`).join('') + '</div>';
  const dpad = '<div class="fdpad"><button data-k="up"></button><button data-k="left"></button><button data-k="ok"></button><button data-k="right"></button><button data-k="down"></button></div>';
  let keys = '';
  if (b === 'keypad') keys = `<div class="fkeys"><div class="fsoft"><button data-k="sl" class="fsk"></button>${dpad}<button data-k="sr" class="fsk"></button></div><div class="fcall"><button data-k="call" class="green">${SG.ico('phone', 14)}</button><button data-k="end" class="red">${SG.ico('phone', 14)}</button></div>${num}</div>`;
  else if (b === 'qwerty') keys = `<div class="fkeys q"><div class="fqrow"><button data-k="call" class="green">${SG.ico('phone', 13)}</button><button data-k="sl">${SG.ico('menu', 13)}</button><button data-k="ok" class="tpad"></button><button data-k="end">${SG.ico('back', 13)}</button><button data-k="sr" class="red">${SG.ico('phone', 13)}</button></div><div class="fqk">${'ЙЦУКЕНГШЩЗФЫВАПРОЛДЯЧСМИТЬБЮ'.split('').map(c => `<i>${c}</i>`).join('')}</div></div>`;
  else if (b === 'pda') keys = `<div class="fkeys p"><button data-k="sl" class="fsk"></button><button data-k="call" class="pb">${SG.ico('calendar', 13)}</button>${dpad}<button data-k="end" class="pb">${SG.ico('home', 13)}</button><button data-k="sr" class="fsk"></button></div>`;
  else if (b === 'wheel') keys = `<div class="fwheel"><div class="fwr"><button data-k="end" class="fwm">MENU</button><button data-k="left" class="fwl">${SG.ico('prev', 12)}</button><button data-k="right" class="fwrr">${SG.ico('next', 12)}</button><button data-k="down" class="fwp">${SG.ico('playb', 12)}</button><button data-k="ok" class="fwc"></button></div></div>`;
  d.innerHTML = `<div class="fb fb-${b}"><div class="fspk"></div><div class="fbrand">SG MOBILE</div><div class="os-scr" style="width:${w}px;height:${h}px"></div>${keys}</div>`;
  $$('[data-k]', d).forEach(k => k.addEventListener('click', e => { e.stopPropagation(); SG.snd.play('key'); SG.vib(6); fkey(ses, k.dataset.k); }));
  if (b === 'wheel') { const wh = $('.fwr', d); let a0 = null, acc = 0; wh.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; const r = wh.getBoundingClientRect(); a0 = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); wh.setPointerCapture(e.pointerId); }); wh.addEventListener('pointermove', e => { if (a0 == null) return; const r = wh.getBoundingClientRect(), a = Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); let da = a - a0; if (da > Math.PI) da -= 2 * Math.PI; if (da < -Math.PI) da += 2 * Math.PI; acc += da; a0 = a; while (Math.abs(acc) > .45) { fkey(ses, acc > 0 ? 'down' : 'up'); SG.snd.play('tick'); acc -= Math.sign(acc) * .45; } }); wh.addEventListener('pointerup', () => a0 = null); }
};
const KEYMAP = { up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', ok: 'Enter', end: 'Escape', sl: 'F1', sr: 'F2', call: 'F3' };
function fkey(ses, k) { const key = KEYMAP[k] || k; ses.keys.slice().reverse().some(f => f({ key, preventDefault() {}, fake: 1 }) === true); }
PAR.feature = ses => {
  S = SG.S;
  const { sk, it } = ses, ui = sk.ui || 's60';
  const APPS = { s60: ['slider', 'msgs', 'contacts', 'browser', 'music', 'photos', 'camera', 'clock', 'calc', 'notes', 'snake', 'settings'], s40: ['slider', 'msgs', 'contacts', 'music', 'photos', 'clock', 'calc', 'snake', 'settings'], kai: ['slider', 'msgs', 'contacts', 'browser', 'music', 'photos', 'clock', 'calc', 'snake', 'notes', 'settings', 'about'], bb: ['slider', 'mail', 'msgs', 'contacts', 'browser', 'calendar', 'music', 'photos', 'clock', 'calc', 'snake', 'settings'], wm: ['slider', 'mail', 'calendar', 'contacts', 'browser', 'music', 'photos', 'notes', 'calc', 'clock', 'mines', 'settings'], wm65: ['slider', 'mail', 'calendar', 'contacts', 'browser', 'music', 'photos', 'notes', 'calc', 'clock', 'mines', 'snake'], palm: ['slider', 'calendar', 'contacts', 'notes', 'calc', 'clock', 'mail', 'photos', 'music', 'mines', 'snake', 'settings'], ipod: ['slider', 'music', 'photos', 'video', 'snake', 'clock', 'settings', 'about'] }[ui];
  const grid = ['s60', 's40', 'bb', 'palm', 'wm65'].includes(ui), cols = ui === 's40' ? 3 : ui === 'bb' || ui === 'palm' ? 4 : 3;
  ses.scr.innerHTML = `<div class="fp fp-${ui}" style="--acc:${it.c2};--c1:${it.c1}"><div class="fsb"><span>${SG.ico('signal', 11)}</span><span class="fst">${SG.time()}</span><span>${SG.ico('battery', 14)}</span></div><div class="fmain"></div><div class="fsoftl"><span class="fsl"></span><span class="fsc"></span><span class="fsr"></span></div></div>`;
  const fp = $('.fp', ses.scr), main = $('.fmain', fp);
  const soft = (l, c, r) => { $('.fsl', fp).textContent = l || ''; $('.fsc', fp).textContent = c || ''; $('.fsr', fp).textContent = r || ''; };
  let mode = 'idle', sel = 0, clean = null, appId = null;
  const idle = () => {
    mode = 'idle'; appId = null;
    main.innerHTML = ui === 'ipod' ? '' : `<div class="fidle" style="background:${SG.wall(it, 1, true)}"><div class="fop">${ui === 'wm' || ui === 'wm65' || ui === 'palm' ? esc(it.name) : 'SG Mobile'}</div><div class="fclk">${SG.time()}</div><div class="fdate">${SG.dateLong()}</div>${ui === 'wm' ? `<div class="ftoday">${SG.ico('mail', 14)} Нет новых сообщений<br>${SG.ico('calendar', 14)} Нет встреч<br>${SG.ico('slider', 14)} Оцени систему в «Слайдере»</div>` : ''}<div class="fnot">${SG.ico('slider', 12)} Новое: Слайдер</div></div>`;
    soft(ui === 'wm' || ui === 'wm65' ? 'Пуск' : 'Меню', ui === 'kai' ? 'Меню' : '', ui === 'wm' ? 'Контакты' : 'Имена');
    if (ui === 'ipod') menu();
  };
  const menu = () => {
    mode = 'menu'; if (sel >= APPS.length) sel = 0;
    main.innerHTML = grid ? `<div class="fgrid c${cols}">${APPS.map((a, i) => `<div class="fgi${i === sel ? ' on' : ''}" data-i="${i}"><span class="fgic" style="--ac:${SG.APPS[a].c}">${SG.ico(SG.APPS[a].g, ui === 'bb' ? 22 : 26)}</span><span class="fgl">${SG.APPS[a].n}</span></div>`).join('')}</div>${grid ? `<div class="fgt">${SG.APPS[APPS[sel]].n}</div>` : ''}`
      : `<div class="flist">${ui === 'ipod' ? `<div class="flh">${esc(it.name)}</div>` : ''}${APPS.map((a, i) => `<div class="fli${i === sel ? ' on' : ''}" data-i="${i}"><span class="fgic" style="--ac:${SG.APPS[a].c}">${SG.ico(SG.APPS[a].g, 16)}</span><span>${SG.APPS[a].n}</span>${ui === 'ipod' ? '<i>›</i>' : ''}</div>`).join('')}</div>`;
    soft('Выбор', ui === 'kai' ? 'ОК' : '', 'Назад');
    $$('[data-i]', main).forEach(e => e.onclick = () => { sel = +e.dataset.i; openA(APPS[sel]); });
    const on = $('.on', main); on && on.scrollIntoView({ block: 'nearest' });
  };
  const openA = id => {
    const I = SG.APPIMPL[id]; if (!I) return; mode = 'app'; appId = id;
    main.innerHTML = `<div class="fapp"><div class="fah">${SG.APPS[id].n}</div><div class="fab"></div></div>`; soft('Опции', '', 'Назад'); SG.snd.play('tap');
    clean = I.render($('.fab', main), OS.mkCtx(ses, null, 'small', closeA)) || null;
  };
  const closeA = () => { try { clean && clean(); } catch (e) {} clean = null; ses.busy = false; menu(); };
  ses.appClean = () => { try { clean && clean(); } catch (e) {} };
  ses.open = id => openA(id);
  ses.notify = () => { const n = $('.fnot', main); if (n) n.classList.add('open'); };
  ses.back = () => { if (mode === 'app') { closeA(); return true; } if (mode === 'menu' && ui !== 'ipod') { idle(); return true; } return false; };
  ses.keys.push(e => {
    const k = e.key;
    if (mode === 'idle') { if (['Enter', 'F1', 'F2', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(k)) { menu(); return true; } return false; }
    if (mode === 'menu') {
      const n = APPS.length;
      if (k === 'ArrowRight') sel = grid ? (sel + 1) % n : sel; else if (k === 'ArrowLeft') sel = grid ? (sel - 1 + n) % n : sel;
      else if (k === 'ArrowDown') sel = (sel + (grid ? cols : 1)) % n; else if (k === 'ArrowUp') sel = (sel - (grid ? cols : 1) + n) % n;
      else if (k === 'Enter' || k === 'F1') { openA(APPS[sel]); return true; } else if (k === 'Escape' || k === 'F2') { ses.back(); return true; } else return false;
      menu(); SG.snd.play('tick'); return true;
    }
    if (mode === 'app' && (k === 'Escape' || k === 'F2')) { closeA(); return true; }
    return false;
  });
  OS.tick(ses, () => { const t = $('.fst', fp); if (t) t.textContent = SG.time(); const c = $('.fclk', fp); if (c) c.textContent = SG.time(); }, 10000);
  if (ui === 'palm' || ui === 'wm' || ui === 'wm65') main.addEventListener('click', e => { if (mode === 'idle') menu(); });
  idle();
};

/* ================= часы ================= */
PAR.watch = ses => {
  S = SG.S;
  const { sk, it } = ses, round = sk.shape === 'round';
  const apps = ['slider', 'clock', 'music', 'weather', 'calc', 'snake', 'msgs', 'about'];
  ses.scr.innerHTML = `<div class="wt${round ? ' round' : ''} wt-${sk.ui}" style="--acc:${it.c2}"><div class="wtface"><div class="wtc"></div><div class="wtd"></div><div class="wtcomp"><span>${SG.ico('fire', 12)} ${SG.randi(1200, 9800)}</span><span>${SG.ico('battery', 13)} ${SG.randi(40, 100)}%</span></div><div class="wtn">${SG.ico('slider', 12)} Слайдер</div></div>
    <div class="wtapps">${apps.map((a, i) => `<div class="wta" data-app="${a}" style="--ac:${SG.APPS[a].c};--i:${i}">${SG.ico(SG.APPS[a].g, 22)}</div>`).join('')}</div><div class="wtapp"><div class="wtab"></div></div></div>`;
  const w = $('.wt', ses.scr), app = $('.wtapp', w); let clean = null, view = 'face';
  const setView = v => { view = v; w.dataset.v = v; };
  const closeApp = () => { if (view !== 'app') return false; try { clean && clean(); } catch (e) {} clean = null; $('.wtab', app).innerHTML = ''; ses.busy = false; setView('apps'); return true; };
  ses.appClean = () => { try { clean && clean(); } catch (e) {} };
  const open = id => { const I = SG.APPIMPL[id]; if (!I) return; setView('app'); SG.snd.play('tap'); clean = I.render($('.wtab', app), OS.mkCtx(ses, null, 'watch', closeApp)) || null; };
  ses.open = open;
  ses.notify = () => { $('.wtn', w).classList.add('open'); SG.vib([30, 60, 30]); };
  ses.back = () => closeApp() || (view === 'apps' ? (setView('face'), true) : false);
  ses.hw = k => { if (k === 'crown') { if (view === 'face') setView('apps'); else if (view === 'apps') setView('face'); else closeApp(); } };
  $('.wtface', w).onclick = () => setView('apps');
  $('.wtn', w).onclick = e => { e.stopPropagation(); open('slider'); };
  $$('.wta', w).forEach(a => a.onclick = () => open(a.dataset.app));
  OS.tick(ses, () => { $('.wtc', w).textContent = SG.time(); $('.wtd', w).textContent = new Date().toLocaleDateString('ru-RU', { weekday: 'short', day: 'numeric' }).toUpperCase(); }, 5000);
  setView('face');
};

/* ================= телевизоры ================= */
PAR.tv = ses => {
  S = SG.S;
  const { sk, it } = ses, ui = sk.ui || 'atv';
  const rows = [['Приложения', ['slider', 'browser', 'music', 'video', 'photos', 'weather', 'store', 'settings']], ['Игры', ['slider', 'snake', 'mines']], ['Рекомендуем', ['video', 'music', 'photos', 'maps', 'clock', 'about']]];
  const card = (id, i) => `<div class="tvc${id === 'slider' ? ' hot' : ''}" data-app="${id}" tabindex="-1" style="--ac:${SG.APPS[id].c}"><div class="tvci">${SG.ico(SG.APPS[id].g, 40)}</div><span>${SG.APPS[id].n}</span></div>`;
  ses.scr.innerHTML = `<div class="tv tv-${ui}" style="background:${SG.wall(it, 0)}"><div class="tvtop"><b>${esc(it.name)}</b><span class="grow"></span>${SG.ico('wifi', 18)}<span class="tvclk">${SG.time()}</span>${SG.avatar(S.nick, 30)}</div>
    <div class="tvhero"><div class="tvh-t"><small>Сейчас популярно</small><h2>Слайдер</h2><p>Оцени эту систему — останови полоску в центре и продай подороже.</p><button class="tvbtn" data-app="slider">▶ Играть</button></div><div class="tvh-e">${SG.emb(it)}</div></div>
    <div class="tvrows">${rows.map(r => `<div class="tvr"><h3>${r[0]}</h3><div class="tvrl">${r[1].map(card).join('')}</div></div>`).join('')}</div>
    <div class="tvapp"><div class="tvah"><button class="tvback">${SG.ico('back', 22)}</button><b></b></div><div class="tvab"></div></div><div class="tvn"></div></div>`;
  const tv = $('.tv', ses.scr), app = $('.tvapp', tv); let clean = null;
  const closeApp = () => { if (!app.classList.contains('open')) return false; try { clean && clean(); } catch (e) {} clean = null; app.classList.remove('open'); $('.tvab', app).innerHTML = ''; ses.busy = false; return true; };
  ses.appClean = () => { try { clean && clean(); } catch (e) {} };
  const open = id => { const I = SG.APPIMPL[id]; if (!I) return; closeApp(); $('.tvah b', app).textContent = SG.APPS[id].n; app.classList.add('open'); SG.snd.play('nav'); clean = I.render($('.tvab', app), OS.mkCtx(ses, null, 'tv', closeApp)) || null; };
  ses.open = open; ses.back = closeApp;
  ses.notify = (a, b) => { const n = $('.tvn', tv); n.innerHTML = `${SG.ico('slider', 22)} <b>${esc(a)}</b> ${esc(b)}`; n.classList.add('open'); SG.snd.play('notify'); ses.timers.push(setTimeout(() => n.classList.remove('open'), 6000)); };
  $('.tvback', app).onclick = closeApp;
  const items = $$('[data-app]', tv).filter(x => !x.closest('.tvapp')); let fi = 0;
  const focus = i => { fi = SG.clamp(i, 0, items.length - 1); items.forEach((x, j) => x.classList.toggle('focus', j === fi)); items[fi].scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
  items.forEach((x, i) => { x.onclick = () => open(x.dataset.app); x.onmouseenter = () => focus(i); });
  ses.keys.push(e => {
    if (app.classList.contains('open')) return false; const k = e.key, cur = items[fi], r = cur.getBoundingClientRect();
    if (k === 'ArrowRight' || k === 'ArrowLeft') { focus(fi + (k === 'ArrowRight' ? 1 : -1)); SG.snd.play('tick'); return true; }
    if (k === 'ArrowDown' || k === 'ArrowUp') { const dir = k === 'ArrowDown' ? 1 : -1; let best = -1, bd = 1e9; items.forEach((x, j) => { const q = x.getBoundingClientRect(); if ((q.top - r.top) * dir > 10) { const dd = Math.abs(q.top - r.top) * 3 + Math.abs(q.left - r.left); if (dd < bd) { bd = dd; best = j; } } }); if (best >= 0) { focus(best); SG.snd.play('tick'); } return true; }
    if (k === 'Enter') { open(cur.dataset.app); return true; }
    return false;
  });
  focus(0);
  OS.tick(ses, () => { $('.tvclk', tv).textContent = SG.time(); }, 10000);
};

/* ================= гарнитуры (XR) ================= */
PAR.xr = ses => {
  S = SG.S;
  const { sk, it } = ses;
  const apps = ['slider', 'browser', 'photos', 'music', 'mail', 'notes', 'video', 'maps', 'calc', 'clock', 'weather', 'settings', 'mines', 'snake', 'paint', 'about'];
  const room = `linear-gradient(180deg, ${SG.mix('#c8b8a0', it.c1, .35)} 0%, ${SG.mix('#a89880', it.c1, .3)} 62%, ${SG.mix('#6a5a48', it.c1, .3)} 62.2%, ${SG.mix('#4a3e30', it.c1, .3)} 100%)`;
  ses.scr.innerHTML = `<div class="xr xr-${sk.ui}" style="background:${room}"><div class="xrwin1"></div><div class="xrwin2"></div><div class="xrsofa"></div><div class="xrlamp"></div>
    <div class="xrhome"><div class="xrg">${apps.map((a, i) => `<div class="xri" data-app="${a}" style="--i:${i}">${SG.appIcon(a, 'flat', 'circle', false)}<span>${SG.APPS[a].n}</span></div>`).join('')}</div></div>
    <div class="wlayer"></div><button class="xrbtn">${SG.ico('dots', 18)}</button><div class="balloon xrbal"></div></div>`;
  const x = $('.xr', ses.scr), home = $('.xrhome', x), wm = OS.makeWM(ses, $('.wlayer', x), 'glass');
  const showHome = v => home.classList.toggle('hide', !v);
  ses.open = id => { showHome(false); return wm.open(id); };
  ses.notify = (a, b) => OS.balloon(ses, $('.balloon', x), a, b);
  $$('.xri', x).forEach(i => i.onclick = () => ses.open(i.dataset.app));
  $('.xrbtn', x).onclick = () => showHome(home.classList.contains('hide'));
  const wb = ses.back; ses.back = () => { if (home.classList.contains('hide') && !wm.wins.filter(w => !w.min).length) { showHome(true); return true; } return wb(); };
};

})(window.SG);
