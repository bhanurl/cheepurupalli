/* B. Cheepurupalli: motion. Everything steps; nothing slides. */
(function () {
  var IMG = new URL('../img/', document.currentScript.src).href;
  var html = document.documentElement;
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var store = {
    get: function (k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { sessionStorage.removeItem(k); } catch (e) {} }
  };
  var paused = store.get('bc-motion') === 'paused';
  var loops = [];          // {start, stop}
  function running() { return !RM && !paused && !document.hidden; }
  function syncLoops() { loops.forEach(function (l) { running() ? l.start() : l.stop(); }); }

  /* ---------- pause controls ---------- */
  var pauseBtns = [].slice.call(document.querySelectorAll('.pause'));
  function labelPause() { pauseBtns.forEach(function (b) { b.textContent = paused ? 'Play motion' : 'Pause motion'; b.hidden = RM; }); }
  pauseBtns.forEach(function (b) {
    b.addEventListener('click', function () { paused = !paused; store.set('bc-motion', paused ? 'paused' : 'playing'); labelPause(); syncLoops(); });
  });
  labelPause();
  document.addEventListener('visibilitychange', syncLoops);

  /* ---------- a stepped loop helper ---------- */
  function loop(fn, delay) {
    var t = null;
    function tick() { fn(); t = setTimeout(tick, typeof delay === 'function' ? delay() : delay); }
    return { start: function () { if (!t) t = setTimeout(tick, typeof delay === 'function' ? delay() : delay); },
             stop: function () { clearTimeout(t); t = null; } };
  }
  function frames(dir, n) { var a = []; for (var i = 1; i <= n; i++) { var im = new Image(); im.src = IMG + dir + '/' + i + '.webp'; a.push(im.src); } return a; }

  /* ---------- flock behind the Hi! ---------- */
  var flockImg = document.querySelector('.flock img');
  if (flockImg) {
    var F = frames('flock', 7), fi = 0;
    loops.push(loop(function () { fi = (fi + 1) % F.length; flockImg.src = F[fi]; }, function () { return 280 + Math.random() * 100; }));
  }

  /* ---------- the bird crossing in front ---------- */
  var cross = document.querySelector('.cross .bird');
  if (cross) {
    var W = frames('wing', 6), wi = 0, wx = 104, wy = 14, on = false, next = Date.now() + 1500, img = cross.querySelector('img');
    if (RM) { cross.style.display = 'block'; cross.style.left = '42%'; cross.style.top = '6%'; img.src = W[1]; }
    loops.push(loop(function () {
      if (!on) { if (Date.now() < next) return; on = true; wx = 104; wy = 8 + Math.random() * 18; cross.style.display = 'block'; }
      wx -= 3.2; wy += Math.random() < .5 ? -.8 : .8; wi = (wi + 1) % 6; img.src = W[wi];
      cross.style.left = wx + '%'; cross.style.top = wy + '%';
      if (wx < -16) { on = false; cross.style.display = 'none'; next = Date.now() + 14000; }
    }, 125));
  }

  /* ---------- the guide bird: 4 fps, 8 fps while a guide line is hovered ---------- */
  var gb = document.querySelector('.guidebird img');
  if (gb) {
    var GW = frames('wing', 6), gi = 3, fast = false, tickN = 0;
    if (RM) gb.src = GW[3];
    loops.push(loop(function () { tickN++; if (fast || tickN % 2 === 0) { gi = (gi + 1) % 6; gb.src = GW[gi]; } }, 125));
    [].forEach.call(document.querySelectorAll('.guide li'), function (li) {
      li.addEventListener('mouseenter', function () { fast = true; });
      li.addEventListener('mouseleave', function () { fast = false; });
      li.addEventListener('focusin', function () { fast = true; });
      li.addEventListener('focusout', function () { fast = false; });
    });
  }

  /* ---------- museum labels: keep each card inside the stitched frame ---------- */
  function place(lab) {
    lab.style.transform = ''; lab.style.top = ''; lab.style.bottom = '';
    var frame = lab.closest('.frame'), f = frame.getBoundingClientRect(), r = lab.getBoundingClientRect();
    var inset = innerWidth > 899 ? 50 : 25, lo = Math.max(f.left + inset, 8), hi = Math.min(f.right - inset, innerWidth - 8), dx = 0;
    if (r.left < lo) dx = lo - r.left; else if (r.right > hi) dx = hi - r.right;
    if (dx) lab.style.transform = 'translateX(' + Math.round(dx) + 'px)';
    if (r.top < 8) { lab.style.bottom = 'auto'; lab.style.top = '44px'; }
  }
  window.addEventListener('resize', function () {
    [].forEach.call(document.querySelectorAll('.plus[aria-expanded=true]'), function (b) { place(document.getElementById(b.getAttribute('aria-controls'))); });
  });

  [].forEach.call(document.querySelectorAll('.plus'), function (b) {
    var lab = document.getElementById(b.getAttribute('aria-controls'));
    b.addEventListener('click', function () {
      var open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', open); lab.hidden = !open;
      if (open) place(lab);
    });
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    [].forEach.call(document.querySelectorAll('.plus[aria-expanded=true]'), function (b) {
      b.setAttribute('aria-expanded', 'false'); document.getElementById(b.getAttribute('aria-controls')).hidden = true; b.focus();
    });
  });

  /* ---------- glitching horse (LAB and 404) ---------- */
  [].forEach.call(document.querySelectorAll('canvas[data-glitch]'), function (c) {
    var g = window.BCGlitch(c.getAttribute('data-glitch'), IMG + 'gallop-strip.svg', c);
    g.set({ rm: RM, paused: paused });
    loops.push({ start: function () { g.set({ paused: false }); }, stop: function () { g.set({ paused: true }); } });
  });

  syncLoops();

  /* ---------- the gallop overlay ---------- */
  var ov = document.getElementById('gallop');
  if (!ov) return;
  var horses = ov.querySelectorAll('i'), galT = null, endT = null;
  function setFrame(f) {
    var h = horses[0].getBoundingClientRect().height || 120, stride = h * 570 / 350;
    [0, 2, 4].forEach(function (off, k) { horses[k].style.backgroundPosition = (-((f + off) % 6) * stride) + 'px 0'; });
  }
  function finish(fadeMs) {
    clearInterval(galT);
    ov.style.transitionDuration = fadeMs + 'ms'; ov.classList.add('fade');
    endT = setTimeout(function () { html.classList.remove('arrival', 'arriving'); ov.classList.remove('on', 'fade'); }, fadeMs);
  }
  function gallop(frameCount, ms, fadeMs, then) {
    ov.classList.add('on'); ov.classList.remove('fade'); var n = 0; setFrame(0);
    clearInterval(galT); clearTimeout(endT);
    galT = setInterval(function () {
      n++; if (n >= frameCount) { clearInterval(galT); then ? then() : finish(fadeMs); return; }
      setFrame(n);
    }, ms);
  }
  function skip() { if (html.classList.contains('arrival')) { clearInterval(galT); finish(120); } }
  ov.addEventListener('click', skip);
  document.addEventListener('keydown', skip);

  if (html.classList.contains('arrival')) { store.set('bc-seen', '1'); gallop(30, 100, 200); }
  else if (html.classList.contains('arriving')) { store.del('bc-nav'); setFrame(0); setTimeout(function () { finish(150); }, 30); }
  else store.set('bc-seen', '1');

  /* one stride between pages on this site */
  if (RM) return;
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== '_self') return;
    if (a.hasAttribute('download')) return;
    var url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.hash) return;
    e.preventDefault();
    store.set('bc-nav', '1'); store.set('bc-seen', '1');
    gallop(6, 83, 0, function () { location.href = url.href; });
  });
  window.addEventListener('pageshow', function (e) { if (e.persisted) { ov.classList.remove('on', 'fade'); html.classList.remove('arrival', 'arriving'); } });
})();
