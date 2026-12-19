# ESTILO — Car Blade: Horda (una sola mano)

Vara de medir: las criaturas de `forge.py`. Todo lo demás (armas, objetos, iconos, coches, escenario) obedece estas reglas, sin excepciones.

## Paleta maestra (16 rampas × 4 tonos + contorno) — `arte/paleta.py`
Cada rampa va de **sombra → base → luz → brillo**; la sombra vira a violeta, la luz a amarillo. No se inventan colores: se elige rampa y tono.

| rampa | sombra | base | luz | brillo | uso |
|---|---|---|---|---|---|
| acero | `#3a4560` | `#6c7d99` | `#a7b6c9` | `#edf3f8` | hojas, cromo, cañones claros |
| hierro | `#1f1d2e` | `#34364a` | `#53586f` | `#868fa8` | cuerpos de armas de fuego, tech, neumáticos |
| madera | `#472a26` | `#744730` | `#a36b3b` | `#d09a58` | astas, culatas, troncos |
| cuero | `#2b1d24` | `#48302f` | `#6b473b` | `#946a50` | empuñaduras, correas, barro |
| oro | `#7d4a1e` | `#c58a2c` | `#f6c945` | `#fff3b0` | monedas, guardas, latón |
| rojo | `#56182e` | `#9c2a36` | `#d8383a` | `#ff8466` | sangre, pintura, peligro |
| fuego | `#a5311f` | `#e8762c` | `#ffb53c` | `#fff2a6` | llama, lava, acento naranja de la UI |
| cian | `#1d4a74` | `#2a8cae` | `#4fd1d9` | `#cdfcf5` | energía, hielo vivo, cristal, agua |
| violeta | `#371c5c` | `#6835a6` | `#a25ee0` | `#e2b8ff` | arcano, vacío |
| verde | `#1c4636` | `#36883e` | `#7cc840` | `#d6f47e` | tóxico, vegetación viva |
| piedra | `#2d293b` | `#4d495d` | `#7b7787` | `#b3afb8` | roca, hormigón, asfalto |
| tierra | `#5b4139` | `#957159` | `#c9a77d` | `#f1dfb4` | arena, hueso, tela, piel |
| óxido | `#48232a` | `#823f2c` | `#b5602f` | `#df9458` | chapa oxidada, ladrillo, cobre |
| oliva | `#242d2a` | `#45543b` | `#72824b` | `#a9b570` | militar, musgo, hierba apagada |
| magenta | `#561846` | `#a52a76` | `#e04ba8` | `#ff9fdc` | neón, carne, veneno arcano |
| hielo | `#7787ad` | `#b1c2db` | `#dfebf5` | `#ffffff` | nieve, blanco, humo, vapor |

Contorno: `#14101c`. `python arte/paleta.py [filtro]` ajusta cualquier sprite a esta paleta (nunca toca `c_ cp_ e_ b_`); pásalo siempre como último paso. En forge usa `mat(ramp=...)` con tonos de la tabla (`[sombra, sombra, base, luz, brillo]`).

## Reglas
1. **Píxel**: 1 px de sprite = 1 px lógico del juego (lienzo de 270 de alto). Nada de sprites dibujados a otra resolución ni reescalados; alfa binario (la transparencia la pone el motor).
2. **Contorno**: 1 px, exterior, siempre `#14101c`, en todo objeto sólido. **Nunca** contornos de color, halos ni brillos alrededor. Fuego, humo y energía pura no llevan contorno negro: su borde es el tono sombra de su rampa.
3. **Luz**: arriba-izquierda. El borde que mira arriba/izquierda sube un tono, el que mira abajo/derecha baja un tono. La sombra en el suelo la dibuja el motor, no el sprite.
4. **Tonos**: 3 por material (sombra, base, luz). El 4.º (brillo) solo en metal pulido, cristal, gemas y energía, y como mucho 1–3 px por pieza. Sin degradados suaves, sin tramado, sin antialias.
5. **Densidad**: una idea por objeto. Como máximo 3 materiales + 1 acento de color por sprite. Ningún detalle de menos de 2 px salvo remaches y brillos. Si no se entiende en 1 segundo a tamaño real, sobra detalle o falta silueta.
6. **Silueta primero**: armas de fuego y tech de **perfil horizontal** mirando a la derecha, cuerpo oscuro (hierro) con un único acento de color; armas cuerpo a cuerpo en **diagonal a 45°**, punta arriba-derecha, hoja de acero partida en cara clara/cara oscura. Objetos e iconos de frente, apoyados, anclaje en la base.
7. **Evoluciones**: cambian la **forma** (una pieza nueva, más tamaño) y el **material** (acero → oro, acero negro, hielo, hueso, plasma…). Mismo contorno, misma luz. Prohibido distinguirlas con halo, aura o tinte.
8. **Iconos 24×24**: el mismo objeto pequeño, mismas reglas; glifos de interfaz en hueso (`tierra`) salvo color con significado (vida rojo, moneda oro, bloqueo acero, correcto verde).
9. **Escenario**: fondos de bajo contraste (solo tonos vecinos de una rampa y sus mezclas, apagados) para que las entidades destaquen; obstáculos y edificios con forge y la misma paleta; nada del suelo compite en saturación con enemigos, monedas o proyectiles.
10. **Color con significado**: oro = botín, rojo = daño/peligro, cian = energía/hielo/turbo, verde = veneno/curación, violeta = arcano/vacío, naranja = fuego.
11. **Legibilidad en partida**: los colores de botín (cian, verde y rojo de gema; oro y bronce de moneda) no se usan en decoración suelta; la decoración no lleva tono brillo ni luces grandes. Los disparos enemigos llevan siempre contorno negro y núcleo claro; los proyectiles de energía del jugador no llevan contorno.
12. **Hierro oscuro**: su borde de luz sube dos tonos (filo claro) para que las armas se lean sobre los paneles oscuros de la interfaz.

## Herramientas (todas en `arte/`)
- `pix.py` motor 2D: se dibuja con códigos de paleta (`'ac2'` = acero tono 2, `'k'` = contorno) y el motor pone luz de borde y contorno. `armas.py` (39 armas: `w_`, `w_*_evo`, `h_`), `objetos.py` (monedas, gemas, `p_ s_ x_ k_ z_ n_`), `iconos.py` (`i_ t_ m_ ev_ u_`).
- forge + paleta: `modelos/coches.py` (`car_`), `modelos/escenario.py` (`o_`, `d_`) usan `pm('rampa')` / `pg('rampa', tono)`; después `pixelize.py` y `paleta.py`.
- `fondos.py` → `fondos/bg_<mundo>.png`; `hoja.py` y `pix.py --sheet` hacen láminas de revisión; `empaquetar.py` al final.
