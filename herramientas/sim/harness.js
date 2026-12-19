/* Arnes de simulacion en node: carga el juego sin DOM (core.js + meta + mis modulos) con enemigos simulados. */
const vm = require('vm'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../../www/js');
function mkCanvas() {
  const ctx = new Proxy(function () {}, { get: (t, k) => (k === 'measureText' ? () => ({ width: 10 }) : k === 'createRadialGradient' || k === 'createLinearGradient' ? () => ({ addColorStop() {} }) : () => ctx), set: () => true });
  return { width: 0, height: 0, style: {}, getContext: () => ctx, getBoundingClientRect: () => ({ left: 0, top: 0, width: 480, height: 270 }) };
}
exports.load = function (opts) {
  opts = opts || {};
  const store = {};
  const win = { addEventListener() {}, innerWidth: 480, innerHeight: 270, devicePixelRatio: 1 };
  const sandbox = { window: win, console, Math, Date, JSON, Object, Array, Float32Array, Float64Array, Int32Array, Set, Map, performance: { now: () => Date.now() },
    document: { createElement: mkCanvas, getElementById: () => null, addEventListener() {} },
    localStorage: { getItem: k => store[k] || null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } },
    Image: function () {}, setTimeout, clearTimeout, setInterval: () => 0, clearInterval() {}, requestAnimationFrame: () => 0, module: undefined, navigator: { userAgent: 'node' } };
  win.window = win; win.document = sandbox.document; win.localStorage = sandbox.localStorage;
  sandbox.self = win; vm.createContext(sandbox); sandbox.globalThis = sandbox;
  const run = f => { const src = fs.readFileSync(path.join(ROOT, f), 'utf8'); vm.runInContext(src, sandbox, { filename: f }); };
  const files = opts.files || ['data.js', 'core.js', 'meta.js', 'world.js', 'enemies.js'];
  // vm: 'window' dentro del contexto debe ser el global para que CB sea visible
  vm.runInContext('var window=this; window.window=window;', sandbox);
  for (const f of files) { if (fs.existsSync(path.join(ROOT, f))) run(f); }
  const CB = sandbox.window.CB || sandbox.CB;
  if (!opts.noStubEnemies) installEnemyStub(CB);
  for (const f of (opts.mine || ['weapons.js', 'cars.js', 'events.js', 'modes.js'])) { if (fs.existsSync(path.join(ROOT, f))) run(f); }
  return CB;
};
function installEnemyStub(CB) {
  if (CB.enemies && CB.enemies.update) return;
  CB.enemyStub = { target: 90, hp: 1e9, range: 260 };
  CB.spawnEnemy = function (id, x, y, o) {
    o = o || {}; const R = CB.run, d = CB.ENEMIES.find(e => e.id === id) || CB.ENEMIES[0], S = CB.enemyStub;
    const e = { id, def: d, x, y, vx: 0, vy: 0, r: d.r, hp: S.hp * (o.hpMul || 1), maxHp: S.hp * (o.hpMul || 1), dmg: d.dmg, speed: d.speed, elite: !!o.elite, boss: false, dead: false, flip: false, anim: 0, flash: 0, kx: 0, ky: 0, st: { burn: 0, slow: 0, stun: 0, poison: 0 }, xp: d.xp, scale: o.scale || 1, kbRes: 1, inv: 0, bd: 0, pk: 0, pd: 0, dotAcc: 0, dotT: 0, numT: 0, nacc: 0, ls: '' };
    R.enemies.push(e); return e;
  };
  CB.spawnBoss = function (idx, x, y) { const b = CB.BOSSES[idx]; const e = CB.spawnEnemy('zombi', x, y, {}); e.boss = true; e.id = b.id; e.hp = e.maxHp = b.hp; e.r = b.r; e.def = b; e.speed = b.speed; CB.run.boss = e; CB.emit('bossSpawn', e); return e; };
  CB.enemies = {
    update(dt) {
      const R = CB.run, p = R.p, S = CB.enemyStub, a = R.enemies;
      for (let i = a.length - 1; i >= 0; i--) {
        const e = a[i]; if (e.dead) { a[i] = a[a.length - 1]; a.pop(); continue; }
        CB.status(e, dt);
        if (e.st.stun > 0) { e.x += e.kx * dt; e.y += e.ky * dt; e.kx *= .9; e.ky *= .9; continue; }
        const dx = p.x - e.x, dy = p.y - e.y, d = Math.sqrt(dx * dx + dy * dy) || 1;
        const sp = e.speed * (e.st.slow > 0 ? .5 : 1) * (R.enemySpeedMul || 1);
        if (d > 14) { e.x += dx / d * sp * dt; e.y += dy / d * sp * dt; }
        e.x += e.kx * dt; e.y += e.ky * dt; const k = Math.max(0, 1 - 8 * dt); e.kx *= k; e.ky *= k;
        if (d > S.range + 80) { const an = Math.random() * 6.283; e.x = p.x + Math.cos(an) * (S.range * .8); e.y = p.y + Math.sin(an) * (S.range * .8); }
      }
      for (let i = 0; i < a.length; i++) { const e = a[i]; if (e.dead) continue; for (let j = i + 1; j < a.length; j++) { const f = a[j]; if (f.dead) continue; const dx = f.x - e.x, dy = f.y - e.y, rr = (e.r + f.r) * .9, d2 = dx * dx + dy * dy; if (d2 < rr * rr && d2 > .01) { const d = Math.sqrt(d2), m = (rr - d) * .5; e.x -= dx / d * m; e.y -= dy / d * m; f.x += dx / d * m; f.y += dy / d * m; } } const ex = e.x - p.x, ey = e.y - p.y, ed = Math.sqrt(ex * ex + ey * ey); if (ed < 18 && ed > .01) { e.x = p.x + ex / ed * 18; e.y = p.y + ey / ed * 18; } }
      CB.buildGrid();
      while (S.target > 0 && a.length < S.target) { const an = Math.random() * 6.283, rr = 80 + Math.random() * (S.range - 80); CB.spawnEnemy(CB.ENEMIES[(Math.random() * 3) | 0].id, p.x + Math.cos(an) * rr, p.y + Math.sin(an) * rr); CB.buildGrid(); }
    }, draw() {}, recycle(R) {}
  };
  CB.director = { init() {}, update() {} };
}
exports.start = function (CB, o) {
  o = o || {};
  CB.auto = true; CB.silent = true;
  CB.sfx = CB.sfx || function () {};
  const R = CB.startRun(Object.assign({ world: 0, mode: 'historia', diff: 'normal', char: 'kai', car: 'buggy', noStartWeapon: true }, o));
  return R;
};
