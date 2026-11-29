/* miron1126 TechVerse — первый запуск: выбор ника, аватара и сложности (и вход в аккаунт, если облако настроено). */
'use strict';
(function (SG) {
const { $, $$, esc } = SG;
const UI = SG.ui, S = () => SG.S;

// аватар: игрок может выбрать один из вариантов узора
const ava0 = SG.avatar;
SG.avatar = (nick, size) => ava0(S() && nick === S().nick && S().avaSeed ? nick + '#' + S().avaSeed : nick, size);
SG.NICK_RE = /^[A-Za-zА-Яа-яЁё0-9_.\- ]{3,16}$/;
SG.nickCheck = v => { v = String(v || '').trim(); if (v.length < 3) return 'Минимум 3 символа'; if (v.length > 16) return 'Максимум 16 символов'; if (!SG.NICK_RE.test(v)) return 'Только буквы, цифры, пробел и _ . -'; if (/admin|модер|support/i.test(v)) return 'Такой ник занят системой'; return ''; };
const SUG_A = ['Кибер', 'Ретро', 'Нео', 'Бит', 'Пиксель', 'Ядро', 'Turbo', 'Shell', 'Root', 'Боот', 'Квант', 'Флоппи'];
const SUG_B = ['Хакер', 'Админ', 'Кодер', 'Гик', 'Мастер', 'Сборщик', 'Дефраг', 'Юзер', 'Wolf', 'Fox', 'Byte', 'Core'];
const suggest = () => SG.pick(SUG_A) + SG.pick(SUG_B) + SG.randi(1, 999);

// сложность
SG.HARD = { norm: { n: 'Обычная', d: 'Сбалансированная экономика. Пособие при банкротстве доступно.' }, hard: { n: 'Хардкор', d: 'Кейсы на 20% дороже, без пособия, зато опыта на 30% больше и значок ☠ в профиле.' } };
SG.isHard = () => S() && S().diff === 'hard';
const xp0 = SG.addXP; SG.addXP = n => xp0(n && SG.isHard() ? Math.round(n * 1.3) : n);
if (SG.bank) { const h0 = SG.bank.helpReady; SG.bank.helpReady = () => !SG.isHard() && h0(); }

let open = false;
SG.onboard = (force) => new Promise(done => {
  const s = S(); if (open || (s.nickOk && !force)) return done(false); open = true;
  let step = 0, nick = s.nickOk ? s.nick : '', seed = s.avaSeed || '', diff = s.diff || 'norm';
  const ov = UI.el(`<div class="onb"><div class="onb-card"><div class="onb-logo">${SG.appLogo(64)}</div><div class="onb-body"></div><div class="onb-dots">${'<i></i>'.repeat(3)}</div></div></div>`);
  document.body.appendChild(ov); const body = $('.onb-body', ov);
  const unback = SG.pushBack(() => true);
  const firstRun = !s.nickOk;
  const finish = () => {
    // 5.3: прогресс привязан к нику. Новый ник на устройстве, где уже играли, — новый игрок с нуля (или его сохранённый профиль).
    if (firstRun && SG.profiles) { const want = nick.trim().toLowerCase(), owner = String(s.nick || '').toLowerCase(), prof = SG.profiles.all()[want];
      if (want !== owner && (SG.profiles.hasProg(s) || prof)) { if (SG.profiles.hasProg(s)) SG.profiles.put(s);
        if (prof) { SG.profiles.load(want); return; }
        const f = SG.freshState(); Object.assign(f, { nick, avaSeed: seed, diff, nickOk: 1, created: Date.now(), lastVer: SG.VERSION }); try { localStorage.removeItem('sysgen.cloud.v1'); } catch (e) {} SG.replaceSave(JSON.stringify(f)); return; } }
 s.nick = nick; s.avaSeed = seed; s.diff = diff; s.nickOk = 1; s.created = s.created || Date.now(); SG.save(); unback(); ov.classList.add('out'); setTimeout(() => ov.remove(), 300); open = false; UI.refresh(); SG.emit('nick'); done(true); };
  const dots = () => $$('.onb-dots i', ov).forEach((d, i) => d.classList.toggle('on', i === step));
  const render = () => {
    dots();
    if (step === 0) {
      body.innerHTML = `<h1>Добро пожаловать в miron1126 TechVerse</h1><p class="sub">Как тебя называть? Ник видно в профиле, в системах (экран входа, терминал) и в таблице лидеров.</p>
        <input class="minput onb-in" maxlength="16" placeholder="Например, ${esc(suggest())}" value="${esc(nick)}" autocomplete="off" spellcheck="false"><div class="onb-err"></div>
        <div class="onb-sug">${[0, 1, 2, 3].map(() => { const v = suggest(); return `<button data-s="${esc(v)}">${esc(v)}</button>`; }).join('')}<button data-re title="Другие варианты">${SG.ico('rotate', 16)}</button></div>
        <div class="onb-btns"><button class="mbtn prim" data-next>Дальше</button></div>`;
      const inp = $('.onb-in', body), err = $('.onb-err', body);
      const go = () => { const e = SG.nickCheck(inp.value); if (e) { err.textContent = e; inp.classList.add('bad'); SG.snd.play('err'); return; } nick = inp.value.trim(); step = 1; SG.snd.play('nav'); render(); };
      inp.oninput = () => { err.textContent = ''; inp.classList.remove('bad'); };
      inp.onkeydown = e => { if (e.key === 'Enter') go(); };
      $$('[data-s]', body).forEach(b => b.onclick = () => { inp.value = b.dataset.s; inp.focus(); });
      $('[data-re]', body).onclick = () => { nick = inp.value; render(); };
      $('[data-next]', body).onclick = go; setTimeout(() => inp.focus(), 80);
    } else if (step === 1) {
      const opts = ['', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11'];
      body.innerHTML = `<h1>${esc(nick)}, выбери аватар</h1><p class="sub">Узор и цвета генерируются из ника. Можно сменить позже в профиле.</p>
        <div class="onb-ava">${opts.map(o => `<button class="${o === seed ? 'on' : ''}" data-a="${o}">${ava0(o ? nick + '#' + o : nick, 64)}</button>`).join('')}</div>
        <div class="onb-btns"><button class="mbtn" data-back>Назад</button><button class="mbtn prim" data-next>Дальше</button></div>`;
      $$('[data-a]', body).forEach(b => b.onclick = () => { seed = b.dataset.a; $$('[data-a]', body).forEach(x => x.classList.toggle('on', x === b)); SG.snd.play('tap'); });
      $('[data-back]', body).onclick = () => { step = 0; render(); }; $('[data-next]', body).onclick = () => { step = 2; SG.snd.play('nav'); render(); };
    } else {
      body.innerHTML = `<h1>Сложность</h1><p class="sub">Можно выбрать один раз — потом сменить нельзя, только начав заново.</p>
        <div class="onb-diff">${Object.keys(SG.HARD).map(k => `<button class="${k === diff ? 'on' : ''}" data-d="${k}"><b>${k === 'hard' ? '☠ ' : ''}${SG.HARD[k].n}</b><span>${SG.HARD[k].d}</span></button>`).join('')}</div>
        ${s.nickOk ? '' : ''}<div class="onb-btns"><button class="mbtn" data-back>Назад</button><button class="mbtn prim" data-next>Начать игру</button></div>`;
      $$('[data-d]', body).forEach(b => b.onclick = () => { diff = b.dataset.d; $$('[data-d]', body).forEach(x => x.classList.toggle('on', x === b)); SG.snd.play('tap'); });
      if (s.nickOk && s.diff) { $$('[data-d]', body).forEach(b => { b.disabled = b.dataset.d !== s.diff; }); }
      $('[data-back]', body).onclick = () => { step = 1; render(); }; $('[data-next]', body).onclick = () => { SG.snd.play('level'); finish(); };
    }
  };
  render();
});
// обучение — только после выбора ника
const tut0 = UI.tutorial; UI.tutorial = () => { if (S() && S().nickOk) tut0(); };
// старые сохранения: ник уже был — показываем выбор один раз; новые игроки — обязательно
setTimeout(() => { if (!S().nickOk) SG.onboard().then(() => UI.tutorial()); }, 1250);

/* ---------- игроки на одном устройстве (профили) ---------- */
const PK = 'sysgen.profiles.v1', CK = 'sysgen.cloud.v1';
const P = SG.profiles = {
  all() { try { return JSON.parse(localStorage.getItem(PK)) || {}; } catch (e) { return {}; } },
  hasProg: s => !!(s && (s.st && s.st.opened > 0 || s.lvl > 1 || (s.inv || []).length || (s.w2 && s.w2.on))),
  put(s) { SG.saveNow && SG.saveNow(); const a = P.all(), k = String(s.nick || 'Игрок').toLowerCase(); let cloud = null; try { cloud = localStorage.getItem(CK); } catch (e) {}
    a[k] = { nick: s.nick, lvl: s.lvl, money: Math.round(s.money), w2: !!(s.w2 && s.w2.on), w3: !!(s.w3 && s.w3.on), ts: Date.now(), cloud, data: JSON.stringify(s) };
    try { localStorage.setItem(PK, JSON.stringify(a)); } catch (e) { UI.toast({ title: 'Не хватает места', text: 'Удали старые профили', icon: SG.ico('info', 24) }); return false; } return true; },
  load(k) { const a = P.all(), p = a[k]; if (!p) return; delete a[k]; localStorage.setItem(PK, JSON.stringify(a)); try { if (p.cloud) localStorage.setItem(CK, p.cloud); else localStorage.removeItem(CK); } catch (e) {}
    const o = JSON.parse(p.data); o.lastVer = SG.VERSION; SG.replaceSave(JSON.stringify(o)); },
  del(k) { const a = P.all(); delete a[k]; localStorage.setItem(PK, JSON.stringify(a)); },
  switchTo(k) { if (!P.put(S())) return; if (k) P.load(k); else { try { localStorage.removeItem(CK); } catch (e) {} const f = SG.freshState(); f.nickOk = 0; f.lastVer = SG.VERSION; SG.replaceSave(JSON.stringify(f)); } }
};
const PAGES = UI.PAGES, sb0 = PAGES.settings.body, sa0 = PAGES.settings.act;
PAGES.settings.body = p => { const a = P.all(), ks = Object.keys(a).filter(k => k !== String(S().nick).toLowerCase());
  return `<div class="sect ts"><h2>Игроки на этом устройстве</h2><p class="sub" style="margin-bottom:10px">У каждого ника свой прогресс. Друг может играть на этом же компьютере со своим ником — твой прогресс сохранится.</p>
  <div class="setrow"><div class="lbl">${esc(S().nick)} — сейчас играет<small>ур. ${S().lvl} · ${SG.money(S().money)}</small></div><button class="mbtn sm" data-act="prof-new">Новый игрок</button></div>
  ${ks.map(k => `<div class="setrow"><div class="lbl">${esc(a[k].nick)}<small>ур. ${a[k].lvl} · ${SG.money(a[k].money)}${a[k].w2 ? ' · мир II' : ''}${a[k].w3 ? ' · мир III' : ''} · ${new Date(a[k].ts).toLocaleDateString('ru-RU')}</small></div><button class="mbtn sm" data-act="prof-go" data-k="${esc(k)}">Играть</button><button class="mbtn sm" data-act="prof-del" data-k="${esc(k)}">Удалить</button></div>`).join('')}</div>` + sb0(p); };
PAGES.settings.act = async (a, el, e) => {
  if (a === 'prof-new') { if (await UI.confirm('Новый игрок?', `Прогресс «${S().nick}» сохранится в списке игроков на этом устройстве. Новый игрок начнёт с нуля и выберет свой ник.`, 'Новый игрок')) P.switchTo(null); return; }
  if (a === 'prof-go') { const p = P.all()[el.dataset.k]; if (p && await UI.confirm('Сменить игрока?', `Загрузить прогресс «${p.nick}» (ур. ${p.lvl})? Твой прогресс сохранится.`, 'Сменить')) P.switchTo(el.dataset.k); return; }
  if (a === 'prof-del') { const p = P.all()[el.dataset.k]; if (p && await UI.confirm('Удалить игрока?', `Прогресс «${p.nick}» на этом устройстве удалится навсегда (облачное сохранение, если было, останется).`, 'Удалить')) { P.del(el.dataset.k); UI.refresh(); } return; }
  return sa0(a, el, e); };
})(window.SG);
