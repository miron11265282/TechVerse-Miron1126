/* miron1126 TechVerse — приложения внутри систем и терминал */
'use strict';
(function (SG) {
const { $, $$, esc } = SG;
const money = n => SG.money(n);
const IMPL = SG.APPIMPL = {};
const A = (id, o) => { IMPL[id] = { size: o.size, max: o.max, render: (body, ctx) => { body.classList.add('ab', 'am-' + ctx.mode, ctx.dark ? 'adark' : 'alight'); return o.render(body, ctx); } }; };
const typing = () => { const a = document.activeElement; return a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA') && !a.classList.contains('tghost'); };

/* ================= СЛАЙДЕР ================= */
A('slider', { size: [540, 430], render(body, ctx) {
  const S = SG.S, ses = ctx.ses, x = ses.inst, it = ses.it; ses.sliderOpened = true;
  const sold = () => { body.innerHTML = `<div class="sl-done">${SG.ico('check', 40)}<h3>Система продана</h3><p>Деньги уже на балансе. Можно выключать систему.</p><div class="sl-btns"><button class="sbtn acc" data-off>${SG.ico('power', 16)} Выключить</button><button class="sbtn" data-cl>Остаться</button></div></div>`; $('[data-off]', body).onclick = () => SG.OS.shutdown(); $('[data-cl]', body).onclick = () => ctx.close(); };
  const summary = (r) => {
    const p = SG.price(x), idx = S.mk.idx[it.r];
    body.innerHTML = `<div class="sl-sum">${r ? `<div class="sl-res">${x.res.map(k => `<i class="h-${k}">${k === 'p' ? 'центр' : k === 'n' ? 'рядом' : 'мимо'}</i>`).join('')}</div>${r.jack ? '<div class="sl-jack">ДЖЕКПОТ ×1,5</div>' : ''}` : '<div class="sl-old">Эта система уже оценена</div>'}
      <div class="sl-mult">×${x.m}</div><div class="sl-val">Стоимость: <b>${money(x.val)}</b></div><div class="sl-pr">Продажа сейчас (курс ×${idx.toFixed(2)}${S.mk.hype && S.mk.hype.g === it.g ? ', ажиотаж ×' + S.mk.hype.m : ''}): <b>${money(p)}</b></div>
      <div class="sl-btns"><button class="sbtn acc" data-sell>${SG.ico('coin', 16)} Продать за ${money(p)}</button><button class="sbtn" data-keep>Оставить</button></div><div class="sl-tip">Оставь, если курс низкий — на бирже он меняется каждые 20 секунд.</div></div>`;
    $('[data-sell]', body).onclick = () => { const got = SG.sell(x.u); SG.ui.sold(got, 1); SG.OS.updHint(); sold(); };
    $('[data-keep]', body).onclick = () => ctx.close();
  };
  if (x.guest) { body.innerHTML = SG.OS.guestHTML(); return; }
  if (!S.inv.includes(x)) { sold(); return; }
  if (x.val != null) { summary(null); return; }
  const cfg = SG.sliderCfg(x), N = cfg.attempts;
  body.innerHTML = `<div class="sl"><div class="sl-h"><div class="sl-e">${SG.emb(it, x.ed)}</div><div class="sl-ht"><b>${esc(it.name)}</b><span>база ${money(SG.baseVal(x))} · попытка <i class="sl-a">1</i>/${N}</span></div><div class="sl-st" title="Серия попаданий в центр подряд">${SG.ico('fire', 14)}<i class="sl-sv">${S.streak}</i></div></div>
    <div class="sl-bar"><div class="sl-z sl-n" style="left:${50 - cfg.perf / 2 - cfg.near}%;width:${cfg.perf + cfg.near * 2}%"></div><div class="sl-z sl-p" style="left:${50 - cfg.perf / 2}%;width:${cfg.perf}%"></div><div class="sl-m"></div></div>
    <div class="sl-lg"><span><i class="p"></i>центр ×${SG.MUL.p}</span><span><i class="n"></i>рядом ×${SG.MUL.n}</span><span><i class="m"></i>мимо ×1</span></div>
    <div class="sl-f">&nbsp;</div><button class="sl-stop">СТОП</button><div class="sl-hits">${'<i>—</i>'.repeat(N)}</div></div>`;
  const bar = $('.sl-bar', body), mk = $('.sl-m', body), fl = $('.sl-f', body);
  let pos = SG.rand(5, 95), dir = Math.random() < .5 ? 1 : -1, att = 0, lock = false, done = false, last = performance.now(), raf = 0;
  const hits = []; ses.busy = true;
  const loop = t => {
    const dt = Math.min(.05, (t - last) / 1000); last = t;
    if (!lock) { let sp = cfg.speed(att); const d = Math.abs(pos - 50); if (cfg.magnet && d < cfg.perf / 2 + 6) sp *= 1 - cfg.magnet * .17; pos += dir * sp * dt; if (pos > 100) { pos = 200 - pos; dir = -1; } if (pos < 0) { pos = -pos; dir = 1; } mk.style.left = pos + '%'; }
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);
  const finish = () => {
    done = true; cancelAnimationFrame(raf); ses.busy = false;
    const r = SG.finishSlider(x, hits); SG.OS.valued();
    if (r.jack) { SG.snd.play('jack'); SG.fx.confetti(innerWidth / 2, innerHeight / 2, ['#2ed069', '#ffd24a'], 200); SG.shake(); SG.vib([50, 50, 120]); }
    else if (r.mult >= 2.5) SG.fx.confetti(innerWidth / 2, innerHeight / 2, ['#ffd24a'], 70);
    summary(r);
  };
  const hit = () => {
    if (lock || done) return; lock = true;
    const k = SG.hitKind(pos, cfg), m = SG.registerHit(k); hits.push({ k, m });
    const g = document.createElement('div'); g.className = 'sl-g g-' + k; g.style.left = pos + '%'; bar.appendChild(g);
    const r = mk.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (k === 'p') { SG.snd.play('perfect'); SG.vib(40); SG.fx.sparks(cx, cy, '#2ed069', 36); fl.innerHTML = `<b class="f-p">ИДЕАЛЬНО ×${m}</b>`; }
    else if (k === 'n') { SG.snd.play('near'); SG.vib(20); SG.fx.sparks(cx, cy, '#f2b23a', 16); fl.innerHTML = `<b class="f-n">РЯДОМ ×${SG.MUL.n}</b>`; }
    else { SG.snd.play('miss'); SG.vib([10, 30, 10]); bar.classList.remove('shk'); void bar.offsetWidth; bar.classList.add('shk'); fl.innerHTML = `<b class="f-m">МИМО ×1</b>`; }
    const sv = $('.sl-sv', body); sv.textContent = SG.S.streak; sv.parentElement.classList.toggle('hot', SG.S.streak >= 3);
    const hs = $$('.sl-hits i', body); hs[att].className = 'h-' + k; hs[att].textContent = '×' + m;
    att++;
    if (att >= N) setTimeout(finish, 700);
    else setTimeout(() => { if (done) return; lock = false; pos = Math.random() < .5 ? 3 : 97; dir = pos < 50 ? 1 : -1; $('.sl-a', body).textContent = att + 1; fl.innerHTML = '&nbsp;'; }, 700);
  };
  $('.sl-stop', body).addEventListener('pointerdown', e => { e.preventDefault(); hit(); });
  bar.addEventListener('pointerdown', e => { e.preventDefault(); hit(); });
  const unk = ctx.onKey(e => { if (done || typing()) return; if ((e.key === ' ' || e.key === 'Enter') && ctx.isTop()) { e.preventDefault(); hit(); return true; } });
  return () => { cancelAnimationFrame(raf); unk(); if (!done) { ses.busy = false; } };
} });

/* ================= ТЕРМИНАЛ ================= */
SG.Term = (host, o) => {
  const S = SG.S, ses = o.ses, it = ses && ses.it, fl = o.flavor || 'unix';
  host.innerHTML = `<div class="term t-${fl}${o.full ? ' full' : ''}"><div class="tout"></div><div class="tln"><span class="tpr"></span><span class="tin"></span><span class="tcur"></span></div><input class="tghost" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"></div><div class="tchips">${['slider', 'help', fl === 'dos' ? 'dir' : 'ls', fl === 'dos' ? 'ver' : 'sgfetch', 'clear'].map(c => `<button data-c="${c}">${c}</button>`).join('')}</div>`;
  const T = $('.term', host), out = $('.tout', T), pr = $('.tpr', T), tin = $('.tin', T), inp = $('.tghost', T);
  let cwd = fl === 'dos' ? 'C:\\' : '~', hist = [], hi = 0, mode = 'cmd', live = null, sl = null, alive = true, color = null;
  const prompt = () => fl === 'dos' ? cwd + '>' : fl === 'cpm' ? 'A>' : `${S.nick}@${o.host || 'sg'}:${cwd}$ `;
  const scroll = () => { T.scrollTop = T.scrollHeight; };
  const print = (h, cls) => { const d = document.createElement('div'); if (cls) d.className = cls; d.innerHTML = h === '' ? '&nbsp;' : h; out.appendChild(d); while (out.children.length > 400) out.firstChild.remove(); scroll(); return d; };
  const setPr = () => { pr.textContent = mode === 'yn' ? '' : prompt(); };
  const focus = () => { try { inp.focus({ preventScroll: true }); } catch (e) {} };
  T.addEventListener('click', focus);
  inp.addEventListener('input', () => { tin.textContent = inp.value; SG.snd.play('key'); scroll(); });
  inp.addEventListener('keydown', e => {
    if (mode === 'slider') { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); sl && sl.hit(); } return; }
    if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); const v = inp.value; inp.value = ''; tin.textContent = ''; print(esc(prompt()) + esc(v)); exec(v); }
    else if (e.key === 'ArrowUp') { if (hist.length) { hi = Math.max(0, hi - 1); inp.value = hist[hi] || ''; tin.textContent = inp.value; } e.preventDefault(); }
    else if (e.key === 'ArrowDown') { hi = Math.min(hist.length, hi + 1); inp.value = hist[hi] || ''; tin.textContent = inp.value; e.preventDefault(); }
    else if (e.key === 'l' && e.ctrlKey) { out.innerHTML = ''; e.preventDefault(); }
  });
  $$('.tchips button', host).forEach(b => b.addEventListener('click', e => { e.stopPropagation(); if (mode === 'slider') { sl && sl.hit(); return; } if (mode === 'yn') { exec(b.dataset.c === 'slider' ? 'y' : 'n'); return; } print(esc(prompt()) + esc(b.dataset.c)); exec(b.dataset.c); }));
  const files = fl === 'dos' ? ['WINDOWS      &lt;DIR&gt;', 'DOS          &lt;DIR&gt;', 'GAMES        &lt;DIR&gt;', 'AUTOEXEC BAT       112', 'CONFIG   SYS        96', 'SLIDER   EXE    41 126', 'README   TXT     1 024'] : ['Документы/', 'Загрузки/', 'Музыка/', 'readme.txt', 'slider*', '.secret'];
  const info = () => {
    const y = it ? it.year : 2026, x = ses && ses.inst;
    const mem = y < 1988 ? '640 КБ' : y < 1995 ? '8 МБ' : y < 2001 ? '128 МБ' : y < 2008 ? '1 ГБ' : y < 2016 ? '8 ГБ' : '16 ГБ';
    const art = ['   ▄▄▄▄▄▄▄   ', '  █ ░░░░░ █  ', '  █ ░ S ░ █  ', '  █ ░ G ░ █  ', '  █ ░░░░░ █  ', '   ▀▀▀▀▀▀▀   ', '    ▄▄█▄▄    '];
    const rows = [`<b class="tac">${esc(S.nick)}@${esc(o.host || 'sg')}</b>`, '──────────────', `<b class="tac">ОС</b>: ${esc(it ? it.name : '?')}`, `<b class="tac">Год</b>: ${it && it.concept ? 'концепт' : y}`, `<b class="tac">Ядро</b>: sg-${y % 100}.${SG.randi(0, 9)}`, `<b class="tac">Время работы</b>: ${Math.floor(performance.now() / 60000)} мин`, `<b class="tac">Память</b>: ${mem}`, `<b class="tac">Редкость</b>: ${it ? SG.RAR[it.r].n : '?'}`, x ? `<b class="tac">Оценка</b>: ${x.val != null ? '×' + x.m + ' · ' + money(x.val) : 'ещё нет (запусти slider)'}` : ''];
    for (let i = 0; i < Math.max(art.length, rows.length); i++) print(`<span class="tac">${(art[i] || '').padEnd(14, ' ')}</span> ${rows[i] || ''}`);
  };
  const help = () => {
    if (fl === 'dos') print('Команды: DIR, CLS, VER, DATE, TIME, ECHO, TYPE, MEM, CD, COLOR, TREE, SLIDER, SELL, PRICE, EXIT, HELP');
    else if (fl === 'cpm') print('Команды: DIR, TYPE, STAT, ERA, SLIDER, SELL, PRICE, EXIT');
    else print('Команды: help, ls, cd, pwd, cat, clear, uname, whoami, date, echo, sgfetch, top, fortune, matrix, sudo, install, slider, sell, price, history, exit');
    print('<span class="tdim">slider — оценить эту систему · sell — продать после оценки</span>');
  };
  const TIPS = ['Серия попаданий в центр подряд увеличивает множитель.', 'Покупай «Замедлитель» — полоска будет медленнее.', 'Высокий курс на бирже = больше денег при продаже.', 'Контракт: 5 систем одной редкости → 1 систему выше.', 'Колесо удачи бесплатно раз в 8 часов.', 'Золотое издание стоит ×3.', 'Попробуй набрать в «Телефоне» один хитрый номер…'];
  const exec = async raw => {
    const v = raw.trim(); if (mode === 'yn') { mode = 'cmd'; setPr(); if (/^(y|д|yes|да)/i.test(v)) sellNow(); else print('Оставлено. Продать можно позже командой sell или в инвентаре.'); return; }
    if (!v) return; hist.push(v); hi = hist.length; S.st.cmds++; SG.checkAch(); SG.save();
    const [c0, ...args] = v.split(/\s+/), c = c0.toLowerCase().replace(/\.(exe|com)$/, '').replace(/^\.\//, ''), a = args.join(' ');
    switch (c) {
      case 'help': case '?': case 'man': help(); break;
      case 'ls': case 'dir': if (fl === 'dos') { print(` Том в устройстве C — SG<br> Каталог ${esc(cwd)}<br>`); files.forEach(f => print(f)); print(`        ${files.length} файл(ов)   1 126 000 байт свободно`); } else print(files.map(f => f.endsWith('/') ? `<span class="tac">${f}</span>` : f.endsWith('*') ? `<span class="tok">${f.slice(0, -1)}</span>` : f.startsWith('.') && a.indexOf('a') < 0 ? '' : f).filter(Boolean).join('  ')); break;
      case 'cd': cwd = !a || a === '~' ? (fl === 'dos' ? 'C:\\' : '~') : fl === 'dos' ? (a === '..' ? 'C:\\' : 'C:\\' + a.toUpperCase().replace(/^C:\\?/i, '')) : (a === '..' ? '~' : (cwd === '~' ? '~/' : cwd + '/') + a.replace(/\/$/, '')); break;
      case 'pwd': print(cwd === '~' ? '/home/' + esc(S.nick) : esc(cwd)); break;
      case 'cls': case 'clear': out.innerHTML = ''; break;
      case 'ver': case 'uname': print(fl === 'dos' ? `${esc(it ? it.name : 'SG-DOS')} [Версия ${it ? it.year : ''}.${SG.randi(10, 99)}]` : a.includes('a') ? `${esc(it ? it.name.split(' ')[0] : 'SG')} ${esc(o.host || 'sg')} 6.${(it ? it.year : 26) % 20}.0-sg #1 SMP x86_64 GNU/Linux` : esc(it ? it.name.split(' ')[0] : 'SG')); break;
      case 'whoami': print(esc(S.nick)); break;
      case 'date': case 'time': print(new Date().toLocaleString('ru-RU')); break;
      case 'echo': print(esc(a)); break;
      case 'type': case 'cat': if (/readme/i.test(a)) { print('Добро пожаловать! Это приложение-оценщик «Слайдер».'); print('Запусти slider, останавливай полоску пробелом или кнопкой.'); print(`Центр ×${SG.MUL.p}, рядом ×${SG.MUL.n}, мимо ×1. Три в центр — джекпот.`); } else if (/secret/i.test(a)) print('Код доступа: 1126. Где-то есть телефон, который его знает…'); else if (/os-release/.test(a)) print(`NAME="${esc(it ? it.name : '')}"<br>VERSION_ID="${it ? it.year : ''}"<br>ID=sg<br>PRETTY_NAME="${esc(it ? it.name : '')}"`); else if (/autoexec/i.test(a)) print('@ECHO OFF<br>PROMPT $P$G<br>PATH C:\\DOS;C:\\WINDOWS<br>SLIDER.EXE'); else print(fl === 'dos' ? 'Файл не найден' : `cat: ${esc(a || '')}: Нет такого файла`); break;
      case 'mem': case 'stat': print('Всего памяти: 655 360 байт<br>Свободно: 633 856 байт'); break;
      case 'tree': print('C:\\<br>├── WINDOWS<br>├── DOS<br>└── GAMES<br>    └── SLIDER'); break;
      case 'color': { const m = { '0a': '#33ff66', '0b': '#55ffff', '0e': '#ffff55', '0f': '#ffffff', '1f': '#ffffff', '0c': '#ff5555' }; const k = a.toLowerCase(); if (m[k]) { color = m[k]; T.style.color = color; if (k === '1f') T.style.background = '#0000aa'; } else print('Пример: COLOR 0A, 0B, 0E, 0C, 1F'); break; }
      case 'sgfetch': case 'neofetch': case 'fastfetch': case 'sysinfo': info(); break;
      case 'top': case 'htop': case 'tasklist': print('  PID  ПРОЦЕСС         ЦП%  ПАМ'); [['1', 'init'], ['112', 'sg-desktop'], ['420', 'slider'], ['777', 'market-daemon'], ['1126', 'miron-svc']].forEach(p => print(`${p[0].padStart(5, ' ')}  ${p[1].padEnd(15, ' ')} ${SG.randi(0, 30).toString().padStart(3, ' ')}  ${SG.randi(1, 99)}М`)); break;
      case 'fortune': print('«' + SG.pick(TIPS) + '»'); break;
      case 'history': hist.forEach((h, i) => print(`${String(i + 1).padStart(4, ' ')}  ${esc(h)}`)); break;
      case 'sudo': print(`[sudo] пароль для ${esc(S.nick)}: ********`); await SG.sleep(500); print('Хорошая попытка. Но тут ты и так главный.'); break;
      case 'apt': case 'pacman': case 'dnf': case 'emerge': case 'install': case 'brew': case 'pkg': { const pk = args[args.length - 1] || 'пакет'; print(`Установка ${esc(pk)}…`); const ln = print('[                    ] 0%'); for (let i = 1; i <= 20; i++) { await SG.sleep(60); if (!alive) return; ln.textContent = '[' + '#'.repeat(i) + ' '.repeat(20 - i) + '] ' + i * 5 + '%'; } print(`Готово: ${esc(pk)} установлен.`); break; }
      case 'matrix': await matrix(); break;
      case 'format': print('Ты уверен? Лучше не надо. Отменено.'); break;
      case 'win': case 'startx': print(fl === 'dos' ? 'Графическая оболочка не найдена на этом диске.' : 'Графический сервер в этой сборке не установлен.'); break;
      case 'slider': case 'sl': textSlider(); break;
      case 'sell': sellNow(); break;
      case 'price': { const x = ses && ses.inst; if (!x || !S.inv.includes(x)) print('Система уже продана.'); else print(x.val != null ? `Стоимость ${money(x.val)} · продажа сейчас ${money(SG.price(x))} (курс ×${S.mk.idx[it.r].toFixed(2)})` : `База ${money(SG.baseVal(x))}. Сначала оцени: slider`); break; }
      case 'exit': case 'logout': case 'poweroff': case 'shutdown': case 'halt': o.onExit ? o.onExit() : print('Выход…'); break;
      case 'reboot': print('Перезагрузка… (шутка)'); break;
      case 'miron1126': case '1126': print('<span class="tok">Привет, создатель!</span>'); break;
      default: print(fl === 'dos' ? `Неверная команда или имя файла: ${esc(c0)}` : `${esc(c0)}: команда не найдена. Введи help`);
    }
  };
  const sellNow = () => { const x = ses && ses.inst; if (!x || !S.inv.includes(x)) { print('Нечего продавать — система уже продана.'); return; } if (x.val == null) { print('Сначала оцени систему: slider'); return; } const got = SG.sell(x.u); SG.ui.sold(got, 1); SG.OS.updHint(); print(`<span class="tok">Продано за ${money(got)}.</span> Можно выключать: exit`); };
  const matrix = async () => {
    const cv = document.createElement('canvas'); cv.className = 'tmatrix'; T.appendChild(cv); const w = cv.width = T.clientWidth, h = cv.height = T.clientHeight, cx = cv.getContext('2d'), cols = Math.floor(w / 12), ys = Array(cols).fill(0).map(() => Math.random() * h);
    const t0 = performance.now(); await new Promise(r => { const f = () => { if (!alive) return r(); cx.fillStyle = 'rgba(0,0,0,.12)'; cx.fillRect(0, 0, w, h); cx.fillStyle = '#33ff66'; cx.font = '12px monospace'; ys.forEach((y, i) => { cx.fillText(String.fromCharCode(0x30A0 + Math.random() * 96), i * 12, y); ys[i] = y > h + Math.random() * 400 ? 0 : y + 12; }); if (performance.now() - t0 < 4000) requestAnimationFrame(f); else r(); }; f(); });
    cv.remove(); print('Проснись, ' + esc(S.nick) + '…');
  };
  const textSlider = () => {
    const x = ses && ses.inst; if (x && x.guest) { print('Это твой собранный ПК из Мира сборки — оценщики работают только в Мире систем.'); return; } if (!x || !S.inv.includes(x)) { print('Ошибка: система недоступна.'); return; }
    if (x.val != null) { print(`Система уже оценена: ×${x.m}, стоимость ${money(x.val)}. Продажа сейчас ${money(SG.price(x))}. Команда sell — продать.`); return; }
    const cfg = SG.sliderCfg(x), N = cfg.attempts, W = 41; const hits = [];
    print(`<span class="tac">SLIDER v2 — оценщик систем</span>`); print(`Система: ${esc(it.name)} · база ${money(SG.baseVal(x))}`); print('Пробел/Enter или кнопка — стоп. █ центр ×4 · ▓ рядом ×2 · ░ мимо ×1');
    live = print('', 'tlive'); const st = print(''); mode = 'slider'; setPr(); ses.busy = true;
    let pos = SG.rand(5, 95), dir = 1, att = 0, lockd = false, last = performance.now(), raf;
    const zone = p => SG.hitKind(p, cfg);
    const draw = () => { const mi = Math.round(pos / 100 * (W - 1)); let s = ''; for (let i = 0; i < W; i++) { const z = zone(i / (W - 1) * 100); s += i === mi ? '<b class="tmk">◆</b>' : z === 'p' ? '█' : z === 'n' ? '▓' : '░'; } live.innerHTML = '[' + s + ']'; st.textContent = `Попытка ${Math.min(att + 1, N)}/${N}`; };
    const loop = t => { if (!alive) return; const dt = Math.min(.05, (t - last) / 1000); last = t; if (!lockd) { let sp = cfg.speed(att); if (cfg.magnet && Math.abs(pos - 50) < cfg.perf / 2 + 6) sp *= 1 - cfg.magnet * .17; pos += dir * sp * dt; if (pos > 100) { pos = 200 - pos; dir = -1; } if (pos < 0) { pos = -pos; dir = 1; } draw(); } if (mode === 'slider') raf = requestAnimationFrame(loop); };
    raf = requestAnimationFrame(loop);
    sl = { hit: () => {
      if (lockd) return; lockd = true; const k = zone(pos), m = SG.registerHit(k); hits.push({ k, m }); SG.snd.play(k === 'p' ? 'perfect' : k === 'n' ? 'near' : 'miss'); SG.vib(k === 'p' ? 40 : 15);
      print(k === 'p' ? `<span class="tok">ИДЕАЛЬНО ×${m}</span>` : k === 'n' ? `<span class="twarn">РЯДОМ ×${SG.MUL.n}</span>` : '<span class="terr">МИМО ×1</span>'); att++;
      if (att >= N) { mode = 'cmd'; cancelAnimationFrame(raf); ses.busy = false; const r = SG.finishSlider(x, hits); SG.OS.valued(); live.classList.add('done'); print(`${r.jack ? `<span class="tok">ДЖЕКПОТ ×${String(SG.MUL.jack).replace('.', ',')}!</span> ` : ''}Итог: ×${r.mult} · стоимость ${money(r.val)} · продажа сейчас ${money(SG.price(x))}`); if (r.jack) SG.snd.play('jack'); print('Продать сейчас? (y/n)'); mode = 'yn'; setPr(); }
      else setTimeout(() => { if (!alive) return; lockd = false; pos = Math.random() < .5 ? 3 : 97; dir = pos < 50 ? 1 : -1; }, 600);
    } };
  };
  T.addEventListener('pointerdown', e => { if (mode === 'slider' && !e.target.closest('.tchips')) { e.preventDefault(); sl && sl.hit(); } });
  const api = {
    print, focus, run: c => { print(esc(prompt()) + esc(c)); exec(c); },
    hint: () => print('<span class="twarn">Подсказка: введи slider, чтобы оценить систему.</span>'),
    boot: async () => {
      const L = fl === 'dos' ? ['Запуск MS-DOS…', '', 'HIMEM проверяет расширенную память… готово.', 'C:\\>C:\\DOS\\SMARTDRV.EXE /X', 'C:\\>MOUSE.COM', 'Драйвер мыши установлен', ''] : fl === 'cpm' ? ['CP/M 2.2 — 64K', '', 'A>'] : ['', `${esc(it ? it.name : '')} (tty1)`, '', `${esc(o.host || 'sg')} login: ${esc(S.nick)}`, 'Password:', `Последний вход: ${SG.dateShort()} на tty1`, ''];
      setPr(); $('.tln', T).style.visibility = 'hidden';
      for (const l of L) { if (!alive) return; print(l); await SG.sleep(SG.S.up.ssd ? 20 : 120); }
      $('.tln', T).style.visibility = ''; print(`Добро пожаловать, ${esc(S.nick)}! Введи <b class="tac">help</b> — список команд${ses && ses.inst.guest ? '' : ', <b class="tac">slider</b> — оценить систему'}.`); setPr(); focus();
      if (ses && ses.inst.val == null && !ses.inst.guest) setTimeout(() => { if (alive && mode === 'cmd' && ses.inst.val == null && !hist.length) api.hint(); }, 1400);
    },
    destroy: () => { alive = false; ses && (ses.busy = false); }
  };
  setPr();
  return api;
};
A('term', { size: [600, 380], render(body, ctx) {
  const sk = ctx.ses.sk, win = ['taskbar', 'progman', 'metro'].includes(sk.p) || sk.p === 'feature' && /wm/.test(sk.ui);
  const t = SG.Term(body, { ses: ctx.ses, flavor: win ? 'dos' : 'unix', host: ctx.ses.it.name.split(' ')[0].toLowerCase().replace(/[^a-z0-9]/g, '') || 'sg', onExit: () => ctx.close() });
  t.print(win ? `${esc(ctx.ses.it.name)} [командная строка]` : `${esc(ctx.ses.it.name)} — терминал`); t.print('Введи help — список команд, slider — оценить систему.'); setTimeout(t.focus, 60);
  return () => t.destroy();
} });

