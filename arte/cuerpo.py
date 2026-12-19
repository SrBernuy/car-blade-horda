"""CUERPO - figuras articuladas dibujadas a pixel sobre pix.Art (misma paleta, luz y contorno que las armas).
REGLA: ninguna esfera/elipse/capsula para cabezas, cuerpos o extremidades. Todo son poligonos (miembros con codo y rodilla
en inglete) y mapas de pixel a mano para caras. Origen del dibujo = punto del suelo entre los pies; y negativa = arriba; mira a +X.
  miembro(a, pts, anchos, color)          polilinea gruesa de quads con articulaciones puntiagudas
  sello(a, filas, x, y, pal, anc)         mapa de pixel a mano, encajado a la rejilla
  articula(q, pose) -> J                  esqueleto humanoide (cadera, rodillas, tobillos, hombros, codos, manos, nuca)
  anim(nombre, fn, n, win)                fn(a, t, i) -> sprites/nombre_FF.png con ventana fija
  python arte/cuerpo.py --rev salida.png escala nombre,nombre2 [fondo.png]     tiras de animacion ampliadas"""
import math, os, sys, glob
import numpy as np
from PIL import Image
import pix
from pix import Art, S, guardar, want, OUT, sin, cos, pi, tau

def V(ang, L=1.0):
    """0 = hacia abajo, positivo = hacia delante (+X)"""
    r = math.radians(ang); return (sin(r) * L, cos(r) * L)
def mas(p, ang, L):
    r = math.radians(ang); return (p[0] + sin(r) * L, p[1] + cos(r) * L)
def lerp(a, b, u): return a + (b - a) * u
def mix(p, q, u): return (p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u)
def sm(p, q): return (p[0] + q[0], p[1] + q[1])
def rotp(p, deg, o=(0, 0)):
    r = math.radians(deg); x, y = p[0] - o[0], p[1] - o[1]; return (o[0] + x * cos(r) - y * sin(r), o[1] + x * sin(r) + y * cos(r))
def ciclo(keys, t):
    """interpola ciclicamente una lista de valores (o tuplas) en t [0,1)"""
    n = len(keys); u = (t % 1) * n; i = int(u) % n; f = u - int(u); a, b = keys[i], keys[(i + 1) % n]
    if isinstance(a, (tuple, list)): return tuple(lerp(x, y, f) for x, y in zip(a, b))
    return lerp(a, b, f)
def onda(t, f=0, k=1): return sin(tau * (t * k + f))

def miembro(a, pts, ws, c, f=0, g=0, miter=1.45):
    """polilinea gruesa: un quad por tramo y, en cada articulacion, la cuña exterior en inglete (codo/rodilla angulosos)"""
    n = len(pts); ws = list(ws) if isinstance(ws, (list, tuple)) else [ws] * n
    nor = []; dirs = []
    for i in range(n - 1):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]; l = math.hypot(x1 - x0, y1 - y0) or 1e-6
        dirs.append(((x1 - x0) / l, (y1 - y0) / l)); nor.append((-(y1 - y0) / l, (x1 - x0) / l))
    for i in range(n - 1):
        (x0, y0), (x1, y1) = pts[i], pts[i + 1]; nx, ny = nor[i]; w0, w1 = ws[i] / 2, ws[i + 1] / 2
        a.poly([(x0 + nx * w0, y0 + ny * w0), (x1 + nx * w1, y1 + ny * w1), (x1 - nx * w1, y1 - ny * w1), (x0 - nx * w0, y0 - ny * w0)], c, f, g)
    for i in range(1, n - 1):
        x, y = pts[i]; (ax_, ay_), (bx, by) = nor[i - 1], nor[i]; w = ws[i] / 2
        bis = (ax_ + bx, ay_ + by); bl = math.hypot(*bis)
        if bl < 1e-4: continue
        ins = (dirs[i][0] - dirs[i - 1][0], dirs[i][1] - dirs[i - 1][1])
        s_ = -1 if (bis[0] * ins[0] + bis[1] * ins[1]) > 0 else 1
        m = min(miter, 2 / bl) * w
        a.poly([(x, y), (x + s_ * ax_ * w, y + s_ * ay_ * w), (x + s_ * bis[0] / bl * m, y + s_ * bis[1] / bl * m), (x + s_ * bx * w, y + s_ * by * w)], c, f, g)

