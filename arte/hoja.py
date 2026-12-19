"""hoja de revision con frames elegidos: python arte/hoja.py salida.png escala "nombre:0,3,6 nombre2 ..." [fondo.png]"""
import sys, os
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)) + '/sprites/'
out, s, spec = sys.argv[1], int(sys.argv[2]), sys.argv[3].split()
ims = []
for q in spec:
    n, _, fr = q.partition(':')
    cnt = int(open(D + n + '.txt').read().split()[2]); frs = [int(v) for v in fr.split(',')] if fr else range(cnt)
    for k in frs:
        a = Image.open(D + '%s_%02d.png' % (n, k % cnt)).convert('RGBA'); bb = a.getbbox(); a = a.crop(bb) if bb else a
        ims.append(a.resize((a.width * s, a.height * s), 0))
W = 1500; x = y = rh = 0; pos = []
for a in ims:
    if x + a.width > W: x = 0; y += rh + 8; rh = 0
    pos.append((a, x, y)); x += a.width + 8; rh = max(rh, a.height)
im = Image.new('RGBA', (W, y + rh + 8), (96, 112, 84, 255))
if len(sys.argv) > 4:
    t = Image.open(sys.argv[4]).convert('RGBA'); t = t.resize((t.width * s, t.height * s), 0)
    for yy in range(0, im.height, t.height):
        for xx in range(0, W, t.width): im.paste(t, (xx, yy))
for a, x, y in pos: im.paste(a, (x, y), a)
im.save(out); print(out, im.size, len(ims))
