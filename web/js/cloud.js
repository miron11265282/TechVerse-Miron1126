/* miron1126 TechVerse — аккаунт и облако: регистрация по почте, вход через Google, облачные сохранения
 * и таблица лидеров. Работает через REST API Firebase (Authentication + Realtime Database),
 * без сторонних библиотек. Настройки — js/cloud-config.js, инструкция — docs/CLOUD.md. */
'use strict';
(function (SG) {
const { $, $$, esc, money } = SG;
const UI = SG.ui, PAGES = UI.PAGES, TILES = UI.TILES, S = () => SG.S;
const CFG = () => SG.CLOUD_CONFIG || {};
const KEY = 'sysgen.cloud.v1';
const ERR = {
  EMAIL_EXISTS: 'Эта почта уже зарегистрирована — войди', EMAIL_NOT_FOUND: 'Аккаунт с такой почтой не найден', INVALID_PASSWORD: 'Неверный пароль',
  INVALID_LOGIN_CREDENTIALS: 'Неверная почта или пароль', USER_DISABLED: 'Аккаунт заблокирован', INVALID_EMAIL: 'Похоже, почта написана с ошибкой',
  WEAK_PASSWORD: 'Пароль слишком простой — минимум 6 символов', TOO_MANY_ATTEMPTS_TRY_LATER: 'Слишком много попыток, попробуй позже',
  TOKEN_EXPIRED: 'Сессия истекла — войди снова', INVALID_REFRESH_TOKEN: 'Сессия истекла — войди снова', OPERATION_NOT_ALLOWED: 'Этот способ входа не включён в Firebase',
  MISSING_PASSWORD: 'Введи пароль', 'Permission denied': 'Нет доступа к базе — проверь правила (docs/CLOUD.md)',
  // Supabase
  invalid_credentials: 'Неверная почта или пароль', 'Invalid login credentials': 'Неверная почта или пароль', user_already_exists: 'Эта почта уже зарегистрирована — войди', 'User already registered': 'Эта почта уже зарегистрирована — войди',
  email_not_confirmed: 'Почта не подтверждена — открой ссылку из письма и войди снова', 'Email not confirmed': 'Почта не подтверждена — открой ссылку из письма и войди снова',
  weak_password: 'Пароль слишком простой — минимум 6 символов', email_address_invalid: 'Похоже, почта написана с ошибкой', over_email_send_rate_limit: 'Слишком много писем — попробуй через час',
  over_request_rate_limit: 'Слишком много попыток, попробуй позже', refresh_token_not_found: 'Сессия истекла — войди снова', 'Invalid Refresh Token': 'Сессия истекла — войди снова',
  'row-level security': 'Нет доступа к базе — выполни SQL из docs/SUPABASE.md', PGRST205: 'Нет таблиц в базе — выполни SQL из docs/SUPABASE.md и docs/supabase-market.sql', PGRST202: 'Нет функций площадки — выполни docs/supabase-market.sql'
};
const human = m => { m = String(m || ''); const k = Object.keys(ERR).find(k => m.includes(k)); return k ? ERR[k] : m || 'Ошибка связи'; };

const C = SG.cloud = { sess: null, status: 'off', lastSync: 0, err: '' };
const SB = C.supabase = () => !!(CFG().supabaseUrl && CFG().supabaseKey);
C.configured = () => SB() || !!(CFG().apiKey && CFG().databaseURL);
C.provider = () => SB() ? 'Supabase' : 'Firebase';
C.user = () => C.sess;
const store = () => { try { if (C.sess) localStorage.setItem(KEY, JSON.stringify(C.sess)); else localStorage.removeItem(KEY); } catch (e) {} };
try { C.sess = JSON.parse(localStorage.getItem(KEY)); } catch (e) { C.sess = null; }

async function api(path, body, host = 'https://identitytoolkit.googleapis.com/v1/') {
  const r = await fetch(host + path + '?key=' + encodeURIComponent(CFG().apiKey), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(human(j.error && j.error.message)); return j;
}
const setSess = (j, extra = {}) => {
  C.sess = Object.assign({}, C.sess || {}, { uid: j.localId || j.user_id, email: j.email || (C.sess && C.sess.email) || '', name: j.displayName || (C.sess && C.sess.name) || '', idt: j.idToken || j.id_token, rt: j.refreshToken || j.refresh_token, exp: Date.now() + (parseInt(j.expiresIn || j.expires_in) || 3600) * 1000 - 60000 }, extra);
  store(); SG.emit('cloud');
};
/* ---------- Supabase (Auth + PostgREST) ---------- */
const sbUrl = p => CFG().supabaseUrl.replace(/\/$/, '') + p;
async function sb(p, { method = 'GET', body, auth = false, prefer } = {}) {
  const h = { apikey: CFG().supabaseKey, Authorization: 'Bearer ' + (auth ? await token() : CFG().supabaseKey) };
  if (body !== undefined) h['Content-Type'] = 'application/json'; if (prefer) h.Prefer = prefer;
  const r = await fetch(sbUrl(p), { method, headers: h, body: body !== undefined ? JSON.stringify(body) : undefined, keepalive: method === 'POST' && JSON.stringify(body || '').length < 60000 });
  const tx = await r.text(); let j = null; try { j = tx ? JSON.parse(tx) : null; } catch (e) {}
  if (!r.ok) throw new Error(human((j && (j.error_code || (j.code === 'PGRST205' || j.code === 'PGRST202') && j.code || j.msg || j.message || j.error_description || j.error)) || ('HTTP ' + r.status)));
  return j;
}
C.sb = (p, o) => sb(p, o);
const sbSess = (j, extra = {}) => { const u = j.user || {};
  C.sess = Object.assign({}, C.sess || {}, { uid: u.id || (C.sess && C.sess.uid), email: u.email || (C.sess && C.sess.email) || '', name: (u.user_metadata && (u.user_metadata.nick || u.user_metadata.full_name || u.user_metadata.name)) || (C.sess && C.sess.name) || '',
    verified: !!(u.email_confirmed_at || u.confirmed_at) || !!(C.sess && C.sess.verified), idt: j.access_token, rt: j.refresh_token, exp: Date.now() + (parseInt(j.expires_in) || 3600) * 1000 - 60000 }, extra);
  store(); SG.emit('cloud'); };
async function token() {
  if (!C.sess) throw new Error('Не выполнен вход');
  if (SB()) { if (Date.now() < C.sess.exp && C.sess.idt) return C.sess.idt;
    try { const j = await sb('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: C.sess.rt } }); sbSess(j); return C.sess.idt; }
    catch (e) { if (/истекла/.test(e.message)) C.logout(true); throw e; } }
  if (Date.now() < C.sess.exp && C.sess.idt) return C.sess.idt;
  const r = await fetch('https://securetoken.googleapis.com/v1/token?key=' + encodeURIComponent(CFG().apiKey), { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(C.sess.rt) });
  const j = await r.json().catch(() => ({})); if (!r.ok) { const m = human(j.error && j.error.message); if (/истекла/.test(m)) C.logout(true); throw new Error(m); }
  setSess(j); return C.sess.idt;
}
const sbTable = { saves: 'uid', leaders: 'uid', pair: 'code' };
const db = async (path, method = 'GET', body, auth = true) => {
  if (SB()) { const [tp, qs] = path.split('?'), [t, id] = tp.split('/'), key = sbTable[t]; if (!key) throw new Error('Неизвестная таблица ' + t);
    if (!id) { const by = ((qs || '').match(/orderBy="(\w+)"/) || [])[1] || 'earned', n = +((qs || '').match(/limitToLast=(\d+)/) || [])[1] || 50;
      const rows = await sb(`/rest/v1/tv_${t}?select=*&order=${by}.desc&limit=${n}`, { auth }); const o = {}; (rows || []).forEach(r => o[r[key]] = r); return o; }
    const f = `${key}=eq.${encodeURIComponent(id)}`;
    if (method === 'GET') { const rows = await sb(`/rest/v1/tv_${t}?${f}&select=*`, { auth }); return rows && rows[0] || null; }
    if (method === 'DELETE') { await sb(`/rest/v1/tv_${t}?${f}`, { method: 'DELETE', auth }); return null; }
    await sb(`/rest/v1/tv_${t}?on_conflict=${key}`, { method: 'POST', auth, prefer: 'resolution=merge-duplicates,return=minimal', body: Object.assign({ [key]: id }, body) }); return null; }
  let url = CFG().databaseURL.replace(/\/$/, '') + '/' + path + '.json';
  if (auth) url += (url.includes('?') ? '&' : '?') + 'auth=' + encodeURIComponent(await token());
  const r = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined, keepalive: method === 'PUT' && JSON.stringify(body || '').length < 60000 });
  const j = await r.json().catch(() => null); if (!r.ok) throw new Error(human(j && j.error)); return j;
};
C.db = db;

/* ---------- вход ---------- */
C.register = async (email, pass, nick) => {
  if (SB()) { const j = await sb('/auth/v1/signup', { method: 'POST', body: { email, password: pass, data: { nick } } });
    if (!j.access_token) throw Object.assign(new Error('Аккаунт создан! Открой письмо на ' + email + ', нажми ссылку подтверждения и потом войди.'), { info: true });
    sbSess(j, { provider: 'password', name: nick || '' }); await C.afterLogin(true); return C.sess; }
  const j = await api('accounts:signUp', { email, password: pass, returnSecureToken: true }); setSess(j, { provider: 'password' });
  if (nick) { try { await api('accounts:update', { idToken: j.idToken, displayName: nick, returnSecureToken: false }); C.sess.name = nick; store(); } catch (e) {} }
  try { await api('accounts:sendOobCode', { requestType: 'VERIFY_EMAIL', idToken: j.idToken }); } catch (e) {}
  await C.afterLogin(true); return C.sess;
};
C.login = async (email, pass) => { if (SB()) { const j = await sb('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password: pass } }); sbSess(j, { provider: 'password' }); await C.afterLogin(); return C.sess; } const j = await api('accounts:signInWithPassword', { email, password: pass, returnSecureToken: true }); setSess(j, { provider: 'password' }); await C.afterLogin(); return C.sess; };
C.reset = email => SB() ? sb('/auth/v1/recover', { method: 'POST', body: { email } }) : api('accounts:sendOobCode', { requestType: 'PASSWORD_RESET', email });
C.verify = async () => SB() ? sb('/auth/v1/resend', { method: 'POST', body: { type: 'signup', email: C.sess.email } }) : api('accounts:sendOobCode', { requestType: 'VERIFY_EMAIL', idToken: await token() });
C.lookup = async () => { if (SB()) { const u = await sb('/auth/v1/user', { auth: true }); C.sess.verified = !!(u.email_confirmed_at || u.confirmed_at); C.sess.email = u.email || C.sess.email; C.sess.uid = u.id || C.sess.uid; store(); return u; } const j = await api('accounts:lookup', { idToken: await token() }); const u = j.users && j.users[0]; if (u) { C.sess.verified = !!u.emailVerified; C.sess.email = u.email || C.sess.email; store(); } return u; };
C.google = async idToken => {
  if (SB()) { const j = await sb('/auth/v1/token?grant_type=id_token', { method: 'POST', body: { provider: 'google', id_token: idToken } }); sbSess(j, { provider: 'google', verified: true }); await C.afterLogin(); return C.sess; }
  const j = await api('accounts:signInWithIdp', { postBody: 'id_token=' + encodeURIComponent(idToken) + '&providerId=google.com', requestUri: location.origin.startsWith('http') ? location.origin : 'http://localhost', returnSecureToken: true, returnIdpCredential: true });
  setSess(j, { provider: 'google', verified: true, name: j.displayName || j.fullName || '' }); await C.afterLogin(); return C.sess;
};
C.fromRefresh = async rt => { C.sess = { rt, exp: 0 }; await token(); try { await C.lookup(); } catch (e) {} C.sess.provider = C.sess.provider || 'google'; store(); await C.afterLogin(); };
C.logout = (silent) => { C.sess = null; C.status = 'off'; store(); SG.emit('cloud'); if (!silent) UI.toast({ title: 'Ты вышел из аккаунта', text: 'Прогресс остаётся на этом устройстве', icon: SG.ico('user', 24) }); };
C.deleteCloud = async () => { await db('saves/' + C.sess.uid, 'DELETE'); try { await db('leaders/' + C.sess.uid, 'DELETE'); } catch (e) {} };

/* ---------- сохранения ---------- */
const summary = s => ({ lvl: s.lvl, money: Math.round(s.money), col: Object.keys(s.seen || {}).length, reb: s.reb || 0, nick: s.nick });
C.upload = async () => {
  if (!C.sess || !C.configured()) return; C.status = 'sync'; SG.emit('cloud-st');
  try {
    SG.saveNow(); const s = S(), data = JSON.stringify(s);
    await db('saves/' + C.sess.uid, 'PUT', { data, ts: s.ts || Date.now(), ver: SG.VERSION, sum: summary(s) });
    await db('leaders/' + C.sess.uid, 'PUT', { nick: String(s.nick).slice(0, 16), lvl: s.lvl, earned: Math.round(s.st.earned), col: Object.keys(s.seen).length, reb: s.reb || 0, hard: s.diff === 'hard' ? 1 : 0, t: Date.now() });
    C.lastSync = Date.now(); C.status = 'ok'; C.err = ''; s.cloudT = C.lastSync;
  } catch (e) { C.status = 'err'; C.err = e.message; }
  SG.emit('cloud-st');
};
C.download = async () => { const j = await db('saves/' + C.sess.uid); return j && j.data ? j : null; };
C.applyCloud = async j => { const o = JSON.parse(j.data); o.ts = Date.now(); localStorage.setItem('sysgen.save.v2', JSON.stringify(o)); if (window.sgSave) { try { await window.sgSave(JSON.stringify(o)); } catch (e) {} } SG.saveNow = () => {}; location.reload(); };
C.afterLogin = async (fresh) => {
  UI.toast({ title: 'Вход выполнен', text: C.sess.email || C.sess.name || 'Аккаунт', icon: SG.ico('user', 24) });
  let cl = null; try { cl = await C.download(); } catch (e) { C.status = 'err'; C.err = e.message; SG.emit('cloud-st'); return; }
  const s = S();
  if (!cl) { await C.upload(); return; }
  const cs = cl.sum || {}, same = cl.ts && s.ts && Math.abs(cl.ts - s.ts) < 2000;
  if (same) { C.status = 'ok'; C.lastSync = Date.now(); SG.emit('cloud-st'); return; }
  const fresh0 = s.st.opened < 3 && s.lvl <= 2;
  const v = fresh0 ? 'cloud' : await UI.dialog({ title: 'Какой прогресс оставить?', html: `<div class="cl-cmp"><div><b>В облаке</b><span>${esc(cs.nick || '')}</span><span>ур. ${cs.lvl || '?'} · ${money(cs.money || 0)} · ${cs.col || 0} систем</span><small>${cl.ts ? new Date(cl.ts).toLocaleString('ru-RU') : ''}</small></div><div><b>На этом устройстве</b><span>${esc(s.nick)}</span><span>ур. ${s.lvl} · ${money(s.money)} · ${SG.uniq()} систем</span><small>${s.ts ? new Date(s.ts).toLocaleString('ru-RU') : ''}</small></div></div>`,
    buttons: [{ t: 'Загрузить из облака', v: 'cloud', prim: 1 }, { t: 'Оставить этот', v: 'local' }], cancelable: false });
  if (v === 'cloud') { UI.toast({ title: 'Загружаю прогресс…', icon: SG.ico('download', 24) }); await C.applyCloud(cl); }
  else await C.upload();
};

/* ---------- автосинхронизация ---------- */
let dirty = false, lastUp = 0;
SG.on('money', () => dirty = true); SG.on('inv', () => dirty = true); SG.on('xp', () => dirty = true);
setInterval(() => { if (C.sess && C.configured() && dirty && Date.now() - lastUp > 60000 && !document.hidden) { dirty = false; lastUp = Date.now(); C.upload(); } }, 15000);
document.addEventListener('visibilitychange', () => { if (document.hidden && C.sess && C.configured() && dirty) { dirty = false; lastUp = Date.now(); C.upload(); } });
setTimeout(() => { if (C.sess && C.configured()) { C.status = 'sync'; token().then(() => { C.status = 'ok'; SG.emit('cloud-st'); }).catch(e => { C.status = 'err'; C.err = e.message; SG.emit('cloud-st'); }); } }, 3000);

/* ---------- Google ---------- */
const loadGIS = () => new Promise((res, rej) => { if (window.google && google.accounts) return res(); const sc = document.createElement('script'); sc.src = 'https://accounts.google.com/gsi/client'; sc.onload = res; sc.onerror = () => rej(new Error('Не удалось загрузить вход Google')); document.head.appendChild(sc); });
C.googleHere = () => /^https:/.test(location.protocol) && !!CFG().googleClientId && SG.PLATFORM === 'web';
C.googleFlow = async () => {
  if (C.googleHere()) {
    await loadGIS();
    return new Promise(res => {
      const bg = UI.el(`<div class="dlg-bg"><div class="dlg"><div class="dlg-in"><h2>Вход через Google</h2><p>Выбери аккаунт Google:</p><div class="gis"></div><div class="btns"><button class="mbtn">Отмена</button></div></div></div></div>`);
      document.body.appendChild(bg); const close = v => { bg.remove(); res(v); }; $('.mbtn', bg).onclick = () => close(false);
      google.accounts.id.initialize({ client_id: CFG().googleClientId, callback: async r => { close(true); try { await C.google(r.credential); } catch (e) { UI.dialog({ title: 'Не получилось', text: e.message }); } } });
      google.accounts.id.renderButton($('.gis', bg), { theme: 'filled_blue', size: 'large', text: 'signin_with', locale: 'ru' });
    });
  }
  if (!CFG().loginPage) { UI.dialog({ title: 'Вход через Google', text: 'В этой версии вход через Google работает через страницу входа в браузере, но её адрес не указан (loginPage в js/cloud-config.js). Пока можно войти по почте.' }); return; }
  // EXE и APK: вход в обычном браузере, игра получает сессию по одноразовому коду
  const A = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', code = [...crypto.getRandomValues(new Uint8Array(12))].map(b => A[b % A.length]).join('');
  const url = CFG().loginPage + (CFG().loginPage.includes('?') ? '&' : '?') + 'pair=' + code;
  SG.openURL(url);
  let stop = false; const t0 = Date.now();
  const dlg = UI.dialog({ title: 'Заверши вход в браузере', html: `<p>Открылась страница входа. Войди там через Google — игра подхватит аккаунт сама.</p><p class="sub">Код: <b class="mono">${code.slice(0, 4)}-${code.slice(4, 8)}-${code.slice(8)}</b> · если браузер не открылся: <a class="acc" href="${esc(url)}" target="_blank" rel="noopener">открыть вручную</a></p><div class="ld-ring" style="margin:10px auto"></div>`, buttons: [{ t: 'Отмена', v: null }] });
  dlg.then(() => stop = true);
  while (!stop && Date.now() - t0 < 5 * 60000) {
    await SG.sleep(2500); if (stop) break;
    try { const j = await db('pair/' + code, 'GET', null, false); if (j && j.rt) { stop = true; const bg = $('.dlg-bg'); if (bg) bg.remove(); await C.fromRefresh(j.rt); try { await db('pair/' + code, 'DELETE'); } catch (e) {} return; } } catch (e) {}
  }
};

/* ---------- страницы ---------- */
const field = (n, t, ph, v = '') => `<label class="cl-f"><span>${n}</span><input class="minput" type="${t}" data-f="${n}" placeholder="${ph}" value="${esc(v)}" autocomplete="${t === 'password' ? 'current-password' : 'email'}"></label>`;
const gBtn = () => `<button class="mbtn gbtn" data-act="google"><svg viewBox="0 0 48 48" width="20" height="20"><path fill="#4285F4" d="M45 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h11.8c-.5 2.7-2.1 5-4.4 6.6v5.5h7.1C42.6 36.7 45 31.1 45 24.5z"/><path fill="#34A853" d="M24 46c5.9 0 10.9-2 14.5-5.4l-7.1-5.5c-2 1.3-4.5 2.1-7.4 2.1-5.7 0-10.5-3.8-12.2-9H4.5v5.7C8.1 41 15.5 46 24 46z"/><path fill="#FBBC05" d="M11.8 28.2c-.4-1.3-.7-2.7-.7-4.2s.3-2.9.7-4.2v-5.7H4.5C3 17.1 2 20.4 2 24s1 6.9 2.5 9.9l7.3-5.7z"/><path fill="#EA4335" d="M24 10.8c3.2 0 6.1 1.1 8.4 3.3l6.3-6.3C34.9 4.2 29.9 2 24 2 15.5 2 8.1 7 4.5 14.1l7.3 5.7c1.7-5.2 6.5-9 12.2-9z"/></svg> Войти через Google</button>`;
UI.acc = { mode: 'login' };
PAGES.account = {
  title: () => 'аккаунт',
  pivots: () => C.sess ? [['me', 'профиль'], ['top', 'лидеры']] : null,
  body: p => {
    if (!C.configured()) return `<div class="sect ts"><h2>Облако пока не подключено</h2><p>Чтобы вход по почте заработал, нужен свой бесплатный проект Supabase (рекомендуется, инструкция <b>docs/SUPABASE.md</b>) или Firebase (<b>docs/CLOUD.md</b>) — это 10 минут. Пошаговая инструкция лежит в папке игры: создать проект, включить вход по почте и Google, создать базу и вписать ключи в <b>web/js/cloud-config.js</b>, затем пересобрать игру.</p>
      <p class="sub" style="margin-top:10px">Без облака прогресс всё равно сохраняется на устройстве, а перенести его можно кодом сохранения в «Настройках».</p></div>`;
    if (!C.sess) {
      const reg = UI.acc.mode === 'reg';
      return `<div class="cl-box ts"><div class="seg" style="margin-bottom:14px"><button data-act="mode" data-v="login" class="${reg ? '' : 'on'}">вход</button><button data-act="mode" data-v="reg" class="${reg ? 'on' : ''}">регистрация</button></div>
        ${field('Почта', 'email', 'name@mail.ru', UI.acc.email || '')}${field('Пароль', 'password', reg ? 'не меньше 6 символов' : '')}${reg ? field('Пароль ещё раз', 'password', '') : ''}
        <div class="cl-err"></div><div class="row" style="gap:8px;flex-wrap:wrap"><button class="mbtn acc" data-act="${reg ? 'reg' : 'login'}">${reg ? 'Создать аккаунт' : 'Войти'}</button>${reg ? '' : '<button class="mbtn" data-act="forgot">Забыл пароль</button>'}</div>
        
        <p class="sub" style="margin-top:14px">Аккаунт хранит прогресс в облаке: можно играть на ПК, телефоне и в браузере с одним сохранением. Ник в таблице лидеров — «${esc(S().nick)}».</p></div>`;
    }
    if ((p.pv || 'me') === 'top') return `<div class="cl-top ts"><div class="seg" style="margin-bottom:12px">${[['earned', 'заработано'], ['lvl', 'уровень'], ['col', 'коллекция']].map(o => `<button data-act="topby" data-v="${o[0]}" class="${(UI.acc.by || 'earned') === o[0] ? 'on' : ''}">${o[1]}</button>`).join('')}</div><div class="cl-list">Загрузка…</div></div>`;
    const u = C.sess, st = C.status;
    return `<div class="cl-me ts"><div class="row" style="gap:16px">${SG.avatar(S().nick, 72)}<div><div style="font-size:26px;font-weight:300">${esc(S().nick)}</div><div class="sub">${esc(u.email || '')} · ${u.provider === 'google' ? 'Google' : 'почта'}${u.provider === 'password' ? (u.verified ? ' · подтверждена' : ' · <b style="color:#f2b23a">не подтверждена</b>') : ''}</div>
      <div class="sub">Облако: ${st === 'ok' ? `<b class="acc">синхронизировано</b>${C.lastSync ? ' в ' + SG.time(new Date(C.lastSync)) : ''}` : st === 'sync' ? 'синхронизация…' : st === 'err' ? `<b style="color:#ff6b5a">ошибка</b> — ${esc(C.err)}` : 'ожидание'}</div></div></div>
      <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:16px"><button class="mbtn acc" data-act="sync">${SG.ico('upload', 18)} Сохранить в облако</button><button class="mbtn" data-act="pull">${SG.ico('download', 18)} Загрузить из облака</button>
      ${u.provider === 'password' && !u.verified ? '<button class="mbtn" data-act="verify">Письмо для подтверждения</button>' : ''}<button class="mbtn" data-act="logout">${SG.ico('power', 18)} Выйти</button><button class="mbtn red" data-act="wipe">${SG.ico('trash', 18)} Удалить облачное сохранение</button></div>
      <p class="sub" style="margin-top:14px">Прогресс отправляется в облако автоматически раз в минуту, пока ты играешь, и при сворачивании игры.</p></div>`;
  },
  mount: (node, p) => {
    if (C.sess && (p.pv || 'me') === 'top') loadTop(node);
    if (C.sess && C.sess.provider === 'password' && !C.sess.verified) C.lookup().then(u => { if (u && u.emailVerified && node.isConnected) UI.refresh(); }).catch(() => {});
    const off = SG.on('cloud-st', () => { if (node.isConnected && UI.cur.name === 'account' && (UI.cur.params.pv || 'me') === 'me') UI.refresh(); else if (!node.isConnected) off(); });
  },
  act: async (a, el) => {
    const v = n => { const e = $(`[data-f="${n}"]`); return e ? e.value.trim() : ''; }, err = m => { const e = $('.cl-err'); if (e) e.textContent = m; SG.snd.play('err'); };
    const busy = async f => { el.disabled = true; try { await f(); } catch (e) { if (e.info) UI.toast({ title: 'Почти готово', text: e.message, icon: SG.ico('mail', 24), ms: 9000 }); err(e.message); } el.disabled = false; };
    if (a === 'mode') { UI.acc.mode = el.dataset.v; UI.acc.email = v('Почта'); UI.refresh(); }
    if (a === 'login') busy(async () => { if (!/^\S+@\S+\.\S+$/.test(v('Почта'))) return err('Введи почту'); await C.login(v('Почта'), v('Пароль')); UI.refresh(); });
    if (a === 'reg') busy(async () => { const e = v('Почта'), p = v('Пароль'); if (!/^\S+@\S+\.\S+$/.test(e)) return err('Введи почту'); if (p.length < 6) return err('Пароль — минимум 6 символов'); if (p !== v('Пароль ещё раз')) return err('Пароли не совпадают');
      await C.register(e, p, S().nick); UI.toast({ title: 'Аккаунт создан', text: 'Мы отправили письмо для подтверждения почты', icon: SG.ico('mail', 24) }); UI.refresh(); });
    if (a === 'forgot') busy(async () => { const e = v('Почта'); if (!e) return err('Сначала введи почту'); await C.reset(e); UI.toast({ title: 'Письмо отправлено', text: 'Ссылка для смены пароля — на ' + e, icon: SG.ico('mail', 24) }); });
    if (a === 'google') busy(async () => { await C.googleFlow(); UI.refresh(); });
    if (a === 'sync') busy(async () => { await C.upload(); if (C.status === 'ok') UI.toast({ title: 'Сохранено в облако', icon: SG.ico('upload', 24) }); UI.refresh(); });
    if (a === 'pull') busy(async () => { const j = await C.download(); if (!j) return UI.toast({ title: 'В облаке пусто', icon: SG.ico('info', 24) }); if (await UI.confirm('Загрузить из облака?', 'Прогресс на этом устройстве заменится облачным.', 'Загрузить')) await C.applyCloud(j); });
    if (a === 'verify') busy(async () => { await C.verify(); UI.toast({ title: 'Письмо отправлено', text: C.sess.email, icon: SG.ico('mail', 24) }); });
    if (a === 'logout') { if (await UI.confirm('Выйти из аккаунта?', 'Прогресс останется на этом устройстве. Перед выходом он будет сохранён в облако.', 'Выйти')) { await C.upload(); C.logout(); UI.refresh(); } }
    if (a === 'wipe') { if (await UI.confirm('Удалить облачное сохранение?', 'Прогресс на этом устройстве останется, а из облака и таблицы лидеров всё удалится.', 'Удалить')) busy(async () => { await C.deleteCloud(); UI.toast({ title: 'Облачное сохранение удалено', icon: SG.ico('trash', 24) }); }); }
    if (a === 'topby') { UI.acc.by = el.dataset.v; UI.refresh(); }
  }
};
async function loadTop(node) {
  const by = UI.acc.by || 'earned', box = $('.cl-list', node);
  try {
    const j = await db(`leaders?orderBy="${by}"&limitToLast=50`) || {};
    const rows = Object.keys(j).map(k => Object.assign({ uid: k }, j[k])).sort((a, b) => (b[by] || 0) - (a[by] || 0));
    if (!box.isConnected) return;
    box.innerHTML = rows.length ? rows.map((r, i) => `<div class="cl-row${r.uid === C.sess.uid ? ' me' : ''}"><span class="cl-n">${i + 1}</span>${SG.avatar(r.nick || '?', 32)}<b>${esc(r.nick || '?')}${r.hard ? ' ☠' : ''}${r.reb ? ' ★' + r.reb : ''}</b><span class="sub">ур. ${r.lvl || 1}</span><span class="cl-v">${by === 'earned' ? money(r.earned || 0) : by === 'lvl' ? 'ур. ' + (r.lvl || 1) : (r.col || 0) + ' сист.'}</span></div>`).join('') : '<p class="sub">Пока никого — будь первым!</p>';
  } catch (e) { if (box.isConnected) box.innerHTML = `<p class="sub">Не удалось загрузить: ${esc(e.message)}</p>`; }
}

/* ---------- плитка и значок у «Пуска» ---------- */
UI.startExtra = UI.startExtra || []; UI.sxAct = UI.sxAct || {};
UI.startExtra.unshift(() => !C.configured() ? '' : C.sess ? `<button class="sxb cloud ${C.status === 'ok' ? 'on' : C.status === 'err' ? 'err' : ''}" data-sx="acc" title="Облако: ${C.status}">${SG.ico(C.status === 'err' ? 'info' : 'upload', 16)}<span>${C.status === 'sync' ? 'Синхронизация…' : 'Облако'}</span></button>` : `<button class="sxb" data-sx="acc">${SG.ico('user', 16)}<span>Войти</span></button>`);
UI.sxAct.acc = () => UI.go('account');
const at = id => TILES.findIndex(t => t.id === id);
TILES.splice(at('set'), 0, { g: 'Система', id: 'account', sz: 'w', col: '#1e6fd9', lab: 'Аккаунт', page: 'account',
  f: () => `<div class="row" style="height:100%;gap:14px">${C.sess ? SG.avatar(S().nick, 64) : SG.ico('user', 56)}<div><div class="bigline">${C.sess ? esc(S().nick) : 'Войти'}</div><div class="tline">${!C.configured() ? 'облако не подключено' : C.sess ? (C.status === 'ok' ? 'облако синхронизировано' : C.status === 'err' ? 'ошибка облака' : 'облако') : 'почта или Google · облачные сохранения'}</div></div></div>` });
const refreshSx = () => { UI.refreshTile && UI.refreshTile('account'); if (UI.cur && UI.cur.name === 'start') { const h = $('.start-head .sx'); if (h) h.innerHTML = UI.startExtra.map(f => f()).join(''); } };
SG.on('cloud', refreshSx); SG.on('cloud-st', refreshSx);
})(window.SG);
