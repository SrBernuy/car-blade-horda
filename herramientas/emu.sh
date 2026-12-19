# uso: emu.sh cap nombre | tap x y (coordenadas en la captura a mitad) | swipe x1 y1 x2 y2 ms
A="$LOCALAPPDATA/Android/Sdk/platform-tools/adb.exe -s emulator-5554"
case $1 in
cap) $A exec-out screencap -p > herramientas/e_$2.png; python -c "
from PIL import Image;import sys
a=Image.open('herramientas/e_$2.png').convert('RGB');a.resize((a.width//2,a.height//2)).save('herramientas/e_$2.png')";;
tap) $A shell input tap $(($2*2)) $(($3*2));;
swipe) $A shell input swipe $(($2*2)) $(($3*2)) $(($4*2)) $(($5*2)) $6;;
esac
