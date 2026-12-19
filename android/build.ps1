# Genera android\salida\CarBladeHorda.apk a partir de www\  (requiere Android SDK, JDK y Python)
$ErrorActionPreference='Stop'
$sdk="$env:LOCALAPPDATA\Android\Sdk"; $bt="$sdk\build-tools\35.0.1"; $jar="$sdk\platforms\android-34\android.jar"
Set-Location $PSScriptRoot
function Test-Step($n){ if($LASTEXITCODE -ne 0){ throw "Fallo en $n" } }
if(Test-Path build){ Remove-Item -Recurse -Force build }; New-Item -ItemType Directory -Force build\classes,build\dex,salida | Out-Null
if(-not (Test-Path debug.keystore)){ & keytool -genkeypair -keystore debug.keystore -storepass android -keypass android -alias key -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=CarBlade" }
& "$bt\aapt2.exe" compile --dir res -o build\res.zip; Test-Step 'aapt2 compile'
& "$bt\aapt2.exe" link -o build\base.apk -I $jar --manifest AndroidManifest.xml --min-sdk-version 24 --target-sdk-version 34 -A ..\www build\res.zip; Test-Step 'aapt2 link'
$ErrorActionPreference='Continue'
& javac -nowarn --release 8 "-Xlint:-options" -cp $jar -d build\classes src\com\carblade\arena\MainActivity.java; Test-Step 'javac'
& "$bt\d8.bat" --release --lib $jar --min-api 24 --output build\dex (Get-ChildItem build\classes -Recurse -Filter *.class).FullName; Test-Step 'd8'
python -I -c "import zipfile;z=zipfile.ZipFile('build/base.apk','a',zipfile.ZIP_DEFLATED);z.write('build/dex/classes.dex','classes.dex');z.close()"; Test-Step 'dex'
& "$bt\zipalign.exe" -f 4 build\base.apk build\aligned.apk; Test-Step 'zipalign'
& "$bt\apksigner.bat" sign --ks debug.keystore --ks-pass pass:android --key-pass pass:android --out salida\CarBladeHorda.apk build\aligned.apk; Test-Step 'firma'
& "$bt\apksigner.bat" verify salida\CarBladeHorda.apk; Test-Step 'verificar'
Get-Item salida\CarBladeHorda.apk | Select-Object Name,Length
