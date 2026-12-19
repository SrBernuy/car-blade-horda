// Prueba final: cada modo x mundo, personaje, coche y arma; codigo testadmin por la interfaz y persistencia.
export default async p=>{
 await p.goto('www/index.html'); await p.wait(2500);
 const r=await p.eval(`(async()=>{
  const out=[]; CB.auto=true; CB.meta.code(' TestAdmin '); out.push('admin '+CB.save.admin+' modos '+CB.MODES.every(m=>CB.meta.isUnlocked('mode',m.id))+' mundos '+CB.WORLDS.every((w,i)=>CB.meta.isUnlocked('world',w.id)||CB.meta.isUnlocked('world',i))+' armas '+CB.WEAPONS.every(w=>CB.meta.isUnlocked('weapon',w.id))+' coches '+CB.CARS.every(w=>CB.meta.isUnlocked('car',w.id))+' chars '+CB.CHARS.every(w=>CB.meta.isUnlocked('char',w.id))+' difs '+CB.DIFFS.every(w=>CB.meta.isUnlocked('diff',w.id)));
  let n=0,fail=0,bosses=new Set(),evs=new Set(); CB.on('bossSpawn',e=>bosses.add(e.def.id)); CB.on('eventStart',e=>evs.add(e.id));
  for(let mi=0;mi<CB.MODES.length;mi++)for(let w=0;w<10;w++){
   const m=CB.MODES[mi].id, ch=CB.CHARS[n%10].id, car=CB.CARS[n%8].id; n++;
   try{ CB.startRun({world:CB.WORLDS[w].id,worldIdx:w,mode:m,diff:'normal',char:ch,car}); const R=CB.run; R.hurtMul=m==='cristal'?0:.02; R.dmgMul=40+w*60;
    for(let k=0;k<3;k++){const x=CB.WEAPONS[(n*3+k)%39].id; try{CB.weapons.add(x)}catch(e){}}
    let bad=null; for(let i=0;i<30*780&&!R.over;i++){ CB.input.x=Math.cos(i/90);CB.input.y=Math.sin(i/90); if(i%900===0&&m!=='carrera')CB.cars.activate(true); if(i%120===0)CB.pause(false); CB.tick(1/30); if(i%400===0){ if(!isFinite(R.p.x+R.p.hp+R.coins+R.xp))bad='NaN'; if(i%4000===0)CB.render(); } if(bad)break; }
    if(bad){fail++;out.push(m+w+' '+bad)} if(w===0||bad) out.push(m+' m'+w+' t='+Math.round(R.t)+' nv'+R.level+' bajas '+R.kills+' monedas '+Math.round(R.coins)+' over '+R.over+' won '+R.won+' jefes '+R.bossKills);
    if(!R.over)CB.endRun(false);
   }catch(e){fail++;out.push('FALLO '+m+' '+w+' '+(e.stack||e).toString().slice(0,200))}
  }
  out.push('partidas '+n+' fallos '+fail+' jefes vistos '+bosses.size+' eventos '+evs.size); return out; })()`);
 console.log(r.join('\n'));
 await p.goto('www/index.html'); await p.wait(2000); console.log('tras recargar admin=',await p.eval('CB.save.admin'));
}