/* ================= КАЛЬКУЛЯТОР ================= */
A('calc', { size: [300, 420], render(body, ctx) {
  const K = ['C', '±', '%', '÷', '7', '8', '9', '×', '4', '5', '6', '−', '1', '2', '3', '+', '0', ',', '='];
  body.innerHTML = `<div class="calc"><div class="cdisp"><small class="cexp"></small><b class="cv">0</b></div><div class="cgrid">${K.map(k => `<button data-k="${k}" class="${'÷×−+='.includes(k) ? 'op' : 'CEл±%'.includes(k) ? 'fn' : ''}${k === '0' ? ' z' : ''}">${k}</button>`).join('')}</div></div>`;
  let v = '0', acc = null, op = null, fresh = true;
  const show = () => { $('.cv', body).textContent = v.replace('.', ','); $('.cexp', body).textContent = acc != null && op ? String(acc).replace('.', ',') + ' ' + op : ''; };
  const calc = (a, b, o) => o === '+' ? a + b : o === '−' ? a - b : o === '×' ? a * b : o === '÷' ? (b === 0 ? NaN : a / b) : b;
  const fmt = n => isNaN(n) || !isFinite(n) ? 'Ошибка' : String(Math.round(n * 1e10) / 1e10).slice(0, 14);
  const press = k => {
    SG.snd.play('tap');
    if (/\d/.test(k)) { v = fresh || v === '0' ? k : (v.length < 14 ? v + k : v); fresh = false; }
    else if (k === ',') { if (fresh) { v = '0.'; fresh = false; } else if (!v.includes('.')) v += '.'; }
    else if (k === 'C') { v = '0'; acc = null; op = null; fresh = true; }
    else if (k === '±') v = fmt(-parseFloat(v)); else if (k === '%') v = fmt(parseFloat(v) / 100);
    else if (k === '=') { if (op != null && acc != null) { v = fmt(calc(acc, parseFloat(v), op)); acc = null; op = null; fresh = true; } }
    else { if (op != null && acc != null && !fresh) v = fmt(calc(acc, parseFloat(v), op)); acc = parseFloat(v); op = k; fresh = true; }
    show();
  };
  $$('button', body).forEach(b => b.onclick = () => press(b.dataset.k));
  const unk = ctx.onKey(e => { if (!ctx.isTop() || typing()) return; const m = { '/': '÷', '*': '×', '-': '−', '+': '+', 'Enter': '=', '=': '=', ',': ',', '.': ',', 'Escape': null, 'Backspace': 'C', 'Delete': 'C' }; if (/^\d$/.test(e.key)) { press(e.key); return true; } if (m[e.key]) { press(m[e.key]); return true; } });
  show(); return unk;
} });