def sello(a, filas, x, y, pal, anc=(0, 0), glow=''):
    """mapa de pixel dibujado a mano. filas = cadenas; pal = {caracter: codigo de paleta}; '.' o ' ' = vacio; '_' = borra.
    El pixel anc=(columna, fila) del mapa cae en el punto local (x, y), redondeado a la rejilla."""
    X, Y = a.P(x, y); X = int(math.floor(X / S + .5)) - anc[0]; Y = int(math.floor(Y / S + .5)) - anc[1]
    old = a.m; a.m = (1, 0, 0, 1, 0, 0)
    try:
        for j, r in enumerate(filas):
            i = 0; L = len(r)
            while i < L:
                ch = r[i]
                if ch in ' .': i += 1; continue
                k = i
                while k < L and r[k] == ch: k += 1
                if ch == '_': a.hole(X + i, Y + j, X + k, Y + j + 1)
                else: a.px(X + i, Y + j, pal[ch], k - i, 1, 1, 1 if ch in glow else 0)
                i = k
    finally: a.m = old
def espejo(filas): return [r[::-1] for r in filas]

# ------------------------------------------------------------------ esqueleto humanoide
class Q:
    """proporciones en px. hombros/caderas en 3/4: N = lado cercano (atrasado), F = lado lejano (adelantado)"""
    def __init__(s, **k):
        s.muslo = 7.5; s.espi = 7.0; s.talon = 2.0; s.torso = 10.0; s.cuello = 1.0
        s.brazo = 5.6; s.ante = 5.0; s.hN = (-2.4, 1.8); s.hF = (2.6, 2.0); s.cN = -1.1; s.cF = 1.5; s.pie = (-1.7, 3.9)
        s.__dict__.update(k)
POSE0 = dict(tA=0, kA=0, fA=0, tB=0, kB=0, fB=0, aA=0, eA=0, aB=0, eB=0, lean=0, air=0, x=0, resp=0)
def articula(q, po):
    p = dict(POSE0); p.update(po)
    def leg(t, k, hx):
        kn = mas((hx, 0), t, q.muslo); return kn, mas(kn, t - k, q.espi)
    kA, anA = leg(p['tA'], p['kA'], q.cN); kB, anB = leg(p['tB'], p['kB'], q.cF)
    def suela(an, f):
        r = math.radians(f); return an[1] + max(x * sin(r) + q.talon * cos(r) for x in q.pie)
    hy = -max(suela(anA, p['fA']), suela(anB, p['fB'])) - p['air']; hx = p['x']
    sh = lambda pt: (pt[0] + hx, pt[1] + hy)
    J = dict(C=(hx, hy), hA=sh((q.cN, 0)), hB=sh((q.cF, 0)), kA=sh(kA), kB=sh(kB), tA=sh(anA), tB=sh(anB), fA=p['fA'], fB=p['fB'], lean=p['lean'], po=p, q=q)
    T = q.torso + p['resp']
    tor = lambda x, y: rotp((hx + x, hy + y), p['lean'], (hx, hy))
    J['tor'] = tor; J['T'] = T
    J['sA'] = tor(q.hN[0], -T + q.hN[1]); J['sB'] = tor(q.hF[0], -T + q.hF[1]); J['N'] = tor(.4, -T - q.cuello)
    for s_ in 'AB':
        el = mas(J['s' + s_], p['a' + s_], q.brazo); J['e' + s_] = el
        J['am' + s_] = p['a' + s_] + p['e' + s_]; J['m' + s_] = mas(el, J['am' + s_], q.ante)
    return J

def correr(t, amp=1.0, lean=11, arma=True, bra=1.0):
    """ciclo de carrera de 6 claves: contacto, recogida, impulso/vuelo (x2 con piernas cambiadas)"""
    TH = [40, 12, -26, -20, 22, 50]; KN = [8, 42, 14, 88, 104, 58]; FT = [-14, 0, 32, 55, 22, -4]; AIR = [0, 0, 1.6, 0, 0, 1.6]
    AB = [36, 12, -30, -38, -8, 28]; EB = [88, 82, 58, 52, 70, 86]
    AA = [-14, -8, 4, 10, 2, -10]; EA = [98, 92, 82, 78, 86, 94]
    p = dict(tA=ciclo(TH, t) * amp, kA=ciclo(KN, t) * (.6 + .4 * amp), fA=ciclo(FT, t), tB=ciclo(TH, t + .5) * amp, kB=ciclo(KN, t + .5) * (.6 + .4 * amp), fB=ciclo(FT, t + .5),
             aB=ciclo(AB, t) * bra, eB=ciclo(EB, t), lean=lean, air=ciclo(AIR, t) * amp)
    if arma: p.update(aA=ciclo(AA, t), eA=ciclo(EA, t))
    else: p.update(aA=ciclo(AB, t + .5) * bra, eA=ciclo(EB, t + .5))
    return p
