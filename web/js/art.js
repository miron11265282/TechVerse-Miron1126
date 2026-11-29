/* miron1126 TechVerse — графика: иконки, эмблемы систем, обои, кейсы.
 * Всё нарисовано с нуля: эмблемы — генеративные, без логотипов производителей. */
'use strict';
(function (SG) {

/* ================= иконки (24×24, контурный стиль) ================= */
const G = SG.GLYPHS = {
  slider: '<rect x="3" y="9.5" width="18" height="5" rx="2.5"/><path d="M12 4.5v15" stroke-width="2.8"/>',
  folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.8 3.2 2.8 14.8 0 18M12 3c-2.8 3.2-2.8 14.8 0 18"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3.5 6.5 12 13l8.5-6.5"/>',
  music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
  photo: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="9.5" r="1.8"/><path d="M21 16l-5-5-9 9"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/>',
  notes: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 12h6M9 16h6"/>',
  map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><circle cx="12" cy="12" r="6.6"/><path d="M12 2.6v2.8M12 18.6v2.8M2.6 12h2.8M18.6 12h2.8M5.4 5.4l2 2M16.6 16.6l2 2M5.4 18.6l2-2M16.6 7.4l2-2"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5h.01M8.5 18h.01M12 18h.01M15.5 18h.01" stroke-width="2.6"/>',
  weather: '<circle cx="9" cy="9" r="3.5"/><path d="M9 2.5V4M3.5 9H2M4.4 4.4l1 1M13.6 4.4l-1 1"/><path d="M8 20h9a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.5 1.5A3 3 0 0 0 8 20z"/>',
  chat: '<path d="M4 5h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H9l-5 4v-4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',
  phone: '<path d="M5 3h3l2 5-2.5 1.5a11 11 0 0 0 5 5L14 12l5 2v3a2 2 0 0 1-2 2A15 15 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  bag: '<path d="M5 8h14l-1 13H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  term: '<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M6.5 9l3 3-3 3M11.5 15h6"/>',
  play: '<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M10 9v6l5-3z" fill="currentColor"/>',
  brush: '<path d="M19 3l2 2-9 9-3-3z"/><path d="M8.5 13.5c-2 0-3.5 1.5-3.5 3.5 0 1-.5 2-2 2.5 2 1.5 6 1 7.5-1 1-1.5.5-3.5-2-5z"/>',
  mine: '<circle cx="12" cy="13" r="6"/><path d="M12 4v3M12 19v2M4 13H2M22 13h-2M6.3 7.3l1.4 1.4M17.7 7.3l-1.4 1.4"/><circle cx="10" cy="11" r="1.2" fill="currentColor"/>',
  snake: '<path d="M4 18c3 0 3-4 6-4s3 4 6 4 4-3 4-6-2-6-6-6H9"/><circle cx="8" cy="6" r="1.6" fill="currentColor"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/><path d="M10 11v6M14 11v6"/>',
  monitor: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M9 20h6M12 16v4"/>',
  power: '<path d="M12 3v8"/><path d="M6.3 6.8a8 8 0 1 0 11.4 0"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/>',
  wifi: '<path d="M2.5 9a14 14 0 0 1 19 0M5.5 12.5a9.5 9.5 0 0 1 13 0M8.5 16a5 5 0 0 1 7 0"/><circle cx="12" cy="19.2" r="1" fill="currentColor"/>',
  battery: '<rect x="2" y="7" width="18" height="10" rx="2"/><path d="M22 10v4"/><rect x="4" y="9" width="11" height="6" fill="currentColor" stroke="none"/>',
  signal: '<path d="M4 20v-3M9 20v-6M14 20v-9M19 20V5" stroke-width="2.6"/>',
  plane: '<path d="M21 15l-8-4V5a1.5 1.5 0 0 0-3 0v6l-8 4v2l8-2v4l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-4l8 2z" fill="currentColor" stroke="none"/>',
  flash: '<path d="M8 2h8v4l-2 3v13h-4V9L8 6z"/>',
  rotate: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  vol: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M17 9l5 6M22 9l-5 6"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  home: '<path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  fwd: '<path d="M9 5l7 7-7 7"/>',
  dots: '<path d="M5 5h.01M12 5h.01M19 5h.01M5 12h.01M12 12h.01M19 12h.01M5 19h.01M12 19h.01M19 19h.01" stroke-width="3.4"/>',
  more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.4"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M4 12.5l5 5L20 6.5"/>',
  box: '<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  inv: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
  question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.6 2.6 0 0 1 5 .8c0 1.8-2.5 2.2-2.5 4M12 17.5v.01"/>',
  gem: '<path d="M6 4h12l4 5-10 12L2 9z"/><path d="M2 9h20M9 4l3 17M15 4l-3 17"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
  fire: '<path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 .3 2 1.3 3 2.5 3-1-3 0-5.5 0-8z"/>',
  coin: '<circle cx="12" cy="12" r="9"/><path d="M14.8 9a3 3 0 0 0-2.8-1.5c-1.6 0-2.8.9-2.8 2.1 0 2.8 5.8 1.5 5.8 4.4 0 1.2-1.3 2.1-3 2.1A3.2 3.2 0 0 1 9 14.6M12 6v1.5M12 16.5V18"/>',
  chart: '<path d="M3 20h18"/><path d="M5 16l4-5 4 3 6-8"/>',
  contract: '<path d="M6 3h9l4 4v14H6z"/><path d="M9 15c1.5-2 2.5 1 4-1s2 1 3 0M9 10h6"/>',
  wheel: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2"/><path d="M12 3v7M12 14v7M3 12h7M14 12h7M5.6 5.6l5 5M13.4 13.4l5 5M5.6 18.4l5-5M13.4 10.6l5-5"/>',
  up: '<path d="M12 20V5M6 11l6-6 6 6"/>',
  level: '<path d="M4 20h4v-6H4zM10 20h4V9h-4zM16 20h4V4h-4z"/>',
  snail: '<path d="M3 18h12a5 5 0 1 0-5-5v5"/><circle cx="15" cy="13" r="2"/><path d="M17 8l1-3M19 9l2-2"/>',
  magnet: '<path d="M5 4h4v7a3 3 0 0 0 6 0V4h4v7a7 7 0 0 1-14 0z"/><path d="M5 8h4M15 8h4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  clover: '<circle cx="9" cy="9" r="3.4"/><circle cx="15" cy="9" r="3.4"/><circle cx="9" cy="15" r="3.4"/><circle cx="15" cy="15" r="3.4"/><path d="M13 13l6 8"/>',
  bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="1.5"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/><rect x="9.5" y="9.5" width="5" height="5"/>',
  tablet: '<rect x="5" y="2.5" width="14" height="19" rx="2"/><path d="M11 18.5h2"/>',
  floppy: '<path d="M4 3h13l3 3v15H4z"/><path d="M7 3v6h9V3M7 21v-7h10v7"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M4 20h16"/>',
  upload: '<path d="M12 15V3M7 8l5-5 5 5M4 20h16"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
  tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8" r="1.5"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  sparkle: '<path d="M12 2l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',
  pin: '<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  disk: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M7 14h.01M11 14h6" stroke-width="2.2"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  pause: '<path d="M8 5v14M16 5v14" stroke-width="3"/>',
  playb: '<path d="M7 4v16l13-8z" fill="currentColor"/>',
  next: '<path d="M5 4v16l10-8zM18 4v16" fill="currentColor"/>',
  prev: '<path d="M19 4v16L9 12zM6 4v16" fill="currentColor"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  sell: '<path d="M3 12V4h8l10 10-8 8z"/><path d="M8 8h.01" stroke-width="3"/>',
  dice: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 8h.01M16 8h.01M12 12h.01M8 16h.01M16 16h.01" stroke-width="3"/>',
  shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  cart: '<path d="M3 4h2l2.5 11h11l2-8H6.5"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
  layers: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  keyboard: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10" stroke-width="2.2"/>',
  tv: '<rect x="3" y="5" width="18" height="12" rx="1.5"/><path d="M8 21h8"/>',
  watch: '<rect x="6" y="6" width="12" height="12" rx="3"/><path d="M9 6V2h6v4M9 18v4h6v-4M12 9.5V12l1.5 1.5"/>'
};
SG.ico = (n, size = 24, cls = '') => `<svg class="ico ${cls}" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${G[n] || G.question}</g></svg>`;
// значок приложения в стиле системы
SG.appIcon = (id, style = 'flat', shape = 'rsq', label = true) => {
  const a = SG.APPS[id] || { n: id, g: 'question', c: '#555' };
  return `<div class="aicon st-${style} sh-${shape}${id === 'slider' ? ' money' : ''}" style="--ac:${a.c}"><span class="aig">${SG.ico(a.g, 24)}</span></div>${label ? `<span class="alab">${a.n}</span>` : ''}`;
};

/* ================= эмблемы систем ================= */
const EC = {};
const W = (s, o = '') => `<g ${o}>${s}</g>`;
function pattern(it, r) {
  const retro = it.year < 1996;
  const kinds = retro ? ['pix', 'grid', 'dots', 'stripes', 'pix'] : ['rings', 'stripes', 'grid', 'dots', 'tri', 'waves', 'blobs', 'rays', 'hex'];
  const k = kinds[Math.floor(r() * kinds.length)];
  let s = '';
  if (k === 'rings') { const cx = 20 + r() * 80, cy = 20 + r() * 80; for (let i = 1; i < 9; i++) s += `<circle cx="${cx | 0}" cy="${cy | 0}" r="${i * 11}" fill="none" stroke="#fff" stroke-width="2" opacity="${.22 - i * .018}"/>`; }
  if (k === 'stripes') { const a = r() > .5 ? 1 : -1; for (let i = -6; i < 14; i++) s += `<path d="M${i * 12} 0 l${a * 120} 120" stroke="#fff" stroke-width="${3 + (i % 3)}" opacity=".1"/>`; }
  if (k === 'grid') { for (let i = 8; i < 120; i += 12) s += `<path d="M${i} 0V120M0 ${i}H120" stroke="#fff" stroke-width="1" opacity=".14"/>`; }
  if (k === 'dots') { for (let y = 14; y < 120; y += 10) for (let x = 14; x < 120; x += 10) s += `<circle cx="${x}" cy="${y}" r="${1 + r() * 1.6}" fill="#fff" opacity="${.08 + r() * .14}"/>`; }
  if (k === 'tri') { for (let i = 0; i < 14; i++) { const x = r() * 120, y = r() * 120, z = 14 + r() * 30; s += `<path d="M${x} ${y}l${z} ${z * .3}l${-z * .4} ${z}z" fill="#fff" opacity="${.05 + r() * .14}"/>`; } }
  if (k === 'waves') { for (let i = 0; i < 6; i++) { const y = 20 + i * 18, a = 6 + r() * 8; s += `<path d="M0 ${y} Q30 ${y - a} 60 ${y} T120 ${y}" fill="none" stroke="#fff" stroke-width="2.5" opacity=".14"/>`; } }
  if (k === 'blobs') { for (let i = 0; i < 4; i++) s += `<circle cx="${r() * 120 | 0}" cy="${r() * 120 | 0}" r="${18 + r() * 34 | 0}" fill="#fff" opacity="${.06 + r() * .1}"/>`; }
  if (k === 'rays') { const cx = r() > .5 ? 0 : 120, cy = r() > .5 ? 0 : 120; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; s += `<path d="M${cx} ${cy}L${cx + Math.cos(a) * 200} ${cy + Math.sin(a) * 200}L${cx + Math.cos(a + .12) * 200} ${cy + Math.sin(a + .12) * 200}z" fill="#fff" opacity=".07"/>`; } }
  if (k === 'hex') { for (let y = 0; y < 130; y += 17) for (let x = (y / 17 % 2) * 10; x < 130; x += 20) s += `<path d="M${x} ${y - 9}l8 4.5v9l-8 4.5-8-4.5v-9z" fill="none" stroke="#fff" stroke-width="1.2" opacity="${.08 + r() * .1}"/>`; }
  if (k === 'pix') { for (let y = 8; y < 112; y += 8) for (let x = 8; x < 112; x += 8) if (r() < .22) s += `<rect x="${x}" y="${y}" width="8" height="8" fill="#fff" opacity="${.06 + r() * .12}"/>`; }
  return s;
}
function hint(it, x, y, w, h, r) {
  const s = it.skin, p = s.p, L = (a, b, c, d, o = .85, rx = 1) => `<rect x="${a}" y="${b}" width="${c}" height="${d}" rx="${rx}" fill="#fff" opacity="${o}"/>`;
  let o = '';
  if (p === 'tty') { o += L(x + 3, y + 4, w * .5, 2.4) + L(x + 3, y + 9, w * .7, 2.4, .6) + L(x + 3, y + 14, w * .35, 2.4, .6) + L(x + 3, y + 19, 4, 3, 1, 0); }
  else if (p === 'progman') { o += L(x + 3, y + 3, w * .55, h * .5, .35) + L(x + 3, y + 3, w * .55, 3, .9, 0) + L(x + w * .35, y + h * .38, w * .58, h * .5, .5) + L(x + w * .35, y + h * .38, w * .58, 3, .95, 0); }
  else if (p === 'taskbar') { o += L(x, y + h - 4, w, 4, .85, 0) + L(x + 1, y + h - 3.4, s.center ? 0 : 7, 2.8, 1, 1) + L(x + 3, y + 3, 5, 4, .7) + L(x + 3, y + 10, 5, 4, .7); if (s.center) o += L(x + w / 2 - 8, y + h - 3.4, 16, 2.8, 1, 1); }
  else if (p === 'metro' || p === 'wp') { o += L(x + 3, y + 3, w * .55, h * .38, .9) + L(x + 4 + w * .55, y + 3, w * .3, h * .38, .6) + L(x + 3, y + 5 + h * .38, w * .3, h * .38, .55) + L(x + 4 + w * .3, y + 5 + h * .38, w * .55, h * .38, .8); }
  else if (p === 'menubar') { o += L(x, y, w, 3, .9, 0); if (s.dock && s.dock !== 'none') o += s.dock === 'next' ? L(x + w - 6, y + 6, 4, h - 10, .8) : L(x + w * .25, y + h - 6, w * .5, 4, .85, 2); o += L(x + w - 8, y + 7, 5, 4, .7); }
  else if (p === 'panels') { const pn = s.pn || ''; if (/top:/.test(pn)) o += L(x, y, w, 3.4, .9, 0); if (/bottom:/.test(pn)) o += L(x, y + h - 4, w, 4, .9, 0); if (/right:/.test(pn)) o += L(x + w - 4, y, 4, h, .8, 0); if (/tr:/.test(pn)) o += L(x + w - 14, y, 14, 7, .9, 0); if (s.dk === 'left') o += L(x, y + 4, 5, h - 4, .8, 0); if (s.dk === 'bottom') o += L(x + w * .3, y + h - 7, w * .4, 4, .85, 2); }
  else if (p === 'phone') { const cols = it.dev === 'tablet' ? 5 : 3, rows = it.dev === 'tablet' ? 3 : 4; for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) o += L(x + 4 + i * ((w - 8) / cols), y + 6 + j * ((h - 18) / (rows + .5)), (w - 8) / cols - 3, (w - 8) / cols - 3, .8, s.shape === 'circle' ? 3 : 1.5); o += L(x + 3, y + h - 8, w - 6, 5, .5, 2); }
  else if (p === 'feature') { for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) o += L(x + 3 + i * (w - 4) / 3, y + 4 + j * (h - 6) / 3, (w - 4) / 3 - 2, (h - 6) / 3 - 2, .7, 1); }
  else if (p === 'watch') { [[0, 0], [-7, -5], [7, -5], [-7, 6], [7, 6], [0, -11], [0, 11]].forEach(([a, b]) => o += `<circle cx="${x + w / 2 + a}" cy="${y + h / 2 + b}" r="3" fill="#fff" opacity=".85"/>`); }
  else if (p === 'tv') { o += L(x + 3, y + 3, w - 6, h * .4, .55) + L(x + 3, y + h * .55, w * .28, h * .3, .85) + L(x + 5 + w * .28, y + h * .55, w * .28, h * .3, .7) + L(x + 7 + w * .56, y + h * .55, w * .28, h * .3, .55); }
  return o;
}
function device(it, r) {
  const s = it.skin, d = it.dev, sc = (x, y, w, h, rx = 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="#0b1020" opacity=".58"/>` + hint(it, x, y, w, h, r);
  let body = '', scr = '';
  if (d === 'pc') {
    if (s.crt) { body = '<rect x="27" y="28" width="66" height="54" rx="9"/><rect x="40" y="83" width="40" height="9" rx="2"/>'; scr = sc(34, 34, 52, 40, 6); }
    else { body = '<rect x="24" y="31" width="72" height="48" rx="5"/><rect x="54" y="79" width="12" height="8"/><rect x="41" y="86" width="38" height="5" rx="2.5"/>'; scr = sc(28, 35, 64, 39, 2); }
  } else if (d === 'phone') {
    const old = s.hw === 'home' || s.hw === 'keys' || s.hw === 'menu';
    body = '<rect x="41" y="17" width="38" height="86" rx="9"/>';
    scr = old ? sc(44, 26, 32, 64, 2) + '<circle cx="60" cy="96" r="3.2" fill="#0b1020" opacity=".5"/>' : sc(44, 21, 32, 78, 6) + '<rect x="55" y="24" width="10" height="3" rx="1.5" fill="#0b1020" opacity=".8"/>';
  } else if (d === 'tablet') { body = '<rect x="22" y="28" width="76" height="62" rx="8"/>'; scr = sc(27, 33, 66, 52, 3); }
  else if (d === 'watch') {
    body = '<rect x="47" y="12" width="26" height="22" rx="4"/><rect x="47" y="86" width="26" height="22" rx="4"/>' + (s.shape === 'round' ? '<circle cx="60" cy="60" r="29"/>' : '<rect x="35" y="29" width="50" height="62" rx="15"/>');
    scr = s.shape === 'round' ? '<circle cx="60" cy="60" r="24" fill="#0b1020" opacity=".62"/>' + hint(it, 40, 40, 40, 40, r) : sc(40, 35, 40, 50, 10);
  } else if (d === 'tv') { body = '<rect x="16" y="28" width="88" height="56" rx="4"/><path d="M38 84l-6 10h6l6-10zM82 84l6 10h-6l-6-10z"/>'; scr = sc(20, 32, 80, 48, 1); }
  else if (d === 'xr') { body = '<rect x="20" y="42" width="80" height="38" rx="19"/><rect x="10" y="54" width="12" height="12" rx="4"/><rect x="98" y="54" width="12" height="12" rx="4"/>'; scr = '<rect x="28" y="50" width="29" height="22" rx="10" fill="#0b1020" opacity=".6"/><rect x="63" y="50" width="29" height="22" rx="10" fill="#0b1020" opacity=".6"/><path d="M57 72q3-6 6 0" fill="none" stroke="#fff" stroke-width="2" opacity=".6"/>'; }
  else if (d === 'keypad') {
    body = '<rect x="41" y="12" width="38" height="96" rx="11"/>'; scr = sc(45, 19, 30, 32, 2);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 3; i++) scr += `<rect x="${46 + i * 10}" y="${62 + j * 10}" width="8" height="6" rx="2" fill="#0b1020" opacity=".4"/>`;
    scr += '<rect x="52" y="54" width="16" height="5" rx="2.5" fill="#0b1020" opacity=".45"/>';
  } else if (d === 'qwerty') {
    body = '<rect x="33" y="16" width="54" height="90" rx="11"/>'; scr = sc(38, 22, 44, 38, 3);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) scr += `<rect x="${39 + i * 7.2}" y="${70 + j * 8}" width="5.6" height="5" rx="1.5" fill="#0b1020" opacity=".4"/>`;
    scr += '<rect x="55" y="62" width="10" height="5" rx="2" fill="#0b1020" opacity=".55"/>';
  } else if (d === 'pda') {
    body = '<rect x="35" y="13" width="50" height="94" rx="8"/>'; scr = sc(40, 19, 40, 56, 2);
    scr += '<circle cx="47" cy="90" r="4" fill="#0b1020" opacity=".4"/><circle cx="73" cy="90" r="4" fill="#0b1020" opacity=".4"/><circle cx="60" cy="90" r="6" fill="#0b1020" opacity=".5"/>';
  } else if (d === 'wheel') {
    body = '<rect x="38" y="13" width="44" height="94" rx="9"/>'; scr = sc(42, 19, 36, 34, 2);
    scr += '<circle cx="60" cy="79" r="16" fill="none" stroke="#0b1020" stroke-width="9" opacity=".22"/><circle cx="60" cy="79" r="5.5" fill="#0b1020" opacity=".35"/>';
  }
  return `<g transform="translate(0 2.5)" fill="#000" opacity=".28">${body}</g><g fill="#fff">${body}</g>${scr}`;
}
SG.emblem = (it, ed = 'r') => {
  const key = it.id + ed; if (EC[key]) return EC[key];
  const r = SG.rngFor(it.id), pid = 'e' + it.idx + ed;
  const rad = { phone: 30, tablet: 24, watch: 54, tv: 18, xr: 34, keypad: 24, qwerty: 24, pda: 22, wheel: 30 }[it.dev] || 20;
  const ang = Math.floor(r() * 4) * 45, rc = SG.RAR[it.r].col, lv = SG.RAR[it.r].lvl;
  const p = pattern(it, r), gold = ed === 'g';
  const ring = gold ? `<rect x="3.5" y="3.5" width="113" height="113" rx="${rad + 4}" fill="none" stroke="url(#${pid}au)" stroke-width="5"/>`
    : lv >= 3 ? `<rect x="4" y="4" width="112" height="112" rx="${rad + 3}" fill="none" stroke="${rc}" stroke-width="${lv >= 4 ? 3.5 : 2.5}"/>` : '';
  const gem = `<path d="M100 14l8 9-8 9-8-9z" fill="${rc}" stroke="#fff" stroke-width="2"/>`;
  let edm = '';
  if (ed === 'b') edm = `<g transform="translate(25 99)"><rect x="-15" y="-8" width="30" height="16" rx="4" fill="#000" opacity=".55"/><text x="0" y="4.5" font-size="11" font-weight="700" text-anchor="middle" fill="#fff" font-family="Segoe UI,Arial,sans-serif">БЕТА</text></g>`;
  if (ed === 'd') edm = `<g transform="translate(24 99)"><rect x="-14" y="-8" width="28" height="16" rx="4" fill="#000" opacity=".55"/><text x="0" y="4.5" font-size="11" font-weight="700" text-anchor="middle" fill="#7affb0" font-family="Consolas,monospace">DEV</text></g>`;
  if (gold) edm = '<g fill="#fff8d0"><path d="M24 92l2.5 6 6 2.5-6 2.5-2.5 6-2.5-6-6-2.5 6-2.5z"/><path d="M96 92l1.6 4 4 1.6-4 1.6-1.6 4-1.6-4-4-1.6 4-1.6z"/></g>';
  const c1 = gold ? SG.mix(it.c1, '#3a2600', .45) : it.c1, c2 = gold ? SG.mix(it.c2, '#ffcc33', .55) : it.c2;
  const svg = `<svg class="emb" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg"><defs>
<linearGradient id="${pid}g" gradientTransform="rotate(${ang} .5 .5)"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
<linearGradient id="${pid}au" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff3b0"/><stop offset=".5" stop-color="#ffb300"/><stop offset="1" stop-color="#fff3b0"/></linearGradient>
<clipPath id="${pid}c"><rect x="9" y="9" width="102" height="102" rx="${rad}"/></clipPath></defs>
${ring}<rect x="9" y="9" width="102" height="102" rx="${rad}" fill="url(#${pid}g)"/>
<g clip-path="url(#${pid}c)">${p}<rect x="9" y="9" width="102" height="46" fill="#fff" opacity=".07"/></g>
${device(it, r)}${gem}${edm}</svg>`;
  EC[key] = svg; return svg;
};
SG.unknownEmblem = r => `<svg class="emb" viewBox="0 0 120 120"><rect x="9" y="9" width="102" height="102" rx="22" fill="#1b1d24" stroke="${SG.RAR[r].col}" stroke-width="2.5" stroke-dasharray="6 5"/><text x="60" y="76" font-size="44" font-weight="700" text-anchor="middle" fill="${SG.RAR[r].col}" opacity=".85" font-family="Segoe UI,Arial,sans-serif">${r === 's' ? '★' : '?'}</text></svg>`;

/* ================= обои ================= */
const WC = {};
const uri = svg => `url('data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg).replace(/'/g, '%27')}')`;
/* HD-обои (assets/wall): современные стили заменяются настоящими картинками 1920×1080 (4K в программе для ПК) */
const HD_MAP = { aurora: 'aurora', waves: 'waves', hills: 'hills', dunes: 'dunes', mesh: 'mesh', bokeh: 'bokeh', stars: 'nebula', rays: 'bloom', geo: 'lowpoly', grid: 'synth' };
const PAL_HUE = [215, 270, 155, 355, 180];
const hueOf = c => { const n = parseInt(c.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (!d) return -1; const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return (h * 60 + 360) % 360; };
SG.hdWall = (it, type, r) => {
  const A = SG.ASSETS; if (!A || !A.wall || !A.wall.length || (SG.S && SG.S.set.hd === false)) return null;
  const style = HD_MAP[type]; if (!style) return null;
  const h = hueOf(it.c2 || '#1ba1e2'); let pi = Math.floor(r() * 5);
  if (h >= 0) { let bd = 999; PAL_HUE.forEach((ph, i) => { const d = Math.min(Math.abs(h - ph), 360 - Math.abs(h - ph)); if (d < bd) { bd = d; pi = i; } }); }
  const w = A.wall.find(x => x.id === style + '-' + (pi + 1)); if (!w) return null;
  const dir = SG.PLATFORM === 'desktop' && w.k4 && A.k4 ? '4k' : 'hd';
  return `url('assets/wall/${dir}/${w.id}.jpg') center/cover no-repeat, ${it.c1 || '#000'}`;
};
SG.wall = (it, variant = 0, portrait = false) => {
  const key = it.id + '|' + variant + '|' + (portrait ? 1 : 0); if (WC[key]) return WC[key];
  const r = SG.rngFor(it.id + ':' + variant), s = it.skin;
  let list = (s.wp || 'aurora').split('|'); if (variant) list = ['aurora', 'waves', 'geo', 'rays', 'stars', 'hills', 'dunes', 'mesh', 'bokeh', 'grid'];
  const type = list[Math.floor(r() * list.length)];
  const hd = SG.hdWall(it, type, r); if (hd) return (WC[key] = hd);
  const c1 = it.c1, c2 = it.c2, c3 = SG.hueShift(c2, 40 + r() * 80), dk = SG.dark(c1, .35);
  const Wd = portrait ? 900 : 1600, Hd = portrait ? 1950 : 1000;
  const S = body => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Wd} ${Hd}" preserveAspectRatio="xMidYMid slice">${body}</svg>`;
  let out;
  switch (type) {
    case 'solid': out = c1; break;
    case 'pattern': out = `repeating-conic-gradient(${c1} 0 25%, ${SG.mix(c1, c2, .35)} 0 50%) 0 0/6px 6px`; break;
    case 'dither': out = 'repeating-linear-gradient(45deg, #0000 0 3px, #0000001a 3px 4px), repeating-linear-gradient(-45deg, #0000 0 3px, #0000001a 3px 4px), #a4a4a4'; break;
    case 'mesh': out = `radial-gradient(at ${20 + r() * 30 | 0}% ${20 + r() * 30 | 0}%, ${c2} 0, transparent 55%), radial-gradient(at ${60 + r() * 30 | 0}% ${60 + r() * 30 | 0}%, ${c3} 0, transparent 50%), radial-gradient(at 80% 10%, ${SG.light(c2, .3)} 0, transparent 40%), ${c1}`; break;
    case 'room': out = uri(S(`<rect width="${Wd}" height="${Hd}" fill="#e8c48a"/><rect y="${Hd * .68}" width="${Wd}" height="${Hd * .32}" fill="#a0683a"/><rect x="${Wd * .62}" y="${Hd * .14}" width="${Wd * .26}" height="${Hd * .34}" fill="#9ad0f0" stroke="#fff" stroke-width="18"/><path d="M${Wd * .7067} ${Hd * .14}V${Hd * .48}M${Wd * .7933} ${Hd * .14}V${Hd * .48}" stroke="#fff" stroke-width="10"/><ellipse cx="${Wd * .45}" cy="${Hd * .86}" rx="${Wd * .3}" ry="${Hd * .08}" fill="#c0392b" opacity=".75"/><rect x="${Wd * .08}" y="${Hd * .38}" width="${Wd * .22}" height="${Hd * .3}" fill="#7a4a2a"/><rect x="${Wd * .1}" y="${Hd * .42}" width="${Wd * .18}" height="${Hd * .05}" fill="#f0d090"/><rect x="${Wd * .1}" y="${Hd * .52}" width="${Wd * .18}" height="${Hd * .05}" fill="#f0d090"/>`)); break;
    case 'aurora': {
      let b = `<rect width="${Wd}" height="${Hd}" fill="${dk}"/><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${portrait ? 90 : 110}"/></filter><g filter="url(#b)">`;
      [c2, c3, SG.light(c2, .2), c1].forEach((c, i) => b += `<ellipse cx="${r() * Wd | 0}" cy="${r() * Hd | 0}" rx="${Wd * (.25 + r() * .3) | 0}" ry="${Hd * (.2 + r() * .25) | 0}" fill="${c}" opacity="${.65 + r() * .3}"/>`);
      out = uri(S(b + '</g>')); break;
    }
    case 'waves': {
      let b = `<defs><linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-color="${SG.light(c1, .1)}"/><stop offset="1" stop-color="${dk}"/></linearGradient></defs><rect width="${Wd}" height="${Hd}" fill="url(#g)"/>`;
      for (let i = 0; i < 5; i++) { const y = Hd * (.35 + i * .13), a = 40 + r() * 70, ph = r() * 400; let d = `M0 ${y}`; for (let x = 0; x <= Wd + 200; x += 200) d += ` Q${x + 100 - ph % 200} ${y + (x / 200 % 2 ? a : -a)} ${x + 200} ${y}`; b += `<path d="${d} V${Hd} H0Z" fill="${SG.mix(c2, c1, i / 5)}" opacity="${.35 + i * .1}"/>`; }
      out = uri(S(b)); break;
    }
    case 'geo': {
      const cols = portrait ? 6 : 10, rows = portrait ? 12 : 7, cw = Wd / cols, ch = Hd / rows, P = [];
      for (let j = 0; j <= rows; j++) { P[j] = []; for (let i = 0; i <= cols; i++) P[j][i] = [i * cw + (i && i < cols ? (r() - .5) * cw * .6 : 0), j * ch + (j && j < rows ? (r() - .5) * ch * .6 : 0)]; }
      let b = '';
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) {
        const a = P[j][i], bb = P[j][i + 1], c = P[j + 1][i], d = P[j + 1][i + 1], t = (i / cols + j / rows) / 2;
        const f1 = SG.mix(SG.mix(c1, c2, t), '#fff', r() * .12), f2 = SG.mix(SG.mix(c1, c2, t + .05), '#000', r() * .15);
        b += `<path d="M${a}L${bb}L${d}Z" fill="${f1}"/><path d="M${a}L${d}L${c}Z" fill="${f2}"/>`;
      }
      out = uri(S(b)); break;
    }
    case 'rays': {
      const cx = Wd * (.3 + r() * .4), cy = Hd * (portrait ? .35 : .55); let b = `<defs><radialGradient id="g" cx="${cx / Wd}" cy="${cy / Hd}" r=".9"><stop offset="0" stop-color="${SG.light(c2, .35)}"/><stop offset=".45" stop-color="${c2}"/><stop offset="1" stop-color="${dk}"/></radialGradient></defs><rect width="${Wd}" height="${Hd}" fill="url(#g)"/>`;
      for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI * 2 + r() * .1; b += `<path d="M${cx} ${cy}L${cx + Math.cos(a) * 3000} ${cy + Math.sin(a) * 3000}L${cx + Math.cos(a + .14) * 3000} ${cy + Math.sin(a + .14) * 3000}Z" fill="#fff" opacity="${.03 + r() * .05}"/>`; }
      out = uri(S(b)); break;
    }
    case 'stars': {
      let b = `<rect width="${Wd}" height="${Hd}" fill="${SG.dark(c1, .6)}"/><filter id="b" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="120"/></filter><ellipse cx="${r() * Wd}" cy="${r() * Hd}" rx="${Wd * .35}" ry="${Hd * .2}" fill="${c2}" opacity=".55" filter="url(#b)"/><ellipse cx="${r() * Wd}" cy="${r() * Hd}" rx="${Wd * .25}" ry="${Hd * .2}" fill="${c3}" opacity=".45" filter="url(#b)"/>`;
      for (let i = 0; i < 220; i++) b += `<circle cx="${r() * Wd | 0}" cy="${r() * Hd | 0}" r="${(r() * r() * 2.4 + .5).toFixed(1)}" fill="#fff" opacity="${(.3 + r() * .7).toFixed(2)}"/>`;
      out = uri(S(b)); break;
    }
    case 'hills': {
      let b = `<defs><linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-color="${SG.light(c2, .25)}"/><stop offset="1" stop-color="${SG.light(c1, .35)}"/></linearGradient></defs><rect width="${Wd}" height="${Hd}" fill="url(#g)"/><circle cx="${Wd * (.2 + r() * .6)}" cy="${Hd * .3}" r="${Hd * .09}" fill="#fff" opacity=".7"/>`;
      for (let i = 0; i < 4; i++) { const y = Hd * (.48 + i * .12); let d = `M0 ${y}`; for (let x = 0; x <= Wd; x += Wd / 4) d += ` S${x + Wd / 8} ${y - 60 - r() * 140} ${x + Wd / 4} ${y + (r() - .5) * 60}`; b += `<path d="${d}V${Hd}H0Z" fill="${SG.mix(c2, dk, .25 + i * .2)}"/>`; }
      out = uri(S(b)); break;
    }
    case 'dunes': {
      let b = `<defs><linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-color="${dk}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="${Wd}" height="${Hd}" fill="url(#g)"/>`;
      for (let i = 0; i < 5; i++) { const y = Hd * (.45 + i * .11); b += `<path d="M0 ${y} C${Wd * .3} ${y - 120 - r() * 80} ${Wd * .6} ${y + 80} ${Wd} ${y - 40 - r() * 60} V${Hd} H0Z" fill="${SG.mix(c2, '#000', .1 + i * .14)}" opacity=".92"/>`; }
      out = uri(S(b)); break;
    }
    case 'bokeh': {
      let b = `<rect width="${Wd}" height="${Hd}" fill="${dk}"/><filter id="b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter><g filter="url(#b)">`;
      for (let i = 0; i < 40; i++) b += `<circle cx="${r() * Wd | 0}" cy="${r() * Hd | 0}" r="${20 + r() * 90 | 0}" fill="${SG.pick([c2, c3, '#fff'])}" opacity="${(.05 + r() * .25).toFixed(2)}"/>`;
      out = uri(S(b + '</g>')); break;
    }
    case 'grid': {
      const hz = Hd * .55; let b = `<defs><linearGradient id="g" x2="0" y2="1"><stop offset="0" stop-color="${SG.dark(c1, .5)}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="${Wd}" height="${hz}" fill="url(#g)"/><rect y="${hz}" width="${Wd}" height="${Hd - hz}" fill="${SG.dark(c1, .7)}"/><circle cx="${Wd / 2}" cy="${hz}" r="${Hd * .22}" fill="${c3}" opacity=".9"/>`;
      for (let i = 0; i < 6; i++) b += `<rect x="0" y="${hz - Hd * .05 * i - 10}" width="${Wd}" height="${4 + i}" fill="${SG.dark(c1, .5)}" opacity=".7"/>`;
      for (let i = -20; i <= 20; i++) b += `<path d="M${Wd / 2 + i * 40} ${hz}L${Wd / 2 + i * 260} ${Hd}" stroke="${c2}" stroke-width="2" opacity=".7"/>`;
      for (let j = 1; j < 12; j++) { const y = hz + Math.pow(j / 12, 2) * (Hd - hz); b += `<path d="M0 ${y}H${Wd}" stroke="${c2}" stroke-width="2" opacity=".6"/>`; }
      out = uri(S(b)); break;
    }
    default: out = c1;
  }
  const res = /^url|gradient/.test(out) ? (out.startsWith('url') ? out + ' center/cover no-repeat' : out) : out;
  WC[key] = res; return res;
};

