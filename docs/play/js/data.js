/* miron1126 TechVerse — игровые данные
 * Названия систем используются только как подписи. Все эмблемы, обои и интерфейсы
 * в игре нарисованы заново и не являются логотипами или дизайном правообладателей. */
'use strict';
window.SG = window.SG || {};
(function (SG) {

SG.VERSION = '5.3.2';
SG.REPO_URL = ''; // впиши сюда ссылку на свой GitHub-репозиторий, например https://github.com/miron1126/system-generator

/* ---------- редкости ---------- */
SG.ORDER = ['c', 'u', 'r', 'e', 'l', 's'];
SG.RAR = {
  c: { n: 'Обычная',     col: '#9aa4b2', base: 115,    lvl: 0 },
  u: { n: 'Необычная',   col: '#3ecf6e', base: 290,   lvl: 1 },
  r: { n: 'Редкая',      col: '#3b8cff', base: 720,   lvl: 2 },
  e: { n: 'Эпическая',   col: '#b45cff', base: 2000,  lvl: 3 },
  l: { n: 'Легендарная', col: '#ffb020', base: 7200,  lvl: 4 },
  s: { n: 'Секретная',   col: '#ff2d6f', base: 36000, lvl: 5 }
};

/* ---------- издания ---------- */
SG.ED = {
  r: { n: 'Релиз',      m: 1,    w: 85, tag: '' },
  b: { n: 'Бета',       m: 1.25, w: 10, tag: 'БЕТА' },
  d: { n: 'Dev-сборка', m: 1.6,  w: 4,  tag: 'DEV' },
  g: { n: 'Золотая',    m: 3,    w: 1,  tag: 'GOLD' }
};

/* ---------- группы ---------- */
SG.GROUPS = [
  ['dos', 'DOS и консоли'], ['win', 'Windows'], ['wmob', 'Windows Mobile и Phone'],
  ['mac', 'Mac'], ['ios', 'iPhone, iPad и другие Apple'], ['and', 'Android и Google'],
  ['sam', 'Samsung'], ['xia', 'Xiaomi'], ['hua', 'Huawei и Honor'],
  ['bbk', 'OPPO, OnePlus, realme, vivo'], ['oem', 'Другие оболочки Android'],
  ['rom', 'Кастомные прошивки'], ['mob', 'Мобильная классика'], ['lin', 'Linux'],
  ['unx', 'BSD и Unix'], ['ret', 'Ретро и экзотика']
];
SG.GROUP_NAME = {};
SG.GROUPS.forEach(g => SG.GROUP_NAME[g[0]] = g[1]);

/* ---------- пресеты интерфейсов ----------
 * p — парадигма рабочего стола, dev — тип устройства, w — стиль окон,
 * остальное читает движок (os.js) для конкретной парадигмы. */
const SK = SG.SKINS = {};
const sk = (k, base, o) => (SK[k] = Object.assign({}, base ? SK[base] : {}, o));

// текстовые консоли
sk('dos', null, { p: 'tty', t: 'dos', dev: 'pc', boot: 'post', crt: 1, c1: '#000000', c2: '#a8a8a8' });
sk('cpm', 'dos', { t: 'cpm', c2: '#33ff66' });
sk('unix', 'dos', { t: 'unix', boot: 'unix', c2: '#d0d0d0' });
sk('bsd', 'dos', { t: 'bsd', boot: 'unix', c1: '#120000', c2: '#e04a3a', crt: 0 });
sk('linux-tty', 'dos', { t: 'linux', boot: 'linux', c1: '#05080a', c2: '#2ec27e', crt: 0 });

// Windows
sk('win1', null, { p: 'progman', v: 'w1', w: 'w3', dev: 'pc', ic: 'retro', font: 'sys', boot: 'post', crt: 1, wp: 'solid', c1: '#ffffff', c2: '#0000aa' });
sk('win2', 'win1', { v: 'w2', c1: '#00a8a8', c2: '#0000aa' });
sk('win3', 'win1', { v: 'w3', font: 'ms', c1: '#008080', c2: '#000080' });
sk('winnt3', 'win3', { v: 'nt', login: 'nt', c1: '#003c74', c2: '#008080' });
sk('w95', null, { p: 'taskbar', tb: 'classic', sm: 'classic', w: 'classic', dev: 'pc', ic: 'retro', font: 'ms', wp: 'solid', boot: 'w9x', login: 'w9x', crt: 1, c1: '#008080', c2: '#000080' });
sk('w98', 'w95', { ql: 1 });
sk('w2k', 'w98', { login: 'nt', c1: '#3a6ea5', c2: '#0a246a' });
sk('w2k3', 'w2k', { c1: '#3a5a7a', c2: '#0a246a' });
sk('wce', 'w95', { login: 'none', crt: 0 });
sk('bob', 'w95', { wp: 'room', login: 'none', c1: '#e8c48a', c2: '#7a4a2a' });
sk('reactos', 'w2k', { wp: 'aurora', crt: 0, c1: '#1a3a6a', c2: '#3a7ad0' });
sk('serenity', 'w95', { wp: 'solid', crt: 0, c1: '#505d8a', c2: '#2a2f5a', login: 'none' });
sk('fvwm95', 'w95', { login: 'tty', boot: 'linux', c1: '#305a7a', c2: '#cc2222' });
sk('wxp', null, { p: 'taskbar', tb: 'xp', sm: 'xp', w: 'luna', dev: 'pc', ic: 'gloss', font: 'tahoma', wp: 'waves', boot: 'xp', login: 'xp', tbc: 'blue', c1: '#245edb', c2: '#3aa0ff' });
sk('wxpmce', 'wxp', { tbc: 'royale', c1: '#0a1a4a', c2: '#2a5ad0' });
sk('wxpsilver', 'wxp', { tbc: 'silver', c1: '#6a7a90', c2: '#c0c8d8' });
sk('wneptune', 'wxp', { tbc: 'neptune', wp: 'mesh', c1: '#2a3a6a', c2: '#7a9ad0' });
sk('wlonghorn', null, { p: 'taskbar', tb: 'aero', sm: 'aero', w: 'aero', dev: 'pc', ic: 'gloss', font: 'segoe', wp: 'aurora', boot: 'aero', login: 'aero', side: 1, c1: '#0a2a1a', c2: '#3a9a6a' });
sk('wvista', 'wlonghorn', { c1: '#06122a', c2: '#2a8a6a' });
sk('w7', 'wlonghorn', { side: 0, pins: 1, wp: 'rays', c1: '#0a3a7a', c2: '#3aa0e8' });
sk('w8', null, { p: 'metro', w: 'w8', dev: 'pc', ic: 'mono', font: 'segoe', wp: 'mesh', boot: 'w8', login: 'w8', c1: '#2d1a5a', c2: '#5a2d9a' });
sk('w10', null, { p: 'taskbar', tb: 'w10', sm: 'w10', w: 'w10', dev: 'pc', ic: 'flat', font: 'segoe', wp: 'rays', boot: 'w10', login: 'w10', dark: 1, c1: '#061a3a', c2: '#0078d7' });
sk('w10x', null, { p: 'taskbar', tb: 'w11', center: 1, sm: 'w11', w: 'fluent', dev: 'pc', ic: 'flat', font: 'segoe', wp: 'aurora', boot: 'w10', login: 'w11', c1: '#9ab8e8', c2: '#2a6ad0' });
sk('w11', 'w10x', {});
sk('w12', 'w10x', { dark: 1, glass: 1, c1: '#120a2a', c2: '#7a5aff' });
sk('phoenix', 'w10', { dark: 1, ic: 'circle', c1: '#0a2a2a', c2: '#2ad0a0' });
sk('wm', null, { p: 'feature', body: 'pda', ui: 'wm', dev: 'pda', c1: '#0a3a8a', c2: '#3a8ae0' });
sk('wm65', 'wm', { ui: 'wm65', c1: '#000000', c2: '#2a6ad0' });
sk('wp', null, { p: 'wp', dev: 'phone', boot: 'wp', font: 'segoe', c1: '#000000', c2: '#1ba1e2' });

// Mac и подобные «строка меню + рабочий стол»
sk('lisa', null, { p: 'menubar', mb: 'lisa', dock: 'none', w: 'mac1', dev: 'pc', ic: 'retro', mono: 1, font: 'chicago', wp: 'dither', boot: 'macold', crt: 1, c1: '#ffffff', c2: '#000000' });
sk('mac1', 'lisa', { mb: 'mac1' });
sk('mac7', null, { p: 'menubar', mb: 'mac7', dock: 'none', w: 'mac7', dev: 'pc', ic: 'retro', font: 'chicago', wp: 'pattern', boot: 'macold', crt: 1, c1: '#6a6a9a', c2: '#a0a0c8' });
sk('mac9', 'mac7', { mb: 'platinum', w: 'platinum', ic: 'gloss', crt: 0, c1: '#5a6a9a', c2: '#8a9acb' });
sk('copland', 'mac9', { c1: '#3a1a5a', c2: '#9a6ad0' });
sk('aqua', null, { p: 'menubar', mb: 'aqua', dock: 'aqua', w: 'aqua', dev: 'pc', ic: 'gloss', font: 'mac', wp: 'waves', boot: 'macx', login: 'macx', c1: '#1a4a9a', c2: '#6ab0f0' });
sk('leopard', 'aqua', { dock: 'shelf', w: 'aqua2', wp: 'stars', c1: '#100a2a', c2: '#a040c0' });
sk('macflat', null, { p: 'menubar', mb: 'flat', dock: 'flat', w: 'macflat', dev: 'pc', ic: 'squircle', font: 'sf', wp: 'hills', boot: 'macx', login: 'macx2', c1: '#3a4a7a', c2: '#e0a060' });
sk('macflatdark', 'macflat', { dark: 1, wp: 'dunes', c1: '#2a1a3a', c2: '#d0905a' });
sk('bigsur', 'macflat', { mb: 'bigsur', dock: 'bigsur', w: 'bigsur', wp: 'aurora' });
sk('macglass', 'bigsur', { mb: 'glass', dock: 'glass', w: 'glass', glass: 1 });
sk('next', null, { p: 'menubar', mb: 'next', dock: 'next', w: 'next', dev: 'pc', ic: 'gloss', font: 'mac', wp: 'solid', boot: 'macold', c1: '#505a68', c2: '#1a1a1a' });
sk('xerox', null, { p: 'menubar', mb: 'xerox', dock: 'none', w: 'xerox', dev: 'pc', ic: 'retro', mono: 1, font: 'sys', wp: 'dither', boot: 'post', crt: 1, c1: '#e8e8e0', c2: '#202020' });
sk('gem', null, { p: 'menubar', mb: 'gem', dock: 'none', w: 'gem', dev: 'pc', ic: 'retro', font: 'sys', wp: 'solid', boot: 'post', crt: 1, c1: '#00a050', c2: '#ffffff' });
sk('geos', 'gem', { mb: 'geos', w: 'geos', mono: 1, wp: 'dither', c1: '#6a6aff', c2: '#2a2aaa' });
sk('amiga13', null, { p: 'menubar', mb: 'amiga', dock: 'none', w: 'amiga', dev: 'pc', ic: 'retro', font: 'sys', wp: 'solid', boot: 'post', crt: 1, c1: '#0055aa', c2: '#ff8800' });
sk('amiga', 'amiga13', { c1: '#8a8a9a', c2: '#3a5aaa' });
sk('amiga4', 'amiga', { w: 'amiga4', ic: 'gloss', wp: 'aurora', crt: 0, c1: '#1a2a4a', c2: '#5a8ad0' });

// «панели» — Linux, Unix и разные экзотические рабочие столы
const L = { p: 'panels', dev: 'pc', boot: 'linux', ic: 'flat', font: 'noto' };
sk('fvwm', null, Object.assign({}, L, { pn: 'none', pager: 1, w: 'motif', ic: 'retro', font: 'sys', wp: 'solid', login: 'tty', crt: 1, dclick: 1, c1: '#3a5a6a', c2: '#a0b0c0' }));
sk('fvwmbsd', 'fvwm', { boot: 'unix', c1: '#2a3a2a', c2: '#c0c060' });
sk('ctwm', 'fvwm', { w: 'twm', c1: '#4a3a2a', c2: '#d08040' });
sk('irix', 'fvwm', { pn: 'top:toolchest', w: 'motif', boot: 'unix', login: 'dtlogin', c1: '#4a6a7a', c2: '#9ab0c0' });
sk('cde', 'fvwm', { pn: 'bottom:cde', w: 'motif', boot: 'unix', login: 'dtlogin', c1: '#6a7a9a', c2: '#aab4cc' });
sk('rio', 'fvwm', { pn: 'none', w: 'rio', ic: 'mono', font: 'mono', boot: 'unix', login: 'tty', crt: 0, c1: '#777777', c2: '#55aaaa' });
sk('qnx', 'fvwm', { pn: 'right:shelf', w: 'motif', boot: 'unix', login: 'none', crt: 0, c1: '#2a4a6a', c2: '#7aa0c0' });
sk('kde2', null, Object.assign({}, L, { pn: 'bottom:kmenu,quick,ws,tasks,spacer,tray,clock', w: 'kde3', menu: 'kde', ic: 'gloss', font: 'sys', wp: 'waves', login: 'kdm', di: 1, c1: '#2a4a8a', c2: '#7aa0e0' }));
sk('kde3', 'kde2', { c1: '#1a3a6a', c2: '#5a8ad0' });
sk('bluecurve', null, Object.assign({}, L, { pn: 'bottom:fmenu,quick,ws,tasks,spacer,tray,clock', w: 'bluecurve', menu: 'gnome2', ic: 'gloss', wp: 'waves', login: 'gdm', di: 1, c1: '#1a3a7a', c2: '#6a9ae0' }));
sk('gnome2ubu', null, Object.assign({}, L, { pn: 'top:menu2,quick,spacer,tray,clock|bottom:show,tasks,spacer,ws,trash', w: 'gnome2', menu: 'gnome2', ic: 'gloss', font: 'ubuntu', wp: 'aurora', login: 'gdm', di: 1, c1: '#3a2010', c2: '#d07a2a' }));
sk('gnome2ubu10', 'gnome2ubu', { c1: '#2a0a2a', c2: '#c0507a' });
sk('gnome2mint', 'gnome2ubu', { pn: 'bottom:mmenu,quick,tasks,spacer,tray,clock', menu: 'cinnamon', c1: '#1a2a1a', c2: '#87cf3e' });
sk('jds', 'gnome2ubu', { boot: 'unix', c1: '#1a2a4a', c2: '#5a7ac0' });
sk('unity', null, Object.assign({}, L, { pn: 'top:title,spacer,tray,clock', dk: 'left', dks: 'unity', w: 'unity', menu: 'dash', font: 'ubuntu', wp: 'aurora', login: 'lightdm', c1: '#2c001e', c2: '#e95420' }));
sk('gnome', null, Object.assign({}, L, { pn: 'top:activities,spacer,clockc,spacer,tray', w: 'adwaita', menu: 'overview', ic: 'round', font: 'cantarell', wp: 'aurora', login: 'gdm3', c1: '#1a2a4a', c2: '#3584e4' }));
sk('gnomeubu', 'gnome', { dk: 'left', dks: 'ubuntu', font: 'ubuntu', c1: '#2c001e', c2: '#e95420' });
sk('popgnome', 'gnome', { dk: 'bottom', dks: 'pop', c1: '#2a1a12', c2: '#48b9c7' });
sk('gnomeclassic', 'gnome', { pn: 'top:menu2,spacer,tray,clock|bottom:tasks,spacer,ws', menu: 'gnome2', di: 1 });
sk('kde', null, Object.assign({}, L, { pn: 'bottom:kmenu,quick,tasks,spacer,tray,clock', w: 'breeze', menu: 'kde', wp: 'geo', login: 'sddm', di: 1, c1: '#1d2a3a', c2: '#3daee9' }));
sk('kdedark', 'kde', { dark: 1, c1: '#0a0a14', c2: '#c03aff' });
sk('rosa', 'kde', { c1: '#1a2a4a', c2: '#3a8ad0' });
sk('lxqt', null, Object.assign({}, L, { pn: 'bottom:lmenu,quick,ws,tasks,spacer,tray,clock', w: 'lx', menu: 'simple', wp: 'waves', login: 'lightdm', di: 1, c1: '#0a2a4a', c2: '#3a9ae0' }));
sk('xfce', null, Object.assign({}, L, { pn: 'top:xmenu,tasks,spacer,ws,tray,clock', dk: 'bottom', dks: 'xf', w: 'xfce', menu: 'xfce', wp: 'waves', login: 'lightdm', di: 1, c1: '#0a2a4a', c2: '#4aa0e0' }));
sk('kali', 'xfce', { dark: 1, wp: 'geo', c1: '#06080f', c2: '#367bf0' });
sk('qubes', 'xfce', { qubes: 1, c1: '#1a1a2a', c2: '#3a6ad0' });
sk('mate', null, Object.assign({}, L, { pn: 'top:menu2,quick,spacer,tray,clock|bottom:show,tasks,spacer,ws', w: 'gnome2', menu: 'gnome2', font: 'ubuntu', wp: 'waves', login: 'lightdm', di: 1, c1: '#1a3a1a', c2: '#87a556' }));
sk('parrot', 'mate', { dark: 1, wp: 'geo', c1: '#06141a', c2: '#2ad0c0' });
sk('cinnamon', null, Object.assign({}, L, { pn: 'bottom:mmenu,quick,tasks,spacer,tray,clock', w: 'cinnamon', menu: 'cinnamon', font: 'ubuntu', wp: 'aurora', login: 'lightdm', di: 1, c1: '#16241a', c2: '#8fbf4a' }));
sk('pantheon', null, Object.assign({}, L, { pn: 'top:apps,spacer,clockc,spacer,tray', dk: 'bottom', dks: 'plank', w: 'pantheon', menu: 'grid', wp: 'hills', login: 'lightdm', c1: '#2a2a4a', c2: '#64baff' }));
sk('deepin', null, Object.assign({}, L, { pn: 'none', dk: 'bottom', dks: 'deepin', w: 'deepin', menu: 'grid', wp: 'aurora', login: 'lightdm', c1: '#0a1a3a', c2: '#2ca7f8' }));
sk('budgie', null, Object.assign({}, L, { pn: 'top:bmenu,tasks,spacer,clockc,spacer,tray', w: 'budgie', menu: 'simple', wp: 'geo', login: 'lightdm', c1: '#1a1a2a', c2: '#5294e2' }));
sk('cosmic', null, Object.assign({}, L, { pn: 'top:ws,apps,spacer,clockc,spacer,tray', dk: 'bottom', dks: 'cosmic', w: 'cosmic', menu: 'grid', wp: 'aurora', login: 'gdm3', dark: 1, c1: '#1a1410', c2: '#48b9c7' }));
sk('zorin', null, Object.assign({}, L, { pn: 'bottom:zmenu,quick,tasks,spacer,tray,clock', w: 'adwaita', menu: 'kde', wp: 'aurora', login: 'gdm3', c1: '#0a1a3a', c2: '#15a6f0' }));
sk('ukui', 'zorin', { w: 'breeze', c1: '#0a1a3a', c2: '#2a7ad0' });
sk('fly', 'zorin', { pn: 'bottom:fly,quick,tasks,spacer,tray,clock', w: 'fly', di: 1, c1: '#0a2a5a', c2: '#3a7ae0' });
sk('chromeos', null, Object.assign({}, L, { pn: 'bottom:launcher,shelfc,spacer,tray,clock', w: 'chromeos', menu: 'grid', ic: 'round', font: 'roboto', wp: 'aurora', login: 'chrome', c1: '#1a2a4a', c2: '#4a8af4' }));
sk('endless', 'chromeos', { pn: 'bottom:emenu,tasks,spacer,tray,clock', w: 'adwaita', dgrid: 1, c1: '#2a1a0a', c2: '#e0a020' });
sk('moksha', null, Object.assign({}, L, { pn: 'bottom:menu,tasks,spacer,tray,clock', w: 'dark', menu: 'simple', wp: 'geo', login: 'lightdm', dclick: 1, c1: '#0a1a0a', c2: '#5ac03a' }));
sk('jwm', 'moksha', { w: 'twm', wp: 'solid', c1: '#3a4a6a', c2: '#d0d0e0' });
sk('flwm', 'moksha', { pn: 'none', dk: 'bottom', dks: 'wbar', w: 'twm', wp: 'solid', c1: '#1a3a5a', c2: '#e0e0e0' });
sk('fluxbox', 'moksha', { w: 'dark', c1: '#1a1a1a', c2: '#c03a3a' });
sk('icewm', 'w95', { boot: 'linux', login: 'tty', crt: 0, c1: '#2a4a6a', c2: '#c0d0e0' });
sk('openbox', 'moksha', { dark: 1, c1: '#000000', c2: '#e02020' });
sk('raspi', null, Object.assign({}, L, { pn: 'top:rmenu,quick,tasks,spacer,tray,clock', w: 'lx', menu: 'simple', wp: 'waves', login: 'none', di: 1, c1: '#2a0a1a', c2: '#c51a4a' }));
sk('menuet', null, Object.assign({}, L, { pn: 'bottom:menu,tasks,spacer,clock', w: 'menuet', menu: 'simple', ic: 'retro', wp: 'mesh', boot: 'post', login: 'none', c1: '#0a1a3a', c2: '#3a7ac0' }));
sk('redox', 'menuet', { w: 'dark', ic: 'flat', c1: '#1a1a2a', c2: '#d06a3a' });
sk('sculpt', 'menuet', { pn: 'top:menu,spacer,clock', w: 'dark', ic: 'flat', c1: '#0a1a1a', c2: '#2ac0a0' });
sk('skyos', 'menuet', { w: 'aqua2', ic: 'gloss', c1: '#0a1a4a', c2: '#6a9ae0' });
sk('visopsys', 'menuet', { w: 'classic', c1: '#2a3a5a', c2: '#a0b0d0' });
sk('beos', null, Object.assign({}, L, { pn: 'tr:deskbar', w: 'be', menu: 'simple', ic: 'gloss', font: 'sys', wp: 'solid', boot: 'post', login: 'none', di: 1, c1: '#336698', c2: '#ffcb00' }));
sk('os2', null, Object.assign({}, L, { pn: 'top:warp', w: 'os2', menu: 'simple', ic: 'retro', font: 'sys', wp: 'solid', boot: 'post', login: 'none', di: 1, crt: 1, c1: '#5a7a9a', c2: '#c0c8d0' }));
sk('riscos', null, Object.assign({}, L, { pn: 'bottom:iconbar', w: 'riscos', menu: 'simple', ic: 'retro', font: 'sys', wp: 'solid', boot: 'post', login: 'none', crt: 1, c1: '#7a8a9a', c2: '#e0e0e0' }));

// телевизоры, гарнитуры, часы
sk('steam', null, { p: 'tv', ui: 'steam', dev: 'tv', boot: 'phone', c1: '#0a1420', c2: '#1a9fff' });
sk('batocera', 'steam', { ui: 'games', c1: '#140a20', c2: '#ff3a8a' });
sk('kodi', 'steam', { ui: 'kodi', c1: '#06121a', c2: '#17b2e7' });
sk('tvos', 'steam', { ui: 'tvos', c1: '#0a0a14', c2: '#7a8aff' });
sk('atv', 'steam', { ui: 'atv', c1: '#0a141a', c2: '#2ad0a0' });
sk('gtv', 'steam', { ui: 'gtv', c1: '#101418', c2: '#8ab4f8' });
sk('webostv', 'steam', { ui: 'webos', c1: '#1a0a14', c2: '#ff3a6a' });
sk('vision', null, { p: 'xr', ui: 'vision', dev: 'xr', boot: 'phone', c1: '#3a3530', c2: '#c8b8a0' });
sk('axr', 'vision', { ui: 'axr', c1: '#1a2030', c2: '#8ab4f8' });
sk('watchos', null, { p: 'watch', shape: 'rect', ui: 'apple', dev: 'watch', boot: 'phone', c1: '#000000', c2: '#2ad06a' });
sk('wear', 'watchos', { shape: 'round', ui: 'wear', c1: '#000000', c2: '#4a8af4' });
sk('tizenwatch', 'wear', { ui: 'tizen', c1: '#000000', c2: '#2a8ad0' });

// кнопочные телефоны, КПК, плееры
sk('ipod', null, { p: 'feature', body: 'wheel', ui: 'ipod', dev: 'wheel', boot: 'phone', c1: '#e8e8ec', c2: '#3a7ad0' });
sk('palm', null, { p: 'feature', body: 'pda', ui: 'palm', dev: 'pda', boot: 'phone', c1: '#d8dcc8', c2: '#2a4a8a' });
sk('s60', null, { p: 'feature', body: 'keypad', ui: 's60', dev: 'keypad', boot: 'phone', c1: '#0a2a5a', c2: '#3a8ae0' });
sk('s40', 's60', { ui: 's40', c1: '#1a3a6a', c2: '#6ab0f0' });
sk('kaios', 's60', { ui: 'kai', c1: '#3a0a5a', c2: '#a03ad0' });
sk('bbos', null, { p: 'feature', body: 'qwerty', ui: 'bb', dev: 'qwerty', boot: 'phone', c1: '#0a0a14', c2: '#3a6ab0' });

// смартфоны и планшеты
const P = { p: 'phone', dev: 'phone', boot: 'phone', font: 'roboto', cols: 4 };
sk('ios1', null, Object.assign({}, P, { era: 'ios1', shape: 'rsq', ic: 'gloss', dock: 'gloss', lock: 'slide', hw: 'home', sb: 'black', home: 'black', ah: 'iosold', font: 'mac', wp: 'stars', qs: 'none', c1: '#05050a', c2: '#3a4a6a' }));
sk('ios4', 'ios1', { era: 'ios4', dock: 'shelf', home: 'wall', wp: 'waves', c1: '#0a2a4a', c2: '#5a8ab0' });
sk('ios7', null, Object.assign({}, P, { era: 'ios7', shape: 'rsq', ic: 'flat', dock: 'glass', lock: 'swipe', hw: 'home', sb: 'clear', ah: 'ios', font: 'sf', wp: 'aurora', qs: 'ioscc', c1: '#2a6ad0', c2: '#e04a8a' }));
sk('ios11', 'ios7', { hw: 'notch', lock: 'up', ind: 1, c1: '#1a1a3a', c2: '#4a6ad0' });
sk('ios14', 'ios11', { hw: 'island', widgets: 1, c1: '#0a1a4a', c2: '#2a7af0' });
sk('ios26', 'ios14', { glass: 1, c1: '#0a3a7a', c2: '#7ad0ff' });
sk('ipad', 'ios14', { dev: 'tablet', cols: 6, hw: 'none', c1: '#1a2a4a', c2: '#5aa0e0' });
sk('ipad26', 'ipad', { glass: 1, c1: '#0a2a5a', c2: '#8ad0ff' });
sk('and1', null, Object.assign({}, P, { era: 'and1', shape: 'square', ic: 'flat', dock: 'tab', drawer: 1, lock: 'drag', hw: 'keys', sb: 'gray', ah: 'andold', wp: 'stars', qs: 'old', dark: 1, c1: '#0a0a0a', c2: '#a4c639' }));
sk('and1proto', 'and1', { proto: 1, c1: '#101010', c2: '#5a9a3a' });
sk('and2', 'and1', { era: 'and2', dock: 'btn', shape: 'free', wp: 'geo', c1: '#0a140a', c2: '#7ac03a' });
sk('holo', null, Object.assign({}, P, { era: 'holo', shape: 'free', ic: 'flat', dock: 'btn', drawer: 1, lock: 'circle', hw: 'nav3', sb: 'black', ah: 'holo', wp: 'geo', qs: 'holo', dark: 1, c1: '#000000', c2: '#33b5e5' }));
sk('holotab', 'holo', { dev: 'tablet', cols: 6, c1: '#000814', c2: '#2ab0e0' });
sk('kitkat', 'holo', { era: 'kitkat', sb: 'clear', ah: 'kitkat', c1: '#1a0a0a', c2: '#c0302a' });
sk('mat', null, Object.assign({}, P, { era: 'mat', shape: 'circle', ic: 'flat', dock: 'btn', drawer: 1, lock: 'up', hw: 'nav3', sb: 'clear', ah: 'mat', wp: 'geo', search: 'top', qs: 'mat', c1: '#0a3a3a', c2: '#009688' }));
sk('mat8', 'mat', { era: 'mat8', dock: 'swipe', c1: '#1a1a2a', c2: '#5a8af4' });
sk('pie', 'mat8', { hw: 'pill', c1: '#1a2a2a', c2: '#2ab08a' });
sk('and10', 'pie', { hw: 'gest', c1: '#0a1a1a', c2: '#3ddc84' });
sk('you', 'and10', { era: 'you', search: 'bottom', clk: 'glance', qs: 'you', ah: 'you', c1: '#2a3a2a', c2: '#a0c08a' });
sk('exp', 'you', { era: 'exp', c1: '#1a1a3a', c2: '#7a8aff' });
sk('fuchsia', 'you', { dev: 'tablet', cols: 6, hw: 'none', c1: '#1a0a2a', c2: '#ff6ad0' });
// OEM
sk('tw', 'and2', { era: 'tw', shape: 'rsq', clk: 'flip', ah: 'tw', c1: '#0a2a4a', c2: '#2a8ad0' });
sk('tw2', 'holo', { shape: 'rsq', clk: 'flip', sb: 'clear', ah: 'tw', dark: 0, c1: '#0a1a3a', c2: '#3a7ad0' });
sk('sexp', 'mat', { shape: 'squircle', ah: 'oneui', clk: 'stacked', c1: '#0a1a3a', c2: '#3a6ad0' });
sk('oneui', 'you', { shape: 'squircle', ah: 'oneui', qs: 'oneui', clk: 'stacked', c1: '#0a1a3a', c2: '#3a6ae0' });
sk('oneui7', 'oneui', { era: 'exp', c1: '#1a0a3a', c2: '#7a5aff' });
sk('miuiold', 'holo', { shape: 'rsq', drawer: 0, dark: 0, sb: 'clear', c1: '#2a1a0a', c2: '#ff7a1a' });
sk('miui', 'mat', { shape: 'rsq', drawer: 0, ah: 'miui', qs: 'miui', clk: 'stacked', c1: '#1a1a2a', c2: '#ff6a00' });
sk('miui12', 'miui', { era: 'you', hw: 'gest' });
sk('pocolauncher', 'mat8', { c1: '#1a1a00', c2: '#ffcc00' });
sk('hyper', 'miui12', { era: 'exp', c1: '#0a0a1a', c2: '#ff6a00' });
sk('hyperglass', 'hyper', { glass: 1, c1: '#0a1a3a', c2: '#5ac0ff' });
sk('emuiold', 'holo', { shape: 'rsq', drawer: 0, dark: 0, sb: 'clear', c1: '#1a0a0a', c2: '#cf0a2c' });
sk('emui', 'mat', { shape: 'rsq', drawer: 0, ah: 'emui', clk: 'stacked', c1: '#1a0a0a', c2: '#cf0a2c' });
sk('harmony', 'you', { shape: 'rsq', drawer: 0, ah: 'emui', widgets: 1, c1: '#0a0a1a', c2: '#cf0a2c' });
sk('harmonynext', 'harmony', { glass: 1, c1: '#000000', c2: '#ff3a4a' });
sk('magic', 'emui', { c1: '#0a1a2a', c2: '#3a8ad0' });
sk('colorosold', 'holo', { shape: 'rsq', drawer: 0, dark: 0, sb: 'clear', c1: '#0a2a1a', c2: '#2ad06a' });
sk('coloros', 'you', { shape: 'rsq', c1: '#0a2a1a', c2: '#2ad06a' });
sk('oxygenold', 'mat', { c1: '#1a0a0a', c2: '#eb0029' });
sk('oxygen', 'you', { c1: '#1a0a0a', c2: '#ff2a4a' });
sk('hydrogen', 'you', { minimal: 1, c1: '#e8eef4', c2: '#4ad0ff' });
sk('realme', 'you', { shape: 'rsq', c1: '#2a2a0a', c2: '#ffc915' });
sk('funtouchold', 'holo', { drawer: 0, shape: 'rsq', qs: 'ioscc', dark: 0, sb: 'clear', c1: '#0a1a3a', c2: '#415fff' });
sk('funtouch', 'mat', { drawer: 0, shape: 'rsq', qs: 'ioscc', c1: '#0a1a3a', c2: '#415fff' });
sk('origin', 'you', { drawer: 0, shape: 'rsq', tiles: 1, c1: '#0a1a3a', c2: '#5a7aff' });
sk('senseold', 'and1', { clk: 'flip', c1: '#0a1a0a', c2: '#69be28' });
sk('sense', 'holo', { clk: 'flip', c1: '#0a1a0a', c2: '#69be28' });
sk('sense10', 'mat', { clk: 'flip', c1: '#0a1a0a', c2: '#69be28' });
sk('blur', 'and1', { clk: 'stacked', c1: '#0a0a14', c2: '#2a6ad0' });
sk('moto', 'you', { clk: 'stacked', c1: '#0a1a3a', c2: '#3a5aff' });
sk('lgold', 'and2', { shape: 'rsq', c1: '#1a0a1a', c2: '#a50034' });
sk('lg', 'mat', { shape: 'rsq', c1: '#1a0a1a', c2: '#a50034' });
sk('xperiaold', 'and2', { c1: '#0a0a1a', c2: '#5a6a8a' });
sk('xperia', 'mat', { c1: '#0a0a1a', c2: '#5a6a8a' });
sk('zen', 'mat', { c1: '#1a1a2a', c2: '#5a8ab0' });
sk('rog', 'you', { dark: 1, gamer: 1, shape: 'square', c1: '#0a0000', c2: '#ff0029' });
sk('vibe', 'mat', { drawer: 0, shape: 'rsq', c1: '#0a1a2a', c2: '#e02a2a' });
sk('zui', 'you', { drawer: 0, shape: 'rsq', c1: '#0a1a2a', c2: '#2a9ad0' });
sk('flyme', 'mat', { drawer: 0, shape: 'circle', hw: 'mback', c1: '#0a1a3a', c2: '#1a8aff' });
sk('nothing', 'you', { mono: 1, dark: 1, clk: 'dots', c1: '#000000', c2: '#d71921' });
sk('smartisan', 'mat', { cols: 3, drawer: 0, shape: 'rsq', ic: 'gloss', c1: '#1a1a1a', c2: '#d0d0d0' });
sk('gamer', 'you', { dark: 1, gamer: 1, c1: '#000000', c2: '#2aff6a' });
sk('mifavor', 'mat', { shape: 'rsq', c1: '#0a1a3a', c2: '#0a6ad0' });
sk('myos', 'you', { shape: 'rsq', c1: '#0a1a3a', c2: '#0a6ad0' });
sk('nubia', 'mat', { c1: '#1a0a0a', c2: '#e04a2a' });
sk('eui', 'mat', { drawer: 0, shape: 'rsq', c1: '#0a0a0a', c2: '#e03a3a' });
sk('amigo', 'holo', { drawer: 0, shape: 'rsq', dark: 0, sb: 'clear', c1: '#0a1a2a', c2: '#3ab0e0' });
sk('cool', 'holo', { shape: 'rsq', c1: '#0a1a3a', c2: '#2a8aff' });
sk('xos', 'you', { shape: 'rsq', c1: '#0a1a2a', c2: '#2ad0d0' });
sk('hios', 'you', { shape: 'rsq', c1: '#0a1a3a', c2: '#2a8aff' });
sk('itel', 'you', { shape: 'rsq', c1: '#2a0a0a', c2: '#e02a2a' });
sk('essential', 'pie', { c1: '#1a1a1a', c2: '#a0a0a0' });
sk('yota', 'holo', { eink: 1, c1: '#202020', c2: '#e0e0e0' });
sk('bbandroid', 'mat', { c1: '#0a0a14', c2: '#3a6ab0' });
sk('nokiax', 'holo', { tiles: 1, shape: 'square', drawer: 0, c1: '#000000', c2: '#1ba1e2' });
sk('fire', 'mat', { dev: 'tablet', cols: 6, hw: 'nav3', c1: '#1a1a0a', c2: '#ff9900' });
sk('romold', 'and2', { c1: '#000000', c2: '#1ab0b0' });
sk('romholo', 'holo', { c1: '#0a0a1a', c2: '#2ad0ff' });
sk('rom', 'mat', { c1: '#0a1a1a', c2: '#167c80' });
sk('romyou', 'you', { c1: '#0a1a2a', c2: '#4285f4' });
sk('graphene', 'you', { dark: 1, c1: '#0a0a0a', c2: '#4ab0ff' });
sk('eos', 'you', { drawer: 0, shape: 'rsq', c1: '#0a1a3a', c2: '#1a7aff' });
// мобильная классика на сенсорах
sk('sym3', 'and2', { era: 'sym3', drawer: 0, shape: 'rsq', hw: 'menu', c1: '#0a1a3a', c2: '#2a6ad0' });
sk('asha', 'and2', { era: 'asha', drawer: 0, shape: 'circle', hw: 'none', c1: '#1a1a1a', c2: '#e0e0e0' });
sk('maemo', 'and2', { era: 'maemo', hw: 'none', c1: '#0a0a0a', c2: '#5a8ad0' });
sk('meego', 'ios7', { era: 'meego', hw: 'none', dock: 'none', lock: 'up', c1: '#0a0a14', c2: '#1a8ad0' });
sk('bb10', 'you', { era: 'bb10', dark: 1, drawer: 0, shape: 'rsq', hw: 'none', c1: '#000000', c2: '#4a4a5a' });
sk('webos', 'mat', { era: 'webos', drawer: 1, shape: 'free', hw: 'gest', c1: '#1a1a1a', c2: '#8a8aa0' });
sk('webostab', 'webos', { dev: 'tablet', cols: 6 });
sk('bada', 'and2', { shape: 'rsq', drawer: 0, hw: 'home', c1: '#0a1a2a', c2: '#2a6ab0' });
sk('ffos', 'mat', { shape: 'circle', drawer: 0, hw: 'home', c1: '#1a0a0a', c2: '#ff7a1a' });
sk('sailfish', 'you', { era: 'sailfish', dark: 1, shape: 'circle', hw: 'none', c1: '#0a1a3a', c2: '#2ad0d0' });
sk('aurora', 'sailfish', { c1: '#0a1a3a', c2: '#3a8aff' });
sk('ubtouch', 'you', { era: 'ubt', launcher: 'left', drawer: 1, hw: 'none', c1: '#2c001e', c2: '#e95420' });
sk('pmos', 'you', { era: 'pmos', c1: '#0a1a0a', c2: '#2ec27e' });
sk('tizen', 'mat', { shape: 'circle', c1: '#0a1a3a', c2: '#2a8ad0' });
sk('bada2', 'bada', {});
// особые
sk('mironos', 'exp', { glass: 1, dark: 1, shape: 'squircle', clk: 'big', c1: '#0a0014', c2: '#00ffd0' });
sk('sgos', 'w8', { sgos: 1, c1: '#000000', c2: '#1ba1e2' });

/* ---------- база систем ----------
 * Формат: 'Название|год|редкость|пресет|цвет1|цвет2' (цвета необязательны) */
const DB = {
dos: `CP/M 2.2|1979|l|cpm
MS-DOS 1.25|1982|l|dos
MS-DOS 3.30|1987|e|dos
MS-DOS 5.0|1991|e|dos
MS-DOS 6.22|1994|r|dos
PC DOS 2000|1998|e|dos|#000|#5a8ad0
DR-DOS 7.03|1999|e|dos|#000|#c0c0c0
FreeDOS 1.3|2022|u|dos|#001428|#4ac0ff
Linux 0.01|1991|l|linux-tty|#000|#e0e0e0`,
win: `Windows 1.0|1985|l|win1
Windows 2.0|1987|e|win2
Windows 3.0|1990|e|win3
Windows 3.1|1992|r|win3
Windows for Workgroups 3.11|1993|e|win3|#008080|#004080
Windows NT 3.51|1995|e|winnt3
Windows 95|1995|r|w95
Microsoft Bob|1995|s|bob
Windows NT 4.0|1996|r|w95|#008080|#0a246a
Windows 98|1998|u|w98
Windows 98 SE|1999|u|w98|#008080|#1a3a8a
Windows 2000|2000|u|w2k
Windows ME|2000|c|w98|#3a6ea5|#008080
Windows Neptune|2000|s|wneptune
Windows XP|2001|r|wxp
Windows XP Media Center|2002|e|wxpmce
Windows Server 2003|2003|u|w2k3
Windows CE 5.0|2004|e|wce|#2a6a9a|#000080
Windows Longhorn|2004|l|wlonghorn
Windows XP x64|2005|r|wxpsilver
Windows Vista|2007|u|wvista
Windows 7|2009|r|w7
Windows 8|2012|c|w8
Windows RT|2012|u|w8|#0a3a2a|#1a8a5a
Windows 8.1|2013|c|w8|#0a3a6a|#1a6ab0
Windows 10|2015|u|w10
Windows 10 LTSC|2019|c|w10|#0a1a2a|#2a6a9a
Windows 10X|2021|l|w10x|#e0d8f0|#7a5ad0
Windows 11|2021|r|w11
Windows Server 2022|2021|u|w10|#1a1a1a|#5a7a9a
Windows 11 24H2|2024|u|w11|#a8c8f0|#1a5ac0
Windows Server 2025|2024|u|w11|#2a3a4a|#6a9ac0
Windows 12 (концепт)|2027|s|w12
ReactOS 0.4|2016|r|reactos`,
wmob: `Pocket PC 2002|2001|l|wm
Windows Mobile 5.0|2005|e|wm|#0a2a6a|#5a9ae0
Windows Mobile 6.5|2009|r|wm65
Windows Phone 7|2010|r|wp|#000|#1ba1e2
Windows Phone 7.8|2013|r|wp|#000|#60a917
Windows Phone 8|2012|u|wp|#000|#fa6800
Windows Phone 8.1|2014|r|wp|#000|#aa00ff
Windows 10 Mobile|2015|e|wp|#000|#0078d7`,
mac: `Apple Lisa Office System|1983|l|lisa
Mac System 1|1984|l|mac1
Mac System 6|1988|e|mac1
Mac System 7|1991|e|mac7
Mac OS 8|1997|r|mac9|#4a5a8a|#9aa8d0
Mac OS 9|1999|r|mac9
Mac OS Copland|1996|s|copland
Mac OS X 10.0 Cheetah|2001|e|aqua
Mac OS X 10.1 Puma|2001|e|aqua|#0a3a8a|#5ab0e0
Mac OS X 10.2 Jaguar|2002|r|aqua|#0a2a5a|#4a9ad0
Mac OS X 10.3 Panther|2003|r|aqua|#1a3a7a|#7ab0e0
Mac OS X 10.4 Tiger|2005|r|aqua|#0a2a6a|#4aa0e0
Mac OS X 10.5 Leopard|2007|r|leopard
Mac OS X 10.6 Snow Leopard|2009|u|leopard|#0a0a2a|#a0c0ff
Mac OS X 10.7 Lion|2011|c|leopard|#1a1a3a|#8060c0
OS X 10.8 Mountain Lion|2012|c|leopard|#203050|#6080c0
OS X 10.9 Mavericks|2013|c|leopard|#0a3a6a|#40b0d0
OS X 10.10 Yosemite|2014|u|macflat
OS X 10.11 El Capitan|2015|u|macflat|#2a3a6a|#c08060
macOS 10.12 Sierra|2016|c|macflat|#3a4a6a|#a0b0d0
macOS 10.13 High Sierra|2017|c|macflat|#2a3a5a|#90a0c0
macOS 10.14 Mojave|2018|u|macflatdark
macOS 10.15 Catalina|2019|u|macflat|#0a2a5a|#60a0d0
macOS 11 Big Sur|2020|u|bigsur|#e05a3a|#3a5ad0
macOS 12 Monterey|2021|c|bigsur|#5a2ad0|#e04a8a
macOS 13 Ventura|2022|c|bigsur|#f08a2a|#3a2a8a
macOS 14 Sonoma|2023|u|bigsur|#2a8a5a|#e0c04a
macOS 15 Sequoia|2024|r|bigsur|#1a5a4a|#d06a3a
macOS 26 Tahoe|2025|e|macglass|#0a4a8a|#40c0e0
macOS 27 Golden Gate|2026|l|macglass|#3a1a0a|#ff8a3a`,
ios: `iPod Classic|2007|e|ipod
iPhone OS 1|2007|l|ios1
iPhone OS 2|2008|e|ios1|#05050a|#4a5a7a
iPhone OS 3|2009|e|ios1|#0a0a14|#5a6a8a
iOS 4|2010|e|ios4
iOS 5|2011|r|ios4|#1a2a3a|#6a8aa0
iOS 6|2012|r|ios4|#2a1a3a|#9a6ab0
iOS 7|2013|u|ios7
iOS 8|2014|c|ios7|#1a3a6a|#4a9ad0
iOS 9|2015|c|ios7|#2a2a5a|#6a5ad0
iOS 10|2016|c|ios7|#1a1a3a|#4a6ad0
iOS 11|2017|c|ios11
iOS 12|2018|c|ios11|#0a0a1a|#3a4a8a
iOS 13|2019|c|ios11|#000000|#5a3ad0
iOS 14|2020|u|ios14|#0a3a5a|#2ad0b0
iOS 15|2021|c|ios14|#2a1a5a|#d05a9a
iOS 16|2022|u|ios14
iOS 17|2023|u|ios14|#3a1a6a|#ff7a5a
iOS 18|2024|r|ios14|#0a0a1a|#ff5a3a
iOS 26|2025|e|ios26
iOS 27|2026|l|ios26|#120020|#ff3bd0
iPadOS 13|2019|c|ipad
iPadOS 17|2023|c|ipad|#2a1a4a|#a05ae0
iPadOS 18|2024|u|ipad|#0a2a3a|#3ad0c0
iPadOS 26|2025|r|ipad26
iPadOS 27|2026|e|ipad26|#2a0a3a|#ff6ad0
watchOS 1|2015|e|watchos
watchOS 10|2023|u|watchos|#000|#ff9a2a
watchOS 11|2024|u|watchos|#000|#5ac8fa
watchOS 26|2025|r|watchos|#000|#ff5ac0
watchOS 27|2026|e|watchos|#000|#c0ff3a
tvOS 18|2024|u|tvos
tvOS 26|2025|r|tvos|#0a0a1a|#ff7a5a
visionOS 1|2024|e|vision
visionOS 2|2024|e|vision|#2a2a3a|#c0c0e0
visionOS 26|2025|l|vision|#30281e|#e8c890`,
and: `Android M3 (прототип)|2007|s|and1proto
Android 1.0|2008|l|and1
Android 1.5 Cupcake|2009|e|and1|#101010|#c06a8a
Android 1.6 Donut|2009|e|and1|#101010|#c08a3a
Android 2.1 Eclair|2010|r|and2|#0a0a14|#6a8ad0
Android 2.2 Froyo|2010|r|and2|#0a140a|#4ab04a
Android 2.3 Gingerbread|2010|r|and2
Android 3.0 Honeycomb|2011|e|holotab
Android 4.0 Ice Cream Sandwich|2011|u|holo
Android 4.1 Jelly Bean|2012|u|holo|#0a0a1a|#33b5e5
Android 4.4 KitKat|2013|u|kitkat
Android 5.0 Lollipop|2014|c|mat
Android 6.0 Marshmallow|2015|c|mat|#1a2a3a|#e04a6a
Android 7.0 Nougat|2016|c|mat|#1a2a3a|#4a8af4
Android 8.0 Oreo|2017|c|mat8
Android 9 Pie|2018|c|pie
Android 10|2019|c|and10
Android 11|2020|c|and10|#1a1a2a|#5a6af4
Android 12|2021|c|you
Android 13|2022|c|you|#2a2a3a|#a09ae0
Android 14|2023|c|you|#1a3a3a|#7ad0c0
Android 15|2024|u|you|#0a2a2a|#3ddc84
Android 16|2025|u|exp
Android 17|2026|r|exp|#0a1a1a|#3dffb0
Android One|2014|c|mat|#0a1a2a|#4a8ad0
Android Go|2018|u|mat8|#0a1a1a|#2ab0a0
Pixel UI|2016|c|mat8|#1a2a3a|#4285f4
Android TV 9|2018|u|atv
Google TV|2020|u|gtv
Wear OS 2|2018|u|wear
Wear OS 5|2024|r|wear|#000|#8ab4f8
Android XR|2025|e|axr
Fuchsia (Nest Hub)|2021|e|fuchsia`,
sam: `TouchWiz (Galaxy S)|2010|r|tw
TouchWiz Nature UX|2012|r|tw|#0a2a1a|#3ab07a
TouchWiz UX|2014|u|tw2
Grace UX|2016|u|sexp|#0a1a2a|#2a6ab0
Samsung Experience 8|2017|u|sexp
Samsung Experience 9|2018|u|sexp|#1a1a3a|#5a6ad0
One UI 1|2018|c|oneui
One UI 2|2019|c|oneui|#0a1a3a|#4a7af0
One UI 3|2020|c|oneui|#1a2a4a|#5a8af0
One UI 4|2021|c|oneui|#1a1a3a|#6a7af0
One UI 5|2022|c|oneui|#2a1a3a|#8a7af0
One UI 6|2023|c|oneui|#0a2a3a|#3ab0e0
One UI Core|2019|c|oneui|#1a1a2a|#5a6a8a
One UI 7|2025|u|oneui7
One UI 8|2025|u|oneui7|#0a1a3a|#2a8aff
One UI 8.5|2026|r|oneui7|#0a0a2a|#5aa0ff
One UI 9|2026|e|oneui7|#14002a|#ff5aff
One UI Watch|2021|u|wear|#000|#3a6ae0
Tizen (Galaxy Watch)|2018|r|tizenwatch
Samsung Bada 2.0|2011|e|bada
Tizen 2.4 (Samsung Z)|2015|r|tizen`,
xia: `MIUI V5|2013|r|miuiold
MIUI 6|2014|r|miui|#2a1a0a|#ff7a1a
MIUI 8|2016|u|miui|#1a1a2a|#ff8a2a
MIUI 9|2017|u|miui|#0a1a2a|#ff6a2a
MIUI 10|2018|c|miui
MIUI 11|2019|c|miui|#1a1a1a|#ff6a00
MIUI 12|2020|c|miui12
MIUI 13|2021|c|miui12|#0a1a2a|#ff7a2a
MIUI 14|2022|c|miui12|#1a1a1a|#ff6a00
POCO Launcher|2018|c|pocolauncher
HyperOS|2023|u|hyper
HyperOS 2|2024|u|hyper|#1a1a3a|#ff8a3a
HyperOS 3|2025|r|hyper|#0a1a3a|#5ac0ff
HyperOS 4|2026|e|hyperglass`,
hua: `EMUI 3|2014|u|emuiold
EMUI 5|2016|c|emui
EMUI 9|2018|c|emui|#0a0a1a|#d03a3a
EMUI 10|2019|c|emui|#0a1a2a|#e04a4a
EMUI 12|2021|c|emui|#1a0a1a|#cf0a2c
EMUI 14|2023|u|emui|#0a1a2a|#2a6ad0
HarmonyOS 2|2021|u|harmony
HarmonyOS 3|2022|u|harmony|#0a1a2a|#2a6ad0
HarmonyOS 4|2023|u|harmony|#1a0a2a|#a03ad0
HarmonyOS NEXT|2024|e|harmonynext
Magic UI 2|2018|c|magic
Magic UI 6|2022|c|magic|#0a0a2a|#5a5aff
MagicOS 7|2022|u|magic|#0a1a3a|#3a7aff
MagicOS 9|2024|u|magic|#1a0a2a|#8a5aff
MagicOS 10|2025|r|magic|#0a1a2a|#2ad0ff`,
bbk: `ColorOS 3|2016|u|colorosold
ColorOS 7|2019|c|coloros
ColorOS 11|2020|c|coloros|#0a1a2a|#2ad0a0
ColorOS 13|2022|c|coloros|#0a2a2a|#2ab0d0
ColorOS 14|2023|c|coloros|#0a1a1a|#3ad08a
ColorOS 15|2024|u|coloros|#0a1a2a|#2ad0a0
ColorOS 16|2025|r|coloros|#0a2a3a|#5af0d0
OxygenOS 4|2016|u|oxygenold
OxygenOS 10|2019|c|oxygen
OxygenOS 11|2020|c|oxygen|#0a0a0a|#ff3a3a
OxygenOS 14|2023|c|oxygen|#1a0a0a|#ff4a2a
OxygenOS 15|2024|u|oxygen|#0a0a0a|#ff2a4a
OxygenOS 16|2025|r|oxygen|#140a0a|#ff6a3a
Hydrogen OS|2015|r|hydrogen
realme UI 1.0|2020|c|realme
realme UI 4.0|2023|c|realme|#1a1a0a|#ffd83a
realme UI 6.0|2024|u|realme|#2a1a0a|#ffb02a
realme UI 7.0|2025|r|realme|#1a1a00|#e0ff3a
Funtouch OS 2|2014|u|funtouchold
Funtouch OS 9|2018|c|funtouch
Funtouch OS 12|2021|c|funtouch|#0a1a3a|#3a6aff
Funtouch OS 14|2023|c|funtouch|#0a0a2a|#5a5aff
Funtouch OS 15|2024|u|funtouch|#0a1a2a|#2a8aff
Monster UI (iQOO)|2019|r|funtouch|#0a0a0a|#ffcc00
OriginOS 1|2020|u|origin
OriginOS 4|2023|u|origin|#1a0a3a|#8a5aff
OriginOS 5|2024|r|origin|#0a1a3a|#3a9aff
OriginOS 6|2025|e|origin|#0a2a3a|#5af0ff`,
oem: `HTC Sense 1.0|2009|e|senseold
HTC Sense 3.0|2011|r|sense
HTC Sense 6|2014|r|sense|#0a1a1a|#5ab03a
HTC Sense 10|2016|u|sense10
Motorola MotoBlur|2009|e|blur
Motorola My UX|2021|c|moto
Motorola Hello UI|2023|c|moto|#0a0a2a|#5a3aff
LG Optimus UI|2011|r|lgold
LG UX 4.0|2015|u|lg
LG UX 9|2019|u|lg|#0a0a1a|#c0305a
Sony Timescape UI|2010|e|xperiaold
Xperia Home|2014|u|xperia
Asus ZenUI 2|2015|u|zen
Asus ZenUI 8|2021|c|zen|#0a1a2a|#3a8ad0
ROG UI|2018|r|rog
Lenovo Vibe UI|2014|r|vibe
ZUI 4|2018|u|zui
ZUI 15|2023|u|zui|#0a1a3a|#3aa0ff
Flyme 4|2014|r|flyme
Flyme 8|2019|u|flyme|#0a1a2a|#2a9aff
Flyme 10|2022|u|flyme|#0a0a2a|#3a8aff
Flyme AIOS|2024|r|flyme|#0a1a3a|#5ac0ff
Nothing OS 1.0|2022|u|nothing
Nothing OS 2.0|2023|u|nothing|#000|#ff3a3a
Nothing OS 3.0|2024|r|nothing|#0a0a0a|#e0e0e0
Nothing OS 4.0|2025|r|nothing|#000|#ff5a2a
Smartisan OS|2014|e|smartisan
JoyUI (Black Shark)|2018|e|gamer
Red Magic OS 9|2023|r|gamer|#0a0000|#ff2a00
ZTE MiFavor UI|2016|u|mifavor
ZTE MyOS 13|2022|c|myos
Nubia UI|2015|u|nubia
LeEco EUI|2015|e|eui
Gionee Amigo OS|2014|e|amigo
Coolpad Cool UI|2015|e|cool
Infinix XOS 13|2023|c|xos
Infinix XOS 15|2025|u|xos|#0a1a2a|#3af0d0
Tecno HiOS 13|2023|c|hios
Tecno HiOS 15|2025|u|hios|#0a0a2a|#3a7aff
itel OS 14|2024|c|itel
Essential OS|2017|r|essential
YotaPhone UI|2013|l|yota
BlackBerry Hub (Android)|2015|r|bbandroid
Nokia X Platform|2014|e|nokiax
Fire OS 5|2015|c|fire
Fire OS 8|2022|c|fire|#0a1a2a|#ffa020`,
rom: `CyanogenMod 7|2011|r|romold
CyanogenMod 13|2015|u|rom|#0a1a1a|#1ab0b0
Cyanogen OS 12|2015|r|rom|#0a0a0a|#2ad0d0
Paranoid Android|2012|r|romholo
AOKP|2012|r|romholo|#0a0a14|#ff3a8a
OmniROM|2013|r|rom|#0a1a2a|#3a8ad0
Resurrection Remix|2014|r|rom|#1a0a1a|#d03ad0
LineageOS 14|2016|u|rom
LineageOS 21|2024|u|romyou|#0a1a1a|#167c80
LineageOS 23|2025|r|romyou|#0a1a1a|#2ab0a0
Pixel Experience|2017|u|romyou
Evolution X|2019|u|romyou|#0a0a2a|#7a5aff
crDroid|2017|u|romyou|#0a1a0a|#3ad06a
ArrowOS|2019|u|romyou|#0a1a2a|#2a9ad0
PixelOS|2021|u|romyou|#1a1a2a|#8ab4f8
GrapheneOS|2019|r|graphene
CalyxOS|2020|r|romyou|#0a1a1a|#2ad0b0
/e/OS|2018|u|eos
Bliss OS|2016|r|phoenix|#0a1a2a|#3ab0e0
Phoenix OS|2016|r|phoenix|#1a0a0a|#ff6a3a
Remix OS|2016|e|phoenix|#0a0a1a|#2a8aff
PrimeOS|2018|r|phoenix|#0a0a14|#ffb02a
CyanogenMod 4|2009|l|romold|#000000|#3ad0d0
Villain ROM|2010|e|romold|#0a0000|#d03a3a
Replicant|2010|l|romold|#0a0a0a|#9a9a9a
MIUI ROM (первый порт)|2010|e|romold|#1a0a00|#ff6a00
CyanogenMod 9|2012|r|romholo|#0a0a14|#3ad0d0
CyanogenMod 10|2012|r|romholo|#0a0a14|#2ab4c8
CyanogenMod 11|2013|u|romholo|#0a1414|#1aa0a0
CyanogenMod 12|2014|u|rom|#0a1a1a|#1ab0b0
SlimROM|2012|r|romholo|#0a0a0a|#e0e0e0
MoKee OS|2012|r|romholo|#0a0a1a|#ff4a4a
Liquid Smooth|2013|r|romholo|#0a0a1a|#3a8aff
CarbonROM|2013|r|romholo|#0a0a0a|#6a6a6a
PAC-ROM|2013|e|romholo|#0a0a14|#ffcc00
Dirty Unicorns|2013|r|rom|#1a0a1a|#ff3aa0
AICP|2014|u|rom|#0a141a|#2ab0ff
Copperhead OS|2014|e|graphene|#0a0a0a|#ff8a3a
DivestOS|2015|r|rom|#0a1a0a|#6ad03a
xiaomi.eu|2015|u|rom|#1a0a00|#ff7a1a
Validus|2015|u|rom|#0a0a1a|#4a6aff
Nitrogen OS|2016|r|rom|#0a141a|#3ad0ff
BlissROM|2016|u|rom|#0a0a1a|#3ab0e0
AOSiP|2017|u|rom|#0a141a|#2ad0b0
DotOS|2017|u|rom|#0a0a1a|#ff4a8a
Havoc OS|2018|u|romyou|#0a0a14|#b03aff
Pixel Dust|2018|u|romyou|#0a0a1a|#ffb4ff
Syberia OS|2018|r|romyou|#0a0a14|#3a9aff
Statix OS|2018|r|romyou|#0a0a0a|#e0e0e0
LineageOS for microG|2018|r|romyou|#0a1a10|#3ad06a
DerpFest|2019|u|romyou|#1a0a0a|#ff6a3a
Descendant|2019|r|romyou|#0a0a14|#7a8aff
Potato Open Sauce|2019|r|romyou|#1a1400|#d0a03a
StagOS|2019|u|romyou|#0a1a1a|#3ad0a0
Ancient OS|2020|u|romyou|#1a1000|#e0a040
Corvus OS|2020|u|romyou|#0a0a0a|#ff3a3a
Octavi OS|2020|u|romyou|#0a0a1a|#5a8aff
ShapeShiftOS|2020|r|romyou|#0a141a|#2ab0d0
Project Sakura|2020|u|romyou|#1a0a10|#ff9ac0
iodéOS|2020|r|romyou|#0a141a|#3ac0d0
LineageOS 18.1|2021|c|romyou|#0a1a1a|#167c80
Cherish OS|2021|u|romyou|#1a0a14|#ff6ab0
Superior OS|2021|u|romyou|#0a0a14|#3a6aff
ProtonAOSP|2021|r|romyou|#0a0a0a|#8a5aff
LeOS|2021|e|romyou|#0a140a|#6ab03a
LineageOS 20|2022|c|romyou|#0a1a1a|#1a8c88
Project Elixir|2022|u|romyou|#0a0a1a|#9a6aff
Nameless AOSP|2022|u|romyou|#0a0a0a|#d0d0d0
Spark OS|2022|u|romyou|#1a0a00|#ff9a1a
YAAP|2022|r|romyou|#0a0a14|#3ad0ff
RisingOS|2023|u|romyou|#1a0a00|#ff6a1a
Matrixx|2023|u|romyou|#0a1a0a|#3aff6a
Infinity X|2023|u|romyou|#0a0a1a|#6a3aff
Paranoid Android Topaz|2023|r|romyou|#0a0a14|#2ad0ff
crDroid 11|2025|u|romyou|#0a1a0a|#3ad06a
Evolution X 10|2025|u|romyou|#0a0a2a|#8a6aff
AxionOS|2024|r|romyou|#0a0a14|#3a8aff
AOSP (чистая сборка)|2008|e|romold|#0a0a0a|#3ddc84`,
mob: `Palm OS 5|2002|e|palm
Palm OS Cobalt|2004|s|palm|#1a1a2a|#8a6ad0
Series 40|2005|e|s40
Symbian S60v3|2006|e|s60
Sony Ericsson OSE|2006|e|s40|#0a1a0a|#7ac03a
Symbian^3|2010|r|sym3
Nokia Belle|2011|r|sym3|#0a0a1a|#3a8ad0
Nokia Asha|2013|r|asha
Maemo 5|2009|e|maemo
MeeGo Harmattan|2011|e|meego
BlackBerry OS 7|2011|e|bbos
BlackBerry 10|2013|e|bb10
Palm webOS|2009|l|webos
HP webOS 3|2011|e|webostab
webOS TV 6|2021|u|webostv
Firefox OS|2013|e|ffos
KaiOS 2.5|2018|u|kaios
KaiOS 3|2021|u|kaios|#1a0a3a|#7a3ad0
Sailfish OS|2013|r|sailfish
Ubuntu Touch|2014|r|ubtouch
postmarketOS|2017|r|pmos
Tizen 3.0|2017|r|tizen|#0a1a2a|#3aa0d0
Аврора|2019|r|aurora`,
lin: `Slackware 1.0|1993|l|linux-tty
Debian 1.1|1996|l|fvwm
Red Hat Linux 5.2|1998|e|fvwm95
Mandrake Linux 7|2000|e|kde2
SUSE Linux 7|2000|e|kde2|#0a3a1a|#4ab05a
Knoppix|2000|e|kde3
Red Hat Linux 9|2003|e|bluecurve
Fedora Core 1|2003|e|bluecurve|#0a1a4a|#3a6ab4
SUSE Linux 9|2004|e|kde3|#0a3a1a|#73ba25
Ubuntu 4.10|2004|e|gnome2ubu
Ubuntu 8.04|2008|r|gnome2ubu|#2a1a0a|#c08a3a
Ubuntu 10.04|2010|r|gnome2ubu10
Linux Mint 9|2010|r|gnome2mint
Ubuntu 12.04|2012|u|unity
Ubuntu 18.04|2018|c|gnomeubu
Ubuntu 22.04|2022|c|gnomeubu|#3a0a2a|#e95420
Ubuntu 24.04|2024|c|gnomeubu|#2a0a1a|#ff7a3a
Ubuntu 25.10|2025|u|gnomeubu|#1a0a2a|#ff9a3a
Kubuntu|2005|c|kde|#0a1a3a|#0079c1
Xubuntu|2006|c|xfce
Lubuntu|2008|c|lxqt
Ubuntu MATE|2014|c|mate
Ubuntu Budgie|2016|c|budgie|#0a1a3a|#3a6ad0
Ubuntu Kylin|2013|u|ukui
Debian 12|2023|c|gnome|#1a0a10|#d70a53
Debian 13|2025|u|gnome|#14080e|#e03a6a
Fedora 42|2025|u|gnome|#0b1a3a|#3c6eb4
RHEL 9|2022|r|gnome|#1a0000|#ee0000
RHEL 10|2025|r|gnome|#140000|#ff3a3a
CentOS 7|2014|u|gnomeclassic|#1a0a2a|#9ccd2a
Rocky Linux 9|2022|u|gnome|#0a2a1a|#10b981
AlmaLinux 9|2022|u|gnome|#0a1a2a|#ff4a4a
openSUSE Leap 15|2018|u|kde|#0a2a1a|#73ba25
openSUSE Tumbleweed|2014|u|kde|#0a2a2a|#35b9ab
Mandriva 2011|2011|e|rosa
ROSA Fresh|2012|u|rosa|#0a1a3a|#2a9ad0
Mageia 9|2023|u|kde|#0a1a3a|#2397d4
PCLinuxOS|2003|r|kde3|#1a1a3a|#3a7ad0
Linux Mint 22|2024|c|cinnamon
LMDE 6|2023|u|cinnamon|#0a1a0a|#5ab03a
MX Linux 23|2023|c|xfce|#0a0a1a|#3a6ad0
antiX 23|2023|u|icewm
Manjaro|2011|u|kde|#0a2a1a|#35bf5c
EndeavourOS|2019|u|kde|#1a0a2a|#7f3fbf
Garuda Linux|2020|r|kdedark
CachyOS|2021|r|kde|#0a1a1a|#00c8a0
Arch Linux|2002|r|linux-tty|#0a1a2a|#1793d1
Gentoo|2002|e|linux-tty|#14101e|#9a8ad0
Void Linux|2008|r|linux-tty|#0a1a0a|#478061
Alpine Linux|2005|u|linux-tty|#0a1a2a|#1a7fb0
NixOS|2003|r|linux-tty|#0a1a3a|#7eb3e0
Linux From Scratch|1999|l|linux-tty|#000|#4a8a4a
Slackware 15|2022|e|linux-tty|#0a0a1a|#5a6aaa
elementary OS 7|2023|u|pantheon
elementary OS 8|2024|u|pantheon|#1a1a3a|#3689e6
Pop!_OS 22.04|2022|u|popgnome
Pop!_OS 24.04 COSMIC|2025|r|cosmic
Zorin OS 17|2023|c|zorin
Zorin OS 18|2025|u|zorin|#0a1a3a|#3ac0ff
Kali Linux|2013|r|kali
Parrot OS|2013|r|parrot
BlackArch|2013|e|openbox
Tails|2009|r|gnomeclassic|#1a0a2a|#56347c
Qubes OS|2012|e|qubes
Deepin 20|2020|u|deepin
Deepin 23|2024|u|deepin|#0a1a2a|#3ac0ff
UOS|2019|r|deepin|#0a0a2a|#3a6aff
Astra Linux|2008|u|fly
ALT Linux|2001|c|mate|#1a1a0a|#f0b030
РЕД ОС|2018|u|mate|#2a0a0a|#e03a3a
Calculate Linux|2007|r|xfce|#0a1a2a|#3a8ac0
Solus|2015|r|budgie|#0a1a2a|#5294e2
Bodhi Linux|2011|r|moksha
Peppermint OS|2010|u|xfce|#1a0a0a|#e04a4a
Linux Lite|2012|c|xfce|#0a1a2a|#2a8ae0
Trisquel|2007|u|mate|#0a0a2a|#3a5ad0
Puppy Linux|2003|r|jwm
Tiny Core Linux|2008|e|flwm
Damn Small Linux|2005|e|fluxbox
Raspberry Pi OS|2012|c|raspi
Endless OS|2016|r|endless
Clear Linux|2015|r|gnome|#0a1a3a|#3aa0e0
Nobara|2022|r|kde|#0a0a1a|#ff3a5a
Bazzite|2023|r|kde|#0a0a2a|#8a5aff
KDE neon|2016|u|kde|#0a1a2a|#2ab0e0
SteamOS 1.0|2013|e|steam|#10141a|#c0c0c0
SteamOS 3|2022|r|steam
ChromeOS|2011|u|chromeos
ChromeOS Flex|2022|u|chromeos|#1a1a2a|#8ab4f8
FydeOS|2018|r|chromeos|#0a1a2a|#2a9ad0
Linspire|2002|e|fly|#0a1a3a|#2a6ad0
Batocera|2017|r|batocera
LibreELEC|2016|u|kodi`,
unx: `Unix V7|1979|l|unix
BSD 4.3|1986|l|bsd
FreeBSD 14|2023|r|bsd
OpenBSD 7.6|2024|e|fvwmbsd
NetBSD 10|2024|e|ctwm
DragonFly BSD|2004|e|bsd|#0a0a1a|#5a7ad0
GhostBSD|2009|r|mate|#0a0a14|#5a5ad0
MidnightBSD|2007|e|xfce|#0a0a1a|#c0c0ff
Minix 3|2005|e|unix|#000|#4ad04a
Solaris 2.6|1997|l|cde
Solaris 10|2005|e|jds
OpenSolaris|2008|e|jds|#1a0a2a|#ff8a2a
OpenIndiana|2010|e|mate|#0a1a2a|#2a8ad0
HP-UX 11i|2000|l|cde|#3a5a7a|#8aa0c0
AIX 7|2010|l|cde|#2a3a5a|#6a8ab0
IRIX 6.5|1998|l|irix
Plan 9|1992|l|rio
QNX 4 Demo Disk|1999|l|qnx`,
ret: `Xerox Star 8010|1981|l|xerox
Atari TOS|1985|l|gem
GEM Desktop|1985|l|gem|#00a8a8|#ffffff
GEOS|1986|l|geos
GeoWorks Ensemble|1990|l|geos|#2a5a8a|#a0c0e0
Oberon System|1987|l|xerox|#f0f0e8|#3a3a3a
AmigaOS 1.3|1988|l|amiga13
AmigaOS 3.1|1994|l|amiga
AmigaOS 4.1|2008|e|amiga4
MorphOS 3|2012|e|amiga4|#0a0a2a|#5a5ad0
AROS|1995|e|amiga|#5a6a8a|#ff8a3a
RISC OS 3|1992|l|riscos
RISC OS 5|2002|e|riscos|#5a6a7a|#c8d0d8
OS/2 Warp 4|1996|l|os2
eComStation 2|2010|e|os2|#1a3a5a|#6a9ac0
ArcaOS 5|2017|e|os2|#0a2a4a|#4a8ad0
BeOS R5|2000|l|beos
Haiku R1/beta5|2024|e|beos|#2a4a7a|#f0c040
NeXTSTEP 3.3|1995|l|next
OPENSTEP 4.2|1996|l|next|#3a4a5a|#2a2a2a
MenuetOS|2000|e|menuet
KolibriOS|2004|e|menuet|#0a2a1a|#3ac07a
SerenityOS|2018|e|serenity
Redox OS|2015|e|redox
Genode Sculpt|2018|e|sculpt
SkyOS|2004|l|skyos
Visopsys|1999|e|visopsys
MironOS 1126|2026|s|mironos
System Generator OS|2026|s|sgos`
};

/* ---------- сборка базы ---------- */
const HUE = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
SG.hash = HUE;
const slug = s => s.toLowerCase().replace(/[^a-z0-9а-яё]+/gi, '-').replace(/^-|-$/g, '');
SG.ITEMS = []; SG.BYID = {};
for (const g in DB) {
  DB[g].trim().split('\n').forEach(line => {
    const [name, year, r, preset, c1, c2] = line.split('|').map(x => x && x.trim());
    const skin = SK[preset];
    if (!skin) throw new Error('Нет пресета ' + preset + ' для ' + name);
    let id = slug(name); while (SG.BYID[id]) id += '-x';
    const it = {
      id, name, year: +year, r, preset, g, skin,
      c1: c1 || skin.c1 || '#1a2a4a', c2: c2 || skin.c2 || '#3a7ad0',
      dev: skin.dev || 'pc', idx: SG.ITEMS.length
    };
    if (it.c1.length === 4) it.c1 = '#' + it.c1[1] + it.c1[1] + it.c1[2] + it.c1[2] + it.c1[3] + it.c1[3];
    if (it.c2.length === 4) it.c2 = '#' + it.c2[1] + it.c2[1] + it.c2[2] + it.c2[2] + it.c2[3] + it.c2[3];
    it.concept = /концепт|прототип/i.test(name) || ['windows-neptune', 'mac-os-copland', 'palm-os-cobalt', 'mironos-1126', 'system-generator-os'].includes(id);
    SG.ITEMS.push(it); SG.BYID[id] = it;
  });
}
SG.POOL = {}; SG.ORDER.forEach(r => SG.POOL[r] = SG.ITEMS.filter(i => i.r === r));
SG.DEV_NAME = { pc: 'Компьютер', phone: 'Смартфон', tablet: 'Планшет', watch: 'Часы', tv: 'Телевизор', xr: 'Гарнитура', keypad: 'Кнопочный телефон', qwerty: 'QWERTY-смартфон', pda: 'КПК', wheel: 'Плеер' };

/* ---------- кейсы ---------- */
const MOBILE_G = ['and', 'sam', 'xia', 'hua', 'bbk', 'oem', 'rom'];

/* 5.3: легендарные и секретные падают заметно чаще (×3 и ×4, эпические ×1,5), обычные — реже */
// 5.3.1: цена кейса считается по «обычному» выпадению (без легендарных и секретных — это джекпот сверху),
// иначе почти каждое открытие было в минус: кейс за $3 000 и телефон за $1 000.
SG.fairPrice = (c, rar, mul, target) => { const W = { l: .45, s: .15 }, ks = Object.keys(c.odds), main = ks.filter(r => !W[r]), use = main.length ? ks : ks;
  const t = ks.reduce((a, r) => a + c.odds[r], 0); let ev = 0; use.forEach(r => ev += c.odds[r] / t * rar[r].base * (main.length ? (W[r] || 1) : 1));
  c.price = Math.max(c.minPrice || 100, Math.round(ev * mul / target / 10) * 10); };
SG.boostOdds = o => { if (o.c == null && o.u == null) { if (o.s != null && o.l != null && o.e == null) { o.s = Math.min(15, o.s * 2.5); o.l = 100 - o.s; } else if (o.e != null) { const l0 = o.l || 0, s0 = o.s || 0; o.l = l0 * 1.6; o.s = s0 * 3; o.e = Math.max(40, o.e - (o.l - l0) - (o.s - s0)); } return o; }
  const add = (k, m) => { if (o[k] == null) return 0; const d = o[k] * (m - 1); o[k] += d; return d; };
  const d = add('e', 1.5) + add('l', 3) + add('s', 4); const base = o.c != null ? 'c' : 'u'; o[base] = Math.max(5, o[base] - d); return o; };
SG.CASES = [
  { id: 'mini', n: 'Мини-кейс', d: 'Дёшево: только обычные, необычные и редкие', price: 240, lvl: 1, col: ['#5a6a7a', '#252d38'], glyph: 'box',
    odds: { c: 78, u: 19, r: 3 }, pool: () => true },
  { id: 'base', n: 'Базовый кейс', d: 'Все системы подряд', price: 520, lvl: 1, col: ['#4a5a7a', '#1f2840'], glyph: 'chip',
    odds: { c: 60, u: 27, r: 9.6, e: 3, l: .36, s: .04 }, pool: () => true },
  { id: 'droid', n: 'Кейс «Андроид»', d: 'Android и все его оболочки', price: 560, lvl: 2, col: ['#3a8a3a', '#14361a'], glyph: 'phone',
    odds: { c: 58, u: 28, r: 10.3, e: 3.2, l: .45, s: .05 }, pool: i => MOBILE_G.includes(i.g) },
  { id: 'win', n: 'Кейс «Окна»', d: 'DOS, Windows, Windows Mobile', price: 650, lvl: 3, col: ['#2a6ad0', '#0a2050'], glyph: 'monitor',
    odds: { c: 55, u: 28, r: 12, e: 4.3, l: .62, s: .08 }, pool: i => ['dos', 'win', 'wmob'].includes(i.g) },
  { id: 'rom', n: 'Кейс «Прошивки»', d: 'Кастомные прошивки Android', price: 620, lvl: 4, col: ['#167c80', '#06262a'], glyph: 'download',
    odds: { c: 52, u: 30, r: 13, e: 4.4, l: .55, s: .05 }, pool: i => i.g === 'rom' },
  { id: 'nix', n: 'Кейс «Терминал»', d: 'Linux, BSD и Unix', price: 560, lvl: 5, col: ['#1a1a1a', '#2ec27e'], glyph: 'term',
    odds: { c: 57, u: 28, r: 11, e: 3.5, l: .5 }, pool: i => ['lin', 'unx'].includes(i.g) },
  { id: 'mac', n: 'Кейс Mac и iOS', d: 'Компьютеры, телефоны, часы и ТВ', price: 720, lvl: 6, col: ['#c8ccd4', '#5a6070'], glyph: 'tablet',
    odds: { c: 52, u: 29, r: 13.5, e: 4.6, l: .8, s: .1 }, pool: i => ['mac', 'ios'].includes(i.g) },
  { id: 'retro', n: 'Ретро-кейс', d: 'Всё, что вышло до 2006 года', price: 1400, lvl: 10, col: ['#c8b890', '#5a4a2a'], glyph: 'floppy',
    odds: { u: 48, r: 37, e: 13, l: 1.8, s: .2 }, pool: i => i.year <= 2005 },
  { id: 'prem', n: 'Премиум кейс', d: 'Больше шансов на редкие', price: 2600, lvl: 15, col: ['#7a3bff', '#2a0a6a'], glyph: 'star',
    odds: { u: 30, r: 40, e: 25, l: 4.5, s: .5 }, pool: () => true },
  { id: 'ultra', n: 'Ультра кейс', d: 'Только эпические и выше', price: 5600, lvl: 30, col: ['#ff9a1a', '#a01a3a'], glyph: 'crown',
    odds: { e: 86, l: 13.4, s: .6 }, pool: () => true },
  { id: 'secret', n: 'Секретный кейс', d: 'Легендарные и секретные', price: 16000, lvl: 45, col: ['#1a0008', '#ff2d6f'], glyph: 'question',
    odds: { l: 96, s: 4 }, pool: () => true }
];
SG.CASES.forEach(c => { if (c.id !== 'mini') { SG.boostOdds(c.odds); SG.fairPrice(c, SG.RAR, 1.12 * 1.6, 1.15); } });
SG.CASE = {}; SG.CASES.forEach(c => SG.CASE[c.id] = c);

/* ---------- улучшения ---------- */
SG.UPG = [
  { id: 'slow', n: 'Замедлитель', d: 'Полоска слайдера движется медленнее: −7% скорости за уровень.', max: 5, cost: [1300, 4000, 11000, 30800, 88000], g: 'snail' },
  { id: 'wide', n: 'Широкий центр', d: 'Зелёная и жёлтая зоны шире: +12% за уровень.', max: 5, cost: [1800, 5300, 15400, 44000, 121000], g: 'target' },
  { id: 'magnet', n: 'Магнит', d: 'Возле центра полоска притормаживает — легче попасть.', max: 3, cost: [6600, 26400, 88000], g: 'magnet' },
  { id: 'combo', n: 'Комбо-чип', d: 'Серия идеальных попаданий даёт больше: +0,05× за шаг серии.', max: 3, cost: [11000, 44000, 132000], g: 'fire' },
  { id: 'extra', n: 'Четвёртая попытка', d: 'В слайдере 4 попытки, в зачёт идут 3 лучшие.', max: 1, cost: [55000], g: 'plus' },
  { id: 'luck', n: 'Удача', d: 'Выше шанс редких систем и особых изданий в кейсах.', max: 5, cost: [4500, 15000, 45000, 135000, 360000], g: 'clover' },
  { id: 'trader', n: 'Торговец', d: '+4% к цене продажи за уровень.', max: 5, cost: [2200, 6600, 19800, 59400, 176000], g: 'coin' },
  { id: 'ssd', n: 'SSD-накопитель', d: 'Системы загружаются почти мгновенно.', max: 1, cost: [4400], g: 'bolt' },
  { id: 'analyst', n: 'Аналитик рынка', d: 'Биржа показывает прогноз курса.', max: 1, cost: [17600], g: 'chart' }
];
SG.UPGM = {}; SG.UPG.forEach(u => SG.UPGM[u.id] = u);

/* ---------- колесо удачи ---------- */
SG.WHEEL = [
  { t: 'money', v: 150, w: 24, n: '$150' },
  { t: 'xp', v: 250, w: 16, n: '+250 XP' },
  { t: 'money', v: 400, w: 18, n: '$400' },
  { t: 'case', c: 'mini', w: 14, n: 'Мини-кейс' },
  { t: 'case', c: 'base', w: 11, n: 'Базовый кейс' },
  { t: 'money', v: 1000, w: 9, n: '$1 000' },
  { t: 'case', c: 'prem', w: 3, n: 'Премиум кейс' },
  { t: 'money', v: 2500, w: 4, n: '$2 500' },
  { t: 'money', v: 10000, w: 1, n: 'ДЖЕКПОТ $10 000', jack: 1 }
];
SG.WHEEL_CD = 8 * 3600 * 1000;

/* ---------- акцентные цвета Metro ---------- */
SG.ACCENTS = [
  ['лайм', '#a4c400'], ['зелёный', '#60a917'], ['изумрудный', '#008a00'], ['бирюзовый', '#00aba9'],
  ['голубой', '#1ba1e2'], ['кобальт', '#0050ef'], ['индиго', '#6a00ff'], ['фиолетовый', '#aa00ff'],
  ['розовый', '#f472d0'], ['пурпурный', '#d80073'], ['малиновый', '#a20025'], ['красный', '#e51400'],
  ['оранжевый', '#fa6800'], ['янтарный', '#f0a30a'], ['жёлтый', '#e3c800'], ['коричневый', '#825a2c'],
  ['оливковый', '#6d8764'], ['стальной', '#647687'], ['сиреневый', '#76608a'], ['серо-бежевый', '#87794e']
];

/* ---------- приложения внутри систем ---------- */
SG.APPS = {
  slider:   { n: 'Слайдер', g: 'slider', c: '#ffb300' },
  files:    { n: 'Файлы', g: 'folder', c: '#f4b400' },
  browser:  { n: 'Браузер', g: 'globe', c: '#1e88e5' },
  mail:     { n: 'Почта', g: 'mail', c: '#3949ab' },
  music:    { n: 'Музыка', g: 'music', c: '#e91e63' },
  photos:   { n: 'Галерея', g: 'photo', c: '#ff7043' },
  camera:   { n: 'Камера', g: 'camera', c: '#546e7a' },
  notes:    { n: 'Заметки', g: 'notes', c: '#f9a825' },
  maps:     { n: 'Карты', g: 'map', c: '#43a047' },
  clock:    { n: 'Часы', g: 'clock', c: '#37474f' },
  settings: { n: 'Настройки', g: 'gear', c: '#78909c' },
  calc:     { n: 'Калькулятор', g: 'calc', c: '#fb8c00' },
  weather:  { n: 'Погода', g: 'weather', c: '#29b6f6' },
  msgs:     { n: 'Сообщения', g: 'chat', c: '#43a047' },
  phone:    { n: 'Телефон', g: 'phone', c: '#2e7d32' },
  contacts: { n: 'Контакты', g: 'person', c: '#8d6e63' },
  calendar: { n: 'Календарь', g: 'calendar', c: '#e53935' },
  store:    { n: 'Магазин', g: 'bag', c: '#1976d2' },
  term:     { n: 'Терминал', g: 'term', c: '#263238' },
  video:    { n: 'Видео', g: 'play', c: '#d32f2f' },
  paint:    { n: 'Рисовалка', g: 'brush', c: '#8e24aa' },
  mines:    { n: 'Сапёр', g: 'mine', c: '#607d8b' },
  snake:    { n: 'Змейка', g: 'snake', c: '#7cb342' },
  about:    { n: 'О системе', g: 'info', c: '#5c6bc0' },
  trash:    { n: 'Корзина', g: 'trash', c: '#8a8f98' }
};
SG.APP_ORDER = ['slider', 'browser', 'files', 'mail', 'music', 'photos', 'camera', 'notes', 'maps', 'clock', 'calc', 'weather', 'msgs', 'phone', 'contacts', 'calendar', 'store', 'term', 'video', 'paint', 'mines', 'snake', 'settings', 'about'];

})(window.SG);
