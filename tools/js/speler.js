/* Luister-speler (popup met YouTube), enkel op de homepage: wie de homepage verlaat, stopt de muziek (Pieter, 20 dec 2026).
   Eén speler voor de hele site: window.FFH.speel({yt,naam,wanneer,href,vlag}) / FFH.stop() */
(function () {
  if (window.FFH) return;
  var sp, yt, huidig = null, speelt = false, laadt = false;
  function api(f) {
    if (window.YT && YT.Player) return f();
    (window._ytq = window._ytq || []).push(f);
    if (!window._ytl) {
      window._ytl = 1;
      var o = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = function () { if (o) o(); (window._ytq || []).forEach(function (g) { g(); }); window._ytq = []; };
      var s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; document.head.appendChild(s);
    }
  }
  function meld() { document.dispatchEvent(new CustomEvent('ffh-speler', { detail: { yt: huidig && huidig.yt, speelt: speelt, laadt: laadt } })); }
  function maak() {
    sp = document.createElement('div'); sp.className = 'luister-speler'; sp.setAttribute('role', 'dialog');
    sp.innerHTML = '<div class="ls-kop"><div class="ls-titel"><b></b><small></small></div><button type="button" class="ls-sluit" aria-label="Stoppen en sluiten">×</button></div>' +
      '<div class="ls-video"></div><a class="ls-meer" href="#">Meer over deze band <span aria-hidden="true">→</span></a>' +
      '<button type="button" class="ls-tab" aria-label="Speler terughalen"><i class="golf" aria-hidden="true"><i></i><i></i><i></i><i></i></i><span aria-hidden="true">‹</span></button>';
    document.body.appendChild(sp);
    sp.querySelector('.ls-sluit').addEventListener('click', stop);
    var kop = sp.querySelector('.ls-kop'), dx, dy;
    // Slepen; tegen de zijkant duwen = wegstoppen als klein tabje (zoals de mini-speler van YouTube)
    kop.addEventListener('pointerdown', function (e) {
      if (e.target.closest('a,button')) return;
      var r = sp.getBoundingClientRect(); dx = e.clientX - r.left; dy = e.clientY - r.top;
      kop.setPointerCapture(e.pointerId); sp.classList.add('sleep');
    });
    kop.addEventListener('pointermove', function (e) {
      if (!sp.classList.contains('sleep')) return;
      var x = e.clientX - dx, y = Math.max(0, Math.min(innerHeight - sp.offsetHeight, e.clientY - dy));
      sp.style.left = x + 'px'; sp.style.top = y + 'px'; sp.style.bottom = 'auto'; sp.style.right = 'auto';
    });
    kop.addEventListener('pointerup', function () {
      sp.classList.remove('sleep');
      var r = sp.getBoundingClientRect(), rand = Math.min(60, r.width * .25);
      if (r.left < -rand) verstop('l'); else if (r.right > innerWidth + rand) verstop('r');
      else sp.style.left = Math.max(0, Math.min(innerWidth - r.width, r.left)) + 'px';
    });
    sp.querySelector('.ls-tab').addEventListener('click', terug);
  }
  function verstop(kant) {
    var w = sp.offsetWidth; sp.classList.remove('weg-l', 'weg-r'); sp.classList.add('weg', 'weg-' + kant);
    sp.style.left = (kant === 'l' ? -(w - 34) : innerWidth - 34) + 'px';
  }
  function terug() {
    var kant = sp.classList.contains('weg-l') ? 'l' : 'r', w = sp.offsetWidth;
    sp.classList.remove('weg', 'weg-l', 'weg-r');
    sp.style.left = (kant === 'l' ? 12 : innerWidth - w - 12) + 'px';
  }
  // Eén speler die vooraf klaarstaat: zo start een tik op play meteen (op gsm moet afspelen binnen de tik gebeuren)
  var klaar = false, wacht = null, gezocht = false;
  function maakSpeler() {
    if (yt || !window.YT || !YT.Player) return;
    if (!sp) maak();
    var v = document.createElement('div'); sp.querySelector('.ls-video').appendChild(v);
    yt = new YT.Player(v, {
      host: 'https://www.youtube-nocookie.com', width: '100%', height: '100%',
      playerVars: { rel: 0, playsinline: 1, modestbranding: 1 },
      events: {
        onReady: function () { klaar = true; if (wacht) { var w = wacht; wacht = null; start(w); } },
        onStateChange: function (e) {
          if (!huidig) return;
          if (e.data === 1 && !gezocht) { gezocht = true; var du = yt.getDuration(); if (du > 10) yt.seekTo(Math.floor(du / 5), true); }
          speelt = e.data === 1; if (speelt) laadt = false; else if (e.data === 3 || e.data === -1) laadt = true; meld();
        }
      }
    });
  }
  function start(d) { gezocht = false; yt.loadVideoById({ videoId: d.yt }); }
  function stop() {
    if (yt && klaar) { try { yt.stopVideo(); } catch (e) {} }
    wacht = null; huidig = null; speelt = false; laadt = false;
    if (sp) sp.classList.remove('open', 'weg', 'weg-l', 'weg-r');
    meld();
  }
  function speel(d) {
    if (huidig && huidig.yt === d.yt) { stop(); return; }
    stop(); if (!sp) maak(); huidig = d; laadt = true;
    sp.querySelector('.ls-titel b').innerHTML = String(d.naam).replace(/</g, '&lt;') + ' ' + (d.vlag || '');
    sp.querySelector('.ls-titel small').textContent = d.wanneer || '';
    sp.querySelector('.ls-meer').href = d.href;
    sp.classList.add('open'); meld();
    if (sp.classList.contains('weg')) terug();
    if (yt && klaar) start(d);          // binnen de tik: mag ook op gsm met geluid
    else { wacht = d; api(maakSpeler); } // eerste keer op desktop: speler nog laden
  }
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && huidig && !document.querySelector('.hero-festival.luistermodus')) stop(); });
  api.voorladen = function () { api(maakSpeler); };
  window.FFH = { speel: speel, stop: stop, voorladen: api.voorladen, status: function () { return huidig && { yt: huidig.yt, speelt: speelt, laadt: laadt }; } };

})();
