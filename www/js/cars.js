/* Car Blade: Horda · © 2026 SrBernuy (github.com/SrBernuy) · PolyForm Noncommercial 1.0.0, ver LICENSE */
/* COCHES: turbo -> coche de combate. Conduccion con derrape, atropello, 8 habilidades, flags del arbol Motor.
   API: CB.cars.activate(free) / deactivate() / update(dt) / draw(ctx) / addCharge(v) / drawUnder(ctx) / drawOver(ctx) */
(function (CB) {
'use strict';
const PI = Math.PI, TAU = PI * 2, cos = Math.cos, sin = Math.sin, sqrt = Math.sqrt, atan2 = Math.atan2, mn = Math.min, mx = Math.max, ab = Math.abs, rd = Math.random;
const abs = Math.abs;
const CS = CB.cars = CB.cars || {};
let R = null, P = null;
const C = { run: null, vx: 0, vy: 0, ent: { x: 0, y: 0, vx: 0, vy: 0 }, hl: [], ht: new Float64Array(12), hi: 0, tur: 0, trail: 0, sh: 0, can: 0, barr: 0, vt: 0, skidT: 0, dustT: 0, warn: 0, ready: false, gx: 0, gy: 0, ga: 0, gang: 0, gv: 0, gHl: [], gHt: new Float64Array(12), gHi: 0, lx1: 0, ly1: 0, lx2: 0, ly2: 0, hasL: false, ramCount: 0, boost: 0 };
for (let i = 0; i < 12; i++) { C.hl.push(null); C.gHl.push(null); }
const SK = 96, skA = new Float32Array(SK * 4), skT = new Float64Array(SK); let skN = 0, skI = 0;
const rain = []; const rainFree = [];
const NB = [];
const HO = { src: 'car', crit: undefined, kb: 0, kx: 0, ky: 0, elem: null, noNum: false };
const EO = { src: 'car', kb: 0, elem: null };
const DO = { rot: 0, sx: 1, sy: 1, alpha: 1, flip: false, white: false };
const CH = new Set();

function fxSprite(n, x, y, o) { const f = CB.fx; if (f && f.sprite) f.sprite(n, x, y, o); }
function fxBurst(x, y, c, n, s) { const f = CB.fx; if (f && f.burst) f.burst(x, y, c, n, s); }
function fxText(x, y, t, c) { const f = CB.fx; if (f && f.text) f.text(x, y, t, c); }
function fxRing(x, y, r, c) { const f = CB.fx; if (f && f.ring) f.ring(x, y, r, c); }
function fxShake(p) { const f = CB.fx; if (f && f.shake) f.shake(p); }
function fxFlash(c, t) { const f = CB.fx; if (f && f.flash) f.flash(c, t); }
function fxBolt(a, b, c, d, col, w, t) { const f = CB.fx; if (f && f.bolt) f.bolt(a, b, c, d, col, w, t); }
function sfx(n, o) { if (CB.sfx) CB.sfx(n, o); }
function sync() { R = CB.run; P = R ? R.p : null; }
function wrapA(a) { a %= TAU; if (a > PI) a -= TAU; else if (a < -PI) a += TAU; return a; }
function def() { return R.carDef; }
function gb() { return CB.meta && CB.meta.garageBonus ? CB.meta.garageBonus(R.carDef.id) : { dmg: 0, dur: 0 }; }
function garage() { return CB.meta && CB.meta.garageLevel ? CB.meta.garageLevel(R.carDef.id) | 0 : 0; }
function canHit(hl, ht, idx, e, t, gap) {
  for (let i = 0; i < 12; i++) if (hl[i] === e) { if (t - ht[i] < gap) return false; ht[i] = t; return true; }
  const i = C[idx]; hl[i] = e; ht[i] = t; C[idx] = (i + 1) % 12; return true;
}
function resetC() {
  C.run = R; C.vx = C.vy = 0; C.tur = C.trail = C.sh = C.can = C.barr = C.vt = C.skidT = C.dustT = C.warn = 0; C.ready = false; C.hasL = false; C.ramCount = 0; skN = 0; skI = 0; C.hi = 0; C.gHi = 0;
  for (let i = 0; i < 12; i++) { C.hl[i] = null; C.gHl[i] = null; }
  for (let i = 0; i < rain.length; i++) rainFree.push(rain[i]); rain.length = 0; C.gx = R.p.x; C.gy = R.p.y; C.ga = 0; C.gang = 0; C.gv = 0;
}
/* dano base del atropello */
function ramDmg() {
  const d = def(), G = CB.GARAGE, S = R.stats;
  return d.ram * (1 + gb().dmg) * (1 + S.carDmg) * (1 + .03 * R.level) * (1 + .25 * R.worldIdx);
}
function hitE(e, dmg, kx, ky, kb, elem) {
  HO.kb = kb; HO.kx = kx; HO.ky = ky; HO.elem = elem || null;
  return CB.hitEnemy(e, dmg, HO);
}
function boom(x, y, r, dmg, kb, elem) { EO.kb = kb; EO.elem = elem || null; CB.explode(x, y, r, dmg, EO); }

/* ---------- carga ---------- */
/* v llega en "fraccion de barra" desde core (normal .0065, elite .05, jefe .2); se reescala para ~1 coche cada 67 s */
CS.addCharge = function (v, raw) {
  sync(); if (!R) return; const car = R.car; if (car.active && !car.ghost) return;
  if (!raw && !(v > .249 && v < .251)) {
    const m = R.t / 60, rate = mx(1.2, CB.CURVE.spawnPerSec(m) * (R.spawnMul || 1) * .8);
    v = v / .0065 / (67 * rate) * (1 + R.stats.carGain);
  }
  car.charge = mn(1, car.charge + v);
  if (car.charge >= 1 && !C.ready) { C.ready = true; fxText(P.x, P.y - 30, '¡COCHE LISTO!', '#4fd1d9'); fxRing(P.x, P.y, 34, '#4fd1d9'); sfx('powerup'); CB.emit('carReady'); }
};

/* ---------- activar / desactivar ---------- */
CS.activate = function (free) {
  sync(); if (!R || R.over) return false; const car = R.car; if (car.active) return false;
  if (!free && car.charge < 1) return false;
  if (C.run !== R) resetC();
  const d = def(), S = R.stats, G = CB.GARAGE, fl = R.flags;
  const dur = d.dur * (1 + S.carDur) * (1 + gb().dur);
  car.max = car.t = dur; car.ext = 0; car.x = P.x; car.y = P.y; car.a = atan2(P.fy || 0, P.fx || 1); car.v = d.speed * .55; car.active = true; car.perm = false; car.ghost = false;
  if (!free) car.charge = 0; C.ready = false;
  C.vx = cos(car.a) * car.v; C.vy = sin(car.a) * car.v; C.hasL = false; C.warn = 0; C.boost = 0;
  for (let i = 0; i < 12; i++) C.hl[i] = null;
  P.iframes = mx(P.iframes, .5);
  fxRing(P.x, P.y, 50, '#4fd1d9'); fxFlash('#ffffff', .12); fxShake(4); fxSprite('x_explosion', P.x, P.y, { scale: .8, fps: 18 }); fxBurst(P.x, P.y, '#ffd06a', 14, 140); fxSprite('x_humo', P.x - 10, P.y + 4, { fps: 10, scale: 1.3 }); fxSprite('x_humo', P.x + 10, P.y + 2, { fps: 10, scale: 1.1, delay: .08 }); fxSprite('x_humo', P.x, P.y - 6, { fps: 9, scale: 1.5, delay: .15 }); sfx('car');
  fxText(P.x, P.y - 30, '¡' + d.name.toUpperCase() + '!', '#ffd06a');
  if (fl.carRain) {
    for (let i = 0; i < 5; i++) {
      const r = rainFree.pop() || {}; rain.push(r); const e = CB.nearest(P.x, P.y, 300, CH);
      if (e) { CH.add(e); r.x = e.x; r.y = e.y; } else { const an = rd() * TAU, dd = 60 + rd() * 140; r.x = P.x + cos(an) * dd; r.y = P.y + sin(an) * dd; }
      r.delay = .25 + i * .22; r.t = 0; r.done = false;
    }
    CH.clear();
  }
  CB.emit('carStart'); return true;
};
CS.deactivate = function () {
  sync(); if (!R) return false; const car = R.car; if (!car.active) return false;
  car.active = false; P.x = car.x; P.y = car.y; P.vx = P.vy = 0; P.iframes = mx(P.iframes, 1.4); car.t = 0; car.perm = false;
  const fl = R.flags;
  if (fl.carBoom) {
    const dmg = (30 + R.level * 2.5) * (1 + .4 * fl.carBoom) * (1 + R.stats.carDmg), rr = 70 + 9 * fl.carBoom;
    boom(car.x, car.y, rr, dmg, 340); fxShake(6); fxRing(car.x, car.y, rr, '#ffd06a');
  }
  fxSprite('x_humo', car.x, car.y, { scale: 1, fps: 12 }); fxBurst(car.x, car.y, '#cfcfcf', 8, 90); sfx('carend');
  CB.emit('carEnd'); return true;
};

/* ---------- habilidades ---------- */
function skills(dt, d, car, dmg, v) {
  const sk = d.skill, ca = cos(car.a), sa = sin(car.a);
  if (sk === 'turret') {
    C.tur -= dt;
    if (C.tur <= 0) {
      C.tur = .13; const e = CB.nearest(car.x, car.y, 210);
      if (e && CB.weapons && CB.weapons.carBullet) { const an = atan2(e.y - car.y, e.x - car.x); CB.weapons.carBullet(car.x - ca * 4, car.y - sa * 4 - 5, an + (rd() - .5) * .08, dmg * .22, 430, .7); fxBurst(car.x - ca * 4, car.y - sa * 4 - 5, '#ffe28a', 1, 40); }
    }
  } else if (sk === 'firetrail') {
    C.trail -= dt;
    if (C.trail <= 0 && v > 40) { C.trail = .07; if (CB.weapons && CB.weapons.zone) CB.weapons.zone(car.x - ca * 16, car.y - sa * 16, 14, 2.6, dmg * .16, 'fuego', 'fire', 0, .28, 'car'); }
  } else if (sk === 'shock') {
    C.sh -= dt;
    if (C.sh <= 0) {
      C.sh = .4; let cur = CB.nearest(car.x, car.y, 170), px = car.x, py = car.y - 6, j = 0; CH.clear();
      while (cur && j < 4) { hitE(cur, dmg * .5, 0, 0, 0, 'rayo'); fxBolt(px, py, cur.x, cur.y, '#bfefff', 2, .16); CH.add(cur); px = cur.x; py = cur.y; cur = CB.nearest(px, py, 100, CH); j++; }
      CH.clear();
    }
  } else if (sk === 'cannon') {
    C.can -= dt;
    if (C.can <= 0) {
      const e = CB.nearest(car.x + ca * 60, car.y + sa * 60, 250);
      if (e) { C.can = 1.15; boom(e.x, e.y, 60, dmg * 1.1, 220); fxBolt(car.x + ca * 22, car.y + sa * 22, e.x, e.y, '#ffd06a', 2, .08); fxShake(3); fxBurst(car.x + ca * 24, car.y + sa * 24, '#ffb347', 6, 120); sfx('cannon'); } else C.can = .2;
    }
    C.barr -= dt;
    if (C.barr <= 0) {
      C.barr = 5.5; CH.clear();
      for (let i = 0; i < 6; i++) { const e = CB.nearest(car.x, car.y, 320, CH); if (!e) break; CH.add(e); if (CB.weapons && CB.weapons.strike) { const s = CB.weapons.strike('burst', e.x, e.y, .15 + i * .12); s.dmg = dmg * .8; s.r = 46; s.dur = .05; s.src = 'car'; s.kb = 160; } }
      CH.clear(); fxText(car.x, car.y - 26, '¡SALVA!', '#ffb347'); fxFlash('#ffb347', .08);
    }
  } else if (sk === 'vacuum') {
    C.vt -= dt; const fx = car.x + ca * 22, fy = car.y + sa * 22, doT = C.vt <= 0; if (doT) C.vt = .1;
    const q = CB.query(fx, fy, 88), n = q.length; for (let i = 0; i < n; i++) NB[i] = q[i];
    for (let i = 0; i < n; i++) {
      const e = NB[i]; if (e.dead || e.boss) { if (e.boss) continue; else continue; }
      const dx = fx - e.x, dy = fy - e.y, dd = sqrt(dx * dx + dy * dy) || 1;
      const k = mn(1, 3.2 * dt) * (e.elite ? .5 : 1); e.x += dx * k; e.y += dy * k;
      if (doT && dd < 34) hitE(e, dmg * .3, ca, sa, 0, null);
    }
    if (rd() < dt * 20) fxBurst(fx, fy, '#c9c2d8', 1, 120);
  } else if (sk === 'speed') { /* sin extras: el dano escala con la velocidad (en ramMul) */ }
}

/* ---------- actualizacion ---------- */
CS.update = function (dt) {
  sync(); if (!R || !P) return; if (C.run !== R) resetC();
  const car = R.car, d = def(), S = R.stats, fl = R.flags, t = R.t;
  // aviso de coche listo
  if (!car.active) {
    if (car.charge >= 1 && !C.ready) { C.ready = true; fxText(P.x, P.y - 30, '¡COCHE LISTO!', '#4fd1d9'); sfx('powerup'); CB.emit('carReady'); }
    if (car.charge < 1) C.ready = false;
  }
  updRain(dt);
  if (fl.ghostCar && !car.active) updGhost(dt, d);
  if (!car.active || R.over) return;
  const ent = C.ent;
  /* conduccion */
  let ix = CB.input.x, iy = CB.input.y; const mag = sqrt(ix * ix + iy * iy);
  const top = d.speed * (1 + S.speed * .5) * (d.skill === 'speed' ? 1.08 : 1), v = sqrt(C.vx * C.vx + C.vy * C.vy), fr = mn(1, v / top);
  if (mag > .2) {
    const da = wrapA(atan2(iy, ix) - car.a), turn = (4.2 - 2.0 * fr) * (.75 + .25 * mag) * dt;
    car.a += da > turn ? turn : da < -turn ? -turn : da;
  }
  const ts = top * (mag > .2 ? (.62 + .38 * mag) : .42) * (C.boost > 0 ? 1.25 : 1);
  car.v += (ts - car.v) * mn(1, dt * 1.7);
  const dvx = cos(car.a) * car.v, dvy = sin(car.a) * car.v, grip = 4.2 + 2 * (1 - fr);
  C.vx += (dvx - C.vx) * mn(1, grip * dt); C.vy += (dvy - C.vy) * mn(1, grip * dt);
  const ox = car.x, oy = car.y;
  ent.x = car.x + C.vx * dt; ent.y = car.y + C.vy * dt; ent.vx = C.vx; ent.vy = C.vy;
  if (CB.world && CB.world.collide) CB.world.collide(ent, 11);
  const cm = (ent.x - (ox + C.vx * dt)) * (ent.x - (ox + C.vx * dt)) + (ent.y - (oy + C.vy * dt)) * (ent.y - (oy + C.vy * dt));
  if (cm > .25) { car.v *= mx(.35, 1 - dt * 5); C.vx = ent.vx; C.vy = ent.vy; if (cm > 9 && rd() < .2) { fxShake(1.2); fxBurst(ent.x, ent.y, '#b8a888', 3, 70); } }
  car.x = ent.x; car.y = ent.y;
  const sp = sqrt(C.vx * C.vx + C.vy * C.vy), hx = cos(car.a), hy = sin(car.a);
  /* jugador pegado al coche */
  P.x = car.x; P.y = car.y; P.vx = C.vx; P.vy = C.vy; P.fx = hx; P.fy = hy; P.iframes = mx(P.iframes, .3); P.moving = false; if (abs(hx) > .2) P.flip = hx < 0;
  /* derrape: marcas y humo */
  const slip = ab(C.vx * -hy + C.vy * hx);
  C.skidT -= dt;
  if (slip > 38 && sp > 60 && C.skidT <= 0) {
    C.skidT = .028; const nx = -hy, ny = hx, bx = car.x - hx * 9, by = car.y - hy * 9 + 3;
    const x1 = bx + nx * 6, y1 = by + ny * 6, x2 = bx - nx * 6, y2 = by - ny * 6;
    if (C.hasL) { addSkid(C.lx1, C.ly1, x1, y1, t); addSkid(C.lx2, C.ly2, x2, y2, t); }
    C.lx1 = x1; C.ly1 = y1; C.lx2 = x2; C.ly2 = y2; C.hasL = true;
    if (rd() < .5) fxSprite('x_polvo', bx, by + 2, { fps: 14, under: true, alpha: .7, scale: .8 });
  } else if (slip <= 38) C.hasL = false;
  C.dustT -= dt; if (C.dustT <= 0 && sp > 80) { C.dustT = .07; fxSprite('x_polvo', car.x - hx * 12, car.y - hy * 12 + 4, { fps: 16, under: true, alpha: .55, scale: .6 }); }
  /* tiempo */
  if (!car.perm) {
    car.t -= dt;
    if (car.t < 3 && car.t > 0) { C.warn -= dt; if (C.warn <= 0) { C.warn = .5; fxText(car.x, car.y - 30, car.t.toFixed(1) + ' s', '#ff6a5a'); sfx('beep'); } }
    if (car.t <= 0) { CS.deactivate(); return; }
  }
  /* atropello */
  const mul = d.skill === 'speed' ? .3 + 1.6 * mn(1, sp / d.speed) : .45 + .75 * mn(1, sp / d.speed);
  const dmg = ramDmg(), hitD = dmg * mul;
  if (sp > 45) {
    const fx = car.x + hx * 7, fy = car.y + hy * 7, q = CB.query(fx, fy, 15), n = q.length; for (let i = 0; i < n; i++) NB[i] = q[i];
    for (let i = 0; i < n; i++) {
      const e = NB[i]; if (e.dead) continue; if (!canHit(C.hl, C.ht, 'hi', e, t, e.boss ? .7 : .32)) continue;
      const ex = e.x - car.x, ey = e.y - car.y;
      hitE(e, hitD, C.vx, C.vy, 300 + sp, null); C.ramCount++;
      fxBurst(e.x, e.y, '#d8383a', 3, 90); if ((C.ramCount & 3) === 0) fxSprite('x_impacto', e.x, e.y, { fps: 20 });
      if (e.boss) { car.v *= .5; C.vx *= .5; C.vy *= .5; fxShake(5); }
      else if (e.elite) { car.v *= .85; fxShake(1.5); }
      if (d.skill === 'coins' && CB.addCoins) { CB.addCoins(.7 + R.worldIdx * .25, e.x, e.y); fxBurst(e.x, e.y, '#f6c945', 3, 80); }
      if (fl.carExtend && car.ext < 6 && !car.perm) { car.t += .1; car.ext += .1; if (car.t > car.max) car.max = car.t; }
      if (C.ramCount % 5 === 0) fxShake(1);
    }
  }
  skills(dt, d, car, dmg, sp);
};
function addSkid(x1, y1, x2, y2, t) { const i = skI * 4; skA[i] = x1; skA[i + 1] = y1; skA[i + 2] = x2; skA[i + 3] = y2; skT[skI] = t; skI = (skI + 1) % SK; if (skN < SK) skN++; }

/* coche fantasma: te acompana y atropella solo (25% de dano) cuando no conduces */
function updGhost(dt, d) {
  C.ga += dt * 1.7; const tx = P.x + cos(C.ga) * 78, ty = P.y + sin(C.ga) * 62;
  const dx = tx - C.gx, dy = ty - C.gy, l = sqrt(dx * dx + dy * dy) || 1, sp = mn(260, l * 4 + 40);
  C.gx += dx / l * sp * dt; C.gy += dy / l * sp * dt; C.gang = atan2(dy, dx); C.gv = sp;
  const q = CB.query(C.gx, C.gy, 14), n = q.length; for (let i = 0; i < n; i++) NB[i] = q[i];
  const dmg = ramDmg() * .25;
  for (let i = 0; i < n; i++) { const e = NB[i]; if (e.dead || !canHit(C.gHl, C.gHt, 'gHi', e, R.t, .45)) continue; hitE(e, dmg, dx, dy, 160, null); fxBurst(e.x, e.y, '#9fd8ff', 2, 70); }
}
/* lluvia de coches */
function updRain(dt) {
  for (let i = rain.length - 1; i >= 0; i--) {
    const r = rain[i]; r.t += dt;
    if (r.t >= r.delay + .45 && !r.done) { r.done = true; boom(r.x, r.y, 58, ramDmg() * 1.6, 320); fxShake(5); fxSprite('x_humo', r.x, r.y, { scale: 1, fps: 12 }); }
    if (r.t >= r.delay + .9) { rain[i] = rain[rain.length - 1]; rain.pop(); rainFree.push(r); }
  }
}

/* ---------- dibujo ---------- */
function frameOf(a) { let f = Math.round(a / TAU * 24) % 24; if (f < 0) f += 24; return f; }
CS.drawUnder = function (ctx) {
  sync(); if (!R || !skN) return; const t = R.t;
  ctx.lineCap = 'round'; ctx.strokeStyle = '#1a1220';
  for (let g = 0; g < 2; g++) {
    ctx.globalAlpha = g ? .22 : .45; ctx.lineWidth = g ? 1.5 : 2.2; ctx.beginPath(); let any = false;
    for (let i = 0; i < skN; i++) { const age = t - skT[i]; if (age > 5 || age < 0) continue; if ((age > 2.6) !== !!g) continue; const j = i * 4; ctx.moveTo(skA[j], skA[j + 1]); ctx.lineTo(skA[j + 2], skA[j + 3]); any = true; }
    if (any) ctx.stroke();
  }
  ctx.globalAlpha = 1;
};
CS.draw = function (ctx) {
  sync(); if (!R || !R.car.active) return; const car = R.car, d = def(), t = R.t;
  const low = !car.perm && car.t < 3, blink = low && (((t * 8) | 0) & 1);
  ctx.globalAlpha = .32; ctx.fillStyle = '#1e0a32'; ctx.beginPath(); ctx.ellipse(car.x, car.y + 7, 17, 7, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  if (low) { ctx.globalAlpha = .25 + .2 * sin(t * 14); ctx.strokeStyle = '#ff4a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(car.x, car.y, 22 + 2 * sin(t * 14), 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
  DO.rot = 0; DO.sx = DO.sy = 1; DO.alpha = blink ? .55 : 1; DO.flip = false; DO.white = !!blink && (((t * 16) | 0) & 1) === 0;
  CB.draw(ctx, 'car_' + d.id, frameOf(car.a), car.x, car.y + 3, DO); DO.white = false; DO.alpha = 1;
  if (d.skill === 'turret') { const hx = cos(car.a), hy = sin(car.a); ctx.fillStyle = '#2a2536'; ctx.fillRect(car.x - hx * 4 - 2, car.y - hy * 4 - 6, 4, 4); }
  if (d.skill === 'vacuum') { ctx.globalAlpha = .35; ctx.strokeStyle = '#e8e0f5'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(car.x + cos(car.a) * 24, car.y + sin(car.a) * 24, 9 + 3 * sin(t * 30), 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
};
CS.drawOver = function (ctx) {
  sync(); if (!R || !P) return; const t = R.t, car = R.car;
  if (R.flags.ghostCar && !car.active) {
    DO.rot = 0; DO.sx = DO.sy = 1; DO.alpha = .5; DO.flip = false; DO.white = false;
    ctx.globalAlpha = .18; ctx.fillStyle = '#1e0a32'; ctx.beginPath(); ctx.ellipse(C.gx, C.gy + 7, 15, 6, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    CB.draw(ctx, 'car_' + def().id, frameOf(C.gang), C.gx, C.gy + 3, DO); DO.alpha = 1;
  }
  for (let i = 0; i < rain.length; i++) {
    const r = rain[i]; if (r.t < r.delay) { ctx.globalAlpha = .4; ctx.strokeStyle = '#ff4a3a'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(r.x, r.y, 20, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; continue; }
    if (r.done) continue; const u = mn(1, (r.t - r.delay) / .45), h = (1 - u) * (1 - u) * 220;
    ctx.globalAlpha = .15 + .3 * u; ctx.fillStyle = '#1e0a32'; ctx.beginPath(); ctx.ellipse(r.x, r.y + 4, 8 + 10 * u, 3 + 5 * u, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    DO.rot = 0; DO.sx = DO.sy = 1; DO.alpha = 1; CB.draw(ctx, 'car_' + def().id, 6, r.x, r.y - h, DO);
  }
  if (!car.active && C.ready && !R.over) { ctx.globalAlpha = .3 + .25 * sin(t * 8); ctx.strokeStyle = '#4fd1d9'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(P.x, P.y + 2, 17 + 2 * sin(t * 8), 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
};
})(window.CB);
