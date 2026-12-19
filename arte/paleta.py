"""PALETA MAESTRA de Car Blade: Horda (ver ESTILO.md). 16 rampas x 4 tonos (sombra, base, luz, brillo) + contorno.
  python arte/paleta.py [filtro,filtro]   ajusta arte/sprites/*.png a la paleta (nunca toca c_ cp_ e_ b_)
  python arte/paleta.py --check [filtro]  solo informa de cuantos pixeles estan fuera de paleta
En modelos de forge:  exec(open(ROOT+'/paleta.py').read())  y luego  pm('acero'), pm('oxido',grain=.3), pg('fuego',2) ..."""
import os, sys
RAMPS = {
 'acero':  ['#3a4560', '#6c7d99', '#a7b6c9', '#edf3f8'],
 'hierro': ['#1f1d2e', '#34364a', '#53586f', '#868fa8'],
 'madera': ['#472a26', '#744730', '#a36b3b', '#d09a58'],
 'cuero':  ['#2b1d24', '#48302f', '#6b473b', '#946a50'],
 'oro':    ['#7d4a1e', '#c58a2c', '#f6c945', '#fff3b0'],
 'rojo':   ['#56182e', '#9c2a36', '#d8383a', '#ff8466'],
 'fuego':  ['#a5311f', '#e8762c', '#ffb53c', '#fff2a6'],
 'cian':   ['#1d4a74', '#2a8cae', '#4fd1d9', '#cdfcf5'],
 'violeta':['#371c5c', '#6835a6', '#a25ee0', '#e2b8ff'],
 'verde':  ['#1c4636', '#36883e', '#7cc840', '#d6f47e'],
 'piedra': ['#2d293b', '#4d495d', '#7b7787', '#b3afb8'],
 'tierra': ['#5b4139', '#957159', '#c9a77d', '#f1dfb4'],
 'oxido':  ['#48232a', '#823f2c', '#b5602f', '#df9458'],
 'oliva':  ['#242d2a', '#45543b', '#72824b', '#a9b570'],
 'magenta':['#561846', '#a52a76', '#e04ba8', '#ff9fdc'],
 'hielo':  ['#7787ad', '#b1c2db', '#dfebf5', '#ffffff'],
}
CONTORNO = '#14101c'
# codigos cortos para dibujar: 'ac2' = acero tono 2 (luz); 'k' = contorno
CODE = dict(ac='acero', hi='hierro', ma='madera', cu='cuero', or_='oro', ro='rojo', fu='fuego', ci='cian', vi='violeta', ve='verde',
            pi='piedra', ti='tierra', ox='oxido', ov='oliva', mg='magenta', hl='hielo')
CODE['or'] = CODE.pop('or_')
BRILLA = {'acero', 'hierro', 'oro', 'cian', 'violeta', 'magenta', 'fuego', 'hielo', 'verde'}   # rampas que admiten el tono 3 por luz de borde
def rgb(h): h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))
def hexa(code):
    """'ac2' -> '#a7b6c9' ; 'k' -> contorno"""
    return CONTORNO if code == 'k' else RAMPS[CODE[code[:-1]]][int(code[-1])]
def todos():
    return [rgb(CONTORNO)] + [rgb(c) for r in RAMPS.values() for c in r]

# ---- ayuda para forge (se ejecuta dentro de Blender con exec; 'mat' viene de forge.py) ----
def r5(nombre, metal=False):
    r = RAMPS[CODE.get(nombre, nombre)]
    return [r[0], r[0], r[1], r[2], r[3]] if metal else [r[0], r[0], r[1], r[2], r[2]]
def pm(nombre, grain=0.0, metal=False, osc=0):
    """material de forge con los tonos de la rampa. osc=1: un paso mas oscuro (para piezas en sombra)"""
    r = RAMPS[CODE.get(nombre, nombre)]
    if osc: rr = [CONTORNO, r[0], r[0], r[1], r[2]]
    else: rr = r5(nombre, metal)
    return mat(rr[2], metal=metal, grain=grain, ramp=rr)
def pg(nombre, tono=2):
    """material luminoso plano (faros, lava, neon) en un tono exacto de la rampa"""
    return mat(RAMPS[CODE.get(nombre, nombre)][tono], glow=True)

def ajustar(a, keep_alpha=True):
    """array RGBA uint8 -> mismo array con cada pixel opaco llevado al color mas cercano de la paleta (alfa binario)."""
    import numpy as np
    P = np.array(todos(), np.float32)
    op = a[..., 3] > 127
    px = a[..., :3][op].astype(np.float32)
    if len(px):
        u, inv = np.unique(px.astype(np.uint8), axis=0, return_inverse=True)
        uf = u.astype(np.float32); rm = (uf[:, None, 0] + P[None, :, 0]) / 2
        d = uf[:, None, :] - P[None, :, :]
        dist = (2 + rm / 256) * d[..., 0] ** 2 + 4 * d[..., 1] ** 2 + (2 + (255 - rm) / 256) * d[..., 2] ** 2
        near = P[dist.argmin(1)].astype(np.uint8)
        a[..., :3][op] = near[inv.reshape(-1)]
    a[..., 3] = np.where(op, 255, 0); a[~op] = 0
    return a
AJENOS = ('c_', 'cp_', 'e_', 'b_')
def _cli():
    import glob, numpy as np
    from PIL import Image
    D = os.path.dirname(os.path.abspath(__file__)); args = [x for x in sys.argv[1:] if not x.startswith('--')]
    flt = args[0].split(',') if args else None; check = '--check' in sys.argv
    pal = set(todos()); n = bad = 0
    for f in sorted(glob.glob(D + '/sprites/*.png')):
        b = os.path.basename(f)
        if b.startswith(AJENOS): continue
        if flt and not any(q in b for q in flt): continue
        a = np.array(Image.open(f).convert('RGBA')); n += 1
        if check:
            op = a[..., 3] > 0; cols = set(map(tuple, a[..., :3][op].tolist())) - pal
            if cols: bad += 1; print('fuera de paleta:', b, len(cols))
        else:
            Image.fromarray(ajustar(a)).save(f)
    print('paleta:', n, 'sprites', ('(%d con colores ajenos)' % bad) if check else 'ajustados')
if __name__ == '__main__' and 'bpy' not in sys.modules: _cli()
