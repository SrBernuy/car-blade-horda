<p align="center"><img src="docs/icono.png" width="140" alt="Icono de Car Blade: Horda"></p>
<h1 align="center">Car Blade: Horda</h1>
<p align="center">Un survivor en pixel art donde, cuando la horda te rodea, te subes al coche.</p>
<p align="center"><b>Android</b> · <b>iPhone y iPad</b> · <b>Navegador</b></p>
<p align="center"><a href="https://srbernuy.github.io/car-blade-horda/"><b>▶ Jugar en el navegador</b></a></p>
<p align="center">© 2026 SrBernuy · <a href="LICENCIA.md">Libre para uso no comercial</a></p>

![Partida en el Bosque Maldito](docs/capturas/juego.gif)

Car Blade: Horda es un juego de acción que he creado yo para móvil, en la línea de *Vampire Survivors*. Te mueves con un dedo, las armas atacan solas y en cada nivel eliges una mejora. Lo que lo hace distinto es el **turbo**: cada baja lo carga y, al llenarse, aparece tu coche de combate y pasas de huir de la horda a atropellarla.

## Qué tiene

| | |
|---|---|
| **10 mundos** | De la Carretera Muerta al Vacío, cada uno con sus enemigos, su música y su jefe |
| **39 armas** | Katanas, motosierra, arpón, rayo láser… y una evolución distinta para cada una |
| **10 personajes** | Con arma inicial, habilidad y maestría propias |
| **8 coches** | Del buggy al Tanque Juicio Final, cada uno con su habilidad |
| **30 monstruos y 10 jefes** | Con once comportamientos y diez patrones de ataque |
| **8 modos** | Historia, Carrera Mortal, Sin Fin, Asalto a Jefes, Defensa, Caos, Cristal y Desafío Diario |
| **12 eventos** | Eclipse, meteoritos, estampida, mercader errante, cofre maldito… |
| **Progresión** | 4 árboles con 60 habilidades, forja, garaje, 69 logros y 3 dificultades |
| **3 partidas guardadas** | Cada una con su progreso; se cambian desde Ajustes |
| **Controles táctiles** | Joystick dinámico, joystick fijo o cruceta de flechas, en 4 tamaños |

La campaña está pensada para unas 10 horas, de forma aproximada.

## Capturas

| | |
|---|---|
| ![Carretera Muerta](docs/capturas/carretera.png) | ![Al volante en la ciudad](docs/capturas/coche.png) |
| ![Jefe: Kaiju-9](docs/capturas/jefe_kaiju.png) | ![Jefe: La Parca Real](docs/capturas/jefe_parca.png) |
| ![Tundra Helada](docs/capturas/tundra.png) | ![Necrópolis](docs/capturas/necropolis.png) |
| ![Árbol de habilidades](docs/capturas/habilidades.png) | ![Armería](docs/capturas/armeria.png) |
| ![Personajes](docs/capturas/personajes.png) | ![Subida de nivel](docs/capturas/subir_nivel.png) |

## El arte

Todo el juego comparte una paleta de 64 colores, una sola dirección de luz y un contorno de un píxel. Las reglas están en [arte/ESTILO.md](arte/ESTILO.md).

![Personajes](docs/laminas/personajes.png)
![Jefes](docs/laminas/jefes.png)
![Monstruos](docs/laminas/monstruos.png)
![Armas](docs/laminas/armas.png)
![Evoluciones](docs/laminas/evoluciones.png)
![Coches](docs/laminas/coches.png)

Los sprites se generan con código: personajes, monstruos, armas, efectos e iconos salen de una librería propia de dibujo a píxel, y los coches y el escenario se modelan en Blender y se convierten a pixel art.

## Cómo está hecho

JavaScript sin dependencias. La acción se pinta en un Canvas 2D de 270 píxeles de alto que se amplía sin suavizado, y los menús son HTML y CSS. El sonido y la música se sintetizan con WebAudio, así que no hay ni un archivo de audio. Android e iOS son envoltorios nativos muy finos alrededor de la misma carpeta `www`.

```
www/           El juego: index.html, js/, css/ e img/
android/       App de Android (Java) y su script de compilación
ios/           App de iPhone y iPad (Swift) y su script de compilación
arte/          Generadores de sprites, paleta, guía de estilo y empaquetador
herramientas/  Pruebas automáticas, simulador de campañas y fuente de píxel
docs/          Diseño técnico, capturas y láminas
prototipo/     La primera versión, de cuando todo eran círculos
```

El diseño técnico, con la API de cada módulo, está en [docs/DISENO.md](docs/DISENO.md).

## Jugar y compilar

El APK y el IPA ya compilados están en [Releases](../../releases).

**Navegador.** Juega en [srbernuy.github.io/car-blade-horda](https://srbernuy.github.io/car-blade-horda/), también desde el móvil: en iPhone, Safari → Compartir → **Añadir a pantalla de inicio** para tenerlo como una app. En local, abre `www/index.html`. Teclado: WASD para moverte, espacio para esquivar y E para el coche.

**Android.** Necesita el SDK de Android (plataforma 34 y build-tools 35.0.1), un JDK y Python. Desde Windows:

```powershell
powershell -ExecutionPolicy Bypass -File android/build.ps1
```

El APK queda en `android/salida/CarBladeHorda.apk`.

**iPhone y iPad.** Para instalarlo desde Windows en 5 minutos: [INSTALAR-IPHONE.md](INSTALAR-IPHONE.md). Para compilarlo, en macOS con Xcode o en GitHub Actions: [ios/README.md](ios/README.md).

## Pruebas

```bash
# 80 partidas: los 8 modos en los 10 mundos, rotando personajes, coches y armas
node --experimental-websocket herramientas/cdp.mjs herramientas/pruebas/partidas.mjs

# Campañas completas con un bot que juega y compra mejoras (8 a la vez)
node herramientas/sim/run.js 8

# Rehacer el atlas de sprites, las láminas y las capturas de este README
python arte/empaquetar.py
python arte/laminas.py
node --experimental-websocket herramientas/cdp.mjs herramientas/capturas.mjs 1200 540
```

Las pruebas usan Chrome instalado en su ruta habitual de Windows y Node 20 o posterior.

## Estado

- [x] Juego completo en Android, probado en emulador
- [x] App de iPhone y iPad, probada en simulador
- [x] v2.1: 3 ranuras de guardado y modos de control (dinámico, fijo, flechas)
- [ ] Medir el rendimiento en móviles de gama baja
- [ ] Equilibrar Pesadilla e Infierno
- [ ] Publicar en tiendas

## Créditos

Los diseños de armas se inspiran en packs de dominio público (CC0) de OpenGameArt: [Idylwild's Arsenal](https://opengameart.org/content/idylwilds-arsenal), [Futuristic Guns](https://opengameart.org/content/futuristic-guns-weapons-and-items) y [Eradication Wars](https://opengameart.org/node/179619). Ningún sprite está copiado de ellos.

## Licencia

© 2026 SrBernuy. Puedes jugar, estudiar, modificar y compartir el juego **siempre que no sea con fines comerciales** y mantengas el aviso de autoría.

- **Código:** [PolyForm Noncommercial 1.0.0](LICENSE)
- **Arte y textos:** [CC BY-NC-SA 4.0](LICENSE-ARTE.txt)

Qué está permitido y qué no, en español: [LICENCIA.md](LICENCIA.md). Para un uso comercial, pide permiso.
