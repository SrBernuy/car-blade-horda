/* Car Blade: Horda · © 2026 SrBernuy (github.com/SrBernuy) · PolyForm Noncommercial 1.0.0, ver LICENSE */
/* CORE: bus, entrada, atlas/dibujo, bucle de partida, jugador, dano, recogibles, particulas, render.
   CB.tick(dt) es logica pura (sin DOM ni canvas): se puede simular desde node/CDP. */
window.CB = window.CB || {};
(function (CB) {
'use strict';
var M = Math, sqrt = M.sqrt, abs = M.abs, floor = M.floor, min = M.min, max = M.max, sin = M.sin, cos = M.cos, atan2 = M.atan2, random = M.random, round = M.round;
var TAU = CB.TAU = M.PI * 2;
CB.VW = CB.VW || 480; CB.VH = 270;
CB.quality = 1;
CB.auto = false; CB.silent = false;
CB.run = null;

/* ------------------------------------------------------------ utilidades */
CB.rnd = function (a, b) { if (b === undefined) { b = a; a = 0; } return a + random() * (b - a); };
CB.irnd = function (a, b) { return a + floor(random() * (b - a + 1)); };
CB.pick = function (arr) { return arr[floor(random() * arr.length)]; };
CB.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
CB.dist = function (ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return sqrt(dx * dx + dy * dy); };
function hashStr(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = M.imul(h, 16777619); } return h >>> 0; }
CB.hashStr = hashStr;
function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = M.imul(a ^ a >>> 15, 1 | a); t = t + M.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
CB.mulberry = mulberry;

/* ------------------------------------------------------------ bus de eventos */
var L = {};
CB.on = function (e, fn) { (L[e] || (L[e] = [])).push(fn); return fn; };
CB.off = function (e, fn) { var a = L[e]; if (!a) return; var i = a.indexOf(fn); if (i >= 0) a.splice(i, 1); };
CB.hasListeners = function (e) { return !!(L[e] && L[e].length); };
CB.errors = [];
CB.emit = function (e, d) {
  var a = L[e]; if (!a) return;
  for (var i = 0; i < a.length; i++) {
    try { a[i](d); } catch (err) { CB.errors.push(e + ': ' + (err && err.stack || err)); if (CB.errors.length > 50) CB.errors.shift(); if (window.console) console.error('[bus ' + e + ']', err); }
  }
};
var sfxT = {};
function sfx(n, gap, o) {
  if (CB.silent || !CB.sfx) return;
  var R = CB.run, t = R ? R.t : 0;
  if (gap) { if (t - (sfxT[n] || -9) < gap && t >= (sfxT[n] || -9)) return; sfxT[n] = t; }
  CB.sfx(n, o);
}
CB.sfxT = sfx;

/* ------------------------------------------------------------ atlas y dibujo */
var PAGES = [], WHITE = [], FR = {}, loaded = false;
function pad(i) { return i < 10 ? '0' + i : '' + i; }
function missColor(name) { var h = hashStr(name); return 'hsl(' + (h % 360) + ',65%,58%)'; }
function frames(name) {
  var a = FR[name]; if (a) return a;
  a = []; var A = CB.ATLAS;
  if (A && A.f) {
    if (A.f[name]) a.push(A.f[name]);
    else for (var i = 0; i < 200; i++) { var f = A.f[name + '_' + pad(i)]; if (!f) break; a.push(f); }
  }
  if (!a.length) { a.miss = true; a.col = missColor(name); }
  FR[name] = a; return a;
}
CB.frames = frames;
CB.frameCount = function (name) { var a = frames(name); return a.miss ? 1 : a.length; };
CB.has = function (name) { return !frames(name).miss; };
CB.loadAssets = function (cb) {
  var A = CB.ATLAS, done = function () { loaded = true; FR = {}; if (cb) cb(); };
  if (!A || !A.img || !A.img.length) { done(); return; }
  var left = A.img.length;
  A.img.forEach(function (src, i) {
    var im = new Image();
    var fin = function () { if (--left === 0) done(); };
    im.onload = function () {
      PAGES[i] = im;
      try {
        var c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
        var x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
        WHITE[i] = c;
      } catch (e) { WHITE[i] = im; }
      fin();
    };
    im.onerror = fin; im.src = src;
  });
};
CB.assetsLoaded = function () { return loaded; };
/* dibuja name_FF con el anclaje en x,y. o={flip,rot,sx,sy,scale,alpha,white} */
CB.draw = function (ctx, name, frame, x, y, o) {
  var a = FR[name] || frames(name), sx = 1, sy = 1, al = 1;
  if (o) { if (o.scale) sx = sy = o.scale; if (o.sx !== undefined) sx = o.sx; if (o.sy !== undefined) sy = o.sy; if (o.alpha !== undefined) al = o.alpha; }
  if (a.miss) {
    var s = 7 * (sx + sy) * .5;
    if (al !== 1) ctx.globalAlpha = al;
    ctx.fillStyle = '#14101c'; ctx.beginPath(); ctx.moveTo(x, y - s * 2 - 1); ctx.lineTo(x + s + 1, y - s); ctx.lineTo(x, y + 1); ctx.lineTo(x - s - 1, y - s); ctx.fill();
    ctx.fillStyle = (o && o.white) ? '#fff' : a.col; ctx.beginPath(); ctx.moveTo(x, y - s * 2); ctx.lineTo(x + s, y - s); ctx.lineTo(x, y); ctx.lineTo(x - s, y - s); ctx.fill();
    if (al !== 1) ctx.globalAlpha = 1;
    return;
  }
  var f = a[(frame | 0) % a.length];
  var src = (o && o.white) ? WHITE[f[0]] : PAGES[f[0]];
  if (!src) return;
  var w = f[3], h = f[4], dw = sx === 1 ? w : round(w * sx), dh = sy === 1 ? h : round(h * sy);
  if (al !== 1) ctx.globalAlpha = al;
  if (!o || (!o.flip && !o.rot)) {
    ctx.drawImage(src, f[1], f[2], w, h, round(x - f[5] * sx), round(y - f[6] * sy), dw, dh);
  } else {
    ctx.save(); ctx.translate(round(x), round(y));
    if (o.rot) ctx.rotate(o.rot);
    if (o.flip) ctx.scale(-1, 1);
    ctx.drawImage(src, f[1], f[2], w, h, round(-f[5] * sx), round(-f[6] * sy), dw, dh);
    ctx.restore();
  }
  if (al !== 1) ctx.globalAlpha = 1;
};
/* icono DOM (div con el recorte del atlas, pixelado) */
CB.icon = function (name, scale) {
  scale = scale || 2;
  if (!/_\d\d$/.test(name)) { /* frame 0 */ }
  var a = frames(name), el = document.createElement('div'), st = el.style;
  st.display = 'inline-block'; st.flex = 'none'; st.imageRendering = 'pixelated'; st.backgroundRepeat = 'no-repeat'; st.position = 'relative';
  if (a.miss) {
    var s = 24 * scale; st.width = st.height = s + 'px';
    var d = document.createElement('div'), ds = d.style; ds.position = 'absolute'; ds.left = ds.top = '18%'; ds.width = ds.height = '64%';
    ds.background = a.col; ds.transform = 'rotate(45deg) scale(.7)'; ds.border = '2px solid #14101c'; el.appendChild(d); el.setAttribute('data-miss', name);
    return el;
  }
  var f = a[0], pg = PAGES[f[0]], wh = CB.ATLAS.wh && CB.ATLAS.wh[f[0]], pw = wh ? wh[0] : (pg && pg.naturalWidth) || 2048, ph = wh ? wh[1] : (pg && pg.naturalHeight) || 2048;
  st.width = f[3] * scale + 'px'; st.height = f[4] * scale + 'px';
  st.backgroundImage = 'url("' + CB.ATLAS.img[f[0]] + '")';
  st.backgroundPosition = (-f[1] * scale) + 'px ' + (-f[2] * scale) + 'px';
  st.backgroundSize = (pw * scale) + 'px ' + (ph * scale) + 'px';
  return el;
};

/* ------------------------------------------------------------ entrada */
var inp = CB.input = { x: 0, y: 0, car: false, dash: false };
var kb = { l: 0, r: 0, u: 0, d: 0 };
var js = { id: null, active: false, fixed: false, ox: 0, oy: 0, cx: 0, cy: 0, sc: 1, R: 52, lx: 0, ly: 0, mag: 0 };
var dpad = { x: 0, y: 0, on: false };
CB.joy = js;
/* modo de control tactil: 'din' (aparece donde tocas), 'est' (fijo abajo a la izquierda), 'fle' (cruceta del HUD) */
function joyMode() { var st = CB.save && CB.save.settings; return (st && st.joy) || 'din'; }
function ctrlSize() { var st = CB.save && CB.save.settings; return (st && st.ctrl) || 1; }
function joyGeom(rc) {
  var R = max(40, min(70, rc.height * .14)) * ctrlSize();
  return { R: R, ox: rc.left + max(R * 1.6, rc.width * .04 + R * 1.25), oy: rc.bottom - R * 1.55 };
}
CB.setPad = function (x, y) { dpad.x = x || 0; dpad.y = y || 0; dpad.on = !!(dpad.x || dpad.y); recomputeInput(); };
function recomputeInput() {
  var x, y;
  if (js.active) { x = js.lx; y = js.ly; }
  else if (dpad.on) { x = dpad.x; y = dpad.y; }
  else { x = kb.r - kb.l; y = kb.d - kb.u; var m = sqrt(x * x + y * y); if (m > 1) { x /= m; y /= m; } }
  inp.x = x; inp.y = y;
}
function isUi(t) {
  var ui = document.getElementById('ui');
  return !!(ui && t && t !== ui && t.nodeType === 1 && ui.contains(t));
}
function joyStart(id, cx, cy) {
  var cv = CB.canvas; if (!cv) return false;
  var mode = joyMode(); if (mode === 'fle' && id !== 'm') return false;
  var rc = cv.getBoundingClientRect(), g = joyGeom(rc); js.sc = CB.VW / (rc.width || CB.VW);
  js.fixed = mode === 'est';
  if (js.fixed && cx > rc.left + rc.width * .5) return false; /* el fijo solo responde en la mitad izquierda */
  js.id = id; js.active = true; js.cx = cx; js.cy = cy; js.R = g.R;
  if (js.fixed) { js.ox = g.ox; js.oy = g.oy; } else { js.ox = cx; js.oy = cy; }
  js.rl = rc.left; js.rt = rc.top; js.lx = js.ly = 0; js.mag = 0;
  if (js.fixed) joyMove(cx, cy); else recomputeInput();
  return true;
}
function joyMove(cx, cy) {
  var dx = cx - js.ox, dy = cy - js.oy, m = sqrt(dx * dx + dy * dy);
  if (m > js.R) {
    if (js.fixed) { dx *= js.R / m; dy *= js.R / m; }
    else { var k = (m - js.R) / m; js.ox += dx * k; js.oy += dy * k; dx = cx - js.ox; dy = cy - js.oy; }
    m = js.R;
  }
  js.cx = cx; js.cy = cy;
  var n = m / js.R; if (n < .12) { js.lx = js.ly = 0; js.mag = 0; }
  else { n = (n - .12) / .88; if (n > 1) n = 1; var d = sqrt(dx * dx + dy * dy) || 1; js.lx = dx / d * n; js.ly = dy / d * n; js.mag = n; }
  recomputeInput();
}
function joyEnd() { js.active = false; js.id = null; js.lx = js.ly = 0; js.mag = 0; recomputeInput(); }
var inputBound = false;
CB.bindInput = function () {
  if (inputBound) return; inputBound = true;
  var opt = { passive: false };
  window.addEventListener('touchstart', function (e) {
    for (var i = 0; i < e.changedTouches.length; i++) {
      var t = e.changedTouches[i];
      if (js.active || !CB.run || CB.run.paused || isUi(t.target)) continue;
      if (joyStart(t.identifier, t.clientX, t.clientY) && e.cancelable) e.preventDefault();
    }
  }, opt);
  window.addEventListener('touchmove', function (e) {
    for (var i = 0; i < e.changedTouches.length; i++) { var t = e.changedTouches[i]; if (js.active && t.identifier === js.id) { joyMove(t.clientX, t.clientY); if (e.cancelable) e.preventDefault(); } }
  }, opt);
  var te = function (e) { for (var i = 0; i < e.changedTouches.length; i++) if (js.active && e.changedTouches[i].identifier === js.id) joyEnd(); };
  window.addEventListener('touchend', te, opt); window.addEventListener('touchcancel', te, opt);
  window.addEventListener('mousedown', function (e) { if (e.button !== 0 || js.active || !CB.run || CB.run.paused || isUi(e.target)) return; joyStart('m', e.clientX, e.clientY); });
  window.addEventListener('mousemove', function (e) { if (js.active && js.id === 'm') joyMove(e.clientX, e.clientY); });
  window.addEventListener('mouseup', function () { if (js.active && js.id === 'm') joyEnd(); });
  window.addEventListener('blur', function () { kb.l = kb.r = kb.u = kb.d = 0; if (js.active) joyEnd(); recomputeInput(); });
  function key(e, v) {
    var k = e.key, h = true;
    if (k === 'a' || k === 'A' || k === 'ArrowLeft') kb.l = v;
    else if (k === 'd' || k === 'D' || k === 'ArrowRight') kb.r = v;
    else if (k === 'w' || k === 'W' || k === 'ArrowUp') kb.u = v;
    else if (k === 's' || k === 'S' || k === 'ArrowDown') kb.d = v;
    else if ((k === ' ' || k === 'Shift') && v) { inp.dash = true; }
    else if ((k === 'e' || k === 'E') && v) { inp.car = true; }
    else if ((k === 'Escape' || k === 'p' || k === 'P') && v) { CB.emit('pausekey'); h = false; }
    else h = false;
    if (h) { recomputeInput(); if (k === ' ' || k.indexOf('Arrow') === 0) e.preventDefault(); }
  }
  window.addEventListener('keydown', function (e) { if (e.repeat) return; key(e, 1); });
  window.addEventListener('keyup', function (e) { key(e, 0); });
};

/* ------------------------------------------------------------ pausa */
CB.pause = function (b) { var R = CB.run; if (!R) return; R.paused = b !== false; if (R.paused) { if (js.active) joyEnd(); dpad.x = dpad.y = 0; dpad.on = false; recomputeInput(); } };

/* ------------------------------------------------------------ cuadricula espacial de enemigos */
var GC = 32, GW = 56, head = new Int32Array(GW * GW), gnext = new Int32Array(1024), glist = [], gcount = 0, gx0 = 0, gy0 = 0;
head.fill(-1);
var QR = [];
CB.buildGrid = function () {
  var R = CB.run; if (!R) return;
  head.fill(-1); gcount = 0;
  gx0 = floor(R.p.x / GC) - (GW >> 1); gy0 = floor(R.p.y / GC) - (GW >> 1);
  var en = R.enemies;
  for (var i = 0; i < en.length; i++) {
    var e = en[i]; if (e.dead) continue;
    var cx = floor(e.x / GC) - gx0, cy = floor(e.y / GC) - gy0;
    if (cx < 0 || cy < 0 || cx >= GW || cy >= GW || gcount >= 1024) continue;
    var c = cy * GW + cx; glist[gcount] = e; gnext[gcount] = head[c]; head[c] = gcount; gcount++;
  }
};
/* neighbors (para separacion): devuelve indice inicial de celda */
CB.gridCell = function (x, y) { var cx = floor(x / GC) - gx0, cy = floor(y / GC) - gy0; if (cx < 0 || cy < 0 || cx >= GW || cy >= GW) return -1; return head[cy * GW + cx]; };
CB.gridAt = function (i) { return glist[i]; };
CB.gridNext = function (i) { return gnext[i]; };
CB.gridCS = GC;
CB.query = function (x, y, r) {
  QR.length = 0; var R = CB.run; if (!R) return QR;
  var en, i, e, dx, dy, rr;
  if (r > 190) {
    en = R.enemies;
    for (i = 0; i < en.length; i++) { e = en[i]; if (e.dead) continue; dx = e.x - x; dy = e.y - y; rr = r + e.r; if (dx * dx + dy * dy < rr * rr) QR.push(e); }
    return QR;
  }
  var x0 = floor((x - r - 40) / GC) - gx0, x1 = floor((x + r + 40) / GC) - gx0, y0 = floor((y - r - 40) / GC) - gy0, y1 = floor((y + r + 40) / GC) - gy0;
  if (x0 < 0) x0 = 0; if (y0 < 0) y0 = 0; if (x1 >= GW) x1 = GW - 1; if (y1 >= GW) y1 = GW - 1;
  for (var cy = y0; cy <= y1; cy++) for (var cx = x0; cx <= x1; cx++) {
    for (i = head[cy * GW + cx]; i >= 0; i = gnext[i]) {
      e = glist[i]; if (e.dead) continue; dx = e.x - x; dy = e.y - y; rr = r + e.r;
      if (dx * dx + dy * dy < rr * rr) QR.push(e);
    }
  }
  return QR;
};
CB.nearest = function (x, y, r, except) {
  var R = CB.run; if (!R) return null;
  var best = null, bd = 1e12, i, e, dx, dy, d2, has = except && (except.has ? except : null);
  if (r > 190) {
    var en = R.enemies;
    for (i = 0; i < en.length; i++) { e = en[i]; if (e.dead || (has && has.has(e))) continue; dx = e.x - x; dy = e.y - y; d2 = dx * dx + dy * dy; if (d2 < bd && d2 < (r + e.r) * (r + e.r)) { bd = d2; best = e; } }
    return best;
  }
  var x0 = floor((x - r - 40) / GC) - gx0, x1 = floor((x + r + 40) / GC) - gx0, y0 = floor((y - r - 40) / GC) - gy0, y1 = floor((y + r + 40) / GC) - gy0;
  if (x0 < 0) x0 = 0; if (y0 < 0) y0 = 0; if (x1 >= GW) x1 = GW - 1; if (y1 >= GW) y1 = GW - 1;
  for (var cy = y0; cy <= y1; cy++) for (var cx = x0; cx <= x1; cx++) {
    for (i = head[cy * GW + cx]; i >= 0; i = gnext[i]) {
      e = glist[i]; if (e.dead || (has && has.has(e))) continue; dx = e.x - x; dy = e.y - y; d2 = dx * dx + dy * dy;
      if (d2 < bd && d2 < (r + e.r) * (r + e.r)) { bd = d2; best = e; }
    }
  }
  return best;
};

/* ------------------------------------------------------------ particulas / efectos (pool) */
var K_SPR = 1, K_DOT = 2, K_RING = 3, K_BEAM = 4, K_BOLT = 5, K_TEXT = 6, K_NUM = 7, K_GHOST = 8;
var fxFree = [];
function newFx() {
  var R = CB.run; if (!R) return null;
  var lim = floor(650 * (CB.quality < 1 ? .6 : 1));
  if (R.fx.length >= lim) return null;
  var f = fxFree.pop();
  if (!f) f = { k: 0, x: 0, y: 0, vx: 0, vy: 0, t: 0, life: 1, name: '', col: '#fff', s: 1, rot: 0, a: 1, fps: 14, x2: 0, y2: 0, w: 1, d: 0, u: 0, n: 0, flip: false, pts: null, str: '', fr: 0, g: 0, loop: false, c: 0 };
  f.t = 0; f.d = 0; f.u = 0; f.vx = f.vy = 0; f.fr = 0; f.g = 0; f.rot = 0; f.s = 1; f.a = 1; f.flip = false; f.loop = false; f.c = 0;
  R.fx.push(f); return f;
}
var fxApi = CB.fx = {};
fxApi.sprite = function (name, x, y, o) {
  var f = newFx(); if (!f) return null;
  f.k = K_SPR; f.name = name; f.x = x; f.y = y; o = o || {};
  var n = CB.frameCount(name); f.fps = o.fps || 14; f.life = o.life || (n / f.fps);
  if (o.scale) f.s = o.scale; if (o.rot) f.rot = o.rot; if (o.alpha !== undefined) f.a = o.alpha; if (o.flip) f.flip = true;
  if (o.vx) f.vx = o.vx; if (o.vy) f.vy = o.vy; if (o.delay) f.d = o.delay; if (o.under) f.u = 1; if (o.loop) f.loop = true; if (o.fade) f.c = 1;
  return f;
};
fxApi.burst = function (x, y, col, n, speed) {
  var R = CB.run; if (!R) return; n = n || 6; speed = speed || 80;
  if (R.fx.length > 450) n = n >> 1;
  for (var i = 0; i < n; i++) {
    var f = newFx(); if (!f) return;
    var a = random() * TAU, s = speed * (.3 + random() * .7);
    f.k = K_DOT; f.x = x; f.y = y; f.vx = cos(a) * s; f.vy = sin(a) * s; f.col = col || '#fff'; f.life = .25 + random() * .35; f.w = random() < .3 ? 2 : 1; f.fr = 5; f.g = 0;
  }
};
fxApi.text = function (x, y, str, col) {
  var f = newFx(); if (!f) return; f.k = K_TEXT; f.x = x; f.y = y; f.str = str; f.col = col || '#fff'; f.life = 1.1; f.vy = -22; f.fr = 2;
};
fxApi.num = function (x, y, n, crit) {
  var R = CB.run; if (!R) return;
  if (R.numCount >= 40 && !crit) return;
  var f = newFx(); if (!f) return;
  f.k = K_NUM; f.x = x; f.y = y; f.n = n < 0 ? 0 : n | 0; f.c = crit ? 1 : 0; f.life = crit ? .9 : .65; f.vy = crit ? -34 : -26; f.vx = (random() - .5) * 14; f.fr = 3; f.s = crit ? 1.35 : 1;
  R.numCount++;
};
fxApi.ring = function (x, y, r, col) {
  var f = newFx(); if (!f) return; f.k = K_RING; f.x = x; f.y = y; f.w = r; f.col = col || '#fff'; f.life = .35;
};
fxApi.shake = function (p) { var R = CB.run; if (!R) return; if (p > R.cam.shake) R.cam.shake = p; };
fxApi.flash = function (col, t) { var R = CB.run; if (!R) return; R.flashCol = col || '#fff'; R.flashT = R.flashMax = t || .15; };
fxApi.beam = function (x1, y1, x2, y2, col, w, t) {
  var f = newFx(); if (!f) return; f.k = K_BEAM; f.x = x1; f.y = y1; f.x2 = x2; f.y2 = y2; f.col = col || '#fff'; f.w = w || 2; f.life = t || .15;
};
fxApi.bolt = function (x1, y1, x2, y2, col, w, t) {
  var f = newFx(); if (!f) return; f.k = K_BOLT; f.x = x1; f.y = y1; f.x2 = x2; f.y2 = y2; f.col = col || '#bfe9ff'; f.w = w || 2; f.life = t || .2;
  if (!f.pts) f.pts = new Float32Array(18);
  var dx = x2 - x1, dy = y2 - y1, L = sqrt(dx * dx + dy * dy) || 1, nx = -dy / L, ny = dx / L, amp = min(10, L * .12);
  for (var i = 0; i < 9; i++) { var q = i / 8, o = (i === 0 || i === 8) ? 0 : (random() - .5) * 2 * amp; f.pts[i * 2] = x1 + dx * q + nx * o; f.pts[i * 2 + 1] = y1 + dy * q + ny * o; }
};
fxApi.ghost = function (x, y, name, frame, flip) {
  var f = newFx(); if (!f) return; f.k = K_GHOST; f.x = x; f.y = y; f.name = name; f.n = frame; f.flip = !!flip; f.life = .28; f.a = .55;
};
function fxUpdate(dt) {
  var R = CB.run, a = R.fx, i = a.length;
  while (i--) {
    var f = a[i];
    if (f.d > 0) { f.d -= dt; if (f.d > 0) continue; }
    f.t += dt;
    if (f.vx || f.vy) {
      f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.fr) { var k = 1 - min(1, f.fr * dt); f.vx *= k; f.vy *= k; }
      if (f.g) f.vy += f.g * dt;
    }
    if (f.t >= f.life && !f.loop) {
      if (f.k === K_NUM) R.numCount--;
      a[i] = a[a.length - 1]; a.pop(); fxFree.push(f);
    }
  }
  if (R.flashT > 0) R.flashT -= dt;
}
/* texto cacheado */
var TXC = {}, TXN = 0;
function textSprite(str, col) {
  var key = str + '|' + col, c = TXC[key]; if (c) return c;
  if (TXN > 160) { TXC = {}; TXN = 0; }
  c = document.createElement('canvas'); var x = c.getContext('2d');
  x.font = 'bold 8px "CBPixel", monospace'; var w = ceil(x.measureText(str).width) + 4;
  c.width = w; c.height = 12; x = c.getContext('2d'); x.font = 'bold 8px "CBPixel", monospace'; x.textBaseline = 'top';
  x.fillStyle = '#14101c'; x.fillText(str, 0, 2); x.fillText(str, 2, 2); x.fillText(str, 1, 1); x.fillText(str, 1, 3);
  x.fillStyle = col; x.fillText(str, 1, 2);
  TXC[key] = c; TXN++; return c;
}
function ceil(v) { return M.ceil(v); }
var DIG = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0];
function drawNum(ctx, f) {
  var n = f.n, k = 0, hasSp = CB.has('n_0');
  var al = f.t > f.life * .6 ? 1 - (f.t - f.life * .6) / (f.life * .4) : 1;
  if (al < 1) ctx.globalAlpha = al;
  if (hasSp) {
    if (n === 0) DIG[k++] = 0; else while (n > 0 && k < 11) { DIG[k++] = n % 10; n = floor(n / 10); }
    var fr = frames('n_0')[0], w = fr[3] + 1, sc = f.s, tw = k * w * sc, x0 = round(f.x - tw / 2), y = round(f.y);
    var pop = f.t < .08 ? 1.3 : 1; sc *= pop;
    if (f.c) CB.draw(ctx, 'n_crit', 0, x0 - 6, y + 3);
    for (var i = k - 1, j = 0; i >= 0; i--, j++) CB.draw(ctx, 'n_' + DIG[i], 0, x0 + j * w * sc, y + frames('n_0')[0][6] * sc * .5, sc !== 1 ? { scale: sc } : null);
  } else {
    var tc = textSprite('' + n, f.c ? '#ffd84a' : '#ffffff');
    ctx.drawImage(tc, round(f.x - tc.width / 2), round(f.y - 6));
  }
  if (al < 1) ctx.globalAlpha = 1;
}
function drawFx(ctx, under) {
  var R = CB.run, a = R.fx, lastCol = '';
  for (var i = 0; i < a.length; i++) {
    var f = a[i]; if (f.d > 0) continue;
    var k = f.k;
    if (under) { if (!(k === K_SPR && f.u)) continue; } else if (k === K_SPR && f.u) continue;
    var p = f.t / f.life;
    switch (k) {
      case K_SPR:
        var n = CB.frameCount(f.name), fr = f.loop ? floor(f.t * f.fps) % n : min(n - 1, floor(f.t * f.fps));
        if (!CB.has(f.name)) { /* reserva: anillo que se expande */
          ctx.globalAlpha = max(0, 1 - p) * .6; ctx.fillStyle = missColor(f.name); ctx.beginPath(); ctx.arc(f.x, f.y, 4 + p * 14 * f.s, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; break;
        }
        CB.draw(ctx, f.name, fr, f.x, f.y, { scale: f.s, rot: f.rot, flip: f.flip, alpha: f.c ? f.a * (1 - p) : f.a });
        break;
      case K_DOT:
        if (f.col !== lastCol) { ctx.fillStyle = f.col; lastCol = f.col; }
        ctx.globalAlpha = 1 - p * p; ctx.fillRect(round(f.x), round(f.y), f.w, f.w); ctx.globalAlpha = 1;
        break;
      case K_RING:
        ctx.globalAlpha = (1 - p) * .85; ctx.strokeStyle = f.col; ctx.lineWidth = 2 * (1 - p) + .5;
        ctx.beginPath(); ctx.arc(f.x, f.y, max(1, f.w * (.25 + .75 * (1 - (1 - p) * (1 - p)))), 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; lastCol = '';
        break;
      case K_BEAM:
        ctx.globalAlpha = 1 - p; ctx.strokeStyle = f.col; ctx.lineWidth = f.w * (1 - p * .5);
        ctx.beginPath(); ctx.moveTo(f.x, f.y); ctx.lineTo(f.x2, f.y2); ctx.stroke(); ctx.globalAlpha = 1;
        break;
      case K_BOLT:
        ctx.globalAlpha = 1 - p * .8; ctx.strokeStyle = f.col; ctx.lineWidth = f.w; ctx.beginPath(); ctx.moveTo(f.pts[0], f.pts[1]);
        for (var j = 1; j < 9; j++) ctx.lineTo(f.pts[j * 2], f.pts[j * 2 + 1]);
        ctx.stroke(); ctx.strokeStyle = '#fff'; ctx.lineWidth = max(1, f.w * .4); ctx.stroke(); ctx.globalAlpha = 1;
        break;
      case K_TEXT:
        var tc = textSprite(f.str, f.col); ctx.globalAlpha = p > .7 ? 1 - (p - .7) / .3 : 1;
        ctx.drawImage(tc, round(f.x - tc.width / 2), round(f.y)); ctx.globalAlpha = 1;
        break;
      case K_NUM: drawNum(ctx, f); break;
      case K_GHOST:
        CB.draw(ctx, f.name, f.n, f.x, f.y, { flip: f.flip, alpha: f.a * (1 - p), white: true });
        break;
    }
  }
}

/* ------------------------------------------------------------ estadisticas base (reserva si no hay weapons.js) */
function baseRecalc() {
  var R = CB.run, S = {}, k, B = CB.BASE_STATS;
  for (k in B) S[k] = B[k];
  var ms = CB.meta && CB.meta.stats ? CB.meta.stats(R.char) : null;
  if (ms && ms.stats) { for (k in ms.stats) S[k] = (S[k] || 0) + ms.stats[k]; }
  else { var cs = R.charDef.stats; for (k in cs) S[k] = (S[k] || 0) + cs[k]; }
  R.stats = S;
}
CB.recalcBase = baseRecalc;
function doRecalc() {
  var R = CB.run;
  if (CB.recalc) CB.recalc(); else baseRecalc();
  var S = R.stats, p = R.p;
  if (p) { if (S.maxHp > R.lastMax) p.hp += S.maxHp - R.lastMax; if (p.hp > S.maxHp) p.hp = S.maxHp; R.lastMax = S.maxHp; }
}
CB.refreshStats = doRecalc;

/* ------------------------------------------------------------ partida */
function findIdx(arr, v) { if (typeof v === 'number') return v; for (var i = 0; i < arr.length; i++) if (arr[i].id === v) return i; return 0; }
var picksFree = [], BASE_SPEED = 96, DASH_T = .18, DASH_SPEED = 330;
CB.startRun = function (o) {
  o = o || {};
  var wi = findIdx(CB.WORLDS, o.world || 0), wd = CB.WORLDS[wi];
  var md = CB.MODES[findIdx(CB.MODES, o.mode || 'historia')], df = CB.DIFFS[findIdx(CB.DIFFS, o.diff || 'normal')];
  var cd = CB.CHARS[findIdx(CB.CHARS, o.char || 'kai')], car = CB.CARS[findIdx(CB.CARS, o.car || 'buggy')];
  if (CB.run) recycleRun(CB.run);
  var R = CB.run = {
    t: 0, dt: 0, world: wd.id, worldIdx: wi, worldDef: wd, mode: md.id, modeDef: md, diff: df.id, diffDef: df, char: cd.id, charDef: cd, carDef: car,
    seed: o.seed != null ? o.seed : ((random() * 1e9) | 0), opts: o, paused: false, over: false, won: false, ended: false, endT: 0, timeScale: 1, slowT: 0, hitstop: 0, hitCd: 0,
    p: { x: 0, y: 0, vx: 0, vy: 0, fx: 1, fy: 0, r: 8, hp: 100, flip: false, moving: false, iframes: 0, dash: { cd: 0, t: 0, max: 3, dx: 1, dy: 0 }, shieldT: 0, slowT: 0, poisonT: 0, burnT: 0, hurtT: 0, anim: 0, dotT: 0 },
    stats: null, flags: {}, weapons: [], passives: [], blessings: [], banned: {},
    level: 1, xp: 0, xpNext: CB.CURVE.xpNext(1), pendingLevels: 0, rerolls: 0, banishes: 0, skips: 0, revivesUsed: 0,
    coins: 0, kills: 0, eliteKills: 0, bossKills: 0, dmgBy: {}, lsAcc: 0, revCd: 0, lowHp: false, lastMax: 0,
    enemies: [], shots: [], eshots: [], hazards: [], picks: [], fx: [], boss: null, numCount: 0,
    combo: { n: 0, t: 0, best: 0 }, car: { active: false, x: 0, y: 0, a: 0, v: 0, t: 0, max: 0, charge: 0, ext: 0 },
    event: null, nextEvent: 0, cam: { x: 0, y: 0, shake: 0 }, view: { x: -240, y: -135, w: CB.VW, h: CB.VH },
    flashT: 0, flashMax: 1, flashCol: '#fff', magnet: false, gemTimer: 0, introT: 0,
    /* multiplicadores que pueden tocar modos/eventos */
    hurtMul: 1, dmgMul: 1, coinMul: 1, xpMul: 1, spawnMul: 1, enemySpeedMul: 1, enemyDmgMul: 1, onlyElites: false, oneHit: false, noDirector: false,
    eclipse: 0, rt: 0
  };
  R.p.hp = 100;
  var ms = CB.meta && CB.meta.stats ? CB.meta.stats(R.char) : null;
  if (ms && ms.flags) for (var k in ms.flags) R.flags[k] = ms.flags[k];
  doRecalc();
  var S = R.stats; R.p.hp = S.maxHp; R.lastMax = S.maxHp;
  R.rerolls = S.rerolls | 0; R.banishes = S.banishes | 0; R.skips = S.skips | 0;
  R.p.dash.max = 3 * (1 - min(.75, S.dashCd || 0));
  R.car.charge = R.flags.startTurbo ? .25 * R.flags.startTurbo : 0;
  R.level = 1 + (S.startLevel | 0); R.pendingLevels = S.startLevel | 0; R.xpNext = CB.CURVE.xpNext(R.level);
  if (CB.world && CB.world.init) CB.world.init(R);
  if (CB.director && CB.director.init) CB.director.init(R);
  var mc = CB.modes && CB.modes[R.mode];
  if (mc && mc.start) mc.start(R);
  if (CB.weapons && CB.weapons.add && !R.opts.noStartWeapon && !R.startWeaponDone) { CB.weapons.add(cd.weapon); R.startWeaponDone = true; }
  doRecalc();
  R.cam.x = 0; R.cam.y = 0; updateView(R); CB.buildGrid();
  CB.emit('runStart', R);
  return R;
};
function recycleRun(R) {
  var i; for (i = 0; i < R.fx.length; i++) fxFree.push(R.fx[i]); R.fx.length = 0;
  for (i = 0; i < R.picks.length; i++) picksFree.push(R.picks[i]); R.picks.length = 0;
  if (CB.enemies && CB.enemies.recycle) CB.enemies.recycle(R);
}
CB.endRun = function (won) {
  var R = CB.run; if (!R || R.over) return;
  R.over = true; R.won = !!won; R.endT = 0; R.timeScale = won ? .35 : .22;
  R.p.hp = won ? R.p.hp : max(0, R.p.hp);
  if (js.active) joyEnd();
  fxApi.flash(won ? '#fff6c0' : '#d8383a', .35); fxApi.shake(won ? 4 : 7);
  sfx(won ? 'win' : 'lose');
};
function updateView(R) {
  var c = R.cam, sh = c.shake, ox = 0, oy = 0;
  if (sh > .3) { ox = (random() - .5) * sh * 2; oy = (random() - .5) * sh * 2; }
  var v = R.view; v.w = CB.VW; v.h = CB.VH;
  v.x = round(c.x - v.w / 2 + ox); v.y = round(c.y - v.h / 2 + oy);
}

/* ------------------------------------------------------------ dano, curacion, XP, monedas */
CB.heal = function (v, silent) {
  var R = CB.run; if (!R || R.over || v <= 0) return;
  var p = R.p, S = R.stats, h = min(S.maxHp - p.hp, v); if (h <= 0) return;
  p.hp += h;
  if (!silent && h >= 1) { fxApi.num(p.x, p.y - 16, h, false); }
  if (!silent) { fxApi.sprite('x_curar', p.x, p.y + 6, { fps: 12 }); sfx('heal', .1); }
  checkLow();
};
function checkLow() {
  var R = CB.run, low = R.p.hp < R.stats.maxHp * .3;
  if (low !== R.lowHp) { R.lowHp = low; if (R.flags.lastStand) doRecalc(); }
}
CB.hurtPlayer = function (d, src, o) {
  var R = CB.run; if (!R || R.over) return 0;
  var p = R.p, S = R.stats, dot = o && o.dot;
  if (R.car.active || p.hp <= 0) return 0;
  if (!dot) {
    if (p.iframes > 0 || p.dash.t > 0) return 0;
    if (S.dodge > 0 && random() < S.dodge) { fxApi.text(p.x, p.y - 20, '¡Esquivado!', '#8fe3ff'); p.iframes = .3; return 0; }
    if (R.flags.shield && p.shieldT <= 0) {
      p.shieldT = 20; p.iframes = .7; fxApi.ring(p.x, p.y, 26, '#4fd1d9'); fxApi.flash('#4fd1d9', .1); sfx('ice'); fxApi.text(p.x, p.y - 20, '¡Escudo!', '#4fd1d9'); return 0;
    }
  }
  d *= R.hurtMul;
  if (!(o && o.pierce)) d = max(1, d / (1 + S.armor * .06));
  if (R.oneHit && !dot) d = p.hp + 1;
  d = round(d); if (d < 1) d = 1;
  p.hp -= d;
  if (!dot) {
    p.iframes = .55; p.hurtT = .22; fxApi.shake(min(8, 2 + d / 14)); fxApi.flash('#d8383a', .12); fxApi.burst(p.x, p.y, '#d8383a', 7, 90);
    fxApi.num(p.x + 4, p.y - 14, d, false); sfx('hurt', .08);
    if (src && src.hp !== undefined && !src.dead && S.thorns > 0) CB.hitEnemy(src, S.thorns, { raw: true, noNum: true, src: 'espinas' });
    if (R.flags.revenge && R.revCd <= 0) { R.revCd = 3; CB.explode(p.x, p.y, 60 + 8 * R.flags.revenge, 24 + R.level, { kb: 280, src: 'venganza' }); }
  }
  CB.emit('hurt', { d: d, src: src, hp: p.hp });
  if (p.hp <= 0) {
    if (R.revivesUsed < (S.revives | 0)) {
      R.revivesUsed++; p.hp = S.maxHp * .5; p.iframes = 2.2; fxApi.flash('#ffffff', .4); fxApi.ring(p.x, p.y, 120, '#f6c945');
      fxApi.sprite('x_nivel', p.x, p.y + 6, { fps: 12 }); fxApi.text(p.x, p.y - 24, '¡Segunda vida!', '#f6c945');
      CB.explode(p.x, p.y, 120, 40 + R.level * 3, { kb: 420, src: 'resurreccion' }); sfx('levelup'); CB.emit('revive', R.revivesUsed);
    } else { p.hp = 0; CB.endRun(false); }
  }
  checkLow();
  return d;
};
CB.gainXp = function (v) {
  var R = CB.run; if (!R || R.over) return;
  R.xp += v * (1 + R.stats.xp) * R.xpMul;
  while (R.xp >= R.xpNext) { R.xp -= R.xpNext; R.level++; R.pendingLevels++; R.xpNext = CB.CURVE.xpNext(R.level); if (R.charDef.perkStat) { /* el perk se aplica en recalc de weapons.js */ } }
};
CB.addCoins = function (v, x, y, raw) {
  var R = CB.run; if (!R) return 0;
  var m = 1;
  if (!raw) {
    m = (1 + R.stats.coins) * R.worldDef.coin * R.diffDef.coin * R.modeDef.coin * R.coinMul;
    
  }
  var g = v * m; R.coins += g;
  if (x !== undefined) { fxApi.num(x, y - 8, g, false); }
  CB.emit('coin', g);
  return g;
};

/* ------------------------------------------------------------ enemigos: dano / muerte */
var EMPTY = {};
CB.hitEnemy = function (e, dmg, o) {
  var R = CB.run; if (!R || e.dead || dmg <= 0) return 0;
  if (e.inv > 0) return 0;
  o = o || EMPTY;
  var S = R.stats, fl = R.flags, d = dmg, crit = false;
  if (!o.raw) {
    d *= (1 + S.dmg) * R.dmgMul;
    if (e.boss) d *= 1 + S.bossDmg; else if (e.elite) d *= 1 + S.eliteDmg;
    if (o.elem && fl.elem) d *= 1 + .2 * fl.elem;
    if (o.crit === true) crit = true; else if (o.crit !== false && random() < S.crit) crit = true;
    if (crit) d *= 1 + S.critDmg;
  }
  if (fl.execute && !e.elite && !e.boss && e.hp - d < e.maxHp * .12 && !o.raw) d = max(d, e.hp);
  if (d > e.hp + 1 && !e.boss) { /* no inflar estadistica con sobredano */ }
  var real = min(d, e.hp);
  e.hp -= d; e.flash = .09;
  var src = o.src || 'otro'; R.dmgBy[src] = (R.dmgBy[src] || 0) + real; e.ls = src;
  var kb = o.kb;
  if (kb && !e.boss) {
    var kx = o.kx || 0, ky = o.ky || 0, m = sqrt(kx * kx + ky * ky);
    if (m < .001) { kx = e.x - R.p.x; ky = e.y - R.p.y; m = sqrt(kx * kx + ky * ky) || 1; }
    var amt = kb * e.kbRes / (e.r / 10);
    e.kx += kx / m * amt; e.ky += ky / m * amt;
  }
  var el = o.elem;
  if (el && e.hp > 0) {
    var st = e.st;
    if (el === 'fuego') { st.burn = 3; var bd = min(d * .4, e.maxHp * .05 + 4); if (bd > e.bd) e.bd = bd; }
    else if (el === 'hielo') { st.slow = max(st.slow, 2); }
    else if (el === 'rayo') { if (!e.boss && random() < .3) st.stun = max(st.stun, e.elite ? .25 : .5); }
    else if (el === 'veneno') { if (e.pk < 8) e.pk++; st.poison = 4; var pd = d * .18; if (pd > e.pd) e.pd = pd; }
  }
  if (!o.noNum) {
    e.nacc += d;
    if (crit || e.numT <= 0) { fxApi.num(e.x + (random() - .5) * 8, e.y - e.r - 6, e.nacc, crit); e.nacc = 0; e.numT = .1; }
  }
  if (S.lifesteal > 0 && !o.raw) { R.lsAcc += real * S.lifesteal; if (R.lsAcc >= 1) { CB.heal(floor(R.lsAcc), true); R.lsAcc -= floor(R.lsAcc); } }
  if (R.hitCd <= 0 && ((crit && (e.boss || e.elite)) || o.big)) { R.hitstop = .04; R.hitCd = .35; }
  sfx(crit ? 'crit' : 'hit', .06);
  if (e.hp <= 0) CB.killEnemy(e, o);
  return d;
};
function dotDamage(e, d) {
  var R = CB.run;
  e.hp -= d; R.dmgBy[e.ls || 'otro'] = (R.dmgBy[e.ls || 'otro'] || 0) + d; e.flash = max(e.flash, .04);
  if (e.hp <= 0) CB.killEnemy(e, { src: e.ls || 'dot' });
}
/* estados elementales: lo llama enemies.update por enemigo */
CB.status = function (e, dt) {
  var st = e.st, dps = 0;
  if (st.slow > 0) st.slow -= dt;
  if (st.stun > 0) st.stun -= dt;
  if (st.burn > 0) { st.burn -= dt; dps += e.bd; if (random() < dt * 4) fxApi.sprite('x_fuego', e.x + (random() - .5) * e.r, e.y - random() * e.r, { fps: 14, scale: .5 }); } else e.bd = 0;
  if (st.poison > 0) { st.poison -= dt; dps += e.pk * e.pd; } else { e.pk = 0; e.pd = 0; }
  if (dps > 0) {
    e.dotAcc += dps * dt; e.dotT -= dt;
    if (e.dotT <= 0) { e.dotT = .4; var d = e.dotAcc; e.dotAcc = 0; dotDamage(e, d); }
  }
  if (e.numT > 0) e.numT -= dt;
  if (e.flash > 0) e.flash -= dt;
  if (e.inv > 0) e.inv -= dt;
};
CB.killEnemy = function (e, o) {
  var R = CB.run; if (!R || e.dead) return;
  e.dead = true; e.hp = 0; o = o || EMPTY;
  R.kills++;
  var c = R.combo; c.n++; c.t = 3; if (c.n > c.best) c.best = c.n;
  if (c.n % 50 === 0) {
    var bonus = (2 + (c.n % 250 === 0 ? 12 : 0)) * (1 + .1 * (R.flags.combo || 0));
    CB.addCoins(bonus, R.p.x, R.p.y - 10); fxApi.text(R.p.x, R.p.y - 34, '¡Combo ' + c.n + '!', '#f6c945'); sfx('pickup'); CB.emit('combo', c.n);
  }
  var d = e.def, S = R.stats;
  var xp = e.xp * (e.boss ? 1 : 1);
  CB.drop('gem', e.x, e.y, xp);
  var lk = 1 + S.luck;
  if (e.boss) {
    R.bossKills++; for (var i = 0; i < 12; i++) CB.drop('coin', e.x + (random() - .5) * 60, e.y + (random() - .5) * 60, 3 + R.worldIdx);
    if (!e.mini || random() < .5) CB.drop('cofre_oro', e.x, e.y, 3);
    else CB.drop('cofre', e.x, e.y, 2);
    if (R.boss === e) R.boss = null;
    fxApi.shake(10); fxApi.flash('#ffffff', .3); R.hitstop = max(R.hitstop, .12);
    for (var j = 0; j < 7; j++) fxApi.sprite('x_explosion', e.x + (random() - .5) * e.r * 2, e.y + (random() - .5) * e.r * 2, { fps: 16, scale: 1.2, delay: j * .12 });
    R.timeScale = min(R.timeScale, 1); R.slowT = max(R.slowT, .9);
    sfx('explode');
    CB.emit('bossDead', e);
    if (e.final && !R.modeHandlesWin) CB.endRun(true);
  } else if (e.elite) {
    R.eliteKills++; CB.drop('cofre_oro', e.x, e.y, 2); for (var k = 0; k < 4; k++) CB.drop('coin', e.x + (random() - .5) * 24, e.y + (random() - .5) * 24, 2);
  } else {
    if (random() < CB.CURVE.coinDrop * lk * (e.coinMul || 1)) CB.drop('coin', e.x, e.y, CB.CURVE.coinValue * (1 + floor(d.xp / 3)));
    if (random() < .0013 * lk) CB.drop('cofre', e.x, e.y, 1);
    else if (random() < .0016 * lk) CB.drop('botiquin', e.x, e.y, .25);
    else if (random() < .0007 * lk) CB.drop('iman', e.x, e.y, 1);
    else if (random() < .0006 * lk) CB.drop('bomba', e.x, e.y, 1);
    else if (random() < .0006 * lk && R.worldIdx >= 0) CB.drop('bidon', e.x, e.y, 1);
  }
  fxApi.sprite('x_muerte', e.x, e.y + e.r * .3, { fps: 16, scale: max(.6, e.r / 12) });
  fxApi.burst(e.x, e.y, d.col || '#b8362c', e.boss ? 20 : e.elite ? 10 : 4, e.boss ? 140 : 70);
  if (CB.enemies && CB.enemies.onDeath) CB.enemies.onDeath(e, o);
  var mc = CB.modes && CB.modes[R.mode]; if (mc && mc.onKill) mc.onKill(e);
  if (CB.cars && CB.cars.addCharge && !R.car.active) CB.cars.addCharge((e.boss ? .2 : e.elite ? .05 : .0065) * 1);
  else if (!(CB.cars && CB.cars.addCharge) && !R.car.active) R.car.charge = min(1, R.car.charge + (e.boss ? .2 : e.elite ? .05 : .0065) * (1 + S.carGain));
  sfx(e.boss ? 'explode' : 'kill', .035);
  CB.emit('kill', e);
};
/* explosion: dano en area a enemigos (o al jugador si o.enemy) */
var expTmp = [[], [], [], []], expDepth = 0;
CB.explode = function (x, y, r, dmg, o) {
  var R = CB.run; if (!R) return; o = o || EMPTY;
  fxApi.sprite('x_explosion', x, y, { fps: 18, scale: max(.5, r / 26) });
  if (r >= 30) { fxApi.ring(x, y, r, o.enemy ? '#ff6a3a' : '#ffd84a'); }
  fxApi.shake(min(7, r / 14)); fxApi.burst(x, y, '#ffb347', min(14, r / 5), r * 2);
  sfx('boom', .05);
  if (o.enemy) {
    var p = R.p, dx = p.x - x, dy = p.y - y, rr = r + p.r;
    if (dx * dx + dy * dy < rr * rr) CB.hurtPlayer(dmg, null);
    return;
  }
  if (expDepth >= 3) return;
  var q = CB.query(x, y, r), arr = expTmp[expDepth], n = q.length, i;
  arr.length = 0; for (i = 0; i < n; i++) arr.push(q[i]);
  expDepth++;
  var big = r >= 60;
  for (i = 0; i < n; i++) {
    var e = arr[i]; if (e.dead) continue;
    var ex = e.x - x, ey = e.y - y, dd = sqrt(ex * ex + ey * ey), f = 1 - .35 * min(1, dd / r);
    CB.hitEnemy(e, dmg * f, { src: o.src, kb: o.kb === undefined ? 120 : o.kb, kx: ex, ky: ey, elem: o.elem, big: big && (e.boss || e.elite), crit: o.crit });
  }
  expDepth--; arr.length = 0;
};

/* ------------------------------------------------------------ recogibles */
var PICK_MAX = 1000;
CB.drop = function (type, x, y, val) {
  var R = CB.run; if (!R) return null;
  if (type === 'xp') type = 'gem';
  if (R.picks.length >= PICK_MAX) {
    if (type === 'gem') { CB.gainXp(val); return null; }
    if (type === 'coin') { CB.addCoins(val); return null; }
  }
  var k = picksFree.pop() || { type: '', x: 0, y: 0, vx: 0, vy: 0, val: 0, age: 0, pull: false, ps: 0, dead: false, anim: 0 };
  k.type = type; k.x = x; k.y = y; k.val = val === undefined ? 1 : val; k.age = 0; k.pull = R.magnet && (type === 'gem' || type === 'coin'); k.ps = 0; k.dead = false; k.anim = random() * 6;
  var a = random() * TAU, s = type === 'gem' ? 12 + random() * 20 : 30 + random() * 40;
  k.vx = cos(a) * s; k.vy = sin(a) * s;
  R.picks.push(k); return k;
};
function gemTier(v) { return v < 6 ? 1 : v < 40 ? 2 : 3; }
function coinTier(v, R) { var x = v * R.worldDef.coin; return x < 3 ? 1 : x < 12 ? 2 : x < 60 ? 3 : 4; }
var mStamp = new Int32Array(1024), mIdx = new Int32Array(1024), mTick = 0;
function mergeGems(R) {
  var a = R.picks; mTick++; var removed = 0;
  for (var i = 0; i < a.length; i++) {
    var k = a[i]; if (k.type !== 'gem' || k.dead) continue;
    var h = ((floor(k.x / 40) * 73856093) ^ (floor(k.y / 40) * 19349663)) & 1023;
    if (mStamp[h] !== mTick) { mStamp[h] = mTick; mIdx[h] = i; continue; }
    var t = a[mIdx[h]]; if (t === k || t.dead) continue;
    var dx = t.x - k.x, dy = t.y - k.y; if (dx * dx + dy * dy > 3600) continue;
    t.val += k.val; k.dead = true; removed++;
  }
}
function updatePicks(dt) {
  var R = CB.run, a = R.picks, p = R.p, S = R.stats, i = a.length;
  R.gemTimer -= dt;
  if (R.gemTimer <= 0) { R.gemTimer = .4; if (a.length > 140) mergeGems(R); }
  var rp = 36 * (1 + S.pickup) * (R.car.active ? 1.5 : 1), rp2 = rp * rp, pr = p.r + 7;
  while (i--) {
    var k = a[i];
    if (k.dead) { a[i] = a[a.length - 1]; a.pop(); picksFree.push(k); continue; }
    k.age += dt; k.anim += dt * 8;
    if (k.vx !== 0 || k.vy !== 0) {
      k.x += k.vx * dt; k.y += k.vy * dt; var f = 1 - min(1, dt * 7); k.vx *= f; k.vy *= f; if (abs(k.vx) + abs(k.vy) < 1) { k.vx = k.vy = 0; }
    }
    var dx = p.x - k.x, dy = p.y - k.y, d2 = dx * dx + dy * dy, t = k.type, mag = (t === 'gem' || t === 'coin');
    if (mag) {
      if (!k.pull && (d2 < rp2 || R.magnet)) k.pull = true;
      if (k.pull) {
        var d = sqrt(d2) || 1; k.ps = min(420, k.ps + (260 + (R.magnet ? 400 : 0)) * dt); var mv = min(d, (k.ps + 40) * dt);
        k.x += dx / d * mv; k.y += dy / d * mv; k.vx = k.vy = 0;
        if (d < pr + 2) { collect(k); k.dead = true; }
      }
    } else if (d2 < (pr + 6) * (pr + 6)) { if (collect(k)) k.dead = true; }
    else if (t !== 'cofre' && t !== 'cofre_oro' && k.age > 50) k.dead = true;
  }
}
function collect(k) {
  var R = CB.run, p = R.p, S = R.stats, t = k.type, i;
  switch (t) {
    case 'gem': CB.gainXp(k.val); sfx('gem', .04); break;
    case 'coin': CB.addCoins(k.val, p.x, p.y - 6); sfx('coin', .04); break;
    case 'botiquin': CB.heal(S.maxHp * (k.val || .25) * (1 + .2 * (R.flags.heal || 0))); break;
    case 'iman':
      R.magnet = true; var a = R.picks; for (i = 0; i < a.length; i++) if (a[i].type === 'gem' || a[i].type === 'coin') a[i].pull = true;
      fxApi.ring(p.x, p.y, 140, '#4fd1d9'); fxApi.text(p.x, p.y - 20, '¡Imán!', '#4fd1d9'); sfx('pickup'); R.magnetT = 2.5; break;
    case 'bomba':
      fxApi.flash('#ffffff', .25); fxApi.shake(9); sfx('boom');
      var en = R.enemies;
      for (i = 0; i < en.length; i++) {
        var e = en[i]; if (e.dead) continue; var dx = e.x - p.x, dy = e.y - p.y;
        if (dx * dx + dy * dy > 260 * 260) continue;
        if (e.boss || e.elite) CB.hitEnemy(e, e.maxHp * .1, { raw: true, src: 'bomba', noNum: true }); else CB.hitEnemy(e, 1e9, { raw: true, src: 'bomba', noNum: true });
      }
      fxApi.ring(p.x, p.y, 260, '#ffd84a'); break;
    case 'bidon':
      if (R.car.active) R.car.t = min(R.car.max || 99, R.car.t + 4);
      else if (CB.cars && CB.cars.addCharge) CB.cars.addCharge(.25); else R.car.charge = min(1, R.car.charge + .25);
      fxApi.text(p.x, p.y - 20, '¡Gasolina!', '#e8762c'); sfx('pickup'); break;
    case 'cofre': case 'cofre_oro':
      var tier = k.val || 1; if (tier === 1 && R.flags.chest && random() < .1 * R.flags.chest) tier = 2;
      fxApi.sprite('x_nivel', k.x, k.y, { fps: 14 }); sfx('chest');
      if (CB.auto || !CB.hasListeners('chest')) { if (CB.openChest) CB.openChest(tier); }
      else CB.emit('chest', tier);
      break;
    case 'caja':
      if (CB.events && CB.events.onPickup) CB.events.onPickup(k); else CB.addCoins(10 + R.worldIdx * 5, p.x, p.y);
      sfx('chest'); break;
  }
  CB.emit('pickup', k);
  return true;
}
function drawPicks(ctx) {
  var R = CB.run, a = R.picks, v = R.view, x0 = v.x - 12, x1 = v.x + v.w + 12, y0 = v.y - 12, y1 = v.y + v.h + 12;
  for (var i = 0; i < a.length; i++) {
    var k = a[i]; if (k.x < x0 || k.x > x1 || k.y < y0 || k.y > y1) continue;
    var t = k.type, bob = 0, nm, fr = 0;
    switch (t) {
      case 'gem': nm = 'gem_' + gemTier(k.val); fr = floor(k.anim * .5); bob = sin(k.anim * .6) * 1.5; break;
      case 'coin': nm = 'coin_' + coinTier(k.val, R); fr = floor(k.anim); bob = sin(k.anim * .4) * 1; break;
      case 'botiquin': nm = 'k_botiquin'; bob = sin(k.anim * .3) * 2; break;
      case 'iman': nm = 'k_iman'; bob = sin(k.anim * .3) * 2; break;
      case 'bomba': nm = 'k_bomba'; bob = sin(k.anim * .3) * 2; break;
      case 'bidon': nm = 'k_bidon'; bob = sin(k.anim * .3) * 2; break;
      case 'cofre': nm = 'k_cofre'; break;
      case 'cofre_oro': nm = 'k_cofre_oro'; break;
      case 'caja': nm = 'k_caja'; bob = sin(k.anim * .3) * 2; break;
      default: continue;
    }
    if (k.age > 38 && t !== 'gem' && t !== 'coin' && t !== 'cofre' && t !== 'cofre_oro' && ((k.anim | 0) & 1)) continue;
    if (bob !== 0 || t === 'cofre' || t === 'cofre_oro') { shadow(ctx, k.x, k.y + 1, 5); }
    CB.draw(ctx, nm, fr, k.x, k.y + bob);
  }
}
var shCan = null;
function shadow(ctx, x, y, r) {
  if (!shCan) {
    shCan = document.createElement('canvas'); shCan.width = 32; shCan.height = 12; var c = shCan.getContext('2d');
    c.fillStyle = 'rgba(30,10,50,.42)'; c.beginPath(); c.ellipse(16, 6, 15, 5, 0, 0, TAU); c.fill();
  }
  ctx.drawImage(shCan, round(x - r), round(y - r * .35), r * 2, r * .75 + 1);
}
CB.shadow = shadow;

/* ------------------------------------------------------------ jugador */
function tryDash(R) {
  var p = R.p, d = p.dash;
  if (R.over || d.cd > 0 || R.car.active) return;
  var ix = inp.x, iy = inp.y, m = sqrt(ix * ix + iy * iy);
  if (m < .1) { ix = p.fx; iy = p.fy; m = sqrt(ix * ix + iy * iy) || 1; }
  d.dx = ix / m; d.dy = iy / m; d.t = DASH_T; d.cd = d.max; p.iframes = max(p.iframes, .35);
  fxApi.sprite('x_polvo', p.x, p.y + 6, { fps: 14, under: true }); sfx('dash');
  d.fireT = 0; CB.emit('dash');
}
function tryCar(R) {
  if (R.over || !CB.cars) return;
  if (R.car.active) { if (CB.cars.deactivate) CB.cars.deactivate(); return; }
  if (R.car.charge >= 1 && CB.cars.activate) CB.cars.activate(false);
}
function updatePlayer(dt) {
  var R = CB.run, p = R.p, S = R.stats, d = p.dash;
  if (inp.dash) { inp.dash = false; tryDash(R); }
  if (inp.car) { inp.car = false; tryCar(R); }
  if (p.iframes > 0) p.iframes -= dt;
  if (d.cd > 0) d.cd -= dt; if (d.t > 0) d.t -= dt;
  if (p.hurtT > 0) p.hurtT -= dt;
  if (p.shieldT > 0 && R.flags.shield) p.shieldT -= dt;
  if (R.revCd > 0) R.revCd -= dt;
  if (p.slowT > 0) p.slowT -= dt;
  if (p.poisonT > 0 || p.burnT > 0) {
    if (p.poisonT > 0) p.poisonT -= dt; if (p.burnT > 0) p.burnT -= dt;
    p.dotT -= dt;
    if (p.dotT <= 0) { p.dotT = .5; CB.hurtPlayer(3 * R.worldDef.dmg * R.diffDef.dmg * R.enemyDmgMul, null, { dot: true, pierce: true }); }
  }
  if (!R.over) { var mh = S.maxHp; if (p.hp < mh && S.regen > 0) { p.hp = min(mh, p.hp + S.regen * dt); if (R.lowHp && p.hp >= mh * .3) checkLow(); } }
  if (R.car.active) { p.moving = false; p.vx = p.vy = 0; return; }
  var ix = R.over ? 0 : inp.x, iy = R.over ? 0 : inp.y, spd = BASE_SPEED * (1 + S.speed) * (p.slowT > 0 ? .6 : 1);
  if (spd < 30) spd = 30;
  if (d.t > 0) {
    p.vx = d.dx * DASH_SPEED; p.vy = d.dy * DASH_SPEED;
    if (R.frameN % 2 === 0) fxApi.ghost(p.x, p.y + 6, p.moving ? 'c_' + R.char + '_run' : 'c_' + R.char + '_idle', (p.anim * 12) | 0, p.flip);
    if (R.flags.dashFire) {
      d.fireT -= dt;
      if (d.fireT <= 0) {
        d.fireT = .045; fxApi.sprite('x_fuego', p.x, p.y, { fps: 14, under: true });
        var q = CB.query(p.x, p.y, 24 + 6 * R.flags.dashFire);
        for (var i = 0; i < q.length; i++) CB.hitEnemy(q[i], (8 + R.level * .6) * R.flags.dashFire, { src: 'derrape', elem: 'fuego', noNum: true });
      }
    }
  } else {
    var k = min(1, dt * 13);
    p.vx += (ix * spd - p.vx) * k; p.vy += (iy * spd - p.vy) * k;
  }
  p.x += p.vx * dt; p.y += p.vy * dt;
  var mv = p.vx * p.vx + p.vy * p.vy; p.moving = mv > 100;
  if (ix * ix + iy * iy > .04) { var m = sqrt(ix * ix + iy * iy); p.fx = ix / m; p.fy = iy / m; }
  if (abs(ix) > .15) p.flip = ix < 0;
  p.anim += dt; p.wk = (p.wk || 0) + sqrt(mv) * dt / 8;
  if (CB.world && CB.world.collide) CB.world.collide(p, p.r);
}
function updateCombo(dt) {
  var c = CB.run.combo; if (c.t > 0) { c.t -= dt; if (c.t <= 0) c.n = 0; }
}
function updateCam(dt) {
  var R = CB.run, c = R.cam, p = R.p, k = min(1, dt * 7);
  var tx = p.x + p.vx * .12, ty = p.y + p.vy * .12;
  if (R.car.active) { var cr = R.car, la = min(56, (cr.v || 0) * .2); tx = cr.x + cos(cr.a) * la; ty = cr.y + sin(cr.a) * la; k = min(1, dt * 4); }
  c.x += (tx - c.x) * k; c.y += (ty - c.y) * k;
  if (c.shake > 0) { c.shake -= dt * 22; if (c.shake < 0) c.shake = 0; }
  updateView(R);
}

/* subida de nivel */
function handleLevel(R) {
  R.pendingLevels--;
  var n = R.level - R.pendingLevels;
  fxApi.sprite('x_nivel', R.p.x, R.p.y + 6, { fps: 14 }); sfx('levelup');
  fxApi.ring(R.p.x, R.p.y, 70, '#66d8ff'); fxApi.ring(R.p.x, R.p.y, 110, '#ffffff'); fxApi.burst(R.p.x, R.p.y, '#9fe8ff', 14, 120);
  if (CB.auto || !CB.hasListeners('levelUp')) {
    if (CB.levelChoices && CB.applyChoice) {
      var ch = CB.levelChoices(3), best = null, bw = -1;
      for (var i = 0; ch && i < ch.length; i++) { var w = random() + ((ch[i].kind === 'weapon' || ch[i].kind === 'passive') ? 1 : 0) + (ch[i].evoHint ? 1 : 0); if (w > bw) { bw = w; best = ch[i]; } }
      if (best) CB.applyChoice(best);
    }
    doRecalc();
  } else { R.paused = true; if (js.active) joyEnd(); CB.emit('levelUp', n); }
}
CB.on('bless', function (opts) { if (CB.auto && CB.events && CB.events.bless && opts && opts.length) { var o = opts[floor(random() * opts.length)]; CB.events.bless(o.id || o); } });

/* ------------------------------------------------------------ tick */
CB.tick = function (rawDt) {
  var R = CB.run; if (!R || R.paused || R.ended) return;
  if (rawDt > .1) rawDt = .1;
  if (R.hitstop > 0) { R.hitstop -= rawDt; if (R.hitCd > 0) R.hitCd -= rawDt; return; }
  if (R.hitCd > 0) R.hitCd -= rawDt;
  if (R.pendingLevels > 0 && !R.over) { handleLevel(R); if (R.paused) return; }
  var ts = R.timeScale;
  if (R.over) { R.endT += rawDt; if (R.endT > 1.5) { R.ended = true; CB.emit('runEnd', { won: R.won, run: R }); return; } }
  else if (R.slowT > 0) { R.slowT -= rawDt; ts = .35; }
  var dt = rawDt * ts; R.dt = dt;
  if (!R.over) R.t += dt;
  R.frameN = (R.frameN | 0) + 1;
  if (R.magnetT > 0) { R.magnetT -= dt; if (R.magnetT <= 0) R.magnet = false; }
  updatePlayer(dt);
  var mc = CB.modes && CB.modes[R.mode];
  if (mc && mc.update) mc.update(dt);
  else if (!R.over && R.modeDef.dur > 0 && R.t >= R.modeDef.dur && !(R.dir && R.dir.finalAt > 0)) CB.endRun(true);
  if (CB.events && CB.events.update && !R.over) CB.events.update(dt);
  if (CB.director && CB.director.update && !R.noDirector && !(mc && mc.noDirector) && !R.over) CB.director.update(dt);
  if (CB.enemies && CB.enemies.update) CB.enemies.update(dt);
  if (CB.weapons && CB.weapons.update && !R.over) CB.weapons.update(dt);
  if (CB.cars && CB.cars.update && !R.over) CB.cars.update(dt);
  updatePicks(dt);
  fxUpdate(dt);
  updateCombo(dt);
  updateCam(dt);
};

/* ------------------------------------------------------------ render */
var DL = { arr: [], pool: [], n: 0 };
DL.reset = function () { DL.n = 0; DL.arr.length = 0; };
/* anade un dibujable: kind 0 sprite(a=nombre,b=frame), 1 enemigo(a=e), 2 jugador, 3 coche, 5 funcion(a,x,y,b) */
DL.add = function (y, kind, a, x, b) {
  var it = DL.pool[DL.n]; if (!it) { it = DL.pool[DL.n] = { y: 0, k: 0, a: null, x: 0, b: 0 }; }
  DL.n++; it.y = y; it.k = kind; it.a = a; it.x = x; it.b = b; DL.arr.push(it); return it;
};
CB.drawList = DL;
function cmpY(a, b) { return a.y - b.y; }
var vigC = null, vigW = 0, vigH = 0;
function getVignette() {
  if (vigC && vigW === CB.VW && vigH === CB.VH) return vigC;
  vigW = CB.VW; vigH = CB.VH; vigC = document.createElement('canvas'); vigC.width = vigW; vigC.height = vigH;
  var c = vigC.getContext('2d'), g = c.createRadialGradient(vigW / 2, vigH / 2, vigH * .35, vigW / 2, vigH / 2, vigH * .95);
  g.addColorStop(0, 'rgba(180,0,20,0)'); g.addColorStop(1, 'rgba(200,0,20,.85)'); c.fillStyle = g; c.fillRect(0, 0, vigW, vigH);
  return vigC;
}
/* arma a distancia en mano: apunta al enemigo mas cercano (o hacia donde mira) */
var HOLD = { pistola: 1, subfusil: 1, escopeta: 1, francotirador: 1, minigun: 1, bazuca: 1, ballesta: 1, plasma: 1, rayo: 1, lanzallamas: 1 };
var heldO = { rot: 0, flip: false, alpha: 1, scale: .72 }, heldA = 0, heldT = 0;   /* .72: el arma en mano no tapa al personaje (38 px) */
function drawHeld(ctx, R, p, y) {
  var ws = R.weapons; if (!ws) return;
  var w = null, i;
  for (i = 0; i < ws.length; i++) if (HOLD[ws[i].id] && CB.has('h_' + ws[i].id)) { w = ws[i]; break; }
  if (!w) return;
  if (--heldT <= 0) {
    heldT = 4; var n = CB.nearest(p.x, p.y, 220);
    heldA = n ? atan2(n.y - p.y, n.x - p.x) : (p.moving || abs(p.fx) > .1 ? atan2(p.fy * .35, p.fx) : (p.flip ? M.PI : 0));
  }
  var left = cos(heldA) < 0, hx = p.x + (p.flip ? -5 : 5), hy = y - 17;
  heldO.rot = left ? heldA + M.PI : heldA; heldO.flip = left;
  CB.draw(ctx, 'h_' + w.id, 0, hx, hy, heldO);
}
function drawPlayer(ctx, R) {
  var p = R.p; if (R.car.active) return;
  var run = p.moving, nm = 'c_' + R.char + (run ? '_run' : '_idle'), fr = run ? (p.wk | 0) : (p.anim * 5) | 0;
  var o = { flip: p.flip }, y = p.y + 6;
  /* anillo suave bajo los pies: el jugador siempre se distingue */
  ctx.globalAlpha = .2; ctx.fillStyle = '#7fe8ff'; ctx.beginPath(); ctx.ellipse(p.x, y, 12, 4.5, 0, 0, TAU); ctx.fill();
  ctx.globalAlpha = .55; ctx.strokeStyle = '#14101c'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(p.x, y, 12, 4.5, 0, 0, TAU); ctx.stroke();
  ctx.globalAlpha = .9; ctx.strokeStyle = '#9ff0ff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(p.x, y, 12, 4.5, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
  if (p.iframes > 0 && p.hurtT <= 0 && p.dash.t <= 0 && ((R.rt * 20) | 0) % 2 === 0) o.alpha = .45;
  if (p.hurtT > 0) o.white = true;
  if (R.over && !R.won) { o.alpha = .6; }
  CB.draw(ctx, nm, fr, p.x, y, o);
  drawHeld(ctx, R, p, y);
  /* barra de vida pequena bajo el jugador */
  if (p.hp < R.stats.maxHp && p.hp > 0) {
    var bw = 18, bx = round(p.x - bw / 2), by = round(y + 6), hf = max(0, p.hp / R.stats.maxHp);
    ctx.fillStyle = '#14101c'; ctx.fillRect(bx - 1, by - 1, bw + 2, 4);
    ctx.fillStyle = hf < .3 ? '#ff5a4a' : '#e8483c'; ctx.fillRect(bx, by, round(bw * hf), 2);
  }
  if (R.flags.shield && p.shieldT <= 0) {
    ctx.globalAlpha = .45 + .15 * sin(R.rt * 6); ctx.strokeStyle = '#8fe9ff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(p.x, p.y - 12, 21, 0, TAU); ctx.stroke(); ctx.fillStyle = '#4fd1d9'; ctx.globalAlpha *= .18; ctx.fill(); ctx.globalAlpha = 1;
  }
}
CB.drawPlayer = drawPlayer;
var TOUCH = typeof window !== 'undefined' && ('ontouchstart' in window || navigator.maxTouchPoints > 0);
function drawJoy(ctx) {
  if (!js.active) {
    /* joystick fijo en reposo: se ve siempre para saber donde poner el dedo */
    if (joyMode() !== 'est' || !TOUCH || !CB.canvas || (CB.run && (CB.run.paused || CB.run.over))) return;
    var rc = CB.canvas.getBoundingClientRect(), g = joyGeom(rc), k = CB.VW / (rc.width || CB.VW), bx = (g.ox - rc.left) * k, by = (g.oy - rc.top) * k, br = g.R * k;
    ctx.globalAlpha = .2; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bx, by, br, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.globalAlpha = .07; ctx.fill(); ctx.globalAlpha = .3; ctx.beginPath(); ctx.arc(bx, by, br * .38, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    return;
  }
  var s = js.sc, rl = js.rl || 0, rt = js.rt || 0, ox = (js.ox - rl) * s, oy = (js.oy - rt) * s, cx = (js.cx - rl) * s, cy = (js.cy - rt) * s, R = js.R * s;
  var m = sqrt((cx - ox) * (cx - ox) + (cy - oy) * (cy - oy)); if (m > R) { cx = ox + (cx - ox) / m * R; cy = oy + (cy - oy) / m * R; }
  ctx.globalAlpha = .28; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(ox, oy, R, 0, TAU); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.globalAlpha = .1; ctx.fill();
  ctx.globalAlpha = .45; ctx.beginPath(); ctx.arc(cx, cy, R * .38, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
}
CB.render = function (rdt) {
  var R = CB.run, ctx = CB.ctx; if (!R || !ctx) return;
  R.rt += rdt || .016; CB.rdt = rdt || .016;
  var v = R.view, W = CB.VW, H = CB.VH, i;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.save(); ctx.translate(-v.x, -v.y);
  if (CB.world && CB.world.drawGround) CB.world.drawGround(ctx); else { ctx.fillStyle = R.worldDef.tint || '#444'; ctx.fillRect(v.x, v.y, W, H); }
  if (CB.enemies && CB.enemies.drawHazards) CB.enemies.drawHazards(ctx);
  if (CB.events && CB.events.draw) CB.events.draw(ctx, 'under');
  if (CB.weapons && CB.weapons.drawUnder) CB.weapons.drawUnder(ctx);
  drawFx(ctx, true);
  drawPicks(ctx);
  /* sombras + lista ordenada por y */
  DL.reset();
  var en = R.enemies, x0 = v.x - 50, x1 = v.x + W + 50, y0 = v.y - 60, y1 = v.y + H + 70;
  for (i = 0; i < en.length; i++) {
    var e = en[i]; if (e.dead || e.x < x0 || e.x > x1 || e.y < y0 || e.y > y1) continue;
    if (CB.quality >= .7 || e.elite || e.boss) shadow(ctx, e.x, e.y + e.r * .7, e.r * (e.scale || 1) * 1.15 + 2);
    DL.add(e.y + e.r * .7, 1, e, e.x, 0);
  }
  if (!R.car.active) { shadow(ctx, R.p.x, R.p.y + 6, 9); DL.add(R.p.y + 6, 2, null, R.p.x, 0); }
  else if (CB.cars && CB.cars.draw) DL.add(R.car.y, 3, null, R.car.x, 0);
  if (CB.world && CB.world.collectDrawables) CB.world.collectDrawables(DL);
  DL.arr.sort(cmpY);
  var A = DL.arr;
  for (i = 0; i < A.length; i++) {
    var it = A[i];
    switch (it.k) {
      case 0: CB.draw(ctx, it.a, it.b, it.x, it.y); break;
      case 1: CB.enemies.draw(ctx, it.a); break;
      case 2: drawPlayer(ctx, R); break;
      case 3: CB.cars.draw(ctx); break;
      case 5: it.a(ctx, it.x, it.y, it.b); break;
    }
  }
  if (CB.modes && CB.modes[R.mode] && CB.modes[R.mode].draw) CB.modes[R.mode].draw(ctx);
  if (CB.enemies && CB.enemies.drawShots) CB.enemies.drawShots(ctx);
  if (CB.weapons && CB.weapons.drawOver) CB.weapons.drawOver(ctx);
  drawFx(ctx, false);
  if (CB.events && CB.events.draw) CB.events.draw(ctx, 'over');
  ctx.restore();
  if (CB.world && CB.world.ambient) CB.world.ambient(ctx);
  /* viñeta de vida baja */
  var hpf = R.p.hp / R.stats.maxHp;
  if (hpf < .35 && !R.over) { ctx.globalAlpha = min(1, (.35 - hpf) / .35) * (.55 + .45 * sin(R.rt * 7)); ctx.drawImage(getVignette(), 0, 0); ctx.globalAlpha = 1; }
  if (R.flashT > 0) { ctx.globalAlpha = min(.6, R.flashT / R.flashMax * .6); ctx.fillStyle = R.flashCol; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (R.over) { ctx.globalAlpha = min(.5, R.endT * .5); ctx.fillStyle = R.won ? '#f6e9a0' : '#1a0509'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  drawJoy(ctx);
};
})(window.CB);
