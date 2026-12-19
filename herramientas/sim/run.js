/* Lanza varias semillas en paralelo y resume. node run.js [semillas=8] [skill=1] */
const { fork } = require('child_process'); const path = require('path');
function runSeeds(N, opt, seed0) {
  return new Promise(resolve => {
    const par = Math.min(N, 14), res = []; let next = 0, running = 0;
    const go = () => { if (next >= N && running === 0) return resolve(res); while (running < par && next < N) { const seed = (seed0 || 0) + ++next; running++; const c = fork(__filename, ['--child'], { env: process.env }); c.on('message', r => res.push(r)); c.on('exit', () => { running--; go(); }); c.send({ seed, opt }); } };
    go();
  });
}
const med = a => { a = a.filter(x => x != null).sort((x, y) => x - y); return a.length ? a[a.length >> 1] : null; };
function summarize(res, quiet) {
  res.sort((a, b) => a.seed - b.seed); const rows = [];
  for (let w = 0; w < 10; w++) { const a = res.map(r => r.worlds.find(x => x.w === w)).filter(Boolean); rows.push(a.length ? { w, n: a.length, h: med(a.map(x => x.h)), lo: Math.min(...a.map(x => x.h)), hi: Math.max(...a.map(x => x.h)), runs: med(a.map(x => x.runs)), tl: med(a.map(x => x.tl)), ch: med(a.map(x => x.chars)), wp: med(a.map(x => x.wps)), car: med(a.map(x => x.cars)), forge: med(a.map(x => x.forge)) } : { w, n: 0 }); }
  if (!quiet) { console.log('semillas', res.length, 'completadas', res.filter(r => r.done).length, 'horas (med)', med(res.map(r => r.hours)), 'partidas', med(res.map(r => r.nruns)), 'paradas', JSON.stringify(res.map(r => r.stop).filter(Boolean))); console.log('mundo | horas acum med (min-max) n | partidas/mundo | tl | pers | armas | coches | forja'); rows.forEach(r => console.log('M' + (r.w + 1), r.n ? [r.h, '(' + r.lo + '-' + r.hi + ')', 'n=' + r.n, 'runs', r.runs, 'tl', r.tl, 'ch', r.ch, 'wp', r.wp, 'car', r.car, 'forja', r.forge].join(' ') : 'sin victorias')); }
  return rows;
}
module.exports = { runSeeds, summarize, med };
if (require.main === module) {
  if (process.argv[2] === '--child') { const { campaign } = require('./campaign.js'); process.on('message', m => { process.send(campaign(m.seed, m.opt), () => process.exit(0)); }); }
  else { const N = +process.argv[2] || 8, skill = +process.argv[3] || 1; runSeeds(N, { skill }).then(res => { summarize(res); require('fs').writeFileSync(path.join(__dirname, 'last.json'), JSON.stringify(res)); }); }
}
