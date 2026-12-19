// Genera las capturas del README en docs/capturas (y los fotogramas del GIF en herramientas/tmp_gif).
// node --experimental-websocket herramientas/cdp.mjs herramientas/capturas.mjs 1200 540
import fs from 'node:fs';
const D = 'docs/capturas/';
export default async p => {
  await p.goto('www/index.html'); await p.wait(2500);
  const bot = async () => {
  await p.eval(`(()=>{ CB.save.tutorial=true; CB.meta.touch&&CB.meta.touch();
    // bot de demostracion: rodea a la horda manteniendo distancia
    window.demo=(seg,o)=>{o=o||{};const R=CB.run;CB.auto=true;R.hurtMul=o.hurt??.15;R.dmgMul=o.dmg||1;for(let i=0;i<seg*60&&!R.over;i++){if(i>seg*60-150)R.hurtMul=0;paso(i,o);if(i%60===0)CB.pause(false);CB.tick(1/60)}CB.auto=false};
    window.paso=(i,o)=>{const R=CB.run,P=R.p;let ax=0,ay=0;for(const e of R.enemies){const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy);if(d<130&&d>1){const w=(130-d)/130/d;ax+=dx*w;ay+=dy*w}}
      const s=o&&o.caza?-1:1;const t=R.t*.45;let x=ax*s*1.1+Math.cos(t),y=ay*s*1.1+Math.sin(t);const l=Math.hypot(x,y)||1;CB.input.x=x/l;CB.input.y=y/l};
    window.sinDestellos=()=>{for(const e of CB.run.enemies)e.flash=0;if(CB.run.boss)CB.run.boss.flash=0;CB.fx.flash('rgba(0,0,0,0)',.0001)};
    window.TICK=CB.tick;window.congela=v=>{CB.tick=v?()=>{}:TICK};
    window.nueva=(w,m,ch,car,armas)=>{congela(false);CB.startRun({world:CB.WORLDS[w].id,worldIdx:w,mode:m,diff:'normal',char:ch,car});for(const a of armas||[]){CB.weapons.add(a);for(let k=0;k<4;k++)CB.weapons.levelUp(a)}};
  })()`);
  };
  await bot();
  const limpia = `document.querySelectorAll('.h-banner').forEach(e=>e.classList.remove('on'));document.querySelectorAll('.toast').forEach(e=>e.remove());`;
  const foto = async n => { await p.eval(limpia + 'if(CB.run){congela(true);sinDestellos();CB.render()}'); await p.wait(60); await p.shot(D + n + '.png'); };
  const partida = async (n, w, ch, car, armas, seg, o) => { await p.eval(`document.querySelectorAll('.toast').forEach(e=>e.remove());nueva(${w},'historia','${ch}','${car}',${JSON.stringify(armas)});demo(${seg},${JSON.stringify(o || {})})`); await p.wait(120); await foto(n); await p.eval('CB.pause(true)'); };
  await foto('menu');
  await partida('carretera', 0, 'kai', 'buggy', ['mangual', 'escopeta'], 165, { dmg: .8 });
  await partida('bosque', 2, 'luna', 'pickup', ['orbe', 'bumeran', 'lanzallamas'], 290, { dmg: 3 });
  await partida('tundra', 4, 'nova', 'tesla', ['rayo', 'laser', 'chakram'], 280, { dmg: 8 });
  await partida('volcan', 6, 'dahlia', 'fuego', ['espadon', 'minigun', 'granada'], 280, { dmg: 22 });
  await partida('necropolis', 8, 'cero', 'tanque', ['bifilo', 'plasma', 'arpon'], 282, { dmg: 60 });
  // coche en marcha, atropellando
  await p.eval(`nueva(1,'historia','rex','muscle',['escopeta','latigo']);demo(150,{dmg:1.6});CB.cars.activate(true);CB.auto=true;for(let i=0;i<150;i++){paso(i,{caza:true});CB.tick(1/60)}CB.auto=false`); await p.wait(120); await foto('coche');
  // jefes
  for (const [n, w, ch, armas, dmg] of [['jefe_kaiju', 7, 'oso', ['minigun', 'disco', 'sonico'], 12], ['jefe_parca', 8, 'fang', ['chakram', 'orbe', 'crio'], 60], ['jefe_devorador', 0, 'kai', ['martillo', 'pistola'], 1]]) {
    await p.eval(`nueva(${w},'historia','${ch}','buggy',${JSON.stringify(armas)});demo(90,{dmg:${dmg}});(()=>{const B=CB.spawnBoss(${w},CB.run.p.x+150,CB.run.p.y-20);demo(7,{dmg:${dmg}*.3});B.x=CB.run.p.x+115;B.y=CB.run.p.y+45;B.flip=true;CB.run.hurtMul=0;CB.tick(1/60)})()`); await p.wait(120); await foto(n); await p.eval('CB.pause(true)');
  }
  // subir de nivel con la interfaz real
  await p.eval(`nueva(3,'historia','vera','buggy',['clavadora','arpon']);demo(120,{dmg:5});CB.auto=false;CB.gainXp(CB.run.xpNext-CB.run.xp+1);CB.tick(1/60)`); await p.wait(900); await foto('subir_nivel');
  // menus con una partida avanzada (copia temporal, no toca ninguna partida real)
  await p.goto('www/index.html'); await p.wait(2500);
  await p.eval(`(()=>{CB.meta.code('testadmin');CB.save.admin&&0;for(let k=0;k<160;k++)for(const n of CB.NODES)if(n.y<=3&&CB.meta.nodeLevel(n.id)<Math.min(n.max,9-n.y*2)&&CB.meta.canBuy(n.id))CB.meta.buyNode(n.id)})()`);
  await p.wait(6000);
  const abre = async (t, n) => { await p.eval(`(()=>{const e=[...document.querySelectorAll('#ui *')].filter(x=>x.offsetParent&&x.textContent.trim().toLowerCase().startsWith('${t}')).pop();const b=e.closest('.ui-hit,button')||e;for(const k of ['pointerdown','pointerup'])b.dispatchEvent(new PointerEvent(k,{bubbles:true,pointerId:1}));b.click()})()`); await p.wait(900); await p.eval(limpia); await p.shot(D + n + '.png'); await p.eval('CB.back()'); await p.wait(400); };
  await abre('habilidades', 'habilidades'); await abre('armer', 'armeria'); await abre('garaje', 'garaje'); await abre('personajes', 'personajes');
  // fotogramas del GIF
  fs.rmSync('herramientas/tmp_gif', { recursive: true, force: true }); fs.mkdirSync('herramientas/tmp_gif', { recursive: true });
  await bot();
  await p.eval(`nueva(2,'historia','kai','muscle',['katana','orbe','bumeran']);demo(150,{dmg:2.5});congela(true);CB.auto=true`);
  for (let f = 0; f < 84; f++) {
    await p.eval(`(()=>{CB.auto=true;CB.run.hurtMul=0;if(${f}===34)CB.cars.activate(true);for(let i=0;i<5;i++){paso(i,{caza:${f}>=34});CB.pause(false);TICK(1/60)}${limpia}CB.render()})()`);
    await p.shot('herramientas/tmp_gif/' + String(f).padStart(3, '0') + '.png');
  }
};
