/* Car Blade: Horda · © 2026 SrBernuy (github.com/SrBernuy) · PolyForm Noncommercial 1.0.0, ver LICENSE */
/* AUDIO: efectos y musica chiptune sintetizados con WebAudio.
   CB.sfx(nombre, {n, vol, f})   CB.music(nombre|null)   CB.audio.layer(0..3)   CB.audio.refresh() */
(function (CB) {
'use strict';
let ctx = null, master = null, musicBus = null, sfxBus = null, noiseBuf = null, unlocked = false;
const A = CB.audio = {};
const cfg = () => (CB.save && CB.save.settings) || { music: .7, sfx: .8 };
let wantMusic = null, curMusic = null, layerN = 0;
let voices = 0;
const pulses = {};

function init() {
  if (ctx) return true;
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
  try { ctx = new AC(); } catch (e) { return false; }
  const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 6; comp.attack.value = .004; comp.release.value = .18;
  master = ctx.createGain(); master.gain.value = .9; master.connect(comp); comp.connect(ctx.destination);
  musicBus = ctx.createGain(); sfxBus = ctx.createGain(); musicBus.connect(master); sfxBus.connect(master);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  A.refresh();
  return true;
}
A.refresh = function () {
  if (!ctx) return;
  const c = cfg(), t = ctx.currentTime;
  musicBus.gain.setTargetAtTime(Math.pow(c.music, 1.5) * .42, t, .05);
  sfxBus.gain.setTargetAtTime(Math.pow(c.sfx, 1.4) * 1.0, t, .05);
};
function unlock() {
  if (unlocked) return;
  if (!init()) return;
  unlocked = true;
  if (ctx.state !== 'running' && ctx.state !== 'closed') ctx.resume(); // iOS usa tambien 'interrupted'
  if (wantMusic) { const m = wantMusic; wantMusic = null; curMusic = null; CB.music(m); }
}
['pointerdown', 'touchstart', 'touchend', 'keydown', 'mousedown'].forEach(ev => window.addEventListener(ev, function f() { unlock(); if (unlocked) window.removeEventListener(ev, f, true); }, true));
document.addEventListener('visibilitychange', function () {
  if (!ctx) return;
  if (document.hidden) ctx.suspend(); else if (unlocked) ctx.resume();
});

/* ---------- sintesis ---------- */
function pulseWave(duty) {
  const k = Math.round(duty * 100);
  if (pulses[k]) return pulses[k];
  const n = 32, re = new Float32Array(n), im = new Float32Array(n);
  for (let i = 1; i < n; i++) im[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * duty);
  return pulses[k] = ctx.createPeriodicWave(re, im);
}
function tone(bus, f, t, dur, type, g, f2, o) {
  const osc = ctx.createOscillator(), gn = ctx.createGain();
  if (type === 'p25') osc.setPeriodicWave(pulseWave(.25)); else if (type === 'p12') osc.setPeriodicWave(pulseWave(.125)); else osc.type = type;
  osc.frequency.setValueAtTime(f, t);
  if (f2) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur);
  const a = (o && o.a) || .004, rel = (o && o.r) || Math.min(.08, dur * .5);
  gn.gain.setValueAtTime(0.0001, t); gn.gain.linearRampToValueAtTime(g, t + a);
  gn.gain.setValueAtTime(g, t + Math.max(a, dur - rel)); gn.gain.linearRampToValueAtTime(0.0001, t + dur);
  osc.connect(gn); gn.connect(bus);
  if (o && o.vib) { const l = ctx.createOscillator(), lg = ctx.createGain(); l.frequency.value = 6; lg.gain.value = o.vib; l.connect(lg); lg.connect(osc.frequency); l.start(t); l.stop(t + dur + .05); }
  osc.start(t); osc.stop(t + dur + .02);
  if (bus === sfxBus) { voices++; osc.onended = () => voices--; }
}
function noise(bus, t, dur, g, f1, f2, ftype, q) {
  const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), gn = ctx.createGain();
  s.buffer = noiseBuf; s.loop = true; fl.type = ftype || 'lowpass'; fl.Q.value = q || 1;
  fl.frequency.setValueAtTime(f1, t); if (f2) fl.frequency.exponentialRampToValueAtTime(Math.max(30, f2), t + dur);
  gn.gain.setValueAtTime(g, t); gn.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(fl); fl.connect(gn); gn.connect(bus);
  s.start(t, Math.random() * .5); s.stop(t + dur + .02);
  if (bus === sfxBus) { voices++; s.onended = () => voices--; }
}
const mtof = m => 440 * Math.pow(2, (m - 69) / 12);

