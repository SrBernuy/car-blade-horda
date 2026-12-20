/* Car Blade: Horda · © 2026 SrBernuy (github.com/SrBernuy) · PolyForm Noncommercial 1.0.0, ver LICENSE */
/* UI: menus, HUD y paneles DOM.
   Iconos de interfaz usados (u_*): ver lista en el informe. */
(function (CB) {
'use strict';
const M = CB.meta, UI = CB.ui = {};
const S = () => CB.save;
const byId = (arr, id) => { for (let i = 0; i < arr.length; i++) if (arr[i].id === id) return arr[i]; return null; };
const idxOf = (arr, id) => { for (let i = 0; i < arr.length; i++) if (arr[i].id === id) return i; return -1; };
const fmt = n => M.fmt(n);
const sfx = (n, o) => { try { CB.sfx && CB.sfx(n, o); } catch (e) { } };

/* ---------- DOM helpers ---------- */
function add(e, k) {
  if (k == null || k === false) return;
  if (Array.isArray(k)) k.forEach(x => add(e, x));
  else if (typeof k === 'string' || typeof k === 'number') e.appendChild(document.createTextNode(String(k)));
  else e.appendChild(k);
}
function h(tag, cls, kids) { const e = document.createElement(tag); if (cls) e.className = cls; add(e, kids); return e; }
const sp = (cls, t) => h('span', cls, t);
function clear(e) { while (e.firstChild) e.removeChild(e.firstChild); return e; }
function hash(s) { let x = 7; for (let i = 0; i < s.length; i++) x = (x * 31 + s.charCodeAt(i)) >>> 0; return x; }
function hasSprite(n) { try { if (CB.has) return !!(CB.has(n) || CB.has(n + '_00')); } catch (e) { } return false; }
/* icono: CB.icon con reserva */
function ico(name, sc) {
  sc = sc || 1.5; let e = null;
  try { if (CB.icon && hasSprite(name)) e = CB.icon(name, sc); } catch (x) { e = null; }
  if (!e) {
    e = document.createElement('div'); const s = Math.round(24 * sc);
    e.style.width = e.style.height = s + 'px';
    const hu = hash(name || '?') % 360; e.style.background = 'hsl(' + hu + ',45%,42%)'; e.classList.add('fb');
    const l = (name || '?').replace(/^[a-z]+_/, '').charAt(0).toUpperCase(); e.textContent = l; e.style.fontSize = Math.round(s * .45) + 'px'; e.style.lineHeight = s + 'px';
  }
  e.classList.add('ico'); return e;
}
function spriteSize(name, f) {
  try { const a = CB.ATLAS && CB.ATLAS.f[name + '_' + String(f | 0).padStart(2, '0')]; if (a) return [a[3], a[4]]; } catch (e) { }
  return [32, 32];
}
let lockUntil = 0;
function tap(e, fn, o) {
  o = o || {}; e.classList.add('ui-hit');
  const run = ev => {
    if (e.disabled || e.classList.contains('off')) { sfx('error'); return; }
    if (performance.now() < lockUntil) return;
    if (o.snd !== null) sfx(o.snd || 'click');
    fn(ev);
  };
  if (o.fast !== false && !o.list) {
    e.addEventListener('pointerdown', ev => { if (ev.button > 0) return; run(ev); });
  } else {
    let sx = 0, sy = 0, id = null;
    e.addEventListener('pointerdown', ev => { sx = ev.clientX; sy = ev.clientY; id = ev.pointerId; });
    e.addEventListener('pointerup', ev => { if (id !== null && ev.pointerId === id && Math.abs(ev.clientX - sx) < 9 && Math.abs(ev.clientY - sy) < 9) run(ev); id = null; });
    e.addEventListener('pointercancel', () => { id = null; });
  }
  return e;
}
function btn(label, fn, cls, o) { const b = h('button', 'btn ' + (cls || '')); add(b, label); b.type = 'button'; tap(b, fn, o); return b; }
/* pulsar y mantener = comprar repetido */
function holdBuy(b, fn) {
  b.classList.add('ui-hit'); let t1 = 0, t2 = 0, n = 0;
  const stop = () => { clearTimeout(t1); clearInterval(t2); t1 = t2 = 0; };
  const step = () => { if (!fn()) { stop(); return false; } return true; };
  b.addEventListener('pointerdown', ev => {
    if (ev.button > 0) return; ev.preventDefault();
    if (b.disabled || b.classList.contains('off')) { sfx('error'); return; }
    stop(); n = 0;
    if (!step()) return;
    t1 = setTimeout(() => { t2 = setInterval(() => { n++; if (n === 8 || n === 20) { clearInterval(t2); t2 = setInterval(() => { if (!step()) stop(); }, n === 8 ? 60 : 35); } if (!step()) stop(); }, 95); }, 380);
  });
  ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => b.addEventListener(ev, stop));
  return b;
}
function coinIco(sc) { return ico('coin_1', sc || 1); }
function costTag(n, ok) {
  const e = h('span', 'cost' + (ok === false ? ' bad' : ''));
  add(e, [coinIco(.75), sp('', n === Infinity ? '∞' : fmt(n))]); return e;
}
function bar(frac, cls) { const b = h('div', 'bar ' + (cls || '')); const f = h('i'); f.style.width = Math.round(Math.max(0, Math.min(1, frac)) * 100) + '%'; b.appendChild(f); return b; }
function fmtStat(k, v) {
  const flat = CB.STAT_FLAT[k]; const s = v > 0 ? '+' : '';
  if (flat) return s + (Math.round(v * 100) / 100);
  return s + (Math.round(v * 1000) / 10) + '%';
}
function statsText(st, mul) {
  const o = []; for (const k in st) o.push(fmtStat(k, st[k] * (mul || 1)) + ' ' + (CB.STATS[k] || k)); return o.join(', ');
}
const timers = [];
function later(fn, ms) { const id = setTimeout(fn, ms); timers.push(id); return id; }
function every(fn, ms) { const id = setInterval(fn, ms); timers.push(id); return id; }
function clearTimers() { while (timers.length) { const id = timers.pop(); clearTimeout(id); clearInterval(id); } }

/* ---------- raiz y pantallas ---------- */
let root, scrWrap, hud = null;
const screens = {}; let curScr = null; const stack = [];
const sel = () => S();
function reg(name, build, o) {
  const el = h('section', 'scr ui-hit scr-' + name); el.dataset.name = name;
  screens[name] = { el, build, o: o || {} }; scrWrap.appendChild(el);
}
function show(name, push) {
  const s = screens[name]; if (!s) return;
  if (push !== false && curScr && curScr !== name) stack.push(curScr);
  if (push === 'reset') stack.length = 0;
  clearTimers(); stopPreview();
  for (const k in screens) screens[k].el.classList.toggle('on', k === name);
  curScr = name; lockUntil = performance.now() + 150;
  clear(s.el); s.build(s.el);
  s.el.classList.remove('in'); void s.el.offsetWidth; s.el.classList.add('in');
  const menuLike = name === 'menu';
  root.classList.toggle('bgon', true);
  bgStart(); refreshCoins();
}
function back() {
  const n = stack.pop() || 'menu';
  show(n, false); if (n === 'menu') stack.length = 0;
}
function hideScreens() {
  for (const k in screens) screens[k].el.classList.remove('on');
  curScr = null; stack.length = 0; clearTimers(); stopPreview(); bgStop(); root.classList.remove('bgon');
}
function refreshCoins() {
  const v = M.coins(); const q = root.querySelectorAll('.coins-val');
  for (let i = 0; i < q.length; i++) q[i].textContent = v === Infinity ? '∞' : fmt(v);
}
UI.refreshCoins = refreshCoins;
function header(title, opts) {
  opts = opts || {};
  const hd = h('div', 'hdr');
  const b = btn([ico('u_atras', 1), sp('hide-s', ' Volver')], () => { sfx('back'); opts.onBack ? opts.onBack() : back(); }, 'back', { snd: null });
  hd.appendChild(b);
  const mid = h('div', 'ttl'); add(mid, opts.mid || title); hd.appendChild(mid);
  const cc = h('div', 'chip coins'); add(cc, [coinIco(1), sp('coins-val', '0')]); hd.appendChild(cc);
  return hd;
}
function locked(msg) { sfx('error'); toast({ icon: 'u_candado', title: 'Bloqueado', txt: msg }); }

/* ---------- avisos ---------- */
let toastBox;
function toast(t) {
  if (!toastBox) return;
  const e = h('div', 'toast');
  add(e, [t.icon ? ico(t.icon, 1.5) : null, h('div', 'tx', [h('b', '', t.title || ''), t.txt ? h('span', '', t.txt) : null])]);
  toastBox.appendChild(e);
  while (toastBox.children.length > (root.classList.contains("inrun") ? 2 : 3)) toastBox.removeChild(toastBox.firstChild);
  setTimeout(() => { e.classList.add('out'); setTimeout(() => { if (e.parentNode) e.parentNode.removeChild(e); }, 350); }, 3000);
}
UI.toast = toast;

/* ---------- confirmacion ---------- */
function confirmBox(title, text, okLabel, cb, danger) {
  const ov = h('div', 'modal ui-hit'); const p = h('div', 'pnl dlg');
  add(p, [h('h3', '', title), h('p', '', text), h('div', 'row', [
    btn('Cancelar', () => { ov.remove(); }, ''),
    btn(okLabel, () => { ov.remove(); cb(); }, danger ? 'red' : 'pri')
  ])]);
  ov.appendChild(p); root.appendChild(ov); sfx('open');
}

/* ---------- fondo vivo del menu ---------- */
const bg = { cv: null, cx: null, on: false, raf: 0, last: 0, acc: 0, t: 0, W: 0, H: 0, horde: [] };
function bgInit() {
  bg.cv = h('canvas', 'bgcv'); bg.cx = bg.cv.getContext('2d'); root.insertBefore(bg.cv, root.firstChild);
  for (let i = 0; i < 16; i++) bg.horde.push({ k: i, id: null, ox: -10 - (i * 17) % 120, oy: ((i * 37) % 31) - 15, ph: i * .7 });
}
function bgSize() {
  const W = Math.max(160, Math.ceil(innerWidth / 3)), H = Math.max(90, Math.ceil(innerHeight / 3));
  if (W !== bg.W || H !== bg.H) { bg.W = bg.cv.width = W; bg.H = bg.cv.height = H; bg.cx.imageSmoothingEnabled = false; }
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16); const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return 'rgb(' + Math.round(r * f) + ',' + Math.round(g * f) + ',' + Math.round(b * f) + ')';
}
function bgFrame(dt) {
  bgSize(); const c = bg.cx, W = bg.W, H = bg.H; bg.t += dt; const t = bg.t;
  const wi = Math.min(CB.WORLDS.length - 1, Math.max(0, sel().world | 0)), w = CB.WORLDS[wi];
  const hor = Math.floor(H * .5), floor = Math.floor(H * .8);
  let g = c.createLinearGradient(0, 0, 0, hor); g.addColorStop(0, shade(w.tint, .25)); g.addColorStop(1, shade(w.tint, .75));
  c.fillStyle = g; c.fillRect(0, 0, W, hor);
  c.fillStyle = shade(w.tint, 1.1); c.beginPath(); c.arc(W * .72, hor - 6, 14, 0, 6.283); c.fill();
  // montañas
  const sc = t * 14;
  c.fillStyle = shade(w.tint, .35);
  for (let x = 0; x < W; x += 2) { const yy = hor - 8 - Math.abs(Math.sin((x + sc) * .035)) * 16 - Math.sin((x + sc) * .11) * 3; c.fillRect(x, yy, 2, hor - yy); }
  c.fillStyle = shade(w.tint, .22); c.fillRect(0, hor, W, H - hor);
  // suelo y carretera
  c.fillStyle = '#26212e'; c.fillRect(0, hor + 10, W, H - hor - 10);
  c.fillStyle = shade(w.tint, .3); c.fillRect(0, hor + 10, W, 2);
  const rs = (t * 95) % 40;
  c.fillStyle = '#e8c04a';
  for (let x = -40; x < W + 40; x += 40) c.fillRect(Math.floor(x - rs), floor + 12, 20, 2);
  c.fillStyle = '#3a3346';
  for (let x = -30; x < W + 30; x += 30) c.fillRect(Math.floor(x - (t * 95) % 30), hor + 18, 10, 1);
  // entidades
  const canDraw = !!(CB.draw && CB.ATLAS && CB.ATLAS.f);
  const cid = sel().char || 'kai', car = sel().car || 'buggy';
  if (canDraw) {
    try {
      const pool = CB.ENEMIES.filter(e => e.world <= Math.max(1, wi));
      for (let i = 0; i < bg.horde.length; i++) {
        const z = bg.horde[i]; if (!z.id) z.id = pool[(z.k * 5 + 1) % pool.length].id;
        const x = W * .03 + z.ox + Math.sin(t * 2 + z.ph) * 5 + (i % 3) * 6, y = floor + z.oy * .6 + 8 + Math.abs(Math.sin(t * 9 + z.ph)) * -3;
        CB.draw(c, 'e_' + z.id, Math.floor(t * 9 + i) % 6, x, y, null);
      }
      const bob = Math.abs(Math.sin(t * 10)) * -3;
      CB.draw(c, 'c_' + cid + '_run', Math.floor(t * 12) % 6, W * .3, floor + 12 + bob, null);
      CB.draw(c, 'car_' + car, 0, W * .47, floor + 16 + Math.sin(t * 14) * .8, null);
    } catch (e) { }
  }
  // polvo
  c.fillStyle = 'rgba(230,200,150,.35)';
  for (let i = 0; i < 6; i++) { const px = (W * .47 - 34 - ((t * 60 + i * 13) % 50)), py = floor + 12 - ((t * 20 + i * 7) % 9); c.fillRect(px, py, 2, 2); }
  c.fillStyle = 'rgba(0,0,0,.08)'; c.fillRect(0, 0, W, H);
}
function bgLoop(now) {
  if (!bg.on) return; bg.raf = requestAnimationFrame(bgLoop);
  const dt = Math.min(.1, (now - bg.last) / 1000); bg.acc += dt;
  if (bg.acc < 1 / 30) { bg.last = now; return; }
  bg.last = now; bgFrame(bg.acc); bg.acc = 0;
}
function bgStart() { if (!bg.cv || bg.on) return; bg.on = true; bg.last = performance.now(); bg.raf = requestAnimationFrame(bgLoop); bg.cv.style.display = 'block'; }
function bgStop() { bg.on = false; cancelAnimationFrame(bg.raf); if (bg.cv) bg.cv.style.display = 'none'; }

