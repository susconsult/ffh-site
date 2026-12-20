(function () {
  var h = document.currentScript.closest('.hero-festival'); if (!h) return;
  function kopH() { var k = document.querySelector('.site-header'); if (k) document.documentElement.style.setProperty('--kop-h', k.offsetHeight + 'px'); }
  kopH(); addEventListener('resize', kopH);
  var mz = h.querySelector('.hero-mozaiek'); if (!mz) return;
  var alle = [].slice.call(mz.children), n = alle.length / 2;
  function mix(l) { for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }
  mix(alle.slice(0, n)).concat(mix(alle.slice(n))).forEach(function (el) { mz.appendChild(el); });
  var bands = alle.slice(0, n).map(function (t) { var d = t.dataset; return { yt: d.yt, naam: d.naam, wanneer: d.wanneer, href: d.href, vlag: d.vlag, foto: t.style.backgroundImage }; });
  function data(el) { var d = el.dataset; return { yt: d.yt, naam: d.naam, wanneer: d.wanneer, href: d.href, vlag: d.vlag, foto: el.style.backgroundImage }; }
  function markeer() {
    var s = window.FFH && FFH.status();
    [].slice.call(h.querySelectorAll('[data-yt]')).concat(wolk ? [].slice.call(wolk.querySelectorAll('[data-yt]')) : []).forEach(function (t) { t.classList.toggle('speelt', !!(s && s.speelt && t.dataset.yt === s.yt)); t.classList.toggle('gekozen', !!(s && t.dataset.yt === s.yt)); t.classList.toggle('laadt', !!(s && s.laadt && t.dataset.yt === s.yt)); });
  }
  document.addEventListener('ffh-speler', function () { if (document.body.contains(h)) markeer(); });
  markeer();
  mz.addEventListener('click', function (e) {
    var t = e.target.closest('.tegel'); if (!t) return; e.preventDefault();
    var k = h.querySelector('.luistermodus-knop'); if (!k) return;
    k.classList.remove('aandacht'); void k.offsetWidth; k.classList.add('aandacht');
  });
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
  var kijker, wolk, bollen = [], ox = 0, oy = 0, vx = 0, vy = 0, sleept = false, bewogen = 0, lx, ly, lt, raf, S, cols, rows, W, H, dW, dH;
  function bouw() {
    wolk = document.createElement('div'); wolk.className = 'wolk';
    wolk.innerHTML = '<div class="wolk-laag"></div><div class="wolk-balk" role="status"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a9 9 0 0 0-9 9v6a3 3 0 0 0 3 3h1a1 1 0 0 0 1-1v-6a1 1 0 0 0-1-1H5v-1a7 7 0 0 1 14 0v1h-2a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h1a3 3 0 0 0 3-3v-6a9 9 0 0 0-9-9z"/></svg><span><b>Luistermodus</b><small>Sleep rond · klik op een band</small></span><button type="button" class="wolk-sluit">Sluiten</button></div>';
    var lint = h.querySelector('.linten'); wolk.style.bottom = (lint ? lint.offsetHeight : 0) + 'px';
    h.appendChild(wolk);
    var laag = wolk.querySelector('.wolk-laag');
    W = laag.clientWidth; H = laag.clientHeight;
    // Vaste kaartgrootte; dezelfde band staat telkens zo ver mogelijk uit elkaar (patroon gekozen op de grootste minimale afstand)
    var N = bands.length; S = innerWidth < 600 ? 165 : innerWidth < 1100 ? 260 : 300;
    // Raster = veelvoud van het aantal bands in beide richtingen, zodat het patroon naadloos rondwikkelt.
    // Elke rij schuift b plaatsen op; we kiezen de b waarbij er in een schermvol zo weinig mogelijk dubbels staan.
    var vc = Math.ceil(wolk.clientWidth / S) + 1, vr = Math.ceil(wolk.clientHeight / S) + 1;
    cols = N * Math.max(1, Math.ceil((Math.ceil(W / S) + 1) / N)); rows = N * Math.max(1, Math.ceil((Math.ceil(H / S) + 1) / N));
    dW = cols * S; dH = rows * S;
    var bestPat = [1, 1], bestScore = 1e9;
    for (var bb = 1; bb < N; bb++) {
      var slechtst = 0;
      for (var oy0 = 0; oy0 < N; oy0++) { var tel = {}, dub = 0; for (var r1 = 0; r1 < vr; r1++) for (var c1 = 0; c1 < vc; c1++) { var q = (c1 + (r1 + oy0) * bb) % N; if (tel[q]) dub++; tel[q] = 1; } slechtst = Math.max(slechtst, dub); }
      if (slechtst < bestScore) { bestScore = slechtst; bestPat = [1, bb]; }
    }
    var volg = mix(bands.slice());
    for (var r = 0; r < rows; r++) for (var c = 0; c < cols; c++) {
      var d = volg[(c * bestPat[0] + r * bestPat[1]) % N];
      var el = document.createElement('button'); el.type = 'button'; el.className = 'blok';
      el.style.backgroundImage = d.foto; el.style.width = el.style.height = (S - 10) + 'px';
      ['yt', 'naam', 'wanneer', 'href', 'vlag'].forEach(function (s) { el.dataset[s] = d[s]; });
      el.innerHTML = '<span class="blok-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg><i class="golf"><i></i><i></i><i></i><i></i></i><i class="laad"></i></span>' +
        '<span class="blok-label"><b>' + d.naam.replace(/</g, '&lt;') + ' ' + d.vlag + '</b><small>' + d.wanneer + '</small></span>';
      el.setAttribute('aria-label', 'Luister naar ' + d.naam);
      laag.appendChild(el); bollen.push({ el: el, c: c, r: r });
    }
    wolk.querySelector('.wolk-sluit').addEventListener('click', uit);
    var hint = document.createElement('div'); hint.className = 'wolk-sleephint'; hint.setAttribute('aria-hidden', 'true');
    hint.innerHTML = '<span class="pijl p-boven"></span><span class="pijl p-onder"></span><span class="pijl p-links"></span><span class="pijl p-rechts"></span><span class="vinger"></span><small>Sleep in alle richtingen</small>';
    wolk.appendChild(hint);
    function weg() { if (hint) { hint.classList.add('weg'); var hh = hint; hint = null; setTimeout(function () { hh.remove(); }, 400); } }
    setTimeout(weg, 5000);
    wolk.addEventListener('pointerdown', weg); wolk.addEventListener('wheel', weg, { passive: true });
    wolk.addEventListener('pointerdown', function (e) {
      if (e.target.closest('.wolk-balk')) return;
      sleept = true; bewogen = 0; lx = e.clientX; ly = e.clientY; lt = performance.now(); vx = vy = 0; wolk.setPointerCapture(e.pointerId); wolk.classList.add('sleep');
    });
    wolk.addEventListener('pointermove', function (e) {
      if (!sleept) return;
      var dx = e.clientX - lx, dy = e.clientY - ly, nu = performance.now(), dt = Math.max(1, nu - lt);
      ox += dx; oy += dy; bewogen += Math.abs(dx) + Math.abs(dy); vx = dx / dt * 16; vy = dy / dt * 16; lx = e.clientX; ly = e.clientY; lt = nu;
    });
    wolk.addEventListener('pointerup', function (e) {
      sleept = false; wolk.classList.remove('sleep');
      if (bewogen < 6) { var el = document.elementFromPoint(e.clientX, e.clientY), b = el && el.closest('.blok'); if (b) FFH.speel(data(b)); }
    });
    wolk.addEventListener('wheel', function (e) { e.preventDefault(); ox -= e.deltaX; oy -= e.deltaY; vx = vy = 0; }, { passive: false });
    markeer(); teken();
    // Weggescrold van de banner? Dan sluit de luistermodus vanzelf (de muziek speelt door)
    if ('IntersectionObserver' in window) { kijker = new IntersectionObserver(function (e) { if (!e[0].isIntersecting) uit(); }); kijker.observe(h); }
  }
  function mod(a, b) { return ((a % b) + b) % b; }
  function teken() {
    if (!sleept) { ox += vx; oy += vy; vx *= .94; vy *= .94; } // geen automatisch schuiven meer (gaf stress)
    for (var i = 0; i < bollen.length; i++) {
      var b = bollen[i], x = mod(b.c * S + ox, dW) - S, y = mod(b.r * S + oy, dH) - S;
      b.el.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    }
    raf = requestAnimationFrame(teken);
  }
  function knop() { return h.querySelector('.luistermodus-knop'); }
  function aan() { if (wolk) return; h.classList.add('luistermodus'); knop().setAttribute('aria-pressed', 'true'); bouw(); FFH.voorladen(); }
  function uit() { if (kijker) { kijker.disconnect(); kijker = null; } cancelAnimationFrame(raf); if (wolk) wolk.remove(); wolk = null; bollen = []; h.classList.remove('luistermodus'); knop().setAttribute('aria-pressed', 'false'); }
  h.addEventListener('click', function (e) { if (e.target.closest('.luistermodus-knop')) aan(); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && wolk) uit(); });
})();