/* ---------- efectos ---------- */
let coinStreak = 0, coinLast = 0;
const FX = {
  shoot(t, o) { const r = 1 + (Math.random() - .5) * .15; tone(sfxBus, 760 * r, t, .07, 'square', .09, 280); noise(sfxBus, t, .04, .05, 3000, 800, 'highpass'); },
  slash(t) { noise(sfxBus, t, .14, .14, 2600, 500, 'bandpass', 1.2); tone(sfxBus, 420, t, .1, 'sawtooth', .05, 140); },
  hit(t) { noise(sfxBus, t, .06, .12, 1800, 300); tone(sfxBus, 190, t, .06, 'square', .08, 70); },
  crit(t) { FX.hit(t); tone(sfxBus, 1300, t, .07, 'square', .09); tone(sfxBus, 1950, t + .05, .1, 'square', .08); },
  explode(t) { noise(sfxBus, t, .55, .3, 1400, 80); tone(sfxBus, 100, t, .45, 'sine', .3, 28); noise(sfxBus, t, .12, .15, 4000, 1000, 'highpass'); },
  coin(t, o) {
    const n = Math.min(12, o && o.n != null ? o.n : coinStreak);
    const f = 988 * Math.pow(2, n * 2 / 12 / 1.4);
    tone(sfxBus, f, t, .05, 'square', .07); tone(sfxBus, f * 1.5, t + .05, .1, 'square', .07);
  },
  gem(t, o) { const n = (o && o.n) || 0; tone(sfxBus, 1500 + n * 60, t, .07, 'triangle', .09, 2200 + n * 60); },
  levelup(t) { [72, 76, 79, 84, 88].forEach((m, i) => tone(sfxBus, mtof(m), t + i * .07, .16, 'square', .09)); tone(sfxBus, mtof(60), t, .5, 'triangle', .12); },
  chest(t) { noise(sfxBus, t, .1, .1, 900, 300); [67, 71, 74, 79].forEach((m, i) => tone(sfxBus, mtof(m), t + .08 + i * .06, .25, 'p25', .07)); },
  reel(t, o) { tone(sfxBus, 500 + ((o && o.n) || 0) * 40, t, .03, 'square', .05); },
  evolve(t) { tone(sfxBus, 200, t, 1.1, 'sawtooth', .08, 1600); [60, 64, 67, 72, 76, 79].forEach((m, i) => tone(sfxBus, mtof(m), t + .9 + i * .05, .8, 'p25', .07)); noise(sfxBus, t + .9, .6, .12, 6000, 500, 'highpass'); },
  carstart(t) { tone(sfxBus, 55, t, .7, 'sawtooth', .16, 210); noise(sfxBus, t, .6, .12, 500, 1800, 'lowpass'); tone(sfxBus, 90, t + .5, .3, 'square', .08, 180); },
  carend(t) { tone(sfxBus, 180, t, .5, 'sawtooth', .12, 45); },
  crash(t) { noise(sfxBus, t, .22, .25, 1800, 150); tone(sfxBus, 130, t, .18, 'square', .14, 40); },
  thunder(t) { noise(sfxBus, t, .3, .2, 6000, 400, 'highpass'); tone(sfxBus, 1600, t, .18, 'sawtooth', .07, 90); tone(sfxBus, 70, t + .05, .3, 'square', .1, 40); },
  ice(t) { tone(sfxBus, 2400, t, .14, 'sine', .08, 1500); tone(sfxBus, 1760, t + .03, .2, 'triangle', .07); tone(sfxBus, 2349, t + .08, .22, 'triangle', .06); },
  dash(t) { noise(sfxBus, t, .16, .14, 500, 3500, 'bandpass', 2); },
  hurt(t) { tone(sfxBus, 320, t, .22, 'sawtooth', .14, 80); noise(sfxBus, t, .1, .15, 1500, 300); },
  boss(t) { tone(sfxBus, 62, t, 1.2, 'sawtooth', .17, 55, { vib: 3 }); tone(sfxBus, 93, t, 1.2, 'sawtooth', .1, 82, { vib: 3 }); noise(sfxBus, t + .1, 1, .12, 400, 100); tone(sfxBus, 40, t, 1.3, 'sine', .25); },
  win(t) { [[72, 0], [72, .13], [72, .26], [76, .39], [79, .6], [76, .8], [79, .95], [84, 1.15]].forEach(a => tone(sfxBus, mtof(a[0]), t + a[1], a[0] === 84 ? .8 : .14, 'p25', .1)); [48, 55].forEach(m => tone(sfxBus, mtof(m), t, 2, 'triangle', .12)); },
  lose(t) { [69, 66, 62, 57].forEach((m, i) => tone(sfxBus, mtof(m), t + i * .28, i === 3 ? 1 : .3, 'sawtooth', .09, mtof(m) * .97)); },
  click(t) { tone(sfxBus, 900, t, .035, 'square', .06); tone(sfxBus, 1300, t + .02, .03, 'square', .04); },
  back(t) { tone(sfxBus, 700, t, .04, 'square', .06); tone(sfxBus, 480, t + .035, .05, 'square', .06); },
  tab(t) { tone(sfxBus, 620, t, .04, 'square', .05); },
  buy(t) { [79, 84, 91].forEach((m, i) => tone(sfxBus, mtof(m), t + i * .05, .12, 'p25', .07)); },
  error(t) { tone(sfxBus, 170, t, .09, 'square', .09); tone(sfxBus, 150, t + .1, .12, 'square', .09); },
  heal(t) { tone(sfxBus, 523, t, .25, 'sine', .11, 784); tone(sfxBus, 1046, t + .08, .2, 'triangle', .06); },
  warn(t) { tone(sfxBus, 440, t, .12, 'square', .07); tone(sfxBus, 330, t + .14, .12, 'square', .07); },
  pop(t) { noise(sfxBus, t, .04, .06, 1200, 400); },
  open(t) { tone(sfxBus, 400, t, .1, 'triangle', .08, 800); },
  unlock(t) { [72, 76, 79, 84].forEach((m, i) => tone(sfxBus, mtof(m), t + i * .08, .18, 'triangle', .1)); },
  tick(t, o) { tone(sfxBus, 1200 + ((o && o.n) || 0) * 25, t, .018, 'square', .04); },
  event(t) { [76, 83, 88].forEach((m, i) => tone(sfxBus, mtof(m), t + i * .1, .35, 'sine', .1)); tone(sfxBus, mtof(64), t, .6, 'triangle', .1); },
  pickup(t) { tone(sfxBus, 800, t, .08, 'triangle', .09, 1250); },
  magnet(t) { tone(sfxBus, 300, t, .4, 'sine', .1, 1400); },
  bomb(t) { FX.explode(t); },
  throw(t) { noise(sfxBus, t, .12, .1, 1200, 3200, 'bandpass', 1.5); tone(sfxBus, 260, t, .08, 'triangle', .05, 520); },
  snipe(t) { noise(sfxBus, t, .18, .22, 6000, 400, 'highpass'); tone(sfxBus, 900, t, .22, 'sawtooth', .12, 90); },
  shotgun(t) { noise(sfxBus, t, .2, .28, 3500, 250); tone(sfxBus, 140, t, .15, 'square', .14, 45); },
  rocket(t) { noise(sfxBus, t, .45, .14, 500, 2600, 'bandpass', 1.2); tone(sfxBus, 120, t, .4, 'sawtooth', .08, 300); },
  plasma(t) { tone(sfxBus, 1400, t, .16, 'sine', .09, 300); tone(sfxBus, 700, t, .12, 'p25', .06, 200); }
};
const ALIAS = {
  disparo: 'shoot', bala: 'shoot', fire: 'shoot', gun: 'shoot', tajo: 'slash', sword: 'slash', melee: 'slash', golpe: 'hit', impact: 'hit', impacto: 'hit',
  critico: 'crit', crítico: 'crit', explosion: 'explode', explosión: 'explode', boom: 'explode', moneda: 'coin', coins: 'coin', gema: 'gem', xp: 'gem',
  nivel: 'levelup', subirnivel: 'levelup', level: 'levelup', levelUp: 'levelup', cofre: 'chest', evolucion: 'evolve', evolución: 'evolve',
  motor: 'carstart', car: 'carstart', carStart: 'carstart', carEnd: 'carend', choque: 'crash', rayo: 'thunder', lightning: 'thunder', hielo: 'ice', frost: 'ice',
  esquiva: 'dash', dodge: 'dash', dano: 'hurt', daño: 'hurt', damage: 'hurt', hit_player: 'hurt', jefe: 'boss', victoria: 'win', derrota: 'lose', gameover: 'lose',
  boton: 'click', botón: 'click', ui: 'click', select: 'click', compra: 'buy', purchase: 'buy', curar: 'heal', botiquin: 'heal', kill: 'pop', muerte: 'pop',
  aviso: 'warn', warning: 'warn', evento: 'event', recoger: 'pickup', iman: 'magnet', imán: 'magnet', bomba: 'bomb', mina: 'explode', granada: 'explode', misil: 'explode', laser: 'shoot', llama: 'slash', shot: 'shoot', boom: 'explode', zap: 'thunder'
};
const MIN = { shoot: 40, throw: 60, snipe: 120, shotgun: 90, rocket: 120, plasma: 70, slash: 45, hit: 30, crit: 50, pop: 35, coin: 22, gem: 25, hurt: 150, explode: 70, thunder: 90, ice: 80, dash: 150, click: 25, tick: 15, reel: 20, crash: 90, pickup: 40, levelup: 400, event: 800, boss: 1500 };
const last = {};
CB.sfx = function (name, o) {
  if (!ctx || !unlocked || ctx.state !== 'running') return;
  if (ALIAS[name]) name = ALIAS[name];
  const f = FX[name]; if (!f) return;
  const now = performance.now(), mi = MIN[name] || 25;
  if (now - (last[name] || 0) < mi) return;
  if (voices > 34 && name !== 'levelup' && name !== 'win' && name !== 'lose') return;
  last[name] = now;
  if (name === 'coin') { coinStreak = (now - coinLast < 450) ? coinStreak + 1 : 0; coinLast = now; if (coinStreak > 20) coinStreak = 20; }
  try { f(ctx.currentTime + .005, o); } catch (e) { }
};

