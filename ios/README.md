# Car Blade: Horda en iPhone y iPad

App nativa en Swift (`main.swift`) que muestra la carpeta `www` a pantalla completa. Requiere iOS 14 o posterior.

![La partida en un iPhone con Dynamic Island](../docs/capturas/iphone.png)

Además de abrir el juego, la app:
- fija la pantalla en horizontal y retrasa los gestos del borde para que no interrumpan la partida;
- convierte la vibración del juego en respuesta háptica;
- guarda una segunda copia de la partida, por si iOS vacía el almacenamiento web;
- respeta el interruptor de silencio y deja sonar tu música de fondo.

## Compilar sin un Mac (GitHub Actions)

El flujo [`ios.yml`](../.github/workflows/ios.yml) se ejecuta al subir cambios en `www/` o `ios/`, y también a mano desde **Actions → iOS → Run workflow**. Deja dos descargas al final de la página de la ejecución:
- **CarBladeHorda-ipa**: la app, sin firmar.
- **capturas**: el menú y una partida en un iPhone simulado.

## Compilar en un Mac

Con Xcode instalado:

```bash
bash ios/construir.sh iphone      # ios/salida/CarBladeHorda.ipa
bash ios/construir.sh simulador   # ios/salida/sim/CarBladeHorda.app
```

## Instalar en tu iPhone desde Windows

Guía rápida con los enlaces de descarga: [INSTALAR-IPHONE.md](../INSTALAR-IPHONE.md).
