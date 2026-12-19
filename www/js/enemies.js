/* Car Blade: Horda · © 2026 SrBernuy (github.com/SrBernuy) · PolyForm Noncommercial 1.0.0, ver LICENSE */
/* ENEMIGOS: IA de los 30 enemigos, director de oleadas, 10 jefes con patrones, disparos y zonas de peligro */
(function (CB) {
'use strict';
var M = Math, sqrt = M.sqrt, floor = M.floor, abs = M.abs, min = M.min, max = M.max, sin = M.sin, cos = M.cos, atan2 = M.atan2, random = M.random, round = M.round, TAU = M.PI * 2;
var EMPTY = {};
var POOL = [], SPOOL = [], HPOOL = [];
var BYID = {}, BYWORLD = [];
CB.ENEMIES.forEach(function (d) { BYID[d.id] = d; (BYWORLD[d.world] || (BYWORLD[d.world] = [])).push(d); });
var BOSSBY = {}; CB.BOSSES.forEach(function (b, i) { b.idx = i; BOSSBY[b.id] = b; });
var fx = CB.fx;
function rnd(a, b) { return a + random() * (b - a); }
function ringPos(R, extra) {
  var a = random() * TAU, r = sqrt(CB.VW * CB.VW + CB.VH * CB.VH) / 2 + 28 + (extra === undefined ? random() * 50 : extra);
  return [R.p.x + cos(a) * r, R.p.y + sin(a) * r];
}
var RP = [0, 0];
function ringPos2(R, extra) { var a = random() * TAU, r = sqrt(CB.VW * CB.VW + CB.VH * CB.VH) / 2 + 28 + (extra === undefined ? random() * 50 : extra); RP[0] = R.p.x + cos(a) * r; RP[1] = R.p.y + sin(a) * r; return RP; }

/* ------------------------------------------------------------ disparos enemigos */
var SHOTS = {
  veneno: { spd: 95, n: 1, spread: 0, eff: 'poison', r: 4, dm: .8, range: 120, cd: 2.4, wu: .5 },
  espora: { spd: 78, n: 3, spread: .38, eff: '', r: 4, dm: .65, range: 110, cd: 2.8, wu: .55 },
  hielo:  { spd: 105, n: 1, spread: 0, eff: 'slow', r: 4, dm: .8, range: 130, cd: 2.2, wu: .5 },
  bala:   { spd: 150, n: 3, spread: .14, eff: '', r: 3, dm: .5, range: 135, cd: 2.3, wu: .45 },
  fuego:  { spd: 118, n: 2, spread: .2, eff: 'burn', r: 4, dm: .7, range: 115, cd: 2.2, wu: .5 },
  laser:  { spd: 250, n: 1, spread: 0, eff: '', r: 3, dm: 1.1, range: 150, cd: 2.8, wu: .75, aim: true },
  vacio:  { spd: 66, n: 1, spread: 0, eff: 'slow', r: 5, dm: .9, range: 140, cd: 3, wu: .55, home: 1.2, life: 6 }
};
CB.eshot = function (x, y, ang, spd, dmg, kind, o) {
  var R = CB.run; if (!R || R.eshots.length >= 340) return null;
  o = o || EMPTY;
  var s = SPOOL.pop() || { x: 0, y: 0, vx: 0, vy: 0, r: 4, dmg: 0, life: 4, name: '', a: 0, home: 0, eff: '', anim: 0, size: 1, boss: false };
  s.x = x; s.y = y; s.vx = cos(ang) * spd; s.vy = sin(ang) * spd; s.a = ang; s.dmg = dmg; s.r = o.r || 4; s.life = o.life || 4.5; s.name = 's_' + kind; s.home = o.home || 0; s.eff = o.eff || ''; s.anim = random() * 4; s.size = o.size || 1; s.boss = !!o.boss;
  R.eshots.push(s); return s;
};
function updateShots(dt, R, p) {
  var a = R.eshots, i = a.length, pr = p.r * .75;
  while (i--) {
    var s = a[i];
    s.life -= dt;
    if (s.home) {
      var want = atan2(p.y - s.y, p.x - s.x), cur = atan2(s.vy, s.vx), df = want - cur;
      while (df > M.PI) df -= TAU; while (df < -M.PI) df += TAU;
      var turn = max(-s.home * dt, min(s.home * dt, df)), sp = sqrt(s.vx * s.vx + s.vy * s.vy); cur += turn; s.vx = cos(cur) * sp; s.vy = sin(cur) * sp; s.a = cur;
    }
    s.x += s.vx * dt; s.y += s.vy * dt; s.anim += dt * 10;
    var dx = s.x - p.x, dy = s.y - p.y, rr = s.r + pr, dead = s.life <= 0;
    if (!dead && dx * dx + dy * dy < rr * rr) {
      dead = true;
      if (CB.hurtPlayer(s.dmg, null) > 0) {
        if (s.eff === 'slow') p.slowT = 1.8; else if (s.eff === 'poison') { p.poisonT = 3; } else if (s.eff === 'burn') { p.burnT = 2.5; }
      }
    }
    if (!dead && (dx > 620 || dx < -620 || dy > 620 || dy < -620)) dead = true;
    if (dead) { a[i] = a[a.length - 1]; a.pop(); SPOOL.push(s); }
  }
}
function drawShots(ctx) {
  var R = CB.run, a = R.eshots, v = R.view, x0 = v.x - 10, x1 = v.x + v.w + 10, y0 = v.y - 10, y1 = v.y + v.h + 10;
  var i, s, pulse = .55 + .25 * sin(R.rt * 12);
  /* halo oscuro + aro rojo: los disparos enemigos se distinguen de los propios y del fondo */
  for (i = 0; i < a.length; i++) {
    s = a[i]; if (s.x < x0 || s.x > x1 || s.y < y0 || s.y > y1) continue;
    var hr = s.r * (s.size || 1) + 3.5;
    ctx.globalAlpha = .5; ctx.fillStyle = '#14040c'; ctx.beginPath(); ctx.arc(s.x, s.y, hr, 0, TAU); ctx.fill();
    ctx.globalAlpha = pulse; ctx.strokeStyle = '#ff4d4d'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(s.x, s.y, hr, 0, TAU); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  for (i = 0; i < a.length; i++) {
    s = a[i]; if (s.x < x0 || s.x > x1 || s.y < y0 || s.y > y1) continue;
    CB.draw(ctx, s.name, s.anim | 0, s.x, s.y, { rot: s.a, scale: s.size !== 1 ? s.size : undefined });
  }
}

/* ------------------------------------------------------------ zonas de peligro (avisos en el suelo) */
/* o:{k:'c'|'l', x,y, r | ang,len,w, warn, dur, dmg, mode:0 unico|1 continuo, tick, col, rot, follow, edmg(dano a enemigos), shots, shotKind, spr} */
CB.hazard = function (o) {
  var R = CB.run; if (!R || R.hazards.length >= 120) return null;
  var h = HPOOL.pop() || {};
  h.k = o.k || 'c'; h.x = o.x; h.y = o.y; h.r = o.r || 30; h.ang = o.ang || 0; h.len = o.len || 200; h.w = o.w || 14; h.warn = o.warn === undefined ? .8 : o.warn; h.dur = o.dur === undefined ? .3 : o.dur;
  h.dmg = o.dmg || 0; h.mode = o.mode || 0; h.tick = o.tick || .3; h.tk = 0; h.col = o.col || '#ff3a3a'; h.rot = o.rot || 0; h.follow = o.follow || null; h.ox = o.ox || 0; h.oy = o.oy || 0;
  h.edmg = o.edmg || 0; h.shots = o.shots || 0; h.shotKind = o.shotKind || 'jefe'; h.spr = o.spr || ''; h.t = 0; h.fired = false; h.quiet = !!o.quiet; h.fxExp = o.fxExp !== false;
  R.hazards.push(h); return h;
};
function overlapH(h, p) {
  if (h.k === 'c') { var dx = p.x - h.x, dy = p.y - h.y, rr = h.r + p.r * .6; return dx * dx + dy * dy < rr * rr; }
  var ca = cos(h.ang), sa = sin(h.ang), dx2 = p.x - h.x, dy2 = p.y - h.y, along = dx2 * ca + dy2 * sa, perp = -dx2 * sa + dy2 * ca;
  return along > -4 && along < h.len && abs(perp) < h.w / 2 + p.r * .6;
}
function updateHazards(dt, R, p) {
  var a = R.hazards, i = a.length;
  while (i--) {
    var h = a[i], rm = false;
    if (h.follow) { if (h.follow.dead) rm = true; else { h.x = h.follow.x + h.ox; h.y = h.follow.y + h.oy; } }
    h.t += dt;
    if (!rm && h.t >= h.warn) {
      if (!h.fired) {
        h.fired = true;
        if (h.k === 'c' && h.mode === 0 && h.fxExp && !h.quiet) { fx.sprite('x_explosion', h.x, h.y, { fps: 18, scale: max(.6, h.r / 26) }); fx.shake(min(6, h.r / 12)); fx.burst(h.x, h.y, '#ffb347', 8, h.r * 2); }
        if (h.dmg > 0 && h.mode === 0 && overlapH(h, p)) CB.hurtPlayer(h.dmg, null);
        if (h.edmg > 0 && h.k === 'c') { var q = CB.query(h.x, h.y, h.r); for (var j = 0; j < q.length; j++) CB.hitEnemy(q[j], h.edmg, { raw: true, src: 'evento', noNum: true, kb: 160, kx: q[j].x - h.x, ky: q[j].y - h.y }); }
        if (h.shots > 0) { for (var s = 0; s < h.shots; s++) CB.eshot(h.x, h.y, TAU * s / h.shots + h.t, 100, h.dmg * .35 || 10, h.shotKind, { boss: true }); }
        if (h.mode === 1 && h.k === 'l') { fx.shake(2); }
      }
      if (h.rot) h.ang += h.rot * dt;
      if (h.mode === 1 && h.dmg > 0) { h.tk -= dt; if (h.tk <= 0) { h.tk = h.tick; if (overlapH(h, p)) CB.hurtPlayer(h.dmg, null); } }
      if (h.t >= h.warn + h.dur) rm = true;
    }
    if (rm) { a[i] = a[a.length - 1]; a.pop(); h.follow = null; HPOOL.push(h); }
  }
}
function drawHazards(ctx) {
  var R = CB.run, a = R.hazards, rt = R.rt;
  for (var i = 0; i < a.length; i++) {
    var h = a[i], warn = h.t < h.warn, pr = warn ? h.t / h.warn : 1;
    if (h.k === 'c') {
      if (warn) {
        ctx.globalAlpha = .13 + .07 * sin(rt * 14); ctx.fillStyle = h.col; ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, TAU); ctx.fill();
        ctx.globalAlpha = .75; ctx.strokeStyle = h.col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, TAU); ctx.stroke();
        ctx.globalAlpha = .28; ctx.fillStyle = h.col; ctx.beginPath(); ctx.arc(h.x, h.y, max(1, h.r * pr), 0, TAU); ctx.fill();
        if (h.spr && CB.has(h.spr)) { CB.draw(ctx, h.spr, (rt * 12) | 0, h.x, h.y - (1 - pr) * (1 - pr) * 140 + 6, { alpha: .6 + .4 * pr }); }
      } else {
        var af = h.mode === 1 ? .38 + .12 * sin(rt * 18) : max(0, 1 - (h.t - h.warn) / max(.05, h.dur)) * .6;
        ctx.globalAlpha = af; ctx.fillStyle = h.col; ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, TAU); ctx.fill();
        if (h.mode === 1 && CB.has('x_fuego') && h.dmg > 0) CB.draw(ctx, 'x_fuego', (rt * 14 + i) | 0, h.x, h.y + 4, { alpha: .9 });
      }
    } else {
      ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.ang);
      if (warn) {
        var w = h.w * (.25 + .75 * pr);
        ctx.globalAlpha = .12 + .06 * sin(rt * 14); ctx.fillStyle = h.col; ctx.fillRect(0, -h.w / 2, h.len, h.w);
        ctx.globalAlpha = .7; ctx.strokeStyle = h.col; ctx.lineWidth = 1; ctx.strokeRect(0, -h.w / 2, h.len, h.w);
        ctx.globalAlpha = .35; ctx.fillRect(0, -w / 2, h.len, w);
      } else {
        var fl = h.mode === 1 ? 1 : max(0, 1 - (h.t - h.warn) / max(.05, h.dur));
        ctx.globalAlpha = .75 * fl; ctx.fillStyle = h.col; ctx.fillRect(0, -h.w / 2, h.len, h.w);
        ctx.globalAlpha = .95 * fl; ctx.fillStyle = '#fff'; ctx.fillRect(0, -h.w * .18, h.len, h.w * .36);
      }
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
}

/* ------------------------------------------------------------ crear enemigos */
function newEnemy() {
  return { id: '', def: null, x: 0, y: 0, vx: 0, vy: 0, r: 8, hp: 1, maxHp: 1, dmg: 1, speed: 1, elite: false, boss: false, dead: false, flip: false, anim: 0, flash: 0, kx: 0, ky: 0,
    st: { burn: 0, slow: 0, stun: 0, poison: 0 }, xp: 1, scale: 1, bd: 0, pk: 0, pd: 0, dotT: 0, dotAcc: 0, ls: '', numT: 0, nacc: 0, cd: 1, wu: 0, wuMax: 1, state: 0, ts: 0, dx: 1, dy: 0, kbRes: 1,
    fly: false, alpha: 1, inv: 0, contact: 0, ph: 0, noSplit: false, gen: 0, minion: false, coinMul: 1, h: 20, exploded: false, noSep: false, mini: false, final: false, ph2: false,
    prof: null, pat: null, pats: null, lastPat: '', q0: 0, q1: 0, q2: 0, q3: 0, q4: 0, cm: 1, hop: 0, cdMul: 1, spdMul: 1 };
}
CB.spawnEnemy = function (id, x, y, o) {
  var R = CB.run, def = BYID[id]; if (!R || !def) return null;
  o = o || EMPTY;
  var e = POOL.pop() || newEnemy();
  var m = R.dir ? R.dir.m : R.t / 60, sc = o.scale || 1, hpm = o.hpMul || 1, xm = 1, dm = 1;
  if (o.elite) { hpm *= 6 + m * .4; if (sc < 1.35) sc = 1.35; dm = 1.35; xm = 5; }
  e.id = id; e.def = def; e.x = x; e.y = y; e.vx = e.vy = e.kx = e.ky = 0;
  e.scale = sc; e.r = def.r * sc;
  e.maxHp = e.hp = o.hpAbs || def.hp * CB.CURVE.hp(m) * R.worldDef.hp * R.diffDef.hp * (1 + R.stats.curse * .5) * hpm;
  e.dmg = def.dmg * CB.CURVE.dmg(m) * R.worldDef.dmg * R.diffDef.dmg * dm * (o.dmgMul || 1);
  e.speed = def.speed * (1 + R.stats.curse * .3) * (o.speedMul || 1) * (o.elite ? .92 : 1) * (.9 + random() * .22);
  e.xp = def.xp * (1 + .12 * R.worldIdx) * xm * (o.xpMul === undefined ? 1 : o.xpMul) * (sc > 1 ? sc : 1);
  e.elite = !!o.elite; e.boss = false; e.dead = false; e.flash = 0; e.anim = random() * 6; e.flip = false;
  e.st.burn = e.st.slow = e.st.stun = e.st.poison = 0; e.bd = e.pk = e.pd = e.dotT = e.dotAcc = 0; e.ls = ''; e.numT = 0; e.nacc = 0;
  e.cd = rnd(.5, 2.5); e.wu = 0; e.state = 0; e.ts = 0; e.kbRes = (def.ai === 'tank' ? .3 : 1) * (o.elite ? .5 : 1); e.fly = !!def.fly || def.ai === 'fly' || def.ai === 'ghost';
  e.alpha = 1; e.inv = 0; e.contact = .3; e.ph = random() * TAU; e.noSplit = !!o.noSplit; e.gen = o.gen || 0; e.minion = !!o.minion; e.coinMul = o.minion ? .2 : 1; e.exploded = false;
  e.noSep = false; e.mini = false; e.final = false; e.ph2 = false; e.prof = null; e.pat = null; e.hop = 0; e.cm = 1;
  var fr = CB.frames('e_' + id); e.h = (fr.miss ? def.r * 3 : fr[0][4]) * sc;
  if (def.ai === 'blink' || def.ai === 'summon' || def.ai === 'charge') e.cd = rnd(1.5, 3.5);
  R.enemies.push(e);
  return e;
};
CB.spawnRing = function (id, n, r, o) {
  var R = CB.run, p = R.p, last = null;
  for (var i = 0; i < n; i++) { var a = TAU * i / n; last = CB.spawnEnemy(id, p.x + cos(a) * r, p.y + sin(a) * r, o); }
  return last;
};
CB.spawnWave = function (id, n, x, y, spread, o) {
  for (var i = 0; i < n; i++) { var a = random() * TAU, d = sqrt(random()) * (spread || 40); CB.spawnEnemy(id, x + cos(a) * d, y + sin(a) * d, o); }
};

/* ------------------------------------------------------------ IA basica */
function steer(e, dx, dy, d, spd, dt, k) {
  var f = min(1, dt * (k || 5)), s = spd / (d || 1);
  e.vx += (dx * s - e.vx) * f; e.vy += (dy * s - e.vy) * f;
}
function stop(e, dt, k) { var f = min(1, dt * (k || 8)); e.vx -= e.vx * f; e.vy -= e.vy * f; }
function minionCount(R) { var n = 0, a = R.enemies; for (var i = 0; i < a.length; i++) if (a[i].minion && !a[i].dead) n++; return n; }

function aiUpdate(e, dt, R, p, sp) {
  var def = e.def, ai = def.ai, tx = p.x, ty = p.y;
  var rc = R.reactor;
  if (rc && rc.hp > 0) { var rdx = p.x - e.x, rdy = p.y - e.y; if (rdx * rdx + rdy * rdy > 100 * 100) { tx = rc.x; ty = rc.y; } }
  var dx = tx - e.x, dy = ty - e.y, d = sqrt(dx * dx + dy * dy) || 1, t = R.t;
  if (abs(dx) > 2) e.flip = dx < 0;
  e.ts += dt;
  var px = -dy / d, py = dx / d;
  switch (ai) {
    case 'chase': {
      var w = sin(t * 2 + e.ph) * .3; steer(e, dx + px * d * w, dy + py * d * w, d, sp, dt); break;
    }
    case 'fast': {
      e.cd -= dt;
      if (e.state === 0) {
        var w2 = sin(t * 5 + e.ph) * .5; steer(e, dx + px * d * w2, dy + py * d * w2, d, sp, dt, 7);
        if (e.cd <= 0 && d < 150) { e.state = 1; e.ts = 0; e.wu = e.wuMax = .22; e.dx = dx / d; e.dy = dy / d; }
      } else if (e.state === 1) { stop(e, dt, 14); e.wu -= dt; if (e.wu <= 0) { e.state = 2; e.ts = 0; } }
      else { e.vx = e.dx * sp * 2.1; e.vy = e.dy * sp * 2.1; if (e.ts > .38) { e.state = 0; e.cd = rnd(2.2, 3.6); } }
      break;
    }
    case 'tank': {
      if (e.state === 0) {
        steer(e, dx, dy, d, sp, dt, 3); e.cd -= dt;
        if (e.cd <= 0 && d < 75) {
          e.state = 1; e.wu = e.wuMax = .8; CB.hazard({ k: 'c', x: e.x, y: e.y + e.r * .5, r: 36 + e.r, warn: .8, dur: .3, dmg: e.dmg * 1.1, col: '#ff5a3a', follow: e, oy: e.r * .5 });
        }
      } else { stop(e, dt, 10); e.wu -= dt; if (e.wu <= 0) { e.state = 0; e.cd = rnd(5, 8); fx.shake(3); } }
      break;
    }
    case 'shoot': {
      var sh = SHOTS[def.shot] || SHOTS.bala;
      if (e.state === 0) {
        var want = sh.range;
        if (d > want + 22) steer(e, dx, dy, d, sp, dt, 4);
        else if (d < want - 38) steer(e, -dx, -dy, d, sp * .7, dt, 4);
        else steer(e, px * (e.ph < 3 ? 1 : -1), py * (e.ph < 3 ? 1 : -1), 1, sp * .45, dt, 3);
        e.cd -= dt;
        if (e.cd <= 0 && d < 240) {
          e.state = 1; e.wu = e.wuMax = sh.wu; e.dx = dx / d; e.dy = dy / d;
          if (sh.aim) CB.hazard({ k: 'l', x: e.x, y: e.y, ang: atan2(dy, dx), len: 280, w: 5, warn: sh.wu, dur: .05, col: '#ff2a5a', quiet: true });
        }
      } else {
        stop(e, dt, 9); e.wu -= dt;
        if (e.wu <= 0) {
          e.state = 0; e.cd = sh.cd * rnd(.85, 1.2);
          var ang = sh.aim ? atan2(e.dy, e.dx) : atan2(p.y - e.y, p.x - e.x), n = sh.n, dmg = e.dmg * sh.dm;
          for (var i = 0; i < n; i++) CB.eshot(e.x, e.y - e.r * .4, ang + (n > 1 ? (i - (n - 1) / 2) * sh.spread : 0), sh.spd, dmg, def.shot || 'bala', { r: sh.r, eff: sh.eff, home: sh.home, life: sh.life });
        }
      }
      break;
    }
    case 'explode': {
      if (e.state === 0) {
        steer(e, dx, dy, d, sp, dt);
        if (d < e.r + p.r + 20) { e.state = 1; e.wu = e.wuMax = .75; CB.hazard({ k: 'c', x: e.x, y: e.y, r: 40, warn: .75, dur: .05, dmg: 0, col: '#ff7a1a', follow: e, quiet: true }); }
      } else {
        steer(e, dx, dy, d, sp * .25, dt); e.wu -= dt;
        if (e.wu <= 0 && !e.exploded) { e.exploded = true; CB.explode(e.x, e.y, 40, e.dmg * 1.4, { enemy: true }); CB.killEnemy(e, { src: 'auto' }); }
      }
      break;
    }
    case 'charge': {
      if (e.state === 0) {
        steer(e, dx, dy, d, sp, dt); e.cd -= dt;
        if (e.cd <= 0 && d < 170 && d > 50) { e.state = 1; e.wu = e.wuMax = .65; e.dx = dx / d; e.dy = dy / d; CB.hazard({ k: 'l', x: e.x, y: e.y, ang: atan2(dy, dx), len: 190, w: e.r * 1.6, warn: .65, dur: .05, col: '#ff3a3a', quiet: true }); }
      } else if (e.state === 1) { stop(e, dt, 12); e.wu -= dt; if (e.wu <= 0) { e.state = 2; e.ts = 0; } }
      else if (e.state === 2) {
        e.vx = e.dx * sp * 4; e.vy = e.dy * sp * 4; e.cm = 1.3; if (e.ts > .45) { e.state = 3; e.ts = 0; e.cm = 1; }
        if (R.frameN % 3 === 0) fx.sprite('x_polvo', e.x, e.y + e.r * .6, { fps: 14, under: true, scale: .7 });
      } else { stop(e, dt, 6); if (e.ts > .6) { e.state = 0; e.cd = rnd(2.5, 4); } }
      break;
    }
    case 'fly': {
      var w3 = sin(t * 4 + e.ph) * 1.1, w4 = cos(t * 2.3 + e.ph) * .4;
      steer(e, dx + px * d * w3 + dx * w4, dy + py * d * w3 + dy * w4, d, sp, dt, 4); break;
    }
    case 'split': { steer(e, dx, dy, d, sp * (1 + .15 * sin(t * 3 + e.ph)), dt); break; }
    case 'summon': {
      if (e.state === 0) {
        if (d > 170) steer(e, dx, dy, d, sp, dt); else if (d < 110) steer(e, -dx, -dy, d, sp, dt); else stop(e, dt, 4);
        e.cd -= dt;
        if (e.cd <= 0 && R.enemies.length < 260 && minionCount(R) < 22) { e.state = 1; e.wu = e.wuMax = .9; CB.hazard({ k: 'c', x: e.x, y: e.y, r: 30, warn: .9, dur: .05, col: '#9a4ae8', follow: e, quiet: true }); }
        else if (e.cd <= 0) e.cd = 2;
      } else {
        stop(e, dt, 8); e.wu -= dt;
        if (e.wu <= 0) {
          e.state = 0; e.cd = rnd(4.5, 6.5);
          for (var k = 0; k < 3; k++) { var a = TAU * k / 3 + random(); var ms = CB.spawnEnemy('esqueleto', e.x + cos(a) * 24, e.y + sin(a) * 24, { minion: true, hpMul: .55 }); if (ms) fx.sprite('x_polvo', ms.x, ms.y + 4, { fps: 14, under: true }); }
        }
      }
      break;
    }
    case 'blink': {
      if (e.state === 0) {
        steer(e, dx, dy, d, sp, dt); e.cd -= dt;
        if (e.cd <= 0 && d > 70) { e.state = 1; e.wu = e.wuMax = .5; }
      } else {
        stop(e, dt, 10); e.wu -= dt;
        if (e.wu <= 0) {
          fx.sprite('x_polvo', e.x, e.y + 4, { fps: 14 });
          var a2 = random() * TAU, rr = 48; e.x = p.x + cos(a2) * rr; e.y = p.y + sin(a2) * rr;
          fx.sprite('x_portal', e.x, e.y + 4, { fps: 16, scale: .5 }); e.state = 0; e.cd = rnd(3, 4.6); e.contact = max(e.contact, .35);
        }
      }
      break;
    }
    case 'ghost': {
      var s2 = sp * (.8 + .5 * sin(t * 1.5 + e.ph)); e.alpha = .6 + .3 * sin(t * 3 + e.ph);
      steer(e, dx + px * d * .35 * sin(t + e.ph), dy + py * d * .35 * sin(t + e.ph), d, s2, dt, 3); break;
    }
    default: steer(e, dx, dy, d, sp, dt);
  }
}

/* ------------------------------------------------------------ JEFES */
var PD = {
  cd: 3, shot: 'jefe', col: '#d8383a',
  radial: { n: 14, spd: 105, rings: 1, warnR: 56 }, burst: { n: 5, spread: .5, v: 3, spd: 140, heads: 1 }, charge: { spd: 300, t: .95, warn: .9 },
  slam: { r: 62, n: 2, warn: .85 }, summon: { id: null, n: 6 }, spiral: { arms: 2, dur: 3.6, rate: .09, spd: 86 }, meteor: { n: 8, r: 34 },
  laser: { w: 16, sweep: .55, len: 520 }, trail: { spd: 190, t: 2.6, r: 18 }, teleport: { r: 56 }
};
var PROF = {
  devorador: { cd: 2.7, shot: 'fuego', col: '#ff8a2a', charge: { spd: 340, t: 1.1, warn: .85 }, burst: { n: 3, spread: .3, v: 4, spd: 170, heads: 2 }, summon: { id: 'perro', n: 6 } },
  alcalde: { cd: 3, shot: 'jefe', slam: { r: 70, n: 3, warn: .85 }, summon: { id: 'punk', n: 8 }, radial: { n: 12, spd: 100, rings: 2, warnR: 60 } },
  raiz: { cd: 3.4, shot: 'espora', col: '#8ad850', radial: { n: 20, spd: 78, rings: 2, warnR: 66 }, slam: { r: 82, n: 2, warn: .95 }, summon: { id: 'arana', n: 8 } },
  hidra: { cd: 2.6, shot: 'veneno', col: '#7ad040', burst: { n: 3, spread: .45, v: 5, spd: 130, heads: 3 }, spiral: { arms: 3, dur: 4, rate: .1, spd: 82 }, trail: { spd: 170, t: 2.8, r: 20 } },
  coloso: { cd: 3.1, shot: 'hielo', col: '#7ad8ff', slam: { r: 78, n: 3, warn: .9 }, radial: { n: 18, spd: 108, rings: 2, warnR: 62 }, charge: { spd: 280, t: 1, warn: 1 } },
  triturador: { cd: 2.6, shot: 'bala', col: '#c0c8d8', charge: { spd: 330, t: 1, warn: .85 }, laser: { w: 20, sweep: .38, len: 520 }, summon: { id: 'chatarra', n: 5 } },
  magma: { cd: 2.6, shot: 'fuego', col: '#ff5a20', meteor: { n: 12, r: 40 }, radial: { n: 16, spd: 112, rings: 2, warnR: 62 }, trail: { spd: 200, t: 2.6, r: 22 } },
  kaiju: { cd: 2.5, shot: 'laser', col: '#ff4fd8', laser: { w: 22, sweep: .8, len: 620 }, slam: { r: 80, n: 3, warn: .85 }, spiral: { arms: 3, dur: 3.6, rate: .085, spd: 95 } },
  parca: { cd: 2.2, shot: 'vacio', col: '#b080ff', teleport: { r: 62 }, summon: { id: 'esqueleto', n: 8 }, spiral: { arms: 3, dur: 3.4, rate: .09, spd: 98 } },
  vacio: { cd: 2.0, shot: 'vacio', col: '#c8a8ff', spiral: { arms: 4, dur: 5, rate: .09, spd: 92 }, laser: { w: 24, sweep: 1, len: 640 }, teleport: { r: 66 }, meteor: { n: 12, r: 38 } }
};
function profFor(id) {
  var o = PROF[id] || {}, r = {}, k;
  for (k in PD) { var v = PD[k]; if (v && typeof v === 'object') { r[k] = {}; var j; for (j in v) r[k][j] = v[j]; if (o[k]) for (j in o[k]) r[k][j] = o[k][j]; } else r[k] = o[k] !== undefined ? o[k] : v; }
  return r;
}
function bossShot(b, ang, spd, dmgMul, ox, oy) {
  return CB.eshot(b.x + (ox || 0), b.y + (oy || 0) - b.r * .3, ang, spd, b.dmg * (dmgMul || .55), b.prof.shot, { r: 5, boss: true, size: 1.2, life: 6 });
}
function pAngle(b, p) { return atan2(p.y - b.y, p.x - b.x); }

var PATS = {
  radial: {
    start: function (b, R, p) { b.q0 = 0; b.q1 = 0; CB.hazard({ k: 'c', x: b.x, y: b.y, r: b.prof.radial.warnR, warn: .75, dur: .05, col: b.prof.col, follow: b, quiet: true }); },
    update: function (b, dt, R, p) {
      var rp = b.prof.radial; b.q0 += dt; stop(b, dt, 5);
      while (b.q1 < rp.rings && b.q0 >= .75 + b.q1 * .45) {
        var n = rp.n + (b.ph2 ? 4 : 0), off = b.q1 * TAU / n / 2 + rnd(0, .2);
        for (var i = 0; i < n; i++) bossShot(b, off + TAU * i / n, rp.spd + b.q1 * 12, .55);
        fx.ring(b.x, b.y, 40, b.prof.col); fx.shake(3); b.q1++;
      }
      return b.q0 > .75 + rp.rings * .45 + .2;
    }
  },
  burst: {
    start: function (b, R, p) { b.q0 = 0; b.q1 = 0; b.q2 = pAngle(b, p); CB.hazard({ k: 'l', x: b.x, y: b.y, ang: b.q2, len: 300, w: 12 + (b.prof.burst.heads - 1) * 14, warn: .65, dur: .05, col: '#ffb040', follow: b, quiet: true }); },
    update: function (b, dt, R, p) {
      var bp = b.prof.burst, V = bp.v + (b.ph2 ? 1 : 0); b.q0 += dt; stop(b, dt, 6);
      while (b.q1 < V && b.q0 >= .65 + b.q1 * .22) {
        var n = bp.n + (b.ph2 ? 2 : 0), ca = cos(b.q2 + 1.5708), sa = sin(b.q2 + 1.5708);
        for (var h = 0; h < bp.heads; h++) {
          var o = (h - (bp.heads - 1) / 2) * 24;
          for (var i = 0; i < n; i++) bossShot(b, b.q2 + (n > 1 ? (i - (n - 1) / 2) * bp.spread / (n - 1) * 2 : 0), bp.spd, .5, ca * o, sa * o);
        }
        fx.shake(1.5); b.q1++;
      }
      return b.q1 >= V && b.q0 > .65 + V * .22 + .3;
    }
  },
  charge: {
    start: function (b, R, p) {
      b.q0 = 0; b.q1 = 0; b.q3 = b.ph2 ? 2 : 1; b.q2 = pAngle(b, p); var cp = b.prof.charge;
      CB.hazard({ k: 'l', x: b.x, y: b.y, ang: b.q2, len: cp.spd * cp.t + 40, w: b.r * 1.5, warn: cp.warn, dur: .05, col: '#ff3a3a', follow: b, quiet: true });
    },
    update: function (b, dt, R, p) {
      var cp = b.prof.charge; b.q0 += dt;
      if (b.q1 === 0) { stop(b, dt, 8); if (b.q0 >= cp.warn) { b.q1 = 1; b.q0 = 0; fx.shake(3); } }
      else if (b.q1 === 1) {
        b.vx = cos(b.q2) * cp.spd; b.vy = sin(b.q2) * cp.spd; b.cm = 1.5;
        if (R.frameN % 2 === 0) fx.sprite('x_polvo', b.x, b.y + b.r * .7, { fps: 14, under: true, scale: 1.1 });
        if (b.q0 >= cp.t) { b.q1 = 2; b.q0 = 0; b.cm = 1; fx.shake(5); fx.ring(b.x, b.y, 50, '#ffffff'); }
      } else {
        stop(b, dt, 7);
        if (b.q0 >= .75) {
          b.q3--; if (b.q3 > 0) { b.q1 = 0; b.q0 = 0; b.q2 = pAngle(b, p); CB.hazard({ k: 'l', x: b.x, y: b.y, ang: b.q2, len: cp.spd * cp.t + 40, w: b.r * 1.5, warn: cp.warn * .8, dur: .05, col: '#ff3a3a', follow: b, quiet: true }); } else return true;
        }
      }
      return false;
    }
  },
  slam: {
    start: function (b, R, p) { b.q0 = 0; b.q1 = 0; b.q2 = .2; },
    update: function (b, dt, R, p) {
      var sp = b.prof.slam, n = sp.n + (b.ph2 ? 1 : 0); b.q0 += dt; stop(b, dt, 4);
      if (b.q1 < n && b.q0 >= b.q2) {
        CB.hazard({ k: 'c', x: p.x + p.vx * .35, y: p.y + p.vy * .35, r: sp.r, warn: sp.warn, dur: .3, dmg: b.dmg * 1.5, col: '#ff4a2a', edmg: 0, shots: b.ph2 ? 8 : 0, shotKind: b.prof.shot });
        b.hop = .35; b.q1++; b.q2 += .55;
      }
      return b.q1 >= n && b.q0 > b.q2 - .55 + sp.warn + .3;
    }
  },
  summon: {
    start: function (b, R, p) { b.q0 = 0; b.q1 = 0; CB.hazard({ k: 'c', x: b.x, y: b.y, r: b.r + 30, warn: .8, dur: .05, col: '#9a4ae8', follow: b, quiet: true }); },
    update: function (b, dt, R, p) {
      b.q0 += dt; stop(b, dt, 6);
      if (b.q1 === 0 && b.q0 >= .8) {
        b.q1 = 1; var sp = b.prof.summon, id = sp.id || BYWORLD[min(R.worldIdx, 9)][0].id, n = sp.n + (b.ph2 ? 3 : 0);
        if (R.enemies.length > 250 || minionCount(R) > 30) n = 2;
        for (var i = 0; i < n; i++) { var a = TAU * i / n + rnd(0, .4), m = CB.spawnEnemy(id, b.x + cos(a) * (b.r + 22), b.y + sin(a) * (b.r + 22), { minion: true, hpMul: .6 }); if (m) fx.sprite('x_polvo', m.x, m.y + 4, { fps: 14, under: true }); }
        fx.ring(b.x, b.y, b.r + 40, '#9a4ae8'); fx.shake(3);
      }
      return b.q0 > 1.3;
    }
  },
  spiral: {
    start: function (b, R, p) { b.q0 = 0; b.q1 = rnd(0, TAU); b.q2 = 0; b.q3 = random() < .5 ? 1 : -1; CB.hazard({ k: 'c', x: b.x, y: b.y, r: 64, warn: .7, dur: .05, col: b.prof.col, follow: b, quiet: true }); },
    update: function (b, dt, R, p) {
      var sp = b.prof.spiral, dur = sp.dur * (b.ph2 ? 1.3 : 1); b.q0 += dt; stop(b, dt, 6);
      if (b.q0 > .7) {
        b.q2 -= dt; var arms = sp.arms + (b.ph2 ? 1 : 0);
        if (b.ph2 && b.q0 > .7 + dur * .5 && b.q3 > 0 && b.q3 < 1.5) b.q3 = -1;
        while (b.q2 <= 0) {
          b.q2 += sp.rate; b.q1 += .21 * b.q3;
          for (var i = 0; i < arms; i++) bossShot(b, b.q1 + TAU * i / arms, sp.spd, .45);
        }
      }
      return b.q0 > .7 + dur;
    }
  },
  meteor: {
    start: function (b, R, p) { b.q0 = 0; b.q1 = 0; fx.ring(b.x, b.y, 60, '#ff7a20'); },
    update: function (b, dt, R, p) {
      var mp = b.prof.meteor, k = mp.n + (b.ph2 ? 4 : 0), gap = .14; b.q0 += dt; stop(b, dt, 4);
      while (b.q1 < k && b.q0 >= b.q1 * gap) {
        var x, y; if (b.q1 < 3) { x = p.x + p.vx * .8; y = p.y + p.vy * .8; } else { var a = random() * TAU, d = sqrt(random()) * 170; x = p.x + cos(a) * d; y = p.y + sin(a) * d; }
        CB.hazard({ k: 'c', x: x, y: y, r: mp.r, warn: 1, dur: .3, dmg: b.dmg * 1.4, col: '#ff6a1a', spr: 'z_meteoro', edmg: 40 * CB.CURVE.hp(R.dir ? R.dir.m : 0) });
        b.q1++;
      }
      return b.q0 > k * gap + 1.4;
    }
  },
  laser: {
    start: function (b, R, p) {
      b.q0 = 0; var lp = b.prof.laser, a = pAngle(b, p), sw = (random() < .5 ? 1 : -1) * lp.sweep * (b.ph2 ? 1.3 : 1);
      CB.hazard({ k: 'l', x: b.x, y: b.y, ang: a, len: lp.len, w: lp.w, warn: 1, dur: .95, dmg: b.dmg * .5, mode: 1, tick: .18, col: '#ff2a8a', rot: sw, follow: b, quiet: true });
      if (b.ph2) CB.hazard({ k: 'l', x: b.x, y: b.y, ang: a + M.PI, len: lp.len, w: lp.w, warn: 1, dur: .95, dmg: b.dmg * .5, mode: 1, tick: .18, col: '#ff2a8a', rot: sw, follow: b, quiet: true });
    },
    update: function (b, dt, R, p) { b.q0 += dt; stop(b, dt, 6); if (b.q0 > 1 && b.q0 < 1.1) fx.shake(3); return b.q0 > 2.3; }
  },
  trail: {
    start: function (b, R, p) { b.q0 = 0; b.q1 = 0; b.q2 = atan2(b.y - p.y, b.x - p.x); b.q3 = random() < .5 ? 1 : -1; },
    update: function (b, dt, R, p) {
      var tp = b.prof.trail; b.q0 += dt; b.q2 += b.q3 * (tp.spd / 125) * dt;
      var tx = p.x + cos(b.q2) * 125, ty = p.y + sin(b.q2) * 125, dx = tx - b.x, dy = ty - b.y, d = sqrt(dx * dx + dy * dy) || 1;
      steer(b, dx, dy, d, min(tp.spd * 1.1, d * 6), dt, 8);
      b.q1 -= dt;
      if (b.q1 <= 0) { b.q1 = .22; CB.hazard({ k: 'c', x: b.x, y: b.y + b.r * .4, r: tp.r, warn: .65, dur: 5, dmg: b.dmg * .3, mode: 1, tick: .35, col: b.prof.shot === 'veneno' ? '#7ad040' : '#ff7a20', quiet: true }); }
      return b.q0 > tp.t;
    }
  },
  teleport: {
    start: function (b, R, p) {
      b.q0 = 0; var a = random() * TAU, d = 75 + random() * 30; b.q1 = p.x + cos(a) * d; b.q2 = p.y + sin(a) * d;
      CB.hazard({ k: 'c', x: b.q1, y: b.q2, r: b.prof.teleport.r, warn: .85, dur: .3, dmg: b.dmg * 1.4, col: '#b060ff', shots: b.ph2 ? 10 : 0, shotKind: b.prof.shot });
    },
    update: function (b, dt, R, p) {
      b.q0 += dt; stop(b, dt, 8);
      if (b.q0 < .02) b.q4 = 0;
      if (b.q0 < .4) b.alpha = 1 - b.q0 / .4;
      else if (b.q0 < .85) b.alpha = 0;
      else if (b.q4 !== 1) { b.q4 = 1; b.x = b.q1; b.y = b.q2; b.alpha = 1; fx.sprite('x_portal', b.x, b.y, { fps: 16, scale: 1.2 }); fx.shake(4); }
      if (b.q0 >= 1.3) { b.q4 = 0; b.alpha = 1; return true; }
      return false;
    }
  }
};
CB.spawnBoss = function (idx, x, y, o) {
  var R = CB.run, def = CB.BOSSES[idx]; if (!R || !def) return null;
  o = o || EMPTY;
  if (x === undefined) { var rp = ringPos2(R, 40); x = rp[0]; y = rp[1]; }
  var e = POOL.pop() || newEnemy(), mini = !!o.mini, sc = mini ? .8 : 1;
  e.id = def.id; e.def = { id: def.id, name: def.name, ai: 'boss', speed: def.speed, r: def.r, xp: 0, col: PROF[def.id] ? (PROF[def.id].col || '#d8383a') : '#d8383a', world: idx };
  e.x = x; e.y = y; e.vx = e.vy = e.kx = e.ky = 0; e.scale = sc; e.r = def.r * sc;
  var hpScale = mini ? .9 : 2.5;
  e.maxHp = e.hp = def.hp * Math.pow(R.worldDef.hp, CB.BOSS_HP_POW || .5) * R.diffDef.hp * hpScale * (o.hpMul || 1);
  e.dmg = def.dmg * R.worldDef.dmg * R.diffDef.dmg * (mini ? .8 : 1) * (1 + .03 * (R.dir ? R.dir.m : 0));
  e.speed = def.speed * (mini ? 1.1 : 1); e.xp = (mini ? 30 : 90) * (1 + idx * .6) * (1 + .12 * R.worldIdx);
  e.elite = false; e.boss = true; e.dead = false; e.flash = 0; e.anim = 0; e.flip = false;
  e.st.burn = e.st.slow = e.st.stun = e.st.poison = 0; e.bd = e.pk = e.pd = e.dotT = e.dotAcc = 0; e.ls = ''; e.numT = 0; e.nacc = 0;
  e.cd = 1.8; e.wu = 0; e.state = 0; e.ts = 0; e.kbRes = 0; e.fly = true; e.alpha = 1; e.inv = 1.4; e.contact = 1; e.ph = random() * TAU; e.noSplit = true; e.minion = false; e.coinMul = 1; e.exploded = false;
  e.noSep = true; e.mini = mini; e.final = !!o.final; e.ph2 = false; e.prof = profFor(def.id); e.pat = null; e.pats = def.pats; e.lastPat = ''; e.cm = 1; e.hop = 0; e.q4 = 0; e.cdMul = 1; e.spdMul = 1;
  var fr = CB.frames('b_' + def.id); e.h = (fr.miss ? def.r * 3 : fr[0][4]) * sc;
  R.enemies.push(e);
  if (!R.boss || !mini) R.boss = e;
  fx.shake(8); fx.flash('#ffffff', .25); fx.text(x, y - e.h - 6, (mini ? 'Mini-jefe: ' : '') + def.name, '#ff6a5a');
  fx.ring(x, y, 90, '#d8383a'); fx.sprite('x_portal', x, y, { fps: 14, scale: 1.6 });
  R.slowT = max(R.slowT, .7);
  if (CB.sfx && !CB.silent) CB.sfx('boss');
  CB.emit('bossSpawn', e);
  return e;
};
function bossUpdate(b, dt, R, p) {
  var pr = b.prof, dx = p.x - b.x, dy = p.y - b.y, d = sqrt(dx * dx + dy * dy) || 1;
  if (!b.ph2 && !b.mini && b.hp < b.maxHp * .5) {
    b.ph2 = true; b.pat = null; b.cm = 1; b.cd = 1.3; b.alpha = 1; b.cdMul = .72; b.spdMul = 1.2;
    fx.shake(10); fx.flash('#d8383a', .3); fx.text(b.x, b.y - b.h - 8, '¡FURIA!', '#ff3a3a'); fx.ring(b.x, b.y, 120, '#d8383a'); fx.sprite('x_anillo', b.x, b.y, { fps: 12, scale: 2 });
    CB.hazard({ k: 'c', x: b.x, y: b.y, r: 80, warn: .8, dur: .3, dmg: b.dmg * 1.1, col: '#ff3a3a', follow: b, quiet: true });
    CB.emit('bossPhase', b);
  }
  b.anim += dt * 8; if (abs(dx) > 4) b.flip = dx < 0;
  if (b.hop > 0) b.hop -= dt;
  var sp = b.speed * b.spdMul * (b.st.slow > 0 ? .7 : 1);
  if (b.st.stun > 0) b.st.stun = 0;
  if (b.pat) {
    var done = PATS[b.pat].update(b, dt, R, p);
    if (done) { b.pat = null; b.cd = pr.cd * b.cdMul * (b.mini ? 1.35 : 1) * rnd(.85, 1.2); b.cm = 1; b.alpha = 1; }
  } else {
    var want = b.r + 55;
    if (d > want) steer(b, dx, dy, d, sp, dt, 3); else stop(b, dt, 4);
    b.cd -= dt;
    if (b.cd <= 0) {
      var list = b.pats, pick = list[floor(random() * list.length)];
      if (list.length > 1 && pick === b.lastPat) pick = list[(list.indexOf(pick) + 1) % list.length];
      if (b.mini && (pick === 'laser' || pick === 'teleport')) pick = list[0];
      b.lastPat = pick; b.pat = pick; PATS[pick].start(b, R, p);
    }
  }
}

/* ------------------------------------------------------------ actualizacion */
function update(dt) {
  var R = CB.run, p = R.p, en = R.enemies, i, e;
  var alive = 0;
  for (i = en.length - 1; i >= 0; i--) {
    e = en[i];
    if (e.dead) { en[i] = en[en.length - 1]; en.pop(); POOL.push(e); }
    else if (!e.boss) alive++;
  }
  R.alive = alive;
  var far2 = 560 * 560, esm = R.enemySpeedMul, cs = min(1, dt * 8), fr = R.frameN, over = R.over;
  for (i = 0; i < en.length; i++) {
    e = en[i]; if (e.dead) continue;
    CB.status(e, dt); if (e.dead) continue;
    var dx = p.x - e.x, dy = p.y - e.y, d2 = dx * dx + dy * dy;
    if (!e.boss && d2 > far2) { var rp = ringPos2(R, 10); e.x = rp[0]; e.y = rp[1]; e.kx = e.ky = 0; continue; }
    e.anim += dt * (e.boss ? 0 : 7 + e.speed * .04);
    if (over) { e.vx *= .9; e.vy *= .9; }
    else if (e.boss) bossUpdate(e, dt, R, p);
    else if (e.st.stun > 0) { stop(e, dt, 10); }
    else aiUpdate(e, dt, R, p, e.speed * esm * (e.st.slow > 0 ? (e.elite ? .65 : .5) : 1));
    /* integracion */
    e.x += (e.vx + e.kx) * dt; e.y += (e.vy + e.ky) * dt;
    if (e.kx !== 0 || e.ky !== 0) { var kd = 1 - cs; e.kx *= kd; e.ky *= kd; if (abs(e.kx) + abs(e.ky) < 2) e.kx = e.ky = 0; }
    /* separacion (mitad de frames) */
    if (!e.noSep && ((i + fr) & 1) === 0) {
      var sx = 0, sy = 0, cnt = 0;
      for (var oy = -1; oy <= 1; oy++) for (var ox = -1; ox <= 1; ox++) {
        var gi = CB.gridCell(e.x + ox * 32, e.y + oy * 32);
        while (gi >= 0) {
          var o = CB.gridAt(gi); gi = CB.gridNext(gi);
          if (o === e || o.dead) continue;
          var ax = e.x - o.x, ay = e.y - o.y, md = (e.r + o.r) * .95, dd = ax * ax + ay * ay;
          if (dd < md * md && dd > 0.0001) { var dl = sqrt(dd), f = (md - dl) / md * (o.boss ? 2 : 1); sx += ax / dl * f; sy += ay / dl * f; if (++cnt > 8) break; }
          else if (dd <= 0.0001) { sx += random() - .5; sy += random() - .5; }
        }
        if (cnt > 8) break;
      }
      if (cnt) { var sm = 170 * dt * 2; e.x += sx * sm; e.y += sy * sm; }
    }
    if (!e.fly && !e.boss && CB.world) CB.world.collide(e, e.r * .8);
    /* contacto con el jugador */
    if (e.contact > 0) e.contact -= dt;
    else if (!over) {
      var rr = e.r + p.r * .8; dx = p.x - e.x; dy = p.y - e.y;
      if (dx * dx + dy * dy < rr * rr) {
        var hit = CB.hurtPlayer(e.dmg * e.cm, e);
        e.contact = hit > 0 ? .75 : .2;
        if (hit > 0 && !e.boss) { var dl2 = sqrt(dx * dx + dy * dy) || 1; e.kx -= dx / dl2 * 80; e.ky -= dy / dl2 * 80; }
      }
    }
    if (R.reactor && R.reactor.hp > 0 && !e.fly) {
      var rc = R.reactor, rx = rc.x - e.x, ry = rc.y - e.y, rr2 = (rc.r || 24) + e.r;
      if (rx * rx + ry * ry < rr2 * rr2) { rc.hp -= e.dmg * .25 * dt; if (R.frameN % 8 === 0) fx.burst(e.x, e.y, '#ff8a2a', 2, 40); }
    }
  }
  updateShots(dt, R, p); updateHazards(dt, R, p);
  CB.buildGrid();
}

/* ------------------------------------------------------------ muerte */
function onDeath(e, o) {
  var R = CB.run;
  if (e.def.ai === 'split' && !e.noSplit && e.gen < 1) {
    for (var i = 0; i < 2; i++) { var a = random() * TAU; CB.spawnEnemy(e.id, e.x + cos(a) * 8, e.y + sin(a) * 8, { scale: e.scale * .7, hpAbs: e.maxHp * .4, noSplit: true, gen: e.gen + 1, xpMul: .4 }); }
  } else if (e.def.ai === 'explode' && !e.exploded) {
    e.exploded = true; CB.explode(e.x, e.y, 30, e.dmg * .8, { enemy: true });
  }
}

/* ------------------------------------------------------------ dibujo */
var BANG = null;
function drawBang(ctx, x, y) {
  ctx.fillStyle = '#14101c'; ctx.fillRect(x - 2, y - 1, 5, 9); ctx.fillStyle = '#ffd84a'; ctx.fillRect(x - 1, y, 3, 5); ctx.fillRect(x - 1, y + 6, 3, 2);
}
function draw(ctx, e) {
  var R = CB.run, rt = R.rt, yb = e.y + e.r * .7, i;
  var white = e.flash > 0, y = yb, o;
  if (e.boss) {
    var atk = !!e.pat, nm = atk ? 'b_' + e.id + '_atk' : 'b_' + e.id, fr = atk ? (rt * 10) | 0 : e.anim | 0;
    if (e.hop > 0) y -= sin((1 - e.hop / .35) * M.PI) * 22;
    if (e.ph2 && ((rt * 5) | 0) % 3 === 0) white = white || false;
    if (e.ph2) { ctx.globalAlpha = .35 + .2 * sin(rt * 8); ctx.strokeStyle = '#ff3a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(e.x, yb + 2, e.r * 1.2, e.r * .5, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
    if (e.inv > 0 && ((rt * 16) | 0) & 1) white = true;
    o = { flip: e.flip, white: white, alpha: e.alpha, scale: e.scale !== 1 ? e.scale : undefined };
    if (!CB.has(nm) && atk) nm = 'b_' + e.id;
    if (e.alpha > .02) CB.draw(ctx, nm, fr, e.x, y, o);
    if (e.mini) hpBar(ctx, e, y - e.h - 4, 34);
    return;
  }
  var d = e.def;
  if (e.elite) {
    ctx.globalAlpha = .55 + .25 * sin(rt * 6); ctx.strokeStyle = '#f6c945'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(e.x, yb + 1, e.r * 1.25, e.r * .55, 0, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
  }
  if (e.fly) y -= 7 + sin(rt * 5 + e.ph) * 2;
  if (e.wu > 0 && ((rt * 14) | 0) & 1) white = true;
  var al = e.alpha;
  o = { flip: e.flip, white: white, alpha: al !== 1 ? al : undefined, scale: e.scale !== 1 ? e.scale : undefined };
  if (e.state === 1 && d.ai === 'fast') o.sx = e.scale * 1.15;
  CB.draw(ctx, 'e_' + e.id, e.anim | 0, e.x, y, o);
  var st = e.st;
  if (st.slow > 0) { ctx.fillStyle = '#7ad8ff'; ctx.globalAlpha = .8; ctx.fillRect(round(e.x - e.r * .5), round(yb - 1), 2, 2); ctx.fillRect(round(e.x + e.r * .3), round(yb - 3), 2, 2); ctx.globalAlpha = 1; }
  if (st.poison > 0) { ctx.fillStyle = '#9af040'; ctx.fillRect(round(e.x - 2 + sin(rt * 6) * 3), round(y - e.h * .6 - ((rt * 12) & 7)), 2, 2); }
  if (st.stun > 0) { ctx.fillStyle = '#ffe85a'; for (i = 0; i < 3; i++) { var a = rt * 8 + i * 2.1; ctx.fillRect(round(e.x + cos(a) * 7), round(y - e.h + 2 + sin(a) * 2), 2, 2); } }
  if (e.wu > 0 && e.state === 1) drawBang(ctx, round(e.x), round(y - e.h - 8));
  if (e.elite) hpBar(ctx, e, y - e.h - 4, 22);
}
function hpBar(ctx, e, y, w) {
  var f = max(0, e.hp / e.maxHp), x = round(e.x - w / 2); y = round(y);
  ctx.fillStyle = '#14101c'; ctx.fillRect(x - 1, y - 1, w + 2, 5); ctx.fillStyle = '#4a1418'; ctx.fillRect(x, y, w, 3);
  ctx.fillStyle = e.elite ? '#f6c945' : '#d8383a'; ctx.fillRect(x, y, round(w * f), 3);
}

/* ------------------------------------------------------------ director */
var AIW = { chase: 10, fast: 7, shoot: 4, explode: 3, tank: 2.5, charge: 3, fly: 4, split: 4, summon: 1.2, blink: 3, ghost: 3 };
var AIM = { chase: 0, fast: .3, shoot: 1.2, explode: 1.5, tank: 2.2, charge: 1, fly: .6, split: 1, summon: 3.5, blink: 2, ghost: 1.5 };
var FINAL_MODES = { historia: 1, diario: 1, caos: 1, cristal: 1 };
function pickDef(R, m) {
  var w = R.worldIdx, list = BYWORLD[w], pool = list;
  if (w > 0 && random() < .24) { var pw = random() < .6 ? w - 1 : floor(random() * w); pool = BYWORLD[pw]; }
  var tot = 0, i, d;
  for (i = 0; i < pool.length; i++) { d = pool[i]; if (m >= AIM[d.ai]) tot += AIW[d.ai]; }
  if (tot <= 0) return pool[0];
  var r = random() * tot;
  for (i = 0; i < pool.length; i++) { d = pool[i]; if (m < AIM[d.ai]) continue; r -= AIW[d.ai]; if (r <= 0) return d; }
  return pool[0];
}
function roleDef(R, ais) {
  var w = R.worldIdx, k, i;
  for (k = w; k >= 0; k--) { var l = BYWORLD[k]; for (i = 0; i < l.length; i++) if (ais.indexOf(l[i].ai) >= 0) return l[i]; }
  return BYWORLD[w][0];
}
function announce(R, txt, col) { fx.text(R.p.x, R.p.y - 46, txt, col || '#ffd84a'); }
function spawnOne(R, m) {
  var rp = ringPos2(R);
  if (R.onlyElites) { CB.spawnEnemy(roleDef(R, ['tank', 'chase', 'shoot']).id, rp[0], rp[1], { elite: true, hpMul: .7 }); return; }
  var d = pickDef(R, m); CB.spawnEnemy(d.id, rp[0], rp[1]);
}
function doWave(R, m, n) {
  var p = R.p, dg = sqrt(CB.VW * CB.VW + CB.VH * CB.VH) / 2 + 40, i, a, d;
  var kind = R.dir.waveN++ % 5;
  if (kind === 0) {
    d = roleDef(R, ['chase', 'fast']); var cnt = min(44, 18 + floor(m * 3)); announce(R, '¡CERCO!', '#ff6a5a');
    CB.spawnRing(d.id, cnt, dg + 20, { hpMul: .9 });
  } else if (kind === 1) {
    d = roleDef(R, ['fast', 'fly']); var c2 = min(40, 16 + floor(m * 3)); a = random() * TAU; announce(R, '¡ENJAMBRE!', '#ffb040');
    CB.spawnWave(d.id, c2, p.x + cos(a) * (dg + 30), p.y + sin(a) * (dg + 30), 38);
  } else if (kind === 2) {
    d = roleDef(R, ['chase']); var c3 = min(30, 12 + floor(m * 2)); a = random() * TAU; announce(R, '¡COLUMNA!', '#ffd84a');
    var px = -sin(a), py = cos(a), cx = p.x + cos(a) * (dg + 20), cy = p.y + sin(a) * (dg + 20);
    for (i = 0; i < c3; i++) { var o = (i - (c3 - 1) / 2) * 11; CB.spawnEnemy(d.id, cx + px * o + (i % 2) * 8 * cos(a), cy + py * o + (i % 2) * 8 * sin(a)); }
  } else if (kind === 3) {
    d = roleDef(R, ['fast', 'chase', 'charge']); var c4 = min(20, 8 + floor(m * 1.5)); a = random() * TAU; announce(R, '¡PINZA!', '#ff6a5a');
    CB.spawnWave(d.id, c4, p.x + cos(a) * (dg + 30), p.y + sin(a) * (dg + 30), 34); CB.spawnWave(d.id, c4, p.x - cos(a) * (dg + 30), p.y - sin(a) * (dg + 30), 34);
  } else {
    d = roleDef(R, ['tank']); var t = min(8, 2 + floor(m / 2)); a = random() * TAU; announce(R, '¡BRUTOS!', '#ff9a3a');
    CB.spawnWave(d.id, t, p.x + cos(a) * (dg + 30), p.y + sin(a) * (dg + 30), 50); CB.spawnWave(roleDef(R, ['chase']).id, 14, p.x + cos(a) * (dg + 50), p.y + sin(a) * (dg + 50), 50);
  }
}
function doElite(R, m) {
  var d = roleDef(R, random() < .5 ? ['tank'] : ['charge', 'shoot', 'blink', 'tank']), rp = ringPos2(R, 20);
  var e = CB.spawnEnemy(d.id, rp[0], rp[1], { elite: true });
  announce(R, '¡ÉLITE!', '#f6c945'); fx.ring(rp[0], rp[1], 40, '#f6c945'); return e;
}
CB.director = {
  init: function (R) {
    var md = R.modeDef, fb = FINAL_MODES[md.id] && md.dur > 0, mc = CB.modes && CB.modes[md.id];
    if (mc && mc.finalBoss !== undefined) fb = !!mc.finalBoss && md.dur > 0;
    R.alive = 0;
    R.dir = { m: 0, acc: 0, waveN: 0, nextWave: 40, nextElite: CB.CURVE.eliteEvery, mid: [false, false, false], finalAt: fb ? max(120, md.dur - 120) : -1, finalDone: false, bossN: 0, nextBoss: 300, mscale: (md.dur > 0 && md.dur < 720) ? 720 / md.dur : 1 };
  },
  update: function (dt) {
    var R = CB.run, d = R.dir; if (!d) return;
    var t = R.t, md = R.modeDef, ms = d.mscale, m = t / 60 * ms, i;
    d.m = m;
    var boss = R.boss && !R.boss.dead, dur = md.dur;
    var finishing = dur > 0 && t >= dur && d.finalAt < 0;
    var target = CB.CURVE.alive(m) * (1 + R.stats.curse) * R.spawnMul * (boss ? .5 : 1), rate = CB.CURVE.spawnPerSec(m) * (1 + R.stats.curse) * R.spawnMul * (boss ? .6 : 1) * (R.onlyElites ? .06 : 1);
    if (!finishing) {
      d.acc += rate * dt; var loops = 0;
      while (d.acc >= 1 && loops++ < 10) { d.acc -= 1; if (R.alive < target && R.enemies.length < 280) { spawnOne(R, m); R.alive++; } else { if (d.acc > 3) d.acc = 3; break; } }
      if (t >= d.nextWave) { d.nextWave += 60; if (!boss) doWave(R, m); }
      if (t >= d.nextElite) { d.nextElite += CB.CURVE.eliteEvery; if (!boss) doElite(R, m); }
    }
    var mids = CB.CURVE.midboss;
    for (i = 0; i < mids.length; i++) if (!d.mid[i] && t >= mids[i] / ms && (dur === 0 || t < dur - 130 || d.finalAt < 0 || true) && (d.finalAt < 0 || mids[i] / ms < d.finalAt - 20)) {
      d.mid[i] = true; var bi = R.worldIdx > 0 ? floor(random() * R.worldIdx) : 0; if (R.worldIdx > 2 && random() < .5) bi = R.worldIdx - 1;
      var b = CB.spawnBoss(bi, undefined, undefined, { mini: true, hpMul: 1 + i * .25 }); if (b) { b.xp *= 1; }
    }
    if (d.finalAt >= 0 && !d.finalDone && t >= d.finalAt) {
      d.finalDone = true; CB.spawnBoss(R.worldIdx, undefined, undefined, { final: true });
    }
    if (md.id === 'sinfin' && t >= d.nextBoss) {
      d.nextBoss += 300; d.bossN++; var idx = (R.worldIdx + d.bossN - 1) % 10;
      CB.spawnBoss(idx, undefined, undefined, { hpMul: 1 + .4 * d.bossN });
    }
  }
};

CB.enemies = {
  update: update, draw: draw, drawShots: drawShots, drawHazards: drawHazards, onDeath: onDeath,
  recycle: function (R) {
    var i; for (i = 0; i < R.enemies.length; i++) POOL.push(R.enemies[i]); R.enemies.length = 0;
    for (i = 0; i < R.eshots.length; i++) SPOOL.push(R.eshots[i]); R.eshots.length = 0;
    for (i = 0; i < R.hazards.length; i++) { R.hazards[i].follow = null; HPOOL.push(R.hazards[i]); } R.hazards.length = 0;
  },
  countAlive: function () { var R = CB.run, n = 0; for (var i = 0; i < R.enemies.length; i++) if (!R.enemies[i].dead) n++; return n; },
  SHOTS: SHOTS, PROF: PROF
};
})(window.CB);
