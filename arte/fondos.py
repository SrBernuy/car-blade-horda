"""FONDOS de los 10 mundos: arte/fondos/bg_<mundo>.png 512x512 perfectamente repetibles (todo se dibuja con envoltura).
Regla (ESTILO.md 9): bajo contraste, solo tonos vecinos de una rampa y sus mezclas, apagados; manchas planas, sin degradados.
Uso: python arte/fondos.py [mundo]      (empaquetar.py los copia a www/img)"""
import os, sys
import numpy as np
from PIL import Image
import paleta
D = os.path.dirname(os.path.abspath(__file__)); OUT = D + '/fondos/'; N = 512
def T(ramp, x, gris=0., osc=1.):
    """tono continuo de una rampa: x en 0..3 (0 sombra, 1 base, 2 luz, 3 brillo); gris = apagado; osc = oscurecer"""
    r = [np.array(paleta.rgb(c), float) for c in paleta.RAMPS[paleta.CODE[ramp]]]; i = min(2, int(x)); f = x - i
    c = r[i] * (1 - f) + r[i + 1] * f; g = c.mean(); return np.clip((c * (1 - gris) + g * gris) * osc, 0, 255)
def mix(a, b, f): return np.asarray(a, float) * (1 - f) + np.asarray(b, float) * f
def vnoise(cells, seed):
    rng = np.random.default_rng(seed); g = rng.random((cells, cells)); t = np.arange(N) * cells / N; i = t.astype(int); f = t - i; f = f * f * (3 - 2 * f); j = (i + 1) % cells
    fx = f[None, :]; fy = f[:, None]
    return (g[i][:, i] * (1 - fx) + g[i][:, j] * fx) * (1 - fy) + (g[j][:, i] * (1 - fx) + g[j][:, j] * fx) * fy
def fbm(cells, octs, seed):
    s = np.zeros((N, N)); w = 0
    for k in range(octs): s += vnoise(cells * 2 ** k, seed + 17 * k) / 2 ** k; w += 1 / 2 ** k
    s /= w; lo, hi = np.percentile(s, 1), np.percentile(s, 99); return np.clip((s - lo) / (hi - lo), 0, 1)
def capas(n, cortes, cols):
    return np.array(cols, float)[np.digitize(n, cortes)]
def sh(m, dy, dx): return np.roll(np.roll(m, dy, 0), dx, 1)
def borde(img, m, luz=None, somb=None):
    """relieve de 1 px en el contorno de una mancha: luz arriba-izquierda, sombra abajo-derecha"""
    if luz is not None: img[m & ~(sh(m, 1, 0) & sh(m, 0, 1))] = luz
    if somb is not None: img[m & ~(sh(m, -1, 0) & sh(m, 0, -1))] = somb
def motas(img, col, dens, seed, mask=None, tam=1):
    rng = np.random.default_rng(seed); n = int(N * N * dens); ys = rng.integers(0, N, n); xs = rng.integers(0, N, n)
    for dy in range(tam):
        for dx in range(tam if dy == 0 else max(1, tam - 1)):
            y2, x2 = (ys + dy) % N, (xs + dx) % N; ok = np.ones(n, bool) if mask is None else mask[ys, xs]
            img[y2[ok], x2[ok]] = col
def sello(img, pat, cols, n, seed, mask=None):
    """estampa n veces un motivo pequeño: pat = lista de cadenas, cada caracter indice en cols ('.' = nada)"""
    rng = np.random.default_rng(seed); k = 0; tries = 0
    while k < n and tries < n * 30:
        tries += 1; y, x = int(rng.integers(0, N)), int(rng.integers(0, N))
        if mask is not None and not mask[y, x]: continue
        flip = rng.random() < .5
        for j, row in enumerate(pat):
            r = row[::-1] if flip else row
            for i, ch in enumerate(r):
                if ch != '.': img[(y + j) % N, (x + i) % N] = cols[int(ch)]
        k += 1