/* ================= ЗАМЕТКИ ================= */
A('notes', { size: [460, 360], render(body, ctx) {
  body.innerHTML = `<div class="notes"><div class="nbar">${SG.ico('notes', 16)} <span>Заметки синхронизируются между всеми системами</span></div><textarea class="ntxt" placeholder="Начни писать…">${esc(SG.S.notes || '')}</textarea></div>`;
  const t = $('textarea', body); t.oninput = () => { SG.S.notes = t.value.slice(0, 5000); SG.save(); };
  setTimeout(() => { try { t.focus(); } catch (e) {} }, 80);
} });

/* ================= ЧАСЫ ================= */
A('clock', { size: [320, 380], render(body, ctx) {
  body.innerHTML = `<div class="clockapp"><div class="ctabs"><button class="on" data-t="c">Часы</button><button data-t="s">Секундомер</button></div><div class="cpane"><svg class="aclk" viewBox="0 0 200 200"><circle cx="100" cy="100" r="92" class="cf"/>${Array.from({ length: 60 }, (_, i) => `<path d="M100 ${i % 5 ? 14 : 12}v${i % 5 ? 5 : 12}" class="${i % 5 ? 'tk' : 'tk5'}" transform="rotate(${i * 6} 100 100)"/>`).join('')}<path class="hh" d="M100 100V52"/><path class="mh" d="M100 100V26"/><path class="sh" d="M100 112V20"/><circle cx="100" cy="100" r="5" class="cc"/></svg><div class="dclk"></div><div class="ddate"></div></div><div class="spane hidden"><div class="swt">00:00,0</div><div class="row c"><button class="sbtn acc" data-s="go">Старт</button><button class="sbtn" data-s="rs">Сброс</button></div></div></div>`;
  const hh = $('.hh', body), mh = $('.mh', body), sh = $('.sh', body);
  let raf, sw = 0, run = false, t0 = 0;
  const f = () => { const d = new Date(), s = d.getSeconds() + d.getMilliseconds() / 1000, m = d.getMinutes() + s / 60, h = d.getHours() % 12 + m / 60; hh.setAttribute('transform', `rotate(${h * 30} 100 100)`); mh.setAttribute('transform', `rotate(${m * 6} 100 100)`); sh.setAttribute('transform', `rotate(${s * 6} 100 100)`); $('.dclk', body).textContent = d.toLocaleTimeString('ru-RU'); $('.ddate', body).textContent = SG.dateLong(d); if (run) { const e = sw + (performance.now() - t0); $('.swt', body).textContent = `${String(Math.floor(e / 60000)).padStart(2, '0')}:${String(Math.floor(e / 1000) % 60).padStart(2, '0')},${Math.floor(e / 100) % 10}`; } raf = requestAnimationFrame(f); };
  raf = requestAnimationFrame(f);
  $$('.ctabs button', body).forEach(b => b.onclick = () => { $$('.ctabs button', body).forEach(x => x.classList.toggle('on', x === b)); $('.cpane', body).classList.toggle('hidden', b.dataset.t !== 'c'); $('.spane', body).classList.toggle('hidden', b.dataset.t !== 's'); });
  $('[data-s=go]', body).onclick = e => { if (run) { sw += performance.now() - t0; run = false; e.target.textContent = 'Старт'; } else { t0 = performance.now(); run = true; e.target.textContent = 'Стоп'; } };
  $('[data-s=rs]', body).onclick = () => { sw = 0; t0 = performance.now(); if (!run) $('.swt', body).textContent = '00:00,0'; };
  return () => cancelAnimationFrame(raf);
} });

