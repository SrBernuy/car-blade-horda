/* Car Blade: Horda · © 2026 SrBernuy (github.com/SrBernuy) · PolyForm Noncommercial 1.0.0, ver LICENSE */
/* META: guardado, progreso permanente, compras, desbloqueos, logros. */
(function (CB) {
'use strict';
/* 3 ranuras de partida: la 1 usa la clave de siempre (las partidas de la v2.0 siguen ahi) */
const KEY0 = 'cbh_save_v1', SLOT_KEY = 'cbh_slot', SLOTS = 3;
const keyOf = i => i === 0 ? KEY0 : KEY0 + '_' + (i + 1);
let slot = 0;
try { slot = Math.min(SLOTS - 1, Math.max(0, parseInt(localStorage.getItem(SLOT_KEY), 10) || 0)); } catch (e) { }
function readSlot(i) { try { const r = localStorage.getItem(keyOf(i)); return r ? JSON.parse(r) : null; } catch (e) { return null; } }
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;

/* ---------- ajuste de economia (monedas por partida) ---------- */
CB.TUNING = { time: .3, kill: .15, elite: 4, boss: 60, win: 1.5, min: 5 };

function defaults() {
  return {
    v: 1, coins: 0, admin: false, tutorial: false,
    nodes: {}, forge: {}, garage: {},
    chars: { kai: true }, weapons: {}, cars: { buggy: true },
    char: 'kai', car: 'buggy', world: 0, mode: 'historia', diff: 'normal',
    mastery: {}, cleared: {}, records: {}, ach: {},
    st: { runs: 0, wins: 0, deaths: 0, kills: 0, elites: 0, bosses: 0, time: 0, coins: 0, maxLevel: 0, maxCombo: 0, chests: 0, evos: 0, events: 0, cars: 0, bestTime: 0, modesWon: {}, diffsWon: {} },
    seen: {}, killed: {}, bossSeen: {}, bossKilled: {},
    settings: { music: .7, sfx: .8, vibr: true, shake: true, dmgnum: true, ctrl: 1, joy: 'din' }
  };
}
function merge(dst, src) {
  for (const k in src) {
    if (src[k] && typeof src[k] === 'object' && !Array.isArray(src[k]) && dst[k] && typeof dst[k] === 'object') merge(dst[k], src[k]);
    else dst[k] = src[k];
  }
  return dst;
}
function load() {
  const d = defaults();
  const raw = readSlot(slot);
  if (raw) merge(d, raw);
  // migraciones futuras: d.v
  d.v = 1;
  return d;
}
CB.save = load();
let dirty = false;
const S = () => CB.save;

const M = CB.meta = {};
M.save = function () {
  try { localStorage.setItem(keyOf(slot), JSON.stringify(CB.save)); dirty = false; } catch (e) { }
};
M.touch = function () { dirty = true; };
setInterval(function () { if (dirty) M.save(); }, 8000);
try {
  document.addEventListener('visibilitychange', function () { if (document.hidden) M.save(); });
  window.addEventListener('pagehide', M.save);
  window.addEventListener('beforeunload', M.save);
} catch (e) { }

/* ---------- ayudas ---------- */
const byId = (arr, id) => { for (let i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; };
const idxOf = (arr, id) => { for (let i = 0; i < arr.length; i++) if (arr[i].id === id) return i; return -1; };
M.isAdmin = () => !!S().admin;
M.coins = () => S().admin ? Infinity : S().coins;
M.fmt = function (n) {
  if (n === Infinity) return '∞';
  n = Math.floor(n);
  if (n < 100000) return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  if (n < 1e6) return (n / 1e3).toFixed(n < 1e6 ? 1 : 0).replace('.0', '') + 'K';
  if (n < 1e9) return (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M';
  return (n / 1e9).toFixed(2).replace(/\.?0+$/, '') + 'B';
};
M.fmtTime = function (s) {
  s = Math.max(0, Math.floor(s)); const m = Math.floor(s / 60), r = s % 60;
  if (m >= 60) return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') + ':' + String(r).padStart(2, '0');
  return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
};
M.spend = function (n) {
  if (S().admin) return true;
  n = Math.ceil(n);
  if (S().coins < n) return false;
  S().coins -= n; dirty = true; return true;
};
M.canAfford = n => S().admin || S().coins >= n;
M.earn = function (n) { if (n > 0) { S().coins += n; S().st.coins += n; dirty = true; } };

/* ---------- arboles ---------- */
M.nodeLevel = id => S().nodes[id] | 0;
M.node = id => byId(CB.NODES, id);
M.nodeUnlocked = function (n) {
  if (typeof n === 'string') n = M.node(n);
  if (!n) return false;
  if (!n.req || !n.req.length) return true;
  for (let i = 0; i < n.req.length; i++) if (M.nodeLevel(n.req[i]) > 0) return true;
  return false;
};
M.nodeCost = function (n) {
  if (typeof n === 'string') n = M.node(n);
  return CB.PRICE(n, M.nodeLevel(n.id));
};
M.nodeState = function (id) {
  const n = M.node(id); if (!n) return 'locked';
  const l = M.nodeLevel(id);
  if (l >= n.max) return 'max';
  if (!M.nodeUnlocked(n)) return 'locked';
  return l > 0 ? 'owned' : 'open';
};
M.canBuy = function (id) {
  const n = M.node(id); if (!n) return false;
  if (M.nodeLevel(id) >= n.max || !M.nodeUnlocked(n)) return false;
  return M.canAfford(M.nodeCost(n));
};
M.buyNode = function (id) {
  const n = M.node(id);
  if (!n || !M.canBuy(id)) return false;
  M.spend(M.nodeCost(n));
  S().nodes[id] = M.nodeLevel(id) + 1;
  dirty = true; M.checkAch(); M.save();
  return true;
};
M.treeLevels = function (tree) {
  let t = 0;
  for (let i = 0; i < CB.NODES.length; i++) { const n = CB.NODES[i]; if (!tree || n.tree === tree) t += M.nodeLevel(n.id); }
  return t;
};
M.treeSpent = function (tree) {
  let t = 0;
  for (let i = 0; i < CB.NODES.length; i++) {
    const n = CB.NODES[i]; if (n.tree !== tree) continue;
    const l = M.nodeLevel(n.id);
    for (let k = 0; k < l; k++) t += CB.PRICE(n, k);
  }
  return t;
};
/* reinicia un arbol con reembolso del 100% */
M.resetTree = function (tree) {
  const back = M.treeSpent(tree);
  for (let i = 0; i < CB.NODES.length; i++) if (CB.NODES[i].tree === tree) delete S().nodes[CB.NODES[i].id];
  if (!S().admin) S().coins += back;
  dirty = true; M.save();
  return back;
};

/* ---------- forja y garaje ---------- */
M.forgeLevel = id => S().forge[id] | 0;
M.forgeCost = function (id) {
  const i = Math.max(0, idxOf(CB.WEAPONS, id)), F = CB.FORGE;
  return Math.round(F.base * (1 + i / 3) * Math.pow(F.growth, M.forgeLevel(id)));
};
M.forgeBonus = function (id) {
  const l = M.forgeLevel(id), F = CB.FORGE;
  return { dmg: F.dmg * l, haste: F.haste5 * Math.floor(l / 5) };
};
M.buyForge = function (id) {
  if (!M.isUnlocked('weapon', id) || M.forgeLevel(id) >= CB.FORGE.max) return false;
  if (!M.spend(M.forgeCost(id))) return false;
  S().forge[id] = M.forgeLevel(id) + 1; dirty = true; M.checkAch(); M.save(); return true;
};
M.garageLevel = id => S().garage[id] | 0;
M.garageCost = function (id) {
  const i = Math.max(0, idxOf(CB.CARS, id)), G = CB.GARAGE;
  return Math.round(G.base * (1 + i) * Math.pow(G.growth, M.garageLevel(id)));
};
M.garageBonus = function (id) {
  const l = M.garageLevel(id), G = CB.GARAGE;
  return { dmg: G.dmg * l, dur: G.dur * l };
};
M.buyGarage = function (id) {
  if (!M.isUnlocked('car', id) || M.garageLevel(id) >= CB.GARAGE.max) return false;
  if (!M.spend(M.garageCost(id))) return false;
  S().garage[id] = M.garageLevel(id) + 1; dirty = true; M.checkAch(); M.save(); return true;
};

/* ---------- maestria ---------- */
M.masteryInfo = function (charId) {
  const MS = CB.MASTERY; let xp = S().mastery[charId] || 0, lvl = 0, need = MS.base;
  while (lvl < MS.max && xp >= need) { xp -= need; lvl++; need = Math.round(MS.base * Math.pow(MS.growth, lvl)); }
  if (lvl >= MS.max) return { lvl, into: 0, need: 1, frac: 1, max: true, dmg: MS.dmg * lvl, hp: MS.hp * lvl };
  return { lvl, into: xp, need, frac: xp / need, max: false, dmg: MS.dmg * lvl, hp: MS.hp * lvl };
};

/* ---------- desbloqueos ---------- */
M.worldsCleared = function () { let n = 0; for (const k in S().cleared) if (S().cleared[k]) n++; return n; };
const worldIndex = w => typeof w === 'number' ? w : idxOf(CB.WORLDS, w);
M.isUnlocked = function (kind, id) {
  const s = S(); if (s.admin) return true;
  switch (kind) {
    case 'world': { const i = worldIndex(id); return i === 0 || !!s.cleared[i - 1]; }
    case 'mode': { const m = byId(CB.MODES, id); return !!m && M.worldsCleared() >= m.unlock; }
    case 'diff': { const d = byId(CB.DIFFS, id); return !!d && M.worldsCleared() >= d.unlock; }
    case 'char': { const c = byId(CB.CHARS, id); return !!c && (c.cost === 0 || !!s.chars[id]); }
    case 'car': { const c = byId(CB.CARS, id); return !!c && (c.cost === 0 || !!s.cars[id]); }
    case 'weapon': {
      const w = byId(CB.WEAPONS, id); if (!w) return false;
      if (w.cost === 0 || s.weapons[id]) return true;
      for (let i = 0; i < CB.CHARS.length; i++) if (CB.CHARS[i].weapon === id && M.isUnlocked('char', CB.CHARS[i].id)) return true;
      return false;
    }
  }
  return false;
};
M.cost = function (kind, id) {
  const arr = kind === 'char' ? CB.CHARS : kind === 'car' ? CB.CARS : CB.WEAPONS;
  const o = byId(arr, id); return o ? o.cost : 0;
};
M.buy = function (kind, id) {
  const s = S();
  if (M.isUnlocked(kind, id) && !s.admin) return false;
  const arr = kind === 'char' ? CB.CHARS : kind === 'car' ? CB.CARS : kind === 'weapon' ? CB.WEAPONS : null;
  const o = arr && byId(arr, id); if (!o) return false;
  if (!M.spend(o.cost)) return false;
  (kind === 'char' ? s.chars : kind === 'car' ? s.cars : s.weapons)[id] = true;
  dirty = true; M.checkAch(); M.save(); return true;
};
M.select = function (kind, id) {
  if (!M.isUnlocked(kind, id)) return false;
  S()[kind === 'char' ? 'char' : kind === 'car' ? 'car' : kind] = id; dirty = true; return true;
};
function snapshot() {
  const o = { world: [], mode: [], diff: [] };
  CB.WORLDS.forEach((w, i) => { if (M.isUnlocked('world', i)) o.world.push(i); });
  CB.MODES.forEach(m => { if (M.isUnlocked('mode', m.id)) o.mode.push(m.id); });
  CB.DIFFS.forEach(d => { if (M.isUnlocked('diff', d.id)) o.diff.push(d.id); });
  return o;
}

/* ---------- estadisticas para la partida ---------- */
M.stats = function (charId) {
  const st = Object.assign({}, CB.BASE_STATS), flags = {};
  const c = byId(CB.CHARS, charId || S().char);
  if (c && c.stats) for (const k in c.stats) st[k] = (st[k] || 0) + c.stats[k];
  for (let i = 0; i < CB.NODES.length; i++) {
    const n = CB.NODES[i], l = M.nodeLevel(n.id); if (!l) continue;
    if (n.stat) for (const k in n.stat) st[k] = (st[k] || 0) + n.stat[k] * l;
    if (n.flag) flags[n.flag] = l;
  }
  if (flags.interest) st.coins += .01 * Math.floor(M.treeLevels() / 10);
  const mi = M.masteryInfo(c ? c.id : charId);
  st.dmg += mi.dmg; st.maxHp += (st.maxHp) * mi.hp;
  return { stats: st, flags: flags };
};

/* ---------- partida diaria ---------- */
M.daily = function () {
  const d = new Date(); const seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  let x = seed; const r = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
  r(); r();
  let wi = Math.floor(r() * CB.WORLDS.length), tries = 0;
  while (!M.isUnlocked('world', wi) && tries++ < 12) wi = (wi + 1) % CB.WORLDS.length;
  const ch = CB.CHARS[Math.floor(r() * CB.CHARS.length)];
  return { seed, worldIdx: wi, char: ch.id, weapon: ch.weapon };
};

/* ---------- registro de eventos de partida ---------- */
let tmp = { evos: 0, chests: 0, events: 0, cars: 0, maxCombo: 0, kills: {}, bossSeen: {}, bossKilled: {}, seen: {} };
function resetTmp() { tmp = { evos: 0, chests: 0, events: 0, cars: 0, maxCombo: 0, kills: {}, bossSeen: {}, bossKilled: {}, seen: {} }; }
M.noteSeen = function (id) { tmp.seen[id] = 1; };
if (CB.on) {
  CB.on('runStart', resetTmp);
  CB.on('kill', function (e) {
    if (!e) return;
    if (!e.boss) tmp.kills[e.id] = (tmp.kills[e.id] || 0) + 1;
    const r = CB.run; if (r && r.combo && r.combo.n > tmp.maxCombo) tmp.maxCombo = r.combo.n;
  });
  CB.on('evolve', function () { tmp.evos++; });
  CB.on('chest', function () { tmp.chests++; });
  CB.on('eventStart', function () { tmp.events++; });
  CB.on('carStart', function () { tmp.cars++; });
  CB.on('bossSpawn', function (e) { if (e && e.id) tmp.bossSeen[e.id] = 1; });
  CB.on('bossDead', function (e) { if (e && e.id) tmp.bossKilled[e.id] = 1; });
}

/* ---------- fin de partida ---------- */
M.finishRun = function (run, won) {
  if (!run) return null;
  if (run.__summary) return run.__summary;
  const s = S(), T = CB.TUNING;
  const before = snapshot();
  const wi = run.worldIdx != null ? run.worldIdx : worldIndex(run.world && run.world.id ? run.world.id : run.world);
  const world = CB.WORLDS[wi] || CB.WORLDS[0];
  const mode = byId(CB.MODES, run.mode) || CB.MODES[0];
  const diff = byId(CB.DIFFS, run.diff) || CB.DIFFS[0];
  const t = run.t || 0, kills = run.kills | 0;
  const collected = Math.floor(run.coins || 0);
  const mult = world.coin * diff.coin * mode.coin * (1 + ((run.stats && run.stats.coins) || 0));
  const parts = [
    { k: 'Monedas recogidas', v: collected },
    { k: 'Tiempo sobrevivido', v: Math.floor(t * T.time * mult) },
    { k: 'Bajas', v: Math.floor(kills * T.kill * mult) },
    { k: 'Élites y jefes', v: Math.floor(((run.eliteKills | 0) * T.elite + (run.bossKills | 0) * T.boss) * mult) }
  ];
  let base = parts.reduce((a, p) => a + p.v, 0);
  if (won) { const b = Math.floor(base * (T.win - 1)); parts.push({ k: 'Bonus de victoria', v: b }); base += b; }
  let total = Math.max(T.min, base);
  const sum = {
    won: !!won, time: t, kills, level: run.level | 0, worldIdx: wi, world: world.id, mode: mode.id, diff: diff.id, char: run.char,
    parts: parts, base: base, mult: mult, multParts: [{ k: world.name, v: world.coin }, { k: diff.name, v: diff.coin }, { k: mode.name, v: mode.coin }],
    coins: total, records: [], unlocks: [], achievements: [], mastery: null,
    dmgBy: run.dmgBy || {}, bossKills: run.bossKills | 0, eliteKills: run.eliteKills | 0, coinsCollected: collected
  };
  run.__summary = sum;
  M.earn(total);

  // estadisticas globales
  const st = s.st;
  st.runs++; if (won) st.wins++; else st.deaths++;
  st.kills += kills; st.elites += run.eliteKills | 0; st.bosses += run.bossKills | 0; st.time += t;
  st.maxLevel = Math.max(st.maxLevel, run.level | 0);
  st.maxCombo = Math.max(st.maxCombo, tmp.maxCombo, run.combo && (run.combo.best || run.combo.max) || 0);
  st.chests += tmp.chests; st.evos += tmp.evos; st.events += tmp.events; st.cars += tmp.cars;
  if (won) { st.modesWon[mode.id] = 1; st.diffsWon[diff.id] = 1; if (!st.bestTime || t < st.bestTime) st.bestTime = t; }
  for (const k in tmp.kills) s.killed[k] = (s.killed[k] || 0) + tmp.kills[k];
  for (const k in tmp.seen) s.seen[k] = 1;
  for (const k in tmp.kills) s.seen[k] = 1;
  for (const k in tmp.bossSeen) s.bossSeen[k] = 1;
  for (const k in tmp.bossKilled) { s.bossKilled[k] = (s.bossKilled[k] || 0) + 1; s.bossSeen[k] = 1; }

  // victoria historia -> abre mundo siguiente
  if (won && mode.id === 'historia') s.cleared[wi] = true;

  // records
  const key = wi + '|' + mode.id + '|' + diff.id;
  const rec = s.records[key] || { time: 0, kills: 0, level: 0, coins: 0, wins: 0, best: 0 };
  if (kills > rec.kills) { rec.kills = kills; sum.records.push('Récord de bajas: ' + kills); }
  if (t > rec.time) { rec.time = t; sum.records.push('Récord de tiempo: ' + M.fmtTime(t)); }
  if ((run.level | 0) > rec.level) { rec.level = run.level | 0; }
  if (total > rec.coins) rec.coins = total;
  if (won) { rec.wins++; if (!rec.best || t < rec.best) { rec.best = t; if (mode.dur) sum.records.push('Mejor victoria: ' + M.fmtTime(t)); } }
  s.records[key] = rec;
  sum.newRecord = sum.records.length > 0;

  // maestria
  const cid = run.char || s.char, mb = M.masteryInfo(cid);
  const gain = Math.floor(t + kills / 10);
  s.mastery[cid] = (s.mastery[cid] || 0) + gain;
  const ma = M.masteryInfo(cid);
  sum.mastery = { char: cid, gain: gain, lvlBefore: mb.lvl, lvlAfter: ma.lvl, frac: ma.frac, max: ma.max };

  // logros y desbloqueos
  sum.achievements = M.checkAch(true);
  total = sum.coins;
  const after = snapshot();
  after.world.forEach(i => { if (before.world.indexOf(i) < 0) sum.unlocks.push({ kind: 'world', id: i, name: CB.WORLDS[i].name, icon: null }); });
  after.mode.forEach(i => { if (before.mode.indexOf(i) < 0) { const m = byId(CB.MODES, i); sum.unlocks.push({ kind: 'mode', id: i, name: m.name, icon: m.icon }); } });
  after.diff.forEach(i => { if (before.diff.indexOf(i) < 0) { const d = byId(CB.DIFFS, i); sum.unlocks.push({ kind: 'diff', id: i, name: d.name, icon: null }); } });
  dirty = true; M.save();
  return sum;
};

/* ---------- logros ---------- */
const A = [];
function ach(id, name, desc, icon, goal, get, reward, fmt) { A.push({ id, name, desc, icon, goal, get, reward, fmt: fmt || null }); }
const st = () => S().st;
const cnt = o => { let n = 0; for (const k in o) if (o[k]) n++; return n; };
const maxLvl = o => { let m = 0; for (const k in o) m = Math.max(m, o[k] | 0); return m; };
[[100, 'Matón', 30], [1000, 'Exterminador', 120], [10000, 'Plaga Viviente', 700], [50000, 'Angel de la Muerte', 4000], [250000, 'Fin del Mundo', 25000]].forEach(a => ach('kills' + a[0], a[1], 'Derrota ' + a[0].toLocaleString('es-ES') + ' enemigos en total.', 't_calavera', a[0], () => st().kills, a[2]));
[[1, 'Al volante', 20], [10, 'Ruta habitual', 100], [50, 'Veterano de carretera', 900], [200, 'Alma de nómada', 6000]].forEach(a => ach('runs' + a[0], a[1], 'Juega ' + a[0] + (a[0] === 1 ? ' partida.' : ' partidas.'), 'm_historia', a[0], () => st().runs, a[2]));
[[1, 'Superviviente', 150], [5, 'Imparable', 1100], [25, 'Leyenda del asfalto', 9000]].forEach(a => ach('wins' + a[0], a[1], 'Gana ' + a[0] + (a[0] === 1 ? ' partida.' : ' partidas.'), 'coin_3', a[0], () => st().wins, a[2]));
[[2, 'Primeros pasos', 300], [4, 'Trotamundos', 2000], [7, 'Cruzado', 12000], [10, 'Fin del camino', 90000]].forEach(a => ach('worlds' + a[0], a[1], 'Supera el jefe de ' + a[0] + ' mundos.', 'm_jefes', a[0], () => M.worldsCleared(), a[2]));
[[1, 'Cazador de jefes', 100], [10, 'Matagigantes', 900], [50, 'Azote de titanes', 7000], [200, 'Dios de la guerra', 45000]].forEach(a => ach('boss' + a[0], a[1], 'Derrota ' + a[0] + (a[0] === 1 ? ' jefe.' : ' jefes.'), 't_corona', a[0], () => st().bosses, a[2]));
[[25, 'Rompeélites', 90], [250, 'Élite de élites', 900], [2500, 'Cazarrecompensas', 9000]].forEach(a => ach('elite' + a[0], a[1], 'Derrota ' + a[0] + ' enemigos élite.', 't_calavera2', a[0], () => st().elites, a[2]));
[[10, 'Aprendiz', 60], [25, 'Curtido', 350], [50, 'Poderoso', 3000], [75, 'Ascendido', 18000]].forEach(a => ach('lvl' + a[0], a[1], 'Alcanza el nivel ' + a[0] + ' en una partida.', 't_estrella', a[0], () => st().maxLevel, a[2]));
[[3600, 'Primera hora', 600, '1 hora'], [18000, 'Adicto al asfalto', 7000, '5 horas'], [36000, 'Diez horas de carretera', 35000, '10 horas']].forEach(a => ach('time' + a[0], a[1], 'Acumula ' + a[3] + ' de juego.', 't_reloj', a[0], () => st().time, a[2], v => Math.floor(v / 60) + ' min'));
[[50, 'Racha', 60], [150, 'Imparable', 200], [500, 'Carnicería', 900], [1000, 'Combo legendario', 2500]].forEach(a => ach('combo' + a[0], a[1], 'Consigue un combo de ' + a[0] + ' bajas.', 't_combo', a[0], () => st().maxCombo, a[2]));
[[10, 'Saqueador', 110], [100, 'Rey del botín', 1800]].forEach(a => ach('chest' + a[0], a[1], 'Abre ' + a[0] + ' cofres.', 'k_cofre', a[0], () => st().chests, a[2]));
[[1, 'Metamorfosis', 160], [10, 'Forjador de armas', 1600], [50, 'Arsenal supremo', 13000]].forEach(a => ach('evo' + a[0], a[1], 'Evoluciona ' + a[0] + (a[0] === 1 ? ' arma.' : ' armas.'), 't_adn', a[0], () => st().evos, a[2]));
[[12, 'Imprevisible', 220], [100, 'Hijo del caos', 3200]].forEach(a => ach('ev' + a[0], a[1], 'Vive ' + a[0] + ' eventos especiales.', 't_evento', a[0], () => st().events, a[2]));
[[10, 'Piloto', 110], [100, 'Rey del volante', 1600]].forEach(a => ach('car' + a[0], a[1], 'Sube al coche ' + a[0] + ' veces.', 't_turbo', a[0], () => st().cars, a[2]));
[[1000, 'Ahorrador', 50], [20000, 'Empresario', 900], [250000, 'Magnate', 9000], [1000000, 'Dueño del desierto', 45000]].forEach(a => ach('coins' + a[0], a[1], 'Gana ' + a[0].toLocaleString('es-ES') + ' monedas en total.', 'coin_2', a[0], () => st().coins, a[2]));
[[10, 'Mejorando', 60], [100, 'Ingeniero', 700], [500, 'Maestro de habilidades', 7000]].forEach(a => ach('tree' + a[0], a[1], 'Compra ' + a[0] + ' niveles de habilidad.', 't_estrella', a[0], () => M.treeLevels(), a[2]));
[[3, 'Coleccionista', 160], [10, 'Armero', 2200], [21, 'Arsenal completo', 32000]].forEach(a => ach('weap' + a[0], a[1], 'Desbloquea ' + a[0] + ' armas en la armería.', 'w_katana', a[0], () => CB.WEAPONS.filter(w => w.cost > 0 && M.isUnlocked('weapon', w.id)).length, a[2]));
[[2, 'Cuadrilla', 220], [8, 'Todos a bordo', 22000]].forEach(a => ach('char' + a[0], a[1], 'Desbloquea ' + a[0] + ' personajes nuevos.', 'cp_vera', a[0], () => CB.CHARS.filter(c => c.cost > 0 && M.isUnlocked('char', c.id)).length, a[2]));
[[2, 'Parking', 550], [7, 'Concesionario', 32000]].forEach(a => ach('cars' + a[0], a[1], 'Desbloquea ' + a[0] + ' coches nuevos.', 'm_carrera', a[0], () => CB.CARS.filter(c => c.cost > 0 && M.isUnlocked('car', c.id)).length, a[2]));
[[5, 'Martillo y yunque', 250], [15, 'Forja maestra', 9000]].forEach(a => ach('forge' + a[0], a[1], 'Lleva un arma a nivel ' + a[0] + ' de forja.', 'w_martillo', a[0], () => maxLvl(S().forge), a[2]));
ach('garage10', 'Mecánico experto', 'Lleva un coche al nivel 10 del garaje.', 't_engranaje', 10, () => maxLvl(S().garage), 6500);
[[5, 'Aprendiz maestro', 550], [20, 'Maestría total', 13000]].forEach(a => ach('mast' + a[0], a[1], 'Sube un personaje a maestría ' + a[0] + '.', 't_estrella', a[0], () => CB.CHARS.reduce((m, c) => Math.max(m, M.masteryInfo(c.id).lvl), 0), a[2]));
[[4, 'Polivalente', 1700], [8, 'Maestro de modos', 22000]].forEach(a => ach('modes' + a[0], a[1], 'Gana en ' + a[0] + ' modos de juego distintos.', 'm_diario', a[0], () => cnt(st().modesWon), a[2]));
ach('diffP', 'Pesadilla superada', 'Gana una partida en dificultad Pesadilla.', 't_calavera', 1, () => st().diffsWon.pesadilla ? 1 : 0, 3500);
ach('diffI', 'Pie en el infierno', 'Gana una partida en dificultad Infierno.', 't_calavera2', 1, () => st().diffsWon.infierno ? 1 : 0, 28000);
ach('crystal', 'Cristal intacto', 'Gana una partida en el modo Cristal.', 'm_cristal', 1, () => st().modesWon.cristal ? 1 : 0, 9000);
ach('bestiary', 'Biólogo del apocalipsis', 'Derrota a 20 tipos de enemigo distintos.', 'e_zombi', 20, () => cnt(S().killed), 2200);
ach('admin_free', 'Código secreto', 'Introduce un código válido en Ajustes.', 'u_codigo', 1, () => S().admin ? 1 : 0, 0);
M.achievements = A;

M.achState = function (a) {
  const done = !!S().ach[a.id]; const v = Math.min(a.goal, a.get());
  return { done: done, val: done ? a.goal : v, goal: a.goal };
};
M.checkAch = function (silent) {
  const out = [];
  for (let i = 0; i < A.length; i++) {
    const a = A[i]; if (S().ach[a.id]) continue;
    let v = 0; try { v = a.get(); } catch (e) { }
    if (v >= a.goal) {
      S().ach[a.id] = Date.now(); if (a.reward) M.earn(a.reward);
      out.push({ id: a.id, name: a.name, icon: a.icon, reward: a.reward }); dirty = true;
      if (!silent && CB.emit) { CB.emit('achievement', a); CB.emit('toast', { icon: a.icon, title: 'Logro: ' + a.name, txt: '+' + M.fmt(a.reward) + ' monedas' }); }
    }
  }
  return out;
};

/* ---------- codigo ---------- */
M.code = function (str) {
  const c = String(str || '').toLowerCase().replace(/\s+/g, '');
  if (!c) return { ok: false, msg: 'Escribe un código.' };
  if (c === 'testadmin') {
    S().admin = true; M.save(); M.checkAch();
    return { ok: true, msg: 'Modo administrador activado: monedas infinitas y todo desbloqueado.' };
  }
  return { ok: false, msg: 'Código no válido.' };
};
M.setAdmin = function (b) { S().admin = !!b; M.save(); };

M.reset = function () {
  const set = S().settings;
  try { localStorage.removeItem(keyOf(slot)); } catch (e) { }
  CB.save = defaults(); CB.save.settings = set; dirty = true; M.save();
};

/* ---------- ranuras de partida ---------- */
M.SLOTS = SLOTS;
M.slot = () => slot;
M.slotInfo = function (i) {
  const d = i === slot ? CB.save : readSlot(i); if (!d) return null;
  let w = 0; for (const k in d.cleared || {}) if (d.cleared[k]) w++;
  const st = d.st || {};
  return { coins: d.coins || 0, worlds: w, time: st.time || 0, runs: st.runs || 0, admin: !!d.admin, empty: !(st.runs || d.coins || d.admin) };
};
/* cambia de ranura; los ajustes (sonido, controles) se quedan como estan */
M.useSlot = function (i) {
  i = Math.min(SLOTS - 1, Math.max(0, i | 0)); if (i === slot) return false;
  M.save(); const set = S().settings;
  slot = i; try { localStorage.setItem(SLOT_KEY, String(i)); } catch (e) { }
  CB.save = load(); CB.save.settings = set;
  M.checkAch(true); M.save(); return true;
};
M.deleteSlot = function (i) {
  if (i === slot) { M.reset(); return; }
  try { localStorage.removeItem(keyOf(i)); } catch (e) { }
};

/* progreso de una partida: marcar que se ha completado el tutorial */
M.set = function (k, v) { S()[k] = v; dirty = true; };
M.rec = function (wi, mode, diff) { return S().records[wi + '|' + mode + '|' + diff] || null; };

CB.meta.checkAch(true);
})(window.CB);