/* motor del coche (bucle) */
let eng = null, engTimer = 0;
function engineOn() {
  if (!ctx || !unlocked || eng) return;
  const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
  o.type = 'sawtooth'; o2.type = 'square'; o.frequency.value = 55; o2.frequency.value = 27.5; fl.type = 'lowpass'; fl.frequency.value = 420;
  g.gain.value = 0.0001; g.gain.linearRampToValueAtTime(.1, ctx.currentTime + .3);
  o.connect(fl); o2.connect(fl); fl.connect(g); g.connect(sfxBus); o.start(); o2.start();
  eng = { o, o2, g, fl };
  engTimer = setInterval(function () {
    const r = CB.run; const v = r && r.car && r.car.v ? Math.min(1.4, Math.abs(r.car.v) / 220) : .3;
    const f = 48 + v * 55; eng.o.frequency.setTargetAtTime(f, ctx.currentTime, .1); eng.o2.frequency.setTargetAtTime(f / 2, ctx.currentTime, .1);
    eng.fl.frequency.setTargetAtTime(300 + v * 500, ctx.currentTime, .1);
  }, 90);
}
function engineOff() {
  if (!eng) return; clearInterval(engTimer);
  const e = eng; eng = null; const t = ctx.currentTime;
  e.g.gain.cancelScheduledValues(t); e.g.gain.setTargetAtTime(0.0001, t, .08); e.o.stop(t + .4); e.o2.stop(t + .4);
}