/* ================= РИСОВАЛКА ================= */
A('paint', { size: [560, 420], render(body, ctx) {
  const cols = ['#000000', '#ffffff', '#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#8e24aa', '#6d4c41', '#ff80ab'];
  body.innerHTML = `<div class="paint"><div class="ptools">${cols.map((c, i) => `<button class="pc${i === 0 ? ' on' : ''}" data-c="${c}" style="background:${c}"></button>`).join('')}<span class="grow"></span>${[3, 8, 16].map((s, i) => `<button class="ps${i === 1 ? ' on' : ''}" data-s="${s}"><i style="width:${s}px;height:${s}px"></i></button>`).join('')}<button class="pclr" title="Очистить">${SG.ico('trash', 16)}</button></div><canvas class="pcv"></canvas></div>`;
  const cv = $('canvas', body), cx = cv.getContext('2d'); let col = '#000', sz = 8, down = false, lx = 0, ly = 0;
  const fit = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; const img = cv.width ? cx.getImageData(0, 0, cv.width, cv.height) : null; cv.width = w; cv.height = h; cx.fillStyle = '#fff'; cx.fillRect(0, 0, w, h); if (img) cx.putImageData(img, 0, 0); cx.lineCap = cx.lineJoin = 'round'; };
  setTimeout(fit, 30);
  const P = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * cv.width, (e.clientY - r.top) / r.height * cv.height]; };
  cv.addEventListener('pointerdown', e => { if (!cv.width) fit(); down = true; [lx, ly] = P(e); cv.setPointerCapture(e.pointerId); cx.fillStyle = col; cx.beginPath(); cx.arc(lx, ly, sz / 2, 0, 7); cx.fill(); });
  cv.addEventListener('pointermove', e => { if (!down) return; const [x, y] = P(e); cx.strokeStyle = col; cx.lineWidth = sz; cx.beginPath(); cx.moveTo(lx, ly); cx.lineTo(x, y); cx.stroke(); lx = x; ly = y; });
  cv.addEventListener('pointerup', () => down = false);
  $$('.pc', body).forEach(b => b.onclick = () => { col = b.dataset.c; $$('.pc', body).forEach(x => x.classList.toggle('on', x === b)); });
  $$('.ps', body).forEach(b => b.onclick = () => { sz = +b.dataset.s; $$('.ps', body).forEach(x => x.classList.toggle('on', x === b)); });
  $('.pclr', body).onclick = () => { cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); };
} });

/* ================= САПЁР ================= */
A('mines', { size: [300, 380], render(body, ctx) {
  const N = 9, M = 10;
  body.innerHTML = `<div class="mines"><div class="mhead"><span class="mc">010</span><button class="mface">${SG.ico('mine', 18)}</button><span class="mtime">000</span></div><div class="mgrid"></div><div class="mfoot"><button class="mflag">${SG.ico('flag', 14)} Флажок: выкл</button></div></div>`;
  const grid = $('.mgrid', body); let cells, over, started, flags, t0, timer, flagMode = false;
  const reset = () => {
    cells = Array.from({ length: N * N }, (_, i) => ({ i, m: false, o: false, f: false, n: 0 })); over = false; started = false; flags = 0; clearInterval(timer); $('.mtime', body).textContent = '000'; $('.mc', body).textContent = String(M).padStart(3, '0'); $('.mface', body).className = 'mface';
    grid.innerHTML = cells.map(c => `<button class="mcell" data-i="${c.i}"></button>`).join('');
    $$('.mcell', grid).forEach(b => { b.onclick = () => click(+b.dataset.i, flagMode); b.oncontextmenu = e => { e.preventDefault(); click(+b.dataset.i, true); }; let lt; b.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') lt = setTimeout(() => { click(+b.dataset.i, true); b._skip = 1; }, 450); }); b.addEventListener('pointerup', () => clearTimeout(lt)); });
  };
  const nb = i => { const x = i % N, y = Math.floor(i / N), r = []; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < N && ny < N) r.push(ny * N + nx); } return r; };
  const place = safe => { let k = 0; const ban = new Set([safe, ...nb(safe)]); while (k < M) { const i = Math.floor(Math.random() * N * N); if (!cells[i].m && !ban.has(i)) { cells[i].m = true; k++; } } cells.forEach(c => c.n = nb(c.i).filter(j => cells[j].m).length); };
  const draw = () => $$('.mcell', grid).forEach((b, i) => { const c = cells[i]; b.className = 'mcell' + (c.o ? ' o' : '') + (c.f ? ' f' : '') + (c.o && c.m ? ' boom' : ''); b.innerHTML = c.f && !c.o ? SG.ico('flag', 12) : c.o && c.m ? SG.ico('mine', 14) : c.o && c.n ? `<i class="n${c.n}">${c.n}</i>` : ''; });
  const open = i => { const st = [i]; while (st.length) { const j = st.pop(), c = cells[j]; if (c.o || c.f) continue; c.o = true; if (!c.n && !c.m) nb(j).forEach(k => { if (!cells[k].o) st.push(k); }); } };
  const click = (i, flag) => {
    const b = $$('.mcell', grid)[i]; if (b && b._skip) { b._skip = 0; return; }
    if (over) return; const c = cells[i];
    if (flag) { if (c.o) return; c.f = !c.f; flags += c.f ? 1 : -1; $('.mc', body).textContent = String(M - flags).padStart(3, '0'); SG.snd.play('tap'); draw(); return; }
    if (c.f) return;
    if (!started) { started = true; place(i); t0 = Date.now(); timer = setInterval(() => $('.mtime', body).textContent = String(Math.min(999, Math.floor((Date.now() - t0) / 1000))).padStart(3, '0'), 500); }
    if (c.m) { over = true; clearInterval(timer); cells.forEach(x => { if (x.m) x.o = true; }); draw(); $('.mface', body).classList.add('dead'); SG.snd.play('miss'); SG.vib(80); return; }
    open(i); SG.snd.play('tick'); draw();
    if (cells.filter(x => !x.o).length === M) {
      over = true; clearInterval(timer); $('.mface', body).classList.add('win'); SG.S.st.mines++; const sec = Math.floor((Date.now() - t0) / 1000), rw = Math.max(40, 160 - sec);
      SG.addMoney(rw, 'mines'); SG.addXP(20); SG.snd.play('jack'); SG.ui.toast({ title: 'Сапёр пройден!', text: `За ${sec} с · +${money(rw)}`, icon: SG.ico('mine', 24), color: '#2d7d32', sound: false });
    }
  };
  $('.mface', body).onclick = reset;
  $('.mflag', body).onclick = e => { flagMode = !flagMode; e.currentTarget.innerHTML = `${SG.ico('flag', 14)} Флажок: ${flagMode ? 'вкл' : 'выкл'}`; e.currentTarget.classList.toggle('on', flagMode); };
  reset(); return () => clearInterval(timer);
} });