def quieto(t, arma=True):
    b = onda(t)
    p = dict(tA=-7, kA=5, tB=11, kB=9, fA=0, fB=0, aB=6, eB=22 + 3 * b, lean=2, resp=.45 + .55 * b)
    p.update(aA=-6, eA=86 + 3 * b) if arma else p.update(aA=-4, eA=18 + 3 * b)
    return p
def andar(t, amp=1.0, lean=6):
    TH = [26, 12, -6, -22, -6, 14]; KN = [4, 10, 6, 26, 48, 26]; FT = [-12, 0, 6, 34, 12, -6]
    return dict(tA=ciclo(TH, t) * amp, kA=ciclo(KN, t), fA=ciclo(FT, t), tB=ciclo(TH, t + .5) * amp, kB=ciclo(KN, t + .5), fB=ciclo(FT, t + .5),
                aB=ciclo(TH, t) * .7 * amp, eB=18, aA=ciclo(TH, t + .5) * .7 * amp, eA=18, lean=lean)

# ------------------------------------------------------------------ patas con pie plantado (cuadrupedos, artropodos, mechas)
def paso(p, s, lift, d=.5):
    """ciclo de un pie: apoyo (el pie retrocede a velocidad constante pegado al suelo) y vuelo en arco. -> (dx, dy)"""
    p %= 1
    if p < d: return (lerp(s, -s, p / d), 0.0)
    u = (p - d) / (1 - d); e = u * u * (3 - 2 * u)
    return (lerp(-s, s, e), -lift * sin(pi * u))
def ik(H, F, l1, l2, s=1):
    """dos huesos de H a F; s = lado hacia el que dobla la articulacion. -> (rodilla, pie alcanzable)"""
    dx, dy = F[0] - H[0], F[1] - H[1]; d0 = math.hypot(dx, dy) or 1e-6; d = min(max(d0, abs(l1 - l2) + .05), l1 + l2 - .05)
    ux, uy = dx / d0, dy / d0; q = (l1 * l1 - l2 * l2 + d * d) / (2 * d); h = math.sqrt(max(l1 * l1 - q * q, 0))
    return (H[0] + ux * q - s * uy * h, H[1] + uy * q + s * ux * h), (H[0] + ux * d, H[1] + uy * d)
def pata(a, H, F, l1, l2, s, ws, c, f=0, c2=None, garra=None):
    """pata de dos tramos resuelta por IK; c2 = color del tramo inferior; garra = (largo, color): pie en cuña hacia delante"""
    K, F2 = ik(H, F, l1, l2, s)
    if c2: miembro(a, [K, F2], ws[1:], c2, f)
    miembro(a, [H, K, F2] if not c2 else [H, K, mix(K, F2, .1)], ws if not c2 else (ws[0], ws[1], ws[1]), c, f)
    if garra: a.poly([(F2[0] - ws[2] * .6, F2[1] - 1.4), (F2[0] + garra[0], F2[1] - .2), (F2[0] + garra[0], F2[1] + .9), (F2[0] - ws[2] * .6, F2[1] + .9)], garra[1], f)
    return K, F2
def cadena(a, pts, ws, c, f=0):
    """cola / tentaculo / espinazo: miembro sobre una lista de puntos"""
    miembro(a, pts, ws, c, f)
def arco(p0, ang0, n, l, giro, w=0.0, t=0.0, k=1.0):
    """puntos de una cadena que parte de p0 con angulo ang0 (0 = abajo, + = delante) y gira 'giro' grados por tramo; w = vaiven"""
    pts = [p0]; a_ = ang0
    for i in range(n):
        a_ += giro + w * sin(tau * (t * k - i * .16)); pts.append(mas(pts[-1], a_, l[i] if isinstance(l, (list, tuple)) else l))
    return pts

