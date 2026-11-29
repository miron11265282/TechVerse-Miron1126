/* miron1126 TechVerse — запуск */
'use strict';
(function (SG) {
  SG.load();
  // настройки из C#-лаунчера (EXE): качество графики, живой фон, эффекты
  const L = SG.NATIVE && SG.NATIVE.launch;
  if (L) { if (L.quality) SG.S.set.gfx = L.quality; if (L.live) SG.S.set.live = L.live; if (L.fx) SG.S.set.fx = L.fx; }
  SG.fx.init();
  SG.mkCatchUp();
  setInterval(() => SG.mkStep(), 20000);
  SG.nightCheck(); setInterval(() => SG.nightCheck(), 60000);
  SG.checkAch();
  SG.ui.init();
  const sp = document.getElementById('splash');
  setTimeout(() => { sp.classList.add('out'); setTimeout(() => sp.remove(), 500); }, 1100);
})(window.SG);