/* ---------- musica ---------- */
const SC = {
  aeol: [0, 2, 3, 5, 7, 8, 10], phryd: [0, 1, 4, 5, 7, 8, 10], dor: [0, 2, 3, 5, 7, 9, 10], harm: [0, 2, 3, 5, 7, 8, 11], phry: [0, 1, 3, 5, 7, 8, 10], maj: [0, 2, 4, 5, 7, 9, 11]
};
const x = s => s.split('').map(c => c === 'x' ? 1 : c === 'o' ? 2 : 0);
const THEMES = {
  menu: { bpm: 92, root: 57, sc: SC.aeol, prog: [0, 5, 2, 6], bass: x('x..o..x.x..o..x.'), kick: x('x.......x.......'), snare: x('....x.......x...'), hat: x('x.x.x.x.x.x.x.x.'), arp: [0, 1, 2, 1, 2, 1, 0, 1],
    leadA: [2, -1, -1, 1, 2, -1, 3, -1, 2, -1, 1, -1, 0, -1, -1, -1], leadB: [3, -1, 2, -1, 1, -1, 2, 3, 4, -1, -1, 3, 2, -1, -1, -1], wave: 'p25', swing: 0 },
  run1: { bpm: 126, root: 52, sc: SC.phryd, prog: [0, 0, 1, 0], bass: x('x.xxx.xxx.xxx.xx'), kick: x('x...x...x...x...'), snare: x('....x.......x...'), hat: x('..x...x...x...x.'), arp: [0, 2, 1, 2, 0, 2, 1, 2],
    leadA: [4, -1, 3, 4, -1, 2, -1, -1, 3, -1, 2, -1, 1, -1, 0, -1], leadB: [2, 3, 4, -1, 3, 2, -1, 1, 2, -1, -1, -1, 0, -1, -1, -1], wave: 'p25', swing: 0 },
  run2: { bpm: 108, root: 50, sc: SC.dor, prog: [0, 3, 4, 0], bass: x('x..x..x.x..x..x.'), kick: x('x.....x.x.......'), snare: x('....x.......x...'), hat: x('x.x.x.x.x.x.x.x.'), arp: [0, 1, 2, 3, 2, 1, 0, 1],
    leadA: [2, -1, -1, 3, -1, 2, -1, -1, 1, -1, 2, -1, 0, -1, -1, -1], leadB: [4, -1, 3, -1, 2, -1, 3, -1, 4, -1, -1, 2, 3, -1, -1, -1], wave: 'triangle', swing: 0 },
  run3: { bpm: 138, root: 55, sc: SC.harm, prog: [0, 5, 6, 4], bass: x('xxxxxxxxxxxxxxxx'), kick: x('x...x...x...x...'), snare: x('....x.......x..x'), hat: x('x.x.x.x.x.x.x.xx'), arp: [0, 1, 2, 3, 2, 1, 2, 1],
    leadA: [4, -1, 4, 3, -1, 2, 3, -1, 4, -1, -1, 2, -1, 1, -1, -1], leadB: [3, -1, 2, -1, 3, 4, -1, 3, 2, -1, 1, -1, 2, -1, -1, -1], wave: 'p25', swing: 0 },
  run4: { bpm: 150, root: 48, sc: SC.aeol, prog: [0, 5, 2, 6], bass: x('xoxoxoxoxoxoxoxo'), kick: x('x..x..x.x..x..x.'), snare: x('....x.......x...'), hat: x('xxxxxxxxxxxxxxxx'), arp: [0, 2, 1, 2, 0, 2, 3, 2],
    leadA: [3, -1, 4, -1, 3, 2, -1, -1, 2, -1, 3, -1, 1, -1, 2, -1], leadB: [4, -1, 3, 4, -1, 3, 2, -1, 4, -1, -1, 3, 2, 1, -1, -1], wave: 'p12', swing: 0 },
  boss: { bpm: 172, root: 45, sc: SC.phry, prog: [0, 1, 0, 4], bass: x('xxoxxxoxxxoxxxox'), kick: x('x.x.x.x.x.x.x.xx'), snare: x('....x...x...x.x.'), hat: x('xxxxxxxxxxxxxxxx'), arp: [0, 2, 0, 2, 1, 2, 1, 2],
    leadA: [4, 4, -1, 3, 4, -1, 2, -1, 3, 3, -1, 2, 3, -1, 1, -1], leadB: [4, -1, 3, 4, 3, -1, 2, 3, 4, -1, 4, 3, 2, -1, 1, 0], wave: 'p12', swing: 0, minLayer: 2 },
  event: { bpm: 144, root: 60, sc: SC.maj, prog: [0, 4, 5, 3], bass: x('x.x.x.x.x.x.x.x.'), kick: x('x...x...x...x...'), snare: x('....x.......x...'), hat: x('x.x.x.x.x.x.x.x.'), arp: [0, 1, 2, 1, 2, 3, 2, 1],
    leadA: [2, -1, 3, 4, -1, 3, 2, -1, 4, -1, 3, -1, 2, -1, 1, -1], leadB: [4, 3, 4, -1, 2, -1, 3, 4, -1, 3, 2, -1, 1, -1, 2, -1], wave: 'p25', swing: 0, minLayer: 2 }
};
let seq = null;
function degMidi(T, d) { const n = T.sc.length; const oct = Math.floor(d / n); return T.root + T.sc[((d % n) + n) % n] + 12 * oct; }
function chordTone(T, cd, i) { /* i: 0 raiz, 1 tercera, 2 quinta, 3 octava, 4 tercera+8 */ return degMidi(T, cd + [0, 2, 4, 7, 9][i]); }
function playStep(s, t) {
  const T = s.T, step = s.step % 16, bar = Math.floor(s.step / 16), cd = T.prog[bar % T.prog.length];
  const L = Math.max(layerN, T.minLayer || 0), bus = s.bus, sd = 60 / T.bpm / 4;
  // bajo
  const b = T.bass[step];
  if (b) tone(bus, mtof(degMidi(T, cd) - 12 + (b === 2 ? 12 : 0)), t, sd * 1.6, 'triangle', .5, null, { r: .03 });
  // percusion
  if (T.kick[step]) { tone(bus, 150, t, .12, 'sine', .8, 40); }
  if (L >= 1 && T.snare[step]) noise(bus, t, .1, .25, 3000, 900, 'bandpass', .8);
  if (T.hat[step] && (L >= 1 || step % 4 === 0)) noise(bus, t, .03, L >= 3 ? .09 : .06, 8000, 6000, 'highpass');
  if (L >= 3 && step % 2 === 1) noise(bus, t, .02, .05, 9000, 8000, 'highpass');
  // arpegio
  if (L >= 1) { const ai = T.arp[step % T.arp.length]; tone(bus, mtof(chordTone(T, cd, ai) + 12), t, sd * .9, T.wave === 'triangle' ? 'p12' : 'p12', .16); }
  // melodia
  if (L >= 2) {
    const m = (bar % 2 ? T.leadB : T.leadA)[step];
    if (m >= 0) tone(bus, mtof(chordTone(T, cd, m) + 12 + (L >= 3 && bar % 4 === 3 ? 12 : 0)), t, sd * 2.2, T.wave === 'triangle' ? 'triangle' : T.wave, .26, null, { vib: 4, r: .05 });
  }
  if (L >= 2 && step === 0 && bar % 4 === 0) tone(bus, mtof(degMidi(T, cd) + 12), t, sd * 14, 'triangle', .14); // pad
}
function startSeq(name) {
  const T = THEMES[name]; if (!T) return;
  const g = ctx.createGain(); g.gain.value = 0.0001; g.connect(musicBus); g.gain.linearRampToValueAtTime(1, ctx.currentTime + .5);
  const s = { T, bus: g, step: 0, next: ctx.currentTime + .1, name };
  s.timer = setInterval(function () {
    const sd = 60 / T.bpm / 4;
    let guard = 0;
    while (s.next < ctx.currentTime + .2 && guard++ < 8) { playStep(s, s.next); s.next += sd; s.step++; }
  }, 40);
  seq = s;
}
function stopSeq(old) {
  if (!old) return; clearInterval(old.timer);
  const t = ctx.currentTime; old.bus.gain.cancelScheduledValues(t); old.bus.gain.setTargetAtTime(0.0001, t, .12);
  setTimeout(() => { try { old.bus.disconnect(); } catch (e) { } }, 900);
}
CB.music = function (name) {
  if (name === curMusic) return;
  curMusic = name || null;
  if (!ctx || !unlocked) { wantMusic = name || null; return; }
  const old = seq; seq = null; stopSeq(old);
  if (name && THEMES[name]) startSeq(name);
};
A.layer = function (n) { layerN = Math.max(0, Math.min(3, n | 0)); };
A.worldTheme = function (wi) { return 'run' + ([1, 1, 2, 2, 3, 4, 3, 4, 2, 4][wi] || 1); };
A.ready = () => unlocked;
A.unlock = unlock;

/* ---------- enlaces con el bus de eventos ---------- */
if (CB.on) {
  CB.on('levelUp', () => CB.sfx('levelup'));
  CB.on('evolve', () => CB.sfx('evolve'));
  CB.on('carStart', () => { CB.sfx('carstart'); engineOn(); });
  CB.on('carEnd', () => { CB.sfx('carend'); engineOff(); });
  CB.on('runEnd', () => engineOff());
  CB.on('bossSpawn', () => CB.sfx('boss'));
  CB.on('eventStart', () => CB.sfx('event'));
  CB.on('unlock', () => CB.sfx('unlock'));
  CB.on('achievement', () => CB.sfx('unlock'));
  CB.on('hurt', () => CB.sfx('hurt'));
}
})(window.CB);