/* ================= ЗМЕЙКА ================= */
A('snake', { size: [340, 420], render(body, ctx) {
  const small = ctx.mode === 'small' || ctx.mode === 'watch';
  body.innerHTML = `<div class="snake"><div class="snh"><span>Очки: <b class="sns">0</b></span><span>Рекорд: <b>${SG.S.st.snakeBest}</b></span></div><canvas class="sncv"></canvas>${small ? '' : `<div class="snpad"><button data-d="up">${SG.ico('up', 18)}</button><button data-d="left">${SG.ico('back', 18)}</button><button data-d="down" style="transform:rotate(180deg)">${SG.ico('up', 18)}</button><button data-d="right">${SG.ico('fwd', 18)}</button></div>`}<div class="snmsg">Нажми, чтобы начать</div></div>`;
  const cv = $('canvas', body), cx = cv.getContext('2d'), G = small ? 14 : 18;
  let sn, d, nd, food, score, timer, playing = false;
  const D = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
  const start = () => { sn = [[8, 8], [7, 8], [6, 8]]; d = nd = 'right'; score = 0; $('.sns', body).textContent = 0; spawn(); playing = true; $('.snmsg', body).classList.add('hidden'); clearInterval(timer); timer = setInterval(step, 140); };
  const spawn = () => { do { food = [SG.randi(0, G - 1), SG.randi(0, G - 1)]; } while (sn.some(s => s[0] === food[0] && s[1] === food[1])); };
  const step = () => {
    d = nd; const h = [sn[0][0] + D[d][0], sn[0][1] + D[d][1]];
    if (h[0] < 0 || h[1] < 0 || h[0] >= G || h[1] >= G || sn.some(s => s[0] === h[0] && s[1] === h[1])) return over();
    sn.unshift(h); if (h[0] === food[0] && h[1] === food[1]) { score++; $('.sns', body).textContent = score; SG.snd.play('coin'); spawn(); if (score % 5 === 0) { clearInterval(timer); timer = setInterval(step, Math.max(60, 140 - score * 3)); } } else sn.pop();
    draw();
  };
  const over = () => {
    playing = false; clearInterval(timer); SG.snd.play('miss'); const S = SG.S; const best = score > S.st.snakeBest; S.st.snakeBest = Math.max(S.st.snakeBest, score);
    const rw = Math.min(600, score * 6); if (rw) SG.addMoney(rw, 'snake'); if (score) SG.addXP(score * 2); SG.checkAch(); SG.save();
    const m = $('.snmsg', body); m.innerHTML = `Игра окончена · ${score} очк.${rw ? ' · +' + money(rw) : ''}${best && score ? '<br>Новый рекорд!' : ''}<br><small>Нажми, чтобы сыграть ещё</small>`; m.classList.remove('hidden');
  };
  const draw = () => {
    const w = cv.width, c = w / G; cx.fillStyle = '#9bbc0f'; cx.fillRect(0, 0, w, w); cx.fillStyle = '#8bac0f'; for (let i = 0; i < G; i++) for (let j = 0; j < G; j++) if ((i + j) % 2) cx.fillRect(i * c, j * c, c, c);
    cx.fillStyle = '#c0392b'; cx.beginPath(); cx.arc(food[0] * c + c / 2, food[1] * c + c / 2, c * .38, 0, 7); cx.fill();
    sn.forEach((s, i) => { cx.fillStyle = i ? '#306230' : '#0f380f'; cx.fillRect(s[0] * c + 1, s[1] * c + 1, c - 2, c - 2); });
  };
  const fit = () => { const w = Math.min(cv.parentElement.clientWidth - 8, cv.parentElement.clientHeight - (small ? 40 : 120)); cv.width = cv.height = Math.max(120, Math.floor(w / G) * G); cv.style.width = cv.style.height = cv.width + 'px'; if (sn) draw(); else { sn = [[8, 8], [7, 8], [6, 8]]; food = [12, 8]; draw(); } };
  setTimeout(fit, 40);
  const turn = k => { if (!playing) { start(); return; } const opp = { up: 'down', down: 'up', left: 'right', right: 'left' }; if (k !== opp[d]) nd = k; };
  $('.snmsg', body).onclick = () => start(); cv.onclick = () => { if (!playing) start(); };
  $$('[data-d]', body).forEach(b => b.addEventListener('pointerdown', e => { e.preventDefault(); turn(b.dataset.d); }));
  let sx, sy; cv.addEventListener('pointerdown', e => { sx = e.clientX; sy = e.clientY; }); cv.addEventListener('pointerup', e => { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) > 20) turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); });
  const unk = ctx.onKey(e => { if (!ctx.isTop() || typing()) return; const m = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right', '2': 'up', '8': 'down', '4': 'left', '6': 'right' }; if (m[e.key]) { e.preventDefault(); turn(m[e.key]); return true; } if (e.key === 'Enter' && !playing) { start(); return true; } });
  return () => { clearInterval(timer); unk(); };
} });

/* ================= НАСТРОЙКИ СИСТЕМЫ ================= */
A('settings', { size: [520, 420], render(body, ctx) {
  const ses = ctx.ses, it = ses.it, S = SG.S, portrait = ['phone', 'wp'].includes(ses.sk.p) && it.dev !== 'tablet';
  body.innerHTML = `<div class="sets"><h4>Обои</h4><div class="wps">${[0, 1, 2, 3, 4, 5].map(v => `<button class="wpv${(ses.wp || 0) === v ? ' on' : ''}" data-v="${v}" style="background:${SG.wall(it, v, portrait)}"></button>`).join('')}</div>
    <h4>Звук и экран</h4><label class="srow"><span>Звуковые эффекты</span><input type="checkbox" ${S.set.sound ? 'checked' : ''} data-s="sound"></label><label class="srow"><span>Яркость</span><input type="range" min="40" max="100" value="100" data-s="br"></label>
    <h4>Система</h4><div class="srow"><span>${esc(it.name)}</span><button class="sbtn" data-s="about">О системе</button></div></div>`;
  $$('.wpv', body).forEach(b => b.onclick = () => {
    ses.wp = +b.dataset.v; $$('.wpv', body).forEach(x => x.classList.toggle('on', x === b));
    const bg = SG.wall(it, ses.wp, portrait); const t = $('.phwall', ses.scr) || $('.desk', ses.scr) || $('.wplk-b', ses.scr); if (t) t.style.background = bg; SG.snd.play('tap');
  });
  $('[data-s=sound]', body).onchange = e => { S.set.sound = e.target.checked; SG.snd.setVol(); SG.save(); };
  $('[data-s=br]', body).oninput = e => ses.scr.style.filter = `brightness(${e.target.value / 100})`;
  $('[data-s=about]', body).onclick = () => ctx.open('about');
} });

/* ================= О СИСТЕМЕ ================= */
A('about', { size: [460, 476], render(body, ctx) {
  const ses = ctx.ses, it = ses.it, x = ses.inst, y = it.year, d = it.dev;
  const cpu = d === 'pc' ? (y < 1990 ? 'SG-286, 12 МГц' : y < 1995 ? 'SG-486DX, 66 МГц' : y < 2000 ? 'SG P6, 450 МГц' : y < 2008 ? 'SG HyperCore, 3,0 ГГц' : 'SG Quantum, 8 ядер') : (y < 2012 ? 'SG Mobile ARM, 1 ГГц' : 'SG Mobile 8 ядер');
  const ram = d === 'pc' ? (y < 1988 ? '640 КБ' : y < 1995 ? '8 МБ' : y < 2001 ? '128 МБ' : y < 2008 ? '1 ГБ' : y < 2016 ? '8 ГБ' : '16 ГБ') : (y < 2010 ? '128 МБ' : y < 2015 ? '2 ГБ' : y < 2020 ? '6 ГБ' : '12 ГБ');
  body.innerHTML = `<div class="about"><div class="abe">${SG.emb(it, x.ed)}</div><h2>${esc(it.name)}</h2><div class="abs">${SG.GROUP_NAME[it.g]}</div>
    <div class="abkv"><span>Год</span><b>${it.concept ? 'концепт' : y}</b><span>Сборка</span><b>${x.b}</b><span>Издание</span><b>${SG.ED[x.ed].n}</b><span>Редкость</span><b style="color:${SG.RAR[it.r].col}">${SG.RAR[it.r].n}</b><span>Устройство</span><b>${SG.DEV_NAME[d]}</b><span>Процессор</span><b>${cpu}</b><span>Память</span><b>${ram}</b><span>Оценка</span><b>${x.val != null ? '×' + x.m + ' · ' + money(x.val) : 'не оценена'}</b></div>
    <p class="abn">Эмблема и интерфейс нарисованы для игры miron1126 TechVerse и не являются официальными.</p></div>`;
} });

