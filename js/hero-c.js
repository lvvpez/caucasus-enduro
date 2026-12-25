/* Ouverture C : on choisit une durée, les circuits de cette durée défilent ; la plaque montre le point haut et le vrai profil du circuit affiché. Le casque suit la souris. */
(function () {
  'use strict';
  var H = document.querySelector('.hc'); if (!H) return;
  var P = H.querySelector('.hc-pl'), d = JSON.parse(document.getElementById(P.dataset.hc).textContent), j = '5', i = 0;
  var n = P.querySelector('.hc-n'), nb = n.querySelector('b'), pf = n.querySelector('path'), t = P.querySelector('.hc-t'), voir = P.querySelector('[data-voir]'), suiv = P.querySelector('[data-suiv]'), rang = P.querySelector('[data-rang]'), bt = [].slice.call(P.querySelectorAll('.hc-j button'));
  function rejoue(x) { x.classList.remove('ch'); void x.offsetWidth; x.classList.add('ch'); }
  function pose() {
    var L = d.t[j], c = L[i]; nb.textContent = c.z; pf.setAttribute('d', c.s); bt.forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.j === j ? 'true' : 'false'); });
    t.href = voir.href = c.h; t.querySelector('b').textContent = c.n; t.querySelector('span').textContent = c.a; t.querySelector('em').textContent = c.p + ' ' + c.u;
    rang.textContent = d.sur.replace('{i}', i + 1).replace('{n}', L.length); suiv.disabled = L.length < 2; rejoue(n); rejoue(t);
  }
  bt.forEach(function (b) { b.addEventListener('click', function () { j = b.dataset.j; i = 0; pose(); }); });
  suiv.addEventListener('click', function () { i = (i + 1) % d.t[j].length; pose(); });
  if (matchMedia('(prefers-reduced-motion:reduce)').matches || !matchMedia('(hover:hover)').matches) return;
  var ca = H.querySelector('.hc-ca'), cr = H.querySelector('.hc-cr'), x = 0, xc = 0, y = 0, yc = 0, run = false;
  setTimeout(function () { ca.style.animation = 'none'; }, 1100);
  function tour() {
    xc += (x - xc) * .07; yc += (y - yc) * .07; ca.style.transform = 'translate3d(' + (xc * 16).toFixed(2) + 'px,' + (Math.abs(yc) * 6).toFixed(2) + 'px,0) rotate(' + (xc * 2.2).toFixed(3) + 'deg)'; cr.style.transform = 'translate3d(' + (xc * -22).toFixed(2) + 'px,0,0)';
    if (Math.abs(x - xc) > .002 || Math.abs(y - yc) > .002) requestAnimationFrame(tour); else run = false;
  }
  H.addEventListener('pointermove', function (e) { x = e.clientX / innerWidth - .5; y = e.clientY / innerHeight - .5; if (!run) { run = true; requestAnimationFrame(tour); } });
})();
