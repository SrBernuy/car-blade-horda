"""Icono de la app (normal + adaptable) a partir de los sprites. Ejecutar desde la raiz del repositorio"""
from PIL import Image
import os
S='arte/sprites/'
def fondo(n):
    im=Image.new('RGBA',(n,n))
    for y in range(n):
        b=int(y/(n-1)*8)/8
        for x in range(n): im.putpixel((x,y),(int(232-150*b),int(118-90*b),int(44-6*b),255))
    return im
def put(im,p,cx,cy):
    a=Image.open(p).convert('RGBA');a=a.crop(a.getbbox());im.alpha_composite(a,(cx-a.width//2,cy-a.height//2))
def frente(n,c):
    im=Image.new('RGBA',(n,n));k=Image.new('RGBA',(80,80));put(k,S+'w_katana_00.png',40,40);k=k.resize((120,120),0)
    im.alpha_composite(k,(c-56,c-72)) if n>=130 else im.alpha_composite(k.resize((80,80),0),(c-38,c-52)); put(im,S+'car_muscle_02.png',c,c+8); return im
f=fondo(96);f.alpha_composite(frente(96,48))
for d,s in (('mdpi',48),('hdpi',72),('xhdpi',96),('xxhdpi',144),('xxxhdpi',192)):
    os.makedirs(f'android/res/mipmap-{d}',exist_ok=True);f.resize((s,s),0).save(f'android/res/mipmap-{d}/ic_launcher.png')
fondo(144).resize((432,432),0).save('android/res/drawable-nodpi/ic_fondo.png');frente(144,72).resize((432,432),0).save('android/res/drawable-nodpi/ic_frente.png')
v=fondo(144);v.alpha_composite(frente(144,72));v.resize((432,432),0).save('arte/_icono.png')
