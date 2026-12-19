/* Simulador de campana: una "persona normal" juega Historia/Normal comprando entre partidas. Uso: node campaign.js seed [skill] -> JSON por stdout */
const B = require('./bot.js');
const NEWW = new Set(['bumeran','latigo','clavadora','guantelete','arpon','motosierra','crio','acido','sonico','disco','laser','bifilo']); // sin implementar aun: el bot no las compra
const MENU = 40; // s de menu/resultados/compras por partida
function campaign(seed, opt) {
  opt = opt || {}; let sd = seed * 7919 + 13; const rnd = () => { sd = (sd * 1664525 + 1013904223) >>> 0; return sd / 4294967296; };
  const realRandom = Math.random; Math.random = rnd; // reproducible (el juego usa Math.random del contexto vm: comparten Math? no; solo el bot)
  const CB = B.newGame(); const M = CB.meta, S = () => CB.save;
  const log = { seed, worlds: [], runs: [], hours: 0, purchases: 0, stop: '' };
  let hours = 0, runsOnWorld = 0, lastBought = null, recent = [];
  const skill = opt.skill || 1;
  const maxRuns = opt.maxRuns || 200;
  const tw = { nodes: 0, forge: 0, garage: 0, char: 0, weapon: 0, car: 0 }; log.buy = tw;
  let lastPlayed = null;
  function shop() {
    let guard = 0;
    while (guard++ < 400) {
      const cands = []; const c = S().coins;
      const treeSpent = {}; CB.TREES.forEach(t => treeSpent[t.id] = M.treeSpent(t.id) + 200);
      let totSp = 0; for (const k in treeSpent) totSp += treeSpent[k];
      for (const n of CB.NODES) { if (!M.canBuy(n.id)) continue; const cost = M.nodeCost(n); if (cost > c) continue; let d = n.flag ? 2.4 : n.max >= 999 ? .45 : 1; d *= 1 / (.4 + treeSpent[n.tree] / totSp * 3); cands.push({ k: 'node', id: n.id, cost, d }); }
      for (const ch of CB.CHARS) if (ch.cost > 0 && !S().chars[ch.id] && ch.cost <= c) cands.push({ k: 'char', id: ch.id, cost: ch.cost, d: 3 });
      for (const w of CB.WEAPONS) if (!NEWW.has(w.id) && w.cost > 0 && !M.isUnlocked('weapon', w.id) && w.cost <= c) cands.push({ k: 'weapon', id: w.id, cost: w.cost, d: 2.4 });
      for (const car of CB.CARS) if (car.cost > 0 && !S().cars[car.id] && car.cost <= c) cands.push({ k: 'car', id: car.id, cost: car.cost, d: 1.6 });
      const used = new Set(lastPlayed ? lastPlayed.top : []);
      for (const w of CB.WEAPONS) if (!NEWW.has(w.id) && used.has(w.id) && M.isUnlocked('weapon', w.id) && M.forgeLevel(w.id) < CB.FORGE.max) { const cost = M.forgeCost(w.id); if (cost <= c) cands.push({ k: 'forge', id: w.id, cost, d: 1.7 }); }
      const cid = S().car; if (M.isUnlocked('car', cid) && M.garageLevel(cid) < CB.GARAGE.max) { const cost = M.garageCost(cid); if (cost <= c) cands.push({ k: 'garage', id: cid, cost, d: 1.1 }); }
      if (!cands.length) break;
      let best = null, bs = -1; for (const x of cands) { const s = x.d / Math.pow(x.cost, .72) * (.75 + rnd() * .5); if (s > bs) { bs = s; best = x; } }
      const x = best; let ok = false;
      if (x.k === 'node') ok = M.buyNode(x.id); else if (x.k === 'forge') ok = M.buyForge(x.id); else if (x.k === 'garage') ok = M.buyGarage(x.id); else ok = M.buy(x.k, x.id);
      if (!ok) break; log.purchases++; tw[x.k === 'node' ? 'nodes' : x.k] += x.cost; if (x.k === 'char' || x.k === 'car') lastBought = x;
    }
  }
  const cstat = {};
  function pickChar() {
    if (runsOnWorld >= 4 && rnd() < .7) { let best = null, bm = -1; for (const ch of CB.CHARS) { if (!M.isUnlocked('char', ch.id)) continue; const a = cstat[ch.id]; const m = a ? a.s / a.n : 250; if (m > bm) { bm = m; best = ch.id; } } return best; }
    const owned = CB.CHARS.filter(c => M.isUnlocked('char', c.id));
    if (lastBought && lastBought.k === 'char' && rnd() < .65) return lastBought.id;
    return owned[Math.floor(rnd() * owned.length)].id;
  }
  function pickCar() { const owned = CB.CARS.filter(c => M.isUnlocked('car', c.id)); if (lastBought && lastBought.k === 'car' && rnd() < .7) return lastBought.id; return owned[owned.length - 1 - (rnd() < .3 ? Math.min(owned.length - 1, 1) : 0)].id; }
  let wi = 0, nruns = 0;
  const wlog = {}; // por mundo
  while (wi < CB.WORLDS.length && nruns < maxRuns) {
    shop();
    const ch = pickChar(), car = pickCar(); S().char = ch; S().car = car;
    const cc = S().coins, upg = M.treeLevels();
    let pw = wi; if (wi > 0 && runsOnWorld >= 8 && runsOnWorld % 3 === 0) pw = Math.max(0, wi - 1 - Math.floor(rnd() * 2)); // atascado: rejuega un mundo anterior para ahorrar
    const r = B.play(CB, { skill, start: { world: pw, mode: 'historia', diff: 'normal', char: ch, car } });
    const dur = r.t + MENU; hours += dur / 3600; nruns++; runsOnWorld++;
    const top = Object.keys(r.dmgBy).filter(k => CB.WEAPONS.some(w => w.id === k)).sort((a, b) => r.dmgBy[b] - r.dmgBy[a]).slice(0, 3);
    lastPlayed = { top }; { const a = cstat[ch] || (cstat[ch] = { s: 0, n: 0 }); a.s += r.t; a.n++; if (r.won) { a.s += 400; } }
    const W = wlog[wi] || (wlog[wi] = { runs: 0, deaths: [], coinsPre: cc, tlvl: upg });
    if (pw === wi) { W.runs++; } W.deaths.push(Math.round(r.t));
    log.runs.push({ w: pw, ch, t: Math.round(r.t), won: r.won, lvl: r.level, coins: r.coins, kills: r.kills, bank: S().coins, tl: M.treeLevels(), maxEn: r.st.maxEn, bossT: Math.round((r.st.bossEnd || r.t) - (r.st.bossStart || r.t)), hurts: r.st.hurts.length, os: r.st.os });
    if (r.won && pw === wi) { log.worlds.push({ w: wi, h: +hours.toFixed(2), runs: runsOnWorld, tl: M.treeLevels(), chars: CB.CHARS.filter(c => c.cost > 0 && S().chars[c.id]).length, wps: CB.WEAPONS.filter(w => !NEWW.has(w.id) && w.cost > 0 && M.isUnlocked('weapon', w.id)).length, cars: CB.CARS.filter(c => c.cost > 0 && S().cars[c.id]).length, forge: Object.values(S().forge).reduce((a, b) => a + b, 0) }); wi++; runsOnWorld = 0; }
    if (hours > 16) { log.stop = 'horas>30'; break; } if (runsOnWorld > 22) { log.stop = 'muro M' + (wi + 1); break; }
  }
  if (wi >= CB.WORLDS.length && opt.endgame !== false) { log.end = []; for (const [df, w] of [['pesadilla', 0], ['pesadilla', 4], ['pesadilla', 9], ['infierno', 0], ['infierno', 4], ['infierno', 9]]) { for (let k = 0; k < 2; k++) { const ch = pickChar(); const r = B.play(CB, { skill, maxT: 1100, start: { world: w, mode: 'historia', diff: df, char: ch, car: S().car } }); log.end.push({ df, w, t: Math.round(r.t), won: r.won, coins: r.coins }); } } }
  log.hours = +hours.toFixed(2); log.nruns = nruns; log.done = wi >= CB.WORLDS.length; log.coinsEnd = Math.round(S().coins); log.tl = M.treeLevels();
  Math.random = realRandom; return log;
}
module.exports = { campaign };
if (require.main === module) console.log(JSON.stringify(campaign(+process.argv[2] || 1, { skill: +process.argv[3] || 1 })));
