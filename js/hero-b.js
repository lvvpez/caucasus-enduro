/* Ouverture B : le grand titre glisse derrière la crête quand on défile et répond un peu à la souris. */
(function () {
  'use strict';
  var H = document.querySelector('.hb'); if (!H || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  var g = H.querySelector('.hb-g'), x = 0, xc = 0, y = 0, yc = 0, run = false, pret = false;
  setTimeout(function () { g.style.animation = 'none'; pret = true; }, 1250);
  function tour() {
    xc += (x - xc) * .08; yc += (y - yc) * .22; if (pret) g.style.transform = 'translate3d(' + xc.toFixed(2) + 'px,' + yc.toFixed(2) + 'px,0)';
    if (Math.abs(x - xc) > .1 || Math.abs(y - yc) > .1) requestAnimationFrame(tour); else run = false;
  }
  function lance() { if (!run) { run = true; requestAnimationFrame(tour); } }
  addEventListener('scroll', function () { y = Math.min(scrollY, H.offsetHeight) * .38; lance(); }, { passive: true });
  if (matchMedia('(hover:hover)').matches) H.addEventListener('pointermove', function (e) { x = (e.clientX / innerWidth - .5) * -22; lance(); });
})();
