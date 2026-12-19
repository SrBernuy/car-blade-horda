/* Car Blade: Horda · © 2026 SrBernuy (github.com/SrBernuy) · PolyForm Noncommercial 1.0.0, ver LICENSE */
/* MUNDO: trozos deterministas con obstaculos y decoracion, colision circular, fondo, ambiente, eclipse */
(function (CB) {
'use strict';
var M = Math, floor = M.floor, round = M.round, sqrt = M.sqrt, min = M.min, max = M.max, sin = M.sin, cos = M.cos, TAU = M.PI * 2;
var CH = 320, MAXR = 56, CLEAR = 175;
var W = { id: '', idx: 0, seed: 1, tint: '#888', amb: 'arena' };
var chunks = new Map(), lastKey = -1, lastChunk = null;
var oNames = [], dNames = [];
var bgImg = null, bgReady = false, bgCache = {}, tileCan = null, tileSize = 128;
var OR = [11, 13, 15, 17, 30, 38]; /* radios por defecto */

function key(cx, cy) { return (cx + 4096) * 8192 + (cy + 4096); }
function gauss(r) { return (r() + r() + r() - 1.5) * .8; }

function genChunk(cx, cy) {
  var rng = CB.mulberry((W.seed * 2654435761) ^ M.imul(cx, 374761393) ^ M.imul(cy, 668265263) ^ 0x9e3779b9);
  var ox0 = cx * CH, oy0 = cy * CH, obs = [], i, t, tries;
  function ok(x, y, r, bigSep) {
    var dd = sqrt(x * x + y * y); if (dd < CLEAR + r) return false;
    for (var j = 0; j < obs.length; j += 4) {
      var dx = x - obs[j], dy = y - obs[j + 1], rr = r + obs[j + 2] + (bigSep && obs[j + 2] > 25 ? 90 : 30);
      if (dx * dx + dy * dy < rr * rr) return false;
    }
    return true;
  }
  function radius(idx) {
    var f = CB.frames('o_' + W.id + '_' + idx), r = OR[idx];
    if (!f.miss) { var w = f[0][3]; r = idx >= 4 ? min(40, max(24, w * .3)) : min(18, max(9, w * .3)); }
    return r;
  }
  /* edificios grandes */
  var nb = rng() < .55 ? 1 : 0; if (rng() < .12) nb++;
  for (i = 0; i < nb; i++) {
    var idx = 4 + (rng() < .5 ? 0 : 1), r = radius(idx);
    for (tries = 0; tries < 8; tries++) {
      var m = r + 16, x = ox0 + m + rng() * (CH - 2 * m), y = oy0 + m + rng() * (CH - 2 * m);
      if (ok(x, y, r, true)) { obs.push(x, y, r, idx); break; }
    }
  }
  /* agrupaciones de pequenos */
  var nc = 1 + (rng() < .6 ? 1 : 0) + (rng() < .25 ? 1 : 0);
  for (var c = 0; c < nc; c++) {
    var ccx = ox0 + 30 + rng() * (CH - 60), ccy = oy0 + 30 + rng() * (CH - 60), cnt = 2 + floor(rng() * 4);
    for (i = 0; i < cnt; i++) {
      var idx2 = floor(rng() * 4), r2 = radius(idx2);
      for (tries = 0; tries < 6; tries++) {
        var m2 = r2 + 16, x2 = ccx + gauss(rng) * 70, y2 = ccy + gauss(rng) * 70;
        if (x2 < ox0 + m2 || x2 > ox0 + CH - m2 || y2 < oy0 + m2 || y2 > oy0 + CH - m2) continue;
        if (ok(x2, y2, r2, false)) { obs.push(x2, y2, r2, idx2); break; }
      }
    }
  }
  /* sueltos */
  var ns = floor(rng() * 3);
  for (i = 0; i < ns; i++) {
    var idx3 = floor(rng() * 4), r3 = radius(idx3);
    for (tries = 0; tries < 5; tries++) {
      var m3 = r3 + 16, x3 = ox0 + m3 + rng() * (CH - 2 * m3), y3 = oy0 + m3 + rng() * (CH - 2 * m3);
      if (ok(x3, y3, r3, false)) { obs.push(x3, y3, r3, idx3); break; }
    }
  }
  /* decoracion: mitad agrupada */
  var nd = 16 + floor(rng() * 12), deco = [];
  var gx = ox0 + rng() * CH, gy = oy0 + rng() * CH;
  for (i = 0; i < nd; i++) {
    var x4, y4;
    if (rng() < .45) { x4 = gx + gauss(rng) * 80; y4 = gy + gauss(rng) * 80; } else { x4 = ox0 + rng() * CH; y4 = oy0 + rng() * CH; }
    if (sqrt(x4 * x4 + y4 * y4) < 90 && rng() < .75) continue;
    var di = floor(rng() * rng() * 8 * 1.0 + (rng() < .3 ? floor(rng() * 8) : 0)) % 8, hit = false;
    for (var j = 0; j < obs.length; j += 4) { var dx = x4 - obs[j], dy = y4 - obs[j + 1]; if (dx * dx + dy * dy < obs[j + 2] * obs[j + 2]) { hit = true; break; } }
    if (!hit) deco.push(x4, y4, di);
  }
  return { cx: cx, cy: cy, o: new Float32Array(obs), d: new Float32Array(deco) };
}
function getChunk(cx, cy) {
  var k = key(cx, cy);
  if (k === lastKey) return lastChunk;
  var c = chunks.get(k);
  if (!c) {
    if (chunks.size > 40) {
      var R = CB.run, pcx = R ? floor(R.p.x / CH) : 0, pcy = R ? floor(R.p.y / CH) : 0;
      chunks.forEach(function (v, kk) { if (M.abs(v.cx - pcx) > 3 || M.abs(v.cy - pcy) > 3) chunks.delete(kk); });
      lastKey = -1;
    }
    c = genChunk(cx, cy); chunks.set(k, c);
  }
  lastKey = k; lastChunk = c; return c;
}

/* ---------- fondo ---------- */
function buildTile(tint, seed) {
  var c = document.createElement('canvas'); c.width = c.height = tileSize; var x = c.getContext('2d');
  var rng = CB.mulberry(seed), base = shade(tint, .42);
  x.fillStyle = base; x.fillRect(0, 0, tileSize, tileSize);
  var dark = shade(tint, .32), lite = shade(tint, .55);
  for (var i = 0; i < 90; i++) { x.fillStyle = rng() < .6 ? dark : lite; var s = rng() < .8 ? 1 : 2; x.fillRect(floor(rng() * tileSize), floor(rng() * tileSize), s, s); }
  for (i = 0; i < 10; i++) { x.fillStyle = dark; var px = floor(rng() * tileSize), py = floor(rng() * tileSize); x.fillRect(px, py, 3 + floor(rng() * 4), 1); }
  return c;
}
function shade(hex, k) {
  var n = parseInt(hex.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 'rgb(' + floor(r * k) + ',' + floor(g * k) + ',' + floor(b * k) + ')';
}

/* ---------- ambiente ---------- */
var AP = { n: 0, x: null, y: null, vx: null, vy: null, ph: null, sz: null, c: null }, ambLastX = 0, ambLastY = 0, fogC = null, lightC = null, darkC = null, darkW = 0, darkH = 0, ambInit = false;
var AMB = {
  arena:  { n: 36, cols: ['#e8c88a', '#d8a860', '#f2dca8'], vx: [40, 70], vy: [-4, 6], sz: 1, a: .55 },
  ceniza: { n: 40, cols: ['#a8abb3', '#8a8d98', '#c8cad2'], vx: [-6, 6], vy: [10, 22], sz: 1, a: .6, sway: 8 },
  hojas:  { n: 28, cols: ['#c9742a', '#8db04a', '#d8a63a', '#5a8a3a'], vx: [-16, 14], vy: [16, 30], sz: 2, a: .85, sway: 14 },
  esporas:{ n: 36, cols: ['#b8f070', '#8ad850', '#e8ff9a'], vx: [-4, 4], vy: [-14, -5], sz: 1, a: .7, sway: 6, twinkle: 1 },
  nieve:  { n: 56, cols: ['#ffffff', '#dff2ff'], vx: [-12, -2], vy: [18, 34], sz: 1, a: .9, sway: 6 },
  chispas:{ n: 28, cols: ['#ffb040', '#ffd870', '#ff7a20'], vx: [-6, 6], vy: [-60, -24], sz: 1, a: .9, twinkle: 1 },
  brasas: { n: 36, cols: ['#ff5a20', '#ff8a30', '#ffc060'], vx: [-8, 10], vy: [-34, -12], sz: 1, a: .9, sway: 6, twinkle: 1 },
  lluvia: { n: 60, cols: ['#4ff0ff', '#ff4fd8', '#9fd8ff'], vx: [-34, -28], vy: [200, 260], sz: 0, a: .55, rain: 1 },
  niebla: { n: 6, cols: ['#c8bce8'], vx: [4, 12], vy: [-2, 2], sz: 0, a: .16, fog: 1 },
  vacio:  { n: 44, cols: ['#ffffff', '#c8a8ff', '#8a6aff', '#7ae8ff'], vx: [-3, 3], vy: [-12, -3], sz: 1, a: .9, twinkle: 1 }
};
function rr(a, b) { return a + M.random() * (b - a); }
function initAmbient() {
  var c = AMB[W.amb] || AMB.arena, n = floor(c.n * (CB.quality < 1 ? .6 : 1)); AP.n = n;
  AP.x = new Float32Array(n); AP.y = new Float32Array(n); AP.vx = new Float32Array(n); AP.vy = new Float32Array(n); AP.ph = new Float32Array(n); AP.sz = new Float32Array(n); AP.c = new Uint8Array(n);
  for (var i = 0; i < n; i++) respawn(i, c, true);
  ambInit = true; fogC = null;
}
function respawn(i, c, any) {
  var Wd = CB.VW, H = CB.VH;
  AP.vx[i] = rr(c.vx[0], c.vx[1]); AP.vy[i] = rr(c.vy[0], c.vy[1]); AP.ph[i] = rr(0, TAU); AP.sz[i] = (c.sz && M.random() < .2) ? 2 : 1; AP.c[i] = floor(M.random() * c.cols.length);
  if (any) { AP.x[i] = rr(-10, Wd + 10); AP.y[i] = rr(-10, H + 10); return; }
  if (c.vx[0] > 20) { AP.x[i] = -8; AP.y[i] = rr(0, H); }
  else if (AP.vy[i] >= 0) { AP.y[i] = -8; AP.x[i] = rr(-10, Wd + (c.rain ? 60 : 10)); }
  else { AP.y[i] = H + 8; AP.x[i] = rr(-10, Wd + 10); }
}
function buildFog() {
  fogC = document.createElement('canvas'); fogC.width = 96; fogC.height = 96; var x = fogC.getContext('2d'), g = x.createRadialGradient(48, 48, 2, 48, 48, 47);
  g.addColorStop(0, 'rgba(200,190,235,.9)'); g.addColorStop(1, 'rgba(200,190,235,0)'); x.fillStyle = g; x.fillRect(0, 0, 96, 96);
}
function buildLight() {
  lightC = document.createElement('canvas'); lightC.width = lightC.height = 280; var x = lightC.getContext('2d'), g = x.createRadialGradient(140, 140, 20, 140, 140, 138);
  g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.55, 'rgba(0,0,0,.85)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 280, 280);
}

CB.world = {
  init: function (run) {
    var wd = CB.WORLDS[run.worldIdx]; W.id = wd.id; W.idx = run.worldIdx; W.seed = (run.seed | 0) || 1; W.tint = wd.tint; W.amb = wd.amb;
    chunks.clear(); lastKey = -1; lastChunk = null;
    oNames.length = 0; dNames.length = 0;
    for (var i = 0; i < CB.OBST_PER_WORLD; i++) oNames.push('o_' + wd.id + '_' + i);
    for (i = 0; i < CB.DECO_PER_WORLD; i++) dNames.push('d_' + wd.id + '_' + i);
    var im = bgCache[wd.id];
    if (!im) { im = bgCache[wd.id] = new Image(); im.onload = function () { im._ok = true; }; im.onerror = function () { im._bad = true; }; im.src = 'img/bg_' + wd.id + '.png'; }
    bgImg = im;
    tileCan = buildTile(wd.tint, W.seed ^ CB.hashStr(wd.id));
    initAmbient();
  },
  drawGround: function (ctx) {
    var R = CB.run, v = R.view, i, j;
    var src, ts;
    if (bgImg && bgImg._ok && bgImg.naturalWidth) { src = bgImg; ts = bgImg.naturalWidth; } else { src = tileCan; ts = tileSize; }
    var sx = floor(v.x / ts) * ts, sy = floor(v.y / ts) * ts;
    for (var y = sy; y < v.y + v.h; y += ts) for (var x = sx; x < v.x + v.w; x += ts) ctx.drawImage(src, x, y);
    /* decoracion plana */
    var cx0 = floor((v.x - 32) / CH), cx1 = floor((v.x + v.w + 32) / CH), cy0 = floor((v.y - 32) / CH), cy1 = floor((v.y + v.h + 64) / CH);
    var xa = v.x - 32, xb = v.x + v.w + 32, ya = v.y - 20, yb = v.y + v.h + 48;
    for (var cy = cy0; cy <= cy1; cy++) for (var cx = cx0; cx <= cx1; cx++) {
      var d = getChunk(cx, cy).d;
      for (j = 0; j < d.length; j += 3) {
        var px = d[j], py = d[j + 1]; if (px < xa || px > xb || py < ya || py > yb) continue;
        CB.draw(ctx, dNames[d[j + 2] | 0], 0, px, py);
      }
    }
  },
  collectDrawables: function (list) {
    var R = CB.run, v = R.view;
    var cx0 = floor((v.x - 60) / CH), cx1 = floor((v.x + v.w + 60) / CH), cy0 = floor((v.y - 20) / CH), cy1 = floor((v.y + v.h + 100) / CH);
    var xa = v.x - 60, xb = v.x + v.w + 60, ya = v.y - 20, yb = v.y + v.h + 100;
    for (var cy = cy0; cy <= cy1; cy++) for (var cx = cx0; cx <= cx1; cx++) {
      var o = getChunk(cx, cy).o;
      for (var j = 0; j < o.length; j += 4) {
        var px = o[j], py = o[j + 1]; if (px < xa || px > xb || py < ya || py > yb) continue;
        list.add(py, 0, oNames[o[j + 3] | 0], px, 0);
      }
    }
  },
  collide: function (e, r) {
    var cx = floor(e.x / CH), cy = floor(e.y / CH), lx = e.x - cx * CH, ly = e.y - cy * CH;
    var a0 = lx < MAXR ? -1 : 0, a1 = lx > CH - MAXR ? 1 : 0, b0 = ly < MAXR ? -1 : 0, b1 = ly > CH - MAXR ? 1 : 0;
    for (var by = b0; by <= b1; by++) for (var bx = a0; bx <= a1; bx++) {
      var o = getChunk(cx + bx, cy + by).o;
      for (var j = 0; j < o.length; j += 4) {
        var orr = o[j + 2], dx = e.x - o[j], dy = e.y - (o[j + 1] - orr * .4), rr = orr + r;
        if (dx > rr || dx < -rr || dy > rr || dy < -rr) continue;
        var d2 = dx * dx + dy * dy;
        if (d2 < rr * rr) {
          var d = sqrt(d2);
          if (d < .01) { dx = 0; dy = -1; d = 1; }
          var k = (rr - d) / d; e.x += dx * k; e.y += dy * k;
          if (e.vx !== undefined) { var dot = (e.vx * dx + e.vy * dy) / d; if (dot < 0) { e.vx -= dot * dx / d; e.vy -= dot * dy / d; } }
        }
      }
    }
  },
  /* para otros modulos: hay obstaculo en ese punto? */
  blocked: function (x, y, r) {
    var cx = floor(x / CH), cy = floor(y / CH);
    for (var by = -1; by <= 1; by++) for (var bx = -1; bx <= 1; bx++) {
      var o = getChunk(cx + bx, cy + by).o;
      for (var j = 0; j < o.length; j += 4) { var dx = x - o[j], dy = y - o[j + 1], rr = o[j + 2] + r; if (dx * dx + dy * dy < rr * rr) return true; }
    }
    return false;
  },
  ambient: function (ctx) {
    var R = CB.run, c = AMB[W.amb] || AMB.arena, Wd = CB.VW, H = CB.VH, dt = min(.05, CB.rdt || .016), i;
    if (!ambInit || AP.n === 0) initAmbient();
    var cam = R.cam, dx = cam.x - ambLastX, dy = cam.y - ambLastY; ambLastX = cam.x; ambLastY = cam.y;
    if (M.abs(dx) > 50 || M.abs(dy) > 50) { dx = dy = 0; }
    var t = R.rt, n = AP.n, a = c.a;
    if (CB.quality < .5) n = n >> 1;
    if (c.fog) {
      if (!fogC) buildFog();
      for (i = 0; i < n; i++) {
        AP.x[i] += (AP.vx[i] - dx / (dt || .016) * .0) * dt - dx * .6; AP.y[i] += AP.vy[i] * dt - dy * .6;
        if (AP.x[i] > Wd + 80) AP.x[i] = -80; if (AP.x[i] < -90) AP.x[i] = Wd + 70; if (AP.y[i] > H + 40) AP.y[i] = -30; if (AP.y[i] < -40) AP.y[i] = H + 30;
        ctx.globalAlpha = a * (.7 + .3 * sin(t * .4 + AP.ph[i])); ctx.drawImage(fogC, round(AP.x[i] - 96), round(AP.y[i] - 48), 192, 96);
      }
      ctx.globalAlpha = 1;
    } else {
      var lastC = -1;
      for (i = 0; i < n; i++) {
        var x = AP.x[i] += AP.vx[i] * dt - dx * .85 + (c.sway ? cos(t * 1.3 + AP.ph[i]) * c.sway * dt : 0);
        var y = AP.y[i] += AP.vy[i] * dt - dy * .85;
        if (x > Wd + 20 || x < -70 || y > H + 20 || y < -30) { respawn(i, c, false); continue; }
        var al = a; if (c.twinkle) al *= .5 + .5 * sin(t * 4 + AP.ph[i] * 3);
        if (AP.c[i] !== lastC) { ctx.fillStyle = c.cols[AP.c[i]]; ctx.strokeStyle = ctx.fillStyle; lastC = AP.c[i]; }
        ctx.globalAlpha = al;
        if (c.rain) { ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(round(x), round(y)); ctx.lineTo(round(x + AP.vx[i] * .05), round(y + AP.vy[i] * .05)); ctx.stroke(); }
        else if (c.sz) { var s = AP.sz[i]; ctx.fillRect(round(x), round(y), s, s); }
      }
      ctx.globalAlpha = 1;
    }
    /* eclipse: oscuridad con luz alrededor del jugador */
    var ev = R.event, amt = 0;
    if (ev && ev.id === 'eclipse') { var el = ev.t || 0, du = ev.dur || 25; amt = min(1, el / 1.5, (du - el) / 1.5); if (amt < 0) amt = 0; if (el > du) amt = 0; }
    if (amt > 0 || R.eclipse > 0) {
      amt = max(amt, R.eclipse || 0);
      if (!lightC) buildLight();
      if (!darkC || darkW !== Wd || darkH !== H) { darkC = document.createElement('canvas'); darkC.width = darkW = Wd; darkC.height = darkH = H; }
      var dc = darkC.getContext('2d'), px = R.p.x - R.view.x, py = R.p.y - R.view.y;
      dc.globalCompositeOperation = 'source-over'; dc.clearRect(0, 0, Wd, H); dc.fillStyle = 'rgba(5,2,16,.93)'; dc.fillRect(0, 0, Wd, H);
      dc.globalCompositeOperation = 'destination-out'; dc.drawImage(lightC, round(px - 140), round(py - 140));
      if (R.car.active) dc.drawImage(lightC, round(R.car.x - R.view.x - 140), round(R.car.y - R.view.y - 140));
      ctx.globalAlpha = amt; ctx.drawImage(darkC, 0, 0); ctx.globalAlpha = 1;
    }
  }
};
})(window.CB);
