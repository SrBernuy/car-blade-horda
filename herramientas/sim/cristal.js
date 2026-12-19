const B = require('./bot.js'); const CB = B.newGame(); const H = require('./harness.js');
CB.save.nodes = {}; const R = H.start(CB, { world: 2, mode: 'cristal', char: 'kai' });
console.log('oneHit', R.oneHit, 'hp', R.p.hp, 'revives', R.stats.revives);
CB.tick(1 / 30); const d = CB.hurtPlayer(5, null); console.log('dmg', d, 'hp', R.p.hp, 'over', R.over);
// con flags: escudo/revive
const CB2 = B.newGame(); CB2.save.nodes = { s_burb: 1, s_rev: 1 }; const R2 = H.start(CB2, { world: 2, mode: 'cristal', char: 'kai' });
CB2.tick(1 / 30); CB2.hurtPlayer(5, null); console.log('con burbuja: hp', R2.p.hp, 'over', R2.over); R2.p.iframes = 0; CB2.hurtPlayer(5, null); console.log('2o golpe: hp', R2.p.hp, 'over', R2.over, 'rev', R2.revivesUsed);
