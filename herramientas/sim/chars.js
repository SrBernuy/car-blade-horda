/* Viabilidad de personajes: mismo guardado (arbol comprado con presupuesto) y N partidas por personaje en un mundo. node chars.js mundo presupuesto n */
const { fork } = require('child_process');
if (process.argv[2] === '--child') {
  process.on('message', m => {
    const B = require('./bot.js'); const out = [];
    for (let i = 0; i < m.n; i++) {
      const CB = B.newGame(); const M = CB.meta; CB.save.coins = m.budget; let g = 0;
      while (g++ < 3000) { const c = CB.NODES.filter(n => M.canBuy(n.id)).sort((a, b) => M.nodeCost(a) - M.nodeCost(b)); if (!c.length || !M.buyNode(c[0].id)) break; }
      const r = B.play(CB, { maxT: 1100, start: { world: m.world, char: m.char } }); out.push({ t: r.t, won: r.won, lvl: r.level, kills: r.kills, boss: (r.st.bossEnd || r.t) - (r.st.bossStart || r.t), big: r.st.hurts.length });
    }
    process.send({ char: m.char, out }, () => process.exit(0));
  });
} else {
  const W = +process.argv[2] || 4, budget = +process.argv[3] || 60000, n = +process.argv[4] || 8;
  const CB = require('./harness.js').load(); const chars = CB.CHARS.map(c => c.id); const res = {}; let done = 0;
  chars.forEach(ch => { const c = fork(__filename, ['--child']); c.on('message', r => { res[r.char] = r.out; if (++done === chars.length) report(); }); c.send({ world: W, budget, char: ch, n }); });
  function report() {
    console.log('char  media_t  win%  lvl  kills');
    chars.forEach(ch => { const a = res[ch]; const av = k => a.reduce((s, x) => s + x[k], 0) / a.length; console.log(ch.padEnd(7), av('t').toFixed(0).padStart(6), (100 * a.filter(x => x.won).length / a.length).toFixed(0).padStart(5), av('lvl').toFixed(0).padStart(5), av('kills').toFixed(0).padStart(6), ' boss', a.filter(x => x.won).map(x => x.boss | 0).join(',')); });
  }
}