/* ================= МУЗЫКА ================= */
A('music', { size: [420, 400], render(body, ctx) {
  const it = ctx.ses.it, r = SG.rngFor('mus' + it.id);
  const W1 = ['Неоновый', 'Пиксельный', 'Ночной', 'Летний', 'Цифровой', 'Тёплый', 'Ретро', 'Синий'], W2 = ['закат', 'город', 'код', 'ветер', 'сигнал', 'дождь', 'полёт', 'рассвет'];
  const tracks = Array.from({ length: 5 }, (_, i) => ({ n: W1[Math.floor(r() * 8)] + ' ' + W2[Math.floor(r() * 8)], s: Math.floor(r() * 1e9), bpm: 90 + Math.floor(r() * 50), key: Math.floor(r() * 7) }));
  body.innerHTML = `<div class="music"><div class="mcover" style="background:${SG.wall(it, 2)}"><div class="mviz">${'<i></i>'.repeat(16)}</div></div><div class="mnow"><b class="mtn">${tracks[0].n}</b><span>miron1126 TechVerse FM</span></div><div class="mctl"><button data-m="prev">${SG.ico('prev', 18)}</button><button data-m="play" class="mpl">${SG.ico('playb', 22)}</button><button data-m="next">${SG.ico('next', 18)}</button></div><div class="mlist">${tracks.map((t, i) => `<div class="mli${i ? '' : ' on'}" data-i="${i}">${i + 1}. ${t.n}<span>${Math.floor(r() * 3) + 2}:${String(Math.floor(r() * 60)).padStart(2, '0')}</span></div>`).join('')}</div></div>`;
  let cur = 0, timer = null, step = 0, next = 0;
  const snd = SG.snd, wasMusic = SG.S.set.music;
  const stop = () => { clearInterval(timer); timer = null; $('.mpl', body).innerHTML = SG.ico('playb', 22); body.classList.remove('playing'); };
  const play = () => {
    snd.init(); if (!snd.ctx) return; if (SG.music.on) SG.music.stop(); stop(); const t = tracks[cur], rr = SG.rng(t.s), base = 57 + t.key, sc = [0, 2, 3, 5, 7, 8, 10, 12, 14, 15];
    const mel = Array.from({ length: 32 }, () => rr() < .7 ? sc[Math.floor(rr() * sc.length)] : null), bass = [0, 0, 5, 3, 0, 7, 5, 3];
    step = 0; next = snd.ctx.currentTime + .05; $('.mpl', body).innerHTML = SG.ico('pause', 22); body.classList.add('playing');
    timer = setInterval(() => {
      const spb = 60 / t.bpm / 2; while (next < snd.ctx.currentTime + .15) { const tt = next - snd.ctx.currentTime, i = step % 32; if (mel[i] != null) snd.tone(440 * Math.pow(2, (base + 12 + mel[i] - 69) / 12), spb * .9, 'square', .035, tt); if (i % 4 === 0) snd.tone(440 * Math.pow(2, (base - 12 + bass[(i / 4) % 8] - 69) / 12), spb * 3.5, 'triangle', .08, tt); if (i % 2 === 1) snd.noise(.03, .02, 8000, tt, 1, 'highpass'); step++; next += spb; }
      $$('.mviz i', body).forEach(b => b.style.height = (10 + Math.random() * 90) + '%');
    }, 50);
  };
  const sel = i => { cur = (i + tracks.length) % tracks.length; $('.mtn', body).textContent = tracks[cur].n; $$('.mli', body).forEach((x, j) => x.classList.toggle('on', j === cur)); play(); };
  $('[data-m=play]', body).onclick = () => timer ? stop() : play();
  $('[data-m=next]', body).onclick = () => sel(cur + 1); $('[data-m=prev]', body).onclick = () => sel(cur - 1);
  $$('.mli', body).forEach(l => l.onclick = () => sel(+l.dataset.i));
  const unk = ctx.onKey(e => { if (!ctx.isTop() || typing()) return; if (e.key === 'Enter') { timer ? stop() : play(); return true; } if (e.key === 'ArrowRight') { sel(cur + 1); return true; } if (e.key === 'ArrowLeft') { sel(cur - 1); return true; } });
  return () => { stop(); unk(); if (wasMusic && SG.S.set.music) SG.music.start(); };
} });

/* ================= ГАЛЕРЕЯ ================= */
A('photos', { size: [520, 420], render(body, ctx) {
  const S = SG.S, ids = Object.keys(S.seen).filter(id => SG.BYID[id]).slice(-60).reverse();
  body.innerHTML = `<div class="photos"><div class="phh">Коллекция · ${ids.length} фото</div><div class="phg">${ids.map(id => `<div class="phi" data-id="${id}">${SG.emb(SG.BYID[id])}</div>`).join('') || '<div class="sub" style="padding:20px">Пока пусто</div>'}</div><div class="phv hidden"></div></div>`;
  const v = $('.phv', body);
  $$('.phi', body).forEach(p => p.onclick = () => { const it = SG.BYID[p.dataset.id]; v.innerHTML = `<div class="phvi">${SG.emb(it)}</div><b>${esc(it.name)}</b><span>${SG.RAR[it.r].n} · ${it.concept ? 'концепт' : it.year}</span>`; v.classList.remove('hidden'); });
  v.onclick = () => v.classList.add('hidden');
} });

/* ================= БРАУЗЕР ================= */
A('browser', { size: [640, 460], render(body, ctx) {
  const S = SG.S, it = ctx.ses.it; let hist = [], hi = -1;
  body.innerHTML = `<div class="brw"><div class="bbar"><button data-b="back">${SG.ico('back', 16)}</button><button data-b="fwd">${SG.ico('fwd', 16)}</button><button data-b="home">${SG.ico('home', 16)}</button><div class="burl"><span></span></div></div><div class="bpage"></div></div>`;
  const page = $('.bpage', body), url = $('.burl span', body);
  const news = () => { const r = SG.ORDER.slice().sort(() => Math.random() - .5)[0], v = S.mk.idx[r]; return [`Курс систем «${SG.RAR[r].n.toLowerCase()}» ${v >= 1 ? 'вырос' : 'упал'} до ×${v.toFixed(2)}`, S.mk.hype ? `Ажиотаж: «${SG.GROUP_NAME[S.mk.hype.g]}» продаются ×${S.mk.hype.m}` : 'На бирже спокойно — хорошее время оценивать системы', `Игрок ${esc(S.nick)} собрал ${SG.uniq()} систем из ${SG.ITEMS.length}`, 'Совет дня: серия попаданий в центр увеличивает множитель', `${esc(it.name)} запущена сегодня ${S.st.boots} раз(а) в мире*`]; };
  const P = {
    home: () => `<div class="bp-home"><div class="bp-logo">${SG.appLogo(54)}<b>SG Портал</b></div><form class="bp-s"><input placeholder="Найти систему…"><button>${SG.ico('search', 16)}</button></form><h3>Новости</h3>${news().map((n, i) => `<a data-p="news:${i}">${SG.ico('fwd', 12)} ${n}</a>`).join('')}<h3>Сервисы</h3><div class="bp-links"><a data-p="market">${SG.ico('chart', 16)} Биржа</a><a data-p="help">${SG.ico('question', 16)} Справка</a><a data-p="about">${SG.ico('info', 16)} О системе</a></div><div class="bp-foot">* статистика выдумана</div></div>`,
    market: () => `<h2>Биржа систем</h2>${SG.ORDER.map(r => `<div class="bp-mk"><span style="color:${SG.RAR[r].col}">${SG.RAR[r].n}</span><b>×${S.mk.idx[r].toFixed(2)}</b>${SG.ui.spark(S.mk.hist[r].slice(-40), 200, 40, SG.RAR[r].col, 1, .55, 1.8)}</div>`).join('')}`,
    help: () => `<h2>Справка</h2><p>Оцени систему в «Слайдере»: центр ×${SG.MUL.p}, рядом ×${SG.MUL.n}, мимо ×1. Продавай, когда курс высокий.</p><p>Поиск на главной находит системы из базы.</p>`,
    about: () => `<h2>${esc(it.name)}</h2><p>${SG.GROUP_NAME[it.g]} · ${SG.DEV_NAME[it.dev]} · ${it.concept ? 'концепт' : it.year}</p><p>Редкость: <b style="color:${SG.RAR[it.r].col}">${SG.RAR[it.r].n}</b>, базовая цена ${money(SG.RAR[it.r].base)}.</p>`,
    search: q => { const res = SG.ITEMS.filter(i => i.name.toLowerCase().includes(q.toLowerCase())).slice(0, 20); return `<h2>Поиск: ${esc(q)}</h2>${res.length ? res.map(i => `<div class="bp-r"><b>${S.seen[i.id] ? esc(i.name) : esc(i.name.replace(/[^\s]/g, (c, k) => k < 2 ? c : '•'))}</b><span>${S.seen[i.id] ? 'в коллекции ✓' : 'не найдена'} · ${SG.RAR[i.r].n}</span></div>`).join('') : '<p>Ничего не найдено</p>'}`; },
    news: i => `<h2>${news()[i] || 'Новость'}</h2><p>Подробности смотри в разделе «Биржа» главного меню игры. Курсы меняются каждые 20 секунд и стремятся к ×1,00.</p>`
  };
  const go = (p, push = true) => {
    const [k, arg] = p.split(':'); page.innerHTML = P[k] ? P[k](arg) : P.home(); url.textContent = 'sg://' + p.replace(':', '/'); page.scrollTop = 0;
    if (push) { hist = hist.slice(0, hi + 1); hist.push(p); hi = hist.length - 1; }
    $$('[data-p]', page).forEach(a => a.onclick = () => go(a.dataset.p));
    const f = $('form', page); if (f) f.onsubmit = e => { e.preventDefault(); const q = $('input', f).value.trim(); if (q) go('search:' + q); };
  };
  $('[data-b=back]', body).onclick = () => { if (hi > 0) go(hist[--hi], false); };
  $('[data-b=fwd]', body).onclick = () => { if (hi < hist.length - 1) go(hist[++hi], false); };
  $('[data-b=home]', body).onclick = () => go('home');
  go('home');
} });