/* animacion de vista previa (coches/personajes) */
let preview = null;
function stopPreview() { if (preview) { clearInterval(preview.id); preview = null; } }
function startPreview(cv, fn, ms) {
  stopPreview(); const c = cv.getContext('2d'); c.imageSmoothingEnabled = false; let n = 0;
  const go = () => { c.clearRect(0, 0, cv.width, cv.height); try { fn(c, n++, cv.width, cv.height); } catch (e) { } };
  go(); preview = { id: setInterval(go, ms) };
}
function drawFit(c, name, f, W, H, cx, cy, maxFrac) {
  if (!CB.draw) return; const sz = spriteSize(name, f); const s = Math.max(1, Math.floor(Math.min(W * maxFrac / sz[0], H * maxFrac / sz[1])));
  CB.draw(c, name + '', f, cx, cy, { sx: s, sy: s });
}

/* ---------- MENU ---------- */
function buildMenu(el) {
  const left = h('div', 'mn-l');
  const logo = h('div', 'logo', [h('b', 'l1', 'CAR BLADE'), h('b', 'l2', 'HORDA')]);
  const info = h('div', 'mn-info');
  const slotChip = btn('PARTIDA ' + (M.slot() + 1) + ' ▸', () => show('settings'), 'sm slotchip');
  add(info, [slotChip, h('div', 'chip coins big', [coinIco(1.25), sp('coins-val', '0')]),
    h('div', 'dim', 'Mundos superados: ' + M.worldsCleared() + '/' + CB.WORLDS.length),
    S().admin ? h('div', 'adm', 'MODO ADMIN') : null]);
  add(left, [logo, info]);
  const right = h('div', 'mn-r');
  const jug = btn([ico('u_jugar', 1.5), sp('', 'JUGAR')], () => show('play'), 'pri huge');
  const grid = h('div', 'mn-grid');
  [['u_habilidades', 'Habilidades', 'skills'], ['u_armeria', 'Armería', 'armory'], ['u_garaje', 'Garaje', 'garage'], ['u_personajes', 'Personajes', 'chars'], ['u_logros', 'Logros', 'ach'], ['u_ajustes', 'Ajustes', 'settings']]
    .forEach(a => grid.appendChild(btn([ico(a[0], 1), sp('', a[1])], () => show(a[2]), 'mnb')));
  add(right, [jug, grid]);
  add(el, [left, right, h('div', 'ver', 'v' + CB.VERSION + ' · © 2026 SrBernuy')]);
  CB.music && CB.music('menu');
}

/* ---------- JUGAR ---------- */
const AIDESC = { chase: 'Persigue sin descanso', fast: 'Muy veloz', tank: 'Resistente y lento', shoot: 'Dispara a distancia', explode: 'Explota al llegar a ti', charge: 'Embiste en línea recta', fly: 'Vuela sobre los obstáculos', split: 'Se divide al morir', summon: 'Invoca aliados', blink: 'Se teletransporta', ghost: 'Atraviesa los obstáculos' };
function modeLockText(m) { return 'Supera ' + m.unlock + (m.unlock === 1 ? ' mundo' : ' mundos') + ' (llevas ' + M.worldsCleared() + ')'; }
function buildPlay(el) {
  const s = S();
  if (!M.isUnlocked('world', s.world | 0)) s.world = 0;
  if (!M.isUnlocked('mode', s.mode)) s.mode = 'historia';
  if (!M.isUnlocked('diff', s.diff)) s.diff = 'normal';
  if (!M.isUnlocked('char', s.char)) s.char = 'kai';
  if (!M.isUnlocked('car', s.car)) s.car = 'buggy';
  const body = h('div', 'body play'), L = h('div', 'col pl-l'), R = h('div', 'col pl-r');
  const carou = h('div', 'carousel'), info = h('div', 'pnl info scroll');
  const cards = [];
  CB.WORLDS.forEach((w, i) => {
    const ok = M.isUnlocked('world', i);
    const c = h('div', 'wcard' + (ok ? '' : ' lk')), th = h('div', 'thumb');
    th.style.backgroundColor = w.tint; th.style.backgroundImage = 'url(img/bg_' + w.id + '.png)';
    if (!ok) th.appendChild(ico('u_candado', 1.5));
    const rec = h('div', 'rec');
    add(c, [th, h('div', 'wn', w.name), rec]);
    tap(c, () => {
      if (!ok) { locked('Vence al jefe de ' + CB.WORLDS[i - 1].name + '.'); return; }
      if (s.mode === 'diario') { toast({ icon: 'm_diario', title: 'Desafío Diario', txt: 'El mundo de hoy está fijado.' }); return; }
      s.world = i; upd();
    }, { list: true });
    c._rec = rec; cards.push(c); carou.appendChild(c);
  });
  const modes = h('div', 'chips modes'), mchips = [];
  CB.MODES.forEach(m => {
    const ok = M.isUnlocked('mode', m.id), b = h('div', 'chip-btn' + (ok ? '' : ' lk'), [ico(m.icon, 1.5), ok ? null : h('div', 'lkov', ico('u_candado', 1))]);
    tap(b, () => { if (!ok) { locked(modeLockText(m)); return; } s.mode = m.id; upd(); });
    b.title = m.name; mchips.push(b); modes.appendChild(b);
  });
  const diffs = h('div', 'chips diffs'), dchips = [];
  CB.DIFFS.forEach(d => {
    const ok = M.isUnlocked('diff', d.id), b = h('div', 'btn sm dif' + (ok ? '' : ' lk'), [ok ? null : ico('u_candado', .75), d.name]);
    tap(b, () => { if (!ok) { locked('Supera ' + d.unlock + ' mundos (llevas ' + M.worldsCleared() + ')'); return; } s.diff = d.id; upd(); });
    dchips.push(b); diffs.appendChild(b);
  });
  function picker(kind) {
    const arr = kind === 'char' ? CB.CHARS : CB.CARS, row = h('div', 'picker'), name = h('div', 'pk-n'), ic = h('div', 'pk-i');
    const move = d => {
      const list = arr.filter(o => M.isUnlocked(kind, o.id)); if (list.length < 2) return;
      let i = list.findIndex(o => o.id === s[kind]); i = (i + d + list.length) % list.length; s[kind] = list[i].id; upd();
    };
    add(row, [tap(h('div', 'btn sm ar', '<'), () => move(-1)), h('div', 'pk-c', [ic, name]), tap(h('div', 'btn sm ar', '>'), () => move(1))]);
    row._ic = ic; row._n = name; return row;
  }
  const pc = picker('char'), pcar = picker('car');
  const go = btn([ico('u_coche', 1), sp('', '¡A LA CARRETERA!')], () => {
    const wi = s.mode === 'diario' ? M.daily().worldIdx : s.world | 0;
    const ch = s.mode === 'diario' ? M.daily().char : s.char;
    UI.start({ world: CB.WORLDS[wi].id, worldIdx: wi, mode: s.mode, diff: s.diff, char: ch, car: s.car });
  }, 'pri go');
  function upd() {
    const dailyOn = s.mode === 'diario', dl = M.daily();
    const wi = dailyOn ? dl.worldIdx : s.world | 0, w = CB.WORLDS[wi], mode = byId(CB.MODES, s.mode), diff = byId(CB.DIFFS, s.diff);
    cards.forEach((c, i) => {
      c.classList.toggle('sel', i === wi);
      const r = M.rec(i, s.mode, s.diff);
      c._rec.textContent = M.isUnlocked('world', i) ? (r && r.time ? 'Récord ' + M.fmtTime(r.time) : (S().cleared[i] ? 'Superado' : 'Sin récord')) : 'Bloqueado';
    });
    mchips.forEach((b, i) => b.classList.toggle('sel', CB.MODES[i].id === s.mode));
    dchips.forEach((b, i) => b.classList.toggle('sel', CB.DIFFS[i].id === s.diff));
    const chId = dailyOn ? dl.char : s.char, ch = byId(CB.CHARS, chId), cr = byId(CB.CARS, s.car);
    clear(pc._ic).appendChild(ico('cp_' + ch.id, .75)); pc._n.textContent = ch.name; pc.classList.toggle('off', dailyOn);
    clear(pcar._ic).appendChild(ico('car_' + cr.id, .5)); pcar._n.textContent = cr.name;
    const boss = CB.BOSSES[wi], mult = w.coin * diff.coin * mode.coin;
    clear(info);
    add(info, [h('div', 'in-w', [h('b', '', w.name), sp('dim', ' · Jefe: ' + boss.name)]),
      h('div', 'in-m', [h('b', 'acc', mode.name + ': '), mode.desc]),
      dailyOn ? h('div', 'cy', 'Hoy: ' + w.name + ' con ' + ch.name + ' (' + byId(CB.WEAPONS, ch.weapon).name + ')') : null,
      h('div', 'in-s dim', 'Monedas x' + (Math.round(mult * 10) / 10) + '  ·  Enemigos x' + (Math.round(w.hp * diff.hp * 10) / 10) + ' vida')]);
    M.touch(); const ac = carou.children[wi]; if (ac && upd.first) { }
  }
  add(L, [carou, info]); add(R, [modes, diffs, pc, pcar, go]);
  add(body, [L, R]); add(el, [header('Preparar partida'), body]);
  upd(); upd.first = 1;
  later(() => { const c = carou.children[s.world | 0]; if (c) carou.scrollLeft = c.offsetLeft - 8; }, 20);
}
UI.start = function (cfg) {
  const s = S(); s.world = cfg.worldIdx | 0; s.mode = cfg.mode; s.diff = cfg.diff; if (cfg.mode !== 'diario') s.char = cfg.char; s.car = cfg.car; M.save();
  UI.lastCfg = cfg; hideScreens(); sfx('buy');
  if (CB.startRun) CB.startRun(cfg);
  hudShow(cfg);
};

