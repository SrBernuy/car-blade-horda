/* Car Blade: Horda · © 2026 SrBernuy (github.com/SrBernuy) · PolyForm Noncommercial 1.0.0, ver LICENSE */
/* MODOS DE JUEGO: historia, carrera, diario, sinfin, jefes, defensa, caos, cristal. Mutaciones (CB.MUTATIONS).
   CB.modes[id] = { start(run), update(dt), draw(ctx), hud() -> {txt,val 0..1}, onKill(e) } */
(function (CB) {
'use strict';
const PI = Math.PI, TAU = PI * 2, cos = Math.cos, sin = Math.sin, sqrt = Math.sqrt, atan2 = Math.atan2, mn = Math.min, mx = Math.max, ab = Math.abs, rd = Math.random;
const M = CB.modes = CB.modes || {};
let R = null, P = null;
const DO = { rot: 0, sx: 1, sy: 1, alpha: 1, flip: false, white: false };

function fxSprite(n, x, y, o) { const f = CB.fx; if (f && f.sprite) f.sprite(n, x, y, o); }
function fxBurst(x, y, c, n, s) { const f = CB.fx; if (f && f.burst) f.burst(x, y, c, n, s); }
function fxText(x, y, t, c) { const f = CB.fx; if (f && f.text) f.text(x, y, t, c); }
function fxRing(x, y, r, c) { const f = CB.fx; if (f && f.ring) f.ring(x, y, r, c); }
function fxShake(p) { const f = CB.fx; if (f && f.shake) f.shake(p); }
function fxFlash(c, t) { const f = CB.fx; if (f && f.flash) f.flash(c, t); }
function sfx(n, o) { if (CB.sfx) CB.sfx(n, o); }
function sync() { R = CB.run; P = R ? R.p : null; }
function refresh() { if (CB.refreshStats) CB.refreshStats(); else if (CB.recalc) CB.recalc(); }
function spr(ctx, name, fr, x, y, sc, al) { DO.rot = 0; DO.sx = DO.sy = sc || 1; DO.alpha = al == null ? 1 : al; DO.flip = false; DO.white = false; CB.draw(ctx, name, fr, x, y, DO); }
function fmtT(s) { s = mx(0, s | 0); const m = (s / 60) | 0, r = s % 60; return m + ':' + (r < 10 ? '0' : '') + r; }
function worldEnemies(wi) { const a = []; for (let i = 0; i < CB.ENEMIES.length; i++) if (CB.ENEMIES[i].world === wi) a.push(CB.ENEMIES[i]); return a.length ? a : [CB.ENEMIES[0]]; }

/* ============ MUTACIONES ============ */
CB.MUTATIONS = [
  { id: 'gigantes', name: 'Gigantes', desc: 'Los enemigos son enormes: 35% más grandes y 50% más vida.', icon: 'm_caos' },
  { id: 'enanos', name: 'Enanos veloces', desc: 'Enemigos pequeños, 45% más rápidos y difíciles de golpear.', icon: 'm_caos' },
  { id: 'explosivos', name: 'Explosivos', desc: 'Todos los enemigos explotan al morir.', icon: 'm_caos' },
  { id: 'niebla', name: 'Niebla', desc: 'Visión reducida: solo ves a tu alrededor.', icon: 'm_caos' },
  { id: 'doble', name: 'Todo x2', desc: 'Enemigos con doble vida y daño. Monedas y experiencia x2.', icon: 'm_caos' },
  { id: 'sinbotiquin', name: 'Sin botiquines', desc: 'No caen botiquines. Aprovecha la regeneración.', icon: 'm_caos' },
  { id: 'canon', name: 'Balas de cañón', desc: 'Tus proyectiles son enormes y lentos, con 50% más de daño.', icon: 'm_caos' },
  { id: 'fragil', name: 'Cristal fino', desc: '40 de vida menos, pero 50% más de daño.', icon: 'm_caos' },
  { id: 'viento', name: 'Vendaval', desc: 'Los enemigos corren un 25% más. Tú también un 12%.', icon: 'm_caos' },
  { id: 'hordas', name: 'Hordas', desc: 'Un 60% más de enemigos y un 40% más de monedas.', icon: 'm_caos' },
  { id: 'sangre', name: 'Sed de sangre', desc: 'Recuperas vida al matar, pero no regeneras.', icon: 'm_caos' },
  { id: 'imanroto', name: 'Imán roto', desc: 'Radio de recogida a la mitad, pero 30% más de experiencia.', icon: 'm_caos' }
];
const MUT = {}; CB.MUTATIONS.forEach(m => { MUT[m.id] = m; });
function hasMut(id) { return !!(R && R.mutations && R.mutations.indexOf(id) >= 0); }
M.hasMutation = function (id) { sync(); return hasMut(id); };
M.addMutation = function (id, silent) {
  sync(); if (!R || !MUT[id]) return false; if (!R.mutations) R.mutations = []; if (hasMut(id)) return false;
  R.mutations.push(id); const S = R.mutStat || (R.mutStat = {});
  switch (id) {
    case 'canon': R.mutCannon = true; break;
    case 'fragil': S.maxHp = (S.maxHp || 0) - 40; S.dmg = (S.dmg || 0) + .5; break;
    case 'viento': R.enemySpeedMul = (R.enemySpeedMul || 1) * 1.25; S.speed = (S.speed || 0) + .12; break;
    case 'hordas': R.spawnMul = (R.spawnMul || 1) * 1.6; R.coinMul = (R.coinMul || 1) * 1.4; break;
    case 'sangre': S.regen = (S.regen || 0) - .25; break;
    case 'imanroto': S.pickup = (S.pickup || 0) - .5; S.xp = (S.xp || 0) + .3; break;
    case 'doble': R.coinMul = (R.coinMul || 1) * 2; R.xpMul = (R.xpMul || 1) * 2; break;
    case 'sinbotiquin': R.noMedkit = true; break;
    default: break;
  }
  refresh();
  if (!silent) { const m = MUT[id]; CB.emit('toast', { icon: m.icon, title: 'Mutación: ' + m.name, txt: m.desc }); fxText(P.x, P.y - 40, m.name + '!', '#b04bff'); fxFlash('#b04bff', .12); sfx('curse'); }
  return true;
};
/* los botiquines desaparecen con la mutacion */
(function () {
  const od = CB.drop; if (!od || od.__mut) return;
  CB.drop = function (type, x, y, v) { const r = CB.run; if (r && r.noMedkit && type === 'botiquin') return null; return od.call(CB, type, x, y, v); }; CB.drop.__mut = true;
})();
const SC = { t: 0 };
/* escala enemigos nuevos (se detectan por maxHp distinto al sellado) */
function mutScan(dt) {
  SC.t -= dt; if (SC.t > 0) return; SC.t = .2;
  const g = hasMut('gigantes'), e2 = hasMut('enanos'), d2 = hasMut('doble'); if (!g && !e2 && !d2) return;
  const a = R.enemies;
  for (let i = 0; i < a.length; i++) {
    const e = a[i]; if (e.dead || e.boss || e._mt === e.maxHp) continue;
    if (g) { e.scale *= 1.35; e.r *= 1.35; e.h = (e.h || 20) * 1.35; e.hp *= 1.5; e.maxHp *= 1.5; }
    if (e2) { e.scale *= .72; e.r *= .78; e.h = (e.h || 20) * .72; e.hp *= .7; e.maxHp *= .7; e.speed *= 1.45; }
    if (d2) { e.hp *= 2; e.maxHp *= 2; e.dmg *= 2; }
    e._mt = e.maxHp;
  }
}
function mutKill(e) {
  if (!R || !R.mutations || !R.mutations.length) return;
  if (hasMut('explosivos') && !e.boss) {
    if (CB.explode) { CB.explode(e.x, e.y, 36, mx(6, e.dmg * .9), { enemy: true }); }
  }
  if (hasMut('sangre') && CB.heal) CB.heal(1.2, true);
}
let fogC = null, fogW = 0;
function fogDraw(ctx) {
  if (!hasMut('niebla')) return; const v = R.view, S = 420;
  if (!fogC) { fogC = document.createElement('canvas'); fogC.width = fogC.height = 256; const x = fogC.getContext('2d'), g = x.createRadialGradient(128, 128, 30, 128, 128, 128); g.addColorStop(0, 'rgba(8,6,16,0)'); g.addColorStop(.55, 'rgba(8,6,16,.55)'); g.addColorStop(1, 'rgba(8,6,16,.93)'); x.fillStyle = g; x.fillRect(0, 0, 256, 256); }
  const cx = P.x, cy = P.y, h = S / 2; ctx.drawImage(fogC, cx - h, cy - h, S, S); ctx.globalAlpha = .93; ctx.fillStyle = '#08060f';
  ctx.fillRect(v.x - 4, v.y - 4, v.w + 8, cy - h - v.y + 4); ctx.fillRect(v.x - 4, cy + h, v.w + 8, v.y + v.h - cy - h + 4); ctx.fillRect(v.x - 4, cy - h, cx - h - v.x + 4, S); ctx.fillRect(cx + h, cy - h, v.x + v.w - cx - h + 4, S); ctx.globalAlpha = 1;
}
function rngSeed(seed) { return CB.mulberry ? CB.mulberry(seed) : (function () { let x = seed >>> 0; return function () { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; })(); }
function pickMutations(n, rng, avoid) {
  const pool = CB.MUTATIONS.filter(m => !avoid || !avoid[m.id]), out = [];
  while (out.length < n && pool.length) out.push(pool.splice((rng() * pool.length) | 0, 1)[0].id);
  return out;
}
function modeWin(dt, dur) { if (!R.over && dur > 0 && R.t >= dur) CB.endRun(true); }

/* ============ HISTORIA ============ */
M.historia = {
  start() { },
  hud() {
    sync(); if (!R || !R.dir) return null; const d = R.dir, b = R.boss;
    if (b && !b.dead && b.final) return { txt: 'Derrota al jefe', val: b.hp / b.maxHp };
    if (d.finalAt > 0 && !d.finalDone) return { txt: 'Jefe en ' + fmtT(d.finalAt - R.t), val: R.t / d.finalAt };
    return null;
  }
};

/* ============ CRISTAL ============ */
M.cristal = {
  /* un golpe = muerte: sin escudo, esquiva ni resurrecciones (recalc los repone, asi que se fuerza cada fotograma) */
  update() { sync(); if (!R || R.over) return; if (R.flags) R.flags.shield = 0; if (R.stats) { R.stats.revives = 0; R.stats.dodge = 0; } },
  start(r) { R = r; R.oneHit = true; R.dmgMul = (R.dmgMul || 1) * 3; R.spawnMul = (R.spawnMul || 1) * 1.3; R.enemySpeedMul = (R.enemySpeedMul || 1) * 1.12; },
  hud() { sync(); if (!R) return null; const d = R.dir; if (R.boss && !R.boss.dead && R.boss.final) return { txt: '¡Un solo golpe!', val: R.boss.hp / R.boss.maxHp }; if (d && d.finalAt > 0 && !d.finalDone) return { txt: 'Un golpe y caes · Jefe ' + fmtT(d.finalAt - R.t), val: R.t / d.finalAt }; return { txt: 'Un solo golpe', val: 1 }; },
  draw(ctx) { sync(); if (!R || R.over) return; const v = R.view; ctx.globalAlpha = .1 + .05 * sin(R.t * 3); ctx.fillStyle = '#7fe8ff'; ctx.fillRect(v.x, v.y, v.w, v.h); ctx.globalAlpha = .1 + .05 * sin(R.t * 4); ctx.strokeStyle = '#bfefff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(P.x, P.y, 13, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
};

/* ============ DIARIO ============ */
M.diario = {
  start(r) {
    R = r; P = R.p; const dl = CB.meta && CB.meta.daily ? CB.meta.daily() : { seed: 20250101 };
    R.daily = dl; R.mutations = []; const rng = rngSeed((dl.seed ^ 0x9e3779b1) >>> 0);
    const ids = pickMutations(2, rng); R.dailyMuts = ids; ids.forEach(id => M.addMutation(id, true));
    CB.emit('toast', { icon: 'm_diario', title: 'Desafío diario', txt: ids.map(i => MUT[i].name).join(' + ') });
  },
  update(dt) { sync(); mutScan(dt); },
  onKill: mutKill,
  draw: fogDraw,
  hud() { sync(); if (!R) return null; const d = R.dir; if (R.boss && !R.boss.dead && R.boss.final) return { txt: 'Derrota al jefe', val: R.boss.hp / R.boss.maxHp }; if (d && d.finalAt > 0 && !d.finalDone) return { txt: (R.dailyMuts || []).map(i => MUT[i].name).join(' + '), val: R.t / d.finalAt }; return { txt: 'Desafío diario', val: 1 }; }
};

/* ============ CAOS ============ */
M.caos = {
  start(r) { R = r; P = R.p; R.mutations = R.mutations || []; R.noAutoEvents = true; this.st = { ev: 8, mut: 20 }; R.chaos = this.st; },
  update(dt) {
    sync(); const s = R.chaos; if (!s || R.over) return; mutScan(dt);
    s.ev -= dt; s.mut -= dt;
    if (s.ev <= 0 && !(R.boss && !R.boss.dead && R.boss.final) && CB.events) {
      s.ev = 25; const ids = CB.EVENTS.map(e => e.id).filter(id => id !== R.lastEvent && id !== 'mercader' || rd() < .25); CB.events.start(ids[(rd() * ids.length) | 0]);
    }
    if (s.mut <= 0) { s.mut = 60; const ids = CB.MUTATIONS.filter(m => !hasMut(m.id)).map(m => m.id); if (ids.length) M.addMutation(ids[(rd() * ids.length) | 0]); }
  },
  onKill: mutKill, draw: fogDraw,
  hud() { sync(); if (!R || !R.chaos) return null; const d = R.dir, s = R.chaos; if (R.boss && !R.boss.dead && R.boss.final) return { txt: 'Derrota al jefe', val: R.boss.hp / R.boss.maxHp }; return { txt: 'Evento en ' + mx(0, s.ev | 0) + ' s · ' + (R.mutations.length) + ' mut.', val: 1 - mx(0, s.ev) / 25 }; }
};

/* ============ SIN FIN ============ */
M.sinfin = {
  start(r) { R = r; },
  update(dt) {
    sync(); if (R.over) return; const m = R.t / 60;
    R.spawnMul = 1 + mn(1.6, .035 * mx(0, m - 3)); R.enemyDmgMul = 1 + mn(2.5, .03 * mx(0, m - 3));
  },
  hud() { sync(); if (!R || !R.dir) return null; const d = R.dir, left = d.nextBoss - R.t; if (R.boss && !R.boss.dead && !R.boss.mini) return { txt: '¡Jefe!', val: R.boss.hp / R.boss.maxHp }; return { txt: 'Jefe en ' + fmtT(left) + ' · Oleada ' + (1 + d.bossN), val: 1 - left / 300 }; }
};

/* ============ ASALTO A JEFES ============ */
M.jefes = {
  noDirector: true,
  start(r) { R = r; R.modeHandlesWin = true; R.noAutoEvents = true; R.noEvents = true; R.jf = { stage: 0, idx: 0, timer: 3, boss: null, first: true, rest: 0 }; },
  update(dt) {
    sync(); const s = R.jf; if (!s || R.over) return;
    if (s.stage === 0) {
      s.timer -= dt;
      if (s.first && s.timer < 2.5) { s.first = false; for (let i = 0; i < 5; i++) CB.gainXp(R.xpNext); fxText(P.x, P.y - 40, '¡Prepárate!', '#f6c945'); }
      if (s.timer <= 0) {
        const hpMul = .5 + .08 * s.idx; s.boss = CB.spawnBoss(s.idx, undefined, undefined, { hpMul: hpMul }); s.stage = 1;
        if (!s.boss) s.stage = 3;
      }
    } else if (s.stage === 1) {
      if (!s.boss || s.boss.dead || s.boss.hp <= 0) {
        s.idx++; fxFlash('#f6c945', .2);
        if (s.idx >= CB.BOSSES.length) { CB.endRun(true); s.stage = 9; return; }
        CB.drop('cofre_oro', P.x + 22, P.y + 6, 2); CB.heal(R.stats.maxHp * .5); for (let i = 0; i < 3; i++) CB.gainXp(R.xpNext);
        CB.emit('toast', { icon: 'm_jefes', title: 'Jefe derrotado', txt: 'Siguiente: ' + CB.BOSSES[s.idx].name }); s.stage = 2; s.rest = 12;
      }
    } else if (s.stage === 2) { s.rest -= dt; if (s.rest <= 0) { s.stage = 0; s.timer = 1.5; } }
    else if (s.stage === 3) { s.timer -= dt; if (s.timer < -2) { s.stage = 0; s.timer = 1; } }
  },
  hud() { sync(); if (!R || !R.jf) return null; const s = R.jf, n = CB.BOSSES.length; if (s.stage === 1 && s.boss && !s.boss.dead) return { txt: 'Jefe ' + (s.idx + 1) + '/' + n + ' · ' + CB.BOSSES[s.idx].name, val: s.boss.hp / s.boss.maxHp }; return { txt: 'Jefe ' + mn(n, s.idx + 1) + '/' + n + ' en ' + mx(0, (s.stage === 2 ? s.rest : s.timer) | 0) + ' s', val: s.idx / n }; }
};

/* ============ CARRERA MORTAL ============ */
M.carrera = {
  start(r) {
    R = r; P = R.p; R.fuel = 1; R.fuelItems = []; R.fuelT = 6; R.noEmpty = 0;
    if (CB.cars && CB.cars.activate) { CB.cars.activate(true); R.car.perm = true; R.car.t = R.car.max = 99; }
  },
  update(dt) {
    sync(); if (R.over) return; const car = R.car;
    if (!car.active && R.fuel > 0 && CB.cars && CB.cars.activate) { CB.cars.activate(true); car.perm = true; car.t = car.max = 99; }
    car.perm = true; car.t = car.max = 99;
    // gasolina: dura ~110 s el deposito lleno
    const drain = 1 / 110 * (1 + (R.t / 300) * .35);
    if (R.fuel > 0) { R.fuel = mx(0, R.fuel - drain * dt); if (R.fuel <= 0 && !R.noEmpty) { R.noEmpty = 1.8; fxText(car.x, car.y - 34, '¡SIN GASOLINA!', '#ff4a3a'); fxShake(4); sfx('lose'); } }
    if (R.fuel <= 0 && R.noEmpty > 0) { car.v *= .96; R.noEmpty -= dt; if (R.noEmpty <= 0) { car.perm = false; car.t = 0; CB.endRun(false); } }
    // bidones
    R.fuelT -= dt; const fi = R.fuelItems;
    if (R.fuelT <= 0 && fi.length < 3) { R.fuelT = 10 + rd() * 4; const a = (car.a || 0) + (rd() - .5) * 1.6, d = 170 + rd() * 90; fi.push({ x: car.x + cos(a) * d, y: car.y + sin(a) * d, t: 0 }); }
    for (let i = fi.length - 1; i >= 0; i--) {
      const f = fi[i]; f.t += dt; const dx = f.x - car.x, dy = f.y - car.y;
      if (dx * dx + dy * dy < 22 * 22) { R.fuel = mn(1, R.fuel + .34); fxText(f.x, f.y - 14, '¡Gasolina!', '#e8762c'); fxBurst(f.x, f.y, '#e8762c', 10, 110); sfx('powerup'); fi.splice(i, 1); }
      else if (f.t > 40 || dx * dx + dy * dy > 700 * 700) fi.splice(i, 1);
    }
    modeWin(dt, R.modeDef.dur);
  },
  draw(ctx) {
    sync(); if (!R || !R.fuelItems) return; const t = R.t, v = R.view;
    for (let i = 0; i < R.fuelItems.length; i++) {
      const f = R.fuelItems[i]; ctx.globalAlpha = .3; ctx.fillStyle = '#1e0a32'; ctx.beginPath(); ctx.ellipse(f.x, f.y + 6, 8, 3, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = .4 + .2 * sin(t * 6); ctx.fillStyle = '#e8762c'; ctx.beginPath(); ctx.arc(f.x, f.y - 2, 16, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      spr(ctx, 'k_bidon', 0, f.x, f.y + 4 + sin(t * 4 + i) * 1.5, 1.2, 1);
      if (f.x < v.x + 10 || f.x > v.x + v.w - 10 || f.y < v.y + 10 || f.y > v.y + v.h - 10) { // flecha al borde
        const cx = v.x + v.w / 2, cy = v.y + v.h / 2, dx = f.x - cx, dy = f.y - cy, s = mn(ab(dx) > .01 ? (v.w / 2 - 14) / ab(dx) : 1e9, ab(dy) > .01 ? (v.h / 2 - 14) / ab(dy) : 1e9), an = atan2(dy, dx);
        ctx.save(); ctx.translate(cx + dx * s, cy + dy * s); ctx.rotate(an); ctx.fillStyle = '#14101c'; ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-6, 8); ctx.lineTo(-2, 0); ctx.lineTo(-6, -8); ctx.fill(); ctx.fillStyle = '#e8762c'; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-4, 5.5); ctx.lineTo(-1, 0); ctx.lineTo(-4, -5.5); ctx.fill(); ctx.restore();
      }
    }
  },
  hud() { sync(); if (!R || R.fuel === undefined) return null; return { txt: R.fuel < .2 ? '¡Gasolina baja!' : 'Gasolina', val: R.fuel }; }
};

/* ============ DEFENSA DEL REACTOR ============ */
M.defensa = {
  start(r) {
    R = r; P = R.p; const max = 3500 * (1 + R.worldIdx * .6) * (R.diffDef.id === 'normal' ? 1 : 1.4);
    R.reactor = { x: 0, y: -54, hp: max, max: max, maxHp: max, r: 24 }; R.defWave = 12; R.noAutoEvents = false;
  },
  update(dt) {
    sync(); const rc = R.reactor; if (!rc || R.over) return;
    const dx = P.x - rc.x, dy = P.y - rc.y;
    if (dx * dx + dy * dy < 80 * 80 && rc.hp < rc.max && rc.hp > 0) rc.hp = mn(rc.max, rc.hp + rc.max * .03 * dt);
    if (rc.hp > rc.max) rc.hp = rc.max;
    if (rc.hp <= 0) { rc.hp = 0; fxSprite('x_explosion', rc.x, rc.y, { scale: 2.5, fps: 12 }); fxShake(10); CB.emit('toast', { icon: 'm_defensa', title: 'Reactor destruido', txt: '' }); CB.endRun(false); return; }
    R.defWave -= dt;
    if (R.defWave <= 0) {
      const m = R.t / 60; R.defWave = mx(7, 14 - m * .6); const a = rd() * TAU, d = worldEnemies(R.worldIdx), id = d[(rd() * d.length) | 0].id;
      CB.spawnWave(id, 8 + ((m * 2) | 0), rc.x + cos(a) * 270, rc.y + sin(a) * 270, 45, { hpMul: .9 });
      fxText(rc.x + cos(a) * 160, rc.y + sin(a) * 160, '¡Ataque!', '#ff6a5a');
    }
    modeWin(dt, R.modeDef.dur);
  },
  draw(ctx) {
    sync(); const rc = R && R.reactor; if (!rc) return; const t = R.t, f = rc.hp / rc.max, v = R.view, low = f < .3;
    ctx.globalAlpha = .3; ctx.fillStyle = '#1e0a32'; ctx.beginPath(); ctx.ellipse(rc.x, rc.y + 14, 22, 8, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = .12 + .08 * sin(t * 3); ctx.fillStyle = '#4fd1d9'; ctx.beginPath(); ctx.arc(rc.x, rc.y, 80, 0, TAU); ctx.fill(); ctx.globalAlpha = .35; ctx.strokeStyle = '#4fd1d9'; ctx.lineWidth = 1; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(rc.x, rc.y, 80, t, t + TAU); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    spr(ctx, 'z_reactor', (t * (low ? 12 : 6) | 0) & 3, rc.x, rc.y + 14, 1, 1);
    if (low) { ctx.globalAlpha = .25 + .2 * sin(t * 14); ctx.fillStyle = '#ff2a2a'; ctx.beginPath(); ctx.arc(rc.x, rc.y, 30, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.fillStyle = '#14101c'; ctx.fillRect(rc.x - 17, rc.y - 36, 34, 6); ctx.fillStyle = low ? '#d8383a' : f < .6 ? '#f6c945' : '#4fd1d9'; ctx.fillRect(rc.x - 16, rc.y - 35, 32 * f, 4);
    if (rc.x < v.x + 12 || rc.x > v.x + v.w - 12 || rc.y < v.y + 12 || rc.y > v.y + v.h - 12) {
      const cx = v.x + v.w / 2, cy = v.y + v.h / 2, dx = rc.x - cx, dy = rc.y - cy, s = mn(ab(dx) > .01 ? (v.w / 2 - 14) / ab(dx) : 1e9, ab(dy) > .01 ? (v.h / 2 - 14) / ab(dy) : 1e9), an = atan2(dy, dx);
      ctx.save(); ctx.translate(cx + dx * s, cy + dy * s); ctx.rotate(an); ctx.fillStyle = '#14101c'; ctx.beginPath(); ctx.moveTo(11, 0); ctx.lineTo(-6, 8); ctx.lineTo(-2, 0); ctx.lineTo(-6, -8); ctx.fill(); ctx.fillStyle = low ? '#d8383a' : '#4fd1d9'; ctx.beginPath(); ctx.moveTo(8, 0); ctx.lineTo(-4, 5.5); ctx.lineTo(-1, 0); ctx.lineTo(-4, -5.5); ctx.fill(); ctx.restore();
    }
  },
  hud() { sync(); if (!R || !R.reactor) return null; const rc = R.reactor; return { txt: 'Reactor ' + Math.round(rc.hp / rc.max * 100) + '%', val: rc.hp / rc.max }; }
};
})(window.CB);
