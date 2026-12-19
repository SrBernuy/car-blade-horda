/* Car Blade: Horda · © 2026 SrBernuy (github.com/SrBernuy) · PolyForm Noncommercial 1.0.0, ver LICENSE */
/* MAIN: arranque, bucle, resolucion, pausa al ocultar */
(function (CB) {
'use strict';
var canvas, ctx, last = 0, acc = 0, started = false, running = false;
var fpsAvg = 16.7, lowT = 0, highT = 0;

function resize() {
  var w = window.innerWidth || 800, h = window.innerHeight || 450;
  var asp = Math.max(1.35, Math.min(2.4, w / h));
  CB.VH = 270; CB.VW = Math.round(270 * asp);
  if (canvas.width !== CB.VW || canvas.height !== CB.VH) { canvas.width = CB.VW; canvas.height = CB.VH; }
  /* escala entera cuando sobra espacio, si no, ajuste exacto */
  var s = Math.min(w / CB.VW, h / CB.VH);
  var si = Math.floor(s); if (si >= 1 && s - si < .15) s = si;
  canvas.style.width = Math.round(CB.VW * s) + 'px'; canvas.style.height = Math.round(CB.VH * s) + 'px';
  ctx.imageSmoothingEnabled = false;
  CB.cssScale = s;
  CB.emit('resize', { w: w, h: h, vw: CB.VW, vh: CB.VH, scale: s });
}
CB.resize = resize;

function frame(now) {
  requestAnimationFrame(frame);
  var dt = (now - last) / 1000; last = now;
  if (!(dt > 0)) return;
  if (dt > .05) dt = .05;
  var R = CB.run;
  if (R) {
    if (!R.paused) {
      /* subpasos para que el dt de logica sea <= 1/40 */
      var n = dt > .026 ? 2 : 1, sd = dt / n;
      for (var i = 0; i < n; i++) CB.tick(sd);
    }
    ctx.imageSmoothingEnabled = false;
    CB.render(dt);
    /* calidad adaptativa */
    var ms = dt * 1000; fpsAvg += (ms - fpsAvg) * .05;
    if (!R.paused) {
      if (fpsAvg > 24) { lowT += dt; highT = 0; } else if (fpsAvg < 18) { highT += dt; lowT = 0; } else { lowT = highT = 0; }
      if (lowT > 3 && CB.quality > .5) { CB.quality = .5; lowT = 0; CB.emit('quality', CB.quality); }
      if (highT > 8 && CB.quality < 1) { CB.quality = 1; highT = 0; CB.emit('quality', CB.quality); }
    }
  } else {
    ctx.fillStyle = '#0d0a14'; ctx.fillRect(0, 0, CB.VW, CB.VH);
  }
}

function boot() {
  if (started) return; started = true;
  canvas = document.getElementById('game'); ctx = canvas.getContext('2d', { alpha: false });
  CB.canvas = canvas; CB.ctx = ctx;
  resize();
  window.addEventListener('resize', resize); window.addEventListener('orientationchange', function () { setTimeout(resize, 200); });
  CB.bindInput();
  document.addEventListener('visibilitychange', function () { if (document.hidden && CB.run && !CB.run.over && !CB.run.paused) { CB.pause(true); CB.emit('autopause'); } last = performance.now(); });
  window.addEventListener('blur', function () { if (CB.run && !CB.run.over && !CB.run.paused) { CB.pause(true); CB.emit('autopause'); } });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  CB.loadAssets(function () {
    CB.emit('assets');
    if (CB.ui && CB.ui.init) CB.ui.init();
    CB.emit('ready');
    var q = /[?&]run=([^&]*)/.exec(location.search);
    if (q) { var a = q[1].split(','); CB.startRun({ world: +a[0] || 0, mode: a[1] || 'historia', diff: a[2] || 'normal', char: a[3] || 'kai', car: a[4] || 'buggy' }); }
    last = performance.now(); if (!running) { running = true; requestAnimationFrame(frame); }
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})(window.CB);
