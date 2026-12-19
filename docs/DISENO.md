# CAR BLADE: HORDA — diseño técnico

Survivor-like (tipo Vampire Survivors) en **pixel art**, móvil apaisado, Android WebView. Te mueves con un joystick, las armas atacan solas, subes de nivel y eliges mejoras, y la seña de identidad: **llenas el turbo matando y te subes a tu coche de combate** para arrasar.

## Bucle
Partida de 12 min por mundo → jefe final → monedas → árboles de habilidades, armería/forja, garaje, personajes → siguiente mundo. 10 mundos, 8 modos, 3 dificultades. **Objetivo: ~10 h hasta vencer al jefe 10** (mundo *n* superado hacia la hora *n*).

Mecánicas: 6 armas + 6 pasivos por partida; evoluciones (arma a nivel 8 + su pasivo → cofre de élite/jefe); esquiva con recarga; turbo→coche (invulnerable, atropella, habilidad propia); combo de bajas (>50, >100… da monedas); élites con cofre; mini-jefes en 3/6/9 min; 12 eventos especiales cada ~75 s; bendiciones; elementos (fuego=quema, hielo=ralentiza, rayo=aturde/salta, veneno=acumula); relanzar/desterrar/saltar.

Código en Ajustes: **`testadmin`** (sin distinguir mayúsculas/espacios) → `save.admin=true`: monedas infinitas (se muestran como ∞, comprar no resta) y TODO desbloqueado (mundos, modos, dificultades, personajes, armas, coches). Volver a meterlo no lo desactiva; hay un botón para desactivarlo.

## Estructura
```
www/index.html  css/ui.css  js/*.js  img/*.png        <- el juego (scripts clásicos, NADA de módulos ni fetch: corre en file://)
arte/forge.py pixelize.py modelos/*.py  raw/ sprites/  <- taller de pixel art (Blender)
herramientas/cdp.mjs                                   <- probar en Chrome headless
```
Orden de carga: data, atlas(generado), core, audio, meta, world, enemies, weapons, cars, events, modes, ui, main. Cada archivo: `(function(CB){ ... })(window.CB)`. Cada módulo usa a los demás solo a través de la API de abajo (`CB.x && CB.x()`).

En Android las imágenes file:// "manchan" el canvas: **prohibido getImageData/toDataURL/WebGL con texturas/fetch**. drawImage y globalCompositeOperation sí.

Rendimiento: móvil gama media a 60 fps con 230 enemigos + 300 proyectiles + 400 partículas. Canvas 2D interno de baja resolución, pools, arrays reutilizados, rejilla espacial. Nada de shadowBlur, filter, ni crear objetos por frame en bucles calientes. Nada de texto en canvas con fuentes web por enemigo: los números de daño usan el atlas de dígitos (`n_0..n_9`) o un canvas cacheado.

## Render
- Canvas interno: alto fijo `CB.VH=270` px lógicos, ancho `CB.VW=round(270*aspecto)`; se escala por CSS con `image-rendering:pixelated`. Coordenadas del mundo = px lógicos. 1 humano ≈ 38 px.
- `CB.cam {x,y,shake}` centro de cámara. Orden: fondo → deco → sombras → (recogibles) → entidades ordenadas por y (obstáculos, enemigos, jugador, coche) → proyectiles → partículas → números → ambiente/oscuridad. El HUD es DOM (ui.js) encima del canvas.
- **Atlas**: `js/atlas.js` (lo genera `arte/empaquetar.py`) define
  `CB.ATLAS={img:['img/atlas0.png',...], wh:[[2048,2048],...], f:{ 'e_zombi_00':[pag,x,y,w,h,ax,ay], ...}, n:{ 'e_zombi':6, ...}}` (ax,ay = anclaje dentro del recorte).
- `CB.draw(ctx,name,frame,x,y,o)` (core.js): dibuja `name_FF` con el anclaje en x,y. `o={flip,rot,sx,sy,alpha,white}`; `white` = silueta blanca (destello de golpe) usando una copia blanqueada del atlas creada al cargar con globalCompositeOperation. Si el sprite no existe, dibuja un rombo de color estable por nombre (para poder trabajar sin el arte) y no falla. `CB.has(name)`.
- Fondo de mundo: `img/bg_<mundo>.png` 512×512 repetible, dibujado alineado a la cámara.