/* ---------- HABILIDADES ---------- */
const CELL = 66, NSZ = 50;
function buildSkills(el) {
  let tree = UI.tree || 'acero', selId = null;
  const tabs = h('div', 'tabs'), tbtn = {};
  const hd = header('Habilidades', { mid: tabs });
  const body = h('div', 'body skills'), view = h('div', 'tree-view scroll'), det = h('div', 'pnl detail');
  const inner = h('div', 'tree-in'); inner.style.width = (7 * CELL) + 'px'; inner.style.height = (7 * CELL) + 'px';
  view.appendChild(inner);
  // arrastre con raton
  let drag = null;
  view.addEventListener('pointerdown', ev => { if (ev.pointerType === 'mouse') drag = { x: ev.clientX, y: ev.clientY, sl: view.scrollLeft, st: view.scrollTop, m: 0 }; });
  addEventListener('pointermove', ev => { if (drag) { const dx = ev.clientX - drag.x, dy = ev.clientY - drag.y; if (Math.abs(dx) + Math.abs(dy) > 6) drag.m = 1; view.scrollLeft = drag.sl - dx; view.scrollTop = drag.st - dy; } });
  addEventListener('pointerup', () => { setTimeout(() => { drag = null; }, 0); });
  const nodeEls = {};
  function treeColor() { return byId(CB.TREES, tree).color; }
  function buildTree() {
    clear(inner); for (const k in nodeEls) delete nodeEls[k];
    const col = treeColor(); view.style.setProperty('--tc', col); det.style.setProperty('--tc', col);
    const ns = CB.NODES.filter(n => n.tree === tree);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('width', 7 * CELL); svg.setAttribute('height', 7 * CELL); svg.setAttribute('class', 'lines');
    const cx = n => n.x * CELL + CELL / 2, cy = n => n.y * CELL + CELL / 2;
    ns.forEach(n => (n.req || []).forEach(r => {
      const p = byId(CB.NODES, r); if (!p) return;
      const l = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      l.setAttribute('x1', cx(p)); l.setAttribute('y1', cy(p)); l.setAttribute('x2', cx(n)); l.setAttribute('y2', cy(n)); l.dataset.a = p.id; l.dataset.b = n.id; svg.appendChild(l);
    }));
    inner.appendChild(svg);
    ns.forEach(n => {
      const e = h('div', 'nd'); e.style.left = (n.x * CELL + (CELL - NSZ) / 2) + 'px'; e.style.top = (n.y * CELL + (CELL - NSZ) / 2) + 'px';
      add(e, [ico(n.icon, 1.5), h('i', 'lv'), h('div', 'lkm', ico('u_candado', 1))]);
      tap(e, () => { if (drag && drag.m) return; selId = n.id; sfx('tab'); refresh(); }, { list: true, snd: null });
      nodeEls[n.id] = e; inner.appendChild(e);
    });
    if (!selId || byId(CB.NODES, selId).tree !== tree) selId = ns[0].id;
  }
  function refresh() {
    for (const id in nodeEls) {
      const n = byId(CB.NODES, id), e = nodeEls[id], st = M.nodeState(id), l = M.nodeLevel(id);
      e.className = 'nd st-' + st + (id === selId ? ' cur' : '');
      e.querySelector('.lv').textContent = l > 0 ? (n.max >= 999 ? l : l + '/' + n.max) : '';
    }
    inner.querySelectorAll('line').forEach(l => {
      const a = M.nodeLevel(l.dataset.a) > 0, b = M.nodeLevel(l.dataset.b) > 0;
      l.setAttribute('class', a ? (b ? 'on2' : 'on') : '');
    });
    drawDetail(); refreshCoins();
    for (const k in tbtn) tbtn[k].classList.toggle('sel', k === tree);
  }
  let resetArm = 0;
  function drawDetail() {
    const n = byId(CB.NODES, selId), l = M.nodeLevel(n.id), st = M.nodeState(n.id), inf = n.max >= 999;
    clear(det);
    const top = h('div', 'dt-top', [ico(n.icon, 2), h('div', '', [h('b', 'dt-n', n.name), h('div', 'dim', 'Nivel ' + l + (inf ? ' (sin límite)' : '/' + n.max))])]);
    const eff = h('div', 'dt-eff');
    if (n.stat) {
      add(eff, [h('div', '', n.desc), h('div', 'dt-ln', [sp('dim', 'Ahora: '), sp('', l > 0 ? statsText(n.stat, l) : '—')]),
        l < n.max ? h('div', 'dt-ln', [sp('dim', 'Siguiente: '), sp('grn', statsText(n.stat, l + 1))]) : h('div', 'gold', 'Nivel máximo')]);
    } else {
      add(eff, [h('div', '', n.desc), n.max > 1 ? h('div', 'dt-ln', [sp('dim', 'Nivel '), sp(l > 0 ? 'grn' : '', String(l)), sp('dim', ' de ' + n.max)]) : h('div', 'dt-ln ' + (l ? 'grn' : 'dim'), l ? 'Activa' : 'Inactiva')]);
    }
    let act;
    if (st === 'max') { act = btn('NIVEL MÁXIMO', () => { }, 'off buy'); }
    else if (st === 'locked') {
      const names = (n.req || []).map(r => byId(CB.NODES, r).name).join(' o ');
      act = h('div', 'dt-req', ['Requiere ', h('b', '', names)]);
    } else {
      const cost = M.nodeCost(n), ok = M.canAfford(cost);
      act = holdBuy(btn([sp('', 'COMPRAR'), costTag(cost, ok)], () => { }, 'pri buy' + (ok ? '' : ' poor'), { snd: null }), () => {
        if (!M.canBuy(n.id)) { sfx('error'); return false; }
        M.buyNode(n.id); sfx('buy'); refresh(); return M.canBuy(n.id);
      });
    }
    const spent = M.treeSpent(tree);
    const rs = btn(resetArm ? 'SEGURO: +' + fmt(spent) : 'Reiniciar árbol', () => {
      if (!spent) { sfx('error'); return; }
      if (!resetArm) { resetArm = setTimeout(() => { resetArm = 0; drawDetail(); }, 3000); drawDetail(); return; }
      clearTimeout(resetArm); resetArm = 0; M.resetTree(tree); sfx('buy'); toast({ icon: 'coin_3', title: 'Árbol reiniciado', txt: 'Reembolsadas ' + fmt(spent) + ' monedas' }); refresh();
    }, 'sm rst' + (spent ? '' : ' off'));
    add(det, [top, eff, act, h('div', 'dt-sum dim', 'Árbol: ' + M.treeLevels(tree) + ' niveles · ' + fmt(spent) + ' invertidas'), rs]);
  }
  CB.TREES.forEach(t => {
    const b = btn(t.name, () => { tree = t.id; UI.tree = t.id; resetArm = 0; buildTree(); refresh(); focusOpen(); }, 'tab');
    b.style.setProperty('--tc', t.color); tbtn[t.id] = b; tabs.appendChild(b);
  });
  function focusOpen() {
    let tgt = null;
    for (const id in nodeEls) { const st = M.nodeState(id); if (st === 'open' && (!tgt || byId(CB.NODES, id).y > byId(CB.NODES, tgt).y)) tgt = id; }
    const n = byId(CB.NODES, tgt || selId); view.scrollTop = Math.max(0, n.y * CELL - 40); view.scrollLeft = Math.max(0, n.x * CELL + CELL / 2 - view.clientWidth / 2);
  }
  add(body, [view, det]); add(el, [hd, body]);
  buildTree(); refresh(); later(focusOpen, 30);
}

/* ---------- ARMERIA ---------- */
const WTYPE = { melee: 'Cuerpo a cuerpo', fuego: 'Arma de fuego', explosivo: 'Explosivo', arcano: 'Arcano', tech: 'Tecnología' };
const ELEM = { fuego: 'Fuego', hielo: 'Hielo', rayo: 'Rayo', veneno: 'Veneno' };
function buildArmory(el) {
  let cur = UI.weapon || CB.WEAPONS[0].id;
  const body = h('div', 'body armory'), grid = h('div', 'wgrid scroll'), det = h('div', 'pnl detail wdet scroll');
  const cells = {};
  CB.WEAPONS.forEach(w => {
    const c = h('div', 'wcell'); add(c, [ico('w_' + w.id, 1.25), h('i', 'fl'), h('div', 'lkm', ico('u_candado', 1))]);
    tap(c, () => { cur = w.id; UI.weapon = cur; sfx('tab'); refresh(); }, { list: true, snd: null });
    cells[w.id] = c; grid.appendChild(c);
  });
  function refresh() {
    CB.WEAPONS.forEach(w => {
      const c = cells[w.id], ok = M.isUnlocked('weapon', w.id), f = M.forgeLevel(w.id);
      c.className = 'wcell' + (ok ? '' : ' lk') + (w.id === cur ? ' sel' : '') + (f >= CB.FORGE.max ? ' mx' : '');
      c.querySelector('.fl').textContent = f > 0 ? '+' + f : '';
    });
    drawDet(); refreshCoins();
  }
  function chip(k, v) { return h('div', 'stc', [sp('dim', k + ' '), sp('', v)]); }
  function drawDet() {
    const w = byId(CB.WEAPONS, cur), ok = M.isUnlocked('weapon', w.id), f = M.forgeLevel(w.id); clear(det);
    const ps = byId(CB.PASSIVES, w.evo.passive);
    const top = h('div', 'dt-top', [ico('w_' + w.id, 1.75), h('div', '', [h('b', 'dt-n', w.name), h('div', 'dim', WTYPE[w.tipo] || w.tipo)])]);
    const chips = h('div', 'stcs');
    add(chips, [chip('Daño', String(w.dmg)), chip('Recarga', w.cd + ' s'), w.amount ? chip('Cantidad', 'x' + w.amount) : null, w.pierce != null && w.pierce > 0 ? chip('Perfora', String(w.pierce)) : null,
      w.area ? chip('Área', String(w.area)) : null, w.elem ? chip('Elemento', ELEM[w.elem]) : null]);
    const up = h('div', 'ups');
    w.lv.forEach((u, i) => up.appendChild(h('div', 'up', [sp('dim', 'Nv' + (i + 2) + ' '), u[2]])));
    const evo = h('div', 'evo', [ico('w_' + w.id + '_evo', 1.25), h('div', '', [h('b', 'cy', w.evo.name), h('div', '', w.evo.desc),
      h('div', 'dim ev-r', ['Nivel 8 + ', sp('gold', ps ? ps.name : w.evo.passive), ' al máximo + cofre'])]), ps ? ico('i_' + ps.id, 1) : null]);
    let act;
    if (!ok) {
      const ch = CB.CHARS.find(c => c.weapon === w.id);
      act = btn([sp('', 'DESBLOQUEAR'), costTag(w.cost, M.canAfford(w.cost))], () => { if (!M.canAfford(w.cost)) { sfx('error'); toast({ icon: 'coin_1', title: 'Faltan monedas', txt: 'Necesitas ' + fmt(w.cost) }); return; } if (M.buy('weapon', w.id)) { sfx('buy'); refresh(); } }, 'pri buy', { snd: null });
      add(det, [top, act, h('div', '', w.desc), chips, ch ? h('div', 'dim', 'También se desbloquea con ' + ch.name + '.') : null, h('div', 'sec', 'Mejoras'), up, h('div', 'sec', 'Evolución'), evo]);
      return;
    }
    const fb = M.forgeBonus(w.id), mx = f >= CB.FORGE.max;
    const nextTxt = mx ? 'Nivel máximo' : '+' + Math.round(CB.FORGE.dmg * 100) + '% daño' + ((f + 1) % 5 === 0 ? ' y +' + Math.round(CB.FORGE.haste5 * 100) + '% cadencia' : '');
    const forge = h('div', 'forge', [h('div', 'fg-t', [h('b', '', 'Forja ' + f + '/' + CB.FORGE.max), sp('dim', '  daño +' + Math.round(fb.dmg * 100) + '%' + (fb.haste ? ', cadencia +' + Math.round(fb.haste * 100) + '%' : ''))]), bar(f / CB.FORGE.max, 'gold'),
      h('div', mx ? 'gold' : 'grn', (mx ? '' : 'Siguiente: ') + nextTxt)]);
    let fa;
    if (mx) fa = btn('FORJA MÁXIMA', () => { }, 'off buy');
    else { const c = M.forgeCost(w.id), okc = M.canAfford(c); fa = holdBuy(btn([sp('', 'FORJAR'), costTag(c, okc)], () => { }, 'pri buy' + (okc ? '' : ' poor'), { snd: null }), () => { if (!M.buyForge(w.id)) { sfx('error'); return false; } sfx('buy'); refresh(); return true; }); }
    add(det, [top, forge, fa, h('div', '', w.desc), chips, h('div', 'sec', 'Mejoras'), up, h('div', 'sec', 'Evolución'), evo]);
  }
  add(body, [grid, det]); add(el, [header('Armería'), body]); refresh();
  later(() => { const c = cells[cur]; if (c) grid.scrollTop = Math.max(0, c.offsetTop - 60); }, 20);
}