/* ================= ФАЙЛЫ ================= */
A('files', { size: [560, 400], render(body, ctx) {
  const FS = { 'Документы': ['план-захвата-мира.txt', 'readme.txt', 'идеи.txt'], 'Загрузки': ['system-generator.iso', 'обои.png'], 'Изображения': ['скриншот.png', 'кот.png'], 'Музыка': ['трек1.mp3', 'трек2.mp3'], 'Программы': ['slider', 'calc', 'paint', 'mines', 'snake'] };
  body.innerHTML = `<div class="files"><div class="fside">${Object.keys(FS).map((f, i) => `<div class="fsi${i ? '' : ' on'}" data-f="${f}">${SG.ico('folder', 15)} ${f}</div>`).join('')}<div class="fsi" data-trash>${SG.ico('trash', 15)} Корзина</div></div><div class="fmainx"><div class="fpath"></div><div class="flistx"></div></div></div>`;
  const show = f => {
    $$('.fsi', body).forEach(x => x.classList.toggle('on', x.dataset.f === f)); $('.fpath', body).textContent = '/' + f;
    $('.flistx', body).innerHTML = FS[f].map(n => { const app = f === 'Программы' ? n : /\.png/.test(n) ? 'photos' : /\.mp3/.test(n) ? 'music' : /\.txt/.test(n) ? 'notes' : null; return `<div class="ffi" data-app="${app || ''}">${SG.ico(app && f === 'Программы' ? SG.APPS[n].g : /\.png/.test(n) ? 'photo' : /\.mp3/.test(n) ? 'music' : /\.iso/.test(n) ? 'disk' : 'notes', 28)}<span>${f === 'Программы' ? SG.APPS[n].n : n}</span></div>`; }).join('');
    $$('.ffi', body).forEach(x => x.ondblclick = x.onclick = e => { if (e.type === 'click' && e.pointerType === 'mouse' && e.detail < 2) { $$('.ffi', body).forEach(y => y.classList.toggle('sel', y === x)); return; } if (x.dataset.app) ctx.open(x.dataset.app); });
  };
  $$('.fsi[data-f]', body).forEach(x => x.onclick = () => show(x.dataset.f)); $('[data-trash]', body).onclick = () => ctx.open('trash');
  show('Документы');
} });
A('trash', { size: [380, 260], render(body) {
  body.innerHTML = `<div class="trash">${SG.ico('trash', 54)}<b>Корзина пуста</b><span>Удалённых файлов нет. Удалять системы не нужно — их можно продать!</span></div>`;
} });

/* ================= КАЛЕНДАРЬ ================= */
A('calendar', { size: [380, 380], render(body, ctx) {
  let d = new Date(); d.setDate(1);
  const draw = () => {
    const y = d.getFullYear(), m = d.getMonth(), first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate(), today = new Date();
    body.innerHTML = `<div class="cal"><div class="calh"><button data-c="-1">${SG.ico('back', 16)}</button><b>${d.toLocaleDateString('ru-RU', { month: 'long', year: 'numeric' })}</b><button data-c="1">${SG.ico('fwd', 16)}</button></div><div class="calg">${['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'].map(x => `<i>${x}</i>`).join('')}${'<span></span>'.repeat(first)}${Array.from({ length: days }, (_, i) => `<span class="${i + 1 === today.getDate() && m === today.getMonth() && y === today.getFullYear() ? 'td' : ''}">${i + 1}</span>`).join('')}</div><div class="calev">${SG.ico('calendar', 14)} ${SG.wheelLeft() ? 'Колесо удачи через ' + SG.dur(SG.wheelLeft()) : 'Колесо удачи уже доступно!'}</div></div>`;
    $$('[data-c]', body).forEach(b => b.onclick = () => { d.setMonth(d.getMonth() + +b.dataset.c); draw(); });
  };
  draw();
} });

/* ================= ПОГОДА ================= */
A('weather', { size: [400, 400], render(body) {
  const cities = ['Москва', 'Екатеринбург', 'Новосибирск', 'Казань', 'Санкт-Петербург', 'Сочи', 'Владивосток'], r = SG.rngFor('w' + new Date().toDateString());
  const city = cities[Math.floor(r() * cities.length)], conds = [['sun', 'Ясно'], ['weather', 'Переменная облачность'], ['weather', 'Облачно'], ['moon', 'Ясная ночь']];
  const t = Math.round(r() * 35 - 8), c = conds[Math.floor(r() * 3)];
  body.innerHTML = `<div class="wth"><div class="wtc2">${city}</div><div class="wtt2">${t}°</div><div class="wti">${SG.ico(c[0], 40)} ${c[1]}</div><div class="wtd2">${Array.from({ length: 5 }, (_, i) => { const dd = new Date(Date.now() + (i + 1) * 864e5); return `<div><span>${dd.toLocaleDateString('ru-RU', { weekday: 'short' })}</span>${SG.ico(r() > .5 ? 'sun' : 'weather', 20)}<b>${t + Math.round(r() * 8 - 4)}°</b></div>`; }).join('')}</div></div>`;
} });

/* ================= СООБЩЕНИЯ ================= */
A('msgs', { size: [400, 460], render(body, ctx) {
  const S = SG.S, it = ctx.ses.it;
  body.innerHTML = `<div class="chat"><div class="chh">${SG.ico('person', 18)} <b>Система</b><span>в сети</span></div><div class="chl"></div><div class="chq">${['Как заработать?', 'Сколько стоит?', 'Что за биржа?', 'Секрет?'].map(q => `<button>${q}</button>`).join('')}</div><form class="chf"><input placeholder="Сообщение"><button>${SG.ico('fwd', 16)}</button></form></div>`;
  const list = $('.chl', body);
  const add = (t, me) => { const d = document.createElement('div'); d.className = 'chm' + (me ? ' me' : ''); d.textContent = t; list.appendChild(d); list.scrollTop = list.scrollHeight; };
  const reply = q => {
    const s = q.toLowerCase(); let a;
    if (/привет|здравств|hi|hello/.test(s)) a = `Привет, ${S.nick}! Я встроенный помощник ${it.name}.`;
    else if (/зараб|деньг|как/.test(s)) a = 'Открой «Слайдер», попади в центр три раза — получишь джекпот ×1,25. Потом продай систему по высокому курсу.';
    else if (/сколько|стоит|цен/.test(s)) a = ctx.ses.inst.val != null ? `Эта система оценена в ${money(ctx.ses.inst.val)}. Продать сейчас можно за ${money(SG.price(ctx.ses.inst))}.` : `База этой системы ${money(SG.baseVal(ctx.ses.inst))}. Оцени её в «Слайдере».`;
    else if (/бирж|курс/.test(s)) a = `Сейчас курс редкости «${SG.RAR[it.r].n.toLowerCase()}» ×${S.mk.idx[it.r].toFixed(2)}. Если выше 1 — продавать выгодно.`;
    else if (/секрет|код|пасхал/.test(s)) a = 'Говорят, в «Телефоне» есть номер из четырёх цифр… а в главном меню работает один очень старый код с клавиатуры.';
    else if (/слайдер/.test(s)) a = 'Слайдер — это оценщик. Чем реже система, тем быстрее полоска.';
    else a = SG.pick(['Интересно! Расскажи ещё.', 'Я пока учусь отвечать на такое.', 'Попробуй спросить про деньги или биржу.', 'Хм. Лучше открой «Слайдер» :)']);
    setTimeout(() => { add(a); SG.snd.play('notify'); }, 600);
  };
  add(`Добро пожаловать в ${it.name}! Чем помочь?`);
  $$('.chq button', body).forEach(b => b.onclick = () => { add(b.textContent, 1); reply(b.textContent); });
  $('form', body).onsubmit = e => { e.preventDefault(); const i = $('input', body), v = i.value.trim(); if (!v) return; add(v, 1); i.value = ''; reply(v); };
} });