/* ================= арт кейсов ================= */
SG.caseArt = (c, size = 120) => {
  const [a, b] = c.col, top = SG.light(a, .25), left = a, right = SG.dark(a, .35), band = b;
  return `<svg class="crate" viewBox="0 0 120 120" width="${size}" height="${size}"><defs><radialGradient id="cg${c.id}"><stop offset="0" stop-color="${b}" stop-opacity=".55"/><stop offset="1" stop-color="${b}" stop-opacity="0"/></radialGradient></defs>
<ellipse cx="60" cy="64" rx="56" ry="50" fill="url(#cg${c.id})"/>
<path d="M60 18 98 36 60 54 22 36Z" fill="${top}"/><path d="M22 36 60 54V102L22 84Z" fill="${left}"/><path d="M98 36 60 54V102L98 84Z" fill="${right}"/>
<path d="M41 27 79 45V60L41 42Z" fill="${band}" opacity=".9"/><path d="M60 54v48" stroke="#000" stroke-opacity=".18" stroke-width="2"/>
<path d="M22 36 60 54 98 36" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>
<g transform="translate(29 58) skewY(26) scale(.9)" color="#fff" opacity=".9">${SG.ico(c.glyph, 26)}</g></svg>`;
};

/* ================= аватар игрока ================= */
SG.avatar = (nick, size = 48) => {
  const r = SG.rngFor('ava:' + nick), h = Math.floor(r() * 360), c1 = SG.hueShift('#3a7ad0', h), c2 = SG.hueShift('#e04a8a', h);
  let cells = '';
  for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) if (r() > .45) { cells += `<rect x="${12 + x * 16}" y="${12 + y * 16}" width="16" height="16" fill="#fff" opacity=".9"/>`; if (x < 2) cells += `<rect x="${12 + (4 - x) * 16}" y="${12 + y * 16}" width="16" height="16" fill="#fff" opacity=".9"/>`; }
  return `<svg viewBox="0 0 104 104" width="${size}" height="${size}" class="ava"><defs><linearGradient id="av${h}" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs><rect width="104" height="104" fill="url(#av${h})"/>${cells}</svg>`;
};

/* ================= логотип самой игры ================= */
SG.appLogo = (size = 64) => `<svg viewBox="0 0 128 128" width="${size}" height="${size}" class="sglogo"><defs><linearGradient id="sgl" x2="1" y2="1"><stop offset="0" stop-color="#1ba1e2"/><stop offset=".55" stop-color="#6a00ff"/><stop offset="1" stop-color="#d80073"/></linearGradient></defs>
<rect width="128" height="128" rx="26" fill="url(#sgl)"/>
<rect x="22" y="30" width="62" height="44" rx="5" fill="none" stroke="#fff" stroke-width="7"/><path d="M42 88h22" stroke="#fff" stroke-width="7" stroke-linecap="round"/>
<rect x="72" y="46" width="34" height="56" rx="7" fill="#fff"/><rect x="78" y="53" width="22" height="36" rx="2" fill="#6a00ff"/>
<path d="M98 14l4.5 11 11 4.5-11 4.5-4.5 11-4.5-11-11-4.5 11-4.5z" fill="#ffd24a"/></svg>`;

})(window.SG);