/* ---------- GARAJE ---------- */
function buildGarage(el) {
  let cur = UI.car || S().car;
  const body = h('div', 'body garage'), list = h('div', 'col vlist scroll'), main = h('div', 'col gmain');
  const view = h('div', 'pnl viewer'), cv = h('canvas', 'pvcv'); cv.width = 160; cv.height = 110; view.appendChild(cv);
  const det = h('div', 'pnl detail scroll gdet');
  const rows = {};
  CB.CARS.forEach(c => {
    const r = h('div', 'lrow'); tap(r, () => { cur = c.id; UI.car = cur; sfx('tab'); refresh(); }, { list: true, snd: null }); rows[c.id] = r; list.appendChild(r);
  });
  function refresh() {
    CB.CARS.forEach(c => {
      const ok = M.isUnlocked('car', c.id), r = rows[c.id]; clear(r);
      r.className = 'lrow' + (c.id === cur ? ' sel' : '') + (ok ? '' : ' lk');
      add(r, [h('div', 'lr-i', ico('car_' + c.id, .5)), h('div', 'lr-n', [c.name, S().car === c.id ? h('div', 'inuse', 'EN USO') : (ok ? null : h('div', 'lr-c', costTag(c.cost, M.canAfford(c.cost))))])]);
    });
    drawDet(); refreshCoins(); view.classList.toggle('lkv', !M.isUnlocked('car', cur));
    startPreview(cv, (c, n, W, H) => {
      c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(W / 2, H * .72, W * .28, H * .09, 0, 0, 6.283); c.fill();
      drawFit(c, 'car_' + cur, n % 24, W, H, W / 2, H * .72, .62);
    }, 110);
  }
  function stat(label, v, max, txt) { return h('div', 'gs', [h('span', 'gs-l', label), bar(v / max), h('span', 'gs-v', txt)]); }
  function drawDet() {
    const c = byId(CB.CARS, cur), ok = M.isUnlocked('car', c.id), g = M.garageLevel(c.id), gb = M.garageBonus(c.id); clear(det);
    const dur = Math.round(c.dur * (1 + gb.dur) * 10) / 10, ram = Math.round(c.ram * (1 + gb.dmg));
    add(det, [h('b', 'dt-n', c.name), h('div', 'cy', c.perk),
      stat('Duración', dur, 16, dur + ' s'), stat('Velocidad', c.speed, 300, String(c.speed)), stat('Embestida', ram, 330, String(ram))]);
    if (ok) {
      const mx = g >= CB.GARAGE.max;
      add(det, [h('div', 'fg-t', [h('b', '', 'Garaje ' + g + '/' + CB.GARAGE.max), sp('dim', '  +' + Math.round(gb.dmg * 100) + '% daño, +' + Math.round(gb.dur * 100) + '% duración')]), bar(g / CB.GARAGE.max, 'gold')]);
      if (mx) add(det, btn('AL MÁXIMO', () => { }, 'off buy'));
      else { const co = M.garageCost(c.id), okc = M.canAfford(co); add(det, holdBuy(btn([sp('', 'POTENCIAR'), costTag(co, okc)], () => { }, 'pri buy' + (okc ? '' : ' poor'), { snd: null }), () => { if (!M.buyGarage(c.id)) { sfx('error'); return false; } sfx('buy'); refresh(); return true; })); }
      add(det, S().car === c.id ? h('div', 'grn', 'Coche en uso') : btn('USAR ESTE COCHE', () => { M.select('car', c.id); M.touch(); sfx('unlock'); refresh(); }, 'sm'));
    } else {
      add(det, btn([sp('', 'COMPRAR'), costTag(c.cost, M.canAfford(c.cost))], () => { if (!M.canAfford(c.cost)) { sfx('error'); toast({ icon: 'coin_1', title: 'Faltan monedas', txt: 'Necesitas ' + fmt(c.cost) }); return; } if (M.buy('car', c.id)) { sfx('buy'); refresh(); } }, 'pri buy', { snd: null }));
    }
  }
  add(main, [view, det]); add(body, [list, main]); add(el, [header('Garaje'), body]); refresh();
}

/* ---------- PERSONAJES ---------- */
function buildChars(el) {
  let cur = UI.char || S().char;
  const body = h('div', 'body chars'), list = h('div', 'col vlist scroll'), main = h('div', 'pnl detail scroll cdet');
  const rows = {};
  CB.CHARS.forEach(c => { const r = h('div', 'lrow'); tap(r, () => { cur = c.id; UI.char = cur; sfx('tab'); refresh(); }, { list: true, snd: null }); rows[c.id] = r; list.appendChild(r); });
  function refresh() {
    CB.CHARS.forEach(c => {
      const ok = M.isUnlocked('char', c.id), r = rows[c.id]; clear(r);
      r.className = 'lrow' + (c.id === cur ? ' sel' : '') + (ok ? '' : ' lk');
      add(r, [h('div', 'lr-i p', ico('cp_' + c.id, .75)), h('div', 'lr-n', [c.name, S().char === c.id ? h('div', 'inuse', 'EN USO') : (ok ? null : h('div', 'lr-c', costTag(c.cost, M.canAfford(c.cost))))])]);
    });
    drawDet(); refreshCoins();
  }
  function drawDet() {
    const c = byId(CB.CHARS, cur), ok = M.isUnlocked('char', c.id), mi = M.masteryInfo(c.id), w = byId(CB.WEAPONS, c.weapon); clear(main);
    const cv = h('canvas', 'pvcv small'); cv.width = 64; cv.height = 64;
    const left = h('div', 'cd-l', [h('div', 'portrait', ico('cp_' + c.id, 2)), h('div', 'runbox', cv)]);
    const right = h('div', 'cd-r', [h('b', 'dt-n', c.name), h('div', 'dim', c.title),
      h('div', 'cd-w', [ico('w_' + c.weapon, 1), h('span', '', ['Arma inicial: ', h('b', '', w.name)])]),
      h('div', 'grn', statsText(c.stats)), h('div', 'cy', 'Habilidad: ' + c.perk),
      h('div', 'mast', [h('div', 'fg-t', [h('b', '', 'Maestría ' + mi.lvl + '/' + CB.MASTERY.max), sp('dim', '  +' + (Math.round(mi.dmg * 1000) / 10) + '% daño y vida')]), bar(mi.frac, 'cyan')])]);
    add(main, [h('div', 'cd-top', [left, right])]);
    if (ok) add(main, S().char === c.id ? h('div', 'grn', 'Personaje en uso') : btn('ELEGIR PERSONAJE', () => { M.select('char', c.id); M.touch(); sfx('unlock'); refresh(); }, 'pri buy'));
    else add(main, btn([sp('', 'COMPRAR'), costTag(c.cost, M.canAfford(c.cost))], () => { if (!M.canAfford(c.cost)) { sfx('error'); toast({ icon: 'coin_1', title: 'Faltan monedas', txt: 'Necesitas ' + fmt(c.cost) }); return; } if (M.buy('char', c.id)) { sfx('buy'); refresh(); } }, 'pri buy', { snd: null }));
    startPreview(cv, (cx, n, W, H) => { cx.fillStyle = 'rgba(0,0,0,.35)'; cx.beginPath(); cx.ellipse(W / 2, H * .88, W * .25, H * .06, 0, 0, 6.283); cx.fill(); drawFit(cx, 'c_' + c.id + '_run', Math.floor(n) % 6, W, H, W / 2, H * .88, .8); }, 110);
  }
  add(body, [list, main]); add(el, [header('Personajes'), body]); refresh();
}

/* ---------- LOGROS y BESTIARIO ---------- */
function buildAch(el) {
  let tab = UI.achTab || 'ach';
  const tabs = h('div', 'tabs'), body = h('div', 'body ach'); const tb = {};
  [['ach', 'Logros'], ['bes', 'Bestiario']].forEach(a => { const b = btn(a[1], () => { tab = a[0]; UI.achTab = tab; draw(); }, 'tab'); b.style.setProperty('--tc', '#e8762c'); tb[a[0]] = b; tabs.appendChild(b); });
  function draw() {
    clear(body); stopPreview(); for (const k in tb) tb[k].classList.toggle('sel', k === tab);
    tab === 'ach' ? drawAch() : drawBes(); refreshCoins();
  }
  function drawAch() {
    const A = M.achievements, done = A.filter(a => S().ach[a.id]).length;
    const list = h('div', 'alist scroll');
    const sorted = A.slice().sort((a, b) => { const x = M.achState(a), y = M.achState(b); return (x.done - y.done) || (y.val / y.goal - x.val / x.goal); });
    sorted.forEach(a => {
      const st = M.achState(a), f = a.fmt || (v => fmt(v));
      list.appendChild(h('div', 'arow' + (st.done ? ' dn' : ''), [ico(a.icon, 1.25), h('div', 'ar-t', [h('b', '', a.name), h('div', 'dim', a.desc), h('div', 'ar-p', [bar(st.val / st.goal, st.done ? 'gold' : ''), sp('', st.done ? 'Completado' : f(st.val) + ' / ' + f(st.goal))])]),
        h('div', 'ar-r', st.done ? ico('u_check', 1.25) : (a.reward ? costTag(a.reward) : null))]));
    });
    add(body, [h('div', 'ach-s', 'Logros ' + done + '/' + A.length), list]); body.classList.add('col'); body.classList.remove('row');
  }
  function drawBes() {
    const grid = h('div', 'wgrid scroll'), det = h('div', 'pnl detail scroll'), cells = [];
    const all = CB.ENEMIES.map(e => ({ t: 'e', d: e })).concat(CB.BOSSES.map(b => ({ t: 'b', d: b })));
    let cur = all[0];
    function seen(o) { return o.t === 'e' ? !!(S().seen[o.d.id] || S().killed[o.d.id]) : !!S().bossSeen[o.d.id]; }
    function show1() {
      const o = cur, d = o.d, sn = seen(o), k = o.t === 'e' ? (S().killed[d.id] | 0) : (S().bossKilled[d.id] | 0); clear(det);
      const spr = h('div', 'bes-spr' + (sn ? '' : ' sil'), ico((o.t === 'e' ? 'e_' : 'b_') + d.id, o.t === 'e' ? 2 : 1));
      add(det, [h('div', 'dt-top', [spr, h('div', '', [h('b', 'dt-n', sn ? d.name : '???'), h('div', 'dim', sn ? (o.t === 'b' ? 'JEFE · ' : '') + CB.WORLDS[o.t === 'b' ? CB.BOSSES.indexOf(d) : d.world].name : 'Aún no visto')])]),
        sn ? h('div', '', d.look.charAt(0).toUpperCase() + d.look.slice(1) + '.') : h('div', 'dim', 'Encuéntralo para descubrir sus secretos.'),
        sn ? h('div', 'stcs', [h('div', 'stc', [sp('dim', 'Vida '), sp('', String(d.hp))]), h('div', 'stc', [sp('dim', 'Daño '), sp('', String(d.dmg))]), h('div', 'stc', [sp('dim', 'Veloc. '), sp('', String(d.speed))])]) : null,
        sn && o.t === 'e' ? h('div', 'cy', AIDESC[d.ai] || d.ai) : null,
        sn && o.t === 'b' ? h('div', 'cy', 'Ataques: ' + d.pats.join(', ')) : null,
        h('div', k ? 'grn' : 'dim', k ? 'Derrotados: ' + fmt(k) : 'Sin derrotar')]);
    }
    all.forEach((o, i) => {
      if (i === CB.ENEMIES.length) { const sep = h('div', 'sepl', 'JEFES'); grid.appendChild(sep); }
      const sn = seen(o), c = h('div', 'wcell bes' + (sn ? '' : ' unk') + (o.t === 'b' ? ' boss' : ''), h('div', 'bs-in' + (sn ? '' : ' sil'), ico((o.t === 'e' ? 'e_' : 'b_') + o.d.id, o.t === 'e' ? 1 : .5)));
      tap(c, () => { cur = o; cells.forEach(x => x.classList.remove('sel')); c.classList.add('sel'); sfx('tab'); show1(); }, { list: true, snd: null });
      cells.push(c); grid.appendChild(c);
    });
    cells[0].classList.add('sel'); show1();
    const k = all.filter(seen).length;
    add(body, [grid, det]); body.classList.add('row'); body.classList.remove('col');
  }
  add(el, [header('Logros', { mid: tabs }), body]); draw();
}

