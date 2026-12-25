/* Ouverture A : le mot monte derrière la crête, suit un peu la souris, et redescend derrière la montagne au défilement. */
(function () {
  'use strict';
  var H = document.querySelector('.ha'); if (!H) return;
  function go() { H.classList.add('go'); }
  Promise.all([].map.call(H.querySelectorAll('.ha-c img'), function (i) { return i.decode ? i.decode().catch(function () {}) : 0; })).then(go); setTimeout(go, 2000);
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var g = H.querySelector('.ha-g'), x = 0, xc = 0, y = 0, yc = 0, run = false;
  function tour() {
    xc += (x - xc) * .08; yc += (y - yc) * .22; g.style.transform = 'translate3d(' + xc.toFixed(2) + 'px,' + yc.toFixed(2) + 'px,0)';
    if (Math.abs(x - xc) > .1 || Math.abs(y - yc) > .1) requestAnimationFrame(tour); else run = false;
  }
  function lance() { if (!run) { run = true; requestAnimationFrame(tour); } }
  addEventListener('scroll', function () { y = Math.min(scrollY, H.offsetHeight) * .45; lance(); }, { passive: true });
  if (matchMedia('(hover:hover)').matches) H.addEventListener('pointermove', function (e) { x = (e.clientX / innerWidth - .5) * -30; lance(); });
})();
