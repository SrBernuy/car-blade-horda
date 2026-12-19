# Instalar en iPhone desde Windows

No hace falta un Mac.

## 1. Descarga
- **iTunes** (versión web, no la de Microsoft Store): [64 bits](https://www.apple.com/itunes/download/win64) · [32 bits](https://www.apple.com/itunes/download/win32)
- **iCloud** (versión web): [iCloudSetup.exe](https://updates.cdn-apple.com/2020/windows/001-39935-20200911-1A70AA56-F448-11EA-8CC0-99D41950005E/iCloudSetup.exe)
- **Sideloadly**: [sideloadly.io](https://sideloadly.io)
- **El juego**: `CarBladeHorda.ipa` en [Releases](../../releases/latest)

Si tenías iTunes o iCloud de la Microsoft Store, desinstálalos antes. Instala todo y reinicia el PC.

## 2. Instala
1. Conecta el iPhone por cable, desbloquéalo y pulsa **Confiar**.
2. Abre Sideloadly, pulsa el **⚙** y en **Anisette Authentication** marca **Fake2 Anisette**. Pulsa **OK**.
3. Arrastra `CarBladeHorda.ipa`, escribe tu Apple ID y pulsa **Start**.
4. En el iPhone: **Ajustes → General → VPN y gestión de dispositivos** → tu Apple ID → **Confiar**.
5. Con iOS 16 o posterior: **Ajustes → Privacidad y seguridad → Modo de desarrollador** → activar y reiniciar.

## A tener en cuenta
- Con un Apple ID gratis la app **caduca a los 7 días**. Repite el paso 3 sin borrar la app y conservas la partida.
- Si sale **error 503**, Apple está frenando los intentos: espera al menos 30 minutos y prueba una sola vez.
- Si quieres compilar el IPA tú mismo, mira [ios/README.md](ios/README.md).