def grietas(img, col, n, seed, mask=None, largo=(25, 90), rama=.03, col2=None):
    rng = np.random.default_rng(seed); k = 0; tries = 0
    def walk(x, y, a, L):
        for _ in range(L):
            xi, yi = int(x) % N, int(y) % N
            if mask is not None and not mask[yi, xi]: return
            img[yi, xi] = col
            if col2 is not None: img[(yi + 1) % N, (xi + 1) % N] = col2
            a += rng.normal(0, .35); x += np.cos(a); y += np.sin(a)
            if rng.random() < rama: walk(x, y, a + rng.choice((-1, 1)) * rng.uniform(.5, 1.2), L // 3)
    while k < n and tries < n * 30:
        tries += 1; x, y = rng.uniform(0, N), rng.uniform(0, N)
        if mask is not None and not mask[int(y), int(x)]: continue
        walk(x, y, rng.uniform(0, 6.283), int(rng.integers(*largo))); k += 1
def rect(img, x, y, w, h, col):
    ys = (np.arange(y, y + h) % N)[:, None]; xs = (np.arange(x, x + w) % N)[None, :]; img[ys, xs] = col
def guardar(nombre, img):
    os.makedirs(OUT, exist_ok=True); Image.fromarray(np.clip(img, 0, 255).astype(np.uint8), 'RGB').save(OUT + 'bg_%s.png' % nombre); print('bg', nombre)
PIEDRA = ['.11.', '1002', '.22.']        # guijarro: 0 base, 1 luz, 2 sombra
PIEDRA2 = ['11.', '02.']
MATA = ['1.1..', '.101.', '.000.']        # mata de hierba
HOJA = ['01', '0.']

def carretera():
    s = [T('ti', 1.25, .1), T('ti', 1.45, .1), T('ti', 1.65, .1)]
    img = capas(fbm(5, 3, 1), [.4, .66], s)
    motas(img, T('ti', 1.9, .1), .012, 2); motas(img, T('ti', 1.0, .1), .012, 3)
    am = fbm(5, 2, 7) > .72; a0 = mix(T('pi', 1.5), s[0], .25); a1 = mix(T('pi', 1.85), s[1], .25)
    img[am] = capas(fbm(8, 2, 9), [.55], [a0, a1])[am]
    borde(img, am, mix(a1, s[2], .4), mix(T('pi', .8), s[0], .3))
    inner = am & sh(am, 3, 0) & sh(am, -3, 0) & sh(am, 0, 3) & sh(am, 0, -3)
    for y in (96, 352):
        for x in range(0, N, 40):
            seg = np.zeros((N, N), bool); seg[y:y + 3, x:x + 18] = True; seg &= inner; img[seg] = mix(T('or', 1.6, .2), a1, .35)
    grietas(img, mix(T('pi', .6), a0, .3), 60, 11, inner, (15, 60))
    sello(img, PIEDRA, [s[1] * .93, T('ti', 2.1, .1), T('ti', .9, .1)], 110, 12, ~am); sello(img, PIEDRA2, [s[0], T('ti', 2.0, .1), T('ti', .9, .1)], 200, 13, ~am)
    sello(img, MATA, [mix(T('ov', 1.6, .2), s[1], .35), mix(T('ov', 2.2, .2), s[1], .35)], 90, 14, ~am)
    guardar('carretera', img)

def ciudad():
    a = [T('pi', .95, .1), T('pi', 1.15, .1), T('pi', 1.35, .1)]
    img = capas(fbm(6, 3, 21), [.4, .68], a)
    motas(img, T('pi', 1.6, .1), .014, 22); motas(img, T('pi', .7, .1), .012, 23)
    cm = fbm(5, 2, 24) > .72; c0, c1 = T('pi', 1.75, .25), T('pi', 2.0, .25)
    img[cm] = capas(fbm(10, 2, 25), [.5], [c0, c1])[cm]
    yy, xx = np.mgrid[0:N, 0:N]; junta = ((yy % 32 == 0) | ((xx + (yy // 32) * 16) % 64 == 0)) & cm
    img[junta] = T('pi', 1.3, .2); borde(img, cm, T('pi', 2.3, .25), T('pi', .7, .1))
    for x0 in (120, 376):
        for y in range(0, N, 48):
            seg = np.zeros((N, N), bool); seg[y:y + 20, x0:x0 + 3] = True; seg &= ~cm & (fbm(9, 2, 26) > .35); img[seg] = T('pi', 2.1, .3)
    oil = (fbm(8, 2, 27) > .88) & ~cm; img[oil] = mix(T('hi', .9, .1), a[0], .4)
    grietas(img, T('pi', .45), 70, 28, None, (20, 90), col2=None)
    sello(img, PIEDRA2, [T('pi', 1.5, .1), T('pi', 2.2, .1), T('pi', .6, .1)], 220, 29)
    sello(img, MATA, [mix(T('ov', 1.4, .3), a[1], .4), mix(T('ov', 2.0, .3), a[1], .4)], 50, 30)
    guardar('ciudad', img)

def bosque():
    g = [mix(T('ov', .85), T('ve', .6), .25), mix(T('ov', 1.05), T('ve', .8), .25), mix(T('ov', 1.3), T('ve', 1.0), .25)]
    img = capas(fbm(6, 3, 41), [.38, .7], g)
    dm = fbm(6, 2, 42) > .8; d0, d1 = mix(T('cu', 1.5, .25), g[1], .4), mix(T('cu', 1.8, .25), g[1], .4); img[dm] = capas(fbm(9, 2, 43), [.5], [d0, d1])[dm]; borde(img, dm, None, g[0] * .82)
    motas(img, g[0] * .86, .02, 44, ~dm); motas(img, mix(g[2], T('ve', 1.6), .3), .016, 45, ~dm)
    sello(img, MATA, [mix(g[2], T('ve', 1.5), .35), mix(g[2], T('ve', 2.0), .5)], 420, 46, ~dm)
    sello(img, HOJA, [mix(T('ox', 1.6), g[1], .35), 0], 160, 47); sello(img, HOJA, [mix(T('or', 1.4), g[1], .45), 0], 110, 48)
    sello(img, PIEDRA2, [T('pi', 1.4, .1), T('pi', 2.0, .1), T('pi', .7)], 70, 49)
    guardar('bosque', img)

def pantano():
    m = [mix(T('cu', 1.0), T('ov', .9), .5), mix(T('cu', 1.3), T('ov', 1.1), .5), mix(T('cu', 1.55), T('ov', 1.35), .5)]
    img = capas(fbm(5, 3, 61), [.4, .7], m)
    motas(img, m[0] * .85, .016, 62); motas(img, mix(m[2], T('ov', 2), .3), .012, 63)
    n = fbm(6, 2, 64); pm = n > .76; p0 = mix(T('ve', .9, .4), m[0], .45); p1 = mix(T('ve', 1.25, .35), m[0], .4)
    img[pm] = p0; img[n > .84] = p1; borde(img, pm, mix(T('ve', 2.0, .3), m[1], .3), m[0] * .78)
    sello(img, ['.1.', '1.1', '.1.'], [0, mix(T('ve', 2.4, .2), p1, .3)], 110, 65, sh(pm, 3, 3) & sh(pm, -3, -3))
    sello(img, MATA, [mix(T('ov', 1.7), m[1], .3), mix(T('ov', 2.3), m[1], .3)], 300, 66, ~pm)
    sello(img, PIEDRA2, [T('ov', 1.2, .3), T('ov', 2.0, .3), m[0] * .7], 120, 67, ~pm)
    guardar('pantano', img)

def tundra():
    s = [T('hl', .95, .1), T('hl', 1.25, .1), T('hl', 1.55, .1)]
    img = capas(fbm(5, 3, 81), [.36, .68], s)
    motas(img, T('hl', 2.2), .012, 82); motas(img, T('hl', .6, .1), .006, 83)
    n = fbm(5, 2, 84); im = n > .72; i0 = mix(T('ci', 1.7, .35), s[1], .6); i1 = mix(T('ci', 2.1, .3), s[2], .6)
    img[im] = capas(fbm(7, 2, 85), [.5], [i0, i1])[im]; borde(img, im, T('hl', 2.6), mix(T('ci', 1.0, .2), s[0], .3))
    grietas(img, mix(T('ci', 1.2, .1), i0, .3), 50, 86, sh(im, 2, 2) & sh(im, -2, -2), (15, 70), col2=T('hl', 2.7))
    sello(img, ['.11.', '1100', '.00.'], [s[0] * .93, T('hl', 2.5)], 160, 87, ~im)
    sello(img, MATA, [mix(T('ov', 1.5, .4), s[0], .4), mix(T('ti', 1.6, .3), s[0], .3)], 50, 88, ~im)
    guardar('tundra', img)

def desguace():
    e = [T('ox', .55, .45), T('ox', .8, .45), T('ox', 1.05, .45)]
    img = capas(fbm(6, 3, 101), [.4, .68], e)
    motas(img, e[0] * .82, .016, 102); motas(img, T('ox', 1.7, .3), .01, 103)
    oil = fbm(7, 2, 104) > .84; img[oil] = mix(T('hi', .8, .1), e[0], .4); borde(img, oil, mix(T('hi', 1.6, .1), e[1], .4), None)
    rng = np.random.default_rng(105)
    for _ in range(26):
        x, y, w, h = int(rng.integers(0, N)), int(rng.integers(0, N)), int(rng.integers(14, 40)), int(rng.integers(10, 28))
        c = mix(T('pi', 1.4, .2), e[1], .3) if rng.random() < .6 else mix(T('ox', 1.6, .2), e[1], .3)
        rect(img, x, y, w, h, c); rect(img, x, y, w, 1, c * 1.14); rect(img, x, y, 1, h, c * 1.14); rect(img, x, y + h - 1, w, 1, c * .74); rect(img, x + w - 1, y, 1, h, c * .74)
        for (i, j) in ((2, 2), (w - 3, 2), (2, h - 3), (w - 3, h - 3)): rect(img, x + i, y + j, 1, 1, c * .68)
    sello(img, ['.11.', '1002', '1002', '.22.'], [T('hi', 1.4), T('hi', 2.2), T('hi', .5)], 70, 106)
    sello(img, PIEDRA2, [T('ox', 1.5, .2), T('ox', 2.2, .2), e[0] * .7], 220, 107)
    grietas(img, e[0] * .74, 40, 108, None, (15, 50))
    guardar('desguace', img)

def volcan():
    r = [T('hi', .55), T('hi', .9), mix(T('hi', 1.2), T('pi', 1), .5)]
    img = capas(fbm(6, 3, 121), [.42, .72], r)
    motas(img, T('pi', 1.5, .2), .01, 122); motas(img, T('hi', .2), .014, 123)
    n = fbm(6, 2, 124); zona = fbm(4, 2, 125) > .4; d = np.abs(n - .5)
    img[(d < .026) & zona] = mix(T('ro', .4), r[0], .3); img[(d < .016) & zona] = T('fu', .5, .1); img[(d < .008) & zona] = T('fu', 1.6); img[(d < .003) & zona] = T('fu', 2.6)
    grietas(img, T('hi', .1), 50, 126, d > .05, (15, 60))
    sello(img, PIEDRA, [r[2], T('pi', 1.7, .1), T('hi', .2)], 120, 127, d > .05); sello(img, ['1'], [0, T('fu', 1.2)], 160, 128, d > .04)
    guardar('volcan', img)

def neon():
    b = [T('hi', .55), T('hi', .8), T('hi', 1.05)]
    img = np.zeros((N, N, 3)); rng = np.random.default_rng(141); segs = []
    def split(x, y, w, h, d):
        if d > 0 and (w > 70 or h > 70) and (rng.random() < .9 or d > 2):
            if w >= h: c = int(w * rng.uniform(.35, .65)) // 8 * 8; split(x, y, c, h, d - 1); split(x + c, y, w - c, h, d - 1)
            else: c = int(h * rng.uniform(.35, .65)) // 8 * 8; split(x, y, w, c, d - 1); split(x, y + c, w, h - c, d - 1)
        else:
            col = b[int(rng.integers(0, 3))]; rect(img, x, y, w, h, col); rect(img, x, y, w, 1, col * 1.22); rect(img, x, y, 1, h, col * 1.22)
            rect(img, x, y + h - 1, w, 1, T('hi', .15)); rect(img, x + w - 1, y, 1, h, T('hi', .15))
            for (i, j) in ((3, 3), (w - 4, 3), (3, h - 4), (w - 4, h - 4)): rect(img, x + i, y + j, 1, 1, col * 1.35)
            segs.append((x, y, w, h))
    split(0, 0, N, N, 5)
    motas(img, T('hi', 1.4), .006, 142)
    for k, (x, y, w, h) in enumerate(segs):
        if rng.random() < .3:
            c = 'ci' if rng.random() < .55 else 'mg'; hor = rng.random() < .5; L = (w if hor else h) - 10
            if L < 16: continue
            if hor: rect(img, x + 5, y + h // 2 - 1, L, 3, mix(T(c, .4), b[0], .35)); rect(img, x + 5, y + h // 2, L, 1, T(c, 1.9, .1))
            else: rect(img, x + w // 2 - 1, y + 5, 3, L, mix(T(c, .4), b[0], .35)); rect(img, x + w // 2, y + 5, 1, L, T(c, 1.9, .1))
        elif rng.random() < .25 and w > 24 and h > 24:
            for i in range(4, w - 6, 4): rect(img, x + i, y + h // 2 - 3, 2, 6, T('hi', .2))
    guardar('neon', img)

def necropolis():
    e = [mix(T('pi', .9), T('vi', .3), .2), mix(T('pi', 1.1), T('vi', .5), .2), mix(T('pi', 1.3), T('vi', .7), .2)]
    img = capas(fbm(6, 3, 161), [.4, .7], e)
    motas(img, e[0] * .82, .016, 162); motas(img, T('pi', 1.8, .1), .01, 163)
    lm = fbm(5, 2, 164) > .72; l0, l1 = mix(T('pi', 1.4, .15), e[1], .3), mix(T('pi', 1.6, .15), e[1], .3)
    yy, xx = np.mgrid[0:N, 0:N]; fila = yy // 20; col = (xx + (fila % 2) * 14) // 28
    h = (np.sin(fila * 12.9898 + col * 78.233) * 43758.5453) % 1
    img[lm] = np.where((h > .5)[..., None], l1, l0)[lm]
    junta = ((yy % 20 == 0) | ((xx + (fila % 2) * 14) % 28 == 0)) & lm; img[junta] = e[0] * .8
    falta = lm & (h < .12); img[falta] = e[1][None, :]
    borde(img, lm, T('pi', 1.9, .15), e[0] * .74)
    grietas(img, e[0] * .68, 45, 165, None, (15, 60))
    sello(img, MATA, [mix(T('ov', 1.3, .4), e[1], .4), mix(T('ti', 1.5, .4), e[1], .4)], 160, 166, ~lm)
    sello(img, PIEDRA2, [T('pi', 1.6, .1), T('pi', 2.3, .1), e[0] * .7], 150, 167, ~lm)
    guardar('necropolis', img)

def abismo():
    v = [mix(T('vi', 0), T('hi', 0), .55) * .8, mix(T('vi', 0), T('hi', 0), .4), mix(T('vi', .35), T('hi', .4), .4)]
    img = capas(fbm(5, 3, 181), [.45, .75], v)
    neb = fbm(5, 2, 182) > .8; img[neb] = mix(T('vi', .7), v[2], .72); borde(img, neb, mix(T('vi', 1.2), v[2], .6), None)
    n = fbm(6, 2, 183); d = np.abs(n - .5); zona = fbm(4, 2, 184) > .55
    img[(d < .02) & zona] = mix(T('vi', .9), v[1], .3); img[(d < .009) & zona] = T('vi', 1.8); img[(d < .003) & zona] = T('mg', 2.6)
    motas(img, T('vi', 1.4), .004, 185); motas(img, T('hl', 1.6), .0016, 186); motas(img, T('ci', 1.8), .0008, 187)
    sello(img, ['.1.', '101', '.1.'], [T('hl', 2.8), T('vi', 2.2)], 36, 188)
    sello(img, ['11.', '100', '.00'], [v[0] * .7, mix(T('vi', 1.1), v[2], .4)], 90, 189)
    guardar('abismo', img)

MUNDOS = dict(carretera=carretera, ciudad=ciudad, bosque=bosque, pantano=pantano, tundra=tundra, desguace=desguace, volcan=volcan, neon=neon, necropolis=necropolis, abismo=abismo)
if __name__ == '__main__':
    for k, f in MUNDOS.items():
        if len(sys.argv) < 2 or sys.argv[1] in k: f()
    if '--hoja' in sys.argv or len(sys.argv) < 2:   # contacto: 300x300 de cada fondo, mosaico 2x2 reducido para ver la repeticion
        ims = [Image.open(OUT + 'bg_%s.png' % k) for k in MUNDOS]
        sh_ = Image.new('RGB', (5 * 300 + 4 * 6, 2 * 300 + 6), (0, 0, 0))
        for i, im in enumerate(ims): sh_.paste(im.crop((0, 0, 300, 300)), ((i % 5) * 306, (i // 5) * 306))
        sh_.save(D + '/_fondos.png')