## Nombres de sprites (todos con sufijo `_00`, `_01`…)
| qué | nombre | frames |
|---|---|---|
| personaje | `c_<id>_idle`, `c_<id>_run` | 4, 6 |
| retrato | `cp_<id>` 48×48 busto | 1 |
| enemigo | `e_<id>` | 6 |
| jefe | `b_<id>`, `b_<id>_atk` | 6, 4 |
| coche | `car_<id>` | 24 direcciones, horario desde +X |
| arma icono / evolución | `w_<id>`, `w_<id>_evo` 40×40 | 1 |
| arma en mano (perfil hacia +X, anclaje en la empuñadura) | `h_<id>` | 1 |
| proyectiles | `p_bala p_perdigon p_virote p_cuchillo p_hacha p_chakram p_granada p_mina p_misil p_orbe p_plasma p_llama(4) p_dron(4) p_bolapinchos p_eslabon p_alma(4) p_medialuna p_sierra p_rayo` (apuntan a +X) | 1 salvo () |
| disparos enemigos | `s_veneno s_espora s_hielo s_bala s_fuego s_laser s_vacio s_jefe` | 2 |
| efectos | `x_explosion(8) x_humo(6) x_tajo(5) x_impacto(4) x_anillo(6) x_fuego(6) x_chispa(4) x_hielo(4) x_veneno(4) x_rayo(4) x_curar(6) x_nivel(8) x_portal(6) x_polvo(4) x_grieta(4) x_muerte(6)` | () |
| monedas | `coin_1` bronce, `coin_2` plata, `coin_3` oro, `coin_4` diamante | 6 (giro) |
| gemas xp | `gem_1` azul, `gem_2` verde, `gem_3` roja | 4 |
| recogibles | `k_botiquin k_iman k_bomba k_bidon k_cofre(2: cerrado/abierto) k_cofre_oro(2) k_caja` | 1 salvo () |
| objetos de evento | `z_mercader(4) z_santuario(4) z_aro(4) z_portal(6) z_meteoro(4) z_reactor(4) z_cofre_maldito(4)` | () |
| pasivos / árbol / modos / eventos / interfaz | `i_<id>`, `t_*` (los de data.js), `m_*`, `ev_*`, `u_*` 24×24 | 1 |
| dígitos | `n_0..n_9 n_crit` | 1 |
| mundo | `o_<mundo>_0..5`, `d_<mundo>_0..7` | 1 |

Los iconos de la interfaz DOM se muestran con `CB.icon(name, escala)` → `HTMLElement` (div con background del atlas, pixelado).

## Estado de partida `CB.run` (null si no hay)
```
{ t, dt, world, worldIdx, mode, diff, char, carDef, seed, paused, over, won, timeScale,
  p:{x,y,vx,vy,fx,fy(última dirección),r:8,hp,flip,moving,iframes,dash:{cd,t},shieldT},
  stats (finales), flags, weapons:[{id,def,lvl,evo,cd,...}], passives:[{id,lvl}], blessings:[], banned:{},
  level,xp,xpNext,pendingLevels, rerolls,banishes,skips, coins(float ya con bonus), kills,eliteKills,bossKills, dmgBy:{arma:total},
  enemies:[], shots:[](jugador), eshots:[], picks:[], fx:[], boss:null|enemigo,
  combo:{n,t}, car:{active,x,y,a,v,t,max,charge 0..1, ext}, event:null|{id,t,dur,...}, nextEvent }
```
Enemigo: `{id,def,x,y,vx,vy,r,hp,maxHp,dmg,speed,elite,boss,dead,flip,anim,flash,kx,ky,st:{burn,slow,stun,poison},xp,scale}`.

