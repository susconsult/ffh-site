(function () {
  var h = document.currentScript.closest('.hero-festival'); if (!h) return;
  var mz = h.querySelector('.hero-mozaiek'); if (!mz) return;
  var alle = [].slice.call(mz.children), n = alle.length / 2;
  function mix(l) { for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
  mix(alle.slice(0, n)).concat(mix(alle.slice(n))).forEach(function (el) { mz.appendChild(el); });
  var bands = alle.slice(0, n).map(function (t) { var d = t.dataset; return { yt: d.yt, naam: d.naam, wanneer: d.wanneer, href: d.href, vlag: d.vlag, foto: t.style.backgroundImage }; });
  function data(el) { var d = el.dataset; return { yt: d.yt, naam: d.naam, wanneer: d.wanneer, href: d.href, vlag: d.vlag }; }
  function markeer() {
    var s = window.FFH && FFH.status();
    h.querySelectorAll('[data-yt]').forEach(function (t) { t.classList.toggle('speelt', !!(s && s.speelt && t.dataset.yt === s.yt)); t.classList.toggle('gekozen', !!(s && t.dataset.yt === s.yt)); });
  }
  document.addEventListener('ffh-speler', function () { if (document.body.contains(h)) markeer(); });
  markeer();
  mz.addEventListener('click', function (e) { var t = e.target.closest('.tegel'); if (!t) return; e.preventDefault(); FFH.speel(data(t)); });
  h.addEventListener('pointerenter', function () { FFH.voorladen(); }, { once: true });

  var rustig = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (matchMedia('(pointer:fine)').matches && !rustig) {
    var b = 0, x = 0, y = 0; h.classList.add('muis');
    h.addEventListener('mousemove', function (e) {
      x = e.clientX; y = e.clientY;
      if (!b) { b = 1; requestAnimationFrame(function () { b = 0; var q = h.getBoundingClientRect(); h.style.setProperty('--mx', ((x - q.left) / q.width * 2 - 1).toFixed(3)); h.style.setProperty('--my', ((y - q.top) / q.height * 2 - 1).toFixed(3)); }); }
    });
    h.addEventListener('mouseleave', function () { h.style.setProperty('--mx', 0); h.style.setProperty('--my', 0); });
  }

  // Luistermodus: eindeloze wolk van artiesten die je in alle richtingen rondsleept (wikkelt rond aan de randen)
  var wolk, bollen = [], ox = 0, oy = 0, vx = 0, vy = 0, sleept = false, bewogen = 0, lx, ly, lt, raf, S, cols, rows, W, H, dW, dH;
  function bouw() {
    wolk = document.createElement('div'); wolk.className = 'wolk';
    wolk.innerHTML = '<button type="button" class="wolk-sluit">× Sluit luistermodus</button><p class="wolk-hint">Sleep rond · klik op een band om te luisteren</p>';
    var lint = h.querySelector('.linten'); wolk.style.bottom = (lint ? lint.offsetHeight : 0) + 'px';
    h.appendChild(wolk);
    W = wolk.clientWidth; H = wolk.clientHeight; S = W < 700 ? 112 : 150;
    cols = Math.ceil(W / S) + 2; rows = Math.ceil(H / S) + 2; dW = cols * S; dH = rows * S;
    var volg = mix(bands.slice()), k = 0;
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var d = volg[k++ % volg.length]; if (k % volg.length === 0) volg = mix(bands.slice());
      var el = document.createElement('button'); el.type = 'button'; el.className = 'bol';
      el.style.backgroundImage = d.foto;
      ['yt', 'naam', 'wanneer', 'href', 'vlag'].forEach(function (s) { el.dataset[s] = d[s]; });
      el.innerHTML = '<span class="bol-naam">' + d.naam.replace(/</g, '&lt;') + '</span><span class="bol-golf" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
      el.setAttribute('aria-label', 'Luister naar ' + d.naam);
      wolk.appendChild(el); bollen.push({ el: el, c: c, r: r });
    }
    wolk.querySelector('.wolk-sluit').addEventListener('click', uit);
    wolk.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.wolk-sluit')) return;
      sleept = true; bewogen = 0; lx = e.clientX; ly = e.clientY; lt = performance.now(); vx = vy = 0; wolk.setPointerCapture(e.pointerId); wolk.classList.add('sleep');
    });
    wolk.addEventListener('pointermove', function (e) {
      if (!sleept) return;
      var dx = e.clientX - lx, dy = e.clientY - ly, nu = performance.now(), dt = Math.max(1, nu - lt);
      ox += dx; oy += dy; bewogen += Math.abs(dx) + Math.abs(dy); vx = dx / dt * 16; vy = dy / dt * 16; lx = e.clientX; ly = e.clientY; lt = nu;
    });
    wolk.addEventListener('pointerup', function (e) {
      sleept = false; wolk.classList.remove('sleep');
      if (bewogen < 6) { var el = document.elementFromPoint(e.clientX, e.clientY), bol = el && el.closest('.bol'); if (bol) FFH.speel(data(bol)); }
    });
    wolk.addEventListener('wheel', function (e) { e.preventDefault(); ox -= e.deltaX; oy -= e.deltaY; vx = vy = 0; }, { passive: false });
    markeer(); teken();
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  function teken() {
    if (!sleept) { ox += vx; oy += vy; vx *= .94; vy *= .94; if (!rustig && Math.abs(vx) + Math.abs(vy) < .25) { ox -= .25; } }
    var cx = W / 2, cy = H / 2, R = Math.max(W, H) * .62;
    for (var i = 0; i < bollen.length; i++) {
      var b = bollen[i], x = mod(b.c * S + (b.r % 2 ? S / 2 : 0) + ox, dW) - S, y = mod(b.r * S * .9 + oy, dH * .9) - S;
      var dd = Math.hypot(x + S / 2 - cx, y + S / 2 - cy) / R, sc = Math.max(.3, 1 - dd * dd * .75);
      b.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) scale(' + sc.toFixed(3) + ')';
      b.el.style.zIndex = Math.round(sc * 100);
      b.el.classList.toggle('groot', sc > .82);
    }
    raf = requestAnimationFrame(teken);
  }
  function knop() { return h.querySelector('.luistermodus-knop'); }
  function aan() { if (wolk) return; h.classList.add('luistermodus'); knop().setAttribute('aria-pressed', 'true'); bouw(); FFH.voorladen(); }
  function uit() { cancelAnimationFrame(raf); if (wolk) wolk.remove(); wolk = null; bollen = []; h.classList.remove('luistermodus'); knop().setAttribute('aria-pressed', 'false'); }
  h.addEventListener('click', function (e) { if (e.target.closest('.luistermodus-knop')) aan(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && wolk) uit(); });
})();