/* ---------- AJUSTES ---------- */
function buildSettings(el) {
  const s = S().settings, body = h('div', 'body setb scroll'), grid = h('div', 'sgrid');
  const sec = t => h('div', 'sec wide', t);
  function slider(key, label, onch) {
    const inp = h('input'); inp.type = 'range'; inp.min = 0; inp.max = 100; inp.value = Math.round(s[key] * 100); inp.className = 'ui-hit';
    const val = sp('sv', inp.value + '%');
    inp.addEventListener('input', () => { s[key] = inp.value / 100; val.textContent = inp.value + '%'; CB.audio && CB.audio.refresh(); M.touch(); onch && onch(); });
    inp.addEventListener('change', () => sfx(key === 'music' ? 'levelup' : 'coin'));
    return h('div', 'srow', [h('span', 'sl', label), inp, val]);
  }
  function toggle(key, label) {
    const b = h('div', 'tg'); const paint = () => { b.classList.toggle('on', !!s[key]); b.textContent = s[key] ? 'SÍ' : 'NO'; }; paint();
    tap(b, () => { s[key] = !s[key]; paint(); M.touch(); if (key === 'vibr' && s[key] && navigator.vibrate) navigator.vibrate(40); });
    return h('div', 'srow', [h('span', 'sl', label), b]);
  }
  const ctrl = h('div', 'srow', [h('span', 'sl', 'Tamaño de controles')]), cb = h('div', 'chips');
  [['P', .8], ['M', 1], ['G', 1.25], ['XG', 1.5]].forEach(a => { const b = h('div', 'btn sm', a[0]); b.dataset.v = a[1]; tap(b, () => { s.ctrl = a[1]; M.touch(); pt(); }); cb.appendChild(b); });
  const pt = () => cb.querySelectorAll('.btn').forEach(b => b.classList.toggle('sel', +b.dataset.v === s.ctrl)); pt(); ctrl.appendChild(cb);
  const JOY = [['din', 'Dinámico', 'El joystick aparece donde pones el dedo.'], ['est', 'Estático', 'Joystick fijo abajo a la izquierda.'], ['fle', 'Flechas', 'Cruceta de 8 direcciones abajo a la izquierda.']];
  const joy = h('div', 'srow wide', [h('span', 'sl', 'Movimiento en el móvil')]), jb = h('div', 'chips'), jd = h('div', 'jdesc dim');
  JOY.forEach(a => { const b = h('div', 'btn sm', a[1]); b.dataset.v = a[0]; tap(b, () => { s.joy = a[0]; M.touch(); pj(); }); jb.appendChild(b); });
  const pj = () => { const cur = s.joy || 'din'; jb.querySelectorAll('.btn').forEach(b => b.classList.toggle('sel', b.dataset.v === cur)); jd.textContent = (JOY.find(a => a[0] === cur) || JOY[0])[2]; }; pj();
  add(joy, [jb, jd]);
  add(grid, [sec('Sonido'), slider('music', 'Música'), slider('sfx', 'Efectos'), sec('Juego'), toggle('vibr', 'Vibración'), toggle('shake', 'Temblor de cámara'), toggle('dmgnum', 'Números de daño'), ctrl, sec('Controles'), joy]);
  // codigo
  const code = h('div', 'pnl codebox wide'), msg = h('div', 'cmsg');
  const inp = h('input', 'ui-hit'); inp.type = 'text'; inp.placeholder = 'Escribe tu código'; inp.autocomplete = 'off'; inp.autocapitalize = 'none'; inp.spellcheck = false; inp.maxLength = 24;
  const redeem = () => {
    const r = M.code(inp.value); msg.textContent = r.msg; msg.className = 'cmsg ' + (r.ok ? 'grn' : 'red');
    sfx(r.ok ? 'unlock' : 'error'); if (r.ok) { inp.value = ''; refreshCoins(); later(() => show('settings', false), 900); toast({ icon: 'u_codigo', title: 'Código canjeado', txt: 'Modo administrador activo' }); }
  };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') redeem(); });
  // en el movil el teclado tapa la mitad inferior: mientras se escribe, la caja sube arriba del todo
  inp.addEventListener('focus', () => { if ('ontouchstart' in window) code.classList.add('kb'); });
  inp.addEventListener('blur', () => setTimeout(() => code.classList.remove('kb'), 300));
  add(code, [h('div', 'sec', [ico('u_codigo', 1), ' CÓDIGO']), h('div', 'row', [inp, btn('CANJEAR', redeem, 'pri')]), msg,
    S().admin ? h('div', 'row', [h('span', 'adm', 'MODO ADMIN ACTIVO'), btn('Desactivar', () => { M.setAdmin(false); sfx('back'); show('settings', false); }, 'sm')]) : null]);
  grid.appendChild(code);
  // datos
  const slots = h('div', 'slots wide');
  for (let i = 0; i < M.SLOTS; i++) {
    const inf = M.slotInfo(i), act = i === M.slot(), nm = 'PARTIDA ' + (i + 1);
    const txt = !inf || inf.empty ? 'Vacía' : (inf.admin ? 'Admin' : fmt(inf.coins) + ' monedas') + ' · ' + inf.worlds + '/' + CB.WORLDS.length + ' mundos · ' + M.fmtTime(inf.time);
    const use = act ? h('span', 'grn', 'EN USO') : btn(!inf || inf.empty ? 'EMPEZAR' : 'CARGAR', () => {
      M.useSlot(i); sfx('unlock'); refreshCoins(); toast({ icon: 'u_jugar', title: nm, txt: !inf || inf.empty ? 'Partida nueva' : 'Partida cargada' }); show('menu', 'reset');
    }, 'sm pri');
    const del = inf && !inf.empty ? btn('Borrar', () => {
      confirmBox('¿Borrar la ' + nm.toLowerCase() + '?', 'Se perderán sus monedas, habilidades, armas, coches y logros. Las otras partidas no se tocan.', 'Continuar', () => {
        confirmBox('Última confirmación', 'Esto NO se puede deshacer. ¿Borrar la ' + nm.toLowerCase() + '?', 'BORRAR', () => {
          M.deleteSlot(i); sfx('lose'); toast({ icon: 'u_candado', title: nm + ' borrada', txt: act ? 'Empiezas de cero' : 'Ranura libre' }); act ? show('menu', 'reset') : show('settings', false);
        }, true);
      }, true);
    }, 'sm red') : null;
    slots.appendChild(h('div', 'svs' + (act ? ' sel' : ''), [h('div', 'slt', [h('b', '', nm), h('span', 'dim', txt)]), h('div', 'row', [use, del])]));
  }
  add(grid, [sec('Partidas guardadas'), slots]);
  add(grid, [sec('Créditos'), h('div', 'cred wide dim', ['Car Blade: Horda v' + CB.VERSION + ', © 2026 SrBernuy (github.com/SrBernuy). Juego libre para uso no comercial: PolyForm Noncommercial 1.0.0 (código) y CC BY-NC-SA 4.0 (arte). Arte pixelado con herramientas propias en Blender, fuente de píxel propia y audio sintetizado con WebAudio. ',
    'Diseños de armas inspirados en packs CC0 de OpenGameArt.org. Gracias a sus autores.'])]);
  add(body, grid); add(el, [header('Ajustes'), body]);
}

/* ---------- registro de pantallas ---------- */
function registerScreens() {
  reg('menu', buildMenu); reg('play', buildPlay); reg('skills', buildSkills); reg('armory', buildArmory); reg('garage', buildGarage);
  reg('chars', buildChars); reg('ach', buildAch); reg('settings', buildSettings);
}

/* =====================================================================
   HUD EN PARTIDA
   ===================================================================== */
