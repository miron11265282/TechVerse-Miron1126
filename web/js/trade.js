/* miron1126 TechVerse — Торговая площадка (мультиплеер через Supabase): рынок игроков для всех трёх миров,
 * подарки по нику, лента сделок, средние цены и чат. Предметы уходят в «эскроу» на сервере: продавец кладёт лот,
 * покупатель забирает его атомарной функцией buy_listing, выручка (минус 5% комиссии) приходит продавцу автоматически. */
'use strict';
(function (SG) {
const { $, $$, esc, money } = SG;
const UI = SG.ui, S = () => SG.S, C = SG.cloud;
const FEE = .05;
const T = SG.trade = { tab: 'buy', world: 0, q: '', sort: 'new', sellW: 1, list: [], busy: false };

/* ---------- адаптеры миров ---------- */
const on2 = () => !!(S().w2 && S().w2.on), on3 = () => !!(S().w3 && S().w3.on);
const K = {
  os: { w: 1, n: 'Системы', ok: () => true,
    inv: () => S().inv, it: x => SG.BYID[x.id], rar: r => SG.RAR[r], art: x => SG.emb(SG.BYID[x.id], x.ed),
    price: x => SG.price(x), take: x => { const i = S().inv.indexOf(x); if (i < 0) return false; S().inv.splice(i, 1); SG.emit('inv'); SG.save(); return true; },
    give: o => { const x = Object.assign({}, o, { u: S().uid++, t: Date.now(), isNew: true, fav: false }); S().inv.push(x); S().seen[x.id] = (S().seen[x.id] || 0) + 1; SG.emit('inv'); SG.save(); },
    spend: n => SG.spend(n), add: n => SG.addMoney(n, 'trade'), bal: () => S().money },
  phone: { w: 2, n: 'Телефоны', ok: on2,
    inv: () => SG.W2.st().inv, it: x => SG.W2.BYID[x.id], rar: r => SG.W2.RAR[r], art: x => SG.W2.draw(SG.W2.BYID[x.id], { ed: x.ed }),
    price: x => SG.W2.price(x), take: x => { const a = SG.W2.st().inv, i = a.indexOf(x); if (i < 0) return false; a.splice(i, 1); SG.save(); return true; },
    give: o => { const w = SG.W2.st(), x = Object.assign({}, o, { u: w.uid++, t: Date.now(), isNew: true }); w.inv.push(x); w.seen[x.id] = (w.seen[x.id] || 0) + 1; SG.save(); },
    spend: n => SG.W2.spend(n), add: n => SG.W2.addMoney(n, 'trade'), bal: () => SG.W2.st().money },
  part: { w: 3, n: 'Детали и периферия', ok: on3,
    inv: () => SG.W3.st().inv, it: x => SG.W3.BYID[x.id], rar: r => SG.W3.RAR[r], art: x => SG.W3.draw(SG.W3.BYID[x.id]),
    price: x => Math.round(SG.W3.val(SG.W3.BYID[x.id]) * .9), take: x => { const a = SG.W3.st().inv, i = a.indexOf(x); if (i < 0) return false; a.splice(i, 1); SG.save(); return true; },
    give: o => { const w = SG.W3.st(), x = Object.assign({}, o, { u: w.uid++, t: Date.now(), isNew: true }); w.inv.push(x); w.seen[x.id] = (w.seen[x.id] || 0) + 1; SG.save(); },
    spend: n => SG.W3.spend(n), add: n => SG.W3.addMoney(n, 'trade'), bal: () => SG.W3.st().money },
  pc: { w: 3, n: 'Собранные ПК', ok: on3,
    inv: () => SG.W3.st().pcs.filter(p => !p.office), it: p => ({ name: p.name, r: pcRar(p), id: 'pc' }), rar: r => SG.W3.RAR[r], art: p => SG.W3.draw(SG.W3.BYID[p.parts.case.id]),
    price: p => SG.W3.pcVal(p), take: p => { const a = SG.W3.st().pcs, i = a.indexOf(p); if (i < 0) return false; a.splice(i, 1); SG.save(); return true; },
    give: o => { const w = SG.W3.st(), p = JSON.parse(JSON.stringify(o)); p.u = w.uid++; p.office = false; p.t = Date.now(); for (const k in p.parts) { p.parts[k].u = w.uid++; w.seen[p.parts[k].id] = (w.seen[p.parts[k].id] || 0) + 1; } w.pcs.push(p); SG.save(); },
    spend: n => SG.W3.spend(n), add: n => SG.W3.addMoney(n, 'trade'), bal: () => SG.W3.st().money }
};
const pcRar = p => { const o = SG.W3.ORDER; return Object.values(p.parts).map(x => SG.W3.BYID[x.id].r).sort((a, b) => o.indexOf(b) - o.indexOf(a))[0]; };
const WN = { 1: 'Мир систем', 2: 'Мир устройств', 3: 'Мир сборки ПК' };
const kindsOf = w => Object.keys(K).filter(k => K[k].w === w);
const kindByWorld = { 1: K.os, 2: K.phone, 3: K.part };
const addTo = (w, n) => (w === 1 ? K.os : w === 2 ? K.phone : K.part).add(n);
const artOf = row => { try { const k = K[row.kind]; if (row.kind === 'pc') return SG.W3.draw(SG.W3.BYID[row.item.parts.case.id]); return k.art(row.item); } catch (e) { return ''; } };
const rcol = row => { try { return K[row.kind].rar(row.rar).col; } catch (e) { return '#999'; } };
const rname = row => { try { return K[row.kind].rar(row.rar).n; } catch (e) { return ''; } };
const clean = x => { const o = JSON.parse(JSON.stringify(x)); delete o.isNew; delete o.fav; delete o.office; return o; };

/* ---------- сервер ---------- */
const sb = (p, o = {}) => C.sb(p, Object.assign({ auth: true }, o));
const rpc = (fn, body) => sb('/rest/v1/rpc/tv_' + fn, { method: 'POST', body });
T.ready = () => C.supabase && C.supabase() && !!C.sess;
T.load = async () => {
  let q = '/rest/v1/tv_market?status=eq.open&select=*&limit=120';
  if (T.world) q += '&world=eq.' + T.world;
  if (T.q) q += '&name=ilike.' + encodeURIComponent('*' + T.q.replace(/[*,()]/g, '') + '*');
  q += T.sort === 'cheap' ? '&order=price.asc' : T.sort === 'exp' ? '&order=price.desc' : '&order=created_at.desc';
  T.list = await sb(q) || [];
};
T.mine = () => sb(`/rest/v1/tv_market?seller=eq.${C.sess.uid}&select=*&order=created_at.desc&limit=60`);
T.feed = () => sb('/rest/v1/tv_market?status=eq.sold&select=id,name,rar,kind,world,price,seller_nick,buyer_nick,sold_at,item&order=sold_at.desc&limit=40');
T.avg = async iid => { const r = await sb(`/rest/v1/tv_market?iid=eq.${encodeURIComponent(iid)}&status=eq.sold&select=price&order=sold_at.desc&limit=20`) || []; return r.length ? { n: r.length, avg: Math.round(r.reduce((s, x) => s + +x.price, 0) / r.length) } : null; };

T.sell = async (kind, x, price) => {
  const k = K[kind], it = k.it(x); price = Math.round(price);
  if (!(price >= 1 && price <= 1e12)) throw new Error('Неверная цена');
  if (!k.take(x)) throw new Error('Предмет не найден');
  try { await sb('/rest/v1/tv_market', { method: 'POST', prefer: 'return=minimal', body: { seller: C.sess.uid, seller_nick: String(S().nick).slice(0, 16), world: k.w, kind, iid: kind === 'pc' ? 'pc:' + pcRar(x) : x.id, name: String(it.name).slice(0, 80), rar: it.r, item: clean(x), price } }); }
  catch (e) { k.give(clean(x)); throw e; }
  S().st.tradeListed = (S().st.tradeListed || 0) + 1; SG.checkAch && SG.checkAch();
};
T.buy = async row => {
  const k = K[row.kind]; if (!k.ok()) throw new Error('Сначала открой ' + WN[k.w]);
  if (k.bal() < row.price) throw new Error('Не хватает денег в мире «' + WN[k.w] + '»');
  const r = await rpc('buy_listing', { lid: row.id, nick: String(S().nick).slice(0, 16) });
  if (!r || !r.length) throw new Error('Лот уже купили или сняли');
  if (!k.spend(+row.price)) { throw new Error('Не хватает денег'); }
  k.give(r[0].item); S().st.tradeBought = (S().st.tradeBought || 0) + 1; SG.checkAch && SG.checkAch(); SG.save(); C.upload && C.upload();
};
T.cancel = async row => { const r = await rpc('cancel_listing', { lid: row.id }); if (r && r.length) { K[row.kind].give(r[0].item); SG.save(); return true; } return false; };
T.claim = async (quiet) => {
  if (!T.ready()) return;
  try {
    const sold = await rpc('claim_sales', {}) || [];
    sold.forEach(r => { const got = Math.round(r.price * (1 - FEE)); addTo(r.world, got); S().st.tradeSold = (S().st.tradeSold || 0) + 1; S().st.tradeEarned = (S().st.tradeEarned || 0) + got;
      UI.toast({ title: 'Продано: ' + r.name, text: `${esc(r.buyer_nick || 'Игрок')} купил за ${money(r.price)} · тебе ${money(got)} (${WN[r.world]})`, icon: SG.ico('coin', 24), color: '#2aa84a', ms: 6000 }); });
    const gifts = await rpc('claim_gifts', {}) || [];
    gifts.forEach(g => { if (g.item) { try { K[g.kind].give(g.item); } catch (e) {} } if (+g.money) addTo(g.world, +g.money);
      UI.toast({ title: '🎁 Подарок от ' + (g.sender_nick || 'игрока'), text: (g.item ? g.name : '') + (+g.money ? (g.item ? ' + ' : '') + money(+g.money) : '') + (g.note ? ' · «' + g.note + '»' : ''), icon: SG.ico('star', 24), color: '#d80073', ms: 7000 }); });
    if (sold.length || gifts.length) { SG.checkAch && SG.checkAch(); SG.save(); if (C.upload) C.upload(); if (T.node && T.node.isConnected) T.render(); }
  } catch (e) { if (!quiet) UI.toast({ title: 'Площадка', text: e.message, icon: SG.ico('info', 24) }); }
};
T.gift = async (nick, kind, x, m, note) => {
  const k = K[kind]; let item = null, name = '', rar = null, w = kind ? k.w : T.giftW;
  if (x) { const it = k.it(x); item = clean(x); name = it.name; rar = it.r; if (!k.take(x)) throw new Error('Предмет не найден'); }
  m = Math.max(0, Math.round(m || 0)); if (!x && !m) throw new Error('Выбери предмет или сумму');
  const wk = kindByWorld[w];
  if (m && !wk.spend(m)) { if (x) k.give(item); throw new Error('Не хватает денег'); }
  try { await rpc('send_gift', { to_nick: nick, w, k: kind || 'money', nm: name || 'Деньги', r: rar, it: item, m, nt: note || '', my_nick: String(S().nick).slice(0, 16) }); }
  catch (e) { if (x) k.give(item); if (m) wk.add(m); throw new Error(/nick_not_found/.test(e.message) ? 'Игрок с таким ником не найден (он должен хоть раз войти в аккаунт)' : /self_gift/.test(e.message) ? 'Себе дарить нельзя' : e.message); }
  SG.save(); C.upload && C.upload();
};
T.chatLoad = () => sb('/rest/v1/tv_chat?select=nick,text,created_at,uid&order=created_at.desc&limit=60');
T.chatSend = text => sb('/rest/v1/tv_chat', { method: 'POST', prefer: 'return=minimal', body: { uid: C.sess.uid, nick: String(S().nick).slice(0, 16), text: text.slice(0, 200) } });

// раз в 40 секунд забираем выручку и подарки
setInterval(() => { if (T.ready() && !document.hidden) T.claim(true); }, 40000);
setTimeout(() => T.claim(true), 6000);

/* ---------- интерфейс ---------- */
const TABS = [['buy', 'Купить', 'cart'], ['sell', 'Продать', 'tag'], ['mine', 'Мои лоты', 'inv'], ['gift', 'Подарки', 'star'], ['feed', 'Сделки', 'chart'], ['chat', 'Чат', 'chat']];
const ago = t => { const s = Math.max(0, (Date.now() - new Date(t)) / 1000); return s < 60 ? 'только что' : s < 3600 ? Math.floor(s / 60) + ' мин назад' : s < 86400 ? Math.floor(s / 3600) + ' ч назад' : Math.floor(s / 86400) + ' дн назад'; };
const card = (row, btn) => `<div class="tr-card" style="--rc:${rcol(row)}"><div class="tr-art">${artOf(row)}</div><div class="tr-n">${esc(row.name)}</div><div class="tr-m"><span class="tr-r">${esc(rname(row))}</span><span>${WN[row.world]}</span></div><div class="tr-s">${esc(row.seller_nick || '?')} · ${ago(row.created_at)}</div><div class="tr-p">${money(+row.price)}</div>${btn}</div>`;
T.mountIn = node => { T.node = node; T.render(); };
T.render = async () => {
  const node = T.node; if (!node) return;
  if (!(C.supabase && C.supabase())) { node.innerHTML = `<div class="tr"><div class="tr-empty"><b>Площадка работает через Supabase</b><p>Облако не настроено — см. docs/SUPABASE.md.</p></div></div>`; return; }
  if (!C.sess) { node.innerHTML = `<div class="tr"><div class="tr-empty"><b>Войди в аккаунт</b><p>Торговать с другими игроками можно после входа по почте. Ник в торговле — твой игровой ник.</p><button class="tr-btn acc" data-tr="login">Войти</button></div></div>`; bind(node); return; }
  node.innerHTML = `<div class="tr"><div class="tr-head"><div class="tr-tabs">${TABS.map(t => `<button class="tr-tab${T.tab === t[0] ? ' on' : ''}" data-tr="tab" data-t="${t[0]}">${SG.ico(t[2], 16)}<span>${t[1]}</span></button>`).join('')}</div><div class="tr-bal">${[1, 2, 3].filter(w => w === 1 || (w === 2 ? on2() : on3())).map(w => `<span title="${WN[w]}">${['', 'I', 'II', 'III'][w]} ${money(kindByWorld[w].bal())}</span>`).join('')}</div></div><div class="tr-body"><div class="tr-load">Загрузка…</div></div></div>`;
  bind(node); const body = $('.tr-body', node), tab = T.tab;
  try {
    if (tab === 'buy') { await T.load(); if (T.tab !== tab || !body.isConnected) return;
      body.innerHTML = `<div class="tr-filt"><input class="tr-in" data-tr-q placeholder="Поиск: Windows, Nokia, RTX…" value="${esc(T.q)}"><select data-tr-w><option value="0">Все миры</option>${[1, 2, 3].map(w => `<option value="${w}" ${T.world === w ? 'selected' : ''}>${WN[w]}</option>`).join('')}</select><select data-tr-s>${[['new', 'Сначала новые'], ['cheap', 'Дешевле'], ['exp', 'Дороже']].map(o => `<option value="${o[0]}" ${T.sort === o[0] ? 'selected' : ''}>${o[1]}</option>`).join('')}</select><button class="tr-btn" data-tr="reload">${SG.ico('rotate', 16)}</button></div>
        ${T.list.length ? `<div class="tr-grid">${T.list.map(r => card(r, r.seller === C.sess.uid ? '<span class="tr-mine">твой лот</span>' : `<button class="tr-btn acc" data-tr="buy" data-id="${r.id}" ${K[r.kind].ok() ? '' : 'disabled title="Мир не открыт"'}>Купить</button>`)).join('')}</div>` : '<div class="tr-empty"><b>Пока пусто</b><p>Выставь что-нибудь первым — во вкладке «Продать».</p></div>'}`;
      const qi = $('[data-tr-q]', body); let tm; qi.oninput = () => { clearTimeout(tm); tm = setTimeout(() => { T.q = qi.value.trim(); T.render(); }, 450); };
      $('[data-tr-w]', body).onchange = e => { T.world = +e.target.value; T.render(); }; $('[data-tr-s]', body).onchange = e => { T.sort = e.target.value; T.render(); }; }
    if (tab === 'sell') { const ks = Object.keys(K).filter(k => K[k].ok()); if (!ks.includes(T.sellK)) T.sellK = ks[0];
      const k = K[T.sellK], xs = k.inv().slice().reverse().slice(0, 150);
      body.innerHTML = `<div class="tr-filt">${ks.map(x => `<button class="tr-chip${T.sellK === x ? ' on' : ''}" data-tr="sk" data-k="${x}">${K[x].n}</button>`).join('')}</div><p class="tr-sub">Комиссия площадки ${FEE * 100}% — снимается с выручки. Предмет сразу уходит с твоего склада; снять лот можно во вкладке «Мои лоты».</p>
        ${xs.length ? `<div class="tr-grid">${xs.map((x, i) => { const it = k.it(x); return `<div class="tr-card" style="--rc:${k.rar(it.r).col}"><div class="tr-art">${k.art(x)}</div><div class="tr-n">${esc(it.name)}</div><div class="tr-m"><span class="tr-r">${esc(k.rar(it.r).n)}</span>${x.val != null || x.m ? `<span>×${x.m}</span>` : ''}</div><div class="tr-s">в игре ≈ ${money(k.price(x))}</div><button class="tr-btn acc" data-tr="sellx" data-i="${i}">Выставить</button></div>`; }).join('')}</div>` : '<div class="tr-empty"><b>Нечего продавать</b><p>Здесь появятся предметы этого мира.</p></div>'}`;
      T._sell = xs; }
    if (tab === 'mine') { const rows = await T.mine() || []; if (T.tab !== tab || !body.isConnected) return; const open = rows.filter(r => r.status === 'open'), done = rows.filter(r => r.status === 'sold');
      body.innerHTML = `<h3 class="tr-h">На витрине (${open.length})</h3>${open.length ? `<div class="tr-grid">${open.map(r => card(r, `<button class="tr-btn" data-tr="cancel" data-id="${r.id}">Снять</button>`)).join('')}</div>` : '<p class="tr-sub">Нет активных лотов.</p>'}
        <h3 class="tr-h">Продано (${done.length})</h3>${done.length ? `<div class="tr-rows">${done.map(r => `<div class="tr-row"><span class="tr-dot" style="--rc:${rcol(r)}"></span><b>${esc(r.name)}</b><span>${esc(r.buyer_nick || '?')}</span><span>${money(+r.price)}</span><small>${ago(r.sold_at)}${r.claimed ? '' : ' · деньги в пути'}</small></div>`).join('')}</div>` : '<p class="tr-sub">Пока ничего не продано.</p>'}
        <p class="tr-sub">Всего заработано на площадке: <b>${money(S().st.tradeEarned || 0)}</b></p>`;
      T._mine = rows; }
    if (tab === 'gift') { const ks = Object.keys(K).filter(k => K[k].ok()); if (!ks.includes(T.giftK)) T.giftK = ks[0]; const k = K[T.giftK], xs = k.inv().slice().reverse().slice(0, 120); T.giftW = k.w;
      body.innerHTML = `<p class="tr-sub">Подари предмет или деньги другу по его игровому нику. Друг получит подарок при следующем входе.</p>
        <div class="tr-form"><input class="tr-in" data-g="nick" placeholder="Ник друга" maxlength="16"><input class="tr-in" data-g="money" type="number" min="0" placeholder="Деньги (${WN[k.w]})"><input class="tr-in" data-g="note" placeholder="Подпись (необязательно)" maxlength="120"></div>
        <div class="tr-filt">${ks.map(x => `<button class="tr-chip${T.giftK === x ? ' on' : ''}" data-tr="gk" data-k="${x}">${K[x].n}</button>`).join('')}</div>
        <div class="tr-grid sm">${xs.map((x, i) => { const it = k.it(x); return `<button class="tr-card pick${T.giftI === i ? ' sel' : ''}" data-tr="gpick" data-i="${i}" style="--rc:${k.rar(it.r).col}"><div class="tr-art">${k.art(x)}</div><div class="tr-n">${esc(it.name)}</div></button>`; }).join('')}</div>
        <div class="tr-filt"><button class="tr-btn acc" data-tr="gsend">${SG.ico('star', 16)} Подарить</button><span class="tr-sub">${T.giftI != null ? 'Выбран предмет — нажми ещё раз, чтобы отменить' : 'Можно подарить только деньги'}</span></div>`;
      T._gift = xs; }
    if (tab === 'feed') { const rows = await T.feed() || []; if (T.tab !== tab || !body.isConnected) return; const sum = rows.reduce((s, r) => s + +r.price, 0);
      body.innerHTML = `<p class="tr-sub">Последние сделки всех игроков · оборот ${money(sum)}</p>${rows.length ? `<div class="tr-rows">${rows.map(r => `<div class="tr-row"><span class="tr-art sm">${artOf(r)}</span><b>${esc(r.name)}</b><span>${esc(r.seller_nick || '?')} → ${esc(r.buyer_nick || '?')}</span><span>${money(+r.price)}</span><small>${ago(r.sold_at)}</small></div>`).join('')}</div>` : '<div class="tr-empty"><b>Сделок ещё не было</b></div>'}`; }
    if (tab === 'chat') { const rows = (await T.chatLoad() || []).reverse(); if (T.tab !== tab || !body.isConnected) return;
      body.innerHTML = `<div class="tr-chat"><div class="tr-msgs">${rows.map(r => `<div class="tr-msg${r.uid === C.sess.uid ? ' me' : ''}"><b>${esc(r.nick || '?')}</b><span>${esc(r.text)}</span><small>${ago(r.created_at)}</small></div>`).join('') || '<p class="tr-sub">Тут пока тихо — напиши первым.</p>'}</div><form class="tr-send"><input class="tr-in" maxlength="200" placeholder="Сообщение всем игрокам…"><button class="tr-btn acc">${SG.ico('fwd', 16)}</button></form></div>`;
      const box = $('.tr-msgs', body); box.scrollTop = box.scrollHeight;
      $('.tr-send', body).onsubmit = async e => { e.preventDefault(); const i = $('input', e.target), v = i.value.trim(); if (!v) return; i.value = ''; try { await T.chatSend(v); T.render(); } catch (er) { UI.toast({ title: 'Чат', text: er.message, icon: SG.ico('info', 24) }); } };
      clearTimeout(T.chatT); T.chatT = setTimeout(() => { if (T.tab === 'chat' && body.isConnected && !document.activeElement.closest('.tr-send')) T.render(); }, 8000); }
  } catch (e) { if (body.isConnected) body.innerHTML = `<div class="tr-empty"><b>Не удалось загрузить</b><p>${esc(e.message)}</p><p class="tr-sub">Если таблиц нет — выполни docs/supabase-market.sql в Supabase.</p></div>`; }
};
const priceDialog = async (kind, x) => {
  const k = K[kind], it = k.it(x), base = k.price(x); let avg = null; try { avg = await T.avg(kind === 'pc' ? 'pc:' + pcRar(x) : x.id); } catch (e) {}
  const v = await UI.dialog({ title: 'Выставить на продажу', html: `<p><b>${esc(it.name)}</b></p><p>Цена в игре: ${money(base)}${avg ? ` · средняя у игроков: <b>${money(avg.avg)}</b> (${avg.n} сделок)` : ''}</p><p>Твоя цена (${WN[k.w]}):</p><input class="minput tr-price" type="number" min="1" value="${Math.round((avg ? avg.avg : base * 1.2))}"><p class="sub" style="margin-top:8px">Ты получишь цену минус ${FEE * 100}% комиссии.</p>`,
    buttons: [{ t: 'Выставить', v: 'ok', prim: 1 }, { t: 'Отмена', v: null }], mount: bg => { const i = $('.tr-price', bg); if (i) T._lastPrice = +i.value; setTimeout(() => { if (i) { i.focus(); i.select(); } }, 50); } });
  if (v !== 'ok') return; return T._lastPrice;
};
// UI.dialog закрывается раньше, чем мы прочитаем поле, — запоминаем значение при вводе
document.addEventListener('input', e => { if (e.target.classList && e.target.classList.contains('tr-price')) T._lastPrice = +e.target.value; });
function bind(node) {
  node.onclick = async e => { const b = e.target.closest('[data-tr]'); if (!b || b.disabled) return; const a = b.dataset.tr; SG.snd.play('tap');
    const run = async f => { if (T.busy) return; T.busy = true; b.disabled = true; try { await f(); } catch (er) { SG.snd.play('err'); UI.toast({ title: 'Площадка', text: er.message, icon: SG.ico('info', 24), color: '#c04040', ms: 5000 }); } T.busy = false; b.disabled = false; };
    if (a === 'login') { SG.setWorld && S().world !== 1 ? (SG.setWorld(1), setTimeout(() => UI.go('account'), 700)) : UI.go('account'); }
    if (a === 'tab') { T.tab = b.dataset.t; T.giftI = null; T.render(); }
    if (a === 'reload') T.render();
    if (a === 'sk') { T.sellK = b.dataset.k; T.render(); }
    if (a === 'gk') { T.giftK = b.dataset.k; T.giftI = null; T.render(); }
    if (a === 'gpick') { const i = +b.dataset.i; T.giftI = T.giftI === i ? null : i; T.render(); }
    if (a === 'buy') run(async () => { const row = T.list.find(r => r.id === +b.dataset.id); if (!row) return;
      if (!(await UI.confirm('Купить?', `${row.name} за ${money(+row.price)} (${WN[row.world]}) у игрока ${row.seller_nick || '?'}.`, 'Купить'))) return;
      await T.buy(row); SG.snd.play('buy'); SG.fx.confetti(innerWidth / 2, innerHeight / 3, ['#2aa84a', '#ffd24a', '#fff'], 90); UI.toast({ title: 'Куплено!', text: row.name + ' — уже на складе', icon: SG.ico('cart', 24), color: '#2aa84a' }); T.render(); });
    if (a === 'sellx') run(async () => { const x = T._sell[+b.dataset.i]; if (!x) return; T._lastPrice = 0; const p = await priceDialog(T.sellK, x); if (!p) return;
      await T.sell(T.sellK, x, p); SG.snd.play('coin'); UI.toast({ title: 'Лот выставлен', text: K[T.sellK].it(x).name + ' за ' + money(p), icon: SG.ico('tag', 24), color: '#2aa84a' }); T.render(); });
    if (a === 'cancel') run(async () => { const row = (T._mine || []).find(r => r.id === +b.dataset.id); if (row && await T.cancel(row)) UI.toast({ title: 'Лот снят', text: row.name + ' вернулся на склад', icon: SG.ico('inv', 24) }); T.render(); });
    if (a === 'gsend') run(async () => { const g = n => $(`[data-g=${n}]`, node).value.trim(), nick = g('nick'); if (!nick) throw new Error('Впиши ник друга');
      const x = T.giftI != null ? T._gift[T.giftI] : null, m = +g('money') || 0, what = (x ? K[T.giftK].it(x).name : '') + (m ? (x ? ' + ' : '') + money(m) : '');
      if (!(await UI.confirm('Подарить?', `${what} → ${nick}`, 'Подарить'))) return;
      await T.gift(nick, x ? T.giftK : null, x, m, g('note')); T.giftI = null; SG.snd.play('jack'); UI.toast({ title: 'Подарок отправлен', text: what + ' → ' + nick, icon: SG.ico('star', 24), color: '#d80073' }); T.render(); });
  };
}

/* ---------- точки входа во всех мирах ---------- */
UI.PAGES.trade = { title: () => 'площадка', body: () => '<div class="tr-host"></div>', mount: node => T.mountIn($('.tr-host', node) || node) };
const at = id => UI.TILES.findIndex(t => t.id === id);
UI.TILES.splice(at('worlds') >= 0 ? at('worlds') : 0, 0, { g: 'Прогресс', id: 'trade', sz: 'm', col: '#2aa84a', lab: 'Площадка', page: 'trade', f: () => `<div class="cen" style="flex-direction:column;gap:4px">${SG.ico('cart', 42)}<div class="tline">${C.sess ? 'Рынок игроков' : 'Войди, чтобы торговать'}</div></div>` });
const addPage = (Wui, navAttr) => { if (!Wui) return; Wui.PAGES.trade = { t: 'Площадка игроков', b: () => '<div class="tr-host"></div>', m: body => T.mountIn($('.tr-host', body)) }; };
addPage(SG.W2UI); addPage(SG.W3UI);
// кнопки в навигации миров 2 и 3 (добавляем после отрисовки)
const injectNav = () => {
  const n2 = $('.w2app .fl-nav'); if (n2 && !$('[data-p=trade]', n2)) { const g = $('.grow', n2); g.insertAdjacentHTML('beforebegin', `<button class="fl-ni" data-w2="nav" data-p="trade">${SG.ico('cart', 18)}<span>Площадка</span></button>`); }
  const n3 = $('.w3app .ax-nav'); if (n3 && !$('[data-p=trade]', n3)) { const s = $('[data-p=set]', n3); s.insertAdjacentHTML('beforebegin', `<button class="ax-tab" data-w3="nav" data-p="trade">${SG.ico('cart', 16)}<span>Площадка</span></button>`); }
  $$('.w2app .fl-ni').forEach(b => b.classList.toggle('on', SG.W2UI && b.dataset.p === SG.W2UI.page));
  $$('.w3app .ax-tab').forEach(b => b.classList.toggle('on', SG.W3UI && b.dataset.p === SG.W3UI.page));
};
['W2UI', 'W3UI'].forEach(k => { const W = SG[k]; if (!W) return; const r0 = W.render; W.render = () => { r0(); injectNav(); }; });

/* ---------- достижения ---------- */
const A = (id, n, d, g, m, x, test) => SG.ACH.push({ id, n, d, g, m, x, test });
A('tr1', 'Первая сделка', 'Купи что-нибудь у другого игрока', 'cart', 500, 100, s => (s.st.tradeBought || 0) >= 1);
A('tr2', 'Торговец', 'Продай 10 лотов на площадке', 'tag', 3000, 300, s => (s.st.tradeSold || 0) >= 10);
A('tr3', 'Магнат площадки', 'Заработай на площадке $1 000 000', 'crown', 20000, 800, s => (s.st.tradeEarned || 0) >= 1e6);
})(window.SG);
