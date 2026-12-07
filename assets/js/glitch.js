/* GlitchGallop: the gallop strip drawn band by band with a travelling sideways wave.
   mood 'lab' = being built (gentle); mood '404' = missing (stronger, bands drop out). */
(function () {
  var U = 10, FW = 570, FH = 350, ROWS = 35, PAD = 150, K = 2, cache = {};
  function loadStrip(src, cb) {
    if (cache[src] && cache[src].ready) return cb(cache[src].c);
    if (cache[src]) return cache[src].q.push(cb);
    var e = cache[src] = { q: [cb] }, img = new Image();
    img.onload = function () {
      var off = document.createElement('canvas'); off.width = 3420 * K; off.height = FH * K;
      off.getContext('2d').drawImage(img, 0, 0, 3400 * K, off.height);
      e.c = off; e.ready = true; e.q.forEach(function (f) { f(off); });
    };
    img.src = src;
  }
  window.BCGlitch = function (mood, src, canvas) {
    var cfg = mood === '404' ? { A: 3 * U, every: 1200, drop: true } : { A: 2 * U, every: 2500, drop: false };
    var strip = null, raf = null, last = 0, f = 0, tear = null, nextTear = 0, drops = {}, tick = 0, rm = false, paused = false;
    canvas.width = (FW + 2 * PAD) * K; canvas.height = FH * K;
    var x = canvas.getContext('2d');
    function draw(t) {
      if (!strip) return;
      x.clearRect(0, 0, canvas.width, canvas.height);
      var fr = rm ? 2 : f;
      for (var r = 0; r < ROWS; r++) {
        var dx;
        if (rm) {
          if (mood === '404') { if (r === 9 || r === 22) continue; dx = r === 15 ? 6 * U : 0; }
          else dx = (r === 8 || r === 17 || r === 26) ? 4 * U : 0;
        } else {
          if (drops[r]) continue;
          dx = cfg.A * Math.sin(t * 2.4 + r * 0.55);
          if (tear && tear.row === r) dx += tear.dx;
        }
        x.drawImage(strip, fr * FW * K, r * U * K, FW * K, U * K, (PAD + dx) * K, r * U * K, FW * K, U * K);
      }
    }
    function loop(ts) {
      if (ts - last >= 166) {
        last = ts; f = (f + 1) % 6; tick++;
        if (ts >= nextTear) { tear = { row: Math.floor(Math.random() * ROWS), dx: (6 + Math.random() * 6) * U * (Math.random() < .5 ? -1 : 1) }; nextTear = ts + cfg.every * (0.8 + Math.random() * 0.4); }
        else tear = null;
        drops = {};
        if (cfg.drop && tick % 3 === 0) { var n = 2 + Math.floor(Math.random() * 3); while (Object.keys(drops).length < n) drops[Math.floor(Math.random() * ROWS)] = 1; }
        draw(ts / 1000);
      }
      raf = requestAnimationFrame(loop);
    }
    var api = {
      start: function () { if (!strip || raf || rm || paused || document.hidden) return; nextTear = performance.now() + cfg.every; raf = requestAnimationFrame(loop); },
      stop: function () { cancelAnimationFrame(raf); raf = null; },
      set: function (o) { if ('rm' in o) rm = o.rm; if ('paused' in o) paused = o.paused; api.stop(); tear = null; drops = {}; draw(performance.now() / 1000); api.start(); }
    };
    loadStrip(src, function (s) { strip = s; draw(performance.now() / 1000); api.start(); });
    return api;
  };
})();