def pierna(a, J, s_, c, w=(4.2, 3.4, 2.6), cb='cu1', alto=2.6, pie=None, edge=True, c2=None):
    """muslo + espinilla (c2 = color de la espinilla si cambia: pantalon roto, bota alta) + pie poligonal apoyado"""
    a.np(edge); h, k, t = J['h' + s_], J['k' + s_], J['t' + s_]
    if c2: miembro(a, [k, t], w[1:], c2)
    miembro(a, [h, k, t] if not c2 else [h, k, mix(k, t, .12)], w if not c2 else (w[0], w[1], w[1]), c)
    q = J['q']
    if cb:
        with a.at(t[0], t[1], rot=J['f' + s_]):
            a.poly(pie or [(q.pie[0], -alto), (1.5, -alto), (1.7, -.5), (q.pie[1], .7), (q.pie[1], q.talon), (q.pie[0], q.talon)], cb)
def brazo(a, J, s_, c, w=(3.3, 2.9, 2.4), mano='ti2', lm=2.3, wm=2.6, edge=True, c2=None):
    """brazo + antebrazo (c2 = color del antebrazo: manga corta, guante largo) + mano en bloque"""
    a.np(edge); sh, e, m = J['s' + s_], J['e' + s_], J['m' + s_]
    if c2: miembro(a, [e, m], w[1:], c2)
    miembro(a, [sh, e, m] if not c2 else [sh, e, mix(e, m, .12)], w if not c2 else (w[0], w[1], w[1]), c)
    if mano: miembro(a, [mas(m, J['am' + s_], -.4), mas(m, J['am' + s_], lm)], wm, mano)

# ------------------------------------------------------------------ salida
def cuadros(fn, n, win, W=None, H=None, post=None, nombre=''):
    W = W or max(112, int(2 * max(abs(win[0]), abs(win[0] + win[2])) + 12)); H = H or max(112, int(2 * max(abs(win[1]), abs(win[1] + win[3])) + 12))
    fr = []
    for i in range(n):
        a = Art(W=W, H=H); fn(a, i / n, i); o = a.out(win=win)
        if post: o = post(o, i)
        al = o[..., 3]
        if al[0].any() or al[-1].any() or al[:, 0].any() or al[:, -1].any(): print('  AVISO: %s frame %d toca el borde de la ventana' % (nombre, i))
        fr.append(o)
    return fr
def anim(nombre, fn, n, win, **k):
    if not want(nombre): return
    guardar(nombre, cuadros(fn, n, win, nombre=nombre, **k), -win[0], -win[1])
    print('ok', nombre, n)

def revista(path, names, s=6, fondo=None, W=1560, bg=(96, 112, 84)):
    """una fila por sprite con TODOS sus frames recortados a la caja comun (se ve el movimiento real)"""
    rows = []
    for nm in names:
        if nm.endswith('*'): cand = sorted(set(os.path.basename(f)[:-4] for f in glob.glob(OUT + nm[:-1] + '*.txt')))
        else: cand = [nm]
        for q in cand:
            fs = sorted(glob.glob(OUT + q + '_[0-9][0-9].png'))
            if not fs: continue
            ims = [np.array(Image.open(f).convert('RGBA')) for f in fs]
            al = np.max([i[..., 3] for i in ims], 0); ys, xs = np.nonzero(al)
            if not len(xs): continue
            ims = [Image.fromarray(i[ys.min():ys.max() + 1, xs.min():xs.max() + 1]) for i in ims]
            rows.append([i.resize((i.width * s, i.height * s), 0) for i in ims])
    x = y = rh = 0; pos = []
    for r in rows:
        for im in r:
            if x + im.width > W: x = 0; y += rh + 6; rh = 0
            pos.append((im, x, y)); x += im.width + 6; rh = max(rh, im.height)
        x += 14
    im = Image.new('RGBA', (W, y + rh + 6), bg + (255,))
    if fondo:
        t = Image.open(fondo).convert('RGBA'); t = t.resize((t.width * s, t.height * s), 0)
        for yy in range(0, im.height, t.height):
            for xx in range(0, W, t.width): im.paste(t, (xx, yy))
    for a_, x, y in pos: im.paste(a_, (x, y), a_)
    im.save(path); print(path, im.size, len(pos))
if __name__ == '__main__' and len(sys.argv) > 3 and sys.argv[1] == '--rev':
    revista(sys.argv[2], sys.argv[4].split(','), int(sys.argv[3]), sys.argv[5] if len(sys.argv) > 5 else None)
