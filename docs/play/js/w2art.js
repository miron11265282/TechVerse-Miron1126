/* miron1126 TechVerse — мир 2: рисованные модели устройств. Каждая форма — своя SVG-модель,
 * цвета берутся из бренда и слегка отличаются у каждой модели. Эмблемы — собственные (буквы в значке). */
'use strict';
(function (SG) {
const W2 = SG.W2;
let uid = 0;
const hue = (it, c, d = 18) => SG.hueShift(c, (SG.hash(it.name) % (d * 2)) - d);
const lum = c => SG.lum(c);
// эмблема бренда: своя, не логотип
W2.badge = (it, x, y, s = 10, dark) => { const b = W2.BRAND[it.brand], fg = dark ? '#fff' : b.c[1];
  return `<g transform="translate(${x} ${y})"><rect x="${-s * .9}" y="${-s * .55}" width="${s * 1.8}" height="${s * 1.1}" rx="${s * .3}" fill="none" stroke="${fg}" stroke-width=".7" opacity=".85"/><text x="0" y="${s * .2}" text-anchor="middle" font-family="Segoe UI,Arial" font-weight="800" font-size="${s * (b.m.length > 1 ? .55 : .75)}" fill="${fg}">${b.m}</text></g>`; };
const keypad = (x, y, w, h, col, txt = '#ddd', rows = 4, cols = 3) => { let s = ''; const kw = w / cols, kh = h / rows;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) s += `<rect x="${x + c * kw + kw * .1}" y="${y + r * kh + kh * .12}" width="${kw * .8}" height="${kh * .76}" rx="${Math.min(kw, kh) * .25}" fill="${col}"/>`;
  return s; };
const qwerty = (x, y, w, h, col) => { let s = ''; for (let r = 0; r < 4; r++) for (let c = 0; c < 10; c++) s += `<rect x="${x + c * w / 10 + .3}" y="${y + r * h / 4 + .3}" width="${w / 10 - .8}" height="${h / 4 - .8}" rx="1" fill="${col}"/>`; return s; };
const lcd = (it, x, y, w, h) => { const y0 = it.year; const fill = y0 < 1995 ? '#9cb87a' : y0 < 2002 ? '#a8c890' : y0 < 2007 ? '#3a5a9a' : '#0a1020';
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.5" fill="${fill}" stroke="#0006" stroke-width=".8"/>${y0 < 2002 ? `<rect x="${x + 3}" y="${y + 3}" width="${w * .5}" height="2" fill="#2a3a1a" opacity=".6"/><rect x="${x + 3}" y="${y + 7}" width="${w * .35}" height="2" fill="#2a3a1a" opacity=".5"/>` : `<rect x="${x}" y="${y}" width="${w}" height="${h * .35}" fill="#ffffff10"/>`}`; };

W2.draw = (it, o = {}) => {
  const B = W2.BRAND[it.brand], id = 'w' + (++uid), y = it.year, old = y < 1930;
  let body = hue(it, B.c[0], 10), acc = hue(it, B.c[1]);
  if (old && ['wall', 'candle'].includes(it.form)) body = it.form === 'wall' ? '#6a3a1a' : '#1a1a1a';
  if (it.brand === 'apple' && y >= 2016) body = ['#2a2a2e', '#d8d0c8', '#e8e8ec', '#3a4a5a', '#c8a8c8'][SG.hash(it.name) % 5];
  if (it.brand === 'nothing') body = '#e8e8e8';
  const dk = lum(body) < .5, hi = SG.light(body, .25), lo = SG.dark(body, .35);
  const grad = `<linearGradient id="${id}b" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${hi}"/><stop offset=".55" stop-color="${body}"/><stop offset="1" stop-color="${lo}"/></linearGradient>`;
  const B_ = `url(#${id}b)`, keyc = dk ? SG.light(body, .18) : SG.dark(body, .12);
  let g = '', scr = null;
  switch (it.form) {
    case 'wall':
      g = `<rect x="28" y="14" width="64" height="104" rx="4" fill="${B_}" stroke="${lo}"/><circle cx="46" cy="30" r="7" fill="#c8a050"/><circle cx="74" cy="30" r="7" fill="#c8a050"/><rect x="46" y="56" width="28" height="28" rx="3" fill="${SG.dark(body, .2)}"/><circle cx="60" cy="96" r="5" fill="#222"/><path d="M60 96v14" stroke="#222" stroke-width="3"/>
        <path d="M92 50h8v28" stroke="#444" stroke-width="3" fill="none"/><circle cx="100" cy="82" r="5" fill="#333"/><rect x="18" y="40" width="10" height="30" rx="4" fill="#1a1a1a"/><path d="M23 70q-6 30 18 50" stroke="#222" stroke-width="1.5" fill="none"/>`; break;
    case 'candle':
      g = `<ellipse cx="60" cy="140" rx="24" ry="6" fill="${lo}"/><rect x="54" y="40" width="12" height="100" fill="${B_}"/><ellipse cx="60" cy="38" rx="13" ry="8" fill="${body}" stroke="${lo}"/><ellipse cx="60" cy="36" rx="7" ry="4" fill="#111"/>
        ${y >= 1919 ? `<circle cx="60" cy="128" r="11" fill="#e8e0c8" stroke="${lo}"/><circle cx="60" cy="128" r="4" fill="${body}"/>` : ''}<path d="M66 60h14v6" stroke="#222" stroke-width="2.5" fill="none"/><rect x="80" y="56" width="10" height="34" rx="4" fill="#111"/><path d="M85 90q4 40-20 50" stroke="#222" stroke-width="1.5" fill="none"/>`; break;
    case 'rotary': {
      const cob = /кобра|ericofon/i.test(it.name);
      if (cob) { g = `<path d="M42 140q-6-30 8-60q4-30 4-50q0-10 10-10q10 0 10 14q0 50-6 70q14 4 18 36z" fill="${B_}" stroke="${lo}"/><circle cx="60" cy="126" r="12" fill="${SG.dark(body, .25)}"/>${[...Array(10)].map((_, i) => `<circle cx="${60 + Math.cos(i / 10 * 6.28 - 1.2) * 8}" cy="${126 + Math.sin(i / 10 * 6.28 - 1.2) * 8}" r="1.6" fill="#ddd"/>`).join('')}`; break; }
      g = `<path d="M22 132l10-58q2-8 28-8t28 8l10 58z" fill="${B_}" stroke="${lo}"/><rect x="18" y="128" width="84" height="10" rx="4" fill="${lo}"/>
        <circle cx="60" cy="102" r="22" fill="${dk ? '#e8e4d8' : '#2a2a2a'}" stroke="${lo}"/>${[...Array(10)].map((_, i) => { const a = -2.3 + i * .48; return `<circle cx="${60 + Math.cos(a) * 15}" cy="${102 + Math.sin(a) * 15}" r="3.6" fill="${body}" stroke="${lo}" stroke-width=".6"/>`; }).join('')}<circle cx="60" cy="102" r="6.5" fill="${acc}"/>
        <path d="M24 66q0-22 14-24h44q14 2 14 24" fill="${B_}" stroke="${lo}" stroke-width="1.2"/><rect x="18" y="58" width="22" height="16" rx="7" fill="${B_}"/><rect x="80" y="58" width="22" height="16" rx="7" fill="${B_}"/>`; break; }
    case 'push':
      g = `<path d="M18 134l8-56q2-8 34-8t34 8l8 56z" fill="${B_}" stroke="${lo}"/><rect x="38" y="84" width="44" height="44" rx="4" fill="${SG.dark(body, .15)}"/>${keypad(40, 86, 40, 40, dk ? '#e8e8e8' : '#333')}
        ${y >= 1985 ? `<rect x="30" y="90" width="6" height="30" rx="2" fill="${acc}"/>` : ''}<path d="M20 70q0-20 14-22h52q14 2 14 22" fill="${B_}" stroke="${lo}"/><rect x="14" y="62" width="22" height="14" rx="6" fill="${B_}"/><rect x="84" y="62" width="22" height="14" rx="6" fill="${B_}"/>`; break;
    case 'cordless':
      g = `<rect x="22" y="112" width="76" height="26" rx="8" fill="${B_}" stroke="${lo}"/><rect x="66" y="118" width="22" height="6" rx="3" fill="${acc}"/><rect x="40" y="14" width="34" height="112" rx="10" fill="${B_}" stroke="${lo}"/>${y < 2000 ? `<rect x="62" y="2" width="5" height="16" rx="2" fill="${lo}"/>` : ''}
        ${lcd(it, 45, 26, 24, 18)}${keypad(45, 52, 24, 44, keyc)}`; scr = { x: 45, y: 26, w: 24, h: 18 }; break;
    case 'pay':
      g = `<rect x="22" y="6" width="76" height="140" rx="5" fill="${B_}" stroke="${lo}"/><rect x="30" y="16" width="60" height="18" rx="2" fill="#111"/><text x="60" y="29" text-anchor="middle" font-size="9" fill="#eee" font-family="Arial">ТЕЛЕФОН</text>
        ${y < 1965 ? `<circle cx="60" cy="70" r="18" fill="#ddd"/><circle cx="60" cy="70" r="6" fill="${body}"/>` : `<rect x="42" y="52" width="36" height="40" rx="3" fill="#222"/>${keypad(44, 54, 32, 36, '#bbb')}`}<rect x="40" y="100" width="40" height="8" rx="2" fill="#111"/><rect x="88" y="44" width="8" height="40" rx="3" fill="#111"/><path d="M92 84q8 30-8 50" stroke="#333" stroke-width="3" fill="none"/>`; break;
    case 'video':
      g = `<ellipse cx="60" cy="58" rx="40" ry="44" fill="${B_}" stroke="${lo}"/><rect x="34" y="36" width="52" height="40" rx="6" fill="#0a1a10"/><rect x="38" y="40" width="44" height="32" rx="4" fill="#3a6a4a" opacity=".7"/><circle cx="60" cy="90" r="3" fill="#111"/><rect x="50" y="100" width="20" height="30" fill="${lo}"/><ellipse cx="60" cy="134" rx="30" ry="8" fill="${body}"/>`; scr = { x: 38, y: 40, w: 44, h: 32 }; break;
    case 'car':
      g = `<rect x="14" y="70" width="92" height="56" rx="6" fill="${B_}" stroke="${lo}"/><rect x="22" y="78" width="34" height="12" rx="2" fill="#c84a2a" opacity=".8"/>${keypad(64, 76, 36, 44, keyc)}<rect x="22" y="40" width="28" height="80" rx="10" fill="${SG.dark(body, .2)}" transform="rotate(-14 36 80)"/><path d="M100 70V8" stroke="#333" stroke-width="3"/><path d="M36 126q0 14 30 16" stroke="#222" stroke-width="2" fill="none"/>`; break;
    case 'brick':
      g = `<rect x="40" y="2" width="9" height="36" rx="3" fill="#222"/><rect x="34" y="30" width="52" height="124" rx="8" fill="${B_}" stroke="${lo}"/><rect x="42" y="42" width="36" height="12" rx="2" fill="#1a0a0a"/><text x="60" y="51" text-anchor="middle" font-size="8" fill="#ff3a2a" font-family="monospace">5551126</text>
        ${keypad(42, 64, 36, 72, keyc, '#eee', 6, 3)}<rect x="48" y="140" width="24" height="6" rx="2" fill="${lo}"/>`; scr = null; break;
    case 'pager':
      g = `<rect x="20" y="52" width="80" height="52" rx="10" fill="${B_}" stroke="${lo}"/>${lcd(it, 30, 62, 60, 20)}<rect x="30" y="88" width="14" height="8" rx="3" fill="${acc}"/><rect x="50" y="88" width="14" height="8" rx="3" fill="${keyc}"/><rect x="76" y="40" width="16" height="14" rx="3" fill="${lo}"/>`; scr = { x: 30, y: 62, w: 60, h: 20 }; break;
    case 'sat':
      g = `<rect x="70" y="0" width="14" height="52" rx="6" fill="#333"/><rect x="34" y="40" width="54" height="112" rx="10" fill="${B_}" stroke="${lo}"/>${lcd(it, 42, 50, 38, 24)}${keypad(42, 82, 38, 60, keyc)}`; scr = { x: 42, y: 50, w: 38, h: 24 }; break;
    case 'bar': {
      const tall = y < 2000 ? 1 : 0, w = y < 1998 ? 44 : 40, x = 60 - w / 2;
      g = `${y < 2000 ? `<rect x="${x + w - 12}" y="2" width="6" height="20" rx="2" fill="#222"/>` : ''}<rect x="${x}" y="${tall ? 16 : 14}" width="${w}" height="${tall ? 136 : 130}" rx="${y < 2003 ? 10 : 8}" fill="${B_}" stroke="${lo}"/>
        <rect x="${x + 6}" y="28" width="${w - 12}" height="34" rx="2" fill="${SG.dark(body, .25)}"/>${lcd(it, x + 8, 30, w - 16, 28)}
        <ellipse cx="60" cy="74" rx="${w * .3}" ry="6" fill="${keyc}"/>${keypad(x + 5, 84, w - 10, 58, keyc)}`; scr = { x: x + 8, y: 30, w: w - 16, h: 28 }; break; }
    case 'flip':
      g = `<rect x="38" y="6" width="44" height="72" rx="8" fill="${B_}" stroke="${lo}"/>${lcd(it, 44, 14, 32, 40)}<rect x="52" y="60" width="16" height="3" rx="1.5" fill="#111"/>
        <rect x="38" y="80" width="44" height="74" rx="8" fill="${B_}" stroke="${lo}"/><rect x="40" y="76" width="40" height="7" rx="3" fill="${lo}"/>${keypad(43, 92, 34, 54, keyc)}`; scr = { x: 44, y: 14, w: 32, h: 40 }; break;
    case 'slider':
      g = `<rect x="38" y="50" width="44" height="100" rx="8" fill="${SG.dark(body, .2)}" stroke="${lo}"/>${keypad(42, 106, 36, 40, keyc)}<rect x="38" y="6" width="44" height="98" rx="8" fill="${B_}" stroke="${lo}"/>${lcd(it, 43, 16, 34, 54)}<ellipse cx="60" cy="86" rx="11" ry="6" fill="${keyc}"/>`; scr = { x: 43, y: 16, w: 34, h: 54 }; break;
    case 'swivel':
      g = `<rect x="38" y="40" width="44" height="110" rx="8" fill="${SG.dark(body, .2)}" stroke="${lo}"/>${keypad(43, 90, 34, 52, keyc)}<g transform="rotate(-24 50 46)"><rect x="34" y="8" width="48" height="76" rx="8" fill="${B_}" stroke="${lo}"/>${lcd(it, 40, 16, 36, 54)}</g><circle cx="50" cy="46" r="4" fill="${acc}"/>`; scr = null; break;
    case 'qwerty': {
      const wide = /communicator|9000|9210|e7|n900|n97|x1|passport/i.test(it.name);
      if (wide) { g = `<rect x="12" y="24" width="96" height="110" rx="8" fill="${B_}" stroke="${lo}"/>${lcd(it, 20, 32, 80, 50)}${qwerty(18, 92, 84, 36, keyc)}`; scr = { x: 20, y: 32, w: 80, h: 50 }; }
      else { g = `<rect x="30" y="8" width="60" height="140" rx="10" fill="${B_}" stroke="${lo}"/>${lcd(it, 36, 18, 48, 50)}<rect x="48" y="74" width="24" height="10" rx="5" fill="${keyc}"/>${qwerty(34, 92, 52, 48, keyc)}`; scr = { x: 36, y: 18, w: 48, h: 50 }; }
      break; }
    case 'pda':
      g = `<rect x="28" y="8" width="64" height="140" rx="9" fill="${B_}" stroke="${lo}"/>${lcd(it, 34, 18, 52, 90)}<circle cx="60" cy="126" r="9" fill="${keyc}"/><rect x="38" y="120" width="10" height="12" rx="3" fill="${keyc}"/><rect x="72" y="120" width="10" height="12" rx="3" fill="${keyc}"/>
        <path d="M100 14l4 120" stroke="#888" stroke-width="3" stroke-linecap="round"/><path d="M104 134l1 8" stroke="#555" stroke-width="2"/>`; scr = { x: 34, y: 18, w: 52, h: 90 }; break;
    case 'fold':
      g = `<rect x="6" y="18" width="54" height="120" rx="7" fill="${B_}" stroke="${lo}"/><rect x="60" y="18" width="54" height="120" rx="7" fill="${B_}" stroke="${lo}"/><rect x="10" y="22" width="100" height="112" rx="4" fill="url(#${id}s)"/><path d="M60 22v112" stroke="#ffffff18"/><circle cx="104" cy="28" r="2" fill="#222"/>`; scr = { x: 10, y: 22, w: 100, h: 112 }; break;
    case 'clam':
      g = `<rect x="34" y="6" width="52" height="146" rx="12" fill="${B_}" stroke="${lo}"/><rect x="38" y="10" width="44" height="138" rx="8" fill="url(#${id}s)"/><path d="M38 79h44" stroke="#ffffff22"/><circle cx="60" cy="16" r="1.8" fill="#222"/>`; scr = { x: 38, y: 10, w: 44, h: 138 }; break;
    default: { // touch
      const homeBtn = y < 2017, notch = y >= 2017 && y < 2020 && it.brand === 'apple', island = it.brand === 'apple' && y >= 2022, r = y < 2013 ? 10 : 12;
      const w = y < 2011 ? 54 : y < 2015 ? 56 : 60, h = y < 2011 ? 112 : y < 2015 ? 120 : 132, x = 60 - w / 2, top = (160 - h) / 2;
      const sx = x + 4, sy = top + (homeBtn ? 14 : 4), sw = w - 8, sh = h - (homeBtn ? 28 : 8);
      g = `<rect x="${x}" y="${top}" width="${w}" height="${h}" rx="${r}" fill="${B_}" stroke="${lo}"/><rect x="${sx}" y="${sy}" width="${sw}" height="${sh}" rx="${homeBtn ? 2 : r - 3}" fill="url(#${id}s)"/>
        ${homeBtn ? `<circle cx="60" cy="${top + h - 7}" r="4.5" fill="none" stroke="${dk ? '#666' : '#999'}" stroke-width="1.2"/><rect x="54" y="${top + 6}" width="12" height="2" rx="1" fill="#333"/>` : notch ? `<rect x="49" y="${sy}" width="22" height="5" rx="2.5" fill="#000"/>` : island ? `<rect x="52" y="${sy + 3}" width="16" height="4.5" rx="2.2" fill="#000"/>` : `<circle cx="60" cy="${sy + 5}" r="2" fill="#000"/>`}`;
      scr = { x: sx, y: sy, w: sw, h: sh };
    }
  }
  // экранная заставка (выключенное состояние — блик)
  const glare = scr ? `<rect x="${scr.x}" y="${scr.y}" width="${scr.w}" height="${scr.h}" fill="url(#${id}g)" pointer-events="none"/>` : '';
  const bdg = ['touch', 'fold', 'clam', 'bar', 'flip', 'slider', 'pda', 'qwerty', 'cordless', 'brick'].includes(it.form) && scr ? W2.badge(it, 60, Math.min(156, scr.y + scr.h + (it.form === 'touch' && it.year < 2017 ? 7 : 0) + 6) > 150 ? scr.y - 5 : scr.y + scr.h + 7, 5, dk) : '';
  const svg = `<svg class="dev f-${it.form}" viewBox="0 0 120 160" xmlns="http://www.w3.org/2000/svg"><defs>${grad}<radialGradient id="${id}s" cx=".3" cy=".2" r="1.1"><stop offset="0" stop-color="${SG.dark(acc, .35)}"/><stop offset=".6" stop-color="${SG.dark(acc, .8)}"/><stop offset="1" stop-color="#05050a"/></radialGradient><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>${g}${glare}${it.form === 'touch' || it.form === 'fold' || it.form === 'clam' ? '' : bdg}${o.ed === 'proto' ? '<text x="60" y="158" text-anchor="middle" font-size="7" fill="#ff2d6f" font-family="Arial" font-weight="800">PROTOTYPE</text>' : ''}</svg>`;
  return o.withScreen ? { svg, scr } : svg;
};
})(window.SG);
