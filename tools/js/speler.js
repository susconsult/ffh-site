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
      '<div class="ls-video"></div><a class="ls-meer" href="#">Meer over deze band <span aria-hidden="true">→</span></a>';
    document.body.appendChild(sp);
    sp.querySelector('.ls-sluit').addEventListener('click', stop);
    var kop = sp.querySelector('.ls-kop'), dx, dy;
    kop.addEventListener('pointerdown', function (e) {
      if (e.target.closest('a,button')) return;
      var r = sp.getBoundingClientRect(); dx = e.clientX - r.left; dy = e.clientY - r.top;
      kop.setPointerCapture(e.pointerId); sp.classList.add('sleep');
    });
    kop.addEventListener('pointermove', function (e) {
      if (!sp.classList.contains('sleep')) return;
      var x = Math.max(0, Math.min(innerWidth - sp.offsetWidth, e.clientX - dx)), y = Math.max(0, Math.min(innerHeight - sp.offsetHeight, e.clientY - dy));
      sp.style.left = x + 'px'; sp.style.top = y + 'px'; sp.style.bottom = 'auto';
    });
    kop.addEventListener('pointerup', function () { sp.classList.remove('sleep'); });
  }
  function stop() {
    if (yt) { try { yt.destroy(); } catch (e) {} yt = null; }
    huidig = null; speelt = false; laadt = false;
    if (sp) { sp.querySelector('.ls-video').innerHTML = ''; sp.classList.remove('open'); }
    meld();
  }
  function speel(d) {
    if (huidig && huidig.yt === d.yt) { stop(); return; }
    stop(); if (!sp) maak(); huidig = d; laadt = true; meld();
    sp.querySelector('.ls-titel b').innerHTML = String(d.naam).replace(/</g, '&lt;') + ' ' + (d.vlag || '');
    sp.querySelector('.ls-titel small').textContent = d.wanneer || '';
    sp.querySelector('.ls-meer').href = d.href;
    var v = document.createElement('div'); sp.querySelector('.ls-video').appendChild(v); sp.classList.add('open');
    var mijn = d;
    api(function () {
      if (huidig !== mijn) return;
      yt = new YT.Player(v, {
        videoId: d.yt, host: 'https://www.youtube-nocookie.com',
        playerVars: { autoplay: 1, rel: 0, playsinline: 1, modestbranding: 1 },
        events: {
          onReady: function (e) { var du = e.target.getDuration(); if (du > 0) e.target.seekTo(Math.floor(du / 5), true); e.target.playVideo(); },
          onStateChange: function (e) { if (huidig !== mijn) return; speelt = e.data === 1; if (speelt) laadt = false; else if (e.data === 3) laadt = true; meld(); }
        }
      });
    });
  }
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && huidig && !document.querySelector('.hero-festival.luistermodus')) stop(); });
  api.voorladen = function () { api(function () {}); };
  window.FFH = { speel: speel, stop: stop, voorladen: api.voorladen, status: function () { return huidig && { yt: huidig.yt, speelt: speelt, laadt: laadt }; } };

})();
