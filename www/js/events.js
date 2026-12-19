/* Car Blade: Horda · © 2026 SrBernuy (github.com/SrBernuy) · PolyForm Noncommercial 1.0.0, ver LICENSE */
/* EVENTOS ESPECIALES: 12 eventos con mecanica propia, flecha de objetivo, premios y planificador (~cada 75 s).
   API: CB.events.start(id) / update(dt) / draw(ctx,'under'|'over') / buy(i) / bless(id) / onPickup(k) */
(function (CB) {
'use strict';
const PI = Math.PI, TAU = PI * 2, cos = Math.cos, sin = Math.sin, sqrt = Math.sqrt, atan2 = Math.atan2, mn = Math.min, mx = Math.max, ab = Math.abs, rd = Math.random;
const EV = CB.events = CB.events || {};
let R = null, P = null, lastRun = null;
const DO = { rot: 0, sx: 1, sy: 1, alpha: 1, flip: false, white: false };
const hz = [], hzFree = [], fall = [], fallFree = [];
const DEFS = {}; CB.EVENTS.forEach(e => { DEFS[e.id] = e; });
const WEIGHT = { lluvia_oro: 10, eclipse: 8, estampida: 9, meteoritos: 9, suministros: 9, santuario: 8, luna_sangre: 6, checkpoints: 7, invasion: 7, tormenta: 8, mercader: 7, cofre_maldito: 6 };
const MIN_T = { luna_sangre: 100, cofre_maldito: 150, invasion: 120, mercader: 60, santuario: 70, estampida: 50 };

function fxSprite(n, x, y, o) { const f = CB.fx; if (f && f.sprite) f.sprite(n, x, y, o); }
function fxBurst(x, y, c, n, s) { const f = CB.fx; if (f && f.burst) f.burst(x, y, c, n, s); }
function fxText(x, y, t, c) { const f = CB.fx; if (f && f.text) f.text(x, y, t, c); }
function fxRing(x, y, r, c) { const f = CB.fx; if (f && f.ring) f.ring(x, y, r, c); }
function fxShake(p) { const f = CB.fx; if (f && f.shake) f.shake(p); }
function fxFlash(c, t) { const f = CB.fx; if (f && f.flash) f.flash(c, t); }
function fxBolt(a, b, c, d, col, w, t) { const f = CB.fx; if (f && f.bolt) f.bolt(a, b, c, d, col, w, t); }
function sfx(n, o) { if (CB.sfx) CB.sfx(n, o); }
function sync() { R = CB.run; P = R ? R.p : null; }
function spr(ctx, name, fr, x, y, sc, al) { DO.rot = 0; DO.sx = DO.sy = sc || 1; DO.alpha = al == null ? 1 : al; DO.flip = false; DO.white = false; CB.draw(ctx, name, fr, x, y, DO); }
function refresh() { if (CB.refreshStats) CB.refreshStats(); else if (CB.recalc) CB.recalc(); }
function hurtDmg(base) { return Math.round(base * R.worldDef.dmg * R.diffDef.dmg * (R.enemyDmgMul || 1)); }
function worldEnemies(wi) { const a = []; for (let i = 0; i < CB.ENEMIES.length; i++) if (CB.ENEMIES[i].world === wi) a.push(CB.ENEMIES[i]); return a.length ? a : [CB.ENEMIES[0]]; }
function blocked(x, y, r) { return CB.world && CB.world.blocked ? CB.world.blocked(x, y, r) : false; }
function ringPos(min, max, out) {
  for (let k = 0; k < 8; k++) { const a = rd() * TAU, d = min + rd() * (max - min), x = P.x + cos(a) * d, y = P.y + sin(a) * d; out.x = x; out.y = y; if (!blocked(x, y, 18)) return out; }
  return out;
}
const TMP = { x: 0, y: 0 };
function drop(type, x, y, v) { if (CB.drop) return CB.drop(type, x, y, v); return null; }

/* ---------- ciclo de vida ---------- */
function resetAll() { if (R) R.arrow = null; for (let i = 0; i < hz.length; i++) hzFree.push(hz[i]); hz.length = 0; for (let i = 0; i < fall.length; i++) fallFree.push(fall[i]); fall.length = 0; lastRun = R; }
EV.start = function (id) {
  sync(); if (!R || !P || !DEFS[id]) return null; if (lastRun !== R) resetAll();
  if (R.event) endEvent(true);
  const d = DEFS[id], rw = R.flags.events ? 2 : 1;
  const E = R.event = { id: id, t: 0, dur: d.dur, rw: rw, done: false, def: d, tx: 0, ty: 0, hasT: false, label: '', acc: 0, acc2: 0, n: 0, i: 0, stage: 0, prog: 0, saved: null };
  CB.emit('eventStart', E); CB.emit('toast', { icon: 'ev_' + id, title: d.name, txt: d.desc });
  fxText(P.x, P.y - 34, d.name, '#f6c945'); fxFlash('#f6c945', .12); sfx('event');
  const f = INIT[id]; if (f) f(E);
  return E;
};
function endEvent(silent) {
  const E = R.event; if (!E) return;
  const f = FIN[E.id]; if (f) f(E);
  R.event = null; R.arrow = null; CB.emit('eventEnd', E);
  const gap = (R.flags.events ? 75 / 1.3 : 75) * (.85 + rd() * .3); R.nextEvent = R.t + gap; R.lastEvent = E.id;
}
function pickEvent() {
  let tot = 0; const ws = [];
  for (const id in WEIGHT) { let w = WEIGHT[id]; if (R.t < (MIN_T[id] || 0)) w = 0; if (id === R.lastEvent) w = 0; if (id === R.last2Event) w *= .3; ws.push([id, w]); tot += w; }
  let r = rd() * tot; for (let i = 0; i < ws.length; i++) { r -= ws[i][1]; if (r <= 0) return ws[i][0]; }
  return 'lluvia_oro';
}
EV.update = function (dt) {
  sync(); if (!R || !P) return; if (lastRun !== R) resetAll();
  if (R.over) return;
  if (!R.nextEvent) R.nextEvent = 50 + rd() * 15;
  // peligros y objetos que caen
  updHz(dt); updFall(dt);
  const E = R.event;
  if (E) {
    E.t += dt; const f = UPD[E.id]; if (f) f(E, dt);
    if (E.hasT) { const a = R.arrow || (R.arrow = { x: 0, y: 0 }); a.x = E.tx; a.y = E.ty; } else R.arrow = null;
    if (E.done || E.t >= E.dur) endEvent();
  } else if (!R.noEvents && R.t >= R.nextEvent && R.t > 40 && !R.boss && !R.noAutoEvents) {
    const prev = R.lastEvent; R.last2Event = prev; EV.start(pickEvent());
  }
};

/* ---------- utilidades de objetivos ---------- */
function reward(E, coins, xpFrac, heal) {
  if (coins) { if (CB.addCoins) CB.addCoins(coins * E.rw, P.x, P.y - 8); }
  if (xpFrac && CB.gainXp) CB.gainXp(R.xpNext * xpFrac * E.rw);
  if (heal && CB.heal) CB.heal(R.stats.maxHp * heal);
}
function setTarget(E, x, y, label) { E.tx = x; E.ty = y; E.hasT = true; E.label = label || ''; }
function dist2P(x, y) { const dx = x - P.x, dy = y - P.y; return dx * dx + dy * dy; }

/* ---------- peligros temporizados (meteoros, rayos) ---------- */
function addHz(kind, x, y, warn, dmg, r) { const h = hzFree.pop() || {}; hz.push(h); h.kind = kind; h.x = x; h.y = y; h.t = 0; h.warn = warn; h.dmg = dmg; h.r = r; h.done = false; h.sx = (rd() - .5) * 120; return h; }
function updHz(dt) {
  for (let i = hz.length - 1; i >= 0; i--) {
    const h = hz[i]; h.t += dt;
    if (!h.done && h.t >= h.warn) {
      h.done = true;
      if (h.kind === 'met') { if (CB.explode) CB.explode(h.x, h.y, h.r, h.dmg, { src: 'meteoro', kb: 200 }); fxSprite('x_grieta', h.x, h.y, { under: true, fps: 8, life: 2 }); fxShake(3); hitPlayer(h, 14, 'meteoro'); }
      else { fxBolt(h.x + 6, h.y - 230, h.x, h.y, '#fff8a8', 3, .28); if (CB.explode) CB.explode(h.x, h.y, h.r, h.dmg, { src: 'rayo', elem: 'rayo', kb: 120 }); fxSprite('x_rayo', h.x, h.y, { fps: 14 }); fxFlash('#ffffee', .06); fxShake(3); hitPlayer(h, 20, 'rayo'); }
    }
    if (h.t >= h.warn + .3) { hz[i] = hz[hz.length - 1]; hz.pop(); hzFree.push(h); }
  }
}
function hitPlayer(h, base, src) { const dx = P.x - h.x, dy = P.y - h.y, rr = h.r + P.r; if (dx * dx + dy * dy < rr * rr && CB.hurtPlayer) CB.hurtPlayer(hurtDmg(base), src); }
function addFall(kind, x, y, dur, val) { const f = fallFree.pop() || {}; fall.push(f); f.kind = kind; f.x = x; f.y = y; f.t = 0; f.dur = dur; f.val = val; return f; }
function updFall(dt) {
  for (let i = fall.length - 1; i >= 0; i--) {
    const f = fall[i]; f.t += dt;
    if (f.t >= f.dur) { drop('coin', f.x, f.y, f.val); fxSprite('x_chispa', f.x, f.y, { fps: 16 }); fall[i] = fall[fall.length - 1]; fall.pop(); fallFree.push(f); }
  }
}

/* ---------- eventos ---------- */
const INIT = {}, UPD = {}, FIN = {}, DRAW_U = {}, DRAW_O = {};
/* 1 lluvia de oro */
INIT.lluvia_oro = function (E) { E.acc = 0; };
UPD.lluvia_oro = function (E, dt) {
  E.acc -= dt;
  while (E.acc <= 0) { E.acc += .2 / E.rw * (E.rw > 1 ? 1.3 : 1); const v = R.view, x = v.x + 12 + rd() * (v.w - 24), y = v.y + 20 + rd() * (v.h - 30); addFall('coin', x, y, .5 + rd() * .2, 1.4 + R.worldIdx * .35); }
};
/* 2 eclipse */
INIT.eclipse = function (E) { R.enemySpeedMul = (R.enemySpeedMul || 1) * 1.3; R.xpMul = (R.xpMul || 1) * 2; E.on = true; fxText(P.x, P.y - 48, '¡Experiencia x2!', '#c8b6ff'); };
FIN.eclipse = function (E) { if (E.on) { R.enemySpeedMul /= 1.3; R.xpMul /= 2; E.on = false; } };
UPD.eclipse = function (E, dt) { if (rd() < dt * .8) { const a = rd() * TAU; fxSprite('x_chispa', P.x + cos(a) * 60, P.y + sin(a) * 40, { fps: 10 }); } };
/* 3 estampida */
INIT.estampida = function (E) {
  const side = rd() < .5 ? -1 : 1, vert = rd() < .3; E.dx = vert ? 0 : side; E.dy = vert ? side : 0; E.rows = 0; E.acc = 1.4; E.pool = worldEnemies(R.worldIdx).filter(d => d.ai === 'fast' || d.ai === 'chase' || d.ai === 'charge');
  if (!E.pool.length) E.pool = worldEnemies(R.worldIdx); fxText(P.x, P.y - 48, '¡Se acercan!', '#e8762c'); setTarget(E, P.x - E.dx * 260, P.y - E.dy * 260, '');
};
UPD.estampida = function (E, dt) {
  E.acc -= dt;
  if (E.acc <= 0 && E.rows < 4) {
    E.acc = 1.9; E.rows++; const v = R.view, hx = v.w / 2 + 40, hy = v.h / 2 + 40, ox = P.x - E.dx * hx, oy = P.y - E.dy * hy, n = 13, d = E.pool[(rd() * E.pool.length) | 0];
    for (let i = 0; i < n; i++) {
      const o = (i - (n - 1) / 2) * 19 + (rd() - .5) * 8, x = ox + (E.dx ? 0 : o) + (E.dx ? -rd() * 20 * E.dx : 0), y = oy + (E.dy ? 0 : o) + (E.dy ? -rd() * 20 * E.dy : 0);
      const e = CB.spawnEnemy && CB.spawnEnemy(d.id, x, y, null); if (e) { e.speed *= 1.7; e.stampede = true; }
    }
    fxShake(2); sfx('stampede');
  }
  E.hasT = E.rows < 4; if (E.hasT) { E.tx = P.x - E.dx * 300; E.ty = P.y - E.dy * 300; }
};
FIN.estampida = function (E) { if (!R.over) { reward(E, 18 + R.worldIdx * 6, .12, .1); } };
DRAW_U.estampida = function (ctx, E) {
  if (E.rows >= 4 || E.t > 9) return; const v = R.view, a = .12 + .08 * sin(R.t * 10);
  ctx.globalAlpha = a; ctx.fillStyle = '#e8762c';
  if (E.dx) { const x = E.dx < 0 ? v.x : v.x + v.w - 40; ctx.fillRect(x, v.y, 40, v.h); } else { const y = E.dy < 0 ? v.y : v.y + v.h - 40; ctx.fillRect(v.x, y, v.w, 40); }
  ctx.globalAlpha = 1;
};
/* 4 meteoritos */
INIT.meteoritos = function (E) { E.acc = .4; };
UPD.meteoritos = function (E, dt) {
  E.acc -= dt;
  if (E.acc <= 0 && E.t < E.dur - 1.2) {
    E.acc += .5 - .1 * (E.t / E.dur); const near = rd() < .5; let x, y;
    if (near) { const a = rd() * TAU, d = 20 + rd() * 70; x = P.x + cos(a) * d + (P.vx || 0) * .5; y = P.y + sin(a) * d + (P.vy || 0) * .5; }
    else { const v = R.view; x = v.x + rd() * v.w; y = v.y + rd() * v.h; }
    addHz('met', x, y, .95, (40 + R.level * 5) * E.rw, 36);
  }
};
FIN.meteoritos = function (E) { if (!R.over) reward(E, 12 + R.worldIdx * 5, .1, 0); };
/* 5 suministros */
INIT.suministros = function (E) {
  ringPos(220, 300, TMP); const k = drop('caja', TMP.x, TMP.y, 1); E.k = k; E.bx = TMP.x; E.by = TMP.y;
  if (k) { k.vx = k.vy = 0; } setTarget(E, TMP.x, TMP.y, 'Caja'); fxRing(TMP.x, TMP.y, 40, '#f6c945');
};
UPD.suministros = function (E, dt) {
  const k = E.k; if (!k || k.dead) { if (E.got) E.done = true; else if (!E.k) E.done = true; return; }
  E.tx = k.x; E.ty = k.y;
  if (E.dur - E.t < 5 && rd() < dt * 6) fxBurst(k.x, k.y, '#f6c945', 1, 40);
};
FIN.suministros = function (E) { const k = E.k; if (k && !k.dead && !E.got) { k.dead = true; fxSprite('x_humo', k.x, k.y, { fps: 12 }); fxText(k.x, k.y - 14, '¡Se la llevaron!', '#d8383a'); } };
EV.onPickup = function (k) {
  sync(); const E = R && R.event;
  if (E && E.id === 'suministros' && E.k === k) {
    E.got = true; E.done = true; reward(E, 30 + R.worldIdx * 12, .35, .3); drop('cofre', P.x + 14, P.y, 1);
    fxText(P.x, P.y - 28, '¡Suministros!', '#f6c945'); fxBurst(P.x, P.y, '#f6c945', 14, 120); sfx('chest'); return;
  }
  if (CB.addCoins) CB.addCoins(10 + R.worldIdx * 5, P.x, P.y);
};
/* 6 santuario */
INIT.santuario = function (E) { ringPos(190, 250, TMP); E.x = TMP.x; E.y = TMP.y; E.r = 58; E.need = 10; E.sp = 0; setTarget(E, E.x, E.y, 'Santuario'); fxRing(E.x, E.y, 70, '#4fd1d9'); };
UPD.santuario = function (E, dt) {
  const inside = dist2P(E.x, E.y) < E.r * E.r;
  if (E.stage === 0) {
    if (inside) { E.prog += dt; E.sp -= dt; if (E.sp <= 0) { E.sp = 1.2; const n = 2 + ((E.prog / 4) | 0), d = worldEnemies(R.worldIdx); for (let i = 0; i < n; i++) { const a = rd() * TAU, dd = 150 + rd() * 40; if (CB.spawnEnemy) CB.spawnEnemy(d[(rd() * d.length) | 0].id, E.x + cos(a) * dd, E.y + sin(a) * dd, null); } } }
    E.hasT = !inside || E.prog < .1; E.tx = E.x; E.ty = E.y;
    if (E.prog >= E.need) {
      E.stage = 1; E.hasT = false; const opts = blessOptions();
      if (!opts.length) { reward(E, 40, .4, .5); E.done = true; return; }
      E.dur = E.t + 120; CB.emit('bless', opts); if (CB.auto) EV.bless(opts[0].id); fxBurst(E.x, E.y, '#4fd1d9', 20, 150); sfx('bless');
    }
  }
};
function statDesc(st) {
  const a = []; for (const k in st) { const v = st[k], nm = CB.STATS[k] || k; a.push(CB.STAT_FLAT[k] ? '+' + v + ' ' + nm : '+' + Math.round(v * 100) + '% ' + nm); }
  return a.join(', ');
}
function blessOptions() {
  const own = {}; for (let i = 0; i < R.blessings.length; i++) own[R.blessings[i].id || R.blessings[i]] = 1;
  const pool = CB.BLESSINGS.filter(b => !own[b.id]), out = [];
  while (out.length < 3 && pool.length) { const b = pool.splice((rd() * pool.length) | 0, 1)[0]; out.push({ id: b.id, name: b.name, title: b.name, desc: statDesc(b.stat), icon: 'ev_santuario', stat: b.stat }); }
  return out;
}
EV.bless = function (id) {
  sync(); if (!R) return false; const b = CB.BLESSINGS.find(x => x.id === id); if (!b) return false;
  R.blessings.push(b.id); refresh(); fxText(P.x, P.y - 30, b.name + '!', '#4fd1d9'); fxRing(P.x, P.y, 50, '#4fd1d9'); fxFlash('#4fd1d9', .15); fxSprite('x_nivel', P.x, P.y, { fps: 14 });
  const E = R.event; if (E && E.id === 'santuario') E.done = true; return true;
};
DRAW_U.santuario = function (ctx, E) {
  const t = R.t, f = mn(1, E.prog / E.need), inside = dist2P(E.x, E.y) < E.r * E.r;
  ctx.globalAlpha = .14 + .06 * sin(t * 3) + (inside ? .08 : 0); ctx.fillStyle = '#4fd1d9'; ctx.beginPath(); ctx.arc(E.x, E.y, E.r, 0, TAU); ctx.fill();
  ctx.globalAlpha = .6; ctx.strokeStyle = '#4fd1d9'; ctx.lineWidth = 1.5; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.arc(E.x, E.y, E.r, t, t + TAU); ctx.stroke(); ctx.setLineDash([]);
  if (f > 0) { ctx.globalAlpha = .95; ctx.strokeStyle = '#f6c945'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(E.x, E.y, E.r - 4, -PI / 2, -PI / 2 + TAU * f); ctx.stroke(); }
  ctx.globalAlpha = 1; spr(ctx, 'z_santuario', (t * 6 | 0) & 3, E.x, E.y + 10, 1, 1);
};
/* 7 luna de sangre */
INIT.luna_sangre = function (E) { R.onlyElites = true; R.coinMul = (R.coinMul || 1) * 2; R.xpMul = (R.xpMul || 1) * 1.5; E.on = true; E.acc = 1; fxText(P.x, P.y - 48, '¡Botín doble!', '#d8383a'); };
FIN.luna_sangre = function (E) { if (E.on) { R.onlyElites = false; R.coinMul /= 2; R.xpMul /= 1.5; E.on = false; } };
UPD.luna_sangre = function (E, dt) {
  E.acc -= dt;
  if (E.acc <= 0) {
    E.acc = 2.3; let n = 0; for (let i = 0; i < R.enemies.length; i++) if (R.enemies[i].elite && !R.enemies[i].dead) n++;
    if (n < 10) { const d = worldEnemies(R.worldIdx), a = rd() * TAU, dd = 210 + rd() * 30; if (CB.spawnEnemy) CB.spawnEnemy(d[(rd() * d.length) | 0].id, P.x + cos(a) * dd, P.y + sin(a) * dd, { elite: true }); }
  }
};
DRAW_O.luna_sangre = function (ctx, E) {
  const v = R.view, f = mn(1, E.t / 1.5, (E.dur - E.t) / 1.5); if (f <= 0) return;
  ctx.globalAlpha = (.13 + .04 * sin(R.t * 3)) * f; ctx.fillStyle = '#c0001c'; ctx.fillRect(v.x, v.y, v.w, v.h);
  ctx.globalAlpha = .55 * f; ctx.fillStyle = '#ff2a3a'; ctx.beginPath(); ctx.arc(v.x + v.w - 40, v.y + 34, 15, 0, TAU); ctx.fill(); ctx.globalAlpha = .8 * f; ctx.fillStyle = '#7a0010'; ctx.beginPath(); ctx.arc(v.x + v.w - 36, v.y + 31, 13, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
};
/* 8 contrarreloj */
INIT.checkpoints = function (E) { E.ax = P.x; E.ay = P.y; E.rings = []; nextRing(E); nextRing(E); setTarget(E, E.rings[0].x, E.rings[0].y, '1/5'); E.r = 28; E.dur = 32; };
function nextRing(E) {
  const bx = E.rings.length ? E.rings[E.rings.length - 1].x : P.x, by = E.rings.length ? E.rings[E.rings.length - 1].y : P.y;
  for (let k = 0; k < 8; k++) { const a = rd() * TAU, d = 190 + rd() * 70, x = bx + cos(a) * d, y = by + sin(a) * d; if (!blocked(x, y, 20) || k === 7) { E.rings.push({ x: x, y: y }); return; } }
}
UPD.checkpoints = function (E, dt) {
  const c = E.rings[E.i]; if (!c) return;
  E.tx = c.x; E.ty = c.y; E.hasT = true; E.label = (E.i + 1) + '/5';
  if (dist2P(c.x, c.y) < (E.r + 8) * (E.r + 8)) {
    fxRing(c.x, c.y, 40, '#4fd1d9'); fxText(c.x, c.y - 20, (E.i + 1) + '/5', '#4fd1d9'); fxBurst(c.x, c.y, '#9fe8ff', 10, 120); sfx('powerup'); E.i++;
    if (E.i >= 5) {
      E.done = true; E.hasT = false; fxText(P.x, P.y - 32, '¡Contrarreloj superada!', '#f6c945'); drop('cofre', c.x, c.y, 2); reward(E, 15 + R.worldIdx * 5, 0, 0);
      if (CB.cars && CB.cars.activate && !R.car.active) CB.cars.activate(true);
    } else if (E.rings.length < 5 && E.rings.length < E.i + 2) nextRing(E);
  }
};
DRAW_U.checkpoints = function (E_ctx, E) {
  const ctx = E_ctx, t = R.t;
  for (let i = E.i; i < mn(5, E.i + 2); i++) {
    const c = E.rings[i]; if (!c) continue; const cur = i === E.i;
    ctx.globalAlpha = cur ? .9 : .4; spr(ctx, 'z_aro', (t * 8 | 0) & 3, c.x, c.y + 14, cur ? 1.2 : .9, cur ? 1 : .6);
    if (cur) { ctx.globalAlpha = .35 + .2 * sin(t * 8); ctx.strokeStyle = '#4fd1d9'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(c.x, c.y, E.r + 4 * sin(t * 6), 0, TAU); ctx.stroke(); }
  }
  ctx.globalAlpha = 1;
};
/* 9 invasion */
INIT.invasion = function (E) { ringPos(180, 230, TMP); E.x = TMP.x; E.y = TMP.y; E.acc = 1.2; E.wi = mn(9, R.worldIdx + 1); E.pool = worldEnemies(E.wi); setTarget(E, E.x, E.y, 'Portal'); fxRing(E.x, E.y, 60, '#b04bff'); fxFlash('#b04bff', .15); };
UPD.invasion = function (E, dt) {
  E.acc -= dt; E.hasT = E.t < 8;
  if (E.acc <= 0 && E.t < E.dur - 3) { E.acc = .62; const d = E.pool[(rd() * E.pool.length) | 0]; if (CB.spawnEnemy) CB.spawnEnemy(d.id, E.x + (rd() - .5) * 20, E.y + (rd() - .5) * 14, { hpMul: 1.2 }); if (rd() < .3) fxBurst(E.x, E.y, '#b04bff', 4, 80); }
};
FIN.invasion = function (E) { fxRing(E.x, E.y, 70, '#b04bff'); fxSprite('x_explosion', E.x, E.y, { fps: 14, scale: 1.2 }); if (!R.over) { drop('cofre_oro', E.x, E.y, 2); reward(E, 20 + R.worldIdx * 8, .15, 0); } };
DRAW_U.invasion = function (ctx, E) { const f = mn(1, E.t / 1, (E.dur - E.t) / 1.5); spr(ctx, 'z_portal', (R.t * 10 | 0) % 6, E.x, E.y + 22, 1.1 * mx(.2, f), mx(.2, f)); };
/* 10 tormenta */
INIT.tormenta = function (E) { E.acc = .5; E.drops = []; for (let i = 0; i < 70; i++) E.drops.push(rd(), rd()); };
UPD.tormenta = function (E, dt) {
  E.acc -= dt;
  if (E.acc <= 0 && E.t < E.dur - .8) {
    E.acc += .55 - .2 * (E.t / E.dur); let x, y; const near = rd() < .55;
    if (near) { const a = rd() * TAU, d = 15 + rd() * 90; x = P.x + cos(a) * d; y = P.y + sin(a) * d; } else { const v = R.view; x = v.x + rd() * v.w; y = v.y + rd() * v.h; }
    addHz('ray', x, y, .75, (55 + R.level * 6) * E.rw, 30);
  }
};
FIN.tormenta = function (E) { if (!R.over) reward(E, 14 + R.worldIdx * 5, .1, 0); };
DRAW_O.tormenta = function (ctx, E) {
  const v = R.view, f = mn(1, E.t / 1, (E.dur - E.t) / 1); if (f <= 0) return; const t = R.rt || R.t;
  ctx.globalAlpha = .16 * f; ctx.fillStyle = '#10204a'; ctx.fillRect(v.x, v.y, v.w, v.h);
  ctx.globalAlpha = .5 * f; ctx.strokeStyle = '#a8c8ff'; ctx.lineWidth = 1; ctx.beginPath();
  for (let i = 0; i < 70; i++) { const x = v.x + ((E.drops[i * 2] * v.w * 1.2 + t * 60) % (v.w * 1.2)) - 20, y = v.y + ((E.drops[i * 2 + 1] * v.h + t * 330) % v.h); ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 9); }
  ctx.stroke(); ctx.globalAlpha = 1;
};
/* 11 mercader */
INIT.mercader = function (E) { ringPos(140, 190, TMP); E.x = TMP.x; E.y = TMP.y; E.opened = false; setTarget(E, E.x, E.y, 'Mercader'); fxRing(E.x, E.y, 36, '#f6c945'); };
UPD.mercader = function (E, dt) {
  if (!E.opened && dist2P(E.x, E.y) < 36 * 36) {
    E.opened = true; E.hasT = false; E.offers = makeOffers(); E.dur = E.t + .25; CB.emit('merchant', E.offers); if (CB.auto) { for (let i = 0; i < E.offers.length; i++) if (E.offers[i].id !== 'chest') EV.buy(i); } sfx('chest'); fxText(E.x, E.y - 30, '¡Bienvenido!', '#f6c945');
  }
  if (!E.opened) { E.tx = E.x; E.ty = E.y; }
};
function ownedUpgradable(list, maxf) { const a = []; for (let i = 0; i < list.length; i++) if (maxf(list[i])) a.push(list[i]); return a; }
function makeOffers() {
  const sc = 1 + R.worldIdx * .55 + R.t / 600, out = [], types = ['heal', 'weapon', 'passive', 'chest', 'reroll', 'xp', 'turbo'], pool = types.slice();
  while (out.length < 4 && pool.length) {
    const id = pool.splice((rd() * pool.length) | 0, 1)[0]; let o = null;
    if (id === 'heal') o = { id: id, title: 'Comida caliente', desc: 'Recupera toda la vida.', icon: 'k_botiquin', cost: 35 };
    else if (id === 'weapon') { const ws = ownedUpgradable(R.weapons, w => !w.evo && w.lvl < 8); if (ws.length) { const w = ws[(rd() * ws.length) | 0]; o = { id: id, title: 'Afilar: ' + w.def.name, desc: 'Sube un nivel el arma.', icon: 'w_' + w.id, cost: 90, wid: w.id }; } }
    else if (id === 'passive') { const ps = ownedUpgradable(R.passives, p => p.lvl < CB.PASSIVES.find(x => x.id === p.id).max); if (ps.length) { const p = ps[(rd() * ps.length) | 0], d = CB.PASSIVES.find(x => x.id === p.id); o = { id: id, title: 'Repuesto: ' + d.name, desc: d.desc + ' (+1 nivel)', icon: 'i_' + p.id, cost: 70, pid: p.id }; } }
    else if (id === 'chest') o = { id: id, title: 'Cofre sellado', desc: 'Tres mejoras al azar.', icon: 'k_cofre', cost: 170 };
    else if (id === 'reroll') o = { id: id, title: 'Dados trucados', desc: '+1 relanzar.', icon: 't_dado', cost: 45 };
    else if (id === 'xp') o = { id: id, title: 'Tomo de sabiduría', desc: 'Gana experiencia al instante.', icon: 't_libro', cost: 60 };
    else if (id === 'turbo') o = { id: id, title: 'Bidón de turbo', desc: 'Carga el turbo al máximo.', icon: 'k_bidon', cost: 130 };
    if (o) { o.cost = Math.round(o.cost * sc); o.sold = false; o.i = out.length; out.push(o); }
  }
  return out;
}
EV.buy = function (i) {
  sync(); const E = R && R.event; if (!E || E.id !== 'mercader' || !E.offers) return false; const o = E.offers[i]; if (!o || o.sold) return false;
  if (R.coins < o.cost) { fxText(P.x, P.y - 24, 'Faltan monedas', '#d8383a'); return false; }
  R.coins -= o.cost; o.sold = true;
  if (o.id === 'heal') CB.heal(R.stats.maxHp);
  else if (o.id === 'weapon') { if (CB.weapons.levelUp(o.wid)) refresh(); }
  else if (o.id === 'passive') CB.passives.add(o.pid);
  else if (o.id === 'chest') CB.emit('chest', 2);
  else if (o.id === 'reroll') R.rerolls++;
  else if (o.id === 'xp') CB.gainXp(R.xpNext * .7);
  else if (o.id === 'turbo') { R.car.charge = 1; if (CB.cars && CB.cars.addCharge) CB.cars.addCharge(1, true); }
  fxText(P.x, P.y - 26, o.title, '#f6c945'); sfx('coin'); return true;
};
DRAW_U.mercader = function (ctx, E) {
  const t = R.t; ctx.globalAlpha = .3; ctx.fillStyle = '#1e0a32'; ctx.beginPath(); ctx.ellipse(E.x, E.y + 10, 14, 5, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  spr(ctx, 'z_mercader', (t * 4 | 0) & 3, E.x, E.y + 12, 1, 1);
  if (!E.opened) { ctx.globalAlpha = .5 + .3 * sin(t * 5); ctx.strokeStyle = '#f6c945'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(E.x, E.y, 30, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
};
/* 12 cofre maldito */
INIT.cofre_maldito = function (E) { ringPos(190, 250, TMP); E.x = TMP.x; E.y = TMP.y; E.guards = []; setTarget(E, E.x, E.y, 'Cofre'); fxRing(E.x, E.y, 40, '#b04bff'); };
UPD.cofre_maldito = function (E, dt) {
  if (E.stage === 0) {
    E.tx = E.x; E.ty = E.y;
    if (dist2P(E.x, E.y) < 44 * 44) {
      E.stage = 1; E.dur = mx(E.dur, E.t + 40); E.hasT = false; const d = worldEnemies(R.worldIdx), n = 5 + ((R.worldIdx / 3) | 0); fxShake(5); fxFlash('#b04bff', .2); fxText(E.x, E.y - 26, '¡Los guardianes despiertan!', '#b04bff'); sfx('curse');
      for (let i = 0; i < n; i++) { const a = i / n * TAU, e = CB.spawnEnemy && CB.spawnEnemy(d[(rd() * d.length) | 0].id, E.x + cos(a) * 80, E.y + sin(a) * 80, { elite: true, hpMul: .8 }); if (e) E.guards.push(e); fxRing(E.x + cos(a) * 80, E.y + sin(a) * 80, 16, '#b04bff'); }
      if (!E.guards.length) { E.stage = 2; }
    }
  } else if (E.stage === 1) {
    let alive = 0; for (let i = 0; i < E.guards.length; i++) if (!E.guards[i].dead) alive++;
    if (!alive) { E.stage = 2; }
  }
  if (E.stage === 2 && !E.done) { E.done = true; drop('cofre_oro', E.x, E.y, 3); reward(E, 40 + R.worldIdx * 15, .3, .25); fxText(E.x, E.y - 26, '¡Maldición rota!', '#f6c945'); fxBurst(E.x, E.y, '#f6c945', 20, 160); fxShake(4); }
};
DRAW_U.cofre_maldito = function (ctx, E) {
  if (E.stage >= 2) return; const t = R.t; ctx.globalAlpha = .3; ctx.fillStyle = '#1e0a32'; ctx.beginPath(); ctx.ellipse(E.x, E.y + 9, 12, 4, 0, 0, TAU); ctx.fill();
  ctx.globalAlpha = .3 + .15 * sin(t * 6); ctx.fillStyle = '#b04bff'; ctx.beginPath(); ctx.arc(E.x, E.y, 28 + 3 * sin(t * 4), 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  spr(ctx, 'z_cofre_maldito', (t * 6 | 0) & 3, E.x + (E.stage === 1 ? (rd() - .5) * 2 : 0), E.y + 10, 1, 1);
};

/* ---------- dibujo ---------- */
function arrow(ctx, E) {
  if (!E.hasT) return; const v = R.view, tx = E.tx, ty = E.ty;
  if (tx > v.x + 14 && tx < v.x + v.w - 14 && ty > v.y + 14 && ty < v.y + v.h - 14) return;
  const cx = v.x + v.w / 2, cy = v.y + v.h / 2, dx = tx - cx, dy = ty - cy, hw = v.w / 2 - 16, hh = v.h / 2 - 16;
  const s = mn(ab(dx) > .01 ? hw / ab(dx) : 1e9, ab(dy) > .01 ? hh / ab(dy) : 1e9), ax = cx + dx * s, ay = cy + dy * s, an = atan2(dy, dx), pulse = 1 + .15 * sin(R.t * 8);
  ctx.save(); ctx.translate(ax, ay); ctx.rotate(an); ctx.scale(pulse, pulse);
  ctx.fillStyle = '#14101c'; ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-7, 9); ctx.lineTo(-3, 0); ctx.lineTo(-7, -9); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f6c945'; ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-5, 6.5); ctx.lineTo(-2, 0); ctx.lineTo(-5, -6.5); ctx.closePath(); ctx.fill(); ctx.restore();
}
EV.draw = function (ctx, layer) {
  sync(); if (!R || !P) return; const E = R.event;
  if (layer === 'under') {
    for (let i = 0; i < hz.length; i++) {
      const h = hz[i]; if (h.done) continue; const u = h.t / h.warn;
      if (h.kind === 'met') {
        ctx.globalAlpha = .22 + .25 * u; ctx.fillStyle = '#ff3a1a'; ctx.beginPath(); ctx.arc(h.x, h.y, h.r * (.4 + .6 * u), 0, TAU); ctx.fill(); ctx.globalAlpha = .8; ctx.strokeStyle = '#ff6a3a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
      } else {
        ctx.globalAlpha = (.3 + .4 * u) * (((h.t * 18) | 0) & 1 ? 1 : .6); ctx.strokeStyle = '#fff2a0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, TAU); ctx.stroke(); ctx.globalAlpha = .16; ctx.fillStyle = '#fff2a0'; ctx.fill(); ctx.globalAlpha = 1;
      }
    }
    if (E) { const f = DRAW_U[E.id]; if (f) f(ctx, E); }
  } else {
    // objetos que caen (arriba) y meteoros
    for (let i = 0; i < hz.length; i++) { const h = hz[i]; if (h.kind === 'met' && !h.done) { const u = h.t / h.warn, e = (1 - u) * (1 - u); spr(ctx, 'z_meteoro', (R.t * 12 | 0) & 3, h.x + h.sx * e * .6, h.y - e * 260, 1.2, 1); } }
    for (let i = 0; i < fall.length; i++) { const f = fall[i], u = f.t / f.dur, h = (1 - u) * (1 - u) * 200; ctx.globalAlpha = .25 + .3 * u; ctx.fillStyle = '#1e0a32'; ctx.beginPath(); ctx.ellipse(f.x, f.y + 1, 2 + 3 * u, 1 + u, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; spr(ctx, 'coin_3', (R.t * 14 | 0) % 6, f.x, f.y - h, 1, 1); }
    if (E) {
      const f = DRAW_O[E.id]; if (f) f(ctx, E);
      if (E.id === 'suministros' && E.k && !E.k.dead) { const k = E.k, fr = mn(1, (E.dur - E.t) / 30); ctx.globalAlpha = .9; ctx.fillStyle = '#14101c'; ctx.fillRect(k.x - 11, k.y - 24, 22, 4); ctx.fillStyle = fr < .25 ? '#d8383a' : '#f6c945'; ctx.fillRect(k.x - 10, k.y - 23, 20 * fr, 2); ctx.globalAlpha = 1; }
      if (E.id === 'checkpoints') { ctx.globalAlpha = .9; ctx.fillStyle = '#14101c'; const v = R.view, fr = mx(0, (E.dur - E.t) / 32); ctx.fillRect(v.x + v.w / 2 - 32, v.y + 28, 64, 5); ctx.fillStyle = fr < .25 ? '#d8383a' : '#4fd1d9'; ctx.fillRect(v.x + v.w / 2 - 31, v.y + 29, 62 * fr, 3); ctx.globalAlpha = 1; }
      if (!CB.uiArrow) { /* la flecha la dibuja la interfaz con run.arrow */ }
    }
  }
};
})(window.CB);
