#!/bin/bash
# Solo en macOS con Xcode.  construir.sh iphone -> salida/CarBladeHorda.ipa (sin firmar; la firma Sideloadly)
#                           construir.sh simulador -> salida/sim/CarBladeHorda.app
set -euo pipefail
cd "$(dirname "$0")"
MODO=${1:-iphone}
if [ "$MODO" = simulador ]; then
  SDK=iphonesimulator; DESTINO="$(uname -m)-apple-ios14.0-simulator"; DIR=salida/sim
else
  SDK=iphoneos; DESTINO=arm64-apple-ios14.0; DIR=salida/Payload
fi
APP=$DIR/CarBladeHorda.app
rm -rf "$DIR"; mkdir -p "$APP"
xcrun -sdk $SDK swiftc -O -swift-version 5 -target "$DESTINO" main.swift -o "$APP/CarBladeHorda" \
  -framework UIKit -framework WebKit -framework AVFoundation
cp Info.plist "$APP/"
plutil -convert binary1 "$APP/Info.plist"
printf 'APPL????' > "$APP/PkgInfo"
cp iconos/*.png "$APP/"
cp -R ../www "$APP/www"
codesign --force --sign - "$APP"
if [ "$MODO" != simulador ]; then
  (cd salida && rm -f CarBladeHorda.ipa && zip -qry CarBladeHorda.ipa Payload)
  ls -la salida/CarBladeHorda.ipa
fi
