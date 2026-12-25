/* Caucasus Enduro : tout ce qui bouge. Sans ce fichier, chaque page reste complète et lisible. */
(function () {
  'use strict';
  var D = document, R = D.documentElement, L = R.lang, B = D.body;
  function q(s, c) { return (c || D).querySelector(s); }
  function qa(s, c) { return [].slice.call((c || D).querySelectorAll(s)); }
  function json(id) { return JSON.parse(D.getElementById(id).textContent); }
  function nb(n, g) { n = Math.round(n * 100) / 100; var k = n % 1 ? 2 : 0; return n.toLocaleString((g || L) === 'de' ? 'de-DE' : 'en-GB', { minimumFractionDigits: k, maximumFractionDigits: k }); }
  function eur(n, g) { return (g || L) === 'de' ? nb(n, g) + '\u00a0€' : '€' + nb(n, g); }
  function palier(t, n) { var r = 0; (t || []).forEach(function (z) { if (n >= z[0]) r = z[1]; }); return r; }
  function reduit(p, r) { return Math.floor(p * (100 - r) / 100 + .5); }
  /* message pour George : dans la langue de la page, puis en anglais. phrases(P, i) rend la liste des phrases. */
  function lettre(d, phrases) {
    return d.tx.map(function (P, i) {
      var r = phrases(P, i); if (P.l === 'de' && r[0]) r[0] = r[0].charAt(0).toLowerCase() + r[0].slice(1);
      return i ? d.en + ' ' + P.b + ' ' + r.join(' ') : [P.b].concat(r).join('\n');
    }).join('\n\n');
  }
  function envoi(d, s) { return 'https://wa.me/' + d.wa + '?text=' + encodeURIComponent(s); }
  function mots() { return (B.dataset.mots || 'Close|Previous|Next').split('|'); }
  var petit = matchMedia('(max-width:760px)');

  /* en-tête : transparent sur la photo, plein dès qu'on descend ; sur téléphone il s'efface en descendant et revient en remontant */
  var tt = q('#tt'), barre = q('.barre'), der = scrollY, prevu = 0;
  var contacts = qa('main a[href*="wa.me"], .pi a[href^="tel:"], main .px-t').filter(function (x) { return !x.closest('.barre'); });
  function vu(x) { var r = x.getBoundingClientRect(); return r.width > 0 && r.bottom > 90 && r.top < innerHeight - 20; }
  function etat() {
    prevu = 0; var y = scrollY;
    tt.classList.toggle('pl', y > 60);
    if (petit.matches) { if (y > der + 5 && y > 220) tt.classList.add('ca'); else if (y < der - 5 || y < 120) tt.classList.remove('ca'); } else tt.classList.remove('ca');
    der = y;
    R.style.setProperty('--haut-tt', tt.classList.contains('ca') ? '0px' : tt.offsetHeight + 'px');
    if (barre && petit.matches) barre.classList.toggle('la', y > innerHeight * .15 && !contacts.some(vu));
  }
  function demande() { if (!prevu) prevu = requestAnimationFrame(etat); }
  addEventListener('scroll', demande, { passive: true }); addEventListener('resize', demande); etat();

  /* menus : un seul ouvert, fermé au clic dehors et par Échap */
  var menus = qa('.mn-w details');
  function ferme(sauf) { menus.forEach(function (m) { if (m !== sauf) m.open = false; }); }
  menus.forEach(function (m) { m.addEventListener('toggle', function () { if (m.open) ferme(m); }); });
  D.addEventListener('click', function (e) { if (!e.target.closest('.mn-w')) ferme(); });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var o = menus.filter(function (m) { return m.open; })[0]; if (o) { o.open = false; q('summary', o).focus(); } } });
  var tir = q('#tir'), ham = q('.ham');
  if (tir && tir.showModal && ham) {
    ham.setAttribute('role', 'button'); ham.setAttribute('aria-haspopup', 'dialog');
    ham.addEventListener('click', function (e) { e.preventDefault(); tir.showModal(); R.style.overflow = 'hidden'; });
    ham.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); ham.click(); } });
    tir.addEventListener('close', function () { R.style.overflow = ''; });
    tir.addEventListener('click', function (e) { if (e.target === tir || e.target.closest('[data-ferme]')) tir.close(); });
    var pd = q('nav details', tir); if (pd) pd.open = true;
  }

  /* recherche de circuit : la phrase filtre la liste et donne le prix pour ce nombre de pilotes */
  qa('[data-re]').forEach(function (F) {
    var d = json(F.dataset.re), S = F.closest('.re'), res = q('[data-res]', S), zero = q('[data-zero]', S), li = {};
    qa('.rg', S).forEach(function (x) { li[x.dataset.id] = x; });
    function calc() {
      var n = +F.n.value, j = +F.j.value, t = F.t.value, k = 0;
      qa('[data-ph]', F).forEach(function (x) { x.textContent = d.ph[n === 1 ? 0 : 1][+x.dataset.ph]; });
      d.c.forEach(function (c) {
        var ok = (!j || c.j === j) && (t === 'tout' || c.t === t) && n <= c.m, x = li[c.i]; x.hidden = !ok; if (!ok) return; k++;
        var p = q('.rg-p', x), u = q('.rg-u', x), b = D.createElement('b');
        if (c.t === 'enduro') { b.textContent = eur(c.p[{ 1: 3, 2: 2, 3: 1 }[n] || 0]); p.replaceChildren(b); u.textContent = d.pp; }
        else { b.textContent = eur(reduit(c.p, palier(c.r, n))); p.replaceChildren(b); u.textContent = d.pa; }
      });
      res.textContent = k ? (k === 1 ? d.res[0] : d.res[1]).replace('{n}', k) : ''; zero.hidden = k > 0; q('.rgs', S).hidden = !k;
    }
    F.addEventListener('change', calc); F.addEventListener('submit', function (e) { e.preventDefault(); }); calc(); addEventListener('pageshow', calc);
  });

  /* compteurs − + */
  function pas(P, change) {
    var o = q('output', P);
    function pose(v) { v = Math.max(+o.dataset.min, Math.min(+o.dataset.max, v)); o.textContent = v; qa('button', P).forEach(function (b) { b.disabled = +b.dataset.d < 0 ? v <= +o.dataset.min : v >= +o.dataset.max; }); }
    P.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { pose(+o.textContent + +b.dataset.d); change(); } });
    pose(+o.textContent); return { lit: function () { return +o.textContent; }, max: function (m) { o.dataset.max = m; pose(+o.textContent); } };
  }

  /* prix d'un circuit */
  qa('form[data-px]').forEach(function (F) {
    var d = json(F.dataset.px), un = q('[data-un]', F), tout = q('[data-tout]', F), wa = q('[data-envoi]', F), C = {};
    F.addEventListener('submit', function (e) { e.preventDefault(); });
    function calc() {
      var n, p, t, eq = false, mo = '', ps = 0;
      if (d.k === 'e') {
        n = +F.elements['px-n'].value; p = d.p[{ 1: 3, 2: 2, 3: 1 }[n] || 0]; var c = F.elements['px-e'], s = q('[data-seul]', F);
        if (c) { c.disabled = n === 1; c.closest('label').classList.toggle('non', n === 1); if (s) s.hidden = n !== 1; eq = c.checked && n > 1; if (eq) p += d.eq; }
        t = p * n;
      } else {
        n = C.n.lit(); C.q.max(n); mo = F.elements['px-m'].value; ps = C.q.lit(); p = reduit(d.p[mo], palier(d.r, n)); t = p * n + ps * d.pa;
      }
      un.textContent = eur(p); tout.textContent = eur(t);
      wa.href = envoi(d, lettre(d, function (P, i) {
        var r = [P.tour.replace('{v}', d.nom[i])]; if (mo) r.push(P.moto.replace('{v}', d.mo[mo])); r.push(n === 1 ? P.nb0 : P.nb1.replace('{n}', n));
        if (eq) r.push(P.equip); if (ps) r.push(ps === 1 ? P.pass1 : P.pass.replace('{n}', ps));
        return r.concat(P.total.replace('{p}', eur(t, P.l)), P.dates);
      }));
    }
    qa('.pas', F).forEach(function (P) { C[q('output', P).dataset.nom] = pas(P, function () { calc(); }); });
    F.addEventListener('change', calc); calc(); addEventListener('pageshow', calc);
  });

  /* prix d'une location */
  qa('form[data-loc]').forEach(function (F) {
    var d = json(F.dataset.loc), j = F.elements.j, wa = q('[data-envoi]', F);
    F.addEventListener('submit', function (e) { e.preventDefault(); });
    function calc() {
      var n = +j.value, r = palier(d.r, n), e = 0, X = qa('input[type=checkbox]:checked', F).map(function (c) { return c.value; }); X.forEach(function (c) { e += d.e[c]; });
      var t = d.m[F.elements.m.value] * n * (100 - r) / 100 + e * n;
      q('[data-j]', F).textContent = n; j.setAttribute('aria-valuetext', n + ' ' + (n === 1 ? d.t.jour : d.t.jours));
      q('[data-tout]', F).textContent = eur(t); q('[data-un]', F).textContent = eur(t / n); q('[data-rem]', F).textContent = r ? d.t.remise.replace('{r}', r) : d.t.sans;
      wa.href = envoi(d, lettre(d, function (P, i) {
        var s = [P.loc.replace('{v}', d.mo[F.elements.m.value]).replace('{j}', n + ' ' + (n === 1 ? P.jour : P.jours))];
        if (X.length) s.push(P.ajout.replace('{v}', X.map(function (c) { return d.ne[i][c]; }).join(', ')));
        return s.concat(P.total.replace('{p}', eur(t, P.l)), P.dispo);
      }));
    }
    F.addEventListener('input', calc); calc(); addEventListener('pageshow', calc);
  });

  /* journées : la carte et le profil suivent la lecture */
  qa('.jj').forEach(function (S) {
    var li = qa('.jours li', S), ol = q('.jours', S), der_ = -1;
    function va(k) {
      if (k === der_) return; der_ = k;
      li.forEach(function (x, i) { x.classList.toggle('on', i === k); });
      qa('[data-j]', q('.jj-r', S)).forEach(function (x) { x.classList.toggle('on', +x.dataset.j === k); });
    }
    va(0);
    var pr = 0; function lit() {
      pr = 0; var r = S.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      var y = innerHeight * (innerWidth > 900 ? .42 : .5), k = 0; li.forEach(function (x, i) { if (x.getBoundingClientRect().top < y) k = i; });
      ol.classList.toggle('lu', li[0].getBoundingClientRect().top < y); va(k);
    }
    addEventListener('scroll', function () { if (!pr) pr = requestAnimationFrame(lit); }, { passive: true }); addEventListener('resize', lit); lit();
  });

  /* régions : liste et carte s'allument ensemble */
  qa('.regs').forEach(function (S) {
    var X = qa('[data-r]', S);
    function on(r) { X.forEach(function (x) { x.classList.toggle('on', x.dataset.r === r); }); }
    X.forEach(function (x) { x.addEventListener('pointerenter', function () { on(x.dataset.r); }); x.addEventListener('focus', function () { on(x.dataset.r); }); x.addEventListener('pointerleave', function () { on(''); }); x.addEventListener('blur', function () { on(''); }); });
  });

  /* vidéo : rien n'est chargé chez YouTube avant le clic */
  qa('[data-yt]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault(); var d = D.createElement('div'), f = D.createElement('iframe'); d.className = 'vd'; f.src = 'https://www.youtube-nocookie.com/embed/' + a.dataset.yt + '?autoplay=1&rel=0'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.title = a.textContent.trim();
      d.appendChild(f); a.replaceWith(d); f.focus();
    });
  });

  /* photos en grand */
  var G = qa('[data-g]');
  if (G.length && D.createElement('dialog').showModal) {
    var M = mots(), V = D.createElement('dialog'), im = D.createElement('img'), lg = D.createElement('p'), k = 0, x0 = null; V.className = 'vis'; V.setAttribute('aria-label', M[0]);
    var bt = function (c, t, f) { var b = D.createElement('button'); b.type = 'button'; b.className = c; b.textContent = t; b.addEventListener('click', f); return b; };
    var montre = function (i) { k = (i + G.length) % G.length; var s = q('img', G[k]); im.src = G[k].href; im.alt = s.alt; lg.textContent = s.alt; var n = new Image(); n.src = G[(k + 1) % G.length].href; };
    V.append(im, lg, bt('vis-g', M[1], function () { montre(k - 1); }), bt('vis-d', M[2], function () { montre(k + 1); }), bt('vis-f', M[0], function () { V.close(); })); B.appendChild(V);
    G.forEach(function (a, i) { a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey) return; e.preventDefault(); montre(i); V.showModal(); R.style.overflow = 'hidden'; }); });
    V.addEventListener('close', function () { R.style.overflow = ''; G[k].focus({ preventScroll: true }); });
    V.addEventListener('click', function (e) { if (e.target === V) V.close(); });
    V.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') montre(k + 1); if (e.key === 'ArrowLeft') montre(k - 1); });
    V.addEventListener('pointerdown', function (e) { x0 = e.clientX; }); V.addEventListener('pointerup', function (e) { if (x0 !== null && Math.abs(e.clientX - x0) > 50) montre(k + (e.clientX < x0 ? 1 : -1)); x0 = null; });
  }

  /* message : ouvert dans WhatsApp ou l'e-mail, jamais envoyé d'ici */
  qa('form[data-co]').forEach(function (F) {
    var d = json(F.dataset.co), msg = q('[data-msg]', F), wa = q('[data-wa]', F), ma = q('[data-mail]', F), cp = q('[data-copie]', F), touche = false;
    F.addEventListener('submit', function (e) { e.preventDefault(); });
    function ecrit() {
      var v = function (n) { return F.elements[n].value.trim().replace(/\.$/, ''); }, t = v('tour'), n = +v('nb');
      var s = lettre(d, function (P, i) {
        var r = t ? [(d.lo.indexOf(t) < 0 ? P.tour : P.loc).replace('{v}', d.noms[t][i])] : []; r.push(n === 1 ? P.nb0 : P.nb1.replace('{n}', n));
        ['date', 'exp', 'nom'].forEach(function (k) { if (v(k)) r.push(P[k].replace('{v}', v(k))); }); return r;
      });
      msg.textContent = s; wa.href = envoi(d, s); ma.href = ma.href.replace(/body=.*/, 'body=' + encodeURIComponent(s.replace(/\n/g, '\r\n')));
    }
    F.addEventListener('input', function () { touche = true; ecrit(); }); addEventListener('pageshow', function (e) { if (e.persisted && touche) ecrit(); });
    if (cp && navigator.clipboard) {
      var nom = cp.textContent, h = 0; cp.hidden = false; cp.setAttribute('aria-live', 'polite');
      cp.addEventListener('click', function () { navigator.clipboard.writeText(msg.textContent).then(function () { cp.textContent = cp.dataset.copie; clearTimeout(h); h = setTimeout(function () { cp.textContent = nom; }, 2500); }); });
    }
  });
})();
