const H = require('./harness.js');
const only = process.argv[2];
function bad(o, path, out) { for (const k in o) { const v = o[k]; if (typeof v === 'number' && !isFinite(v)) out.push(path + k); } }
function sim(id, lvl, evo, secs, cfg) {
  cfg = cfg || {};
  const CB = H.load(); const R = H.start(CB, { char: cfg.char || 'kai' });
  R.noDirector = true; const N = cfg.n || 45;
  R.weapons.length = 0; if (cfg.passive) CB.passives.add(cfg.passive);
  const w = CB.weapons.add(id); w.lvl = lvl; if (evo) { CB.passives.add(CB.WEAPONS.find(x => x.id === id).evo.passive); CB.weapons.evolve(id); }
  CB.refreshStats();
  const errs = []; let t = 0; const dt = 1 / 60; const t0 = Date.now(); let maxShots = 0, maxFx = 0;
  while (t < secs) {
    const a = t * .6; CB.input.x = Math.cos(a) * .8; CB.input.y = Math.sin(a) * .8;
    try { CB.tick(dt); } catch (e) { errs.push(e.stack.split('\n').slice(0, 3).join(' | ')); break; }
    R.p.hp = R.stats.maxHp; if (R.enemies.length < N) { for (let k = 0; k < 3; k++) { const an = Math.random() * 6.283, rr = 150 + Math.random() * 90; CB.spawnEnemy('zombi', R.p.x + Math.cos(an) * rr, R.p.y + Math.sin(an) * rr, { hpAbs: 1e9 }); } } maxShots = Math.max(maxShots, R.shots.length); maxFx = Math.max(maxFx, R.fx.length);
    if (R.weapons[0]) { const o = []; bad(R.weapons[0].s, 'w.s.', o); bad(R.p, 'p.', o); if (o.length) { errs.push('NaN ' + o.join(',')); break; } }
    t += dt;
  }
  // render test (dibujo) con ctx proxy
  try { CB.ctx = CB.ctx || null; const ctx = new Proxy(function () {}, { get: (tg, k) => (k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : () => ctx), set: () => true }); CB.weapons.drawUnder(ctx); CB.weapons.drawOver(ctx); } catch (e) { errs.push('DRAW ' + e.stack.split('\n').slice(0, 3).join(' | ')); }
  return { dps: (R.dmgBy[id] || 0) / secs, errs, ms: Date.now() - t0, maxShots, maxFx, kills: R.kills };
}
module.exports = { sim };
if (require.main === module) {
  const CB0 = H.load(); const rows = [];
  for (const d of CB0.WEAPONS) {
    if (only && d.id !== only) continue;
    const a = sim(d.id, 1, false, 20), b = sim(d.id, 8, false, 20), c = sim(d.id, 8, true, 20);
    rows.push([d.id, d.cost, a.dps.toFixed(0), b.dps.toFixed(0), c.dps.toFixed(0), a.errs.concat(b.errs, c.errs).join(' ;; ').slice(0, 300), Math.max(a.maxShots, b.maxShots, c.maxShots), c.ms]);
  }
  console.log('arma\tcoste\tDPS1\tDPS8\tDPSevo\tmaxShots\tms\terrores');
  for (const r of rows) console.log([r[0], r[1], r[2], r[3], r[4], r[6], r[7], r[5]].join('\t'));
}