/* ================= ТЕЛЕФОН ================= */
A('phone', { size: [320, 460], render(body, ctx) {
  body.innerHTML = `<div class="dial"><div class="dnum"></div><div class="dpad">${['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map(k => `<button data-k="${k}">${k}</button>`).join('')}</div><div class="drow"><button class="dcall">${SG.ico('phone', 22)}</button><button class="ddel">${SG.ico('back', 18)}</button></div><div class="dmsg"></div></div>`;
  let n = ''; const show = () => $('.dnum', body).textContent = n;
  $$('[data-k]', body).forEach(b => b.onclick = () => { if (n.length < 15) n += b.dataset.k; SG.snd.tone(600 + b.dataset.k.charCodeAt(0) * 9, .12, 'sine', .06); show(); });
  $('.ddel', body).onclick = () => { n = n.slice(0, -1); show(); };
  $('.dcall', body).onclick = async () => {
    if (!n) return; const m = $('.dmsg', body); m.textContent = 'Вызов ' + n + '…'; m.className = 'dmsg on'; SG.snd.play('notify'); await SG.sleep(1300);
    const S = SG.S;
    if (n === '1126') { if (!S.st.call1126) { S.st.call1126 = 1; SG.checkAch(); SG.save(); m.textContent = 'Секретная линия miron1126: «Держи бонус, создатель систем!»'; } else m.textContent = 'Секретная линия: «Бонус уже выдан. Удачи!»'; }
    else if (n === '112' || n === '911' || n === '01' || n === '103') m.textContent = 'Это игра — экстренные службы здесь недоступны.';
    else if (n === '*#06#') m.textContent = 'IMEI: SG-' + ctx.ses.inst.b.replace('.', '') + '-' + ctx.ses.inst.u;
    else if (n === '0') m.textContent = 'Оператор SG Mobile: «Совет: продавайте на пике курса!»';
    else m.textContent = 'Абонент временно недоступен.';
    n = ''; show();
  };
} });
A('contacts', { size: [340, 420], render(body, ctx) {
  const C = [['Админ', '0'], ['Сисадмин Петя', '555-01-01'], ['Служба поддержки SG', '0'], ['Бабушка', '555-12-34'], ['Неизвестный', '1126']];
  body.innerHTML = `<div class="cts">${C.map(c => `<div class="ct"><span class="cta">${c[0][0]}</span><div><b>${c[0]}</b><small>${c[1] === '1126' ? '••••' : c[1]}</small></div><button data-n="${c[1]}">${SG.ico('phone', 16)}</button></div>`).join('')}</div>`;
  $$('[data-n]', body).forEach(b => b.onclick = () => { ctx.open('phone'); });
} });

/* ================= КАМЕРА, ВИДЕО, КАРТЫ ================= */
A('camera', { size: [480, 380], render(body) {
  body.innerHTML = `<div class="cam"><canvas></canvas><div class="camui"><span>Виртуальная камера</span><button class="shut"></button></div></div>`;
  const cv = $('canvas', body), cx = cv.getContext('2d'); let raf, t = 0;
  const f = () => { const w = cv.width = cv.clientWidth / 3 | 0, h = cv.height = cv.clientHeight / 3 | 0; if (w && h) { const im = cx.createImageData(w, h); for (let i = 0; i < im.data.length; i += 4) { const x = i / 4 % w, y = i / 4 / w | 0, v = 128 + 60 * Math.sin(x / 9 + t) * Math.cos(y / 7 - t * .7) + Math.random() * 40; im.data[i] = v * .6; im.data[i + 1] = v * .8; im.data[i + 2] = v; im.data[i + 3] = 255; } cx.putImageData(im, 0, 0); } t += .05; raf = requestAnimationFrame(f); };
  raf = requestAnimationFrame(f);
  $('.shut', body).onclick = () => { SG.snd.play('tick'); SG.snd.noise(.15, .2, 2000); body.classList.add('snap'); setTimeout(() => body.classList.remove('snap'), 300); SG.ui.toast({ title: 'Снимок сохранён', text: 'Шедевр цифрового шума', icon: SG.ico('camera', 24), sound: false }); };
  return () => cancelAnimationFrame(raf);
} });
A('video', { size: [560, 380], render(body, ctx) {
  body.innerHTML = `<div class="vid"><canvas></canvas><div class="vctl"><button class="vpl">${SG.ico('pause', 16)}</button><div class="vbar"><b></b></div><span class="vt">0:00</span></div></div>`;
  const cv = $('canvas', body), cx = cv.getContext('2d'), c1 = SG.rgb(ctx.ses.it.c1), c2 = SG.rgb(ctx.ses.it.c2); let raf, t = 0, play = true;
  const f = () => { const w = cv.width = Math.max(1, cv.clientWidth / 4 | 0), h = cv.height = Math.max(1, cv.clientHeight / 4 | 0); const im = cx.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = (Math.sin(x / 7 + t) + Math.sin(y / 5 + t * 1.3) + Math.sin((x + y) / 9 + t * .7) + 3) / 6, i = (y * w + x) * 4; im.data[i] = c1[0] + (c2[0] - c1[0]) * v; im.data[i + 1] = c1[1] + (c2[1] - c1[1]) * v; im.data[i + 2] = c1[2] + (c2[2] - c1[2]) * v; im.data[i + 3] = 255; } cx.putImageData(im, 0, 0); if (play) t += .04; $('.vbar b', body).style.width = (t * 2 % 100) + '%'; $('.vt', body).textContent = `${Math.floor(t / 30)}:${String(Math.floor(t * 2) % 60).padStart(2, '0')}`; raf = requestAnimationFrame(f); };
  raf = requestAnimationFrame(f);
  $('.vpl', body).onclick = e => { play = !play; e.currentTarget.innerHTML = SG.ico(play ? 'pause' : 'playb', 16); };
  return () => cancelAnimationFrame(raf);
} });
A('maps', { size: [560, 420], render(body, ctx) {
  const r = SG.rngFor('map' + ctx.ses.it.id); let s = '';
  s += `<rect width="600" height="600" fill="#e8e4d8"/>`;
  for (let i = 0; i < 26; i++) s += `<rect x="${r() * 560}" y="${r() * 560}" width="${30 + r() * 80}" height="${30 + r() * 80}" fill="${r() > .8 ? '#b9dca0' : '#d8d2c4'}" rx="3"/>`;
  s += `<path d="M0 ${200 + r() * 200} C 150 ${r() * 600} 400 ${r() * 600} 600 ${200 + r() * 200}" stroke="#9cc8f0" stroke-width="28" fill="none"/>`;
  for (let i = 0; i < 8; i++) s += `<path d="M${r() * 600} 0 L${r() * 600} 600" stroke="#fff" stroke-width="${6 + r() * 6}"/><path d="M0 ${r() * 600} L600 ${r() * 600}" stroke="#fff" stroke-width="${6 + r() * 6}"/>`;
  s += `<path d="M0 300 Q300 ${r() * 600} 600 300" stroke="#f6c343" stroke-width="12" fill="none"/>`;
  body.innerHTML = `<div class="maps"><div class="mapv"><svg viewBox="0 0 600 600" preserveAspectRatio="xMidYMid slice">${s}<g transform="translate(300 300)"><circle r="24" fill="#4285f433"/><circle r="8" fill="#4285f4" stroke="#fff" stroke-width="3"/></g></svg></div><div class="mapz"><button data-z="1">${SG.ico('plus', 16)}</button><button data-z="-1">${SG.ico('minus', 16)}</button></div><div class="maps-s">${SG.ico('search', 14)} Вы здесь · ${esc(ctx.ses.it.name)}</div></div>`;
  let z = 1; $$('[data-z]', body).forEach(b => b.onclick = () => { z = SG.clamp(z + +b.dataset.z * .3, .7, 2.5); $('svg', body).style.transform = `scale(${z})`; });
} });

/* ================= ПОЧТА ================= */
A('mail', { size: [600, 420], render(body, ctx) {
  const S = SG.S, it = ctx.ses.it;
  const M = [['Команда SG', 'Добро пожаловать в ' + it.name, `Привет, ${S.nick}! Спасибо, что выбрал ${it.name}. Не забудь оценить систему в «Слайдере» — от этого зависит цена.`],
    ['Биржа SG', 'Сводка курсов', SG.ORDER.map(r => `${SG.RAR[r].n}: ×${S.mk.idx[r].toFixed(2)}`).join(' · ')],
    ['Достижения', `Открыто достижений: ${Object.keys(S.ach).length} из ${SG.ACH.length}`, 'Загляни в раздел «Достижения» главного меню: там прогресс по каждому.'],
    ['Неизвестный', 'Re: секрет', 'Я знаю номер. Четыре цифры. Как год рождения сразу двух легенд… шучу. Просто попробуй 1126.']];
  body.innerHTML = `<div class="mail"><div class="mll">${M.map((m, i) => `<div class="mli2${i ? '' : ' on'}" data-i="${i}"><b>${esc(m[0])}</b><span>${esc(m[1])}</span></div>`).join('')}</div><div class="mlr"></div></div>`;
  const show = i => { $$('.mli2', body).forEach((x, j) => x.classList.toggle('on', i === j)); $('.mlr', body).innerHTML = `<h3>${esc(M[i][1])}</h3><small>от: ${esc(M[i][0])}</small><p>${esc(M[i][2])}</p>`; body.classList.add('reading'); };
  $$('.mli2', body).forEach(x => x.onclick = () => show(+x.dataset.i)); $('.mlr', body).onclick = () => body.classList.remove('reading');
  show(0); body.classList.remove('reading');
} });

/* ================= МАГАЗИН (улучшения) ================= */
A('store', { size: [520, 440], render(body, ctx) {
  const draw = () => {
    const S = SG.S;
    body.innerHTML = `<div class="store"><div class="sth">${SG.ico('bag', 18)} Магазин улучшений · <b>${money(S.money)}</b></div>${SG.UPG.map(u => { const c = SG.upCost(u.id); return `<div class="sti"><span class="stic">${SG.ico(u.g, 20)}</span><div><b>${u.n} <small>${S.up[u.id]}/${u.max}</small></b><span>${u.d}</span></div>${c == null ? '<em>макс.</em>' : `<button data-u="${u.id}" ${S.money < c ? 'disabled' : ''}>${money(c)}</button>`}</div>`; }).join('')}</div>`;
    $$('[data-u]', body).forEach(b => b.onclick = () => { if (SG.buyUp(b.dataset.u)) { SG.snd.play('buy'); draw(); } });
  };
  draw();
} });

})(window.SG);
