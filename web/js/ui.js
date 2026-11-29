/* miron1126 TechVerse — интерфейс в стиле Metro: старт, плитки, страницы, диалоги */
'use strict';
(function (SG) {
const { $, $$, esc } = SG;
const money = n => SG.money(n), fmt = n => SG.fmt(n);
const UI = SG.ui = {};
let S = null;
const R = r => SG.RAR[r];

/* ================= помощники ================= */
let embN = 0;
SG.emb = (it, ed = 'r') => { const n = ++embN; return SG.emblem(it, ed).replace(/(id="|url\(#)(e\d+[rbdg])/g, '$1$2_' + n); };
UI.el = html => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
UI.edChip = ed => ed === 'r' ? '' : `<span class="chip" style="--rc:${ed === 'g' ? '#c89400' : ed === 'd' ? '#1f8a5a' : '#5a5aa0'}">${SG.ED[ed].tag}</span>`;
UI.rChip = r => `<span class="chip" style="--rc:${R(r).col}">${R(r).n}</span>`;
UI.itemLine = it => `${SG.DEV_NAME[it.dev]} · ${it.concept ? 'концепт' : it.year}`;

/* ---------- уведомления ---------- */
UI.toast = (o) => {
  const box = $('#toasts'); if (!box) return;
  const t = UI.el(`<div class="toast" style="${o.color ? '--tcol:' + o.color : ''}"><div class="ti">${o.icon || SG.ico('bell', 24)}</div><div><b>${o.title || ''}</b><span>${o.text || ''}</span></div></div>`);
  const kill = () => { if (t._k) return; t._k = 1; t.classList.add('out'); setTimeout(() => t.remove(), 300); };
  t.onclick = () => { kill(); o.onClick && o.onClick(); };
  box.prepend(t); const lim = innerWidth < 760 ? 2 : 4; while (box.children.length > lim) box.lastChild.remove();
  setTimeout(kill, o.ms || 3800);
  if (o.sound !== false) SG.snd.play(o.sound || 'notify');
};

/* ---------- диалог-полоса ---------- */
UI.dialog = (o) => new Promise(res => {
  const bg = UI.el(`<div class="dlg-bg"><div class="dlg"><div class="dlg-in"><h2>${o.title || ''}</h2>${o.text ? `<p>${o.text}</p>` : ''}${o.html || ''}${o.input != null ? `<input class="minput" style="margin-bottom:16px" value="${esc(o.input)}" maxlength="${o.max || 200}">` : ''}<div class="btns"></div></div></div></div>`);
  const btns = $('.btns', bg), inp = $('input', bg);
  let unback = null;
  const done = v => { unback && unback(); bg.remove(); res(v); };
  (o.buttons || [{ t: 'OK', v: true, prim: 1 }]).forEach(b => {
    const e = UI.el(`<button class="mbtn${b.prim ? ' prim' : ''}">${b.t}</button>`);
    e.onclick = () => { SG.snd.play('tap'); done(inp && b.v === true ? inp.value : b.v); }; btns.appendChild(e);
  });
  bg.addEventListener('click', e => { if (e.target === bg && o.cancelable !== false) done(null); });
  if (inp) inp.addEventListener('keydown', e => { if (e.key === 'Enter') done(inp.value); });
  document.body.appendChild(bg); unback = SG.pushBack(() => done(null));
  if (inp) setTimeout(() => { inp.focus(); inp.select(); }, 50);
  o.mount && o.mount(bg);
});
UI.confirm = (title, text, yes = 'Да', no = 'Отмена') => UI.dialog({ title, text, buttons: [{ t: yes, v: true, prim: 1 }, { t: no, v: false }] });

/* ---------- боковая панель ---------- */
UI.flyout = (title, html, mount) => {
  const bg = UI.el('<div class="flyout-bg"></div>');
  const f = UI.el(`<div class="flyout"><div class="fly-h"><button class="backbtn" style="border-color:#fff;width:38px;height:38px;margin:0">${SG.ico('back', 18)}</button><h3>${title}</h3></div><div class="fly-b">${html}</div></div>`);
  let unback;
  const close = () => { unback && unback(); f.classList.add('out'); bg.style.opacity = 0; bg.style.transition = 'opacity .2s'; setTimeout(() => { f.remove(); bg.remove(); }, 220); };
  bg.onclick = close; $('.backbtn', f).onclick = close;
  document.body.append(bg, f); unback = SG.pushBack(close);
  mount && mount($('.fly-b', f), close);
  return close;
};

/* ---------- графики ---------- */
UI.spark = (vals, w = 300, h = 90, col = '#fff', base = null, lo, hi) => {
  if (!vals.length) return `<svg viewBox="0 0 ${w} ${h}"></svg>`;
  lo = lo != null ? lo : Math.min(...vals); hi = hi != null ? hi : Math.max(...vals); if (hi - lo < 1e-9) { hi += 1; lo -= 1; }
  const X = i => i / Math.max(1, vals.length - 1) * w, Y = v => h - 4 - (v - lo) / (hi - lo) * (h - 8);
  const d = vals.map((v, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('');
  const b = base != null ? `<path d="M0 ${Y(base).toFixed(1)}H${w}" stroke="currentColor" stroke-dasharray="4 4" opacity=".35"/>` : '';
  return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none">${b}<path d="${d}L${w} ${h}L0 ${h}Z" fill="${col}" opacity=".18"/><path d="${d}" fill="none" stroke="${col}" stroke-width="2.2" vector-effect="non-scaling-stroke"/></svg>`;
};
UI.ring = (p, size = 90, col = '#fff', bg = 'rgba(255,255,255,.25)', label = '') => {
  const r = 40, c = 2 * Math.PI * r;
  return `<svg class="ring" viewBox="0 0 100 100" width="${size}" height="${size}"><circle cx="50" cy="50" r="${r}" fill="none" stroke="${bg}" stroke-width="9"/><circle cx="50" cy="50" r="${r}" fill="none" stroke="${col}" stroke-width="9" stroke-dasharray="${(c * p).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 50 50)"/><text x="50" y="57" text-anchor="middle" font-size="22" fill="currentColor" font-family="Segoe UI,Arial">${label}</text></svg>`;
};
UI.donut = (parts, size = 160) => {
  const tot = parts.reduce((s, p) => s + p.v, 0) || 1, r = 60, c = 2 * Math.PI * r; let off = 0;
  const segs = parts.map(p => { const l = p.v / tot * c; const s = `<circle cx="80" cy="80" r="${r}" fill="none" stroke="${p.c}" stroke-width="26" stroke-dasharray="${l.toFixed(2)} ${(c - l).toFixed(2)}" stroke-dashoffset="${(-off).toFixed(2)}" transform="rotate(-90 80 80)"/>`; off += l; return s; }).join('');
  return `<svg viewBox="0 0 160 160" width="${size}" height="${size}">${segs}<text x="80" y="86" text-anchor="middle" font-size="22" fill="currentColor" font-family="Segoe UI,Arial">${fmt(tot)}</text></svg>`;
};

/* ================= навигация ================= */
const PAGES = {};
UI.cur = null; const hist = [];
UI.go = (name, params = {}, opt = {}) => {
  const view = $('#view'); const old = view.firstElementChild;
  if (!opt.back && UI.cur) hist.push(UI.cur);
  UI.cur = { name, params };
  SG.snd.play(opt.back ? 'back' : 'nav');
  const render = () => {
    view.innerHTML = '';
    const node = name === 'start' ? renderStart() : renderPage(name, params);
    view.appendChild(node);
    $$('.ts', node).forEach((e, i) => e.style.animationDelay = Math.min(i, 14) * 28 + 'ms');
  };
  if (old && S.set.fx !== 'off') { $$('.ts', old).forEach(e => { e.classList.remove('ts'); e.classList.add('ts-out'); }); setTimeout(render, 140); }
  else render();
};
UI.back = () => { const p = hist.pop(); if (p) UI.go(p.name, p.params, { back: true }); else if (UI.cur && UI.cur.name !== 'start') UI.go('start', {}, { back: true }); };
UI.refresh = () => { if (!UI.cur) return; const view = $('#view'); const sc = $('.pbody', view), y = sc ? sc.scrollTop : 0, st = $('.start', view), x = st ? st.scrollLeft : 0, sy = st ? st.scrollTop : 0;
  view.innerHTML = ''; const node = UI.cur.name === 'start' ? renderStart() : renderPage(UI.cur.name, UI.cur.params); $$('.ts', node).forEach(e => e.classList.remove('ts')); view.appendChild(node);
  const sc2 = $('.pbody', view); if (sc2) sc2.scrollTop = y; const st2 = $('.start', view); if (st2) { st2.scrollLeft = x; st2.scrollTop = sy; } };

function renderPage(name, params) {
  const P = PAGES[name];
  const pv = P.pivots ? P.pivots(params) : null;
  const node = UI.el(`<section class="view page" data-page="${name}">
    <div class="phd ts"><button class="backbtn" data-act="back" aria-label="Назад">${SG.ico('back', 22)}</button>
    <div class="ph-t"><div class="ph-app">miron1126 TechVerse</div><div class="ph-title">${P.title(params)}</div></div>
    <div class="ph-money" data-act="go:stats">${SG.ico('coin', 22)}<span class="mval">${money(S.money)}</span></div></div>
    ${pv ? `<div class="pivot ts">${pv.map(p => `<button data-pv="${p[0]}" class="${p[0] === (params.pv || pv[0][0]) ? 'on' : ''}">${p[1]}</button>`).join('')}</div>` : ''}
    <div class="pbody"></div>${P.appbar ? `<div class="appbar">${P.appbar(params)}</div>` : ''}</section>`);
  const body = $('.pbody', node);
  body.innerHTML = P.body(params);
  $$('.pivot button', node).forEach(b => b.onclick = () => { SG.snd.play('tap'); UI.cur.params = Object.assign({}, params, { pv: b.dataset.pv }); UI.refresh(); const y = $('.pbody'); if (y) y.scrollTop = 0; });
  P.mount && P.mount(node, params);
  return node;
}
// глобальные клики
document.addEventListener('click', e => {
  const a = e.target.closest('[data-act]'); if (!a || !a.closest('#app')) return;
  const act = a.dataset.act;
  if (act === 'back') { UI.back(); return; }
  if (act.startsWith('go:')) { const [, pg, arg] = act.split(':'); UI.go(pg, arg ? { id: arg } : {}); return; }
  const pg = UI.cur && PAGES[UI.cur.name];
  if (pg && pg.act) pg.act(act, a, e);
});

/* ================= стартовый экран ================= */
const TILES = [
  { g: 'Игра', id: 'cases', sz: 'w', col: '#1ba1e2', lab: 'Кейсы', page: 'cases', f: () => `<div class="tline" style="max-width:56%;margin-top:4px">Открывай кейсы — собирай системы со всего мира</div>${SG.caseArt(SG.CASES[(Date.now() / 60000 | 0) % SG.CASES.length], 120)}`,
    b: () => { const it = SG.pick(SG.ITEMS); const seen = S.seen[it.id]; return `<div class="row" style="height:100%;align-items:center;gap:14px"><div class="em-m">${seen ? SG.emb(it) : SG.unknownEmblem(it.r)}</div><div><div class="tline">Может выпасть</div><div class="bigline">${seen ? esc(it.name) : '???'}</div><div class="tline" style="color:${R(it.r).col};filter:brightness(1.6)">${R(it.r).n}</div></div></div>`; } },
  { g: 'Игра', id: 'inv', sz: 'm', col: '#00aba9', lab: 'Инвентарь', page: 'inv', f: () => `<div class="cen">${SG.ico('inv', 54)}</div><div class="tcount">${S.inv.length}</div>`,
    b: () => { const x = S.inv[S.inv.length - 1]; if (!x) return `<div class="cen tline">Пусто — открой кейс</div>`; const it = SG.BYID[x.id]; return `<div class="cen" style="flex-direction:column;gap:4px"><div class="em-s">${SG.emb(it, x.ed)}</div><div class="tline" style="text-align:center"><b>${esc(it.name)}</b></div></div>`; } },
  { g: 'Игра', id: 'quick', sz: 'm', col: '#60a917', lab: 'Быстрый запуск', act: 'quick', f: () => { const x = UI.nextUnplayed(); if (!x) return `<div class="cen">${SG.ico('power', 54)}</div><div class="tline" style="margin-bottom:20px">Нет несыгранных систем</div>`; const it = SG.BYID[x.id]; return `<div class="cen"><div class="em-s">${SG.emb(it, x.ed)}</div></div><div class="tline" style="margin-bottom:18px"><b>▶ ${esc(it.name)}</b></div>`; } },
  { g: 'Игра', id: 'arcade', sz: 'w', col: '#5c2d91', lab: 'Аркада', page: 'arcade', f: () => { const n = SG.ARC.filter(g => SG.arcOpen(g)).length, nx = SG.arcNext(); return `<div class="row" style="height:100%;gap:16px">${SG.ico('dice', 64)}<div><div class="big">${n}/${SG.ARC.length}</div><div class="tline">${nx ? 'следующая игра — ' + nx.lvl + ' ур.' : 'все игры открыты'}</div></div></div>`; },
    b: () => { const g = SG.pick(SG.ARC); return `<div class="row" style="height:100%;gap:14px">${SG.ico(g.g, 48)}<div><div class="tline">${SG.arcOpen(g) ? 'Рекорд' : 'Откроется на ' + g.lvl + ' ур.'}</div><div class="bigline">${g.n}</div>${SG.arcOpen(g) ? `<div class="tline">${SG.fmt(S.arc.best[g.id] || 0)}</div>` : ''}</div></div>`; } },
  { g: 'Игра', id: 'wheel', sz: 'm', col: '#fa6800', lab: 'Колесо удачи', page: 'wheel', f: () => `<div class="cen">${SG.ico('wheel', 58)}</div>`,
    b: () => `<div class="cen" style="flex-direction:column"><div class="bigline">${SG.wheelLeft() ? SG.dur(SG.wheelLeft()) : 'Готово!'}</div><div class="tline">${SG.wheelLeft() ? 'до следующего вращения' : 'Крути бесплатно'}</div></div>` },
  { g: 'Игра', id: 'up', sz: 'm', col: '#6a00ff', lab: 'Улучшения', page: 'upgrades', f: () => `<div class="cen">${SG.ico('up', 56)}</div>`,
    b: () => { const u = SG.UPG.filter(u => SG.upCost(u.id) != null).sort((a, b) => SG.upCost(a.id) - SG.upCost(b.id))[0]; return u ? `<div class="cen" style="flex-direction:column;text-align:center"><div class="tline">Следующее</div><div class="bigline">${u.n}</div><div class="tline">${money(SG.upCost(u.id))}</div></div>` : '<div class="cen tline">Всё прокачано!</div>'; } },
  { g: 'Игра', id: 'contract', sz: 's', col: '#d80073', lab: 'Контракт', page: 'contract', f: () => `<div class="cen">${SG.ico('contract', 34)}</div>` },
  { g: 'Игра', id: 'help', sz: 's', col: '#825a2c', lab: 'Как играть', page: 'help', f: () => `<div class="cen">${SG.ico('question', 34)}</div>` },
  { g: 'Прогресс', id: 'col', sz: 'w', col: '#008a00', lab: 'Коллекция', page: 'col', f: () => { const u = SG.uniq(); return `<div class="row" style="height:100%;gap:16px">${UI.ring(u / SG.ITEMS.length, 92, '#fff', 'rgba(255,255,255,.25)', Math.floor(u / SG.ITEMS.length * 100) + '%')}<div><div class="big">${u}</div><div class="tline">из ${SG.ITEMS.length} систем</div></div></div>`; },
    b: () => { const ids = S.recent.slice(0, 5); return ids.length ? `<div class="tline">Последние находки</div><div class="live-emb">${ids.map(id => SG.emb(SG.BYID[id])).join('')}</div>` : '<div class="cen tline">Тут появятся твои находки</div>'; } },
  { g: 'Прогресс', id: 'market', sz: 'w', col: '#a20025', lab: 'Биржа', page: 'market', f: () => { const avg = SG.ORDER.map(r => S.mk.idx[r]).reduce((a, b) => a + b) / 6; const h = S.mk.hist.l.slice(-40); return `<div class="row"><div class="big">×${avg.toFixed(2)}</div><div class="tline">средний курс</div></div><div class="spark">${UI.spark(h, 300, 60, '#fff', 1)}</div>`; },
    b: () => S.mk.hype ? `<div class="tline">Ажиотаж!</div><div class="bigline">${SG.GROUP_NAME[S.mk.hype.g]}</div><div class="tline">цены ×${S.mk.hype.m} ещё ${SG.dur(S.mk.hype.until - Date.now())}</div>` : `<div class="tline">Курсы по редкостям</div><div class="row" style="margin-top:8px;gap:12px;flex-wrap:wrap">${SG.ORDER.map(r => `<span style="font-size:15px"><b style="color:${SG.light(R(r).col, .3)}">●</b> ×${S.mk.idx[r].toFixed(2)}</span>`).join('')}</div>` },
  { g: 'Прогресс', id: 'ach', sz: 'm', col: '#f0a30a', lab: 'Достижения', page: 'ach', f: () => `<div class="cen">${SG.ico('star', 54)}</div><div class="tcount" style="font-size:22px;top:10px">${Object.keys(S.ach).length}/${SG.ACH.length}</div>`,
    b: () => { const last = SG.ACH.filter(a => S.ach[a.id]).sort((a, b) => S.ach[b.id] - S.ach[a.id])[0]; return last ? `<div class="cen" style="flex-direction:column;text-align:center"><div class="tline">Последнее</div><div class="bigline">${last.n}</div></div>` : '<div class="cen tline">Пока нет</div>'; } },
  { g: 'Прогресс', id: 'stats', sz: 'm', col: '#647687', lab: 'Статистика', page: 'stats', f: () => `<div class="cen">${SG.ico('chart', 54)}</div>`,
    b: () => `<div class="cen" style="flex-direction:column"><div class="tline">Заработано</div><div class="bigline">${money(S.st.earned)}</div></div>` },
  { g: 'Прогресс', id: 'lvl', sz: 'm', col: '#76608a', lab: 'Уровень', page: 'stats', f: () => `<div class="cen" style="flex-direction:column"><div class="big" style="font-size:44px">${S.lvl}</div><div class="tline">${SG.title()}</div></div>` },
  { g: 'Система', id: 'money', sz: 'm', col: '#2d7d32', lab: 'Баланс', page: 'stats', f: () => `<div class="cen" style="flex-direction:column"><div class="big mval" style="font-size:26px">${money(S.money)}</div></div>` },
  { g: 'Система', id: 'set', sz: 's', col: '#4a4a4a', lab: 'Настройки', page: 'settings', f: () => `<div class="cen">${SG.ico('gear', 34)}</div>` },
  { g: 'Система', id: 'snd', sz: 's', col: '#0050ef', lab: 'Звук', act: 'sound', f: () => `<div class="cen">${SG.ico(S.set.sound ? 'vol' : 'mute', 34)}</div>` },
  { g: 'Система', id: 'music', sz: 's', col: '#aa00ff', lab: 'Музыка', act: 'music', f: () => `<div class="cen" style="opacity:${S.set.music ? 1 : .55}">${SG.ico('music', 34)}</div>` },
  { g: 'Система', id: 'full', sz: 's', col: '#87794e', lab: 'Весь экран', act: 'full', f: () => `<div class="cen">${SG.ico('monitor', 34)}</div>` }
];
UI.nextUnplayed = () => { const xs = S.inv.filter(x => x.val == null); xs.sort((a, b) => R(SG.BYID[b.id].r).lvl - R(SG.BYID[a.id].r).lvl || b.u - a.u); return xs[0]; };
function tileHTML(t) {
  return `<div class="tile t-${t.sz} ts" tabindex="0" data-tile="${t.id}"${t.tip ? ` title="${t.tip}"` : ''} style="--tc:${t.col}"><div class="tile-in"><div class="face front">${t.f()}</div>${t.b ? '<div class="face back"></div>' : ''}</div><div class="tl">${t.lab}</div></div>`;
}
function renderStart() {
  const groups = [...new Set(TILES.filter(t => !(t.id === 'full' && SG.PLATFORM === 'android')).map(t => t.g))];
  const node = UI.el(`<section class="view start">
    <div class="start-head ts"><h1>Пуск</h1>${UI.startExtra ? `<div class="sx">${UI.startExtra.map(f => f()).join('')}</div>` : ''}<div class="me" data-act="go:stats"><div class="who"><div class="nick">${esc(S.nick)}</div><div class="ttl">ур. ${S.lvl} · ${SG.title()}</div><div class="xpbar"><b style="width:${S.xp / SG.xpNeed(S.lvl) * 100}%"></b></div></div>${SG.avatar(S.nick, 52)}</div></div>
    <div class="groups">${groups.map(g => `<div class="group"><h3 class="ts">${g}</h3><div class="tg">${TILES.filter(t => t.g === g && !(t.id === 'full' && SG.PLATFORM === 'android')).map(tileHTML).join('')}</div></div>`).join('')}</div></section>`);
  const st = node;
  st.addEventListener('wheel', e => { if (innerWidth > 760 && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { st.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
  $$('.tile', node).forEach(el => {
    const t = TILES.find(x => x.id === el.dataset.tile);
    tilt(el);
    const go = () => { if (t.page) UI.go(t.page); else tileAct(t.act, el); };
    el.addEventListener('click', go);
    el.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
  });
  return node;
}
function tilt(el) {
  el.addEventListener('pointerdown', e => {
    if (S.set.fx === 'off') return; const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    el.style.transform = `perspective(600px) rotateX(${-y * 14}deg) rotateY(${x * 14}deg) scale(.96)`; el.classList.add('pressed');
  });
  const up = () => { el.style.transform = ''; el.classList.remove('pressed'); };
  el.addEventListener('pointerup', up); el.addEventListener('pointerleave', up); el.addEventListener('pointercancel', up);
}
function tileAct(a, el) {
  if (a === 'quick') { const x = UI.nextUnplayed(); if (x) SG.OS.launch(x); else { UI.toast({ title: 'Нет несыгранных систем', text: 'Открой кейс, чтобы получить новую', icon: SG.ico('box', 24) }); } }
  if (a === 'sound') { S.set.sound = !S.set.sound; SG.snd.setVol(); SG.save(); UI.refreshTile('snd'); SG.snd.play('tap'); }
  if (a === 'music') { S.set.music = !S.set.music; S.set.music ? SG.music.start() : SG.music.stop(); SG.save(); UI.refreshTile('music'); }
  if (a === 'full') UI.fullscreen();
}
UI.fullscreen = () => {
  if (window.sgFullscreen) { window.sgFullscreen(-1).catch(() => {}); return; } // EXE: настоящий полноэкранный режим окна (F11)
  try { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen(); } catch (e) {}
};
UI.refreshTile = id => { const el = $(`.tile[data-tile="${id}"]`); if (!el) return; const t = TILES.find(x => x.id === id); $('.face.front', el).innerHTML = t.f(); };
// живые плитки
setInterval(() => {
  if (!S || !UI.cur || UI.cur.name !== 'start' || document.hidden || S.set.fx === 'off' || $('.os-ov')) return;
  const cands = $$('.tile').filter(el => { const t = TILES.find(x => x.id === el.dataset.tile); return t && t.b; });
  if (!cands.length) return; const el = SG.pick(cands), t = TILES.find(x => x.id === el.dataset.tile);
  if (el.classList.contains('flip')) { el.classList.remove('flip'); setTimeout(() => { $('.face.front', el).innerHTML = t.f(); }, 350); }
  else { $('.face.back', el).innerHTML = t.b(); el.classList.add('flip'); }
}, 2600);

/* ================= страницы ================= */
/* ---------- кейсы ---------- */
PAGES.cases = {
  title: () => 'кейсы',
  body: () => `<div class="note ts">Открой кейс — внутри случайная система. Запусти её, сыграй в «Слайдер» внутри системы и продай подороже. Новые кейсы открываются с уровнем.</div>
  <div class="cases">${SG.CASES.map(c => { const lk = SG.caseLocked(c), fr = S.free[c.id] || 0;
    return `<div class="casetile ts${lk ? ' locked' : ''}" data-act="case" data-id="${c.id}" style="--c1:${c.col[0]};--c2:${c.col[1]}">${SG.caseArt(c, 130)}<div><div class="cn">${c.n}</div><div class="cd">${c.d}</div></div>
    <div class="cp">${fr ? `<span class="free">бесплатно ×${fr}</span>` : ''}${money(c.price)}</div>${lk ? `<div class="lock">${SG.ico('lock', 20)} с ${c.lvl} уровня</div>` : ''}</div>`; }).join('')}</div>`,
  act: (a, el) => { if (a === 'case') { const c = SG.CASE[el.dataset.id]; if (SG.caseLocked(c)) { SG.snd.play('err'); UI.toast({ title: 'Кейс закрыт', text: `Нужен ${c.lvl} уровень. Сейчас: ${S.lvl}`, icon: SG.ico('lock', 24), sound: false }); return; } UI.go('case', { id: c.id }); } }
};
PAGES.case = {
  title: p => SG.CASE[p.id].n.toLowerCase(),
  body: p => {
    const c = SG.CASE[p.id], o = SG.effOdds(c), pool = SG.casePool(c), got = pool.filter(i => S.seen[i.id]).length, fr = S.free[c.id] || 0;
    const prev = SG.ORDER.filter(r => o[r]).map(r => { const items = pool.filter(i => i.r === r).slice(0, 14); return `<div style="margin-top:12px"><span class="rtxt" style="--rc:${R(r).col}">${R(r).n}</span><div class="poolprev">${items.map(i => S.seen[i.id] ? `<span title="${esc(i.name)}">${SG.emb(i)}</span>` : `<span class="q" title="${R(r).n}">${SG.unknownEmblem(r)}</span>`).join('')}</div></div>`; }).join('');
    return `<div class="casedet"><div class="art ts" style="--c1:${c.col[0]};--c2:${c.col[1]}">${SG.caseArt(c, 220)}</div>
      <div class="ts"><div class="sub">${c.d}. Систем внутри: ${pool.length}, собрано: ${got}.</div>
      <div class="odds">${SG.ORDER.filter(r => o[r]).map(r => `<div class="odd" style="--rc:${R(r).col}"><span class="rtxt" style="--rc:${R(r).col}">${R(r).n}</span><div class="bar"><b style="width:${Math.min(100, o[r] * 1.8)}%"></b></div><span class="pct">${o[r] < 1 ? o[r].toFixed(2) : o[r].toFixed(1)}%</span></div>`).join('')}</div>
      <div class="row">${fr ? `<button class="mbtn gold" data-act="open1">${SG.ico('box', 18)} Открыть бесплатно (${fr})</button>` : `<button class="mbtn acc" data-act="open1" ${S.money < c.price ? 'disabled' : ''}>${SG.ico('box', 18)} Открыть — ${money(c.price)}</button>`}
      <button class="mbtn" data-act="open5" ${(!fr && S.money < c.price * 5) ? 'disabled' : ''}>×5 — ${money(c.price * 5)}</button></div>
      ${S.money < c.price && !fr ? `<div class="sub" style="margin-top:8px">Не хватает ${money(c.price - S.money)}. Продай системы или покрути колесо удачи.</div>` : ''}
      <div class="sub" style="margin-top:14px;font-size:13px">Шанс изданий: Бета ≈10%, Dev ≈4%, Золотая ≈1% (×3 к цене). «Удача» повышает шансы.</div>${prev}</div></div>`;
  },
  act: (a) => { const id = UI.cur.params.id; if (a === 'open1') UI.openCase(id, 1); if (a === 'open5') UI.openCase(id, 5); }
};

/* ---------- инвентарь ---------- */
UI.inv = { sort: 'new', r: null, limit: 150 };
PAGES.inv = {
  title: () => 'инвентарь',
  pivots: () => [['all', 'все'], ['new', 'несыгранные'], ['val', 'оценённые'], ['fav', 'избранное']],
  list: p => {
    let xs = S.inv.slice(); const pv = p.pv || 'all';
    if (pv === 'new') xs = xs.filter(x => x.val == null); if (pv === 'val') xs = xs.filter(x => x.val != null); if (pv === 'fav') xs = xs.filter(x => x.fav);
    if (UI.inv.r) xs = xs.filter(x => SG.BYID[x.id].r === UI.inv.r);
    const s = UI.inv.sort;
    xs.sort((a, b) => s === 'new' ? b.u - a.u : s === 'rar' ? R(SG.BYID[b.id].r).lvl - R(SG.BYID[a.id].r).lvl || b.u - a.u : s === 'price' ? SG.price(b) - SG.price(a) : SG.BYID[a.id].name.localeCompare(SG.BYID[b.id].name));
    return xs;
  },
  body: p => {
    const xs = PAGES.inv.list(p);
    const tot = S.inv.filter(x => x.val != null).reduce((s, x) => s + SG.price(x), 0);
    return `<div class="filters ts"><select data-sort>${[['new', 'Сначала новые'], ['rar', 'По редкости'], ['price', 'По цене'], ['name', 'По названию']].map(o => `<option value="${o[0]}" ${UI.inv.sort === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select>
      <div class="rsel">${SG.ORDER.map(r => `<button data-r="${r}" class="${UI.inv.r === r ? 'on' : ''}" style="--rc:${R(r).col}" title="${R(r).n}"></button>`).join('')}</div>
      <span class="sub" style="margin-left:auto">${xs.length} шт.${tot ? ` · оценённые на ${money(tot)}` : ''}</span></div>
      ${xs.length ? `<div class="cards">${xs.slice(0, UI.inv.limit).map(x => UI.card(x)).join('')}</div>${xs.length > UI.inv.limit ? `<div style="text-align:center;margin:16px"><button class="mbtn" data-act="more">Показать ещё (${xs.length - UI.inv.limit})</button></div>` : ''}` : `<div class="empty">Здесь пока пусто.<br><br><button class="mbtn acc" data-act="go:cases">Открыть кейс</button></div>`}`;
  },
  appbar: () => `<button class="abtn" data-act="sellval"><span class="ring">${SG.ico('coin', 20)}</span>продать оценённые</button>
    <button class="abtn" data-act="dumpc"><span class="ring">${SG.ico('trash', 20)}</span>скинуть обычные</button>
    <button class="abtn" data-act="go:contract"><span class="ring">${SG.ico('contract', 20)}</span>контракт</button>
    <button class="abtn" data-act="quickrun"><span class="ring">${SG.ico('power', 20)}</span>запустить</button>`,
  mount: (node) => {
    const sel = $('[data-sort]', node); if (sel) sel.onchange = () => { UI.inv.sort = sel.value; UI.refresh(); };
    $$('.rsel button', node).forEach(b => b.onclick = () => { UI.inv.r = UI.inv.r === b.dataset.r ? null : b.dataset.r; UI.refresh(); });
    $$('.icard', node).forEach(c => c.onclick = () => UI.itemFly(+c.dataset.u));
  },
  act: async (a) => {
    if (a === 'more') { UI.inv.limit += 150; UI.refresh(); }
    if (a === 'quickrun') tileAct('quick');
    if (a === 'sellval') {
      const xs = S.inv.filter(x => x.val != null && !x.fav); if (!xs.length) { UI.toast({ title: 'Нечего продавать', text: 'Сначала оцени системы в «Слайдере»', icon: SG.ico('slider', 24), sound: false }); return; }
      const sum = xs.reduce((s, x) => s + SG.price(x), 0);
      const rare = xs.some(x => R(SG.BYID[x.id].r).lvl >= 3);
      if (S.set.confirm && rare && !(await UI.confirm('Продать всё оценённое?', `${xs.length} шт. на ${money(sum)} по текущему курсу. Среди них есть эпические и выше.`, 'Продать'))) return;
      const got = SG.sellMany(xs); UI.sold(got, xs.length); UI.refresh();
    }
    if (a === 'dumpc') {
      const xs = S.inv.filter(x => x.val == null && !x.fav && SG.BYID[x.id].r === 'c'); if (!xs.length) { UI.toast({ title: 'Нет несыгранных обычных', icon: SG.ico('trash', 24), sound: false }); return; }
      const sum = xs.reduce((s, x) => s + SG.price(x), 0);
      if (!(await UI.confirm('Скинуть обычные?', `${xs.length} несыгранных обычных систем за ${money(sum)} (половина базы). Выгоднее сначала оценить их в слайдере.`, 'Скинуть'))) return;
      const got = SG.sellMany(xs); UI.sold(got, xs.length); UI.refresh();
    }
  }
};
UI.card = (x, extra = '') => {
  const it = SG.BYID[x.id], rr = R(it.r), val = x.val != null;
  return `<div class="icard r-${it.r} ed-${x.ed}${val ? ' played' : ''} ${extra}" style="--rc:${rr.col}" data-u="${x.u}">${x.isNew ? '<span class="newb">новая</span>' : ''}${x.fav ? `<span class="favb">${SG.ico('star', 14)}</span>` : ''}${x.ed !== 'r' ? `<span class="edb">${UI.edChip(x.ed)}</span>` : ''}
    ${SG.emb(it, x.ed)}<div class="rtxt" style="--rc:${rr.col}">${rr.n}</div><div class="nm">${esc(it.name)}</div>
    <div class="vl">${val ? `<b>${money(SG.price(x))}</b> · ×${x.m}` : `база ${money(SG.baseVal(x))}`}</div></div>`;
};
UI.sold = (sum, n) => {
  SG.snd.play('coin'); SG.vib(30);
  const mv = $('.ph-money') || $('.tile[data-tile="money"]');
  SG.fx.coins(innerWidth / 2, innerHeight / 2, mv, Math.min(24, 6 + n));
  UI.toast({ title: `+${money(sum)}`, text: n > 1 ? `Продано систем: ${n}` : 'Система продана', icon: SG.ico('coin', 26), color: '#2d7d32', sound: false });
};
UI.itemFly = (u) => {
  const x = S.inv.find(y => y.u === u); if (!x) return; const it = SG.BYID[x.id]; x.isNew = false; SG.save();
  const val = x.val != null, p = SG.price(x), mk = S.mk.idx[it.r];
  const hits = x.res ? `<div class="hitrow">${x.res.map(k => `<i class="h-${k}">${k === 'p' ? 'центр' : k === 'n' ? 'рядом' : 'мимо'}</i>`).join('')}</div>` : '';
  const html = `<div class="bigemb">${SG.emb(it, x.ed)}</div>
    <div class="row">${UI.rChip(it.r)}${UI.edChip(x.ed)}<span class="chip ghost">${SG.DEV_NAME[it.dev]}</span></div>
    <div class="kv"><span>Группа</span><span>${SG.GROUP_NAME[it.g]}</span><span>Год</span><span>${it.concept ? 'концепт' : it.year}</span><span>Сборка</span><span>${x.b}</span>
      <span>Базовая цена</span><span>${money(R(it.r).base)}${x.ed !== 'r' ? ' ×' + SG.ED[x.ed].m : ''}</span>
      ${val ? `<span>Оценка слайдером</span><span>×${x.m}</span><span>Стоимость</span><span>${money(x.val)}</span>` : ''}
      <span>Курс биржи (${R(it.r).n.toLowerCase()})</span><span class="${mk >= 1 ? 'up' : 'down'}">×${mk.toFixed(2)}</span>
      ${S.mk.hype && S.mk.hype.g === it.g ? `<span>Ажиотаж</span><span class="up">×${S.mk.hype.m}</span>` : ''}
      <span>${val ? 'Цена продажи' : 'Скинуть сейчас'}</span><span style="color:var(--gold)">${money(p)}</span></div>${hits}
    ${val ? '' : `<div class="note" style="margin:0">Запусти систему и открой приложение «Слайдер»: чем точнее попадёшь в центр, тем дороже продашь.</div>`}
    <div class="row" style="flex-direction:column;align-items:stretch">
      <button class="mbtn acc wide" data-f="run">${SG.ico('power', 18)} ${val ? 'Запустить снова' : 'Запустить и оценить'}</button>
      <button class="mbtn ${val ? 'gold' : ''} wide" data-f="sell">${SG.ico('coin', 18)} ${val ? 'Продать за ' + money(p) : 'Скинуть за ' + money(p)}</button>
      <button class="mbtn wide" data-f="fav">${SG.ico('star', 18)} ${x.fav ? 'Убрать из избранного' : 'В избранное (не продавать пачкой)'}</button></div>`;
  UI.flyout(esc(it.name), html, (b, close) => {
    $('[data-f=run]', b).onclick = () => { close(); setTimeout(() => SG.OS.launch(x), 200); };
    $('[data-f=fav]', b).onclick = () => { x.fav = !x.fav; SG.save(); SG.snd.play('tap'); close(); setTimeout(UI.refresh, 230); UI.toast({ title: x.fav ? 'В избранном' : 'Убрано из избранного', text: x.fav ? 'Эта система не продаётся кнопками «продать оценённые» и «скинуть обычные»' : it.name, icon: SG.ico('star', 24), sound: false }); };
    $('[data-f=sell]', b).onclick = async () => {
      if (S.set.confirm && R(it.r).lvl >= 3 && !(await UI.confirm('Продать ' + it.name + '?', `За ${money(p)}. ${val ? '' : 'Система ещё не оценена — в слайдере можно получить в несколько раз больше.'}`, 'Продать'))) return;
      const got = SG.sell(x.u); close(); UI.sold(got, 1); setTimeout(UI.refresh, 230);
    };
  });
};

/* ---------- коллекция ---------- */
PAGES.col = {
  title: () => 'коллекция',
  pivots: () => [['all', 'все'], ['got', 'собранные'], ['miss', 'не найденные']],
  body: p => {
    const u = SG.uniq(), done = SG.GROUPS.filter(g => SG.groupDone(g[0])).length;
    return `<div class="colhead ts">${UI.ring(u / SG.ITEMS.length, 110, 'var(--accent)', 'var(--panel2)', Math.floor(u / SG.ITEMS.length * 100) + '%')}
      <div><div style="font-size:34px;font-weight:300">${u} / ${SG.ITEMS.length}</div><div class="sub">Полных серий: ${done} из ${SG.GROUPS.length} · бонус к продаже +${Math.round(SG.setBonus() * 100)}%</div>
      <div class="row" style="margin-top:8px">${SG.ORDER.map(r => `<span class="rtxt" style="--rc:${R(r).col}">${R(r).n}: ${SG.POOL[r].filter(i => S.seen[i.id]).length}/${SG.POOL[r].length}</span>`).join('')}</div></div></div>
      <div class="note ts">Собери всю группу — получишь +3% к цене продажи всех систем навсегда.</div>
      ${SG.GROUPS.map(([g, n]) => { const its = SG.groupItems(g), f = its.filter(i => S.seen[i.id]).length; return `<div class="cgroup" data-g="${g}"><h3>${n} <small>${f} / ${its.length}</small>${f === its.length ? '<span class="done">✓ серия собрана · +3%</span>' : ''}</h3><div class="cgrid" data-fill="${g}"><div style="height:${Math.ceil(its.length / 10) * 92}px"></div></div></div>`; }).join('')}`;
  },
  mount: (node, p) => {
    const pv = p.pv || 'all';
    const fill = el => {
      const g = el.dataset.fill; if (!g) return; el.removeAttribute('data-fill');
      const its = SG.groupItems(g).filter(i => pv === 'all' || (pv === 'got' ? S.seen[i.id] : !S.seen[i.id])).sort((a, b) => R(a.r).lvl - R(b.r).lvl || a.year - b.year);
      el.innerHTML = its.length ? its.map(i => S.seen[i.id] ? `<div class="cg" data-id="${i.id}">${SG.emb(i)}<span>${esc(i.name)}</span></div>` : `<div class="cg no" data-id="${i.id}">${SG.unknownEmblem(i.r)}<span style="color:${R(i.r).col}">${R(i.r).n}</span></div>`).join('') : '<div class="sub">—</div>';
      $$('.cg', el).forEach(c => c.onclick = () => UI.colFly(c.dataset.id));
    };
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { fill(e.target); io.unobserve(e.target); } }), { root: $('.pbody', node), rootMargin: '600px' }) : null;
    $$('[data-fill]', node).forEach(el => io ? io.observe(el) : fill(el));
  }
};
UI.colFly = id => {
  const it = SG.BYID[id], seen = S.seen[id];
  const html = seen ? `<div class="bigemb">${SG.emb(it)}</div><div class="row">${UI.rChip(it.r)}<span class="chip ghost">${SG.DEV_NAME[it.dev]}</span></div>
    <div class="kv"><span>Группа</span><span>${SG.GROUP_NAME[it.g]}</span><span>Год</span><span>${it.concept ? 'концепт' : it.year}</span><span>Выпадало</span><span>${seen} раз</span><span>Лучшая продажа</span><span>${S.best[id] ? money(S.best[id]) : '—'}</span><span>Базовая цена</span><span>${money(R(it.r).base)}</span><span>Сейчас в инвентаре</span><span>${S.inv.filter(x => x.id === id).length}</span></div>`
    : `<div class="bigemb">${SG.unknownEmblem(it.r)}</div><div class="row">${UI.rChip(it.r)}</div><p class="sub">Эта система ещё не найдена. Подсказка: ${SG.GROUP_NAME[it.g]}, ${SG.DEV_NAME[it.dev].toLowerCase()}, ${it.concept ? 'особая находка' : 'примерно ' + Math.floor(it.year / 10) * 10 + '-е годы'}.</p>`;
  UI.flyout(seen ? esc(it.name) : '???', html);
};

/* ---------- биржа ---------- */
PAGES.market = {
  title: () => 'биржа',
  body: () => {
    const mk = S.mk;
    return `${mk.hype ? `<div class="hype ts">${SG.ico('fire', 30)}<div><b>Ажиотаж: ${SG.GROUP_NAME[mk.hype.g]}</b><div>Все системы этой группы продаются ×${mk.hype.m} · осталось <span data-hype>${SG.dur(mk.hype.until - Date.now())}</span></div></div></div>` : ''}
    <div class="note ts">Курс каждой редкости меняется каждые 20 секунд и тянется обратно к ×1,00. Цена продажи = стоимость × курс. Оценённые системы выгоднее продавать, когда курс высокий.</div>
    <div class="mk">${SG.ORDER.map(r => { const h = mk.hist[r], v = mk.idx[r], pr = h.length > 1 ? h[h.length - 2] : v, d = v - pr, f = SG.forecast(r);
      return `<div class="mkc ts" style="--rc:${R(r).col}"><div class="rtxt" style="--rc:${R(r).col}">${R(r).n}</div><div class="top"><span class="v">×${v.toFixed(2)}</span><span class="d ${d >= 0 ? 'up' : 'down'}">${d >= 0 ? '▲' : '▼'} ${Math.abs(d * 100).toFixed(1)}%</span>
      ${S.up.analyst ? `<span class="sub" style="margin-left:auto;font-size:13px">прогноз: ${f > 0 ? '<span class="up">рост</span>' : f < 0 ? '<span class="down">спад</span>' : 'ровно'}</span>` : ''}</div>${UI.spark(h, 300, 90, R(r).col, 1, .55, 1.8)}</div>`; }).join('')}</div>
    ${S.up.analyst ? '' : '<div class="sub ts" style="margin-top:12px">Купи улучшение «Аналитик рынка», чтобы видеть прогноз.</div>'}`;
  },
  mount: (node) => { const t = setInterval(() => { const e = $('[data-hype]'); if (!e || !S.mk.hype) { clearInterval(t); return; } e.textContent = SG.dur(S.mk.hype.until - Date.now()); }, 1000); }
};

/* ---------- улучшения ---------- */
PAGES.upgrades = {
  title: () => 'улучшения',
  body: () => `<div class="ups">${SG.UPG.map(u => { const lv = S.up[u.id], c = SG.upCost(u.id);
    return `<div class="upc ts"><div class="uico">${SG.ico(u.g, 30)}</div><div class="grow"><h3>${u.n}</h3><p>${u.d}</p><div class="pips">${Array.from({ length: u.max }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div>
      ${c == null ? '<span class="acc" style="font-weight:600">Максимум</span>' : `<button class="mbtn sm ${S.money >= c ? 'acc' : ''}" data-act="buy" data-id="${u.id}" ${S.money < c ? 'disabled' : ''}>Купить — ${money(c)}</button>`}</div></div>`; }).join('')}</div>${SG.ARC.some(g => !SG.arcOpen(g)) ? `<h2 class="ts" style="font-weight:300;font-size:26px;margin:26px 0 12px">Ключи к играм аркады</h2><div class="ups">${SG.ARC.filter(g => !SG.arcOpen(g)).map(g => { const pr = SG.arcPrice(g);
      return `<div class="upc ts"><div class="uico" style="background:${g.col}">${SG.ico(g.g, 30)}</div><div class="grow"><h3>${g.n}</h3><p>${g.d}</p><p class="sub">Без ключа откроется на ${g.lvl} уровне.</p><button class="mbtn sm ${S.money >= pr ? 'acc' : ''}" data-act="buyarc" data-id="${g.id}" ${S.money < pr ? 'disabled' : ''}>Купить ключ — ${money(pr)}</button></div></div>`; }).join('')}</div>` : ''}`,
  act: (a, el) => { if (a === 'buyarc') return PAGES.arcade.act(a, el); if (a === 'buy') { if (SG.buyUp(el.dataset.id)) { SG.snd.play('buy'); SG.vib(20); const r = el.getBoundingClientRect(); SG.fx.sparks(r.left + r.width / 2, r.top + r.height / 2, '#ffd24a', 30); UI.toast({ title: SG.UPGM[el.dataset.id].n, text: 'Уровень ' + S.up[el.dataset.id], icon: SG.ico(SG.UPGM[el.dataset.id].g, 24), sound: false }); UI.refresh(); } } }
};

/* ---------- контракт ---------- */
UI.ct = { r: 'c', sel: [] };
PAGES.contract = {
  title: () => 'контракт',
  pivots: () => SG.ORDER.slice(0, 5).map(r => [r, R(r).n.toLowerCase()]),
  body: p => {
    const r = p.pv || 'c'; if (UI.ct.r !== r) { UI.ct.r = r; UI.ct.sel = []; }
    UI.ct.sel = UI.ct.sel.filter(u => S.inv.some(x => x.u === u));
    const xs = S.inv.filter(x => SG.BYID[x.id].r === r).sort((a, b) => (a.val != null) - (b.val != null) || a.u - b.u);
    const nr = SG.ORDER[SG.ORDER.indexOf(r) + 1];
    return `<div class="note ts">Отдай 5 систем одной редкости — получи 1 случайную систему следующей редкости: <b style="color:${R(nr).col}">${R(nr).n.toLowerCase()}</b>. Если среди них есть золотая, шанс на золотую награду 25%.</div>
      <div class="slots ts">${Array.from({ length: 5 }, (_, i) => { const x = S.inv.find(y => y.u === UI.ct.sel[i]); return x ? `<div class="slot full" style="--rc:${R(r).col}" data-act="unsel" data-u="${x.u}">${SG.emb(SG.BYID[x.id], x.ed)}<span>${esc(SG.BYID[x.id].name)}</span></div>` : `<div class="slot">${SG.ico('plus', 26)}<span class="sub">пусто</span></div>`; }).join('')}
      <div style="display:flex;align-items:center;padding:0 10px">${SG.ico('fwd', 30)}</div><div class="slot" style="--rc:${R(nr).col};border-color:${R(nr).col}">${SG.unknownEmblem(nr)}<span style="color:${R(nr).col}">${R(nr).n}</span></div></div>
      <div class="row ts" style="margin-bottom:16px"><button class="mbtn acc" data-act="sign" ${UI.ct.sel.length === 5 ? '' : 'disabled'}>${SG.ico('contract', 18)} Подписать контракт</button><button class="mbtn" data-act="auto">Подобрать дешёвые</button><span class="sub">Выбрано ${UI.ct.sel.length}/5</span></div>
      ${xs.length ? `<div class="cards">${xs.map(x => UI.card(x, UI.ct.sel.includes(x.u) ? 'sel' : '')).join('')}</div>` : `<div class="empty">Нет систем этой редкости</div>`}`;
  },
  mount: node => $$('.icard', node).forEach(c => c.onclick = () => { const u = +c.dataset.u, i = UI.ct.sel.indexOf(u); if (i >= 0) UI.ct.sel.splice(i, 1); else if (UI.ct.sel.length < 5) UI.ct.sel.push(u); SG.snd.play('tap'); UI.refresh(); }),
  act: async (a, el) => {
    if (a === 'unsel') { UI.ct.sel = UI.ct.sel.filter(u => u !== +el.dataset.u); UI.refresh(); }
    if (a === 'auto') { const xs = S.inv.filter(x => SG.BYID[x.id].r === UI.ct.r && !UI.ct.sel.includes(x.u)).sort((a, b) => SG.price(a) - SG.price(b)); while (UI.ct.sel.length < 5 && xs.length) UI.ct.sel.push(xs.shift().u); UI.refresh(); }
    if (a === 'sign') {
      const vals = UI.ct.sel.map(u => S.inv.find(x => x.u === u)).filter(x => x && x.val != null);
      if (vals.length && !(await UI.confirm('Подписать контракт?', `Среди выбранных ${vals.length} оценённых систем — их стоимость сгорит.`, 'Подписать'))) return;
      const slots = $$('.slot.full'); const tgt = $$('.slot').pop().getBoundingClientRect();
      slots.forEach(s => { const r = s.getBoundingClientRect(); s.style.setProperty('--mx', (tgt.left - r.left) + 'px'); });
      $('.slots').classList.add('merge'); SG.snd.play('open'); SG.vib([20, 40, 20]);
      await SG.sleep(950);
      const inst = SG.tradeUp(UI.ct.sel.slice()); UI.ct.sel = [];
      if (inst) UI.showPrize(inst, null, 'Контракт выполнен'); else UI.refresh();
    }
  }
};

/* ---------- достижения ---------- */
PAGES.ach = {
  title: () => 'достижения',
  body: () => `<div class="sub ts" style="margin-bottom:12px">Открыто ${Object.keys(S.ach).length} из ${SG.ACH.length}</div><div class="achs">${SG.ACH.slice().sort((a, b) => (!!S.ach[b.id]) - (!!S.ach[a.id])).map(a => { const d = S.ach[a.id], pr = !d && a.prog ? a.prog(S) : null;
    return `<div class="ach ts${d ? ' done' : ''}"><div class="aico">${SG.ico(a.g === 'grid' ? 'dots' : a.g === 'level' ? 'level' : SG.GLYPHS[a.g] ? a.g : 'star', 24)}</div><div class="grow"><h3>${a.n}</h3><p>${a.d}</p>${pr ? `<div class="pb"><b style="width:${pr[0] / pr[1] * 100}%"></b></div><p style="font-size:12px">${fmt(pr[0])} / ${fmt(pr[1])}</p>` : ''}${d ? `<p style="font-size:12px">${SG.dateShort(new Date(d))}</p>` : ''}</div><div class="rw">${a.m ? money(a.m) : ''}${a.x ? '<br>+' + a.x + ' XP' : ''}</div></div>`; }).join('')}</div>`
};

/* ---------- статистика ---------- */
PAGES.stats = {
  title: () => 'профиль',
  body: () => {
    const st = S.st, ups = Object.keys(S.up).reduce((s, k) => s + S.up[k], 0);
    const items = [['Баланс', money(S.money)], ['Уровень', S.lvl + ' · ' + SG.title()], ['Опыт', fmt(S.xp) + ' / ' + fmt(SG.xpNeed(S.lvl))], ['Заработано', money(st.earned)], ['Потрачено', money(st.spent)], ['Открыто кейсов', fmt(st.opened)], ['Продано систем', fmt(st.sales)], ['Лучшая продажа', money(st.bestSale)], ['Оценено в слайдере', fmt(st.plays)], ['Попаданий в центр', fmt(st.perf)], ['Рекордная серия', fmt(st.streakMax)], ['Джекпотов', fmt(st.jack)], ['Запусков систем', fmt(st.boots)], ['Золотых изданий', fmt(st.golds)], ['Контрактов', fmt(st.trades)], ['Уровни улучшений', ups]];
    const bal = S.bal.map(b => b[1]);
    const donut = UI.donut(SG.ORDER.map(r => ({ v: st.byR[r] || 0, c: R(r).col })), 170);
    const gs = Object.keys(st.byG).sort((a, b) => st.byG[b] - st.byG[a]).slice(0, 8), mx = Math.max(1, ...gs.map(g => st.byG[g]));
    return `<div class="row ts" style="margin-bottom:16px;gap:16px">${SG.avatar(S.nick, 72)}<div><div style="font-size:30px;font-weight:300">${esc(S.nick)}</div><div class="sub">${SG.title()} · уровень ${S.lvl}</div><div class="xpbar" style="width:220px;margin:6px 0 0"><b style="width:${S.xp / SG.xpNeed(S.lvl) * 100}%"></b></div></div><button class="mbtn sm" data-act="nick" style="margin-left:8px">Сменить ник</button></div>
    <div class="statgrid ts">${items.map(i => `<div class="stat"><span>${i[0]}</span><b>${i[1]}</b></div>`).join('')}</div>
    <div class="two"><div class="chart ts"><h4 class="sub" style="font-weight:600;margin-bottom:6px">Баланс</h4>${UI.spark(bal.length > 1 ? bal : [S.money, S.money], 600, 180, 'var(--accent)')}</div>
    <div class="chart ts"><h4 class="sub" style="font-weight:600;margin-bottom:6px">Выпало по редкостям</h4><div class="row" style="gap:20px">${donut}<div>${SG.ORDER.map(r => `<div style="margin:3px 0"><span style="color:${R(r).col}">■</span> ${R(r).n}: ${st.byR[r] || 0}</div>`).join('')}</div></div></div></div>
    <div class="chart ts" style="max-width:1300px"><h4 class="sub" style="font-weight:600;margin-bottom:8px">Любимые группы</h4>${gs.length ? gs.map(g => `<div style="display:grid;grid-template-columns:200px 1fr 50px;gap:10px;align-items:center;margin:5px 0;font-size:13px"><span>${SG.GROUP_NAME[g]}</span><div style="height:10px;background:var(--panel2)"><b style="display:block;height:100%;width:${st.byG[g] / mx * 100}%;background:var(--accent)"></b></div><span class="sub">${st.byG[g]}</span></div>`).join('') : '<div class="sub">Пока пусто</div>'}</div>`;
  },
  act: async (a) => { if (a === 'nick') { const v = await UI.dialog({ title: 'Ник игрока', input: S.nick, max: 20, buttons: [{ t: 'Сохранить', v: true, prim: 1 }, { t: 'Отмена', v: null }] }); if (v && v.trim()) { S.nick = v.trim().slice(0, 20); SG.save(); UI.refresh(); } } }
};

/* ---------- колесо удачи ---------- */
let wheelRot = 0;
PAGES.arcade = {
  title: () => 'аркада',
  body: () => `<p class="sub ts" style="max-width:720px;margin-bottom:16px">Мини-игры за деньги и опыт: новая открывается каждые 10 уровней — или раньше, если купить ключ. Чем выше счёт, тем больше награда; новый рекорд даёт +20%. Если много раз подряд играть в одну игру, награда снижается — чередуй игры.</p>
    <div class="arcg">${SG.ARC.map(g => { const op = SG.arcOpen(g), best = S.arc.best[g.id] || 0, cap = SG.arcCap(g), pr = SG.arcPrice(g);
      return `<div class="arcc ts${op ? '' : ' lock'}" style="--gc:${g.col}" ${op ? `data-act="play" data-id="${g.id}" tabindex="0"` : ''}><div class="arci">${SG.ico(op ? g.g : 'lock', 40)}<span>ур. ${g.lvl}</span></div>
        <div class="grow"><h3>${g.n}</h3><p>${g.d}</p>${op ? `<div class="arcm"><span>${SG.ico('coin', 14)} до ${money(cap.m)}</span><span>${SG.ico('star', 14)} до ${cap.x} XP</span>${best ? `<span>${SG.ico('crown', 14)} ${SG.fmt(best)}</span>` : ''}</div>`
        : `<div class="arcm"><span>Откроется на ${g.lvl} уровне</span></div><button class="mbtn sm ${S.money >= pr ? 'acc' : ''}" data-act="buyarc" data-id="${g.id}" ${S.money < pr ? 'disabled' : ''}>${SG.ico('lock', 16)} Ключ — ${money(pr)}</button>`}</div></div>`; }).join('')}</div>`,
  act: (a, el) => {
    if (a === 'play') SG.arcPlay(el.dataset.id);
    if (a === 'buyarc') { const g = SG.ARC.find(x => x.id === el.dataset.id); if (SG.arcBuy(g.id)) { SG.snd.play('buy'); const r = el.getBoundingClientRect(); SG.fx.sparks(r.left + r.width / 2, r.top + r.height / 2, '#ffd24a', 30); UI.toast({ title: 'Открыта игра', text: g.n, icon: SG.ico(g.g, 24), color: g.col, sound: false }); UI.refresh(); } }
  },
  mount: node => { $$('.arcc[data-act=play]', node).forEach(c => c.addEventListener('keydown', e => { if (e.key === 'Enter') SG.arcPlay(c.dataset.id); })); }
};

PAGES.wheel = {
  title: () => 'колесо удачи',
  body: () => {
    const n = SG.WHEEL.length, cols = ['#1ba1e2', '#fa6800', '#60a917', '#aa00ff', '#e51400', '#00aba9', '#f0a30a', '#d80073'];
    let segs = '';
    SG.WHEEL.forEach((p, i) => {
      const a0 = (i / n) * Math.PI * 2 - Math.PI / 2, a1 = ((i + 1) / n) * Math.PI * 2 - Math.PI / 2, r = 200;
      const x0 = 210 + r * Math.cos(a0), y0 = 210 + r * Math.sin(a0), x1 = 210 + r * Math.cos(a1), y1 = 210 + r * Math.sin(a1), am = (i + .5) / n * 360;
      segs += `<path d="M210 210L${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}Z" fill="${p.jack ? '#ffd24a' : cols[i % cols.length]}" stroke="#000" stroke-width="2"/>
      <text transform="rotate(${am} 210 210)" x="210" y="${p.jack ? 66 : 62}" text-anchor="middle" font-size="${p.n.length > 12 ? 13 : 16}" font-weight="700" fill="${p.jack ? '#2a1a00' : '#fff'}" font-family="Segoe UI,Arial">${p.jack ? 'ДЖЕКПОТ' : p.n}</text>${p.jack ? `<text transform="rotate(${am} 210 210)" x="210" y="84" text-anchor="middle" font-size="13" font-weight="700" fill="#2a1a00" font-family="Segoe UI,Arial">$15 000</text>` : ''}`;
    });
    const left = SG.wheelLeft();
    return `<div class="wheelwrap"><div class="wheel ts"><div class="ptr"></div><svg viewBox="0 0 420 420"><g class="wrot" style="transform:rotate(${wheelRot}deg)">${segs}<circle cx="210" cy="210" r="203" fill="none" stroke="var(--fg)" stroke-width="6"/></g></svg><div class="hub">${SG.ico('star', 26)}</div></div>
      <div class="ts" style="max-width:420px"><h2 style="font-weight:300;font-size:30px;margin-bottom:8px">${left ? 'Следующее вращение через' : 'Колесо готово!'}</h2>
      ${left ? `<div style="font-size:40px;font-weight:300" data-wt>${SG.dur(left)}</div>` : ''}
      <p class="sub" style="margin:10px 0 16px">Бесплатно раз в 8 часов. Можно выиграть деньги, опыт, кейсы и джекпот $6 000.</p>
      <button class="mbtn acc" data-act="spin" ${left || S.wheelPending != null ? 'disabled' : ''}>${SG.ico('wheel', 18)} Крутить</button></div></div>`;
  },
  mount: () => { const t = setInterval(() => { const e = $('[data-wt]'); if (!e) { clearInterval(t); return; } const l = SG.wheelLeft(); if (!l) { clearInterval(t); UI.refresh(); } else e.textContent = SG.dur(l); }, 1000); },
  act: async (a, el) => {
    if (a !== 'spin') return; const i = SG.spinWheel(); if (i == null) return; el.disabled = true;
    const n = SG.WHEEL.length, target = 360 * 7 - (i + .5) / n * 360 + SG.rand(-14, 14);
    wheelRot = Math.ceil(wheelRot / 360) * 360 + target; const g = $('.wrot'); g.style.transform = `rotate(${wheelRot}deg)`;
    let last = 0; const t0 = performance.now();
    const tick = () => { const m = getComputedStyle(g).transform; if (m && m !== 'none') { const v = m.split('(')[1].split(')')[0].split(','), ang = Math.atan2(+v[1], +v[0]) * 180 / Math.PI; const seg = Math.floor(((ang + 360) % 360) / (360 / n)); if (seg !== last) { last = seg; SG.snd.play('spin'); } } if (performance.now() - t0 < 5600) requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
    await SG.sleep(5700);
    const p = SG.applyWheel(); if (!p) return;
    if (p.jack) { SG.fx.confetti(innerWidth / 2, innerHeight / 2, ['#ffd24a', '#fff'], 220); SG.snd.play('jack'); SG.shake(); } else { SG.snd.play('coin'); SG.fx.sparks(innerWidth / 2, innerHeight / 2, '#ffd24a', 40); }
    await UI.dialog({ title: p.jack ? 'ДЖЕКПОТ!' : 'Выигрыш!', text: p.t === 'case' ? `Тебе достался бесплатный «${p.n}». Он ждёт в разделе «Кейсы».` : `Ты получил ${p.n}.`, buttons: [{ t: 'Отлично', v: true, prim: 1 }] });
    UI.refresh();
  }
};

/* ---------- настройки ---------- */
PAGES.settings = {
  title: () => 'настройки',
  body: () => {
    const s = S.set, tg = (k, on) => `<span class="tog${on ? ' on' : ''}" data-act="tog" data-k="${k}"></span>`;
    return `<div class="sect ts"><h2>Внешний вид</h2><h4>Цвет акцента</h4><div class="swatches">${SG.ACCENTS.map(a => `<div class="sw${s.accent === a[1] ? ' on' : ''}" style="background:${a[1]}" title="${a[0]}" data-act="accent" data-c="${a[1]}"></div>`).join('')}</div>
      <div class="setrow"><div class="lbl">Тема</div><div class="seg"><button data-act="theme" data-v="dark" class="${s.theme === 'dark' ? 'on' : ''}">тёмная</button><button data-act="theme" data-v="light" class="${s.theme === 'light' ? 'on' : ''}">светлая</button></div></div>
      <div class="setrow"><div class="lbl">Плитки цветом акцента<small>Как в Windows Phone — все плитки одного цвета</small></div>${tg('mono', s.mono)}</div>
      <div class="setrow"><div class="lbl">Живой фон<small>Анимированный WebGL-фон за плитками и страницами</small></div><div class="seg">${SG.LIVE.map(o => `<button data-act="live" data-v="${o[0]}" class="${(s.live || 'off') === o[0] ? 'on' : ''}">${o[1]}</button>`).join('')}</div></div>
      <div class="setrow"><div class="lbl">Качество графики<small>Разрешение и частота кадров фона и эффектов</small></div><div class="seg">${[['low', 'низкое'], ['mid', 'среднее'], ['high', 'высокое']].map(o => `<button data-act="gfx" data-v="${o[0]}" class="${s.gfx === o[0] ? 'on' : ''}">${o[1]}</button>`).join('')}</div></div>
      <div class="setrow"><div class="lbl">Анимации и эффекты</div><div class="seg">${[['full', 'полные'], ['low', 'умеренные'], ['off', 'выкл']].map(o => `<button data-act="fx" data-v="${o[0]}" class="${s.fx === o[0] ? 'on' : ''}">${o[1]}</button>`).join('')}</div></div></div>
    <div class="sect ts"><h2>Звук</h2>
      <div class="setrow"><div class="lbl">Звуковые эффекты</div>${tg('sound', s.sound)}</div>
      <div class="setrow"><div class="lbl">Громкость</div><input type="range" class="mrange" min="0" max="1" step=".05" value="${s.vol}" data-vol></div>
      <div class="setrow"><div class="lbl">Фоновая музыка<small>Генерируется прямо в игре</small></div>${tg('music', s.music)}</div>
      <div class="setrow"><div class="lbl">Вибрация<small>На телефонах</small></div>${tg('vib', s.vib)}</div></div>
    <div class="sect ts"><h2>Игра</h2>
      <div class="setrow"><div class="lbl">Быстрое открытие кейсов<small>Короткая прокрутка ленты</small></div>${tg('fastReel', s.fastReel)}</div>
      <div class="setrow"><div class="lbl">Подтверждать продажу редких<small>Эпические и выше</small></div>${tg('confirm', s.confirm)}</div>
      <div class="setrow"><div class="lbl">Ник игрока<small>${esc(S.nick)}</small></div><button class="mbtn sm" data-act="nick">Изменить</button></div></div>
    <div class="sect ts"><h2>Сохранение</h2><p class="sub" style="margin-bottom:10px">Прогресс сохраняется автоматически на этом устройстве. Код сохранения позволяет перенести игру на другое устройство.</p>
      <div class="row"><button class="mbtn" data-act="export">${SG.ico('upload', 18)} Экспорт</button><button class="mbtn" data-act="import">${SG.ico('download', 18)} Импорт</button><button class="mbtn red" data-act="reset">${SG.ico('trash', 18)} Сбросить прогресс</button></div></div>
    <div class="sect ts"><h2>О программе</h2><div class="row" style="gap:16px;align-items:flex-start">${SG.appLogo(72)}<div><div style="font-size:22px;font-weight:300">miron1126 TechVerse ${SG.VERSION}</div><div class="sub">Автор: miron1126 · платформа: ${SG.PLATFORM === 'android' ? 'Android' : SG.PLATFORM === 'desktop' ? 'Windows' : 'браузер'} · систем в базе: ${SG.ITEMS.length}</div>
      ${SG.PLATFORM === 'desktop' ? '<div class="sub">F11 или Alt+Enter — полноэкранный режим, Esc — назад</div>' : ''}
      ${SG.REPO_URL ? `<a class="acc" href="${SG.REPO_URL}" target="_blank" rel="noopener">${SG.REPO_URL}</a>` : ''}
      <p class="sub" style="margin-top:8px;font-size:12.5px;line-height:1.5">Фан-игра. Названия операционных систем и оболочек принадлежат их правообладателям и используются только как подписи. Все эмблемы, обои, значки и интерфейсы в игре нарисованы заново и не являются официальными логотипами или дизайном.</p></div></div></div>`;
  },
  mount: node => { const v = $('[data-vol]', node); if (v) v.oninput = () => { S.set.vol = +v.value; SG.snd.setVol(); SG.save(); }; v && (v.onchange = () => SG.snd.play('tap')); },
  act: async (a, el) => {
    const s = S.set;
    if (a === 'accent') { s.accent = el.dataset.c; S.st.accent = 1; SG.checkAch(); UI.applySet(); SG.save(); UI.refresh(); SG.snd.play('tap'); }
    if (a === 'theme') { s.theme = el.dataset.v; UI.applySet(); SG.save(); UI.refresh(); }
    if (a === 'fx') { s.fx = el.dataset.v; UI.applySet(); SG.save(); UI.refresh(); }
    if (a === 'live' || a === 'gfx') { s[a] = el.dataset.v; UI.applySet(); SG.save(); UI.refresh(); SG.snd.play('tap'); }
    if (a === 'tog') { const k = el.dataset.k; s[k] = !s[k]; if (k === 'sound') SG.snd.setVol(); if (k === 'music') s.music ? SG.music.start() : SG.music.stop(); UI.applySet(); SG.save(); UI.refresh(); SG.snd.play('tap'); }
    if (a === 'nick') return PAGES.stats.act('nick');
    if (a === 'export') { const code = SG.exportSave(); await UI.dialog({ title: 'Код сохранения', html: `<textarea class="minput" readonly style="margin-bottom:14px;height:110px">${code}</textarea>`, mount: bg => { const t = $('textarea', bg); t.focus(); t.select(); }, buttons: [{ t: 'Копировать', v: 'copy', prim: 1 }, { t: 'Закрыть', v: null }] }).then(v => { if (v === 'copy') { try { navigator.clipboard.writeText(code).then(() => UI.toast({ title: 'Скопировано', icon: SG.ico('copy', 24) }), () => {}); } catch (e) {} } }); }
    if (a === 'import') { const v = await UI.dialog({ title: 'Импорт сохранения', text: 'Вставь код. Текущий прогресс будет заменён.', input: '', max: 2000000, buttons: [{ t: 'Загрузить', v: true, prim: 1 }, { t: 'Отмена', v: null }] }); if (v) { try { await SG.importSave(v); } catch (e) { UI.dialog({ title: 'Не получилось', text: e.message }); } } }
    if (a === 'reset') { if (await UI.confirm('Сбросить прогресс?', 'Деньги, инвентарь, коллекция, улучшения и достижения будут удалены навсегда.', 'Сбросить')) { if (await UI.confirm('Точно?', 'Отменить это будет нельзя.', 'Да, сбросить')) SG.reset(); } }
  }
};
UI.applySet = () => {
  const s = S.set, b = document.body;
  document.documentElement.style.setProperty('--accent', s.accent);
  b.classList.toggle('light', s.theme === 'light'); b.classList.toggle('monotiles', !!s.mono); b.classList.toggle('nofx', s.fx === 'off');
  const m = $('meta[name=theme-color]'); if (m) m.content = s.theme === 'light' ? '#ffffff' : '#000000';
  const bg = s.bg && SG.ASSETS && SG.ASSETS.wall && SG.ASSETS.wall.find(w => w.id === s.bg);
  b.classList.toggle('hasbg', !!bg); SG.gfx && SG.gfx.apply(); if (bg) document.documentElement.style.setProperty('--startbg', `url('${new URL('assets/wall/hd/' + bg.id + '.jpg', location.href).href}')`);
};
UI.PAGES = PAGES; UI.TILES = TILES;

/* ---------- как играть ---------- */
PAGES.help = {
  title: () => 'как играть',
  body: () => `<div class="sect ts"><h2>Цель</h2><p>Собери все ${SG.ITEMS.length} систем и заработай как можно больше. Открывай кейсы, запускай выпавшие системы, оценивай их в «Слайдере» и продавай.</p></div>
  <div class="sect ts"><h2>Слайдер</h2><p>Внутри каждой системы есть приложение «Слайдер» (значок с $). Полоска бегает туда-сюда — останови её кнопкой «СТОП», пробелом или касанием. 3 попытки:</p>
    <div class="kv" style="max-width:420px;margin-top:10px"><span><b style="color:#2ed069">■</b> центр</span><span>×${SG.MUL.p} (+бонус серии)</span><span><b style="color:#f2b23a">■</b> рядом с центром</span><span>×${SG.MUL.n}</span><span><b style="color:#7a7f8e">■</b> мимо</span><span>×1</span><span>три раза в центр</span><span>джекпот ×1,25</span></div>
    <p class="sub" style="margin-top:10px">Итог = базовая цена × издание × средний множитель. Чем реже система — тем быстрее полоска и уже центр. Серия попаданий в центр подряд увеличивает множитель.</p></div>
  <div class="sect ts"><h2>Редкости</h2><div class="kv" style="max-width:420px">${SG.ORDER.map(r => `<span style="color:${R(r).col}">${R(r).n}</span><span>база ${money(R(r).base)}</span>`).join('')}</div>
    <p class="sub" style="margin-top:10px">Издания: Бета ×1,25 · Dev-сборка ×1,6 · Золотая ×3.</p></div>
  <div class="sect ts"><h2>Где ещё взять денег</h2><p>• <b>Биржа</b> — курс каждой редкости меняется; продавай на пике.<br>• <b>Ажиотаж</b> — иногда одна группа систем временно дорожает.<br>• <b>Колесо удачи</b> — раз в 8 часов бесплатно.<br>• <b>Уровни</b> — за опыт дают деньги и бесплатные кейсы.<br>• <b>Достижения</b> — награды за успехи.<br>• <b>Мини-игры внутри систем</b> — Сапёр и Змейка тоже платят.</p></div>
  <div class="sect ts"><h2>Внутри систем</h2><p>Каждая система работает по-своему: меню «Пуск», док, шторка уведомлений, экран блокировки, терминал с командами. Попробуй калькулятор, рисовалку, музыку, терминал (команда <span class="mfont">help</span>), позвони по секретному номеру в «Телефоне»…</p></div>
  <div class="sect ts"><h2>Управление</h2><p>Пробел / Enter — стоп в слайдере · Esc — назад · колесо мыши листает плитки на компьютере.</p></div>`
};

/* ================= открытие кейсов ================= */
UI.openCase = async (cid, n) => {
  const c = SG.CASE[cid];
  if (SG.caseLocked(c)) { SG.snd.play('err'); UI.toast({ title: 'Кейс закрыт', text: `Нужен ${c.lvl} уровень. Сейчас: ${S.lvl}`, icon: SG.ico('lock', 24), sound: false }); return; }
  if (n === 1) { const r = SG.openCase(cid); if (!r) { SG.snd.play('err'); UI.toast({ title: 'Не хватает денег', text: `Нужно ${money(c.price)}`, icon: SG.ico('coin', 24), sound: false }); return; } await UI.reveal(r.inst, c); }
  else {
    const xs = []; for (let i = 0; i < n; i++) { const r = SG.openCase(cid); if (!r) break; xs.push(r.inst); }
    if (!xs.length) { SG.snd.play('err'); UI.toast({ title: 'Не хватает денег', icon: SG.ico('coin', 24), sound: false }); return; }
    await UI.revealMulti(xs, c);
  }
};
UI.reveal = (inst, c) => new Promise(res => {
  const it = SG.BYID[inst.id];
  const ov = UI.el(`<div class="reveal"><div class="rv-top">${c.n}</div><div class="reel"><div class="needle"></div><div class="track"></div></div><div class="rv-skip">нажми, чтобы пропустить</div></div>`);
  document.body.appendChild(ov); SG.snd.play('open');
  const N = 62, WIN = 52, cards = [];
  for (let i = 0; i < N; i++) cards.push(i === WIN ? it : SG.rollFromCase(c));
  const track = $('.track', ov);
  track.innerHTML = cards.map(x => `<div class="rc" style="--rc:${R(x.r).col}">${SG.emb(x)}<span>${esc(x.name)}</span></div>`).join('');
  const reel = $('.reel', ov), card = track.firstElementChild, W = card.offsetWidth + 10, rw = reel.clientWidth;
  const target = WIN * W + card.offsetWidth / 2 - rw / 2 + SG.rand(-.38, .38) * card.offsetWidth;
  const dur = S.set.fastReel ? 2.2 : 6;
  let done = false, unback;
  const finish = () => { if (done) return; done = true; track.style.transition = 'none'; track.style.transform = `translateX(${-target}px)`; setTimeout(() => { ov.remove(); unback && unback(); UI.showPrize(inst, c).then(res); }, 350); };
  ov.addEventListener('click', finish); unback = SG.pushBack(finish);
  requestAnimationFrame(() => requestAnimationFrame(() => { track.style.transition = `transform ${dur}s cubic-bezier(.08,.62,.1,1)`; track.style.transform = `translateX(${-target}px)`; }));
  let last = -1; const t0 = performance.now();
  const loop = () => { if (done) return; const m = new DOMMatrix(getComputedStyle(track).transform); const i = Math.floor((-m.m41 + rw / 2) / W); if (i !== last) { last = i; SG.snd.play('tick'); SG.vib(4); } if (performance.now() - t0 < dur * 1000 + 100) requestAnimationFrame(loop); else finish(); };
  requestAnimationFrame(loop);
});
UI.showPrize = async (inst, c, title) => {
  const it = SG.BYID[inst.id], rr = R(it.r), lv = rr.lvl;
  if (lv === 5 && S.set.fx !== 'off') {
    const g = UI.el(`<div class="glitch-screen"><div class="glitch" data-t="ОБНАРУЖЕНА СЕКРЕТНАЯ СИСТЕМА">ОБНАРУЖЕНА СЕКРЕТНАЯ СИСТЕМА</div></div>`);
    document.body.appendChild(g); SG.snd.play('reveal', 5); SG.vib([60, 40, 60, 40, 200]); await SG.sleep(1600); g.remove(); SG.flash('#ff2d6f', 600);
  }
  return new Promise(res => {
    const ov = UI.el(`<div class="reveal" style="--rc:${inst.ed === 'g' ? '#ffd24a' : rr.col}">${lv >= 2 || inst.ed === 'g' ? '<div class="rays"></div>' : ''}<div class="rv-top">${title || (c ? c.n : '')}</div>
      <div class="prize"><div class="pcard">${SG.emb(it, inst.ed)}</div><div class="pr-r">${rr.n}${inst.ed !== 'r' ? ' · ' + SG.ED[inst.ed].n : ''}${inst.isNew ? ' · новая!' : ''}</div><div class="pr-n">${esc(it.name)}</div>
      <div class="pr-i">${UI.itemLine(it)} · ${SG.GROUP_NAME[it.g]} · база ${money(SG.baseVal(inst))}</div>
      <div class="btns"><button class="mbtn acc" data-r="run">${SG.ico('power', 18)} Запустить</button><button class="mbtn" data-r="keep">В инвентарь</button>${c && SG.canOpen(c) ? `<button class="mbtn" data-r="again">${SG.ico('box', 18)} Ещё — ${S.free[c.id] ? 'бесплатно' : money(c.price)}</button>` : ''}</div></div></div>`);
    document.body.appendChild(ov);
    SG.snd.play('reveal', Math.min(lv, 4)); SG.vib(lv >= 4 ? [80, 40, 120] : lv >= 2 ? 40 : 15);
    const cx = innerWidth / 2, cy = innerHeight * .4;
    if (lv >= 3 || inst.ed === 'g') SG.fx.confetti(cx, cy, [rr.col, SG.light(rr.col, .4)], lv >= 4 ? 200 : 110);
    else if (lv >= 1) SG.fx.sparks(cx, cy, rr.col, 30);
    if (lv >= 4) SG.shake();
    let unback;
    const close = v => { unback && unback(); ov.remove(); res(v); };
    unback = SG.pushBack(() => { close('keep'); UI.refresh(); });
    $$('[data-r]', ov).forEach(b => b.onclick = () => {
      const v = b.dataset.r; SG.snd.play('tap'); close(v);
      if (v === 'run') SG.OS.launch(inst);
      else if (v === 'again') UI.openCase(c.id, 1);
      else UI.refresh();
      UI.tutorial();
    });
  });
};
UI.revealMulti = (xs, c) => new Promise(res => {
  const ov = UI.el(`<div class="reveal"><div class="rv-top">${c.n} ×${xs.length}</div><div class="multi">${xs.map(x => { const it = SG.BYID[x.id]; return `<div class="mcard"><div class="in"><div class="fr">?</div><div class="bk" style="--rc:${R(it.r).col}">${SG.emb(it, x.ed)}<span>${esc(it.name)}</span><span class="rtxt" style="--rc:${R(it.r).col}">${R(it.r).n}</span></div></div></div>`; }).join('')}</div>
    <div class="prize" style="margin-top:22px"><div class="btns"><button class="mbtn acc" data-r="keep">В инвентарь</button>${SG.canOpen(c, 5) ? `<button class="mbtn" data-r="again">Ещё ×5 — ${money(c.price * 5)}</button>` : ''}</div></div></div>`);
  document.body.appendChild(ov); SG.snd.play('open');
  const cards = $$('.mcard', ov);
  cards.forEach((el, i) => setTimeout(() => { el.classList.add('open'); const it = SG.BYID[xs[i].id], lv = R(it.r).lvl; SG.snd.play('reveal', Math.min(lv, 3)); const r = el.getBoundingClientRect(); if (lv >= 2) SG.fx.sparks(r.left + r.width / 2, r.top + r.height / 2, R(it.r).col, 20 + lv * 10); if (lv >= 4) SG.shake(); SG.vib(lv >= 3 ? 50 : 10); }, 500 + i * 420));
  let unback;
  const close = v => { unback && unback(); ov.remove(); res(v); if (v === 'again') UI.openCase(c.id, 5); else UI.refresh(); };
  unback = SG.pushBack(() => close('keep'));
  $$('[data-r]', ov).forEach(b => b.onclick = () => { SG.snd.play('tap'); close(b.dataset.r); });
});

/* ================= обучение ================= */
UI.tutorial = () => {
  if ($('.tut') || (S.world || 1) !== 1) return;
  const steps = [
    { when: () => S.tut === 0, t: 'Добро пожаловать!', p: 'Это miron1126 TechVerse: открывай кейсы, собирай операционные системы и оболочки со всего мира. Начни с плитки «Кейсы».' },
    { when: () => S.tut === 1 && S.inv.length > 0, t: 'Запусти систему', p: 'Нажми «Запустить» у выпавшей системы. Когда она загрузится, открой приложение «Слайдер» со значком $ — там оценивается цена.' },
    { when: () => S.tut === 2 && S.inv.some(x => x.val != null), t: 'Продавай с умом', p: 'Оценённую систему можно продать сразу или подождать высокого курса на бирже. Покупай улучшения, чтобы слайдер был проще.' }
  ];
  const s = steps.find(x => x.when()); if (!s) return;
  const el = UI.el(`<div class="tut"><h3>${s.t}</h3><p>${s.p}</p><div class="row"><button class="mbtn">Понятно</button><button class="mbtn" data-skip style="border-color:transparent">Пропустить обучение</button></div></div>`);
  $('.mbtn', el).onclick = () => { S.tut++; SG.save(); el.remove(); };
  $('[data-skip]', el).onclick = () => { S.tut = 9; SG.save(); el.remove(); };
  document.body.appendChild(el);
};

/* ================= события ================= */
UI.bind = () => {
  SG.on('money', () => { $$('.mval').forEach(e => e.textContent = money(S.money)); });
  SG.on('ach', a => { SG.snd.play('ach'); UI.toast({ title: 'Достижение: ' + a.n, text: a.d + (a.m ? ' · +' + money(a.m) : ''), icon: SG.ico('star', 26), color: '#f0a30a', sound: false, ms: 5000, onClick: () => UI.go('ach') }); });
  SG.on('level', u => { const ng = SG.ARC.find(g => g.lvl === u.lvl && !S.arc.un[g.id]); if (ng) setTimeout(() => UI.toast({ title: 'Новая игра в аркаде!', text: ng.n, icon: SG.ico(ng.g, 26), color: ng.col, ms: 6000, onClick: () => UI.go('arcade') }), 1200); });
  SG.on('level', u => { SG.snd.play('level'); SG.fx.confetti(innerWidth / 2, innerHeight / 3, ['#1ba1e2', '#ffd24a', '#fff'], 120); UI.toast({ title: 'Новый уровень: ' + u.lvl, text: `+${money(u.rw.money)}${u.rw.cases.length ? ' и бесплатные кейсы: ' + u.rw.cases.map(c => SG.CASE[c].n).join(', ') : ''}. ${SG.title(u.lvl)}`, icon: SG.ico('level', 26), color: '#6a00ff', sound: false, ms: 5000 }); });
  SG.on('hype', h => UI.toast({ title: 'Ажиотаж на бирже!', text: `${SG.GROUP_NAME[h.g]}: цены ×${h.m} на несколько минут`, icon: SG.ico('fire', 26), color: '#d80073', onClick: () => UI.go('market') }));
  SG.on('market', () => { if (UI.cur && UI.cur.name === 'market' && !$('.flyout') && !$('.dlg-bg')) UI.refresh(); });
  SG.on('konami', () => { SG.addMoney(1126, 'egg'); UI.toast({ title: '↑↑↓↓←→←→BA', text: 'Старая школа! +$1 126', icon: SG.ico('question', 26) }); });
};

UI.init = () => {
  S = SG.S; UI.applySet(); UI.bind();
  UI.go('start'); hist.length = 0;
  SG.pushBack(() => { if (UI.cur && UI.cur.name !== 'start') { UI.back(); return true; } return false; });
  if (SG.migrated) setTimeout(() => UI.toast({ title: 'Прогресс перенесён', text: 'Деньги и системы из прошлой версии сохранены', icon: SG.ico('download', 24) }), 1500);
  setTimeout(UI.tutorial, 900);
};

})(window.SG);