const H = { last: {}, timer: 0, dashMax: 0.001, theme: null, run: null, tut: 0, tutT: 0, tutOn: false, pausedUI: false, seenT: 0, seenRun: {}, pauseEl: null };
const el$ = {};
function hudBuild() {
  hud = h('div', 'hud'); hud.style.display = 'none';
  const xp = h('div', 'h-xp', [h('i'), h('span', 'h-lv', 'NV 1')]);
  const hp = h('div', 'h-hp', [ico('u_vida', 1), h('div', 'hpbar', [h('i'), h('span', 'ht', '100/100')])]);
  const wslots = h('div', 'h-ws'), pslots = h('div', 'h-ps');
  const tl = h('div', 'h-tl', [hp, wslots, pslots]);
  const time = h('div', 'h-time', '00:00');
  const mode = h('div', 'h-mode', [h('span', 'mt'), bar(0)]);
  const boss = h('div', 'h-boss', [h('div', 'bn', ''), h('div', 'bossbar', h('i'))]);
  const evb = h('div', 'h-ev', [ico('ev_eclipse', 1), h('span', 'et'), bar(0, 'cyan')]);
  const tc = h('div', 'h-tc', [time, mode, boss, evb]);
  const coins = h('div', 'h-coins', [coinIco(1), h('span', 'cv', '0')]);
  const kills = h('div', 'h-kills', [ico('u_bajas', 1), h('span', 'kv', '0')]);
  const combo = h('div', 'h-combo', [h('span', 'cn', ''), h('div', 'cbar', h('i'))]);
  const pause = h('div', 'h-pause ui-hit', ico('u_pausa', 1.5)); pause.addEventListener('pointerdown', ev => { ev.preventDefault(); sfx('click'); openPause(); });
  const tr = h('div', 'h-tr', [h('div', 'h-tr1', [h('div', 'h-tr2', [coins, kills]), pause]), combo]);
  const dash = h('div', 'h-btn h-dash ui-hit', [h('div', 'cd'), ico('u_esquiva', 1.5), h('span', 'bl', 'ESQUIVA')]);
  const car = h('div', 'h-btn h-car ui-hit', [h('div', 'fill'), ico('u_coche', 1.5), h('span', 'bl', 'COCHE')]);
  const hold = (b, key) => {
    let rel = 0;
    b.addEventListener('pointerdown', ev => { ev.preventDefault(); if (CB.input) CB.input[key] = true; b.classList.add('dn'); clearTimeout(rel); });
    const up = () => { b.classList.remove('dn'); clearTimeout(rel); rel = setTimeout(() => { if (CB.input) CB.input[key] = false; }, 90); };
    ['pointerup', 'pointercancel', 'pointerleave'].forEach(e => b.addEventListener(e, up));
  };
  hold(dash, 'dash'); hold(car, 'car');
  /* cruceta (modo Flechas): 8 direcciones, se puede deslizar el dedo sin levantarlo */
  const pad = h('div', 'h-pad ui-hit', [h('i', 'pu'), h('i', 'pr'), h('i', 'pd'), h('i', 'pl'), h('i', 'pc')]);
  let pid = null;
  const mark = (x, y) => { pad.children[0].classList.toggle('on', y < -.3); pad.children[1].classList.toggle('on', x > .3); pad.children[2].classList.toggle('on', y > .3); pad.children[3].classList.toggle('on', x < -.3); };
  const padSet = (x, y) => { CB.setPad && CB.setPad(x, y); mark(x, y); };
  const padUpd = ev => {
    const r = pad.getBoundingClientRect(), dx = ev.clientX - (r.left + r.width / 2), dy = ev.clientY - (r.top + r.height / 2);
    if (Math.hypot(dx, dy) < r.width * .1) { padSet(0, 0); return; }
    const o = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4;
    padSet(Math.round(Math.cos(o) * 1000) / 1000, Math.round(Math.sin(o) * 1000) / 1000);
  };
  pad.addEventListener('pointerdown', ev => { ev.preventDefault(); pid = ev.pointerId; try { pad.setPointerCapture(pid); } catch (e) { } padUpd(ev); });
  pad.addEventListener('pointermove', ev => { if (ev.pointerId === pid) padUpd(ev); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(e => pad.addEventListener(e, ev => { if (ev.pointerId === pid) { pid = null; padSet(0, 0); } }));
  const arrow = h('div', 'h-arrow', [ico('u_flecha', 1.5)]);
  const banner = h('div', 'h-banner', [h('b'), h('span')]);
  const tut = h('div', 'h-tut', [ico('u_flecha', 1), h('span')]);
  add(hud, [xp, tl, tc, tr, pad, dash, car, arrow, banner, tut]);
  root.appendChild(hud);
  Object.assign(el$, { xp: xp.firstChild, lv: xp.lastChild, hpf: hp.querySelector('.hpbar i'), ht: hp.querySelector('.ht'), ws: wslots, ps: pslots, time, mode, mt: mode.querySelector('.mt'), mf: mode.querySelector('.bar i'),
    boss, bn: boss.querySelector('.bn'), bf: boss.querySelector('.bossbar i'), evb, et: evb.querySelector('.et'), ef: evb.querySelector('.bar i'), cv: coins.querySelector('.cv'), kv: kills.querySelector('.kv'), combo, cn: combo.querySelector('.cn'), cf: combo.querySelector('.cbar i'),
    dash, dcd: dash.querySelector('.cd'), car, cfill: car.querySelector('.fill'), arrow, banner, tut, tutt: tut.querySelector('span') });
}
let endShown = false, luOpen = false, luQueue = 0, panelBusy = false, curPanel = null;
const panelQ = [];
function hudShow(cfg) {
  const st = S().settings; hud.style.setProperty('--ctrl', st.ctrl || 1); hud.classList.toggle('pad', st.joy === 'fle'); hud.classList.toggle('jfix', st.joy === 'est'); CB.setPad && CB.setPad(0, 0);
  hud.style.display = 'block'; root.classList.add('inrun'); H.last = {}; H.dashMax = .001; H.tut = 0; H.tutT = 0; H.seenT = 0; H.seenRun = {};
  H.tutOn = !S().tutorial; el$.tut.classList.remove('on'); el$.banner.classList.remove('on');
  endShown = false; luOpen = false; luQueue = 0; panelBusy = false; panelQ.length = 0;
  clearInterval(H.timer); H.timer = setInterval(hudTick, 70);
  const th = CB.audio ? CB.audio.worldTheme(cfg.worldIdx | 0) : null; H.theme = th;
  CB.music && CB.music(th); CB.audio && CB.audio.layer(0);
}
function hudHide() { clearInterval(H.timer); H.timer = 0; if (hud) hud.style.display = 'none'; if (root) root.classList.remove('inrun'); el$.tut && el$.tut.classList.remove('on'); }
function set(key, el, v, prop) { if (H.last[key] !== v) { H.last[key] = v; if (prop === 'w') el.style.width = v + '%'; else el.textContent = v; } }
function slotsSig(arr) { let s = ''; for (let i = 0; i < arr.length; i++) s += arr[i].id + ':' + (arr[i].lvl | 0) + (arr[i].evo ? 'e' : '') + ','; return s; }
function drawSlots(box, arr, kind) {
  clear(box); const max = CB.SLOTS[kind === 'w' ? 'weapons' : 'passives'];
  for (let i = 0; i < max; i++) {
    const a = arr[i], c = h('div', 'slot' + (a ? '' : ' em') + (a && a.evo ? ' evo' : ''));
    if (a) add(c, [ico((kind === 'w' ? 'w_' : 'i_') + a.id + (a.evo ? '_evo' : ''), kind === 'w' ? .7 : 1), h('i', '', String(a.lvl | 0))]);
    box.appendChild(c);
  }
}
const TUT = [
  { get t() { const j = S().settings.joy; return j === 'fle' ? 'Usa las flechas de abajo a la izquierda para moverte.' : j === 'est' ? 'Usa el joystick de abajo a la izquierda para moverte.' : 'Arrastra el dedo por la pantalla para moverte.'; }, min: 3, ok: r => r.p && (r.p.moving || (CB.input && (CB.input.x || CB.input.y))), max: 12 },
  { t: 'Tus armas atacan solas. Elimina enemigos y recoge gemas para subir de nivel.', min: 4, ok: r => r.kills >= 5, max: 20 },
  { t: 'Matar llena el TURBO. Cuando el botón COCHE brille, púlsalo y arrasa con todo.', min: 4, ok: r => r.car && (r.car.active || r.car.charge >= 1), max: 45 },
  { t: 'Pulsa ESQUIVA para escapar del peligro: eres invulnerable un instante.', min: 4, ok: r => r.p && r.p.dash && r.p.dash.cd > 0, max: 14 }
];
function tutTick(r, dt) {
  if (!H.tutOn) return;
  if (H.tut >= TUT.length) { H.tutOn = false; S().tutorial = true; M.save(); el$.tut.classList.remove('on'); return; }
  const s = TUT[H.tut]; H.tutT += dt;
  if (H.last.tut !== H.tut) { H.last.tut = H.tut; el$.tutt.textContent = s.t; el$.tut.classList.add('on'); }
  if ((H.tutT >= s.min && s.ok(r)) || H.tutT >= s.max) { H.tut++; H.tutT = 0; el$.tut.classList.remove('on'); sfx('tab'); }
}
let lastTick = 0;
function hudTick() {
  const r = CB.run; if (!r) return; H.run = r;
  const now = performance.now(), dt = Math.min(.25, (now - lastTick) / 1000); lastTick = now;
  if (r.over || endShown) return;
  const L = H.last, p = r.p || {}, st = r.stats || {};
  set('xp', el$.xp, Math.min(100, Math.round(100 * (r.xp || 0) / Math.max(1, r.xpNext || 1))), 'w');
  set('lv', el$.lv, 'NV ' + (r.level | 0));
  const hp = Math.ceil(p.hp || 0), mx = Math.ceil(st.maxHp || 100);
  set('hpf', el$.hpf, Math.max(0, Math.min(100, Math.round(100 * hp / mx))), 'w'); set('ht', el$.ht, hp + '/' + mx);
  const low = hp / mx < .3; if (L.low !== low) { L.low = low; hud.classList.toggle('lowhp', low); }
  const mode = byId(CB.MODES, r.mode);
  const tt = mode && mode.dur > 0 ? Math.max(0, mode.dur - r.t) : r.t; set('time', el$.time, M.fmtTime(tt));
  set('cv', el$.cv, fmt(Math.floor(r.coins || 0))); set('kv', el$.kv, fmt(r.kills | 0));
  const cb = r.combo;
  if (cb && cb.n >= 5 && cb.t > 0) { set('cn', el$.cn, 'COMBO x' + cb.n); set('cf', el$.cf, Math.min(100, Math.round(cb.t * 33)), 'w'); if (L.cshow !== 1) { L.cshow = 1; el$.combo.classList.add('on'); } }
  else if (L.cshow !== 0) { L.cshow = 0; el$.combo.classList.remove('on'); }
  const ws = slotsSig(r.weapons || []); if (L.ws !== ws) { L.ws = ws; drawSlots(el$.ws, r.weapons || [], 'w'); }
  const ps = slotsSig(r.passives || []); if (L.ps !== ps) { L.ps = ps; drawSlots(el$.ps, r.passives || [], 'p'); }
  let mh = null; try { const m = CB.modes && CB.modes[r.mode]; if (m && m.hud) mh = m.hud(); } catch (e) { }
  if (mh) { if (L.mshow !== 1) { L.mshow = 1; el$.mode.classList.add('on'); } set('mt', el$.mt, mh.txt || ''); set('mf', el$.mf, Math.round(Math.max(0, Math.min(1, mh.val || 0)) * 100), 'w'); }
  else if (L.mshow !== 0) { L.mshow = 0; el$.mode.classList.remove('on'); }
  const b = r.boss;
  if (b && !b.dead && b.hp > 0) {
    if (L.bshow !== 1) { L.bshow = 1; el$.boss.classList.add('on'); }
    const bd = b.def || byId(CB.BOSSES, b.id) || {}; set('bn', el$.bn, (bd.name || 'Jefe').toUpperCase()); set('bf', el$.bf, Math.round(100 * b.hp / Math.max(1, b.maxHp || b.hp)), 'w');
  } else if (L.bshow !== 0) { L.bshow = 0; el$.boss.classList.remove('on'); }
  const ev = r.event, evd = ev && byId(CB.EVENTS, ev.id);
  if (evd) {
    if (L.eid !== ev.id) { L.eid = ev.id; el$.evb.replaceChild(ico('ev_' + ev.id, 1), el$.evb.firstChild); el$.evb.classList.add('on'); set('et', el$.et, evd.name); bannerShow(evd.name, evd.desc); }
    const fr = ev.dur ? Math.max(0, Math.min(1, 1 - (ev.t || 0) / ev.dur)) : 1; set('ef', el$.ef, Math.round(fr * 100), 'w');
  } else if (L.eid) { L.eid = null; el$.evb.classList.remove('on'); }
  const d = p.dash;
  if (d) {
    if (d.cd > H.dashMax) H.dashMax = d.cd;
    const fr = d.cd > 0 ? Math.min(1, d.cd / H.dashMax) : 0, deg = Math.round(fr * 36) * 10;
    if (L.dcd !== deg) { L.dcd = deg; el$.dcd.style.setProperty('--p', deg + 'deg'); el$.dash.classList.toggle('rdy', deg === 0); }
  }
  const c = r.car;
  if (c) {
    const act = !!c.active; let fr = act ? (c.max ? c.t / c.max : 1) : (c.charge || 0); fr = Math.max(0, Math.min(1, fr)); const pc = Math.round(fr * 50) * 2;
    if (L.cc !== pc || L.ca !== act) { L.cc = pc; L.ca = act; el$.cfill.style.height = pc + '%'; el$.car.classList.toggle('rdy', !act && pc >= 100); el$.car.classList.toggle('act', act); }
  }
  const tg = r.arrow || (ev && (ev.target || (ev.x != null && ev.y != null ? ev : null)));
  if (tg && tg.x != null && p.x != null) {
    const dx = tg.x - p.x, dy = tg.y - p.y, dist = Math.hypot(dx, dy);
    if (dist > 70) { const a = Math.atan2(dy, dx), R = 66; el$.arrow.style.transform = 'translate(' + Math.round(Math.cos(a) * R) + 'px,' + Math.round(Math.sin(a) * R) + 'px) rotate(' + a.toFixed(2) + 'rad)'; if (L.ar !== 1) { L.ar = 1; el$.arrow.classList.add('on'); } }
    else if (L.ar !== 0) { L.ar = 0; el$.arrow.classList.remove('on'); }
  } else if (L.ar !== 0) { L.ar = 0; el$.arrow.classList.remove('on'); }
  H.seenT += dt;
  if (H.seenT > 1.2 && r.enemies) { H.seenT = 0; for (let i = 0; i < r.enemies.length; i++) { const e = r.enemies[i]; if (e && e.id && !e.boss && !H.seenRun[e.id]) { H.seenRun[e.id] = 1; M.noteSeen(e.id); } } }
  if (CB.audio && !r.paused) {
    CB.audio.layer(Math.min(3, Math.floor(r.t / 140)));
    const want = (r.boss && !r.boss.dead) ? 'boss' : (ev ? 'event' : CB.audio.worldTheme(r.worldIdx | 0));
    if (want !== H.theme) { H.theme = want; CB.music(want); }
  }
  tutTick(r, dt);
}
function bannerShow(t, sub, cls) {
  const b = el$.banner; b.firstChild.textContent = t || ''; b.lastChild.textContent = sub || ''; b.className = 'h-banner' + (cls ? ' ' + cls : ''); void b.offsetWidth; b.classList.add('on');
  clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('on'), 3200);
}

/* ---------- paneles superpuestos ---------- */
function pauseOn() { if (CB.auto) return; if (!H.pausedUI) { H.pausedUI = true; CB.pause && CB.pause(true); } }
function pauseOff() { if (H.pausedUI) { H.pausedUI = false; CB.pause && CB.pause(false); } }
function queuePanel(fn) { if (CB.auto) return; if (panelBusy) panelQ.push(fn); else { panelBusy = true; pauseOn(); fn(); } }
function openPanel(content, cls) {
  const ov = h('div', 'ov ui-hit ' + (cls || '')); ov.appendChild(content); root.appendChild(ov); curPanel = ov; return ov;
}
function closePanel() {
  if (curPanel) { curPanel.remove(); curPanel = null; }
  luOpen = false;
  if (panelQ.length) { const fn = panelQ.shift(); setTimeout(() => { if (!CB.run || CB.run.over) { panelBusy = false; panelQ.length = 0; return; } fn(); }, 180); }
  else {
    panelBusy = false; pauseOff();
  }
}
function itemInfo(it) {
  if (typeof it === 'string') it = { id: it };
  const id = it.id, wp = byId(CB.WEAPONS, id), ps = byId(CB.PASSIVES, id);
  const name = it.title || it.name || (wp && wp.name) || (ps && ps.name) || String(id), icon = it.icon || (wp ? 'w_' + id : ps ? 'i_' + id : 'coin_2');
  return { name, icon, txt: it.desc || '' };
}

/* ---- subir de nivel ---- */
function onLevelUp() { queuePanel(openLevelUp); }
function openLevelUp() {
  const r = CB.run; if (!r || r.over) { closePanel(); return; }
  luOpen = true; let ban = false;
  const cnt = (r.flags && r.flags.fourth) || (r.stats && r.stats.fourth) ? 4 : 3;
  let ch = CB.levelChoices ? CB.levelChoices(cnt) : [];
  if (!ch || !ch.length) { closePanel(); return; }
  const pn = h('div', 'lvp'); openPanel(pn, 'lvov'); const t0 = performance.now();
  function draw() {
    clear(pn);
    const cards = h('div', 'cards c' + ch.length);
    ch.forEach(c => {
      const card = h('div', 'card ui-hit' + (c.isNew ? ' nw' : '') + (ban ? ' banm' : '') + (c.kind === 'heal' || c.kind === 'coins' ? ' util' : ''));
      add(card, [h('div', 'cb', c.isNew ? 'NUEVO' : (c.kind === 'weapon' || c.kind === 'passive' ? 'Nv ' + (c.lvl || '') : ' ')), h('div', 'ci', ico(c.icon, 2)), h('div', 'ct', c.title), h('div', 'cd', c.desc || ''), c.evoHint ? h('div', 'ce', c.evoHint) : null]);
      card.addEventListener('pointerdown', ev => {
        ev.preventDefault(); if (performance.now() - t0 < 450) return;
        if (ban) { if (c.id && r.banned) r.banned[c.id] = true; r.banishes = Math.max(0, (r.banishes | 0) - 1); ban = false; sfx('crash'); ch = CB.levelChoices(cnt); if (!ch.length) { closePanel(); return; } draw(); return; }
        sfx('buy'); CB.applyChoice && CB.applyChoice(c); closePanel();
      });
      cards.appendChild(card);
    });
    const acts = h('div', 'acts'), rr = r.rerolls | 0, bb = r.banishes | 0, sk = r.skips | 0;
    add(acts, [
      btn([ico('u_reroll', 1), sp('', 'Relanzar ' + rr)], () => { if (rr < 1) return; r.rerolls = rr - 1; ch = CB.levelChoices(cnt); draw(); }, 'sm' + (rr < 1 ? ' off' : '')),
      btn([ico('u_banish', 1), sp('', ban ? 'Elige carta' : 'Desterrar ' + bb)], () => { if (bb < 1) return; ban = !ban; draw(); }, 'sm' + (bb < 1 ? ' off' : '') + (ban ? ' red' : '')),
      btn([ico('u_skip', 1), sp('', 'Saltar ' + sk)], () => { if (sk < 1) return; r.skips = sk - 1; closePanel(); CB.gainXp && CB.gainXp(Math.max(1, Math.round((r.xpNext || 10) * .3))); }, 'sm' + (sk < 1 ? ' off' : ''))
    ]);
    add(pn, [h('div', 'lv-t', [h('b', '', '¡NIVEL ' + (r.level | 0) + '!'), sp('dim', ban ? '  Toca la carta a desterrar' : '  Elige una mejora')]), cards, acts]);
    const left = 450 - (performance.now() - t0);
    if (left > 0) { cards.classList.add('wait'); setTimeout(() => cards.classList.remove('wait'), left); }
  }
  draw(); sfx('levelup');
}

/* ---- cofre ---- */
function onChest(tier) { queuePanel(() => openChestUI(tier)); }
function openChestUI(tier) {
  let res = null;
  try { res = CB.openChest ? CB.openChest(tier) : null; } catch (e) { res = null; }
  res = res || { items: [], coins: 0 };
  const items = (res.items || []).map(itemInfo).slice(0, 6); if (!items.length) items.push({ name: 'Botín', icon: 'coin_2', txt: '' });
  const pn = h('div', 'pnl chp'), reels = h('div', 'reels');
  const pool = CB.WEAPONS.map(w => 'w_' + w.id).concat(CB.PASSIVES.map(p => 'i_' + p.id));
  const rl = items.map(() => { const c = h('div', 'reel'), ic = h('div', 'rl-i'), nm = h('div', 'rl-n', '?'); add(c, [ic, nm]); reels.appendChild(c); return { c, ic, nm }; });
  const evoT = res.evolved ? h('div', 'evob', '¡EVOLUCIÓN!') : null;
  const coinsT = h('div', 'chcoins'), end = btn('RECOGER', () => { sfx('buy'); closePanel(); }, 'pri off');
  add(pn, [h('h2', '', tier && tier !== 1 && tier !== 'normal' ? 'COFRE DE ÉLITE' : 'COFRE'), reels, evoT, coinsT, end]); openPanel(pn, 'chov'); sfx('chest');
  let n = 0; const t0 = performance.now();
  const iv = setInterval(() => {
    const el = performance.now() - t0; n++;
    rl.forEach((o, i) => {
      const stopAt = 800 + i * 520;
      if (el < stopAt) { if (n % 2 === 0 || !o.shown) { clear(o.ic).appendChild(ico(pool[(Math.random() * pool.length) | 0], 1.5)); o.shown = 1; sfx('reel', { n: i }); } }
      else if (!o.done) { o.done = true; clear(o.ic).appendChild(ico(items[i].icon, 2)); o.nm.textContent = items[i].name; o.c.classList.add('fin'); sfx('pickup'); }
    });
    if (el > 800 + (rl.length - 1) * 520 + 300) {
      clearInterval(iv); end.classList.remove('off');
      if (res.coins) add(coinsT, [coinIco(1), '+' + fmt(Math.round(res.coins)) + ' monedas']);
      if (res.evolved) sfx('evolve');
    }
  }, 70);
}

/* ---- bendicion ---- */
function onBless(opts) { queuePanel(() => openBless(opts)); }
function openBless(opts) {
  const list = (opts || []).map(o => typeof o === 'string' ? (byId(CB.BLESSINGS, o) || { id: o, name: o }) : (o.stat ? o : Object.assign({}, byId(CB.BLESSINGS, o.id) || {}, o)));
  if (!list.length) { closePanel(); return; }
  const pn = h('div', 'pnl blp'), cards = h('div', 'cards c' + list.length), t0 = performance.now();
  list.forEach(b => {
    const c = h('div', 'card bless ui-hit', [h('div', 'cb', 'BENDICIÓN'), h('div', 'ci', ico('ev_santuario', 2)), h('div', 'ct', b.name), h('div', 'cd', b.stat ? statsText(b.stat) : (b.desc || ''))]);
    c.addEventListener('pointerdown', ev => { ev.preventDefault(); if (performance.now() - t0 < 400) return; sfx('unlock'); CB.events && CB.events.bless && CB.events.bless(b.id); closePanel(); });
    cards.appendChild(c);
  });
  add(pn, [h('h2', '', 'SANTUARIO'), h('div', 'dim', 'Elige una bendición para toda la partida'), cards]); openPanel(pn, 'chov'); sfx('event');
}

/* ---- mercader ---- */
function onMerchant(offers) { queuePanel(() => openMerchant(offers)); }
function openMerchant(offers) {
  const pn = h('div', 'pnl mcp'), list = h('div', 'mlist scroll'), top = h('div', 'mtop');
  function draw() {
    clear(list); clear(top); const cur = Math.floor((CB.run && CB.run.coins) || 0);
    add(top, [h('h2', '', 'MERCADER ERRANTE'), h('div', 'chip coins', [coinIco(1), sp('', fmt(cur))])]);
    (offers || []).forEach((o, i) => {
      const it = itemInfo(o), cost = Math.round(o.cost || o.price || 0), sold = !!o.sold, ok = cur >= cost && !sold;
      const bt = btn(sold ? 'AGOTADO' : costTag(cost, ok), () => {
        if (!ok) { sfx('error'); return; }
        const res = CB.events && CB.events.buy ? CB.events.buy(i) : true; if (res === false) { sfx('error'); return; }
        sfx('buy'); draw();
      }, 'sm' + (ok ? ' pri' : ' off'), { snd: null });
      list.appendChild(h('div', 'mrow' + (sold ? ' sold' : ''), [ico(it.icon, 1.5), h('div', 'mt', [h('b', '', it.name), h('div', 'dim', it.txt)]), bt]));
    });
    if (!(offers || []).length) list.appendChild(h('div', 'dim', 'El mercader no tiene nada que ofrecerte.'));
  }
  draw(); add(pn, [top, list, btn('CERRAR', () => closePanel(), 'sm')]); openPanel(pn, 'chov'); sfx('event');
}

/* ---- pausa ---- */
function openPause() {
  const r = CB.run; if (!r || r.over || endShown || H.pauseEl) return;
  pauseOn(); const pn = h('div', 'pnl psp'), L = h('div', 'ps-l scroll'), R = h('div', 'ps-r');
  const dm = r.dmgBy || {}; let mx = 1; for (const k in dm) mx = Math.max(mx, dm[k]);
  add(L, [h('div', 'sec', 'Armas')]);
  (r.weapons || []).forEach(w => { const d = byId(CB.WEAPONS, w.id), nm = w.evo ? d.evo.name : d.name; L.appendChild(h('div', 'pw', [ico('w_' + w.id + (w.evo ? '_evo' : ''), .75), h('div', 'pw-t', [h('b', '', nm + ' Nv' + (w.lvl | 0)), bar((dm[w.id] || 0) / mx, 'red')]), sp('dim', fmt(Math.round(dm[w.id] || 0)))])); });
  add(L, [h('div', 'sec', 'Pasivos')]); const pw = h('div', 'pp');
  (r.passives || []).forEach(p => { const d = byId(CB.PASSIVES, p.id); pw.appendChild(h('div', 'pps', [ico('i_' + p.id, .75), sp('', d.name + ' ' + p.lvl)])); }); L.appendChild(pw);
  const mode = byId(CB.MODES, r.mode), w = CB.WORLDS[r.worldIdx | 0];
  add(R, [h('b', 'dt-n', 'PAUSA'), h('div', 'dim', w.name + ' · ' + mode.name),
    h('div', 'pst', [['Tiempo', M.fmtTime(r.t)], ['Nivel', r.level | 0], ['Bajas', fmt(r.kills | 0)], ['Monedas', fmt(Math.floor(r.coins || 0))], ['Élites', r.eliteKills | 0], ['Jefes', r.bossKills | 0]].map(a => h('div', '', [sp('dim', a[0] + ' '), sp('', String(a[1]))]))),
    btn('CONTINUAR', () => closePause(), 'pri'),
    btn('Abandonar', () => { confirmBox('¿Abandonar la partida?', 'Cobrarás las monedas conseguidas hasta ahora.', 'Abandonar', () => { closePause(true); if (CB.endRun) CB.endRun(false); }, true); }, 'sm red')]);
  add(pn, [L, R]); H.pauseEl = openPanel(pn, 'chov'); curPanel = panelBusy ? curPanel : null; sfx('open');
}
function closePause(keep) {
  if (H.pauseEl) { H.pauseEl.remove(); H.pauseEl = null; }
  if (keep) H.pausedUI = false; else if (!panelBusy) pauseOff();
}

/* ---- fin de partida ---- */
function countUp(elm, to, ms, done, tick) {
  const t0 = performance.now(); to = Math.floor(to); let lastN = -1;
  (function f(now) {
    const k = Math.min(1, (now - t0) / ms), v = Math.round(to * (1 - Math.pow(1 - k, 2)));
    elm.textContent = fmt(v); if (tick && v !== lastN && k < 1) { lastN = v; sfx('tick', { n: Math.floor(k * 20) }); }
    if (k < 1) requestAnimationFrame(f); else { elm.textContent = fmt(to); done && done(); }
  })(t0);
}
function showEnd(run, won) {
  if (endShown) return; endShown = true; hudHide(); panelBusy = false; panelQ.length = 0; if (curPanel) { curPanel.remove(); curPanel = null; } closePause(true); pauseOff();
  if (!S().tutorial) { S().tutorial = true; M.save(); }
  CB.audio && CB.audio.layer(0); CB.music && CB.music(null);
  if (CB.input) { CB.input.dash = false; CB.input.car = false; }
  const sum = M.finishRun(run, won); if (!sum) { UI.showMenu(); return; }
  refreshCoins(); sfx(won ? 'win' : 'lose'); setTimeout(() => CB.music && !H.timer && CB.music('menu'), 2600);
  const ov = h('div', 'ov ui-hit endov ' + (won ? 'win' : 'lose')), pn = h('div', 'pnl endp');
  const title = h('h1', 'etitle', won ? '¡VICTORIA!' : 'HAS CAÍDO');
  const world = CB.WORLDS[sum.worldIdx];
  const L = h('div', 'en-l'), R = h('div', 'en-r scroll'), rows = h('div', 'erows');
  const stats = h('div', 'es', [['Tiempo', M.fmtTime(sum.time)], ['Bajas', fmt(sum.kills)], ['Nivel', sum.level], ['Jefes', sum.bossKills]].map(a => h('div', '', [sp('dim', a[0] + ' '), sp('', String(a[1]))])));
  add(L, [h('div', 'dim', world.name + ' · ' + byId(CB.MODES, sum.mode).name + ' · ' + byId(CB.DIFFS, sum.diff).name + ' (x' + (Math.round(sum.mult * 10) / 10) + ')'), stats, rows]);
  const total = h('div', 'etot', [coinIco(1.5), sp('tv', '0'), sp('dim', ' monedas')]);
  const steps = [];
  sum.parts.forEach(p => { if (p.v > 0) steps.push({ k: p.k, v: p.v }); });
  const rowEls = steps.map(s => { const r = h('div', 'erow'), v = sp('ev', ''); add(r, [sp('', s.k), v]); rows.appendChild(r); r.style.visibility = 'hidden'; return { r, v, s }; });
  add(L, total);
  const dm = sum.dmgBy, ids = Object.keys(dm).sort((a, b) => dm[b] - dm[a]).slice(0, 6), mxd = ids.length ? dm[ids[0]] : 1, rr = [];
  if (ids.length) { rr.push(h('div', 'sec', 'Daño por arma')); ids.forEach(id => { const d = byId(CB.WEAPONS, id); if (d) rr.push(h('div', 'pw', [ico('w_' + id, .75), h('div', 'pw-t', [h('b', '', d.name), bar(dm[id] / mxd, 'red')]), sp('dim', fmt(Math.round(dm[id])))])); }); }
  if (sum.records.length) { rr.push(h('div', 'sec', 'Récords')); sum.records.forEach(t => rr.push(h('div', 'gold', t))); }
  if (sum.unlocks.length) { rr.push(h('div', 'sec', '¡Desbloqueado!')); sum.unlocks.forEach(u => rr.push(h('div', 'unl', [u.icon ? ico(u.icon, 1) : ico('u_candado', 1), h('b', 'grn', (u.kind === 'world' ? 'Mundo: ' : u.kind === 'mode' ? 'Modo: ' : 'Dificultad: ') + u.name)]))); }
  if (sum.achievements.length) { rr.push(h('div', 'sec', 'Logros')); sum.achievements.forEach(a => rr.push(h('div', 'unl', [ico(a.icon, 1), h('b', 'gold', a.name), costTag(a.reward)]))); }
  if (sum.mastery) { const mi = M.masteryInfo(sum.mastery.char); rr.push(h('div', 'sec', 'Maestría de ' + byId(CB.CHARS, sum.mastery.char).name)); rr.push(h('div', '', [sp('', 'Nv ' + mi.lvl + '  '), sp('dim', '+' + fmt(sum.mastery.gain) + ' pts' + (sum.mastery.lvlAfter > sum.mastery.lvlBefore ? ' - ¡SUBE DE NIVEL!' : ''))])); rr.push(bar(mi.frac, 'cyan')); }
  add(R, rr);
  const acts = h('div', 'acts', [btn('REINTENTAR', () => { ov.remove(); UI.start(UI.lastCfg || { world: sum.world, worldIdx: sum.worldIdx, mode: sum.mode, diff: sum.diff, char: sum.char, car: S().car }); }, 'pri'), btn('HABILIDADES', () => { ov.remove(); UI.showMenu(); show('skills'); }, ''), btn('MENÚ', () => { ov.remove(); UI.showMenu(); }, '')]);
  acts.style.visibility = 'hidden';
  add(pn, [title, h('div', 'en-b', [L, R]), acts]); ov.appendChild(pn); root.appendChild(ov);
  let i = 0, skipped = false;
  const tv = total.querySelector('.tv');
  const finish = () => { rowEls.forEach(o => { o.r.style.visibility = 'visible'; o.v.textContent = o.s.mult ? 'x' + (Math.round(o.s.mult * 10) / 10) : '+' + fmt(o.s.v); }); tv.textContent = fmt(sum.coins); acts.style.visibility = 'visible'; };
  pn.addEventListener('pointerdown', () => { if (!skipped && acts.style.visibility === 'hidden') { skipped = true; finish(); } });
  (function nextRow() {
    if (skipped) return;
    if (i >= rowEls.length) { countUp(tv, sum.coins, 900, () => { sfx('buy'); acts.style.visibility = 'visible'; }, true); return; }
    const o = rowEls[i++]; o.r.style.visibility = 'visible';
    if (o.s.mult) { o.v.textContent = 'x' + (Math.round(o.s.mult * 10) / 10); sfx('click'); setTimeout(nextRow, 450); }
    else countUp(o.v, o.s.v, 420, () => { if (!skipped) o.v.textContent = '+' + o.v.textContent; setTimeout(nextRow, 120); }, true);
  })();
}

/* =====================================================================
   INICIO
   ===================================================================== */
UI.show = show; UI.back = back;
CB.back = function () {
  if (hud && hud.style.display === 'block' && !endShown) {
    const md = root.querySelector('.modal'); if (md) { md.remove(); return 'ok'; }
    if (H.pauseEl) { closePause(); return 'ok'; }
    if (panelBusy) return 'ok';
    openPause(); return 'ok';
  }
  const md = root.querySelector('.modal'); if (md) { md.remove(); return 'ok'; }
  if (endShown) { const e = root.querySelector('.endov'); if (e) { e.remove(); UI.showMenu(); return 'ok'; } endShown = false; }
  if (curScr && curScr !== 'menu') { sfx('back'); back(); return 'ok'; }
  return 'exit';
};
UI.showMenu = function () { endShown = false; hudHide(); if (CB.run && CB.run.over) CB.run = null; show('menu', 'reset'); };
UI.init = function () {
  if (UI.ready) return; UI.ready = true;
  root = document.getElementById('ui') || (function () { const d = document.createElement('div'); d.id = 'ui'; document.body.appendChild(d); return d; })();
  root.classList.add('uiroot'); scrWrap = h('div', 'scrs'); toastBox = h('div', 'toasts');
  bgInit(); root.appendChild(scrWrap); registerScreens(); hudBuild(); root.appendChild(toastBox);
  const inRun = () => hud && hud.style.display === 'block';
  if (CB.on) {
    CB.on('levelUp', () => { if (inRun()) onLevelUp(); });
    CB.on('chest', t => { if (inRun()) onChest(t); });
    CB.on('bless', o => { if (inRun()) onBless(o); });
    CB.on('merchant', o => { if (inRun()) onMerchant(o); });
    CB.on('runStart', () => { if (!inRun()) { hideScreens(); hudShow({ worldIdx: CB.run ? CB.run.worldIdx : 0 }); } });
    CB.on('runEnd', d => { const run = CB.run || H.run; if (!run) return; const won = d && typeof d === 'object' && d.won !== undefined ? d.won : (typeof d === 'boolean' ? d : !!run.won); setTimeout(() => showEnd(run, won), 0); });
    CB.on('toast', t => { if (t && !(t.icon && String(t.icon).indexOf('ev_') === 0 && inRun())) toast(t); });
    CB.on('bossSpawn', e => { if (inRun() && e && e.def) { bannerShow(e.def.name, e.mini ? '¡MINIJEFE!' : e.final ? '¡JEFE FINAL!' : '¡JEFE!', 'boss'); if (S().settings.vibr && navigator.vibrate) try { navigator.vibrate([60, 40, 90]); } catch (er) { } } });
    CB.on('unlock', t => { if (t) toast({ icon: t.icon || 'u_candado', title: '¡Desbloqueado!', txt: t.name || t.title || '' }); });
    const vib = pat => { if (S().settings.vibr && navigator.vibrate) try { navigator.vibrate(pat); } catch (e) { } };
    CB.on('carStart', () => vib([30, 30, 50])); CB.on('evolve', () => vib([40, 40, 40, 40, 90])); CB.on('bossDead', () => vib([80, 50, 160])); CB.on('levelUp', () => vib(20));
    CB.on('hurt', () => { if (S().settings.vibr && navigator.vibrate) try { navigator.vibrate(25); } catch (e) { } });
  }
  addEventListener('keydown', e => {
    if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') { if (inRun()) { H.pauseEl ? closePause() : openPause(); } else if (curScr && curScr !== 'menu') back(); }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden && inRun() && !endShown) openPause(); });
  const go = () => { if (!CB.run) show('menu', 'reset'); };
  if (document.fonts && document.fonts.load) document.fonts.load('18px PX').then(go, go); else go();
};
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => UI.init()); else UI.init();
})(window.CB);
