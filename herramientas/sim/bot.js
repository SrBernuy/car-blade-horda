/* Bot de habilidad humana media (movil) + ejecucion de una partida sobre el juego real en node. */
const H = require('./harness.js');
const mkctx = () => { const ctx = new Proxy(function () {}, { get: (tg, k) => (k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k === 'measureText' ? () => ({ width: 10 }) : () => ctx), set: () => true }); return ctx; };
exports.newGame = function () {
  const CB = H.load(); try { require('./patch.js')(CB); } catch (e) { if (e.code !== 'MODULE_NOT_FOUND') throw e; }
  CB.auto = true; CB.silent = true; CB.sfx = CB.sfx || function () {}; CB.ctx = mkctx();
  installChooser(CB); return CB;
};
/* eleccion de mejoras sensata: el juego (auto) pide levelChoices(3|4) y elige la mejor segun un peso; devolvemos solo nuestra favorita */
function installChooser(CB) {
  const orig = CB.levelChoices;
  CB.levelChoices = function (n) {
    const ch = orig.call(CB, n); if (!(n > 1) || ch.length < 2) return ch;
    const R = CB.run; const ws = R.weapons, ps = R.passives; let best = null, bs = -1e9;
    const dmgP = { filo: 22, gatillo: 20, polvora: 16, lente: 15, corazon: 18, placa: 14, botas: 12, municion: 24, vampiro: 12, iman: 10, cerebro: 14, trebol: 6, turbo: 8, reloj: 10, resorte: 8, hucha: 8, corona: 5 };
    for (const c of ch) {
      let s = Math.random() * 7;
      if (c.evoHint) s += 100;
      if (c.kind === 'weapon') {
        if (c.isNew) s += ws.length < 3 ? 40 : ws.length < 5 ? 18 : 4; else { const w = ws.find(x => x.id === c.id); s += 30 + (w && w.lvl >= 4 ? 8 : 0); }
      } else if (c.kind === 'passive') {
        s += dmgP[c.id] || 8; if (c.isNew) { s += ps.length < 3 ? 8 : 0; for (const w of ws) if (!w.evo && w.def.evo.passive === c.id) s += 26; } else s += 6;
      } else s += c.kind === 'heal' ? (R.p.hp < R.stats.maxHp * .6 ? 40 : 2) : 4;
      if (s > bs) { bs = s; best = c; }
    }
    return [best];
  };
}
function gauss() { return (Math.random() + Math.random() + Math.random() - 1.5) * 1.15; }
/* opts: skill (1=media), hold(s max), world,... devuelve resumen */
exports.play = function (CB, o) {
  const skill = o.skill == null ? 1 : o.skill, DT = o.dt || 1 / 20, maxT = o.maxT || 1500;
  const R = H.start(CB, Object.assign({ noStartWeapon: false }, o.start || {}));
  const st = { dir: 0, dx: 0, dy: 0, nextDec: 0, greed: 0, circ: Math.random() < .5 ? 1 : -1, ign: new Map(), nextCar: 0, dashAt: 0, carWait: 0, maxEn: 0, enSum: 0, enN: 0, enAt: {}, hurts: [], bossT: 0, bossStart: 0, bossEnd: 0, minHpFrac: 1, firstHit: 0 };
  const dirs = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.2832; dirs.push([Math.cos(a), Math.sin(a)]); }
  let lastHp = R.p.hp, hpHistT = [], tickN = 0;
  st.os = 0; let fullT = -9, full = true; CB.on('hurt', function (h) { if (h.d >= R.stats.maxHp * .25) st.hurts.push([R.t, h.d]); if (h.hp <= 0 && R.t - fullT < 1 && !R.over) st.os++; });
  while (!R.ended && R.t < maxT) {
    const p = R.p;
    if (R.t >= st.nextDec && !R.over) decide(CB, R, st, dirs, skill, o);
    CB.input.x = st.dx; CB.input.y = st.dy;
    CB.tick(DT);
    tickN++;
    const n = R.enemies.length; if (n > st.maxEn) st.maxEn = n;
    if (tickN % 30 === 0) { const m = Math.floor(R.t / 60); (st.enAt[m] = st.enAt[m] || []).push(n); }
    if (R.boss && !R.boss.dead && R.boss.final) { if (!st.bossStart) st.bossStart = R.t; }
    else if (st.bossStart && !st.bossEnd) st.bossEnd = R.t;
    const f = p.hp / R.stats.maxHp; if (f < st.minHpFrac) st.minHpFrac = f; if (f >= .95) fullT = R.t;
  }
  const sum = CB.meta.finishRun(R, R.won);
  return { won: R.won, t: R.t, kills: R.kills, level: R.level, coins: sum.coins, dmgBy: R.dmgBy, st, sum, R };
};
function decide(CB, R, st, dirs, skill, o) {
  const p = R.p, t = R.t;
  st.nextDec = t + (.16 + Math.random() * .14) / Math.min(1.3, skill);
  const en = R.enemies, n = en.length;
  const car = R.car;
  /* coche */
  if (car.active) {
    let sx = 0, sy = 0, c = 0;
    for (let i = 0; i < n; i++) { const e = en[i]; if (e.dead) continue; const dx = e.x - car.x, dy = e.y - car.y, d2 = dx * dx + dy * dy; if (d2 < 220 * 220) { sx += e.x; sy += e.y; c++; } }
    let tx = c ? sx / c - car.x : Math.cos(t * .5), ty = c ? sy / c - car.y : Math.sin(t * .5), m = Math.hypot(tx, ty) || 1;
    st.dx = tx / m; st.dy = ty / m; return;
  }
  /* peligro cercano */
  let near = 0, near40 = 0, near70 = 0;
  const cand = [];
  for (let i = 0; i < n; i++) { const e = en[i]; if (e.dead) continue; const dx = e.x - p.x, dy = e.y - p.y, d2 = dx * dx + dy * dy; if (d2 < 150 * 150) { cand.push(e); if (d2 < 70 * 70) near70++; if (d2 < 40 * 40) near40++; } }
  if (car.charge >= 1 && !car.active) {
    if (!st.carWait) st.carWait = t + .3 + Math.random() * 1.2 / skill;
    if (t >= st.carWait && (near70 >= 4 || near40 >= 2 || t >= st.carWait + 3)) { CB.input.car = true; st.carWait = 0; }
  }
  /* mejora greed: ir a recoger ignorando peligro */
  if (st.greed > 0) st.greed -= .22; else if (Math.random() < .045 / skill) st.greed = 1.2 + Math.random() * 1.2;
  /* elegir direccion */
  const sp = 96 * (1 + R.stats.speed) * .55;
  let best = -1e9, bi = 0, tx = 0, ty = 0;
  /* objetivo de recogida */
  let pk = null, pd = 1e9; const pks = R.picks;
  for (let i = 0; i < pks.length; i++) { const k = pks[i]; if (k.dead) continue; let w = k.type === 'gem' ? 1 : k.type === 'coin' ? .9 : k.type === 'cofre' || k.type === 'cofre_oro' ? .5 : k.type === 'botiquin' ? (p.hp < R.stats.maxHp * .6 ? .3 : 3) : .8; const dx = k.x - p.x, dy = k.y - p.y, d = Math.hypot(dx, dy); if (d > 170) continue; const dd = d * w; if (dd < pd) { pd = dd; pk = k; } }
  const bs = R.boss && !R.boss.dead ? R.boss : null, BD = skill > 0 ? 62 : 62;
  const noise = .35 / Math.min(1.4, skill);
  /* enemigos prioritarios: ignorar un tipo de aviso/disparo con cierta probabilidad */
  for (let di = 0; di < 16; di++) {
    const d = dirs[di], px = p.x + d[0] * sp, py = p.y + d[1] * sp; let sc = 0;
    for (let i = 0; i < cand.length; i++) {
      const e = cand[i], rr = e.r * (e.scale || 1) + 11, ex = e.x + (e.vx || 0) * .25 - px, ey = e.y + (e.vy || 0) * .25 - py, d2 = ex * ex + ey * ey;
      const k = e.boss ? 2.2 : e.elite ? 1.6 : e.def && (e.def.ai === 'tank') ? 1.3 : 1;
      const q = rr * 1.9; if (d2 < q * q * 5) sc -= k * 120 / (1 + d2 / (q * q));
    }
    if (R.hazards.length) for (let i = 0; i < R.hazards.length; i++) {
      const h = R.hazards[i]; if (!h.dmg && !h.shots) continue;
      let ig = st.ign.get(h); if (ig === undefined) { ig = Math.random() > (.55 * Math.min(1.4, skill)); st.ign.set(h, ig); if (st.ign.size > 400) st.ign.clear(); }
      if (ig) continue;
      let hit = false;
      if (h.k === 'c') { const dx = px - h.x, dy = py - h.y, rr = h.r + 14; hit = dx * dx + dy * dy < rr * rr; }
      else { const ca = Math.cos(h.ang), sa = Math.sin(h.ang), dx = px - h.x, dy = py - h.y, al = dx * ca + dy * sa, pe = -dx * sa + dy * ca; hit = al > -8 && al < h.len && Math.abs(pe) < h.w / 2 + 14; }
      if (hit) sc -= 260;
    }
    if (R.eshots.length) for (let i = 0; i < R.eshots.length; i++) {
      const s = R.eshots[i]; const dx = s.x - p.x, dy = s.y - p.y; if (dx * dx + dy * dy > 110 * 110) continue;
      if (Math.random() < .35 / skill) continue; const ax = s.x + s.vx * .35 - px, ay = s.y + s.vy * .35 - py; if (ax * ax + ay * ay < 18 * 18) sc -= 50;
    }
    if (pk && (st.greed > 0 || sc > -60)) { const dx = pk.x - p.x, dy = pk.y - p.y, m = Math.hypot(dx, dy) || 1; sc += (d[0] * dx + d[1] * dy) / m * (st.greed > 0 ? 70 : 22); }
    sc += (d[0] * st.dx + d[1] * st.dy) * 10 + gauss() * noise * 25;
    /* circular alrededor de la horda */
    if (cand.length) { let cx = 0, cy = 0; for (let i = 0; i < cand.length; i++) { cx += cand[i].x; cy += cand[i].y; } cx = cx / cand.length - p.x; cy = cy / cand.length - p.y; const m = Math.hypot(cx, cy) || 1; sc += (d[0] * (-cy / m) + d[1] * (cx / m)) * st.circ * 8; }
    if (bs) { const bx = bs.x - px, by = bs.y - py, bd = Math.hypot(bx, by); sc -= Math.min(60, Math.abs(bd - (bs.r + BD) ) * .8); }
    if (sc > best) { best = sc; bi = di; }
  }
  if (Math.random() < .004) st.circ = -st.circ;
  st.dx = dirs[bi][0]; st.dy = dirs[bi][1];
  /* esquiva */
  if (p.dash.cd <= 0 && !R.over && ((near40 >= 3 && Math.random() < .5 * skill) || (p.hp < R.stats.maxHp * .35 && near40 >= 1 && Math.random() < .45 * skill))) CB.input.dash = true;
}
