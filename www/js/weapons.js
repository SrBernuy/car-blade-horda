/* Car Blade: Horda · © 2026 SrBernuy (github.com/SrBernuy) · PolyForm Noncommercial 1.0.0, ver LICENSE */
/* ARMAS - comportamiento propio de las 27 armas y sus evoluciones, pasivos, recalculo de estadisticas, elecciones de nivel y cofres.
   Contrato: CB.weapons{add,levelUp,evolve,canEvolve,update,drawUnder,drawOver,zone,strike}, CB.passives.add, CB.recalc, CB.levelChoices, CB.applyChoice, CB.openChest.
   Se asume que ctx llega ya trasladado a coordenadas de mundo (ctx.translate(-cam)). */
(function (CB) {
'use strict';
const PI = Math.PI, TAU = PI * 2, cos = Math.cos, sin = Math.sin, sqrt = Math.sqrt, atan2 = Math.atan2, mn = Math.min, mx = Math.max, ab = Math.abs, rd = Math.random;
const W = CB.weapons = CB.weapons || {}, PS = CB.passives = CB.passives || {};
const DEF = {}, PDEF = {};
CB.WEAPONS.forEach(d => { DEF[d.id] = d; });
CB.PASSIVES.forEach(d => { PDEF[d.id] = d; });
const MAXLV = 8;

/* ---------- envoltorios seguros de efectos ---------- */
function fxSprite(n, x, y, o) { const f = CB.fx; if (f && f.sprite) f.sprite(n, x, y, o); }
function fxBurst(x, y, c, n, s) { const f = CB.fx; if (f && f.burst) f.burst(x, y, c, n, s); }
function fxText(x, y, t, c) { const f = CB.fx; if (f && f.text) f.text(x, y, t, c); }
function fxRing(x, y, r, c) { const f = CB.fx; if (f && f.ring) f.ring(x, y, r, c); }
function fxShake(p) { const f = CB.fx; if (f && f.shake) f.shake(p); }
function fxFlash(c, t) { const f = CB.fx; if (f && f.flash) f.flash(c, t); }
function fxBeam(x1, y1, x2, y2, c, w, t) { const f = CB.fx; if (f && f.beam) f.beam(x1, y1, x2, y2, c, w, t); }
function fxBolt(x1, y1, x2, y2, c, w, t) { const f = CB.fx; if (f && f.bolt) f.bolt(x1, y1, x2, y2, c, w, t); else fxBeam(x1, y1, x2, y2, c, w || 2, t || .15); }
function sfx(n, o) { if (CB.sfx) CB.sfx(n, o); }

/* ---------- estado ---------- */
let R = null, P = null, lastRun = null, fdx = 1, fdy = 0;
const shotFree = [], slFree = [], zoneFree = [], stFree = [], mineFree = [], orbFree = [];
const slashes = [], zones = [], strikes = [], mines = [];
const BA = [], BB = [], BC = [], EX = new Set(), CHN = new Set();
const HO = { src: '', crit: undefined, kb: 0, kx: 0, ky: 0, elem: null, noNum: false };
const EO = { src: '', kb: 0, elem: null };
const DO = { rot: 0, sx: 1, sy: 1, alpha: 1, flip: false, white: false };
const TUNE = {}; /* multiplicador de dano por arma (equilibrado con la tabla de DPS) */
CB.WTUNE = TUNE;
const EVF = {}; /* factor de dano extra de la evolucion (equilibrado) */
CB.WEVF = EVF;
/*TUNE_BEGIN*/
Object.assign(TUNE, {"katana":2.442,"pistola":2.554,"cuchillos":2.243,"escopeta":2.838,"granada":0.57,"aura":6,"dagas":1.893,"hacha":3.993,"ballesta":0.896,"martillo":0.486,"chakram":0.495,"mangual":2.594,"subfusil":1.741,"lanza":1.791,"orbe":4.027,"maza":4.396,"minas":1.035,"lanzallamas":0.347,"rayo":1.521,"espadon":0.483,"francotirador":0.329,"drones":5.57,"alabarda":0.435,"minigun":1.43,"guadana":1.575,"plasma":0.653,"bazuca":0.521});
Object.assign(EVF, {"katana":0.329,"pistola":0.268,"cuchillos":0.423,"escopeta":0.28,"granada":0.71,"aura":0.2,"dagas":0.339,"hacha":0.2,"ballesta":0.682,"martillo":0.932,"chakram":1.684,"mangual":0.236,"subfusil":0.914,"lanza":0.713,"orbe":0.253,"maza":0.231,"minas":0.2,"lanzallamas":2.2,"rayo":0.615,"espadon":0.325,"francotirador":0.503,"drones":0.293,"alabarda":1.075,"minigun":0.273,"guadana":0.547,"plasma":0.35,"bazuca":0.732});

/*NEW12_BEGIN*/
Object.assign(TUNE, {"bumeran":0.744,"latigo":1.14,"clavadora":1.454,"guantelete":0.734,"arpon":1.09,"motosierra":1.731,"crio":0.561,"acido":0.211,"sonico":0.224,"disco":0.739,"laser":0.219,"bifilo":0.746});
Object.assign(EVF, {"bumeran":0.84,"latigo":1.064,"clavadora":0.211,"guantelete":1.044,"arpon":0.55,"motosierra":1.123,"crio":1.763,"acido":0.429,"sonico":1.95,"disco":0.54,"laser":1.944,"bifilo":0.808});
/*NEW12_END*/
/*TUNE_END*/
function sync() { R = CB.run; P = R ? R.p : null; }
function wrapA(a) { a %= TAU; if (a > PI) a -= TAU; else if (a < -PI) a += TAU; return a; }
function face() {
  let x = P.fx || 0, y = P.fy || 0; const l = x * x + y * y;
  if (l < .0001) { x = P.flip ? -1 : 1; y = 0; } else { const il = 1 / sqrt(l); x *= il; y *= il; }
  fdx = x; fdy = y;
}
function gather(buf, x, y, r) { const q = CB.query(x, y, r), n = q.length; for (let i = 0; i < n; i++) buf[i] = q[i]; return n; }
function hit(e, dmg, src, kb, kx, ky, elem, crit, noNum) {
  HO.src = src; HO.crit = crit ? true : undefined; HO.kb = kb || 0; HO.kx = kx || 0; HO.ky = ky || 0; HO.elem = elem || null; HO.noNum = !!noNum;
  return CB.hitEnemy(e, dmg, HO);
}
function boom(x, y, r, dmg, src, kb, elem) {
  EO.src = src; EO.kb = kb || 0; EO.elem = elem || null;
  CB.explode(x, y, r, dmg, EO);
}
function spr(ctx, name, fr, x, y, rot, sc, al) {
  DO.rot = rot || 0; DO.sx = sc == null ? 1 : sc; DO.sy = DO.sx; DO.alpha = al == null ? 1 : al; DO.flip = false; DO.white = false;
  CB.draw(ctx, name, fr, x, y, DO);
}
function sprW(ctx, name, fr, x, y, rot, sc) { DO.rot = rot || 0; DO.sx = DO.sy = sc || 1; DO.alpha = 1; DO.flip = false; DO.white = true; CB.draw(ctx, name, fr, x, y, DO); DO.white = false; }
function circle(ctx, x, y, r, col, al) { ctx.globalAlpha = al; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); }
const hLenCache = {};
function spriteLen(name) {
  let v = hLenCache[name]; if (v) return v;
  const f = CB.ATLAS && CB.ATLAS.f && CB.ATLAS.f[name + '_00'];
  v = f ? mx(8, f[3] - f[5]) : 28; hLenCache[name] = v; return v;
}
/* memoria de golpes por entidad (evita golpear cada frame al mismo enemigo) */
function memoInit(o, n) { n = n || 12; o.hl = new Array(n).fill(null); o.ht = new Float64Array(n); o.hi = 0; }
function memoReset(o) { const hl = o.hl; for (let i = 0; i < hl.length; i++) hl[i] = null; o.hi = 0; }
function canHit(o, e, t, gap) {
  const hl = o.hl, n = hl.length;
  for (let i = 0; i < n; i++) if (hl[i] === e) { if (t - o.ht[i] < gap) return false; o.ht[i] = t; return true; }
  const i = o.hi; hl[i] = e; o.ht[i] = t; o.hi = (i + 1) % n; return true;
}
function critRoll(p) { return rd() < p; }
function enemiesNear(x, y, r) { return CB.nearest ? CB.nearest(x, y, r) : null; }
function nearestExcept(x, y, r, ex) { return CB.nearest(x, y, r, ex); }
function heal(v) { if (CB.heal) CB.heal(v); }
function dmgNum(w) { return w.s.dmg; }

/* ---------- proyectiles ---------- */
function newShot() { const s = { x: 0, y: 0 }; memoInit(s); return s; }
function mkShot(w, kind) {
  const s = shotFree.pop() || newShot(); R.shots.push(s);
  s.kind = kind; s.w = w; s.wid = w ? w.id : 'x'; s.x = s.y = s.vx = s.vy = 0; s.r = 4; s.dmg = 1; s.life = 1; s.t = 0; s.pierce = 0;
  s.spr = 'p_bala'; s.fr = 0; s.sc = 1; s.rot = 0; s.spin = 0; s.rotv = true; s.elem = null; s.kb = 0; s.crit = false; s.rehit = 99; s.dead = false;
  s.gx = 0; s.gy = 0; s.ax = 0; s.ay = 0; s.turn = 0; s.acc = 0; s.bounce = 0; s.tgt = null; s.aoe = 0; s.aoeDmg = 0; s.gen = 0; s.a0 = 0; s.rad = 0; s.trail = null; s.tt = 0;
  s.glow = null; s.maxSp = 0; s.sx = 0; s.sy = 0; s.hole = false; s.evo = false; s.fl = 0; s.stun = 0; s.drawMode = 0;
  s.freeze = 0; s.nail = 0; s.ea = 0; s.eb = 0; s.dx = 0; s.dy = 0; s.split = false; s.hs = false; s.ice = false; s.acid = false;
  s.dur0 = 1; s.zh = 0; s.z = 0; s.area = 0; s.life0 = 1; s.r0 = 4; s.grow = 1; s.trailT = 0; s.tw = 0; s.hl2 = 0;
  memoReset(s); return s;
}
function polar(s, ang, sp) { s.vx = cos(ang) * sp; s.vy = sin(ang) * sp; s.rot = ang; }
function killShot(s) { s.dead = true; }

function shotHitEnemy(s, e) {
  const l = sqrt(s.vx * s.vx + s.vy * s.vy) || 1;
  hit(e, s.dmg, s.wid, s.kb < 0 && e.def && e.def.ai === 'tank' ? 0 : s.kb, s.vx / l, s.vy / l, s.elem, s.crit);
  if (s.nail && e.st && !e.dead) {
    e.st.slow = mx(e.st.slow || 0, 1.6); e.st.stun = mx(e.st.stun || 0, .18);
    if (s.nail === 2) { const z = stAdd('nail', e.x, e.y, 2); z.tgt = e; z.dmg = s.dmg * 1.8; z.r = 34; z.src = s.wid; z.dur = .05; z.kb = 110; z.elem = 'fuego'; }
  }
  if (s.freeze) freezeHit(e, s.freeze);
  if (s.stun && e.st) e.st.stun = mx(e.st.stun || 0, s.stun);
  if (s.aoe) boom(e.x, e.y, s.aoe, s.aoeDmg, s.wid, s.kb, s.elem);
  s.pierce--;
  if (s.bounce > 0 && !e.dead) {
    EX.clear(); const n2 = nearestExcept(e.x, e.y, 150, EX);
    let best = null, bd = 1e9; const arr = R.enemies;
    for (let i = 0; i < arr.length; i++) { const o = arr[i]; if (o === e || o.dead) continue; const dx = o.x - e.x, dy = o.y - e.y, d2 = dx * dx + dy * dy; if (d2 < bd && d2 < 22500 && !(s.hl.indexOf(o) >= 0)) { bd = d2; best = o; } }
    if (best) { const dx = best.x - s.x, dy = best.y - s.y, l2 = sqrt(dx * dx + dy * dy) || 1, sp = sqrt(s.vx * s.vx + s.vy * s.vy); s.vx = dx / l2 * sp; s.vy = dy / l2 * sp; s.rot = atan2(s.vy, s.vx); s.bounce--; s.pierce = mx(s.pierce, 0); if (s.split) { if (rd() < .38 && R.shots.length < 200 && s.bounce > 0) { const c = mkShot(s.w, 'disc'), a2 = atan2(s.vy, s.vx) + (rd() < .5 ? .7 : -.7); polar(c, a2, sp); c.x = s.x; c.y = s.y; c.r = s.r; c.dmg = s.dmg * .8; c.life = mn(s.life, 1.6); c.bounce = (s.bounce >> 1); c.spr = s.spr; c.sc = s.sc * .85; c.spin = s.spin; c.rotv = false; c.rehit = 99; c.split = false; c.glow = s.glow; c.trail = s.trail; c.tw = s.tw; c.w = s.w; c.wid = s.wid; fxBurst(s.x, s.y, '#ffb347', 4, 90); } } else fxBeam(e.x, e.y, best.x, best.y, '#cfe9ff', 2, .1); }
    else s.bounce = 0;
  }
  if (s.pierce < 0) killShot(s);
}

function updShots(dt) {
  const arr = R.shots, t = R.t;
  for (let i = arr.length - 1; i >= 0; i--) {
    const s = arr[i];
    if (s.dead) { arr[i] = arr[arr.length - 1]; arr.pop(); shotFree.push(s); continue; }
    const ox = s.x, oy = s.y; s.t += dt; s.life -= dt;
    const k = s.kind;
    let canHitNow = true;
    switch (k) {
      case 'axe': s.vy += s.ay * dt; s.rot += s.spin * dt; break;
      case 'axesp': { s.a0 += s.spin * dt; s.rad += s.acc * dt; s.x = P.x + cos(s.a0) * s.rad; s.y = P.y + sin(s.a0) * s.rad; s.vx = -sin(s.a0); s.vy = cos(s.a0); s.rot += 10 * dt; break; }
      case 'chak': {
        s.rot += 16 * dt;
        if (s.t > s.tt) { // vuelta
          const dx = P.x - s.x, dy = P.y - s.y, d = sqrt(dx * dx + dy * dy) || 1; const sp = mn(s.maxSp * 1.5, sqrt(s.vx * s.vx + s.vy * s.vy) + 700 * dt);
          s.vx = dx / d * sp; s.vy = dy / d * sp; if (d < 14) killShot(s);
        } else { const f = 1 - s.t / s.tt; /* frena al final del viaje */ const sp = s.maxSp * (.35 + .65 * f), l = sqrt(s.vx * s.vx + s.vy * s.vy) || 1; s.vx = s.vx / l * sp; s.vy = s.vy / l * sp; }
        break;
      }
      case 'saw': {
        s.rot += 20 * dt; s.tt -= dt;
        if (s.tt <= 0 || !s.tgt || s.tgt.dead) { s.tt = .25; s.tgt = CB.nearest(s.x, s.y, 240); }
        const tg = s.tgt, l = sqrt(s.vx * s.vx + s.vy * s.vy) || 1;
        if (tg) { const dx = tg.x - s.x, dy = tg.y - s.y, d = sqrt(dx * dx + dy * dy) || 1; s.vx += dx / d * 900 * dt; s.vy += dy / d * 900 * dt; }
        else { const dx = P.x - s.x, dy = P.y - s.y, d = sqrt(dx * dx + dy * dy) || 1; s.vx += (dx / d * 300 - dy / d * 200) * dt; s.vy += (dy / d * 300 + dx / d * 200) * dt; }
        const l2 = sqrt(s.vx * s.vx + s.vy * s.vy) || 1; s.vx = s.vx / l2 * s.maxSp; s.vy = s.vy / l2 * s.maxSp; break;
      }
      case 'gren': {
        const u = mn(1, s.t / s.dur0); s.x = s.sx + (s.gx - s.sx) * u; s.y = s.sy + (s.gy - s.sy) * u; s.z = sin(u * PI) * s.zh; s.rot += s.spin * dt; canHitNow = false;
        if (u >= 1) { grenBoom(s); killShot(s); }
        break;
      }
      case 'missile': {
        const sp0 = sqrt(s.vx * s.vx + s.vy * s.vy); const sp = mn(s.maxSp, sp0 + s.acc * dt);
        if (s.turn > 0) {
          s.tt -= dt; if (s.tt <= 0 || !s.tgt || s.tgt.dead) { s.tt = .2; s.tgt = CB.nearest(s.x, s.y, s.fl ? 420 : 260); }
          const tg = s.tgt; let ang = atan2(s.vy, s.vx);
          if (tg) { const da = wrapA(atan2(tg.y - s.y, tg.x - s.x) - ang), mxT = s.turn * dt; ang += da > mxT ? mxT : da < -mxT ? -mxT : da; }
          s.vx = cos(ang) * sp; s.vy = sin(ang) * sp; s.rot = ang;
        } else { const l = sp0 || 1; s.vx = s.vx / l * sp; s.vy = s.vy / l * sp; }
        s.trailT = (s.trailT || 0) - dt; if (s.trailT <= 0) { s.trailT = .05; fxSprite('x_humo', s.x - s.vx * .02, s.y - s.vy * .02, { scale: .5 }); }
        break;
      }
      case 'plasma': { s.rot += 6 * dt; s.r = s.r0 * (1 + mn(1.3, s.t * 1.1)); if (s.hole && s.t > .85) { plasmaHole(s); killShot(s); } break; }
      case 'soul': {
        s.tt -= dt; if (s.tt <= 0 || !s.tgt || s.tgt.dead) { s.tt = .2; s.tgt = CB.nearest(s.x, s.y, 300); }
        const tg = s.tgt; if (tg) { const dx = tg.x - s.x, dy = tg.y - s.y, d = sqrt(dx * dx + dy * dy) || 1; s.vx += dx / d * 1100 * dt; s.vy += dy / d * 1100 * dt; }
        const l = sqrt(s.vx * s.vx + s.vy * s.vy) || 1, m = mn(l, 260); s.vx = s.vx / l * m; s.vy = s.vy / l * m; s.rot = atan2(s.vy, s.vx); break;
      }
      case 'flame': { const f = s.t / s.life0; s.r = s.r0 * (1 + f * s.grow); break; }
      case 'moon': s.rot += 0; break;
      case 'boom': {
        if (s.spin) { s.a0 += s.spin * dt; s.dx = cos(s.a0); s.dy = sin(s.a0); }
        const ph = PI + TAU * (s.t / s.dur0), c = cos(ph), sn = sin(ph), cx = P.x + s.dx * s.ea, cy = P.y + s.dy * s.ea;
        s.x = cx + s.dx * s.ea * c - s.dy * s.eb * sn; s.y = cy + s.dy * s.ea * c + s.dx * s.eb * sn; s.rot += 18 * dt; s.vx = s.vy = 0;
        if (s.t >= s.dur0) killShot(s); break;
      }
      case 'sonic': s.r = s.r0 * (1 + s.t * 1.6); break;
      case 'disc': s.rot += s.spin * dt; break;
      default: break;
    }
    if (k !== 'axesp') { s.x += s.vx * dt; s.y += s.vy * dt; }
    if (s.life <= 0) { if (k === 'gren') { grenBoom(s); } else if (k === 'missile') missileBoom(s); killShot(s); continue; }
    if (s.dead) continue;
    if (!canHitNow || s.r <= 0) continue;
    const mdx = s.x - ox, mdy = s.y - oy, ml2 = mdx * mdx + mdy * mdy, mlen = ml2 > 64 ? sqrt(ml2) : 0;
    const n = gather(BA, (s.x + ox) * .5, (s.y + oy) * .5, s.r + 26 + mlen * .5);
    for (let j = 0; j < n; j++) {
      const e = BA[j]; if (e.dead) continue;
      let dx, dy;
      if (mlen) { let u = ((e.x - ox) * mdx + (e.y - oy) * mdy) / ml2; u = u < 0 ? 0 : u > 1 ? 1 : u; dx = e.x - (ox + mdx * u); dy = e.y - (oy + mdy * u); } else { dx = e.x - s.x; dy = e.y - s.y; }
      const rr = e.r + s.r;
      if (dx * dx + dy * dy > rr * rr) continue;
      if (!canHit(s, e, t, s.rehit)) continue;
      if (k === 'missile') { missileBoom(s); killShot(s); break; }
      if (k === 'plasma' && s.hole) { plasmaHole(s); killShot(s); break; }
      shotHitEnemy(s, e);
      if (s.dead) break;
    }
  }
}
function missileBoom(s) {
  const a = s.area; boom(s.x, s.y, a, s.dmg, s.wid, s.kb, s.elem); fxShake(2.5); fxRing(s.x, s.y, a, s.fl ? '#ff8a2c' : '#ffd06a');
  if (s.fl) zoneAdd(s.x, s.y, a * .55, 1.8, s.dmg * .12, 'fuego', 'fire', 0, .3, s.wid);
}
function grenBoom(s) {
  if (s.acid) { acidLand(s); return; }
  const a = s.area; boom(s.x, s.y, a, s.dmg, s.wid, s.kb, s.elem); fxShake(s.gen ? 1 : 3); fxRing(s.x, s.y, a, s.gen ? '#ff8a2c' : '#ffd06a');
  if (s.evo && !s.gen) {
    for (let i = 0; i < 5; i++) {
      const m = mkShot(s.w, 'gren'), ang = i / 5 * TAU + rd(), d = 50 + rd() * 36;
      m.sx = s.x; m.sy = s.y; m.x = s.x; m.y = s.y; m.gx = s.x + cos(ang) * d; m.gy = s.y + sin(ang) * d; m.dur0 = .4 + rd() * .15; m.life = m.dur0 + .05; m.zh = 22;
      m.r = 0; m.dmg = s.dmg * .5; m.area = s.area * .62; m.kb = s.kb * .5; m.elem = 'fuego'; m.spr = 'p_granada'; m.sc = .75; m.spin = 12; m.gen = 1; m.evo = true;
    }
  }
}
function plasmaHole(s) {
  zoneAdd(s.x, s.y, 56, 3.0, s.dmg * .09, 'rayo', 'hole', 80, .2, s.wid);
  fxRing(s.x, s.y, 62, '#b04bff'); fxShake(2);
}

/* ---------- tajos ---------- */
function newSlash() { const s = {}; memoInit(s, 80); return s; }
function mkSlash(w) {
  const s = slFree.pop() || newSlash(); slashes.push(s); memoReset(s);
  s.w = w; s.wid = w.id; s.x = P.x; s.y = P.y; s.fp = true; s.a0 = 0; s.a1 = 0; s.t = 0; s.dur = .2; s.delay = 0; s.tail = .12; s.reach = 40; s.hw = .6; s.rect = false; s.hwid = 8;
  s.dmg = 1; s.elem = null; s.kb = 0; s.stun = 0; s.tip = 1; s.steal = false; s.critP = 0; s.col = '#ffffff'; s.col2 = '#9fdcff'; s.hspr = null; s.xs = true; s.kind = 0; s.shake = 0;
  s.fix = false; s.ez = 1; s.hits = 0; s.healed = 0; s.started = false; s.end = 0; s.sc = 1; s.thick = 1; s.cut = false; s.ox = 0; s.oy = 0; s.hrot = 0; s.fire = 0;
  return s;
}
function slashHit(s) {
  const prog = mn(1, s.t / s.dur), pr = s.ez === 1 ? 1 - (1 - prog) * (1 - prog) : s.ez === 2 ? prog * prog : prog;
  const reach = s.reach, n = gather(BB, s.x, s.y, reach + 26), S = s.a1 - s.a0, aS = ab(S), sg = S < 0 ? -1 : 1, t = R.t;
  const ca = cos(s.a0), sa = sin(s.a0);
  for (let i = 0; i < n; i++) {
    const e = BB[i]; if (e.dead) continue;
    const dx = e.x - s.x, dy = e.y - s.y, d = sqrt(dx * dx + dy * dy);
    if (d > reach + e.r) continue;
    let ok = false;
    if (s.rect) {
      const along = dx * ca + dy * sa, perp = ab(dx * sa - dy * ca);
      ok = along > -e.r && along < reach * (.35 + .65 * pr) + e.r && perp < s.hwid + e.r;
    } else if (aS < .01) {
      ok = ab(wrapA(atan2(dy, dx) - s.a0)) <= s.hw + e.r / (d + 6);
    } else {
      let u = ((atan2(dy, dx) - s.a0) * sg) % TAU; if (u < 0) u += TAU;
      const pad = .1 + e.r / (d + 8); if (u > TAU - pad) u = 0;
      ok = u <= aS + pad && u / aS <= pr + .06;
    }
    if (!ok || !canHit(s, e, t, 999)) continue;
    const il = 1 / (d || 1);
    const crit = s.critP > 0 && critRoll(s.critP);
    hit(e, s.dmg * (s.tip > 1 && d > reach * .62 ? s.tip : 1), s.wid, s.kb, dx * il, dy * il, s.elem, crit);
    if (s.stun && e.st) e.st.stun = mx(e.st.stun || 0, s.stun);
    if (s.zap && s.hits < 6 && !e.dead) { CHN.clear(); CHN.add(e); const o = CB.nearest(e.x, e.y, 80, CHN); if (o) { hit(o, s.dmg * .5, s.wid, 0, 0, 0, 'rayo'); fxBolt(e.x, e.y - 4, o.x, o.y - 4, '#bfefff', 2, .14); } }
    s.hits++;
    if (s.hits < 8) fxSprite('x_impacto', e.x, e.y, null);
  }
}
function slashHitFx(s) { if (s.steal && s.hits > s.healed) { heal(mn(3, (s.hits - s.healed) * .4)); s.healed = s.hits; } }
function updSlashes(dt) {
  for (let i = slashes.length - 1; i >= 0; i--) {
    const s = slashes[i];
    if (s.delay > 0) { s.delay -= dt; if (s.delay > 0) continue; }
    if (!s.started) { s.started = true; if (s.shake) fxShake(s.shake); }
    s.t += dt;
    if (s.fp) { s.x = P.x + s.ox; s.y = P.y + s.oy; }
    if (s.t <= s.dur + .03) { slashHit(s); slashHitFx(s); }
    if (s.t >= s.dur + s.tail) {
      if (s.end) slashEnd(s);
      slashes[i] = slashes[slashes.length - 1]; slashes.pop(); slFree.push(s);
    }
  }
}
function slashEnd(s) {
  if (s.end === 1) { // luna creciente: dos cuchillas de viento
    const w = s.w, sp = w.s;
    for (let k = 0; k < 2; k++) {
      const m = mkShot(w, 'moon'), ang = k ? s.a0 : s.a1; polar(m, ang, 260); m.x = P.x; m.y = P.y; m.r = 14; m.dmg = s.dmg * .55; m.life = .65; m.pierce = 99; m.rehit = 99; m.spr = 'p_medialuna'; m.sc = 1.1; m.kb = 60; m.glow = '#9fe8ff';
    }
  }
}
function drawWhip(ctx, s) {
  const prog = mn(1, s.t / s.dur), ext = prog < .55 ? prog / .55 : 1 - (prog - .55) / .45 * .6, L = s.reach * ext, a = s.a0, ca = cos(a), sa = sin(a), nx = -sa * s.bend, ny = ca * s.bend, fade = s.t > s.dur ? mx(0, 1 - (s.t - s.dur) / s.tail) : 1;
  const bend = s.reach * .28 * sin(prog * PI) * (1 - prog * .3), N = 14, ev = s.zap;
  for (let k = 1; k <= N; k++) {
    const u = k / N, off = bend * sin(u * PI) * (prog < .55 ? 1 : -.4), px = s.x + ca * L * u + nx * off, py = s.y + sa * L * u + ny * off - 3;
    spr(ctx, 'p_eslabon', 0, px, py, a + (k & 1 ? PI * .5 : 0) + off * .02, ev ? 1.05 : 1, fade);
    if (ev && (k & 3) === 0) circle(ctx, px, py, 4, '#7fe8ff', .22 * fade);
  }
  const tx = s.x + ca * L, ty = s.y + sa * L - 3; circle(ctx, tx, ty, ev ? 5 : 3.5, ev ? '#bfefff' : '#ffffff', .9 * fade);
}
function drawSlash(ctx, s) {
  if (s.delay > 0) return;
  if (s.kind === 5) { drawWhip(ctx, s); return; }
  const prog = mn(1, s.t / s.dur), pr = s.ez === 1 ? 1 - (1 - prog) * (1 - prog) : s.ez === 2 ? prog * prog : prog;
  const S = s.a1 - s.a0, aS = ab(S), x = s.x, y = s.y, fade = s.t > s.dur ? mx(0, 1 - (s.t - s.dur) / s.tail) : 1;
  const cur = s.a0 + S * pr;
  if (aS > .01 && s.xs) {
    // estela degradada
    const span = mn(aS * pr, s.kind === 3 ? 3.4 : 2.2), segs = 6; ctx.lineCap = 'round';
    for (let k = 0; k < segs; k++) {
      const f0 = k / segs, f1 = (k + 1) / segs, sgn = S < 0 ? -1 : 1;
      const A0 = cur - sgn * span * (1 - f0), A1 = cur - sgn * span * (1 - f1);
      ctx.globalAlpha = (.08 + .62 * f1) * fade; ctx.strokeStyle = s.col2; ctx.lineWidth = (3 + 9 * f1) * s.thick;
      ctx.beginPath(); ctx.arc(x, y, s.reach * .74, mn(A0, A1), mx(A0, A1)); ctx.stroke();
      ctx.globalAlpha = (.1 + .8 * f1) * fade; ctx.strokeStyle = s.col; ctx.lineWidth = (1 + 3 * f1) * s.thick;
      ctx.beginPath(); ctx.arc(x, y, s.reach * .74, mn(A0, A1), mx(A0, A1)); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  if (s.xs && s.kind !== 4) {
    const mid = (s.a0 + cur) * .5, fr = mn(4, (prog * 5) | 0);
    spr(ctx, 'x_tajo', fr, x + cos(mid) * s.reach * .5, y + sin(mid) * s.reach * .5, aS > .01 ? mid + (S < 0 ? -PI * .5 : PI * .5) * 0 : s.a0, s.reach / 34 * s.thick, fade);
  }
  if (s.hspr) {
    const sc = s.fix ? s.sc : s.sc * mn(s.kind === 1 ? 1.5 : 3, s.reach * .92 / spriteLen(s.hspr));
    if (s.kind === 1) { // estocada: el arma sale y vuelve
      const ext = prog < .35 ? prog / .35 : 1 - (prog - .35) / .65 * .75; const off = s.reach * (.25 + .75 * ext) - spriteLen(s.hspr) * sc * .55;
      spr(ctx, s.hspr, 0, x + cos(s.a0) * off, y + sin(s.a0) * off, s.a0 + s.hrot, sc, fade);
    } else spr(ctx, s.hspr, 0, x + cos(cur) * 4, y + sin(cur) * 4, cur + s.hrot, sc, fade);
  }
}

/* ---------- zonas persistentes ---------- */
function zoneAdd(x, y, r, dur, dmg, elem, kind, pull, tick, src) {
  const z = zoneFree.pop() || { hl: null }; zones.push(z);
  z.x = x; z.y = y; z.r = r; z.dur = dur; z.t = 0; z.dmg = dmg; z.elem = elem; z.kind = kind; z.pull = pull; z.tick = tick || .3; z.tc = tick || .3; z.src = src; z.end = 0; z.col = '#7bd33f'; z.chase = false; z.tg = null; z.cz = 0;
  return z;
}
W.zone = function (x, y, r, dur, dmg, elem, kind, pull, tick, src) { sync(); if (!R) return; return zoneAdd(x, y, r, dur, dmg, elem, kind, pull, tick, src || 'car'); };
function updZones(dt) {
  for (let i = zones.length - 1; i >= 0; i--) {
    const z = zones[i]; z.t += dt; z.tc -= dt;
    if (z.t >= z.dur) {
      if (z.kind === 'hole') { boom(z.x, z.y, z.r * 1.15, z.dmg * 12, z.src, 160, 'rayo'); fxShake(4); fxRing(z.x, z.y, z.r * 1.2, '#d9a0ff'); }
      zones[i] = zones[zones.length - 1]; zones.pop(); zoneFree.push(z); continue;
    }
    if (z.chase) { z.cz -= dt; if (z.cz <= 0) { z.cz = .35; z.tg = CB.nearest(z.x, z.y, 260); } const g = z.tg; if (g && !g.dead) { const gx = g.x - z.x, gy = g.y - z.y, gd = sqrt(gx * gx + gy * gy) || 1; if (gd > 6) { z.x += gx / gd * 42 * dt; z.y += gy / gd * 42 * dt; } } }
    const doTick = z.tc <= 0; if (doTick) z.tc += z.tick;
    if (doTick || z.pull) {
      const n = gather(BC, z.x, z.y, z.r + 24);
      for (let j = 0; j < n; j++) {
        const e = BC[j]; if (e.dead) continue;
        const dx = z.x - e.x, dy = z.y - e.y, d = sqrt(dx * dx + dy * dy);
        if (d > z.r + e.r) continue;
        if (z.pull && !e.boss) { const f = z.pull * dt * (e.elite ? .5 : 1) / (d + 1); e.x += dx * f * mn(1, 30 / (d + 1) + .4); e.y += dy * f * mn(1, 30 / (d + 1) + .4); }
        if (doTick) hit(e, z.dmg, z.src, 0, 0, 0, z.elem, false, true);
      }
    }
    if (z.kind === 'fire' && rd() < dt * 8) fxSprite('x_fuego', z.x + (rd() - .5) * z.r, z.y + (rd() - .5) * z.r, null);
  }
}
function drawZones(ctx) {
  const t = R.t;
  for (let i = 0; i < zones.length; i++) {
    const z = zones[i], f = z.t / z.dur, a = z.dur - z.t < .6 ? (z.dur - z.t) / .6 : 1;
    if (z.kind === 'poison') {
      circle(ctx, z.x, z.y, z.r, '#2b6b17', .28 * a); circle(ctx, z.x, z.y, z.r * .72, '#79d12f', .22 * a);
      ctx.globalAlpha = .55 * a; ctx.strokeStyle = '#b6ff5a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.stroke();
      for (let k = 0; k < 4; k++) { const an = t * 1.3 + k * 1.57, rr = z.r * (.3 + .5 * ((t * .7 + k * .25) % 1)); circle(ctx, z.x + cos(an) * rr, z.y + sin(an) * rr * .8, 2, '#d8ff7a', .6 * a); }
    } else if (z.kind === 'acid') {
      circle(ctx, z.x, z.y, z.r, '#4a6a10', .3 * a); circle(ctx, z.x, z.y, z.r * .78, '#b6e02a', .26 * a); circle(ctx, z.x, z.y, z.r * .4, '#e8ff6a', .18 * a);
      ctx.globalAlpha = .7 * a; ctx.strokeStyle = '#d8ff4a'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, TAU); ctx.stroke();
      for (let k = 0; k < 5; k++) { const an = t * 1.7 + k * 1.26, ph = (t * 1.1 + k * .2) % 1, rr = z.r * (.15 + .65 * ((k * .37) % 1)); circle(ctx, z.x + cos(an + k) * rr, z.y + sin(an + k) * rr * .8 - ph * 4, 1.5 + ph * 1.5, '#f0ff9a', .7 * (1 - ph) * a); }
    } else if (z.kind === 'fire') {
      circle(ctx, z.x, z.y, z.r, '#ff5a1a', .22 * a); circle(ctx, z.x, z.y, z.r * .55, '#ffb347', .3 * a);
    } else if (z.kind === 'hole') {
      const r = z.r; circle(ctx, z.x, z.y, r, '#1a0630', .35); circle(ctx, z.x, z.y, r * .75, '#0a0014', .55); circle(ctx, z.x, z.y, r * .4, '#000', .9);
      ctx.strokeStyle = '#c58bff'; ctx.lineWidth = 2;
      for (let k = 0; k < 3; k++) { const base = t * 5 + k * 2.09, rr = r * (1 - ((t * .9 + k / 3) % 1) * .8); ctx.globalAlpha = .75; ctx.beginPath(); ctx.arc(z.x, z.y, rr, base, base + 1.6); ctx.stroke(); }
      spr(ctx, 'x_anillo', ((t * 8) | 0) % 6, z.x, z.y, 0, r / 22, .5);
    }
  }
  ctx.globalAlpha = 1;
}

/* ---------- impactos diferidos (olas, rayos, virotes, grietas) ---------- */
function stAdd(kind, x, y, delay) {
  const s = stFree.pop() || { hl: null }; strikes.push(s);
  s.kind = kind; s.x = x; s.y = y; s.delay = delay; s.t = 0; s.dmg = 1; s.r = 30; s.r1 = 30; s.dur = .3; s.elem = null; s.src = ''; s.kb = 0; s.stun = 0; s.fx = 0; s.ex = 0; s.ey = 0; s.done = false; s.col = '#fff'; s.w = null; s.tgt = null;
  if (!s.memo) { s.memo = {}; memoInit(s.memo, 80); } memoReset(s.memo);
  return s;
}
W.strike = stAdd;
function updStrikes(dt) {
  for (let i = strikes.length - 1; i >= 0; i--) {
    const s = strikes[i];
    if (s.delay > 0) { s.delay -= dt; if (s.tgt && !s.tgt.dead) { s.x = s.tgt.x; s.y = s.tgt.y; } continue; }
    s.t += dt;
    if (s.kind === 'wave') { // anillo expansivo
      const f = mn(1, s.t / s.dur), cr = s.r1 * (.2 + .8 * f), n = gather(BC, s.x, s.y, cr + 26);
      for (let j = 0; j < n; j++) {
        const e = BC[j]; if (e.dead) continue; const dx = e.x - s.x, dy = e.y - s.y, d = sqrt(dx * dx + dy * dy);
        if (d > cr + e.r || !canHit(s.memo, e, R.t, 999)) continue;
        hit(e, s.dmg, s.src, s.kb, dx / (d || 1), dy / (d || 1), s.elem);
        if (s.stun && e.st) e.st.stun = mx(e.st.stun || 0, s.stun);
      }
    } else if (!s.done) {
      s.done = true;
      if (s.kind === 'burst') { boom(s.x, s.y, s.r, s.dmg, s.src, s.kb, s.elem); fxSprite('x_grieta', s.x, s.y, null); fxShake(1.5); fxBurst(s.x, s.y, '#caa66a', 6, 80); }
      else if (s.kind === 'zap') { fxBolt(s.x, s.y - 150, s.x, s.y, '#bfefff', 3, .2); boom(s.x, s.y, s.r, s.dmg, s.src, s.kb, 'rayo'); fxSprite('x_rayo', s.x, s.y, null); }
      else if (s.kind === 'rain') { boom(s.x, s.y, s.r, s.dmg, s.src, s.kb, s.elem); fxSprite('x_impacto', s.x, s.y, null); fxBurst(s.x, s.y, '#9a8cff', 5, 70); }
      else if (s.kind === 'nail') { boom(s.x, s.y, s.r, s.dmg, s.src, s.kb, s.elem); fxBurst(s.x, s.y, '#ff8a2c', 6, 100); }
    }
    if (s.t >= s.dur + (s.kind === 'rain' || s.kind === 'zap' ? 0 : 0)) { strikes[i] = strikes[strikes.length - 1]; strikes.pop(); stFree.push(s); }
  }
}
function drawStrikes(ctx) {
  for (let i = 0; i < strikes.length; i++) {
    const s = strikes[i];
    if (s.kind === 'wave') {
      if (s.delay > 0) continue; const f = mn(1, s.t / s.dur), cr = s.r1 * (.2 + .8 * f);
      ctx.strokeStyle = s.col; ctx.lineWidth = 5 * (1 - f) + 1.5; ctx.globalAlpha = .85 * (1 - f * .5);
      ctx.beginPath(); ctx.arc(s.x, s.y, cr, 0, TAU); ctx.stroke(); ctx.lineWidth = 2; ctx.globalAlpha = .4; ctx.beginPath(); ctx.arc(s.x, s.y, cr * .78, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
    } else if (s.kind === 'rain') {
      if (s.delay > 0) { ctx.globalAlpha = .25 + .3 * (1 - s.delay / .5); ctx.strokeStyle = '#b9a8ff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
      const u = s.delay > 0 ? 1 - s.delay / .5 : 1; if (!s.done) spr(ctx, 'p_virote', 0, s.x, s.y - (1 - u) * (1 - u) * 190, PI * .5, 1.6, 1);
    } else if (s.kind === 'nail' && s.delay > 0) { const f = 1 - s.delay / 2; ctx.globalAlpha = .5 + .4 * sin(R.t * (8 + f * 30)); ctx.fillStyle = '#ff5a1a'; ctx.beginPath(); ctx.arc(s.x, s.y - 3, 2 + f * 3, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
    } else if (s.kind === 'burst' && s.delay > 0) { ctx.globalAlpha = .5; ctx.fillStyle = '#7a5a30'; ctx.beginPath(); ctx.arc(s.x, s.y, 5, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
  }
}

/* ---------- orbitadores (sierras, orbes, mangual) ---------- */
function syncOrbs(w, n) {
  const a = w.orbs || (w.orbs = []);
  while (a.length < n) { const o = orbFree.pop() || { x: 0, y: 0 }; if (!o.hl) memoInit(o); memoReset(o); o.age = 0; o.r = 9; o.rot = 0; o.rad = 0; o.ang = 0; a.push(o); }
  while (a.length > n) orbFree.push(a.pop());
}
function orbHits(o, s, w, gap, dmg, kb, elem, oxs, oys) {
  const n = gather(BC, o.x, o.y, o.r + 26), t = R.t; let c = 0;
  for (let j = 0; j < n; j++) {
    const e = BC[j]; if (e.dead) continue;
    const dx = e.x - o.x, dy = e.y - o.y, rr = e.r + o.r; if (dx * dx + dy * dy > rr * rr) continue;
    if (!canHit(o, e, t, gap)) continue;
    const ex = e.x - oxs, ey = e.y - oys, l = sqrt(ex * ex + ey * ey) || 1;
    hit(e, dmg, w.id, kb, ex / l, ey / l, elem); c++;
  }
  return c;
}

/* ---------- tablas de comportamiento ---------- */
const FIRE = {}, TICK = {}, PRE = {}, DRAWU = {}, DRAWO = {};
const DIR4 = [0, PI, PI * .5, -PI * .5];
let AX = 1, AY = 0, TG = null;
function aim(range) {
  TG = CB.nearest(P.x, P.y, range);
  if (TG) { const dx = TG.x - P.x, dy = TG.y - P.y, d = sqrt(dx * dx + dy * dy) || 1; AX = dx / d; AY = dy / d; } else { AX = fdx; AY = fdy; }
  return TG;
}
function setBullet(s, w, st, spd, ang, pierce) {
  if (R.mutCannon) { spd *= .7; s.cn = true; }
  polar(s, ang, spd); s.x = P.x; s.y = P.y; s.dmg = st.dmg; s.life = st.dur; s.pierce = pierce == null ? st.pierce : pierce; s.kb = st.kb; s.elem = st.elem;
  if (R.mutCannon) { s.r *= 1.8; s.dmg *= 1.5; s.sc *= 1.6; }
  return s;
}

/* katana */
FIRE.katana = function (w, s) {
  const E = w.evo; aim(150); const ang = atan2(AY, AX), hw = E ? 1.3 : .95;
  for (let i = 0; i < s.amount; i++) {
    const sl = mkSlash(w), base = ang + DIR4[i & 3], rv = (i & 1) ? -1 : 1;
    sl.a0 = base - hw * rv; sl.a1 = base + hw * rv; sl.dur = E ? .22 : .18; sl.delay = i ? .05 + i * .05 : 0; sl.reach = s.area * (E ? 1.6 : 1);
    sl.dmg = s.dmg; sl.kb = s.kb; sl.elem = s.elem; sl.hspr = w.h; sl.col = E ? '#ff7a8a' : '#ffffff'; sl.col2 = E ? '#d8183a' : '#7fcfff'; sl.steal = E; sl.shake = E ? 1.2 : 0; sl.thick = E ? 1.5 : 1; sl.tail = .15;
  }
  sfx('slash');
};
/* dagas gemelas: puñaladas al mas cercano, critico extra */
FIRE.dagas = function (w, s) {
  const E = w.evo, reach = s.area * (E ? 1.25 : 1); EX.clear(); let c = 0;
  const n = s.amount;
  for (let i = 0; i < n; i++) {
    const t = nearestExcept(P.x, P.y, reach * 1.7, EX); if (!t) break; EX.add(t);
    const sl = mkSlash(w), ang = atan2(t.y - P.y, t.x - P.x);
    sl.kind = 1; sl.a0 = sl.a1 = ang; sl.hw = .5; sl.dur = .1; sl.tail = .1; sl.reach = reach; sl.dmg = s.dmg; sl.kb = s.kb; sl.elem = E ? 'veneno' : null; sl.critP = E ? 2 : s.crit + .25;
    sl.hspr = w.h; sl.xs = false; sl.delay = i * .05; sl.col = E ? '#7dff5a' : '#fff'; sl.hrot = 0; sl.sc = E ? 1.2 : 1; c++;
    if (i === 0 && rd() < .5) fxSprite('x_tajo', t.x, t.y, { rot: rd() * TAU });
  }
  return c ? s.cd : false;
};
/* hachas en arco */
FIRE.hacha = function (w, s) {
  face(); const E = w.evo, n = s.amount + (E ? 1 : 0);
  for (let i = 0; i < n; i++) {
    if (E) {
      const sh = mkShot(w, 'axesp'); sh.a0 = rd() * TAU + i / n * TAU; sh.rad = 12; sh.acc = 95; sh.spin = 3.1 * (i & 1 ? -1 : 1); sh.x = P.x; sh.y = P.y; sh.r = 15; sh.dmg = s.dmg; sh.life = s.dur * 1.3; sh.pierce = 999; sh.rehit = .45; sh.kb = s.kb; sh.spr = 'p_hacha'; sh.sc = 1.8; sh.rotv = false; sh.glow = '#ff3a3a'; sh.elem = null;
    } else {
      const sh = mkShot(w, 'axe'), sp = s.speed; sh.x = P.x; sh.y = P.y; sh.vx = fdx * sp * .5 + (i - (n - 1) / 2) * 55 + (rd() - .5) * 30; sh.vy = -sp * .85 + fdy * sp * .25; sh.ay = sp * 1.35;
      sh.r = 9 * s.area; sh.dmg = s.dmg; sh.life = s.dur; sh.pierce = s.pierce; sh.rehit = .5; sh.kb = s.kb; sh.spr = 'p_hacha'; sh.sc = s.area; sh.spin = (fdx < 0 ? -1 : 1) * 12; sh.rotv = false;
    }
  }
};
/* cuchillos */
FIRE.cuchillos = function (w, s) {
  face(); const E = w.evo; aim(260); const a = atan2(AY, AX), n = E ? 2 + ((s.amount * .4) | 0) : s.amount;
  for (let i = 0; i < n; i++) {
    const sh = mkShot(w, 'knife'), da = E ? (rd() - .5) * .9 : (i - (n - 1) / 2) * .13 + (rd() - .5) * .03;
    setBullet(sh, w, s, s.speed * (.93 + rd() * .14), a + da); sh.r = 5; sh.spr = 'p_cuchillo'; sh.sc = E ? 1.15 : 1; if (E) { sh.glow = '#cfe9ff'; sh.trail = '#cfe9ff'; }
  }
};
/* pistola / gemelas neon */
FIRE.pistola = function (w, s) {
  if (!aim(350)) return false;
  const E = w.evo, a = atan2(AY, AX), n = s.amount;
  for (let i = 0; i < n; i++) for (let g = 0; g < (E ? 2 : 1); g++) {
    const sh = mkShot(w, 'bullet'), da = (i - (n - 1) / 2) * .13, side = g ? 1 : -1;
    setBullet(sh, w, s, s.speed, a + da, E ? mx(s.pierce, 1) : s.pierce); sh.r = 3.5;
    if (E) { sh.x += -AY * side * 7; sh.y += AX * side * 7; sh.bounce = 2; sh.glow = g ? '#ff4fd8' : '#4ff0ff'; sh.trail = sh.glow; sh.sc = 1.2; } else sh.trail = '#ffe28a';
  }
  fxBurst(P.x + AX * 12, P.y + AY * 12, E ? '#ff4fd8' : '#ffe28a', 3, 60); sfx('shot');
};
/* escopeta / dragon de plomo */
FIRE.escopeta = function (w, s) {
  aim(230); const E = w.evo, a = atan2(AY, AX), n = Math.round(s.amount * (E ? 1.5 : 1)) + (E ? 1 : 0), cone = E ? .6 : .46;
  for (let i = 0; i < n; i++) {
    const da = (n > 1 ? (i / (n - 1) - .5) * cone * 2 : 0) + (rd() - .5) * .12, sh = mkShot(w, 'pellet');
    setBullet(sh, w, s, s.speed * (.8 + rd() * .35), a + da); sh.life = s.dur * (E ? 1.7 : 1) * (.85 + rd() * .3); sh.r = E ? 7 : 3.5; sh.spr = E ? 'p_llama' : 'p_perdigon'; sh.elem = E ? 'fuego' : s.elem; sh.sc = E ? .9 : 1; sh.drawMode = E ? 1 : 0; sh.life0 = sh.life; sh.rehit = 99;
    if (E) { sh.pierce = mx(s.pierce, 2) + 2; sh.glow = '#ff8a2c'; }
  }
  fxBurst(P.x + AX * 14, P.y + AY * 14, E ? '#ff8a2c' : '#ffe28a', E ? 12 : 6, E ? 140 : 90); fxShake(E ? 1.8 : 1); sfx('shotgun');
};
/* granadas */
function densestSpot(range) {
  const arr = R.enemies; let best = null, bn = -1, tried = 0; const off = (rd() * arr.length) | 0;
  for (let k = 0; k < arr.length && tried < 9; k++) {
    const e = arr[(k + off) % arr.length]; if (e.dead || EX.has(e)) continue; const dx = e.x - P.x, dy = e.y - P.y; if (dx * dx + dy * dy > range * range) continue; tried++;
    let c = 0; for (let j = 0; j < arr.length; j++) { const o = arr[j]; if (o.dead) continue; const ax = o.x - e.x, ay = o.y - e.y; if (ax * ax + ay * ay < 2500) c++; }
    if (c > bn) { bn = c; best = e; }
  }
  return best;
}
FIRE.granada = function (w, s) {
  EX.clear(); let c = 0; const E = w.evo;
  for (let i = 0; i < s.amount; i++) {
    const t = densestSpot(270); if (!t) break; EX.add(t); c++;
    const g = mkShot(w, 'gren'); g.sx = P.x; g.sy = P.y; g.x = P.x; g.y = P.y; g.gx = t.x + (rd() - .5) * 12; g.gy = t.y + (rd() - .5) * 12;
    const d = sqrt((g.gx - P.x) * (g.gx - P.x) + (g.gy - P.y) * (g.gy - P.y)); g.dur0 = .42 + d / 520; g.life = g.dur0 + .1; g.zh = 30 + d * .1; g.r = 0; g.dmg = s.dmg; g.area = s.area * (E ? 1.15 : 1); g.kb = s.kb; g.elem = E ? 'fuego' : null; g.spr = 'p_granada'; g.spin = 11; g.evo = E; g.sc = E ? 1.25 : 1;
  }
  if (!c) return false; sfx('throw');
};
/* campo de sierras */
TICK.aura = function (w, s, dt) {
  const E = w.evo, nb = s.amount + 1 + (E ? 2 : 0), rad = s.area * (E ? 1.55 : 1) * (1 + .06 * sin(R.t * 3)); syncOrbs(w, nb);
  w.oa = (w.oa || 0) + dt * (E ? 4.8 : 3.4); w.acc = w.acc || 0; let c = 0; const dmg = s.dmg * (E ? 1 : 1);
  for (let i = 0; i < nb; i++) {
    const o = w.orbs[i], ang = w.oa + TAU * i / nb; o.x = P.x + cos(ang) * rad; o.y = P.y + sin(ang) * rad; o.r = E ? 15 : 12; o.rot += dt * 14; o.age += dt;
    c += orbHits(o, s, w, s.cd * (E ? .8 : 1), dmg, s.kb, s.elem, P.x, P.y);
  }
  if (E) {
    const arr = R.enemies, lim = rad * 1.4, l2 = lim * lim;
    for (let i = 0; i < arr.length; i++) { const e = arr[i]; if (e.dead || e.boss) continue; const dx = P.x - e.x, dy = P.y - e.y, d2 = dx * dx + dy * dy; if (d2 > l2 || d2 < 400) continue; const d = sqrt(d2), f = 70 * dt * (e.elite ? .45 : 1) / d; e.x += dx * f; e.y += dy * f; }
    w.acc += c; if (w.acc >= 9) { w.acc -= 9; heal(1); fxSprite('x_curar', P.x, P.y - 6, null); }
  }
};
DRAWO.aura = function (ctx, w) {
  if (!w.orbs) return; const E = w.evo;
  if (E) { ctx.globalAlpha = .12; ctx.strokeStyle = '#ff2a3a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(P.x, P.y, w.s.area * 1.55, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
  for (let i = 0; i < w.orbs.length; i++) { const o = w.orbs[i]; if (E) circle(ctx, o.x, o.y, 15, '#ff3a3a', .25); spr(ctx, 'p_sierra', 0, o.x, o.y, o.rot, E ? 1.5 : 1.1, 1); }
  ctx.globalAlpha = 1;
};
/* martillo */
FIRE.martillo = function (w, s) {
  const E = w.evo; aim(160); const ang = atan2(AY, AX), cx = P.x + AX * 26, cy = P.y + AY * 26, waves = s.amount;
  for (let i = 0; i < waves; i++) {
    const del = .2 + i * .26, r = s.area * (E ? 1.35 : 1) * (1 + i * .22);
    if (i === 0) {
      const sl = mkSlash(w); sl.a0 = ang - 1.9; sl.a1 = ang + .15; sl.dur = .2; sl.tail = .1; sl.reach = 46; sl.dmg = 0; sl.hspr = w.h; sl.xs = false; sl.ez = 2; sl.hrot = 0; sl.sc = E ? 1.4 : 1.15; sl.kind = 2; sl.hits = 0;
    }
    const st = stAdd('wave', cx, cy, del); st.dmg = s.dmg * (1 - i * .15); st.r1 = r; st.dur = .26; st.kb = s.kb; st.src = w.id; st.stun = E ? 1 : .35; st.col = E ? '#ffe46a' : '#e8d3a6'; st.elem = E ? 'rayo' : null; st.fx = i;
    const st2 = stAdd('burst', cx, cy, del); st2.dmg = 0; st2.r = 1; st2.dur = .02; st2.src = w.id; st2.kb = 0;
    if (E && i === 0) for (let k = 0; k < 8; k++) { const an = k / 8 * TAU + .3, zz = stAdd('zap', cx + cos(an) * r * 1.25, cy + sin(an) * r * 1.25, del + .12 + k * .03); zz.dmg = s.dmg * .6; zz.r = 30; zz.dur = .05; zz.src = w.id; zz.kb = 80; }
  }
  fxShake(E ? 3.5 : 2);
};
/* chakram / sierra eterna */
FIRE.chakram = function (w, s) {
  const E = w.evo; if (!aim(300) && E) { } const base = atan2(AY, AX), n = s.amount + (E ? 1 : 0);
  for (let i = 0; i < n; i++) {
    const a = base + (i - (n - 1) / 2) * .5, sh = mkShot(w, E ? 'saw' : 'chak');
    polar(sh, a, s.speed * (E ? 1.5 : 1)); sh.x = P.x; sh.y = P.y; sh.maxSp = s.speed * (E ? 1.5 : 1); sh.r = 10 * s.area * (E ? 1.3 : 1); sh.dmg = s.dmg; sh.life = s.dur * (E ? 2.8 : 1); sh.tt = E ? 0 : s.dur * .5; sh.pierce = 9999; sh.rehit = E ? .3 : .35; sh.kb = s.kb;
    sh.spr = E ? 'p_sierra' : 'p_chakram'; sh.sc = s.area * (E ? 1.5 : 1); sh.rotv = false; sh.glow = E ? '#ff9a2a' : null; sh.trail = E ? '#ff9a2a' : '#cfe9ff'; sh.elem = null;
  }
  sfx('throw');
};
/* mangual */
TICK.mangual = function (w, s, dt) {
  const E = w.evo, n = E ? s.amount + 2 : s.amount;
  if (E) syncOrbs(w, n); else { if (w.cd <= 0) { w.life = s.dur; w.cd = s.cd; } if (w.life > 0) { w.life -= dt; syncOrbs(w, n); } else syncOrbs(w, 0); }
  w.oa = (w.oa || 0) + dt * s.speed * (E ? 1.2 : 1); const rad = s.area * (E ? 1.2 : 1) * (1 + .1 * sin(w.oa * 1.7)), nn = w.orbs.length;
  for (let i = 0; i < nn; i++) {
    const o = w.orbs[i], a = w.oa + TAU * i / nn; o.ang = a; o.rad = rad; o.x = P.x + cos(a) * rad; o.y = P.y + sin(a) * rad; o.r = E ? 14 : 11; o.age += dt; o.rot += dt * 9;
    orbHits(o, s, w, .36, s.dmg, s.kb, E ? 'fuego' : s.elem, P.x, P.y);
  }
};
DRAWO.mangual = function (ctx, w) {
  if (!w.orbs) return; const E = w.evo;
  for (let i = 0; i < w.orbs.length; i++) {
    const o = w.orbs[i], links = mx(3, (o.rad / 7) | 0);
    for (let k = 1; k < links; k++) { const f = k / links; spr(ctx, 'p_eslabon', 0, P.x + (o.x - P.x) * f, P.y + (o.y - P.y) * f, o.ang + (k & 1 ? PI * .5 : 0), 1, 1); }
    if (E) { circle(ctx, o.x, o.y, 20, '#ff5a1a', .3); circle(ctx, o.x, o.y, 13, '#ffd06a', .35); }
    spr(ctx, 'p_bolapinchos', 0, o.x, o.y, o.rot, E ? 1.35 : 1.1, 1);
    if (E && rd() < .5) fxSprite('x_fuego', o.x + (rd() - .5) * 10, o.y + (rd() - .5) * 10, null);
  }
  ctx.globalAlpha = 1;
};
/* subfusil / tormenta P-90 */
FIRE.subfusil = function (w, s) {
  const E = w.evo;
  if (E) {
    w.fa = (w.fa || 0) + .39; const n = 6 + s.amount - 1;
    for (let i = 0; i < n; i++) { const sh = mkShot(w, 'bullet'); setBullet(sh, w, s, s.speed * .9, w.fa + TAU * i / n); sh.r = 3.5; sh.trail = '#ffb6f2'; sh.glow = '#ff6fe0'; sh.pierce = mx(1, s.pierce); }
    return s.cd * 1.15;
  }
  if (!aim(330)) return false; const a = atan2(AY, AX);
  for (let i = 0; i < s.amount; i++) { const sh = mkShot(w, 'bullet'); setBullet(sh, w, s, s.speed, a + (rd() - .5) * .22 + (i - (s.amount - 1) / 2) * .08); sh.r = 3; sh.trail = '#ffe28a'; }
  fxBurst(P.x + AX * 11, P.y + AY * 11, '#ffe28a', 1, 50);
};
/* lanza / tridente abisal */
FIRE.lanza = function (w, s) {
  face(); const E = w.evo, reach = s.area * (E ? 1.2 : 1); aim(reach * 1.4); const base = TG ? atan2(AY, AX) : atan2(fdy, fdx);
  for (let i = 0; i < s.amount; i++) {
    const ang = base + (i ? DIR4[(i + 0) & 3] : 0), prongs = E ? 3 : 1;
    for (let k = 0; k < prongs; k++) {
      const sl = mkSlash(w), a = ang + (prongs > 1 ? (k - 1) * .36 : 0);
      sl.rect = true; sl.kind = 1; sl.a0 = sl.a1 = a; sl.dur = .2; sl.tail = .14; sl.reach = reach; sl.hwid = E ? 9 : 8; sl.dmg = s.dmg; sl.kb = s.kb; sl.elem = E ? 'hielo' : null; sl.hspr = w.h; sl.xs = false; sl.delay = i * .12;
      sl.sc = E ? 1.15 : 1; sl.col = E ? '#bfefff' : '#fff'; sl.hrot = 0;
    }
    if (E) fxBurst(P.x + cos(ang) * reach * .8, P.y + sin(ang) * reach * .8, '#bfefff', 4, 90);
  }
};
/* orbes */
TICK.orbe = function (w, s, dt) {
  const E = w.evo; w.oa = (w.oa || 0) + dt * s.speed * (E ? 1.15 : 1);
  if (E) {
    const n1 = s.amount + 1, n2 = s.amount + 2; syncOrbs(w, n1 + n2);
    for (let i = 0; i < n1 + n2; i++) {
      const o = w.orbs[i], inner = i < n1, a = inner ? w.oa + TAU * i / n1 : -w.oa * .8 + TAU * (i - n1) / n2, rad = s.area * (inner ? .62 : 1.2) * (1 + .05 * sin(R.t * 2 + i));
      o.x = P.x + cos(a) * rad; o.y = P.y + sin(a) * rad; o.r = inner ? 10 : 14; o.age += dt; o.rot = i; o.big = inner ? 0 : 1;
      orbHits(o, s, w, .35, s.dmg, s.kb, 'fuego', P.x, P.y);
    }
    return;
  }
  if (w.cd <= 0) { w.life = s.dur; w.cd = s.cd; }
  if (w.life > 0) { w.life -= dt; syncOrbs(w, s.amount); } else syncOrbs(w, 0);
  const n = w.orbs.length;
  for (let i = 0; i < n; i++) {
    const o = w.orbs[i], a = w.oa + TAU * i / n, rad = s.area * (1 + .06 * sin(R.t * 3 + i));
    o.x = P.x + cos(a) * rad; o.y = P.y + sin(a) * rad; o.r = 9; o.age += dt; o.big = 0;
    orbHits(o, s, w, .45, s.dmg, s.kb, s.elem, P.x, P.y);
  }
};
DRAWO.orbe = function (ctx, w) {
  if (!w.orbs) return; const E = w.evo;
  for (let i = 0; i < w.orbs.length; i++) {
    const o = w.orbs[i], sc = mn(1, o.age * 6) * (E ? (o.big ? 1.5 : 1.05) : 1);
    circle(ctx, o.x, o.y, o.r * 1.9 * sc, E ? '#ff6a2a' : '#8f6bff', .25); circle(ctx, o.x, o.y, o.r * 1.2 * sc, E ? '#ffcf6a' : '#c8b6ff', .3);
    spr(ctx, 'p_orbe', 0, o.x, o.y, 0, sc * (E ? (o.big ? 1.4 : 1) : 1), 1);
  }
  ctx.globalAlpha = 1;
};
/* maza / rompetumbas */
FIRE.maza = function (w, s) {
  const E = w.evo; aim(120); const ang = atan2(AY, AX);
  for (let i = 0; i < s.amount; i++) {
    const sl = mkSlash(w), base = ang + (i & 1 ? PI : 0), hw = .8;
    sl.a0 = base - hw; sl.a1 = base + hw * .6; sl.dur = .2; sl.delay = i * .18; sl.reach = s.area * (E ? 1.3 : 1); sl.dmg = s.dmg; sl.kb = s.kb; sl.stun = E ? 1.4 : .9; sl.hspr = w.h; sl.col = '#f5d28a'; sl.col2 = '#c0762a'; sl.shake = 2.5; sl.thick = 1.3; sl.ez = 2; sl.sc = E ? 1.3 : 1; sl.elem = s.elem;
  }
  if (E) for (let k = 1; k <= 5; k++) { const st = stAdd('burst', P.x + AX * (24 + k * 30), P.y + AY * (24 + k * 30), .18 + k * .07); st.dmg = s.dmg * .4; st.r = 30; st.dur = .05; st.src = w.id; st.kb = 120; }
};
/* minas */
FIRE.minas = function (w, s) {
  const E = w.evo; face();
  for (let i = 0; i < s.amount; i++) {
    const m = mineFree.pop() || { x: 0, y: 0 }; mines.push(m);
    m.x = P.x - fdx * 10 + (rd() - .5) * 26; m.y = P.y - fdy * 10 + (rd() - .5) * 26; m.t = 0; m.arm = .7; m.life = s.dur; m.dmg = s.dmg; m.area = s.area * (E ? 1.3 : 1); m.kb = s.kb; m.evo = E; m.wid = w.id; m.elem = s.elem; m.blink = rd();
    if (mines.length > 16) { const o = mines.shift(); mineFree.push(o); }
  }
};
function updMines(dt) {
  for (let i = mines.length - 1; i >= 0; i--) {
    const m = mines[i]; m.t += dt; let go = false;
    if (m.t >= m.life) { mines[i] = mines[mines.length - 1]; mines.pop(); mineFree.push(m); continue; }
    if (m.t > m.arm) { const e = CB.nearest(m.x, m.y, 20); if (e && !e.dead) go = true; }
    if (go) {
      boom(m.x, m.y, m.area, m.dmg, m.wid, m.kb, m.elem); fxShake(2); fxRing(m.x, m.y, m.area, m.evo ? '#7dff5a' : '#ffd06a');
      if (m.evo) { const z = zoneAdd(m.x, m.y, m.area * 1.05, 4.2, m.dmg * .08, 'veneno', 'poison', 0, .4, m.wid); }
      mines[i] = mines[mines.length - 1]; mines.pop(); mineFree.push(m);
    }
  }
}
function drawMines(ctx) {
  for (let i = 0; i < mines.length; i++) {
    const m = mines[i], on = m.t > m.arm, bl = ((R.t * 3 + m.blink) % 1) < .35;
    if (m.evo) circle(ctx, m.x, m.y, 12, '#7dff5a', .18 + (bl ? .12 : 0));
    spr(ctx, 'p_mina', 0, m.x, m.y, 0, m.evo ? 1.15 : 1, on ? 1 : .6);
    if (on && bl) circle(ctx, m.x, m.y - 2, 2.2, m.evo ? '#b6ff5a' : '#ff3a3a', 1);
  }
  ctx.globalAlpha = 1;
}
/* lanzallamas / infierno azul */
TICK.lanzallamas = function (w, s, dt) {
  const E = w.evo; let n = 0;
  if (E) w.fa = (w.fa || 0) + dt * 2.6;
  else if (!aim(180)) { if (w.cd < 0) w.cd = 0; return; }
  const iv = s.cd * (E ? .75 : 1);
  while (w.cd <= 0 && n < 3) {
    w.cd += iv; n++;
    for (let k = 0; k < (E ? 2 : 1); k++) {
      const sh = mkShot(w, 'flame'), a = E ? w.fa + k * PI + (rd() - .5) * .16 : atan2(AY, AX) + (rd() - .5) * .22;
      polar(sh, a, s.speed * (E ? 1.2 : 1) * (.88 + rd() * .24)); sh.x = P.x + cos(a) * 10; sh.y = P.y + sin(a) * 10; sh.life = sh.life0 = s.dur; sh.r0 = 5 * s.area * (E ? 1.15 : 1); sh.r = sh.r0; sh.grow = 1.7; sh.dmg = s.dmg; sh.pierce = 999; sh.rehit = .28; sh.kb = s.kb; sh.elem = 'fuego'; sh.spr = 'p_llama'; sh.evo = E; sh.drawMode = 2;
    }
  }
  if (w.cd > iv) w.cd = iv;
};
/* rayos / tesla suprema */
function chainBolt(w, s, first, jumps, range, dmg, from) {
  CHN.clear(); let cur = first, px = from ? P.x : first.x, py = from ? P.y - 6 : first.y - 120, j = 0;
  while (cur && j <= jumps) {
    if (!cur.dead) hit(cur, dmg, w.id, 0, 0, 0, 'rayo');
    fxBolt(px, py, cur.x, cur.y, w.evo ? '#d4b8ff' : '#bfefff', w.evo ? 3 : 2, .16); CHN.add(cur); px = cur.x; py = cur.y; cur = CB.nearest(px, py, range, CHN); j++;
  }
}
FIRE.rayo = function (w, s) {
  const E = w.evo; EX.clear(); let c = 0;
  for (let i = 0; i < s.amount; i++) {
    const t = nearestExcept(P.x, P.y, 230, EX); if (!t) break; EX.add(t); chainBolt(w, s, t, s.pierce + (E ? 2 : 0), s.area * (E ? 1.3 : 1), s.dmg, true); c++;
  }
  if (!c) return false; fxShake(.8); sfx('zap');
};
PRE.rayo = function (w, s, dt) {
  if (!w.evo) return; w.storm = (w.storm || 0) - dt;
  if (w.storm <= 0) {
    w.storm = .14; const arr = R.enemies; let e = null;
    for (let k = 0; k < 6 && !e; k++) { const o = arr[(rd() * arr.length) | 0]; if (o && !o.dead && ab(o.x - P.x) < 330 && ab(o.y - P.y) < 200) e = o; }
    if (e) { chainBolt(w, s, e, 2, 90, s.dmg * .5, false); if (rd() < .25) fxFlash('#c8b0ff', .08); }
  }
};
/* espadon / matadragones */
FIRE.espadon = function (w, s) {
  const E = w.evo; aim(170); const ang = atan2(AY, AX), hw = 1.25;
  const sl = mkSlash(w); sl.a0 = ang - hw; sl.a1 = ang + hw; sl.dur = .32; sl.reach = s.area * (E ? 1.2 : 1); sl.dmg = s.dmg; sl.kb = s.kb; sl.elem = s.elem; sl.hspr = w.h; sl.col = E ? '#ffe28a' : '#ffffff'; sl.col2 = E ? '#ff8a2c' : '#a8b8d8'; sl.shake = E ? 6 : 4; sl.thick = 2; sl.sc = .8; sl.tail = .2; sl.ez = 1;
  if (E) { const m = mkShot(w, 'moon'); polar(m, ang, 300); m.x = P.x + AX * 30; m.y = P.y + AY * 30; m.r = 24; m.dmg = s.dmg * .75; m.life = .85; m.pierce = 99; m.kb = 80; m.spr = 'p_medialuna'; m.sc = 1.9; m.glow = '#ff9a3a'; m.elem = 'fuego'; }
};
/* francotirador / canon de riel */
FIRE.francotirador = function (w, s) {
  const E = w.evo, arr = R.enemies; EX.clear(); let c = 0;
  for (let k = 0; k < s.amount; k++) {
    let best = null, bh = -1;
    for (let i = 0; i < arr.length; i++) { const e = arr[i]; if (e.dead || EX.has(e)) continue; const dx = e.x - P.x, dy = e.y - P.y; if (dx * dx + dy * dy > 360 * 360) continue; if (e.hp > bh) { bh = e.hp; best = e; } }
    if (!best) break; EX.add(best); c++;
    const dx = best.x - P.x, dy = best.y - P.y, d = sqrt(dx * dx + dy * dy) || 1, ux = dx / d, uy = dy / d;
    if (E) {
      const len = 1100, x2 = P.x + ux * len, y2 = P.y + uy * len;
      for (let i = 0; i < arr.length; i++) { const e = arr[i]; if (e.dead) continue; const ex = e.x - P.x, ey = e.y - P.y, al = ex * ux + ey * uy; if (al < 0 || al > len) continue; if (ab(ex * uy - ey * ux) < 11 + e.r) hit(e, s.dmg, w.id, s.kb, ux, uy, s.elem); }
      fxBeam(P.x, P.y, x2, y2, '#7fe8ff', 9, .25); fxBeam(P.x, P.y, x2, y2, '#ffffff', 3.5, .3); fxShake(4); fxRing(P.x + ux * 16, P.y + uy * 16, 18, '#7fe8ff'); fxFlash('#7fe8ff', .06);
    } else {
      const sh = mkShot(w, 'bullet'); setBullet(sh, w, s, s.speed, atan2(uy, ux), 99); sh.x = P.x + ux * 10; sh.y = P.y + uy * 10; sh.r = 4; sh.trail = '#ffffff'; sh.tw = 2.5; sh.sc = 1.3; sh.life = s.dur + .3; fxShake(1.2); fxBurst(P.x + ux * 14, P.y + uy * 14, '#fff', 3, 90);
    }
  }
  if (!c) return false; sfx('snipe');
};
/* drones */
function newDrone() { return { x: 0, y: 0, cd: 0, st: 0, t: 0, dead: 0, a: 0, tx: 0, ty: 0, fr: 0 }; }
TICK.drones = function (w, s, dt) {
  const E = w.evo, n = s.amount + (E ? 2 : 0); const D = w.drones || (w.drones = []);
  while (D.length < n) { const d = newDrone(); d.x = P.x; d.y = P.y; d.a = D.length * 2.1; d.cd = rd() * .4; D.push(d); }
  while (D.length > n) D.pop();
  w.oa = (w.oa || 0) + dt * 1.4;
  for (let i = 0; i < D.length; i++) {
    const d = D[i]; d.fr += dt * 14;
    if (d.dead > 0) { d.dead -= dt; if (d.dead <= 0) { d.x = P.x; d.y = P.y; d.st = 0; fxRing(P.x, P.y, 16, '#4fd1d9'); } continue; }
    const a = w.oa + TAU * i / D.length, hx = P.x + cos(a) * 38, hy = P.y + sin(a) * 30 - 6;
    if (E && d.st === 1) { // kamikaze en picado
      const dx = d.tx - d.x, dy = d.ty - d.y, l = sqrt(dx * dx + dy * dy) || 1; d.x += dx / l * 300 * dt; d.y += dy / l * 300 * dt; d.t += dt;
      if (l < 12 || d.t > 1.4) { boom(d.x, d.y, 46 * (1 + (s.area - 1) * 0), s.dmg * 3, w.id, 120, 'fuego'); fxShake(1.5); fxRing(d.x, d.y, 46, '#ffb347'); d.dead = 2.6; d.st = 0; d.t = 0; }
      continue;
    }
    d.x += (hx - d.x) * mn(1, 6 * dt); d.y += (hy - d.y) * mn(1, 6 * dt); d.cd -= dt;
    if (d.cd <= 0) {
      const t = CB.nearest(d.x, d.y, E ? 300 : 250);
      if (t) {
        if (E) { d.st = 1; d.tx = t.x; d.ty = t.y; d.t = 0; d.cd = 1.2; }
        else { d.cd = s.cd; const a2 = atan2(t.y - d.y, t.x - d.x), sh = mkShot(w, 'bullet'); setBullet(sh, w, s, s.speed, a2); sh.x = d.x; sh.y = d.y; sh.r = 3; sh.trail = '#7fe8ff'; sh.glow = '#4fd1d9'; }
      } else d.cd = .15;
    }
  }
};
DRAWO.drones = function (ctx, w) {
  if (!w.drones) return;
  for (let i = 0; i < w.drones.length; i++) { const d = w.drones[i]; if (d.dead > 0) continue; ctx.globalAlpha = .25; ctx.fillStyle = '#14101c'; ctx.beginPath(); ctx.ellipse(d.x, d.y + 12, 6, 2.5, 0, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; spr(ctx, 'p_dron', (d.fr | 0) & 3, d.x, d.y, 0, w.evo ? 1.1 : 1, 1); if (w.evo && d.st === 1) circle(ctx, d.x, d.y, 8, '#ff8a2c', .35); }
};
/* alabarda / luna creciente */
FIRE.alabarda = function (w, s) {
  const E = w.evo; aim(160); const ang = atan2(AY, AX), hw = 1.05;
  for (let i = 0; i < s.amount; i++) {
    const sl = mkSlash(w), base = ang + (i & 1 ? PI : 0), rv = (i & 1) ? -1 : 1;
    sl.a0 = base - hw * rv; sl.a1 = base + hw * rv; sl.dur = .24; sl.delay = i * .2; sl.reach = s.area * (E ? 1.2 : 1); sl.dmg = s.dmg; sl.kb = s.kb; sl.tip = 2; sl.hspr = w.h; sl.col = E ? '#c8f3ff' : '#ffe9a0'; sl.col2 = E ? '#4fb4e8' : '#e8a53a'; sl.shake = 1.2; sl.thick = 1.2; sl.end = E ? 1 : 0; sl.elem = s.elem; sl.sc = 1.1; sl.tail = .16;
  }
};
/* minigun / vulcan */
PRE.minigun = function (w, s, dt) { w.spin = mx(0, (w.spin || 0) - dt / (w.evo ? 1.4 : .9)); };
FIRE.minigun = function (w, s) {
  if (!aim(330)) return false; const E = w.evo, a = atan2(AY, AX);
  w.spin = mn(1, (w.spin || 0) + (E ? .08 : .05)); const sp = w.spin;
  for (let i = 0; i < s.amount; i++) {
    const sh = mkShot(w, 'bullet'); setBullet(sh, w, s, s.speed, a + (rd() - .5) * (.3 - .13 * sp)); sh.x = P.x + (rd() - .5) * 6; sh.y = P.y + (rd() - .5) * 6; sh.r = 3; sh.trail = E ? '#ffb45a' : '#ffe28a';
    if (E) { sh.aoe = 26 * s.area; sh.aoeDmg = s.dmg * .35; sh.glow = '#ff8a2c'; sh.sc = 1.3; sh.elem = 'fuego'; }
  }
  fxBurst(P.x + AX * 14, P.y + AY * 14, E ? '#ff8a2c' : '#ffe28a', 1, 60); if (sp > .6) fxShake(E ? .8 : .4);
  return s.cd / ((E ? .55 : .45) + (E ? 1.55 : 1.0) * sp);
};
/* guadana / segadora de almas */
FIRE.guadana = function (w, s) {
  const E = w.evo; aim(160); const ang = atan2(AY, AX);
  for (let i = 0; i < s.amount; i++) {
    const sl = mkSlash(w), rv = (i & 1) ? -1 : 1; sl.a0 = ang - (rv > 0 ? 0 : 0); sl.a1 = sl.a0 + TAU * rv; sl.dur = .36; sl.delay = i * .3; sl.reach = s.area * (E ? 1.25 : 1); sl.dmg = s.dmg; sl.kb = s.kb; sl.hspr = w.h; sl.kind = 3; sl.col = E ? '#bfffd0' : '#e8e8ff'; sl.col2 = E ? '#3ad08a' : '#7a6aa8'; sl.thick = 1.4; sl.sc = 1.2; sl.ez = 0; sl.tail = .18; sl.elem = s.elem;
  }
};
/* plasma / singularidad */
FIRE.plasma = function (w, s) {
  const E = w.evo; if (!aim(340) && !E) return false; const a = atan2(AY, AX);
  for (let i = 0; i < s.amount; i++) {
    const sh = mkShot(w, 'plasma'); setBullet(sh, w, s, s.speed * (E ? .75 : 1), a + (i - (s.amount - 1) / 2) * .22); sh.r0 = s.area * (E ? 1.3 : 1); sh.r = sh.r0; sh.rehit = .3; sh.hole = E; sh.life = E ? 2 : s.dur; sh.glow = E ? '#a04bff' : '#4fd1ff'; sh.spr = 'p_plasma'; sh.pierce = E ? 999 : s.pierce;
    if (E) sh.dmg = s.dmg;
  }
  sfx('plasma');
};
/* bazuca / apocalipsis */
FIRE.bazuca = function (w, s) {
  const E = w.evo; if (!aim(340)) return false; w.q = E ? 6 : 0; w.qt = 0;
  if (!E) for (let i = 0; i < s.amount; i++) launchMissile(w, s, atan2(AY, AX) + (i - (s.amount - 1) / 2) * .22, 0);
  return s.cd;
};
function launchMissile(w, s, a, hom) {
  const E = w.evo, m = mkShot(w, 'missile'); polar(m, a, 110); m.x = P.x; m.y = P.y; m.maxSp = s.speed * (E ? 1.1 : 1); m.acc = 380; m.r = 6; m.dmg = s.dmg * (E ? .75 : 1); m.area = s.area * (E ? .85 : 1); m.life = s.dur * (E ? 1.5 : 1); m.kb = s.kb; m.elem = E ? 'fuego' : null; m.spr = 'p_misil'; m.turn = E ? 5.5 : (hom || 1.6); m.fl = E; m.sc = E ? 1.1 : 1; m.glow = '#ff9a3a'; m.pierce = 0; m.sx = 0;
  sfx('rocket');
}
PRE.bazuca = function (w, s, dt) {
  if (w.q > 0) { w.qt -= dt; if (w.qt <= 0) { w.qt = .09; w.q--; const a = atan2(AY, AX) + (rd() - .5) * 1.3 + ((w.q & 1) ? .5 : -.5) * .4; face(); launchMissile(w, s, rd() < .5 ? atan2(fdy, fdx) + (rd() - .5) * 2.2 : a, 5); } }
};

/* ballesta / lluvia negra */
FIRE.ballesta = function (w, s) {
  const E = w.evo;
  if (E) {
    const arr = R.enemies; EX.clear(); let c = 0; const n = s.amount + 3;
    for (let k = 0; k < n; k++) {
      let best = null, bh = -1;
      for (let i = 0; i < arr.length; i++) { const e = arr[i]; if (e.dead || EX.has(e)) continue; const dx = e.x - P.x, dy = e.y - P.y; if (dx * dx + dy * dy > 330 * 330) continue; if (e.hp > bh) { bh = e.hp; best = e; } }
      if (!best) break; EX.add(best); c++;
      const st = stAdd('rain', best.x, best.y, .45 + k * .08); st.dmg = s.dmg; st.r = 28 * s.area; st.dur = .03; st.src = w.id; st.kb = s.kb; st.elem = s.elem;
    }
    if (!c) return false; return s.cd;
  }
  if (!aim(390)) return false; const a = atan2(AY, AX);
  for (let i = 0; i < s.amount; i++) { const sh = mkShot(w, 'bolt'); setBullet(sh, w, s, s.speed, a + (i - (s.amount - 1) / 2) * .1); sh.r = 4; sh.spr = 'p_virote'; sh.trail = '#d8c8a8'; }
  sfx('shot');
};

/* ===================== 12 ARMAS NUEVAS ===================== */
const FROZEN = [];
function freezeHit(e, need) {
  const t = R.t; if (!e.st || e.dead) return; if (t - (e._fzt || -9) > 1.6) e._fz = 0;
  e._fz = (e._fz || 0) + 1; e._fzt = t;
  if (e._fz >= need && !(e._fu > t)) {
    e._fz = 0; e._fu = t + 1.6; e.st.stun = mx(e.st.stun || 0, 1.6); if (FROZEN.indexOf(e) < 0) FROZEN.push(e);
    fxRing(e.x, e.y, 14, '#cfefff'); fxBurst(e.x, e.y, '#cfefff', 6, 70);
  }
}
function sprDir(ctx, name, x, y, ang, sc, al) {
  DO.sx = DO.sy = sc; DO.alpha = al == null ? 1 : al; DO.white = false;
  if (cos(ang) < 0) { DO.flip = true; DO.rot = ang + PI; } else { DO.flip = false; DO.rot = ang; }
  CB.draw(ctx, name, 0, x, y, DO); DO.flip = false;
}
/* bumeran / helice solar */
FIRE.bumeran = function (w, s) {
  const E = w.evo; aim(260); const base = atan2(AY, AX), n = E ? 5 : s.amount;
  for (let i = 0; i < n; i++) {
    const a = E ? base + TAU * i / 5 : base + (i - (n - 1) / 2) * .6, sh = mkShot(w, 'boom');
    sh.a0 = a; sh.dx = cos(a); sh.dy = sin(a); sh.ea = s.area * (E ? 1.25 : 1.15); sh.eb = sh.ea * .55; sh.dur0 = s.dur * (E ? 1.15 : 1); sh.life = sh.dur0 + .05; sh.spin = E ? 1.8 : 0;
    sh.x = P.x; sh.y = P.y; sh.r = E ? 13 : 11; sh.dmg = s.dmg; sh.pierce = 9999; sh.rehit = .4; sh.kb = s.kb; sh.elem = s.elem; sh.spr = E ? 'w_bumeran_evo' : 'w_bumeran'; sh.sc = E ? .75 : .65; sh.rotv = false;
    sh.glow = E ? '#ffb347' : null; sh.trail = E ? '#ff8a2c' : '#cfe9ff'; sh.tw = 2;
  }
  sfx('throw');
};
/* latigo / latigo relampago */
FIRE.latigo = function (w, s) {
  const E = w.evo; aim(160); const base = atan2(AY, AX), n = s.amount * 2;
  for (let i = 0; i < n; i++) {
    const sl = mkSlash(w), a = base + i * TAU / n;
    sl.kind = 5; sl.rect = true; sl.a0 = sl.a1 = a; sl.dur = .22; sl.tail = .12; sl.reach = s.area * (E ? 1.2 : 1); sl.hwid = 8; sl.dmg = s.dmg; sl.kb = s.kb; sl.elem = E ? 'rayo' : null; sl.xs = false; sl.delay = (i >> 1) * .1 + (i & 1) * .04;
    sl.col = E ? '#bfefff' : '#d8d8e8'; sl.zap = E; sl.bend = (i & 1) ? -1 : 1;
  }
  fxShake(.6); sfx('slash');
};
/* clavadora / remachadora infernal */
FIRE.clavadora = function (w, s) {
  if (!aim(330)) return false; const E = w.evo, a = atan2(AY, AX);
  for (let i = 0; i < s.amount; i++) {
    const sh = mkShot(w, 'bullet'); setBullet(sh, w, s, s.speed, a + (i - (s.amount - 1) / 2) * .1 + (rd() - .5) * .05); sh.r = 3.5; sh.spr = 'p_virote'; sh.sc = .6; sh.nail = E ? 2 : 1; sh.trail = E ? '#ff8a2c' : '#c8c8d8'; sh.tw = 1.5; if (E) { sh.glow = '#ff5a1a'; sh.elem = 'fuego'; }
  }
  fxBurst(P.x + AX * 12, P.y + AY * 12, E ? '#ff8a2c' : '#ffe28a', 2, 50); sfx('shot');
};
/* guantelete / puño del coloso */
FIRE.guantelete = function (w, s) {
  const E = w.evo; aim(130); const base = atan2(AY, AX), n = s.amount;
  for (let i = 0; i < n; i++) {
    const last = i === n - 1, a = base + (last ? 0 : (i & 1 ? .16 : -.16)), sl = mkSlash(w);
    sl.kind = 1; sl.rect = true; sl.a0 = sl.a1 = a; sl.dur = .11; sl.tail = .1; sl.reach = s.area * (E ? 1.9 : 1) * (last ? 1.15 : 1); sl.hwid = E ? 17 : 11; sl.dmg = s.dmg * (last ? 1.5 : .85); sl.kb = s.kb * (last ? 1.6 : 1); sl.stun = last ? .5 : 0;
    sl.hspr = w.h; sl.xs = false; sl.fix = true; sl.delay = i * .13; sl.sc = E ? 2 : 1.2; sl.col = '#fff'; sl.elem = s.elem;
    if (last) { const cx = P.x + cos(a) * s.area * (E ? 1.5 : .85), cy = P.y + sin(a) * s.area * (E ? 1.5 : .85), st = stAdd('wave', cx, cy, i * .13 + .06); st.dmg = s.dmg * (E ? 1.2 : .9); st.r1 = s.area * (E ? 2 : 1.25); st.dur = .28; st.kb = s.kb * 1.5; st.src = w.id; st.stun = E ? .9 : .4; st.col = E ? '#ffd24a' : '#e8d3a6'; const g = stAdd('burst', cx, cy, i * .13 + .06); g.dmg = 0; g.r = 1; g.dur = .02; g.src = w.id; }
  }
  fxShake(E ? 2.5 : 1.2);
};
/* arpon / leviatan */
FIRE.arpon = function (w, s) {
  if (!aim(330)) return false; const E = w.evo, a = atan2(AY, AX), n = E ? 5 : s.amount;
  for (let i = 0; i < n; i++) {
    const ang = a + (E ? (i - 2) * .26 : (i - (n - 1) / 2) * .16), sh = mkShot(w, 'harp');
    setBullet(sh, w, s, s.speed, ang, s.pierce + (E ? 3 : 0)); sh.r = 5; sh.spr = 'h_arpon'; sh.sc = E ? 1.15 : 1; sh.hs = true; sh.glow = E ? '#4fd1d9' : null; sh.rehit = 99;
    if (E) { const st = stAdd('burst', P.x + cos(ang) * 30, P.y + sin(ang) * 30, .42); st.dmg = s.dmg * .6; st.r = 44; st.dur = .05; st.src = w.id; st.kb = 90; }
  }
  sfx('throw');
};
/* motosierra / masacre */
TICK.motosierra = function (w, s, dt) {
  const E = w.evo, reach = s.area * (E ? 1.15 : 1); w.heat = mx(0, (w.heat || 0) - dt * 1.6); aim(reach * 1.5); w.ang = atan2(AY, AX); w.on = false;
  const iv = s.cd / (1 + w.heat * .05); let n = 0;
  while (w.cd <= 0 && n < 3) {
    w.cd += iv; n++;
    for (let k = 0; k < (E ? 2 : 1); k++) {
      const a = w.ang + k * PI, ca = cos(a), sa = sin(a), q = CB.query(P.x, P.y, reach + 6), qn = q.length; for (let i = 0; i < qn; i++) BC[i] = q[i];
      let c = 0;
      for (let i = 0; i < qn; i++) {
        const e = BC[i]; if (e.dead) continue; const dx = e.x - P.x, dy = e.y - P.y, d = sqrt(dx * dx + dy * dy) || 1;
        if (d > reach + e.r || (dx * ca + dy * sa) / d < .25) continue;
        hit(e, s.dmg, w.id, s.kb, dx / d, dy / d, s.elem, false, true); c++; w.on = true;
        if (rd() < .22) fxBurst(e.x - dx / d * e.r, e.y - dy / d * e.r, '#ffd06a', 2, 90);
      }
      if (c && rd() < .4) fxShake(.5);
    }
  }
  if (w.cd > iv) w.cd = iv; w.lastOn = w.on ? R.t : (w.lastOn || -9);
};
DRAWO.motosierra = function (ctx, w) {
  const E = w.evo, reach = w.s.area * (E ? 1.15 : 1), on = R.t - w.lastOn < .25, sc = reach * .9 / spriteLen(w.h), j = on ? 1 : 0;
  for (let k = 0; k < (E ? 2 : 1); k++) { const a = (w.ang || 0) + k * PI; sprDir(ctx, w.h, P.x + cos(a) * 5 + (rd() - .5) * j * 1.6, P.y + sin(a) * 5 + (rd() - .5) * j * 1.6 + 1, a, sc, 1); }
  if (E && w.heat > 4) { ctx.globalAlpha = mn(.7, w.heat / 30); ctx.strokeStyle = '#ff3a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(P.x, P.y, 14 + w.heat * .3, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
};
/* criocanon / cero absoluto */
TICK.crio = function (w, s, dt) {
  const E = w.evo; if (!aim(190)) { if (w.cd < 0) w.cd = 0; return; } let n = 0; const iv = s.cd;
  while (w.cd <= 0 && n < 3) {
    w.cd += iv; n++; const sh = mkShot(w, 'flame'), a = atan2(AY, AX) + (rd() - .5) * .5;
    polar(sh, a, s.speed * (.8 + rd() * .4)); sh.x = P.x + cos(a) * 10; sh.y = P.y + sin(a) * 10; sh.life = sh.life0 = s.dur; sh.r0 = 5 * s.area * (E ? 1.2 : 1); sh.r = sh.r0; sh.grow = 1.5; sh.dmg = s.dmg; sh.pierce = 999; sh.rehit = .3; sh.kb = s.kb; sh.elem = 'hielo'; sh.ice = true; sh.freeze = E ? 4 : 6; sh.drawMode = 2; sh.evo = E;
  }
  if (w.cd > iv) w.cd = iv;
};
DRAWO.crio = function (ctx, w) {
  for (let i = FROZEN.length - 1; i >= 0; i--) {
    const e = FROZEN[i]; if (e.dead || !(e._fu > R.t)) { FROZEN.splice(i, 1); continue; }
    const r = e.r * 1.25; ctx.globalAlpha = .4; ctx.fillStyle = '#9fdcff'; ctx.fillRect(e.x - r, e.y - r * 1.6, r * 2, r * 2); ctx.globalAlpha = .9; ctx.strokeStyle = '#eaffff'; ctx.lineWidth = 1.5; ctx.strokeRect(e.x - r, e.y - r * 1.6, r * 2, r * 2); ctx.globalAlpha = 1;
  }
};
/* lanzaacido / diluvio corrosivo */
FIRE.acido = function (w, s) {
  EX.clear(); let c = 0; const E = w.evo;
  for (let i = 0; i < s.amount; i++) {
    const t = densestSpot(230); if (!t) break; EX.add(t); c++;
    const g = mkShot(w, 'gren'); g.sx = P.x; g.sy = P.y; g.x = P.x; g.y = P.y; g.gx = t.x + (rd() - .5) * 14; g.gy = t.y + (rd() - .5) * 14;
    const d = sqrt((g.gx - P.x) * (g.gx - P.x) + (g.gy - P.y) * (g.gy - P.y)); g.dur0 = .35 + d / 560; g.life = g.dur0 + .1; g.zh = 22 + d * .08; g.r = 0; g.dmg = s.dmg; g.area = s.area * (E ? 1.3 : 1); g.dur = s.dur; g.elem = 'veneno'; g.acid = true; g.evo = E; g.spin = 0;
  }
  if (!c) return false; sfx('throw');
};
function acidLand(s) {
  const z = zoneAdd(s.x, s.y, s.area, s.dur * (s.evo ? 1.3 : 1), s.dmg, 'veneno', 'acid', 0, .45, s.wid); z.chase = s.evo; fxBurst(s.x, s.y, '#c6f02a', 8, 90); fxSprite('x_veneno', s.x, s.y, null);
  if (zones.length > 42) { const o = zones.shift(); zoneFree.push(o); }
}
/* canon sonico / grito del fin */
FIRE.sonico = function (w, s) {
  const E = w.evo; let base;
  if (E) { base = rd() * TAU; for (let i = 0; i < R.enemies.length; i++) { const e = R.enemies[i]; if (e.dead || e.boss) continue; const dx = e.x - P.x, dy = e.y - P.y; if (dx * dx + dy * dy < 230 * 230 && e.st) e.st.stun = mx(e.st.stun || 0, .8); } fxRing(P.x, P.y, 230, '#ff7ad8'); fxShake(3.5); fxFlash('#ff7ad8', .08); }
  else { if (!aim(300)) return false; base = atan2(AY, AX); }
  const n = E ? 6 + s.amount : s.amount;
  for (let i = 0; i < n; i++) {
    const a = E ? base + TAU * i / n : base + (i - (n - 1) / 2) * .35, sh = mkShot(w, 'sonic');
    setBullet(sh, w, s, s.speed * (E ? .9 : 1), a, 9999); sh.r0 = s.area * (E ? .5 : .45); sh.r = sh.r0; sh.rehit = 99; sh.glow = null; sh.fl = E ? 1 : 0; sh.sc = 1;
  }
  sfx('boom');
};
/* lanzadiscos / engranajes del caos */
FIRE.disco = function (w, s) {
  if (!aim(320)) return false; const E = w.evo, a = atan2(AY, AX);
  for (let i = 0; i < s.amount; i++) {
    const sh = mkShot(w, 'disc'); setBullet(sh, w, s, s.speed, a + (i - (s.amount - 1) / 2) * .22, 0); sh.bounce = s.pierce + (E ? 2 : 0); sh.r = 8; sh.spr = E ? 'w_disco_evo' : 'w_disco'; sh.sc = E ? .8 : .65; sh.spin = 16; sh.rotv = false; sh.rehit = 99; sh.split = E; sh.glow = E ? '#ffb347' : null; sh.trail = E ? '#ffb347' : '#cfe9ff'; sh.tw = 1.5;
  }
  sfx('throw');
};
/* rayo laser / rayo celestial */
TICK.laser = function (w, s, dt) {
  const E = w.evo, nb = E ? 3 : s.amount, bm = w.beams || (w.beams = []), len = s.area * (E ? 1.35 : 1);
  while (bm.length < nb) bm.push({ ang: rd() * TAU, tgt: null, on: 0, k: 0 }); while (bm.length > nb) bm.pop();
  w.rt = (w.rt || 0) - dt;
  if (E) { w.ra = (w.ra || 0) + dt * 1.15; for (let i = 0; i < nb; i++) { bm[i].ang = w.ra + TAU * i / nb; bm[i].on = 1; } }
  else {
    if (w.rt <= 0) { w.rt = .25; EX.clear(); for (let i = 0; i < nb; i++) { const t = nearestExcept(P.x, P.y, len + 20, EX); bm[i].tgt = t; if (t) EX.add(t); } }
    for (let i = 0; i < nb; i++) {
      const b = bm[i], t = b.tgt;
      if (t && !t.dead) { const da = wrapA(atan2(t.y - P.y, t.x - P.x) - b.ang), mxT = 3.2 * dt; b.ang += da > mxT ? mxT : da < -mxT ? -mxT : da; b.on = mn(1, b.on + dt * 6); }
      else b.on = mx(0, b.on - dt * 5);
    }
  }
  let any = false; for (let i = 0; i < nb; i++) if (bm[i].on > .05) any = true;
  let n = 0; w.cd = mx(w.cd, -.3);
  while (w.cd <= 0 && n < 2) {
    w.cd += s.cd; n++; if (!any) continue;
    for (let i = 0; i < nb; i++) {
      const b = bm[i]; if (b.on < .5) continue; const ca = cos(b.ang), sa = sin(b.ang), q = CB.query(P.x + ca * len * .5, P.y + sa * len * .5, len * .5 + 14), qn = q.length; for (let k = 0; k < qn; k++) BC[k] = q[k];
      for (let k = 0; k < qn; k++) { const e = BC[k]; if (e.dead) continue; const ex = e.x - P.x, ey = e.y - P.y, al = ex * ca + ey * sa; if (al < -e.r || al > len + e.r) continue; if (ab(ex * sa - ey * ca) < 5 + e.r) { hit(e, s.dmg, w.id, 0, ca, sa, s.elem, false, true); if (rd() < .3) fxBurst(e.x, e.y, E ? '#ffe28a' : '#ff9a3a', 1, 70); } }
    }
  }
  if (w.cd > s.cd) w.cd = s.cd;
};
DRAWO.laser = function (ctx, w) {
  const bm = w.beams; if (!bm) return; const E = w.evo, len = w.s.area * (E ? 1.35 : 1), t = R.t, c1 = E ? 'rgba(255,226,138,' : 'rgba(255,74,26,', c2 = E ? '#fff4c0' : '#ff9a3a';
  ctx.lineCap = 'round'; const gco = ctx.globalCompositeOperation; ctx.globalCompositeOperation = 'lighter';
  for (let i = 0; i < bm.length; i++) {
    const b = bm[i]; if (b.on < .05) continue; const ca = cos(b.ang), sa = sin(b.ang), x1 = P.x + ca * 9, y1 = P.y + sa * 9 - 2, x2 = P.x + ca * len, y2 = P.y + sa * len - 2, p = 1 + .15 * sin(t * 40 + i);
    ctx.strokeStyle = c1 + (.22 * b.on) + ')'; ctx.lineWidth = 9 * p * b.on; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = c2; ctx.globalAlpha = .75 * b.on; ctx.lineWidth = 4 * p * b.on; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.globalAlpha = b.on; ctx.lineWidth = 1.8 * b.on; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.globalAlpha = 1;
    ctx.fillStyle = c2; ctx.globalAlpha = .7 * b.on; ctx.beginPath(); ctx.arc(x1, y1, 4 + sin(t * 30) * 1, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
  }
  ctx.globalCompositeOperation = gco; ctx.lineCap = 'butt';
};
/* hoja gemela / fenix gemelo */
FIRE.bifilo = function (w, s) {
  const E = w.evo; aim(160); const base = atan2(AY, AX), reach = s.area * (E ? 1.2 : 1);
  for (let i = 0; i < s.amount; i++) for (let b = 0; b < 2; b++) {
    const sl = mkSlash(w); sl.a0 = base + b * PI + i * .6; sl.a1 = sl.a0 + TAU; sl.dur = .5; sl.delay = i * .45; sl.reach = reach; sl.dmg = s.dmg * .55; sl.kb = s.kb; sl.hspr = w.h; sl.kind = 3; sl.fix = true; sl.col = E ? '#ffcf6a' : '#e8f4ff'; sl.col2 = E ? '#ff5a1a' : '#7fb8ff'; sl.thick = 1.2; sl.sc = E ? 1.15 : 1; sl.ez = 0; sl.tail = .15; sl.elem = E ? 'fuego' : null;
  }
  w.spinT = s.amount * .45 + .25; w.bR = reach + 10;
};
PRE.bifilo = function (w, s, dt) {
  if (!(w.spinT > 0)) return; w.spinT -= dt; const a = R.eshots; if (!a) return; const rr = w.bR, E = w.evo;
  for (let i = a.length - 1; i >= 0; i--) {
    const q = a[i]; if (q.life <= 0) continue; const dx = q.x - P.x, dy = q.y - P.y; if (dx * dx + dy * dy > rr * rr) continue;
    if (E && R.shots.length < 260) { const b = mkShot(w, 'bullet'), sp = mx(190, sqrt(q.vx * q.vx + q.vy * q.vy)); polar(b, atan2(-q.vy, -q.vx), sp); b.x = q.x; b.y = q.y; b.r = 5; b.dmg = s.dmg * .8; b.life = 1.4; b.pierce = 1; b.elem = 'fuego'; b.glow = '#ff8a2c'; b.trail = '#ff8a2c'; b.sc = 1.3; b.rehit = 99; }
    q.life = 0; fxBurst(q.x, q.y, E ? '#ffb347' : '#ffffff', 4, 70);
  }
};

/* ---------- bucle principal ---------- */
function evoLvl() { return R.flags && R.flags.earlyEvo ? 7 : MAXLV; }
const EVM = { katana: { dmg: 1.7 }, pistola: { dmg: 1.3, cd: .75 }, cuchillos: { dmg: 1.3, cd: .2 }, escopeta: { dmg: 1.5, cd: .9, elem: 'fuego' }, granada: { dmg: 1.2, elem: 'fuego' }, aura: { dmg: 1.8, cd: .9 }, dagas: { dmg: 1.4, cd: .7, elem: 'veneno' }, hacha: { dmg: 1.8 }, ballesta: { dmg: 1.5 }, martillo: { dmg: 1.5, elem: 'rayo' }, chakram: { dmg: 1.6 }, mangual: { dmg: 1.7, elem: 'fuego' }, subfusil: { dmg: 1.2, cd: .7 }, lanza: { dmg: 1.5, elem: 'hielo' }, orbe: { dmg: 1.5, elem: 'fuego' }, maza: { dmg: 1.6 }, minas: { dmg: 1.8, elem: 'veneno' }, lanzallamas: { dmg: 1.6 }, rayo: { dmg: 1.5 }, espadon: { dmg: 1.6 }, francotirador: { dmg: 2.2, cd: .8 }, drones: { dmg: 1.4, cd: .9 }, alabarda: { dmg: 1.5 }, minigun: { dmg: 1.3 }, guadana: { dmg: 1.7 }, plasma: { dmg: 1.8 }, bazuca: { dmg: 1.5 },
  bumeran: { dmg: 1.5, elem: 'fuego' }, latigo: { dmg: 1.5, elem: 'rayo' }, clavadora: { dmg: 1.4, cd: .8, elem: 'fuego' }, guantelete: { dmg: 1.6 }, arpon: { dmg: 1.4 }, motosierra: { dmg: 1.4 }, crio: { dmg: 1.4 }, acido: { dmg: 1.5 }, sonico: { dmg: 1.5, cd: .9 }, disco: { dmg: 1.4 }, laser: { dmg: 3 }, bifilo: { dmg: 1.5, elem: 'fuego' } };
function calc(w) {
  const d = w.def, s = w.s, st = R.stats, fl = R.flags; let dm = 0, cdm = 0, ar = 0, sp = 0, du = 0, am = 0, pi = 0;
  for (let i = 0; i < w.lvl - 1 && i < 7; i++) {
    const u = d.lv[i], v = u[1];
    switch (u[0]) { case 'dmg': dm += v; break; case 'cd': cdm += v; break; case 'area': ar += v; break; case 'speed': sp += v; break; case 'dur': du += v; break; case 'amount': am += v; break; case 'pierce': pi += v; break; }
  }
  const ev = w.evo ? EVM[w.id] : null, F = CB.FORGE;
  let haste = 1 + st.haste + w.fb.haste;
  if (fl.carHaste && R.car && R.car.active) haste += .2 * fl.carHaste;
  const elem = ev && ev.elem !== undefined ? ev.elem : d.elem;
  let dmgm = (1 + dm) * (1 + w.fb.dmg) * (TUNE[w.id] || 1) * (ev ? ev.dmg * (EVF[w.id] || 1) : 1);
  s.dmg = d.dmg * dmgm;
  s.cd = mx(.03, d.cd * mx(.25, 1 + cdm) * (ev && ev.cd || 1) / haste);
  s.area = (d.area == null ? 1 : d.area) * (1 + ar) * (1 + st.area);
  s.speed = (d.speed || 0) * (1 + sp) * (1 + st.projSpeed);
  s.dur = (d.dur || 1) * (1 + du) * (1 + st.duration);
  s.amount = mx(1, (d.amount + am + st.amount) | 0);
  s.pierce = ((d.pierce || 0) + pi) | 0; s.kb = d.kb || 0; s.elem = elem; s.crit = st.crit;
}
function newWeapon(id) {
  const d = DEF[id]; if (!d) return null;
  const forge = CB.meta && CB.meta.forgeLevel ? CB.meta.forgeLevel(id) : 0;
  return { id: id, def: d, lvl: 1, evo: false, cd: .25, s: { dmg: 1, cd: 1, area: 1, speed: 0, dur: 1, amount: 1, pierce: 0, kb: 0, elem: null, crit: .05 }, forge: forge, fb: CB.meta && CB.meta.forgeBonus ? CB.meta.forgeBonus(id) : { dmg: CB.FORGE.dmg * forge, haste: CB.FORGE.haste5 * ((forge / 5) | 0) }, h: 'h_' + id, orbs: null, drones: null, echoT: 0 };
}
W.add = function (id) {
  sync(); if (!R) return null; const ws = R.weapons || (R.weapons = []);
  for (let i = 0; i < ws.length; i++) if (ws[i].id === id) return ws[i];
  const w = newWeapon(id); if (!w) return null; ws.push(w); refresh(); return w;
};
W.get = function (id) { sync(); if (!R || !R.weapons) return null; for (let i = 0; i < R.weapons.length; i++) if (R.weapons[i].id === id) return R.weapons[i]; return null; };
W.remove = function (id) { sync(); if (!R || !R.weapons) return; for (let i = 0; i < R.weapons.length; i++) if (R.weapons[i].id === id) { R.weapons.splice(i, 1); break; } };
W.levelUp = function (id) { const w = W.get(id); if (!w || w.lvl >= MAXLV) return false; w.lvl++; return true; };
W.evolve = function (id) {
  const w = W.get(id); if (!w || w.evo) return false; w.evo = true; w.lvl = mx(w.lvl, MAXLV); if (w.orbs) syncOrbs(w, 0); w.drones = null; w.cd = .1;
  const p = P; fxRing(p.x, p.y, 60, '#ffe28a'); fxFlash('#fff2b0', .35); fxShake(5); fxSprite('x_nivel', p.x, p.y, { scale: 1.6 });
  fxText(p.x, p.y - 28, w.def.evo.name.toUpperCase(), '#ffe28a'); sfx('evolve');
  CB.emit && CB.emit('evolve', id); CB.emit && CB.emit('toast', { icon: 'w_' + id + '_evo', title: '¡Evolución!', txt: w.def.evo.name }); return true;
};
W.canEvolve = function () {
  sync(); const out = []; if (!R || !R.weapons) return out; const el = evoLvl();
  for (let i = 0; i < R.weapons.length; i++) { const w = R.weapons[i]; if (!w.evo && w.lvl >= el && passiveLvl(w.def.evo.passive) > 0) out.push(w.id); }
  return out;
};
function passiveLvl(id) { if (!R.passives) return 0; for (let i = 0; i < R.passives.length; i++) if (R.passives[i].id === id) return R.passives[i].lvl; return 0; }
function ownsWeapon(id) { if (!R.weapons) return null; for (let i = 0; i < R.weapons.length; i++) if (R.weapons[i].id === id) return R.weapons[i]; return null; }

function resetAll() {
  for (let i = 0; i < slashes.length; i++) slFree.push(slashes[i]); slashes.length = 0;
  for (let i = 0; i < zones.length; i++) zoneFree.push(zones[i]); zones.length = 0;
  for (let i = 0; i < strikes.length; i++) stFree.push(strikes[i]); strikes.length = 0;
  for (let i = 0; i < mines.length; i++) mineFree.push(mines[i]); mines.length = 0;
  lastRun = R; lastStandOn = false; lastSoul = 0; FROZEN.length = 0;
}
let lastStandOn = false, lastSoul = 0, lsT = 0;
W.update = function (dt) {
  sync(); if (!R || !P) return;
  if (R !== lastRun) resetAll();
  if (!R.shots) R.shots = []; if (!R.weapons) R.weapons = [];
  if (R.over) return;
  face(); const ws = R.weapons;
  for (let i = 0; i < ws.length; i++) {
    const w = ws[i]; calc(w); const s = w.s; w.cd -= dt;
    const id = w.id; if (PRE[id]) PRE[id](w, s, dt);
    if (TICK[id]) TICK[id](w, s, dt);
    else if (w.cd <= 0) {
      const r = FIRE[id](w, s);
      if (r === false) w.cd = .1;
      else { w.cd = r > 0 ? r : s.cd; if (R.flags.echo && rd() < .15 * R.flags.echo) w.echoT = .24; }
    }
    if (w.echoT > 0) { w.echoT -= dt; if (w.echoT <= 0 && FIRE[id]) { const wc = w.cd; FIRE[id](w, s); w.cd = wc; fxSprite('x_chispa', P.x, P.y, null); } }
  }
  updSlashes(dt); updShots(dt); updZones(dt); updStrikes(dt); updMines(dt);
};

/* ---------- dibujo ---------- */
W.drawUnder = function (ctx) {
  sync(); if (!R || !P) return; if (CB.cars && CB.cars.drawUnder) CB.cars.drawUnder(ctx); drawZones(ctx); drawMines(ctx); ctx.globalAlpha = 1;
};
function drawShots(ctx) {
  const arr = R.shots, n = arr.length; if (!n) return;
  ctx.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const s = arr[i]; if (!s.trail || s.dead) continue;
    const l = sqrt(s.vx * s.vx + s.vy * s.vy) || 1, tl = mn(.05, 9 / l * 2.2);
    ctx.globalAlpha = .65; ctx.strokeStyle = s.trail; ctx.lineWidth = s.tw || 2; ctx.beginPath(); ctx.moveTo(s.x - s.vx * tl, s.y - s.vy * tl); ctx.lineTo(s.x, s.y); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const t = R.t;
  for (let i = 0; i < n; i++) {
    const s = arr[i]; if (s.dead) continue; const k = s.kind;
    if (s.glow) circle(ctx, s.x, s.y, mx(5, s.r * 1.5), s.glow, .28);
    if (s.hs) { const dx = s.x - P.x, dy = s.y - P.y, d = sqrt(dx * dx + dy * dy), nl = mn(26, (d / 9) | 0); ctx.globalAlpha = .8; ctx.strokeStyle = '#8a8aa0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(P.x, P.y - 3); ctx.lineTo(s.x, s.y); ctx.stroke(); ctx.globalAlpha = 1; for (let k = 1; k < nl; k++) spr(ctx, 'p_eslabon', 0, P.x + dx * k / nl, P.y - 3 + (dy - 0) * k / nl, atan2(dy, dx), .8, 1); }
    if (k === 'gren') { ctx.globalAlpha = .3; ctx.fillStyle = '#14101c'; ctx.beginPath(); ctx.ellipse(s.x, s.y + 2, 5, 2, 0, 0, TAU); ctx.fill(); spr(ctx, s.spr, 0, s.x, s.y - s.z, s.rot, s.sc, 1); }
    else if (k === 'flame') {
      const f = s.t / s.life0, a = f > .6 ? 1 - (f - .6) / .4 : 1;
      if (s.ice) { circle(ctx, s.x, s.y, s.r * 1.3, '#6fb8ff', .3 * a); circle(ctx, s.x, s.y, s.r * .85, s.evo ? '#eaffff' : '#cfefff', .55 * a); circle(ctx, s.x, s.y, s.r * .4, '#ffffff', .8 * a); }
      else if (s.evo) { circle(ctx, s.x, s.y, s.r * 1.25, '#2a6bff', .35 * a); circle(ctx, s.x, s.y, s.r * .8, '#6fd8ff', .5 * a); circle(ctx, s.x, s.y, s.r * .4, '#ffffff', .7 * a); }
      else spr(ctx, 'p_llama', mn(3, (f * 4) | 0), s.x, s.y, s.rot, s.r / 7, a);
    }
    else if (k === 'plasma') { circle(ctx, s.x, s.y, s.r * 1.9, s.glow, .18); circle(ctx, s.x, s.y, s.r * 1.3, s.glow, .3); spr(ctx, 'p_plasma', 0, s.x, s.y, s.rot, s.r / 9, 1); if (s.hole) circle(ctx, s.x, s.y, s.r * .55, '#0a0014', .85); }
    else if (k === 'missile') { circle(ctx, s.x - s.vx * .012, s.y - s.vy * .012, 5, '#ffb347', .55); spr(ctx, s.spr, 0, s.x, s.y, s.rot, s.sc, 1); }
    else if (k === 'pellet' && s.drawMode === 1) { const f = s.t / s.life0; spr(ctx, 'p_llama', (t * 14 | 0) & 3, s.x, s.y, s.rot, s.sc * (.8 + f * .8), 1 - f * .5); }
    else if (k === 'axe' || k === 'axesp' || k === 'chak' || k === 'saw' || k === 'disc' || k === 'boom') spr(ctx, s.spr, 0, s.x, s.y, s.rot, s.sc, 1);
    else if (k === 'sonic') {
      const ang = atan2(s.vy, s.vx), ca = cos(ang), sa = sin(ang), f = s.t / 1; ctx.lineCap = 'round'; const col = s.fl ? '#ff7ad8' : '#9fe8ff';
      for (let q = 0; q < 3; q++) { const back = q * 9, rr = s.r * (1 - q * .12) + 4; ctx.globalAlpha = (.85 - q * .25) * mn(1, 1.6 - f * .8); ctx.strokeStyle = q ? col : '#ffffff'; ctx.lineWidth = 3 - q * .6; ctx.beginPath(); ctx.arc(s.x - ca * back - ca * rr * .45, s.y - sa * back - sa * rr * .45, rr, ang - 1, ang + 1); ctx.stroke(); }
      ctx.lineCap = 'butt';
    }
    else spr(ctx, s.spr, s.fr, s.x, s.y, s.rotv ? s.rot : 0, s.sc, 1);
  }
  ctx.globalAlpha = 1;
}
W.drawOver = function (ctx) {
  sync(); if (!R || !P) return;
  const ws = R.weapons;
  for (let i = 0; i < ws.length; i++) { const f = DRAWO[ws[i].id]; if (f) f(ctx, ws[i]); }
  drawShots(ctx);
  for (let i = 0; i < slashes.length; i++) drawSlash(ctx, slashes[i]);
  drawStrikes(ctx); if (CB.cars && CB.cars.drawOver) CB.cars.drawOver(ctx); ctx.globalAlpha = 1;
};
W.carBullet = function (x, y, ang, dmg, spd, life) {
  sync(); if (!R) return null; const s = mkShot(null, 'bullet'); s.wid = 'car'; polar(s, ang, spd); s.x = x; s.y = y; s.dmg = dmg; s.life = life; s.r = 3; s.trail = '#ffe28a'; s.pierce = 0; s.kb = 20; return s;
};

/* ---------- almas de la segadora ---------- */
if (CB.on) CB.on('kill', function (e) {
  sync(); if (!R || !P || !R.weapons || !e) return;
  const cw = ownsWeapon('crio'); if (cw && cw.evo && e._fu > R.t) { boom(e.x, e.y, 40, cw.s.dmg * 6, 'crio', 80, 'hielo'); fxBurst(e.x, e.y, '#eaffff', 10, 150); fxRing(e.x, e.y, 40, '#cfefff'); }
  const mw = ownsWeapon('motosierra'); if (mw && mw.evo) { const dx = e.x - P.x, dy = e.y - P.y; if (dx * dx + dy * dy < 90 * 90) mw.heat = mn(20, (mw.heat || 0) + 1.5); }
  const w = ownsWeapon('guadana'); if (!w || !w.evo || !e) return;
  if (R.t - lastSoul < .06 || rd() > .5 || R.shots.length > 260) return; lastSoul = R.t;
  const sh = mkShot(w, 'soul'); sh.x = e.x; sh.y = e.y; sh.vx = (rd() - .5) * 120; sh.vy = -80 - rd() * 60; sh.r = 7; sh.dmg = w.s.dmg * .55; sh.life = 3; sh.pierce = 1; sh.rehit = 99; sh.spr = 'p_alma'; sh.fr = 0; sh.glow = '#7dffc8'; sh.tt = 0; sh.kb = 30; sh.sc = 1.1; sh.rotv = false; sh.trail = '#7dffc8';
});

/* ============ PASIVOS + ESTADISTICAS ============ */
function refresh() { if (CB.refreshStats) CB.refreshStats(); else CB.recalc(); }
PS.add = function (id) {
  sync(); if (!R || !PDEF[id]) return false; const ps = R.passives || (R.passives = []);
  for (let i = 0; i < ps.length; i++) if (ps[i].id === id) { if (ps[i].lvl < PDEF[id].max) { ps[i].lvl++; refresh(); return true; } return false; }
  ps.push({ id: id, lvl: 1 }); refresh(); return true;
};
CB.recalc = function () {
  sync(); if (!R) return null;
  const s = R.stats || (R.stats = {}), B = CB.BASE_STATS;
  const cid = R.char && typeof R.char === 'object' ? R.char.id : R.char;
  const m = CB.meta && CB.meta.stats ? CB.meta.stats(cid) : null;
  for (const k in B) s[k] = B[k];
  const fl = R.flags || (R.flags = {}); for (const k in fl) delete fl[k];
  if (m) { for (const k in m.stats) s[k] = m.stats[k]; for (const k in m.flags) fl[k] = m.flags[k]; }
  const ps = R.passives; if (ps) for (let i = 0; i < ps.length; i++) { const d = PDEF[ps[i].id]; if (d) for (const k in d.stat) s[k] += d.stat[k] * ps[i].lvl; }
  const bl = R.blessings; if (bl) for (let i = 0; i < bl.length; i++) { const b = CB.BLESSINGS.find(x => x.id === (bl[i].id || bl[i])); if (b) for (const k in b.stat) s[k] += b.stat[k]; }
  const cd = CB.CHARS.find(c => c.id === cid); if (cd && cd.perkStat) for (const k in cd.perkStat) s[k] += cd.perkStat[k] * (R.level || 1);
  const tp = R.temp; if (tp) for (const k in tp) s[k] = (s[k] || 0) + tp[k];
  if (R.mutStat) for (const k in R.mutStat) s[k] = (s[k] || 0) + R.mutStat[k];
  if (fl.lastStand && R.lowHp) { s.dmg += .4; s.speed += .4; }
  if (s.maxHp < 10) s.maxHp = 10; if (s.haste < -.6) s.haste = -.6; if (s.dashCd > .8) s.dashCd = .8;
  return s;
};

/* ============ ELECCIONES ============ */
function startWeaponId() { const cid = typeof R.char === 'string' ? R.char : R.char && R.char.id; const c = CB.CHARS.find(x => x.id === cid); return c ? c.weapon : null; }
function wUnlocked(id) { const m = CB.meta; return id === startWeaponId() || !m || !m.isUnlocked || m.isUnlocked('weapon', id); }
function evoHintFor(kind, id, lvl) {
  const ws = R.weapons; if (!ws) return null; const el = evoLvl();
  if (kind === 'weapon') { const d = DEF[id]; if (lvl >= el && passiveLvl(d.evo.passive) > 0) return d.evo.name; return null; }
  if (kind === 'passive') { if (passiveLvl(id) > 0) return null; for (let i = 0; i < ws.length; i++) { const w = ws[i]; if (!w.evo && w.lvl >= el && w.def.evo.passive === id) return w.def.evo.name; } }
  return null;
}
CB.levelChoices = function (n) {
  sync(); if (!R) return []; n = n || 3; if (R.flags && R.flags.fourth && n === 3) n = 4;
  const cand = [], luck = R.stats ? R.stats.luck : 0, ban = R.banned || {}, ws = R.weapons || [], ps = R.passives || [];
  for (let i = 0; i < ws.length; i++) { const w = ws[i]; if (ban[w.id] || w.evo || w.lvl >= MAXLV) continue; const hint = evoHintFor('weapon', w.id, w.lvl + 1); cand.push({ kind: 'weapon', id: w.id, lvl: w.lvl + 1, title: w.def.name, desc: w.def.lv[w.lvl - 1][2], icon: 'w_' + w.id, isNew: false, evoHint: hint, wt: hint ? 24 : 10 }); }
  if (ws.length < CB.SLOTS.weapons) for (let i = 0; i < CB.WEAPONS.length; i++) { const d = CB.WEAPONS[i]; if (ban[d.id] || ownsWeapon(d.id) || !wUnlocked(d.id)) continue; cand.push({ kind: 'weapon', id: d.id, lvl: 1, title: d.name, desc: d.desc, icon: 'w_' + d.id, isNew: true, evoHint: null, wt: 6 * (1 + luck * 2) }); }
  for (let i = 0; i < ps.length; i++) { const p = ps[i], d = PDEF[p.id]; if (ban[p.id] || p.lvl >= d.max) continue; cand.push({ kind: 'passive', id: p.id, lvl: p.lvl + 1, title: d.name, desc: d.desc, icon: 'i_' + p.id, isNew: false, evoHint: null, wt: 8 }); }
  if (ps.length < CB.SLOTS.passives) for (let i = 0; i < CB.PASSIVES.length; i++) {
    const d = CB.PASSIVES[i]; if (ban[d.id] || passiveLvl(d.id)) continue; const hint = evoHintFor('passive', d.id, 1); let wt = 6 * (1 + luck * 2);
    if (hint) wt *= 3.5; else for (let j = 0; j < ws.length; j++) if (ws[j].def.evo.passive === d.id) { wt *= 1.5; break; }
    cand.push({ kind: 'passive', id: d.id, lvl: 1, title: d.name, desc: d.desc, icon: 'i_' + d.id, isNew: true, evoHint: hint, wt: wt });
  }
  const out = [];
  for (let k = 0; k < n && cand.length; k++) {
    let tot = 0; for (let i = 0; i < cand.length; i++) tot += cand[i].wt;
    let r = rd() * tot, pick = cand.length - 1; for (let i = 0; i < cand.length; i++) { r -= cand[i].wt; if (r <= 0) { pick = i; break; } }
    const c = cand.splice(pick, 1)[0]; delete c.wt; out.push(c);
  }
  if (!out.length) {
    out.push({ kind: 'heal', id: 'heal', title: 'Pollo asado', desc: 'Recupera el 40% de la vida.', icon: 'k_botiquin', isNew: false });
    out.push({ kind: 'coins', id: 'coins', title: 'Bolsa de monedas', desc: '+' + (40 + (R.worldIdx | 0) * 20) + ' monedas.', icon: 'coin_3', isNew: false, val: 40 + (R.worldIdx | 0) * 20 });
  }
  return out;
};
CB.applyChoice = function (c) {
  sync(); if (!R || !c) return;
  if (c.kind === 'weapon') { if (ownsWeapon(c.id)) W.levelUp(c.id); else W.add(c.id); }
  else if (c.kind === 'passive') PS.add(c.id);
  else if (c.kind === 'heal') heal(R.stats.maxHp * .4);
  else if (c.kind === 'coins') CB.addCoins && CB.addCoins(c.val || 40, P.x, P.y);
  refresh();
};
CB.openChest = function (tier) {
  sync(); if (!R) return { items: [], coins: 0, evolved: null };
  tier = tier || 1;
  let count = tier <= 1 ? 1 : tier === 2 ? 3 : 5; if (count < 5 && rd() < R.stats.luck) count++;
  let evolved = null; const ev = W.canEvolve(); if (ev.length) { evolved = ev[0]; W.evolve(evolved); }
  const items = [];
  for (let i = 0; i < count; i++) { const ch = CB.levelChoices(1)[0]; if (ch) { CB.applyChoice(ch); items.push(ch); } }
  const coins = Math.round((18 + tier * 28) * (1 + (R.worldIdx | 0) * .45));
  if (CB.addCoins) CB.addCoins(coins, P.x, P.y);
  fxFlash('#ffe28a', .2); return { items: items, coins: coins, evolved: evolved, tier: tier };
};
if (CB.on) CB.on('levelUp', function () { if (CB.run && CB.run.stats) refresh(); });
})(window.CB);