## API entre módulos
**core.js** `CB.on(evt,fn)`, `CB.emit(evt,data)`; `CB.rnd(a,b)`, `CB.pick(arr)`, `CB.clamp`, `CB.TAU`; `CB.input{x,y,car,dash}` (joystick flotante en cualquier punto + WASD, espacio=esquiva, E=coche); `CB.draw/has/icon`; `CB.loadAssets(cb)`; `CB.startRun({world,mode,diff,char,car})`, `CB.endRun(won)`, `CB.tick(dt)` (lógica pura, sin render ni DOM: sirve para simular), `CB.render()`, `CB.pause(b)`; `CB.query(x,y,r)`→array reutilizado de enemigos; `CB.nearest(x,y,r,exceptSet)`; `CB.hitEnemy(e,dmg,{src,crit,kb,kx,ky,elem,noNum})` (aplica stats de daño, élite/jefe, crítico, elemento, robo de vida, estadística dmgBy; devuelve daño); `CB.killEnemy`; `CB.hurtPlayer(d,src)`; `CB.heal(v)`; `CB.explode(x,y,r,dmg,{src,kb,elem,enemy})`; `CB.gainXp(v)`; `CB.addCoins(v,x,y)`; `CB.drop(type,x,y,val)`; efectos `CB.fx.sprite(name,x,y,o)`, `.burst(x,y,color,n,speed)`, `.text(x,y,str,color)`, `.num(x,y,n,crit)`, `.ring(x,y,r,color)`, `.shake(p)`, `.flash(color,t)`, `.beam(x1,y1,x2,y2,color,w,t)`, `.bolt(...)`(rayo en zigzag).
**world.js** `CB.world.init(run)`, `.drawGround(ctx)`, `.collectDrawables(list)`, `.collide(ent,r)`(empuja fuera de obstáculos; mundo infinito por trozos deterministas con semilla), `.ambient(ctx)`.
**enemies.js** `CB.spawnEnemy(id,x,y,{elite,hpMul,scale})`, `CB.spawnRing/Wave`, `CB.spawnBoss(idx,x,y)`, `CB.director.update(dt)`, `CB.enemies.update(dt)`, `.draw(ctx,e)`, disparos enemigos, patrones de jefe (siempre avisados con marca en el suelo ≥0.6 s).
**weapons.js** `CB.weapons.add(id)`, `.levelUp(id)`, `.evolve(id)`, `.canEvolve()`→ids, `.update(dt)`, `.drawUnder/drawOver(ctx)`, `CB.passives.add(id)`, `CB.recalc()` (stats = meta + pasivos + bendiciones + perk×nivel + lastStand…), `CB.levelChoices(n)`→`[{kind:'weapon'|'passive'|'heal'|'coins',id,lvl,title,desc,icon,isNew,evoHint}]`, `CB.applyChoice(c)`, `CB.openChest(tier)`→`{items:[...],coins,evolved}`.
**cars.js** `CB.cars.activate(free)`, `.deactivate()`, `.update(dt)`, `.draw(ctx)`, `CB.cars.addCharge(v)`.
**events.js** `CB.events.start(id)`, `.update(dt)`, `.draw(ctx,capa 'under'|'over')`, `CB.events.buy(i)` mercader, `.bless(id)`.
**modes.js** `CB.modes[id]={start(run),update(dt),draw?(ctx),hud?()→{txt,val 0..1},onKill?}`; victoria/derrota.
**meta.js** `CB.save` (localStorage `cbh_save_v1`, try/catch, autoguardado, migrable), `CB.meta.stats(charId)`→{stats,flags}, `.nodeLevel/.canBuy/.buyNode`, `.forgeLevel/.buyForge`, `.garageLevel/.buyGarage`, `.buy('char'|'weapon'|'car',id)`, `.isUnlocked(kind,id)`, `.worldsCleared()`, `.finishRun(run,won)`→resumen{coins,records,unlocks,achievements,mastery}, `.code(str)`, `.achievements`, `.spend/earn`, `.reset()`.
**audio.js** `CB.sfx(name,o)`, `CB.music(name|null)`; todo sintetizado con WebAudio; volumen de ajustes.
**ui.js** pantallas DOM. **main.js** arranque y bucle.

Eventos del bus: `runStart runEnd kill(e) hurt levelUp(n) chest(tier) evolve(id) coin carStart carEnd eventStart(ev) eventEnd bossSpawn(e) bossDead(e) bless(opciones) merchant(ofertas) unlock(x) toast({icon,title,txt}) achievement(a)`.
La UI escucha `levelUp`, `chest`, `bless`, `merchant` → pausa, muestra panel, aplica elección y reanuda. Si no hay UI (simulación), `CB.auto=true` hace que core elija solo.

## Estética
Pixel art nítido, contorno oscuro `#14101c`, luz arriba-izquierda, sombras violáceas, colores con carácter. UI: paneles de metal oscuro remachado (`#191622`, `#2a2536`, borde `#4a4258`), acento naranja óxido `#e8762c`, oro `#f6c945`, sangre `#d8383a`, cian `#4fd1d9`. Fuente de píxel propia. Nada de emojis en la interfaz: siempre sprites. Todo el texto en español de España con tildes.
