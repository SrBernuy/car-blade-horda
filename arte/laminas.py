"""Laminas del README (docs/laminas) a partir de los sprites y de los ids de data.js.  python arte/laminas.py"""
import os, re
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); D = R + '/arte/sprites/'; O = R + '/docs/laminas/'; os.makedirs(O, exist_ok=True)
js = open(R + '/www/js/data.js', encoding='utf8').read()
def sec(a, b): i = js.index(a); return js[i:js.index(b, i)]
ids = lambda s: re.findall(r"^ ?\s*\{id:'(\w+)'", s, re.M)
CH, WP, EN, BO, CA = ids(sec('CB.CHARS', 'CB.WEAPONS =')), ids(sec('CB.WEAPONS =', 'CB.PASSIVES =')), re.findall(r" E\('(\w+)'", js), ids(sec('CB.BOSSES', 'CB.WORLDS')), ids(sec('CB.CARS', 'CB.ENEMIES'))
def lamina(nombre, filas, k, W=1400, sep=14, fondo=(38, 34, 50, 255)):
    fs = []
    for fila in filas:
        L, x, h = [], 0, 0
        for n in fila:
            a = Image.open(D + n + '.png').convert('RGBA'); a = a.crop(a.getbbox()); a = a.resize((a.width * k, a.height * k), 0)
            if L and x + a.width > W: fs.append((L, x - sep, h)); L, x, h = [], 0, 0
            L.append((a, x)); x += a.width + sep; h = max(h, a.height)
        fs.append((L, x - sep, h))
    im = Image.new('RGBA', (W + 2 * sep, sum(h + sep for _, _, h in fs) + sep), fondo); y = sep
    for L, w, h in fs:
        for a, x in L: im.alpha_composite(a, (sep + (W - w) // 2 + x, y + h - a.height))
        y += h + sep
    im.convert('RGB').quantize(128, dither=0).save(O + nombre + '.png', optimize=True); print(nombre, im.size)
lamina('personajes', [[f'cp_{c}_00' for c in CH], [f'c_{c}_run_01' for c in CH]], 2, 1200)
lamina('armas', [[f'w_{w}_00' for w in WP]], 2)
lamina('evoluciones', [[f'w_{w}_evo_00' for w in WP]], 2)
lamina('monstruos', [[f'e_{e}_01' for e in EN]], 2)
lamina('jefes', [[f'b_{b}_00' for b in BO]], 2, 1700)
lamina('coches', [[f'car_{c}_0{d}' for c in CA] for d in (2,)], 2)
