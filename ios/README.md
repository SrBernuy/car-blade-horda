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

El IPA va sin firmar: Sideloadly lo firma con tu Apple ID al instalarlo.

1. Instala iTunes e iCloud **desde la web de Apple**, no desde la Microsoft Store.
2. Instala [Sideloadly](https://sideloadly.io).
3. Conecta el iPhone por cable y pulsa **Confiar**.
4. Arrastra `CarBladeHorda.ipa` a Sideloadly, escribe tu Apple ID y pulsa **Start**.
5. En el iPhone: **Ajustes → General → VPN y gestión de dispositivos** → tu Apple ID → **Confiar**.
6. Con iOS 16 o posterior, activa **Ajustes → Privacidad y seguridad → Modo de desarrollador** y reinicia.

Con un Apple ID gratuito la app caduca a los 7 días. Para renovarla, repite el paso 4 con el mismo Apple ID y sin borrar la app: conservarás la partida.
