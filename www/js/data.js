/* Car Blade: Horda · © 2026 SrBernuy (github.com/SrBernuy) · PolyForm Noncommercial 1.0.0, ver LICENSE */
/* DATOS DEL JUEGO - fuente unica de verdad. Todo id aqui es tambien el nombre de su sprite. */
window.CB = window.CB || {};
(function (CB) {
CB.VERSION = '2.0';
/* ---------- ESTADISTICAS: todo aditivo; 0.10 = +10% salvo STAT_FLAT (numeros) ---------- */
CB.STATS = { maxHp:'Vida', regen:'Regeneración/s', armor:'Armadura', speed:'Velocidad', dmg:'Daño', area:'Área', haste:'Cadencia', projSpeed:'Vel. proyectil', duration:'Duración', amount:'Proyectiles', crit:'Prob. crítico', critDmg:'Daño crítico', pickup:'Imán', luck:'Suerte', xp:'Experiencia', coins:'Monedas', lifesteal:'Robo de vida', dodge:'Esquivar', thorns:'Espinas', bossDmg:'Daño a jefes', eliteDmg:'Daño a élites', carGain:'Carga de turbo', carDur:'Duración coche', carDmg:'Daño del coche', revives:'Resurrecciones', rerolls:'Relanzar', banishes:'Desterrar', skips:'Saltar', startLevel:'Nivel inicial', dashCd:'Recarga de esquiva', curse:'Maldición' };
CB.STAT_FLAT = { maxHp:1, regen:1, armor:1, amount:1, revives:1, rerolls:1, banishes:1, skips:1, startLevel:1, thorns:1 };
CB.BASE_STATS = { maxHp:100, regen:0.2, armor:0, speed:0, dmg:0, area:0, haste:0, projSpeed:0, duration:0, amount:0, crit:0.05, critDmg:0.5, pickup:0, luck:0, xp:0, coins:0, lifesteal:0, dodge:0, thorns:0, bossDmg:0, eliteDmg:0, carGain:0, carDur:0, carDmg:0, revives:0, rerolls:0, banishes:0, skips:0, startLevel:0, dashCd:0, curse:0 };

/* ---------- PERSONAJES  sprite c_<id>_idle (4f) c_<id>_run (6f). perkStat se aplica por nivel de partida ---------- */
CB.CHARS = [
 {id:'kai',   name:'Kai',     title:'Samurái de Carretera', weapon:'katana',   stats:{dmg:.10,speed:.05}, perk:'+1% de daño cada 2 niveles', perkStat:{dmg:.005}, cost:0, look:'joven, chaqueta roja de motero, bandana blanca, coleta negra'},
 {id:'vera',  name:'Vera',    title:'Mercenaria',           weapon:'pistola',  stats:{crit:.08,haste:.05}, perk:'+1% crítico cada 3 niveles', perkStat:{crit:.0033}, cost:400, look:'pelo corto rubio, gabardina verde militar, gafas de aviador'},
 {id:'bruno', name:'Bruno',   title:'Herrero Demoledor',    weapon:'martillo', stats:{maxHp:40,armor:1,speed:-.08}, perk:'+4 de vida por nivel', perkStat:{maxHp:4}, cost:1200, look:'corpulento, barba pelirroja, delantal de cuero, brazos enormes'},
 {id:'luna',  name:'Luna',    title:'Cazadora Nocturna',    weapon:'ballesta', stats:{projSpeed:.2,pickup:.25}, perk:'+1% cadencia cada 2 niveles', perkStat:{haste:.005}, cost:2500, look:'capucha morada, pelo plateado, capa corta'},
 {id:'rex',   name:'Rex',     title:'Piloto Kamikaze',      weapon:'escopeta', stats:{carGain:.4,carDur:.25}, perk:'+1% daño del coche por nivel', perkStat:{carDmg:.01}, cost:5000, look:'mono de piloto naranja, casco blanco con visera azul'},
 {id:'nova',  name:'Nova',    title:'Ingeniera',            weapon:'drones',   stats:{duration:.2,area:.1}, perk:'+1% área cada 2 niveles', perkStat:{area:.005}, cost:9000, look:'pelo rosa, mono cian, mochila tecnológica, gafas VR'},
 {id:'fang',  name:'Fang',    title:'Monje del Filo',       weapon:'chakram',  stats:{dodge:.1,speed:.15}, perk:'+0.5% esquivar cada 2 niveles', perkStat:{dodge:.0025}, cost:18000, look:'calvo, túnica amarilla y naranja, collar de cuentas'},
 {id:'dahlia',name:'Dahlia',  title:'Bruja de la Tormenta', weapon:'rayo',     stats:{area:.15,maxHp:-20,dmg:.2}, perk:'+1% de daño por nivel', perkStat:{dmg:.01}, cost:35000, look:'sombrero de bruja azul, vestido oscuro, ojos brillantes cian'},
 {id:'oso',   name:'Oso',     title:'Artillero Pesado',     weapon:'minigun',  stats:{amount:1,speed:-.15,maxHp:60}, perk:'+0.25 armadura por nivel', perkStat:{armor:.25}, cost:70000, look:'enorme, casco militar, cinturones de balas, puro'},
 {id:'cero',  name:'Cero',    title:'Androide Prohibido',   weapon:'plasma',   stats:{haste:.2,amount:1,regen:-.2}, perk:'+1% a todo cada 3 niveles', perkStat:{dmg:.0033,haste:.0033,area:.0033}, cost:150000, look:'androide blanco y negro, un solo ojo rojo, bufanda roja'}
];

/* ---------- ARMAS  sprites w_<id> / w_<id>_evo (icono) y h_<id> (en mano) ----------
 tipo: melee|fuego(arma de fuego)|explosivo|arcano|tech
 dmg base, cd s, amount proyectiles/golpes, speed px/s, dur s, area radio px (o mult si <5), pierce enemigos extra, kb empuje, elem: fuego|hielo|rayo|veneno|null
 lv: mejoras de nivel 2..8  [clave, valor, texto]: dmg/cd/area/speed/dur son multiplicadores aditivos sobre la base; amount/pierce numeros.
 cost = monedas para desbloquearla en la Armeria (0 = de inicio). El arma inicial de un personaje siempre funciona con el aunque no este comprada. */
const L=(...a)=>a;
CB.WEAPONS = [
 {id:'katana',  tipo:'melee',name:'Katana',        desc:'Tajo amplio delante y detrás.', dmg:14, cd:1.15, amount:1, area:52, dur:.18, kb:60, elem:null, cost:0,
  lv:L(['amount',1,'+1 tajo detrás'],['dmg',.25,'+25% daño'],['area',.2,'+20% área'],['dmg',.3,'+30% daño'],['cd',-.15,'-15% recarga'],['area',.2,'+20% área'],['dmg',.4,'+40% daño']),
  evo:{name:'Muramasa',passive:'vampiro',desc:'Tajos carmesí de área enorme que roban vida.'}},
 {id:'pistola', tipo:'fuego',name:'Pistola',       desc:'Dispara al enemigo más cercano.', dmg:11, cd:.75, amount:1, speed:330, pierce:0, dur:1.2, kb:30, elem:null, cost:0,
  lv:L(['cd',-.12,'-12% recarga'],['dmg',.25,'+25% daño'],['amount',1,'+1 bala'],['pierce',1,'+1 perforación'],['dmg',.3,'+30% daño'],['amount',1,'+1 bala'],['cd',-.2,'-20% recarga']),
  evo:{name:'Gemelas Neón',passive:'gatillo',desc:'Dos pistolas sin recarga que rebotan entre enemigos.'}},
 {id:'cuchillos',tipo:'melee',name:'Cuchillos',    desc:'Ráfaga de cuchillos hacia donde miras.', dmg:8, cd:.85, amount:2, speed:360, pierce:0, dur:1, kb:15, elem:null, cost:0,
  lv:L(['amount',1,'+1 cuchillo'],['dmg',.25,'+25% daño'],['amount',1,'+1 cuchillo'],['pierce',1,'+1 perforación'],['dmg',.3,'+30% daño'],['amount',2,'+2 cuchillos'],['cd',-.2,'-20% recarga']),
  evo:{name:'Mil Cuchillas',passive:'resorte',desc:'Flujo incesante de acero.'}},
 {id:'escopeta',tipo:'fuego',name:'Escopeta',      desc:'Cono de perdigones demoledor a corta distancia.', dmg:7, cd:1.5, amount:5, speed:300, pierce:0, dur:.38, kb:120, elem:null, cost:0,
  lv:L(['amount',1,'+1 perdigón'],['dmg',.25,'+25% daño'],['cd',-.15,'-15% recarga'],['amount',2,'+2 perdigones'],['pierce',1,'+1 perforación'],['dmg',.3,'+30% daño'],['amount',2,'+2 perdigones']),
  evo:{name:'Dragón de Plomo',passive:'filo',desc:'Aliento de plomo ardiente que incendia todo.'}},
 {id:'granada', tipo:'explosivo',name:'Granadas',  desc:'Lanza explosivos al grupo más denso.', dmg:20, cd:2.2, amount:1, area:38, dur:.7, kb:140, elem:null, cost:0,
  lv:L(['area',.2,'+20% área'],['dmg',.3,'+30% daño'],['amount',1,'+1 granada'],['cd',-.15,'-15% recarga'],['area',.2,'+20% área'],['dmg',.35,'+35% daño'],['amount',1,'+1 granada']),
  evo:{name:'Racimo Infernal',passive:'polvora',desc:'Cada granada suelta cinco más.'}},
 {id:'aura',    tipo:'tech',name:'Campo de Sierras',desc:'Cuchillas giran pegadas a ti y trituran lo que toca.', dmg:5, cd:.45, amount:1, area:36, kb:25, elem:null, cost:0,
  lv:L(['area',.15,'+15% área'],['dmg',.3,'+30% daño'],['area',.15,'+15% área'],['cd',-.12,'-12% recarga'],['dmg',.35,'+35% daño'],['area',.2,'+20% área'],['dmg',.4,'+40% daño']),
  evo:{name:'Picadora Humana',passive:'corazon',desc:'Absorbe enemigos hacia las cuchillas y te cura.'}},
 {id:'dagas',   tipo:'melee',name:'Dagas Gemelas', desc:'Puñaladas rapidísimas al más cercano. Mucho crítico.', dmg:9, cd:.5, amount:2, area:40, dur:.1, kb:10, elem:null, cost:350,
  lv:L(['dmg',.25,'+25% daño'],['amount',1,'+1 puñalada'],['area',.2,'+20% alcance'],['dmg',.3,'+30% daño'],['cd',-.15,'-15% recarga'],['amount',1,'+1 puñalada'],['dmg',.4,'+40% daño']),
  evo:{name:'Colmillos de Víbora',passive:'lente',desc:'Siempre critican e inyectan veneno.'}},
 {id:'hacha',   tipo:'melee',name:'Hachas',        desc:'Vuelan en arco y perforan.', dmg:22, cd:1.7, amount:1, speed:230, pierce:3, dur:1.6, kb:50, elem:null, cost:600,
  lv:L(['amount',1,'+1 hacha'],['dmg',.25,'+25% daño'],['pierce',2,'+2 perforación'],['amount',1,'+1 hacha'],['dmg',.3,'+30% daño'],['area',.25,'+25% tamaño'],['amount',1,'+1 hacha']),
  evo:{name:'Verdugo',passive:'corona',desc:'Hachas gigantes en espiral que lo atraviesan todo.'}},
 {id:'ballesta',tipo:'fuego',name:'Ballesta',      desc:'Virotes que atraviesan filas enteras.', dmg:18, cd:1.3, amount:1, speed:420, pierce:4, dur:1.1, kb:40, elem:null, cost:900,
  lv:L(['dmg',.25,'+25% daño'],['amount',1,'+1 virote'],['pierce',2,'+2 perforación'],['cd',-.15,'-15% recarga'],['dmg',.3,'+30% daño'],['amount',1,'+1 virote'],['dmg',.4,'+40% daño']),
  evo:{name:'Lluvia Negra',passive:'lente',desc:'Virotes que caen del cielo sobre los más fuertes.'}},
 {id:'martillo',tipo:'melee',name:'Martillo',      desc:'Golpe al suelo con onda expansiva.', dmg:26, cd:2.1, amount:1, area:58, kb:200, elem:null, cost:1400,
  lv:L(['area',.15,'+15% área'],['dmg',.3,'+30% daño'],['cd',-.12,'-12% recarga'],['area',.2,'+20% área'],['dmg',.35,'+35% daño'],['amount',1,'+1 onda'],['dmg',.4,'+40% daño']),
  evo:{name:'Mjölnir',passive:'placa',desc:'Cada golpe invoca una corona de rayos.'}},
 {id:'bumeran', tipo:'melee',name:'Bumerán Triple',desc:'Traza una elipse enorme y vuelve a tu mano.', dmg:12, cd:1.9, amount:1, speed:250, pierce:99, dur:1.8, area:70, kb:35, elem:null, cost:1700,
  lv:L(['dmg',.25,'+25% daño'],['area',.2,'+20% recorrido'],['amount',1,'+1 bumerán'],['dmg',.3,'+30% daño'],['cd',-.15,'-15% recarga'],['amount',1,'+1 bumerán'],['dmg',.4,'+40% daño']),
  evo:{name:'Hélice Solar',passive:'resorte',desc:'Cinco aspas doradas que trazan una flor de fuego.'}},
 {id:'chakram', tipo:'melee',name:'Chakram',       desc:'Va y vuelve cortando todo.', dmg:13, cd:1.6, amount:1, speed:260, pierce:99, dur:1.5, kb:20, elem:null, cost:2000,
  lv:L(['dmg',.25,'+25% daño'],['amount',1,'+1 chakram'],['speed',.2,'+20% velocidad'],['dmg',.3,'+30% daño'],['amount',1,'+1 chakram'],['area',.3,'+30% tamaño'],['dmg',.4,'+40% daño']),
  evo:{name:'Sierra Eterna',passive:'reloj',desc:'Sierras que persiguen sin volver jamás.'}},
 {id:'mangual', tipo:'melee',name:'Mangual',       desc:'Bola con pinchos que gira sin parar atada a su cadena.', dmg:15, cd:3, amount:1, area:60, speed:4.2, dur:2.2, kb:110, elem:null, cost:2800,
  lv:L(['dmg',.25,'+25% daño'],['dur',.2,'+20% duración'],['area',.2,'+20% cadena'],['dmg',.3,'+30% daño'],['amount',1,'+1 bola'],['cd',-.15,'-15% recarga'],['dmg',.4,'+40% daño']),
  evo:{name:'Lucero del Alba',passive:'placa',desc:'Tres bolas ardientes que nunca se detienen.'}},
 {id:'subfusil',tipo:'fuego',name:'Subfusil',      desc:'Lluvia de balas con dispersión.', dmg:6, cd:.16, amount:1, speed:380, pierce:0, dur:.8, kb:10, elem:null, cost:3500,
  lv:L(['dmg',.25,'+25% daño'],['cd',-.12,'-12% recarga'],['pierce',1,'+1 perforación'],['dmg',.3,'+30% daño'],['cd',-.15,'-15% recarga'],['amount',1,'+1 bala'],['dmg',.4,'+40% daño']),
  evo:{name:'Tormenta P-90',passive:'municion',desc:'Dispara en todas direcciones a la vez.'}},
 {id:'latigo',  tipo:'melee',name:'Látigo de Cadena',desc:'Latigazo larguísimo a izquierda y derecha.', dmg:17, cd:1.25, amount:1, area:104, dur:.2, kb:70, elem:null, cost:4200,
  lv:L(['amount',1,'+1 latigazo detrás'],['dmg',.25,'+25% daño'],['area',.15,'+15% alcance'],['dmg',.3,'+30% daño'],['cd',-.15,'-15% recarga'],['amount',1,'+1 latigazo'],['dmg',.4,'+40% daño']),
  evo:{name:'Látigo Relámpago',passive:'gatillo',desc:'Electrocuta y salta a los enemigos cercanos.'}},
 {id:'lanza',   tipo:'melee',name:'Lanza',         desc:'Estocadas largas hacia donde avanzas.', dmg:20, cd:1.2, amount:1, area:78, dur:.16, kb:90, elem:null, cost:5000,
  lv:L(['dmg',.25,'+25% daño'],['area',.2,'+20% alcance'],['amount',1,'+1 estocada'],['cd',-.15,'-15% recarga'],['dmg',.3,'+30% daño'],['amount',1,'+1 estocada'],['dmg',.4,'+40% daño']),
  evo:{name:'Tridente Abisal',passive:'botas',desc:'Estocadas triples que congelan.'}},
 {id:'clavadora',tipo:'fuego',name:'Clavadora',     desc:'Clavos que frenan y dejan clavado al enemigo.', dmg:9, cd:.42, amount:1, speed:400, pierce:1, dur:.9, kb:5, elem:null, cost:6200,
  lv:L(['dmg',.25,'+25% daño'],['cd',-.12,'-12% recarga'],['amount',1,'+1 clavo'],['dmg',.3,'+30% daño'],['pierce',1,'+1 perforación'],['amount',1,'+1 clavo'],['dmg',.4,'+40% daño']),
  evo:{name:'Remachadora Infernal',passive:'filo',desc:'Clavos al rojo vivo que estallan a los dos segundos.'}},
 {id:'orbe',    tipo:'arcano',name:'Orbes',        desc:'Esferas arcanas orbitan a tu alrededor.', dmg:12, cd:3.6, amount:2, area:54, speed:2.6, dur:3, kb:45, elem:null, cost:7500,
  lv:L(['amount',1,'+1 orbe'],['dmg',.25,'+25% daño'],['area',.2,'+20% órbita'],['amount',1,'+1 orbe'],['dur',.3,'+30% duración'],['dmg',.35,'+35% daño'],['amount',1,'+1 orbe']),
  evo:{name:'Sistema Solar',passive:'cerebro',desc:'Doble órbita permanente de planetas ardientes.'}},
 {id:'guantelete',tipo:'melee',name:'Guantelete',    desc:'Combo de puñetazos: el último revienta el suelo.', dmg:15, cd:1.5, amount:3, area:44, dur:.12, kb:150, elem:null, cost:8200,
  lv:L(['dmg',.25,'+25% daño'],['area',.2,'+20% área'],['amount',1,'+1 puñetazo'],['dmg',.3,'+30% daño'],['cd',-.15,'-15% recarga'],['amount',1,'+1 puñetazo'],['dmg',.4,'+40% daño']),
  evo:{name:'Puño del Coloso',passive:'placa',desc:'Puños de oro gigantes que atraviesan la horda.'}},
 {id:'maza',    tipo:'melee',name:'Maza de Pinchos',desc:'Porrazo frontal que aturde.', dmg:30, cd:1.7, amount:1, area:46, dur:.2, kb:170, elem:null, cost:9000,
  lv:L(['dmg',.25,'+25% daño'],['area',.2,'+20% área'],['cd',-.15,'-15% recarga'],['dmg',.3,'+30% daño'],['amount',1,'+1 golpe'],['area',.2,'+20% área'],['dmg',.4,'+40% daño']),
  evo:{name:'Rompetumbas',passive:'corazon',desc:'Cada golpe abre una grieta que estalla hacia delante.'}},
 {id:'minas',   tipo:'explosivo',name:'Minas',     desc:'Siembra minas a tu paso.', dmg:34, cd:2, amount:1, area:40, dur:9, kb:150, elem:null, cost:11000,
  lv:L(['amount',1,'+1 mina'],['dmg',.25,'+25% daño'],['area',.2,'+20% área'],['cd',-.15,'-15% recarga'],['amount',1,'+1 mina'],['dmg',.35,'+35% daño'],['area',.25,'+25% área']),
  evo:{name:'Campo Nuclear',passive:'hucha',desc:'Minas radiactivas que dejan zona de veneno.'}},
 {id:'arpon',   tipo:'fuego',name:'Arpón',         desc:'Ensarta una fila y la arrastra hacia ti.', dmg:28, cd:1.9, amount:1, speed:460, pierce:5, dur:.5, kb:-160, elem:null, cost:13500,
  lv:L(['dmg',.25,'+25% daño'],['pierce',3,'+3 perforación'],['amount',1,'+1 arpón'],['cd',-.15,'-15% recarga'],['dmg',.35,'+35% daño'],['amount',1,'+1 arpón'],['dmg',.4,'+40% daño']),
  evo:{name:'Leviatán',passive:'iman',desc:'Cinco arpones en abanico que amontonan y revientan.'}},
 {id:'lanzallamas',tipo:'fuego',name:'Lanzallamas',desc:'Chorro de fuego continuo.', dmg:4, cd:.1, amount:1, speed:190, pierce:99, dur:.45, area:1, kb:5, elem:'fuego', cost:16000,
  lv:L(['dmg',.25,'+25% daño'],['dur',.2,'+20% alcance'],['area',.2,'+20% ancho'],['dmg',.3,'+30% daño'],['dur',.2,'+20% alcance'],['dmg',.3,'+30% daño'],['area',.3,'+30% ancho']),
  evo:{name:'Infierno Azul',passive:'turbo',desc:'Doble chorro giratorio de llama azul.'}},
 {id:'motosierra',tipo:'melee',name:'Motosierra',    desc:'Tritura sin parar todo lo que tengas delante.', dmg:6, cd:.12, amount:1, area:46, dur:.12, kb:8, elem:null, cost:20000,
  lv:L(['dmg',.25,'+25% daño'],['area',.2,'+20% alcance'],['dmg',.3,'+30% daño'],['cd',-.12,'-12% recarga'],['area',.2,'+20% alcance'],['dmg',.35,'+35% daño'],['cd',-.15,'-15% recarga']),
  evo:{name:'Masacre',passive:'turbo',desc:'Dos sierras: cada baja la acelera más y más.'}},
 {id:'rayo',    tipo:'arcano',name:'Vara de Rayos',desc:'Relámpagos que saltan entre enemigos.', dmg:16, cd:1.6, amount:1, area:80, pierce:3, kb:0, elem:'rayo', cost:24000,
  lv:L(['pierce',2,'+2 saltos'],['dmg',.25,'+25% daño'],['amount',1,'+1 rayo'],['cd',-.15,'-15% recarga'],['dmg',.3,'+30% daño'],['pierce',3,'+3 saltos'],['amount',1,'+1 rayo']),
  evo:{name:'Tesla Suprema',passive:'iman',desc:'Tormenta permanente en toda la pantalla.'}},
 {id:'crio',    tipo:'tech',name:'Criocañón',      desc:'Cono de ventisca que ralentiza y congela.', dmg:5, cd:.14, amount:1, speed:200, pierce:99, dur:.5, area:1, kb:4, elem:'hielo', cost:27000,
  lv:L(['dmg',.25,'+25% daño'],['dur',.2,'+20% alcance'],['area',.2,'+20% ancho'],['dmg',.3,'+30% daño'],['dur',.2,'+20% alcance'],['area',.25,'+25% ancho'],['dmg',.4,'+40% daño']),
  evo:{name:'Cero Absoluto',passive:'reloj',desc:'Los enemigos congelados estallan en esquirlas al morir.'}},
 {id:'espadon', tipo:'melee',name:'Espadón',       desc:'Mandoble lentísimo y descomunal que barre media pantalla.', dmg:58, cd:2.6, amount:1, area:88, dur:.32, kb:160, elem:null, cost:30000,
  lv:L(['dmg',.25,'+25% daño'],['area',.15,'+15% área'],['cd',-.12,'-12% recarga'],['dmg',.3,'+30% daño'],['area',.15,'+15% área'],['cd',-.15,'-15% recarga'],['dmg',.45,'+45% daño']),
  evo:{name:'Matadragones',passive:'filo',desc:'Cada mandoble lanza una media luna cortante.'}},
 {id:'acido',   tipo:'tech',name:'Lanzaácido',     desc:'Escupe charcos corrosivos que se quedan en el suelo.', dmg:9, cd:1.8, amount:1, speed:220, area:34, dur:3.5, kb:0, elem:'veneno', cost:34000,
  lv:L(['area',.2,'+20% área'],['dmg',.25,'+25% daño'],['amount',1,'+1 charco'],['dur',.25,'+25% duración'],['dmg',.35,'+35% daño'],['amount',1,'+1 charco'],['area',.25,'+25% área']),
  evo:{name:'Diluvio Corrosivo',passive:'polvora',desc:'Los charcos se unen y persiguen a la horda.'}},
 {id:'francotirador',tipo:'fuego',name:'Francotirador',desc:'Bala perforante al enemigo con más vida.', dmg:70, cd:2.4, amount:1, speed:900, pierce:99, dur:.8, kb:80, elem:null, cost:38000,
  lv:L(['dmg',.3,'+30% daño'],['cd',-.15,'-15% recarga'],['dmg',.35,'+35% daño'],['amount',1,'+1 bala'],['cd',-.15,'-15% recarga'],['dmg',.4,'+40% daño'],['amount',1,'+1 bala']),
  evo:{name:'Cañón de Riel',passive:'trebol',desc:'Rayo instantáneo que cruza el mundo.'}},
 {id:'sonico',  tipo:'tech',name:'Cañón Sónico',   desc:'Ondas de choque que atraviesan y barren multitudes.', dmg:24, cd:1.7, amount:1, speed:260, pierce:99, dur:.7, area:40, kb:240, elem:null, cost:44000,
  lv:L(['dmg',.25,'+25% daño'],['area',.2,'+20% ancho'],['cd',-.15,'-15% recarga'],['dmg',.3,'+30% daño'],['amount',1,'+1 onda'],['area',.2,'+20% ancho'],['dmg',.4,'+40% daño']),
  evo:{name:'Grito del Fin',passive:'municion',desc:'Ondas en todas direcciones que aturden a la pantalla.'}},
 {id:'drones',  tipo:'tech',name:'Drones',         desc:'Drones aliados disparan por su cuenta.', dmg:9, cd:.8, amount:1, speed:320, pierce:0, dur:1, kb:15, elem:null, cost:50000,
  lv:L(['dmg',.25,'+25% daño'],['amount',1,'+1 dron'],['cd',-.15,'-15% recarga'],['dmg',.3,'+30% daño'],['amount',1,'+1 dron'],['pierce',1,'+1 perforación'],['amount',1,'+1 dron']),
  evo:{name:'Enjambre Omega',passive:'cerebro',desc:'Drones kamikaze que explotan y se reconstruyen.'}},
 {id:'disco',   tipo:'tech',name:'Lanzadiscos',    desc:'Sierras que rebotan de enemigo en enemigo.', dmg:19, cd:1.3, amount:1, speed:340, pierce:6, dur:2.4, kb:20, elem:null, cost:56000,
  lv:L(['dmg',.25,'+25% daño'],['pierce',2,'+2 rebotes'],['amount',1,'+1 disco'],['cd',-.15,'-15% recarga'],['dmg',.3,'+30% daño'],['pierce',3,'+3 rebotes'],['amount',1,'+1 disco']),
  evo:{name:'Engranajes del Caos',passive:'trebol',desc:'Cada rebote puede partir el disco en dos.'}},
 {id:'alabarda',tipo:'melee',name:'Alabarda',      desc:'Barrido de lado a lado: la punta hace el doble.', dmg:34, cd:1.6, amount:1, area:80, dur:.24, kb:90, elem:null, cost:62000,
  lv:L(['dmg',.25,'+25% daño'],['area',.15,'+15% alcance'],['cd',-.15,'-15% recarga'],['dmg',.3,'+30% daño'],['amount',1,'+1 barrido'],['area',.15,'+15% alcance'],['dmg',.4,'+40% daño']),
  evo:{name:'Luna Creciente',passive:'resorte',desc:'Barridos que dejan cuchillas de viento.'}},
 {id:'minigun', tipo:'fuego',name:'Minigun',       desc:'Cuanto más dispara, más rápido gira.', dmg:8, cd:.12, amount:1, speed:400, pierce:1, dur:.9, kb:12, elem:null, cost:75000,
  lv:L(['dmg',.25,'+25% daño'],['cd',-.12,'-12% recarga'],['pierce',1,'+1 perforación'],['dmg',.3,'+30% daño'],['amount',1,'+1 bala'],['cd',-.15,'-15% recarga'],['dmg',.4,'+40% daño']),
  evo:{name:'Trituradora Vulcan',passive:'municion',desc:'Balas explosivas a ritmo demencial.'}},
 {id:'laser',   tipo:'tech',name:'Rayo Láser',     desc:'Haz continuo que barre al enemigo más cercano.', dmg:10, cd:.15, amount:1, area:150, dur:1.6, pierce:99, kb:0, elem:'fuego', cost:84000,
  lv:L(['dmg',.25,'+25% daño'],['area',.2,'+20% alcance'],['dur',.25,'+25% duración'],['dmg',.3,'+30% daño'],['amount',1,'+1 haz'],['area',.2,'+20% alcance'],['dmg',.4,'+40% daño']),
  evo:{name:'Rayo Celestial',passive:'lente',desc:'Tres haces sagrados giran sin descanso.'}},
 {id:'guadana', tipo:'melee',name:'Guadaña',       desc:'Giro completo que siega a todos.', dmg:24, cd:1.9, amount:1, area:64, dur:.35, kb:40, elem:null, cost:90000,
  lv:L(['dmg',.25,'+25% daño'],['area',.15,'+15% área'],['cd',-.15,'-15% recarga'],['dmg',.3,'+30% daño'],['area',.2,'+20% área'],['amount',1,'+1 giro'],['dmg',.4,'+40% daño']),
  evo:{name:'Segadora de Almas',passive:'vampiro',desc:'Cada muerte lanza un alma buscadora.'}},
 {id:'plasma',  tipo:'tech',name:'Rifle de Plasma',desc:'Bolas de energía que crecen y dan calambre.', dmg:26, cd:1.1, amount:1, speed:200, pierce:5, dur:1.6, area:10, kb:20, elem:'rayo', cost:105000,
  lv:L(['dmg',.25,'+25% daño'],['area',.25,'+25% tamaño'],['amount',1,'+1 bola'],['cd',-.15,'-15% recarga'],['dmg',.3,'+30% daño'],['pierce',4,'+4 perforación'],['amount',1,'+1 bola']),
  evo:{name:'Singularidad',passive:'reloj',desc:'Agujeros negros que atraen y desintegran.'}},
 {id:'bifilo',  tipo:'melee',name:'Hoja Gemela',   desc:'Danza giratoria que además desvía proyectiles.', dmg:22, cd:1.4, amount:2, area:62, dur:.5, kb:50, elem:null, cost:118000,
  lv:L(['dmg',.25,'+25% daño'],['area',.15,'+15% área'],['amount',1,'+1 giro'],['dmg',.3,'+30% daño'],['cd',-.15,'-15% recarga'],['area',.2,'+20% área'],['dmg',.45,'+45% daño']),
  evo:{name:'Fénix Gemelo',passive:'vampiro',desc:'Alas de fuego: devuelve los proyectiles en llamas.'}},
 {id:'bazuca',  tipo:'explosivo',name:'Bazuca',    desc:'Misiles con una explosión brutal.', dmg:55, cd:2.8, amount:1, speed:240, area:56, dur:1.6, kb:220, elem:null, cost:130000,
  lv:L(['dmg',.25,'+25% daño'],['area',.2,'+20% área'],['amount',1,'+1 misil'],['cd',-.15,'-15% recarga'],['dmg',.35,'+35% daño'],['area',.25,'+25% área'],['amount',1,'+1 misil']),
  evo:{name:'Apocalipsis',passive:'polvora',desc:'Salvas de misiles teledirigidos con fuego.'}}
];

/* ---------- PASIVOS (icono i_<id>)  hasta nivel max ---------- */
CB.PASSIVES = [
 {id:'filo',    name:'Piedra de Afilar', stat:{dmg:.10}, max:5, desc:'+10% daño'},
 {id:'polvora', name:'Pólvora',          stat:{area:.10}, max:5, desc:'+10% área'},
 {id:'gatillo', name:'Gatillo Fácil',    stat:{haste:.08}, max:5, desc:'+8% cadencia'},
 {id:'botas',   name:'Botas Cohete',     stat:{speed:.08}, max:5, desc:'+8% velocidad'},
 {id:'placa',   name:'Placa de Acero',   stat:{armor:1}, max:5, desc:'+1 armadura'},
 {id:'corazon', name:'Corazón Mecánico', stat:{maxHp:20,regen:.15}, max:5, desc:'+20 vida y regeneración'},
 {id:'iman',    name:'Imán',             stat:{pickup:.25}, max:5, desc:'+25% radio de recogida'},
 {id:'trebol',  name:'Trébol',           stat:{luck:.10}, max:5, desc:'+10% suerte'},
 {id:'municion',name:'Canana',           stat:{amount:1}, max:2, desc:'+1 proyectil a todo'},
 {id:'turbo',   name:'Turbocompresor',   stat:{carGain:.15,carDmg:.15}, max:5, desc:'+15% turbo y daño del coche'},
 {id:'vampiro', name:'Colmillo',         stat:{lifesteal:.006}, max:5, desc:'+0.6% robo de vida'},
 {id:'lente',   name:'Mira Láser',       stat:{crit:.05,critDmg:.1}, max:5, desc:'+5% crítico, +10% daño crítico'},
 {id:'reloj',   name:'Reloj de Arena',   stat:{duration:.12}, max:5, desc:'+12% duración'},
 {id:'resorte', name:'Resorte',          stat:{projSpeed:.12}, max:5, desc:'+12% velocidad de proyectil'},
 {id:'hucha',   name:'Cerdito',          stat:{coins:.12}, max:5, desc:'+12% monedas'},
 {id:'cerebro', name:'Chip Neural',      stat:{xp:.08}, max:5, desc:'+8% experiencia'},
 {id:'corona',  name:'Corona Maldita',   stat:{curse:.10,coins:.08,xp:.08}, max:5, desc:'+10% maldición: más enemigos, más botín'}
];
CB.SLOTS = {weapons:6, passives:6};

/* ---------- COCHES  sprite car_<id> 24 direcciones. Invulnerable mientras conduces ---------- */
CB.CARS = [
 {id:'buggy',    name:'Buggy del Desierto', dur:10, speed:215, ram:40,  cost:0,      perk:'Equilibrado y ágil.', skill:'none',  look:'buggy de tubos amarillo arena, ruedas enormes, pinchos'},
 {id:'muscle',   name:'Muscle Rojo',        dur:10, speed:250, ram:60,  cost:1500,   perk:'Cuanto más rápido, más daño.', skill:'speed', look:'muscle car rojo con franja blanca, motor saliendo del capó, pinchos delanteros'},
 {id:'pickup',   name:'Pickup Artillada',   dur:11, speed:205, ram:50,  cost:6000,   perk:'Torreta trasera automática.', skill:'turret', look:'camioneta verde militar con ametralladora en la caja'},
 {id:'fuego',    name:'Deportivo Ígneo',    dur:10, speed:270, ram:50,  cost:20000,  perk:'Deja un rastro de fuego.', skill:'firetrail', look:'deportivo bajo negro con llamas naranjas y escapes encendidos'},
 {id:'taxi',     name:'Taxi Dorado',        dur:12, speed:225, ram:55,  cost:45000,  perk:'Cada atropello suelta monedas.', skill:'coins', look:'taxi amarillo dorado con letrero encendido y damero'},
 {id:'segadora', name:'Segadora',           dur:11, speed:190, ram:110, cost:90000,  perk:'Rodillo de cuchillas: aspira y tritura.', skill:'vacuum', look:'cosechadora roja oxidada con gran rodillo de cuchillas delante'},
 {id:'tesla',    name:'Coche Tesla',        dur:12, speed:245, ram:70,  cost:170000, perk:'Descargas eléctricas en cadena.', skill:'shock', look:'coche futurista blanco y cian con bobinas Tesla encima'},
 {id:'tanque',   name:'Tanque Juicio Final',dur:13, speed:165, ram:200, cost:320000, perk:'Cañón que arrasa la pantalla.', skill:'cannon', look:'tanque gris oscuro con cañón grande y calavera pintada'}
];

/* ---------- ENEMIGOS  sprite e_<id> (6f)  ai: chase|fast|tank|shoot|explode|charge|fly|split|summon|blink|ghost ---------- */
const E=(id,name,w,ai,hp,dmg,sp,r,xp,look,o)=>Object.assign({id,name,world:w,ai,hp,dmg,speed:sp,r,xp,look},o||{});
CB.ENEMIES = [
 E('zombi','Zombi Motero',0,'chase',10,6,38,9,1,'zombi verde con chaqueta de cuero rota, brazos extendidos'),
 E('perro','Perro Rabioso',0,'fast',7,5,78,8,1,'perro sarnoso marrón, ojos rojos, babeando, a cuatro patas'),
 E('escorpion','Escorpión Tóxico',0,'shoot',16,7,30,10,2,'escorpión gigante ocre con aguijón verde brillante',{shot:'veneno'}),
 E('punk','Punk Zombi',1,'chase',13,8,44,9,1,'zombi con cresta rosa y bate con clavos'),
 E('hinchado','Hinchado',1,'explode',22,18,34,12,3,'zombi obeso verdoso a punto de reventar, pústulas brillantes'),
 E('rata','Rata Mutante',1,'fast',5,4,88,6,1,'rata gris grande con ojos amarillos y cola rosa'),
 E('arana','Araña Lobo',2,'fast',11,7,76,9,1,'araña negra peluda de 8 patas con marcas rojas'),
 E('seta','Seta Escupidora',2,'shoot',20,8,22,10,2,'seta con cara malvada, sombrero rojo con motas, piernecitas',{shot:'espora'}),
 E('treant','Tocón Furioso',2,'tank',70,14,22,14,5,'árbol andante, corteza, ojos naranjas brillantes, ramas como brazos'),
 E('slime','Slime Tóxico',3,'split',24,8,34,11,2,'gelatina verde brillante con una calavera dentro'),
 E('rana','Rana Carnívora',3,'charge',26,11,40,11,3,'sapo gigante morado con boca dentada'),
 E('mosca','Mosca Carroñera',3,'fly',9,6,70,8,1,'mosca gorda azul verdosa, ojos rojos enormes, alas'),
 E('yeti','Yeti',4,'tank',85,16,28,15,5,'yeti blanco con cuernos azules, brazos largos'),
 E('lobo','Lobo Glacial',4,'fast',15,9,92,10,2,'lobo blanco azulado con lomo de carámbanos'),
 E('espectro','Espectro de Hielo',4,'shoot',22,10,34,10,3,'fantasma azul encapuchado con manos de hielo',{shot:'hielo',fly:true}),
 E('chatarra','Chatarrobot',5,'chase',32,11,42,10,2,'robot oxidado humanoide hecho de piezas, un ojo rojo'),
 E('dron','Dron Asesino',5,'shoot',20,10,52,9,3,'dron cuadricóptero gris con luz roja y cañón',{shot:'bala',fly:true}),
 E('sierra','Sierra Rodante',5,'charge',28,16,50,11,3,'disco de sierra vertical rodante con un ojo mecánico en el centro'),
 E('diablillo','Diablillo',6,'shoot',26,12,48,9,3,'demonio rojo pequeño con cuernos, alitas y fuego en la mano',{shot:'fuego'}),
 E('golem','Gólem de Lava',6,'tank',140,20,24,16,7,'gólem de roca negra con grietas de lava brillante'),
 E('murcielago','Murciélago Ígneo',6,'fly',18,10,90,8,2,'murciélago en llamas, alas naranjas'),
 E('cyborg','Cíborg',7,'shoot',36,13,46,10,3,'soldado cíborg negro con visor magenta y brazo cañón',{shot:'laser'}),
 E('ninja','Ninja Neón',7,'blink',28,15,70,9,3,'ninja negro con líneas cian brillantes y katana de luz'),
 E('mecha','Araña Mecha',7,'tank',160,20,32,16,8,'tanque araña metálico morado con 4 patas y torreta'),
 E('esqueleto','Esqueleto',8,'chase',34,14,52,9,2,'esqueleto guerrero con casco oxidado y espada'),
 E('fantasma','Alma en Pena',8,'ghost',30,14,58,10,3,'fantasma blanco translúcido con boca abierta',{fly:true}),
 E('nigromante','Nigromante',8,'summon',60,12,30,11,8,'mago encapuchado morado con báculo de calavera verde'),
 E('ojo','Ojo del Vacío',9,'shoot',44,16,50,11,4,'ojo flotante morado con venas y pequeños tentáculos',{shot:'vacio',fly:true}),
 E('horror','Horror Reptante',9,'tank',220,26,34,17,10,'masa negra violeta con muchos tentáculos y bocas'),
 E('heraldo','Heraldo',9,'blink',60,20,60,11,6,'figura alta encapuchada sin cara, halo morado, garras')
];
/* ---------- JEFES  sprite b_<id> (6f mover) b_<id>_atk (4f)  pats: radial|burst|charge|slam|summon|spiral|meteor|laser|trail|teleport ---------- */
CB.BOSSES = [
 {id:'devorador',name:'Devorador de Asfalto',hp:3300,dmg:18,speed:46,r:30,pats:['charge','burst','summon'],look:'camión monstruo vivo: cabina con boca llena de dientes, ojos en los faros, ruedas con pinchos, escapes con fuego'},
 {id:'alcalde',name:'El Alcalde',hp:1800,dmg:20,speed:36,r:28,pats:['slam','summon','radial'],look:'zombi gigante con traje roto, banda de alcalde, chistera, mazo enorme'},
 {id:'raiz',name:'Raíz Madre',hp:544,dmg:20,speed:22,r:34,pats:['radial','slam','summon'],look:'árbol ancestral gigante con cara, raíces como patas, hongos brillantes'},
 {id:'hidra',name:'Hidra del Fango',hp:476,dmg:22,speed:34,r:32,pats:['burst','spiral','trail'],look:'hidra verde de tres cabezas saliendo de un cuerpo fangoso'},
 {id:'coloso',name:'Coloso Glacial',hp:171,dmg:26,speed:28,r:34,pats:['slam','radial','charge'],look:'gigante de hielo con armadura de cristal azul y hacha de hielo'},
 {id:'triturador',name:'Triturador MK-IV',hp:198,dmg:26,speed:40,r:34,pats:['charge','laser','summon'],look:'mecha de desguace bípedo, prensa por mandíbula, brazo garra y brazo sierra'},
 {id:'magma',name:'Señor del Magma',hp:274,dmg:30,speed:38,r:34,pats:['meteor','radial','trail'],look:'demonio enorme de roca y lava con grandes cuernos y alas de fuego'},
 {id:'kaiju',name:'Kaiju-9',hp:108,dmg:32,speed:42,r:36,pats:['laser','slam','spiral'],look:'dinosaurio mecánico bípedo con placas dorsales magenta brillantes'},
 {id:'parca',name:'La Parca Real',hp:79,dmg:36,speed:52,r:30,pats:['teleport','summon','spiral'],look:'parca con corona dorada, túnica negra y morada, guadaña gigante, flota'},
 {id:'vacio',name:'El Vacío Encarnado',hp:72,dmg:40,speed:36,r:40,pats:['spiral','laser','teleport','meteor'],look:'ser cósmico: gran ojo central, corona de tentáculos, anillos flotantes, manos desprendidas'}
];

/* ---------- MUNDOS  fondo img/bg_<id>.png 512x512 repetible; obstaculos o_<id>_N ; decoracion d_<id>_N. Jefe del mundo i = BOSSES[i] ---------- */
CB.WORLDS = [
 {id:'carretera',name:'Carretera Muerta', tint:'#e0a860',amb:'arena',   hp:0.85, dmg:1, coin:1,   look:'desierto al atardecer, tramos de asfalto agrietado con líneas amarillas, cactus, rocas, coches oxidados, gasolinera, señales, huesos'},
 {id:'ciudad',   name:'Ciudad en Ruinas',  tint:'#8a93a5',amb:'ceniza',  hp:4, dmg:1.1, coin:1.35, look:'asfalto y aceras rotas, edificios derruidos, farolas, contenedores, coches volcados, barricadas'},
 {id:'bosque',   name:'Bosque Maldito',    tint:'#3f6b46',amb:'hojas',   hp:9, dmg:1.2, coin:1.8, look:'hierba oscura, hojas, pinos altos, robles retorcidos, setas brillantes, tocones, cabaña abandonada'},
 {id:'pantano',  name:'Pantano Tóxico',    tint:'#6f8a3a',amb:'esporas', hp:19, dmg:1.3, coin:2.4, look:'barro y charcos verdes burbujeantes, juncos, árboles muertos con musgo, barriles tóxicos, pasarelas'},
 {id:'tundra',   name:'Tundra Helada',     tint:'#a9d4ee',amb:'nieve',   hp:40, dmg:1.4, coin:3.2, look:'nieve con placas de hielo azul, pinos nevados, cristales de hielo, iglú, barco encallado'},
 {id:'desguace', name:'Gran Desguace',     tint:'#b5793f',amb:'chispas', hp:52, dmg:1.5, coin:4.2, look:'tierra aceitosa, chapas, montañas de chatarra, pilas de coches, grúa, neumáticos'},
 {id:'volcan',   name:'Corazón del Volcán',tint:'#e0522a',amb:'brasas',  hp:95, dmg:1.5, coin:5.5,   look:'roca negra con ríos finos de lava brillante, columnas de basalto, géiseres, huesos de dragón'},
 {id:'neon',     name:'Neo-Distrito 9',    tint:'#d04be0',amb:'lluvia',  hp:135, dmg:1.65, coin:7.2,look:'suelo metálico oscuro con líneas neón cian y magenta, torres con carteles neón, máquinas expendedoras, hologramas'},
 {id:'necropolis',name:'Necrópolis',       tint:'#7a6aa8',amb:'niebla',  hp:250, dmg:1.8, coin:9.4,  look:'tierra gris violácea, losas, lápidas, mausoleos góticos, estatuas de ángel, velas, árboles secos'},
 {id:'abismo',   name:'El Vacío',          tint:'#5a2fb0',amb:'vacio',   hp:440, dmg:1.95, coin:12,  look:'suelo de cristal negro violeta con estrellas y grietas de energía, monolitos flotantes, ruinas alienígenas, portales'}
];
CB.OBST_PER_WORLD = 6;  // o_<id>_0..5: 0-3 pequenos (radio colision ~10-16), 4-5 grandes/edificios (radio ~26-40)
CB.DECO_PER_WORLD = 8;  // d_<id>_0..7 sin colision

/* ---------- MODOS ---------- unlock: mundos superados (historia, normal). dur s, 0 = sin limite */
CB.MODES = [
 {id:'historia',name:'Historia',icon:'m_historia',unlock:0,dur:720,coin:1,desc:'Sobrevive 12 minutos y derrota al jefe del mundo.'},
 {id:'carrera', name:'Carrera Mortal',icon:'m_carrera',unlock:1,dur:300,coin:1.3,desc:'5 minutos al volante sin bajarte. Encadena atropellos y recoge bidones para no quedarte sin gasolina.'},
 {id:'diario',  name:'Desafío Diario',icon:'m_diario',unlock:1,dur:480,coin:2,desc:'Personaje, arma, mundo y mutaciones fijos cada día.'},
 {id:'sinfin',  name:'Sin Fin',icon:'m_sinfin',unlock:2,dur:0,coin:1.1,desc:'Sin límite de tiempo. Un jefe cada 5 minutos. ¿Hasta dónde llegas?'},
 {id:'jefes',   name:'Asalto a Jefes',icon:'m_jefes',unlock:3,dur:0,coin:1.6,desc:'Todos los jefes, uno tras otro. Mejora rápida entre combates.'},
 {id:'defensa', name:'Defensa del Reactor',icon:'m_defensa',unlock:4,dur:480,coin:1.5,desc:'Protege el reactor 8 minutos. Los enemigos van a por él.'},
 {id:'caos',    name:'Caos Total',icon:'m_caos',unlock:5,dur:600,coin:1.8,desc:'Un evento especial cada 25 segundos y mutaciones aleatorias.'},
 {id:'cristal', name:'Cristal',icon:'m_cristal',unlock:6,dur:600,coin:3,desc:'Un solo golpe te mata. Daño x3 y monedas x3.'}
];
CB.DIFFS = [
 {id:'normal',name:'Normal',hp:1,dmg:1,coin:1,unlock:0},
 {id:'pesadilla',name:'Pesadilla',hp:2.6,dmg:1.8,coin:2.4,unlock:5},
 {id:'infierno',name:'Infierno',hp:6,dmg:3,coin:5.5,unlock:10}
];
/* ---------- EVENTOS ESPECIALES (icono ev_<id>) ---------- */
CB.EVENTS = [
 {id:'lluvia_oro',name:'¡Lluvia de Oro!',dur:12,desc:'Caen monedas del cielo.'},
 {id:'eclipse',name:'Eclipse',dur:25,desc:'Oscuridad total: enemigos rápidos, experiencia x2.'},
 {id:'estampida',name:'¡Estampida!',dur:12,desc:'Una horda cruza la pantalla.'},
 {id:'meteoritos',name:'Lluvia de Meteoritos',dur:15,desc:'Esquiva los impactos. También dañan a la horda.'},
 {id:'suministros',name:'Suministros',dur:30,desc:'Llega hasta la caja antes de que se la lleven.'},
 {id:'santuario',name:'Santuario',dur:40,desc:'Aguanta 10 s dentro del círculo: elige una bendición.'},
 {id:'luna_sangre',name:'Luna de Sangre',dur:25,desc:'Solo aparecen élites. Botín doble.'},
 {id:'checkpoints',name:'Contrarreloj',dur:30,desc:'Cruza los 5 aros a tiempo: coche gratis y cofre.'},
 {id:'invasion',name:'Invasión',dur:25,desc:'Enemigos de otro mundo entran por un portal.'},
 {id:'tormenta',name:'Tormenta Eléctrica',dur:20,desc:'Rayos al azar. Quien los reciba sufrirá.'},
 {id:'mercader',name:'Mercader Errante',dur:35,desc:'Gasta monedas de la partida en mejoras inmediatas.'},
 {id:'cofre_maldito',name:'Cofre Maldito',dur:35,desc:'Ábrelo si te atreves: guardianes y gran premio.'}
];
/* bendiciones del santuario (duran toda la partida) */
CB.BLESSINGS = [
 {id:'furia',name:'Furia',stat:{dmg:.2}},{id:'celeridad',name:'Celeridad',stat:{haste:.15,speed:.1}},{id:'coloso',name:'Coloso',stat:{maxHp:50,armor:2}},
 {id:'avaricia',name:'Avaricia',stat:{coins:.3,luck:.15}},{id:'sabio',name:'Sabiduría',stat:{xp:.2}},{id:'multitud',name:'Multitud',stat:{amount:1}},{id:'cazador',name:'Cazador',stat:{crit:.12,critDmg:.25}},{id:'gigante',name:'Gigantismo',stat:{area:.25}}
];

/* ---------- ARBOLES DE HABILIDADES ----------
 coste del nivel n (0-based) = CB.PRICE(nodo,n). max 999 = infinito. x,y rejilla (x 0..6, y 0..6 hacia abajo).
 req: se desbloquea con 1 nivel en ALGUNO de ellos. flag: habilidad especial (nivel en stats.flags[flag]) */
const N=(id,tree,name,icon,x,y,req,max,cost,growth,stat,desc,flag)=>({id,tree,name,icon,x,y,req,max,cost,growth,stat,desc,flag});
CB.TREES = [
 {id:'acero',name:'Acero',color:'#e2543a',desc:'Daño, cadencia y crítico'},
 {id:'sangre',name:'Sangre',color:'#48b25a',desc:'Vida, defensa y supervivencia'},
 {id:'motor',name:'Motor',color:'#3d9be0',desc:'Coches, turbo y movilidad'},
 {id:'fortuna',name:'Fortuna',color:'#f0bd35',desc:'Monedas, experiencia y suerte'}
];
CB.NODES = [
 N('a_filo','acero','Filo Templado','t_espada',3,0,[],10,17,1.42,{dmg:.05},'+5% daño'),
 N('a_cad','acero','Manos Rápidas','t_reloj',2,1,['a_filo'],10,33,1.45,{haste:.03},'+3% cadencia'),
 N('a_area','acero','Onda Expansiva','t_area',4,1,['a_filo'],8,33,1.5,{area:.04},'+4% área'),
 N('a_crit','acero','Ojo Crítico','t_mira',1,2,['a_cad'],10,66,1.45,{crit:.02},'+2% prob. crítico'),
 N('a_psp','acero','Balística','t_bala',3,2,['a_cad','a_area'],6,55,1.5,{projSpeed:.06,duration:.04},'+6% vel. proyectil, +4% duración'),
 N('a_elite','acero','Matagigantes','t_calavera',5,2,['a_area'],8,83,1.5,{eliteDmg:.08},'+8% daño a élites'),
 N('a_critd','acero','Golpe Letal','t_critico',1,3,['a_crit'],8,165,1.5,{critDmg:.1},'+10% daño crítico'),
 N('a_proy','acero','Multidisparo','t_multi',3,3,['a_psp'],2,1925,7,{amount:1},'+1 proyectil a todas las armas'),
 N('a_boss','acero','Cazajefes','t_corona',5,3,['a_elite'],10,220,1.45,{bossDmg:.07},'+7% daño a jefes'),
 N('a_filo2','acero','Acero Negro','t_espada2',2,4,['a_critd','a_proy'],10,990,1.5,{dmg:.08},'+8% daño'),
 N('a_elem','acero','Maestro Elemental','t_fuego',4,4,['a_proy','a_boss'],5,1375,1.7,null,'+20% daño de fuego, hielo, rayo y veneno','elem'),
 N('a_ejec','acero','Ejecución','t_guillotina',1,5,['a_filo2'],1,13750,1,null,'Remata enemigos normales con menos del 12% de vida','execute'),
 N('a_eco','acero','Eco de Acero','t_eco',3,5,['a_filo2','a_elem'],1,22000,1,null,'15% de probabilidad de repetir cada ataque','echo'),
 N('a_evo','acero','Evolución Precoz','t_adn',5,5,['a_elem'],1,16500,1,null,'Las armas evolucionan a nivel 7 en vez de 8','earlyEvo'),
 N('a_inf','acero','Filo Infinito','t_infinito',3,6,['a_ejec','a_eco','a_evo'],999,4950,1.13,{dmg:.04},'+4% daño (sin límite)'),

 N('s_vida','sangre','Constitución','t_corazon',3,0,[],10,17,1.42,{maxHp:8},'+8 vida'),
 N('s_reg','sangre','Regeneración','t_gota',2,1,['s_vida'],8,39,1.5,{regen:.15},'+0.15 vida/s'),
 N('s_arm','sangre','Blindaje','t_escudo',4,1,['s_vida'],8,50,1.55,{armor:.5},'+0.5 armadura'),
 N('s_dodge','sangre','Reflejos','t_bota',1,2,['s_reg'],6,110,1.55,{dodge:.02},'+2% esquivar'),
 N('s_dash','sangre','Esquiva Veloz','t_dash',3,2,['s_reg','s_arm'],5,88,1.6,{dashCd:.08},'-8% recarga de esquiva'),
 N('s_esp','sangre','Espinas','t_espinas',5,2,['s_arm'],8,83,1.5,{thorns:4},'+4 daño devuelto'),
 N('s_vamp','sangre','Vampirismo','t_colmillo',1,3,['s_dodge'],5,385,1.7,{lifesteal:.003},'+0.3% robo de vida'),
 N('s_rev','sangre','Segunda Vida','t_fenix',3,3,['s_dash'],2,1540,7,{revives:1},'+1 resurrección por partida'),
 N('s_vida2','sangre','Coraza Vital','t_corazon2',5,3,['s_esp'],10,330,1.48,{maxHp:15},'+15 vida'),
 N('s_heal','sangre','Botiquín Plus','t_botiquin',2,4,['s_vamp','s_rev'],5,825,1.6,null,'+20% curación de botiquines','heal'),
 N('s_arm2','sangre','Placas Reactivas','t_escudo2',4,4,['s_rev','s_vida2'],8,1210,1.55,{armor:.8},'+0.8 armadura'),
 N('s_burb','sangre','Burbuja','t_burbuja',1,5,['s_heal'],1,12100,1,null,'Escudo que absorbe un golpe cada 20 s','shield'),
 N('s_venganza','sangre','Venganza','t_explosion',3,5,['s_heal','s_arm2'],1,15400,1,null,'Al recibir daño, explosión que aparta a la horda','revenge'),
 N('s_ultimo','sangre','Último Aliento','t_calavera2',5,5,['s_arm2'],1,19250,1,null,'Con menos de 30% de vida: +40% daño y velocidad','lastStand'),
 N('s_inf','sangre','Vida Infinita','t_infinito',3,6,['s_burb','s_venganza','s_ultimo'],999,4400,1.13,{maxHp:12,armor:.1},'+12 vida y +0.1 armadura (sin límite)'),

 N('m_turbo','motor','Turbo','t_turbo',3,0,[],10,22,1.42,{carGain:.06},'+6% carga de turbo'),
 N('m_vel','motor','Zancada','t_bota',2,1,['m_turbo'],8,39,1.5,{speed:.02},'+2% velocidad'),
 N('m_dur','motor','Depósito Grande','t_bidon',4,1,['m_turbo'],8,44,1.5,{carDur:.06},'+6% duración del coche'),
 N('m_ram','motor','Parachoques','t_pinchos',1,2,['m_vel'],10,72,1.45,{carDmg:.1},'+10% daño del coche'),
 N('m_iman','motor','Imán de Chatarra','t_iman',3,2,['m_vel','m_dur'],6,66,1.55,{pickup:.1},'+10% radio de recogida'),
 N('m_salida','motor','Salida Explosiva','t_explosion',5,2,['m_dur'],5,165,1.7,null,'Al bajar del coche, explosión (+40% por nivel)','carBoom'),
 N('m_ram2','motor','Acero Blindado','t_pinchos2',1,3,['m_ram'],10,495,1.5,{carDmg:.15},'+15% daño del coche'),
 N('m_inicio','motor','Arranque en Caliente','t_llave',3,3,['m_iman'],4,660,2,null,'Empiezas con +25% de turbo','startTurbo'),
 N('m_dmgcar','motor','Artillero al Volante','t_torreta',5,3,['m_salida'],5,550,1.7,null,'Tus armas disparan un 20% más rápido en el coche','carHaste'),
 N('m_dur2','motor','Nitro','t_nitro',2,4,['m_ram2','m_inicio'],8,1210,1.55,{carDur:.08,carGain:.05},'+8% duración y +5% carga'),
 N('m_dash','motor','Derrape','t_derrape',4,4,['m_inicio','m_dmgcar'],3,2200,2,null,'La esquiva daña y deja fuego','dashFire'),
 N('m_doble','motor','Segunda Marcha','t_engranaje',1,5,['m_dur2'],1,14300,1,null,'Cada atropello alarga el coche 0.1 s (máx. +6 s)','carExtend'),
 N('m_chofer','motor','Chófer Fantasma','t_fantasma',3,5,['m_dur2','m_dash'],1,20900,1,null,'Tu coche te sigue y atropella solo cuando no lo conduces (25% daño)','ghostCar'),
 N('m_lluvia','motor','Lluvia de Coches','t_coches',5,5,['m_dash'],1,24750,1,null,'Al activar el coche caen 5 coches sobre la horda','carRain'),
 N('m_inf','motor','Motor Infinito','t_infinito',3,6,['m_doble','m_chofer','m_lluvia'],999,4400,1.13,{carDmg:.08,speed:.002},'+8% daño del coche (sin límite)'),

 N('f_oro','fortuna','Codicia','t_moneda',3,0,[],10,19,1.45,{coins:.05},'+5% monedas'),
 N('f_xp','fortuna','Aprendizaje','t_libro',2,1,['f_oro'],10,39,1.48,{xp:.03},'+3% experiencia'),
 N('f_suerte','fortuna','Buena Estrella','t_trebol',4,1,['f_oro'],8,44,1.5,{luck:.04},'+4% suerte'),
 N('f_reroll','fortuna','Relanzar','t_dado',1,2,['f_xp'],5,110,1.9,{rerolls:1},'+1 relanzar por partida'),
 N('f_cofre','fortuna','Saqueador','t_cofre',3,2,['f_xp','f_suerte'],5,121,1.7,null,'+10% probabilidad de cofres mejorados','chest'),
 N('f_ban','fortuna','Desterrar','t_prohibido',5,2,['f_suerte'],5,110,1.9,{banishes:1},'+1 desterrar por partida'),
 N('f_nivel','fortuna','Ventaja Inicial','t_estrella',1,3,['f_reroll'],3,825,2.6,{startLevel:1},'Empiezas con +1 nivel'),
 N('f_oro2','fortuna','Banca','t_monedas',3,3,['f_cofre'],10,440,1.5,{coins:.08},'+8% monedas'),
 N('f_skip','fortuna','Saltar','t_flecha',5,3,['f_ban'],5,220,1.8,{skips:1},'+1 saltar (da experiencia)'),
 N('f_combo','fortuna','Combo Dorado','t_combo',2,4,['f_nivel','f_oro2'],5,1375,1.7,null,'Los combos dan +10% de monedas por nivel','combo'),
 N('f_curse','fortuna','Pacto Oscuro','t_pacto',4,4,['f_oro2','f_skip'],5,1650,1.7,{curse:.06,coins:.08},'+6% maldición, +8% monedas'),
 N('f_cuarta','fortuna','Cuarta Opción','t_cartas',1,5,['f_combo'],1,13200,1,null,'Cuatro opciones al subir de nivel','fourth'),
 N('f_evento','fortuna','Señor del Caos','t_evento',3,5,['f_combo','f_curse'],1,17600,1,null,'Eventos un 30% más frecuentes y con el doble de premio','events'),
 N('f_interes','fortuna','Interés Compuesto','t_banco',5,5,['f_curse'],1,27500,1,null,'+1% monedas por cada 10 niveles de habilidad comprados','interest'),
 N('f_inf','fortuna','Oro Infinito','t_infinito',3,6,['f_cuarta','f_evento','f_interes'],999,4950,1.14,{coins:.04},'+4% monedas (sin límite)')
];
/* Forja: cada arma 0..15. +7% daño por nivel y +5% cadencia cada 5. coste = round(base*(1+indice/3)*growth^lvl) */
CB.FORGE = {max:15, dmg:.07, haste5:.05, base:50, growth:1.42};
/* Garaje: cada coche 0..10: +12% daño y +3% duracion. coste = round(base*(1+indice)*growth^lvl) */
CB.GARAGE = {max:10, dmg:.12, dur:.03, base:200, growth:1.6};
/* Maestria de personaje: xp = segundos jugados + bajas/10. nivel n necesita 300*1.35^n. cada nivel +1.5% daño y +1.5% vida SOLO a ese personaje */
CB.MASTERY = {max:20, base:300, growth:1.35, dmg:.015, hp:.015};

/* ---------- CURVAS ---------- m = minutos de partida */
CB.CURVE = {
  hp: m => .4 + .5*m + .055*m*m, dmg: m => (.55 + .45*Math.min(1, m/3)) * (1 + .06*m),   // los 3 primeros minutos perdonan mas
  alive: m => Math.min(230, 18 + 16*m),      // enemigos vivos objetivo
  spawnPerSec: m => (.65 + .35*Math.min(1, m/2)) * (1.6 + .95*m),
  xpNext: l => Math.round(5 + l*7 + l*l*.55),
  eliteEvery: 60, midboss: [180,360,540],     // s
  coinDrop: .055, coinValue: 1
};
CB.PRICE = (n,lvl)=>Math.round(n.cost*Math.pow(n.growth,lvl));
})(window.CB);
if (typeof module!=='undefined') module.exports=window.CB;
