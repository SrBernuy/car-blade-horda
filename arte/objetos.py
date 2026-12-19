"""OBJETOS 2D de Car Blade: Horda: monedas, gemas, proyectiles, disparos, efectos, recogibles, objetos de evento y digitos.
Tamaños y anclajes = los del contrato que ya usa el motor.   Uso: python arte/objetos.py [coin,gem,p_,s_,x_,k_,z_,n_]"""
import math, random
import numpy as np
import pix, armas
from pix import Art, caja, guardar, sin, cos, pi, tau
rad = math.radians
GEN = []
def G(name):
    def deco(fn): GEN.append((name, fn)); return fn
    return deco
def FR(name, fn, w, h, ax, ay, n=1, **kw):
    """n frames con ventana fija w x h y anclaje (ax, ay)"""
    fr = []
    for k in range(n):
        a = Art(); fn(a, k); fr.append(a.out(win=(-ax, -ay, w, h), **kw))
    guardar(name, fr, ax, ay)
def nube(a, cx, cy, r, cols, seed=0, n=6, lump=.5, g=1):
    """nube / bola de fuego con volumen: capas de oscuro a claro desplazadas hacia la luz"""
    rng = random.Random(seed); bl = [(0, 0, r * .72)]
    for i in range(n):
        t = tau * i / n + rng.uniform(-.3, .3); d = r * rng.uniform(.4, .62); bl.append((cos(t) * d, sin(t) * d, r * rng.uniform(lump * .75, lump * 1.15)))
    for k, c in enumerate(cols):
        f = 1 - k * .2; off = -k * r * .09
        for x, y, rr in bl:
            q = rr * f - k * .4
            if q > .4: a.circ(cx + x * f + off, cy + y * f + off, q, c, g=g)
def llama(a, x, y, h, w, cols, lean=0, g=1):
    """lengua de fuego con la punta arriba"""
    for k, c in enumerate(cols):
        f = 1 - k * .24; hh = h * f; ww = w * f; yy = y - k * .2
        a.poly([(x - ww / 2, yy - hh * .22), (x - ww * .34, yy - hh * .6), (x + lean * f, yy - hh), (x + ww * .36, yy - hh * .55), (x + ww / 2, yy - hh * .2), (x + ww * .3, yy), (x - ww * .3, yy)], c, g=g)
        a.circ(x, yy - hh * .2, ww / 2, c, g=g)
def zig(a, pts, cols, ws, g=1):
    for c, w in zip(cols, ws): a.line(pts, w, c, g=g)
def bitmap(a, rows, cmap, x0=0, y0=0, f=1):
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch in cmap: a.px(x0 + i, y0 + j, cmap[ch], 1, 1, f=f)

# ---------------------------------------------------------------- MONEDAS ----------------------------------------------------------------
def _cara(a, R, c, front):
    """cara de la moneda: engranaje de 8 dientes, disco rehundido y emblema (anverso: espada; reverso: rueda)"""
    for i in range(8):
        with a.at(rot=45 * i + 22.5): a.rect(R * .7, -R * .21, R * 1.0, R * .21, c + '2')
    a.circ(0, 0, R * .86, c + '2'); a.circ(0, 0, R * .62, c + '1', f=1)
    if front:   # espada hacia arriba
        a.rect(-R * .09, -R * .5, R * .09, R * .42, c + '3', f=1); a.rect(-R * .3, R * .12, R * .3, R * .26, c + '3', f=1)
        a.poly([(-R * .09, -R * .5), (0, -R * .66), (R * .09, -R * .5)], c + '3', f=1)
    else:       # rueda
        a.ring(0, 0, R * .36, max(1, R * .14), c + '3', f=1)
        if R > 8:
            for i in range(4):
                with a.at(rot=45 + 90 * i): a.rect(0, -R * .05, R * .36, R * .05, c + '3', f=1)
        a.circ(0, 0, max(.7, R * .1), c + '3', f=1)
def moneda(c, R, ang, size):
    cs, sn = cos(rad(ang)), sin(rad(ang)); w = max(abs(cs), .1); front = cs > 0; t = R * .34 * abs(sn); d = 1 if sn > 0 else -1
    a = Art()
    if t > .3:
        for u in (1, .66, .33):
            with a.at(d * t * (u - .5), 0, sc=w, sy=1):
                for i in range(8):
                    with a.at(rot=45 * i + 22.5): a.rect(R * .7, -R * .21, R * 1.0, R * .21, c + '0', f=1)
                a.circ(0, 0, R * .86, c + '0', f=1)
    with a.at(-d * t * .5, 0, sc=w, sy=1): _cara(a, R, c, front)
    return a.out(win=(-size // 2, -size // 2, size, size))
@G('coin')
def monedas():
    for i, c in enumerate(('ox', 'ac', 'or', 'ci')):
        guardar('coin_%d' % (i + 1), [moneda(c, 6.6, ang, 16) for ang in (0, 60, 120, 180, 240, 300)])
    guardar('u_moneda', moneda('or', 10.2, 0, 24))
@G('gem')
def gemas():
    for i, c in enumerate(('ci', 've', 'ro')):
        fr = []
        for k in range(4):
            a = Art(); w, h = 4, 6
            a.poly([(0, -h), (-w, -2.5), (-w, 2.5), (0, h)], c + '2', f=1); a.poly([(0, -h), (w, -2.5), (w, 2.5), (0, h)], c + '1', f=1)
            a.poly([(0, -h), (-w, -2.5), (0, -1.5)], c + '3', f=1); a.poly([(0, h), (w, 2.5), (0, 1.5)], c + '0', f=1)
            a.poly([(0, -h), (w, -2.5), (0, -1.5)], c + '2', f=1)
            if k == 1: a.px(-2, -1, 'hl3', 1, 1)
            if k == 2: a.px(-2, -1, 'hl3', 1, 3); a.px(-3, 0, 'hl3', 3, 1)
            if k == 3: a.px(-2, 1, 'hl3', 1, 1)
            fr.append(a.out(win=(-6, -7, 12, 14)))
        guardar('gem_%d' % (i + 1), fr)

# ---------------------------------------------------------------- PROYECTILES ----------------------------------------------------------------
@G('p_')
def proyectiles():
    def bala(a, k): a.poly([(-6, -1), (2, -2), (5, -1), (6, 0), (5, 1), (2, 2), (-6, 1)], 'fu1', g=1); a.poly([(-2, -1), (3, -1), (5, 0), (3, 1), (-2, 1)], 'or3', g=1)
    FR('p_bala', bala, 14, 6, 7, 3)
    def perd(a, k): a.circ(0, 0, 2.6, 'fu1', g=1); a.circ(-.3, -.3, 1.5, 'or3', g=1)
    FR('p_perdigon', perd, 6, 6, 3, 3)
    def virote(a, k): a.rect(-8, -.6, 6, .6, 'ma2'); a.poly([(5, -2), (10, 0), (5, 2)], 'ac2'); a.poly([(-10, -2.6), (-5, -.6), (-5, .6), (-10, 2.6), (-8, 0)], 'ro2')
    FR('p_virote', virote, 22, 9, 11, 4)
    def cuch(a, k):
        with a.at(1, 0, sc=.6): armas._cuchillo(a)
    FR('p_cuchillo', cuch, 18, 8, 9, 4)
    def hacha(a, k):
        with a.at(-4, -2.6, sc=.52): armas.hacha(a)
    FR('p_hacha', hacha, 20, 18, 10, 9)
    def chak(a, k):
        with a.at(sc=.58): armas.chakram(a)
    FR('p_chakram', chak, 20, 20, 10, 10)
    def sierra(a, k):
        with a.at(sc=.56): armas.aura(a)
    FR('p_sierra', sierra, 20, 20, 10, 10)
    def gran(a, k):
        with a.at(-.5, 0, sc=.56): armas.granada(a)
    FR('p_granada', gran, 12, 13, 6, 6)
    def mina(a, k):
        a.ell(0, 1.5, 6, 2.6, 'ov1'); a.rect(-6, -.5, 6, 1.5, 'ov1'); a.ell(0, -.6, 6, 2.6, 'ov2', f=1); a.px(-1, -2, 'ro2', 2, 1); a.px(-1, -2, 'ro3', 1, 1)
    FR('p_mina', mina, 14, 9, 7, 4)
    def misil(a, k):
        a.poly([(-12, -1.6), (-9, -2.2), (-9, 2.2), (-12, 1.6)], 'fu2', g=1); a.px(-10, -.6, 'fu3', 1.4, 1.2, g=1)
        a.rect(-8, -2, 6, 2, 'hl1'); a.poly([(6, -2), (10, -.8), (10.6, 0), (10, .8), (6, 2)], 'ro2'); a.rect(3, -2, 4.4, 2, 'hi1')
        a.poly([(-8, -2), (-4, -2), (-8.6, -4.6)], 'ro1'); a.poly([(-8, 2), (-4, 2), (-8.6, 4.6)], 'ro1')
    FR('p_misil', misil, 26, 12, 13, 6)
    def orbe(a, k): a.ball(0, 0, 6, 'vi', 2)
    FR('p_orbe', orbe, 14, 14, 7, 7)
    def plasma(a, k): a.circ(0, 0, 8.4, 'ci1', g=1); a.circ(-.4, -.4, 6.6, 'ci2', g=1); a.circ(-1, -1, 4.2, 'ci3', g=1); a.circ(-1.6, -1.6, 2, 'hl3', g=1)
    FR('p_plasma', plasma, 18, 18, 9, 9)
    def llam(a, k):
        j = (0, 1, -1, .5)[k]
        a.poly([(-9, 0), (-3, -3 - j), (4, -5 + j * .5), (9, -1 - j), (8, 2 + j), (3, 5 - j * .5), (-3, 3 + j)], 'fu0', g=1)
        a.poly([(-6, 0), (-2, -2 - j * .5), (4, -3.4), (7, -.5), (3, 3.2), (-2, 2)], 'fu1', g=1); a.poly([(-2, 0), (2, -2), (5.4, 0), (2, 2)], 'fu2', g=1); a.circ(2.6, 0, 1.2, 'fu3', g=1)
    FR('p_llama', llam, 22, 14, 11, 7, 4)
    def dron(a, k):
        w = (5, 2.4, 5, 3.6)[k]
        a.rect(-6, -2, 6, -1, 'hi2')
        for s_ in (-1, 1): a.rect(s_ * 5 - w / 2 - .5, -4, s_ * 5 + w / 2 + .5, -3, 'hl2', f=1); a.rect(s_ * 5 - .5, -3, s_ * 5 + .5, -2, 'hi2')
        a.ell(0, 1, 4.4, 3, 'ac1'); a.px(-2, 0, 'ci2', 3, 1); a.px(-2, 0, 'ci3', 1, 1); a.rect(-1, 4, 2, 5, 'ac1')
    FR('p_dron', dron, 16, 12, 8, 6, 4)
    def bola(a, k): armas.pinchos(a, 0, 0, 5, 8, 2.8, 'ac2', 2.4, rot=22.5); a.ball(0, 0, 5, 'hi', 2)
    FR('p_bolapinchos', bola, 18, 18, 9, 9)
    def esl(a, k): a.ell(0, 0, 4.6, 2.8, 'ac1'); a.ehole(0, 0, 2.2, .9)
    FR('p_eslabon', esl, 12, 8, 6, 4)
    def alma(a, k):
        j = (0, 1, 0, -1)[k]
        a.poly([(-7, j), (-2, -3), (3, -4.4), (6.6, -2), (6.6, 2), (3, 4.4), (-2, 3)], 've1', g=1); a.poly([(-4, j * .6), (0, -2), (3, -3.2), (5.4, -1.4), (5.4, 1.4), (3, 3.2), (0, 2)], 've2', g=1)
        a.circ(2.6, 0, 2.4, 've3', g=1); a.px(2, -1.4, 'k', 1, 1.4, g=1); a.px(4.2, -1.4, 'k', 1, 1.4, g=1)
    FR('p_alma', alma, 16, 12, 8, 6, 4)
    def luna(a, k):
        for c, w, r, sp in (('ci1', 6.4, 13.6, 76), ('ci2', 4.6, 14, 70), ('hl3', 2, 14.8, 56)):
            a.arc(-9, 0, r, w, 0, -sp, c, g=1, w1=0); a.arc(-9, 0, r, w, 0, sp, c, g=1, w1=0)
    FR('p_medialuna', luna, 14, 32, 7, 16)
    def rayo(a, k): zig(a, [(-14, 1), (-8, -2.4), (-3, 1.6), (2, -2), (8, 2), (14, -1)], ('ci1', 'ci2', 'hl3'), (4, 2.6, 1.1))
    FR('p_rayo', rayo, 30, 10, 15, 5)

# ------------------------------------------------ DISPAROS ENEMIGOS (siempre con contorno negro y nucleo claro: se leen como peligro) ------------------------------------------------
@G('s_')
def disparos():
    def orb(c, r, extra=None):
        def f(a, k):
            rr = r + (.6 if k else 0); a.circ(0, 0, rr, c + '1'); a.circ(-.4, -.4, rr * .68, c + '2', f=1); a.circ(-.8, -.8, rr * .34, c + '3', f=1)
            if extra: extra(a, k)
        return f
    FR('s_veneno', orb('ve', 4.2, lambda a, k: a.px(1.6, 1.6 if k else 1, 've0', 1.2, 1.2)), 12, 12, 6, 6, 2)
    def espora(a, k): armas.pinchos(a, 0, 0, 4, 6, 2.4, 'ov2', 2.4, rot=30 * k); a.circ(0, 0, 4.2, 'ov2'); a.circ(-.6, -.6, 2.4, 'or3', f=1); a.px(1, 1, 'ov0', 1.2, 1.2)
    FR('s_espora', espora, 14, 14, 7, 7, 2)
    def hielo(a, k): a.poly([(-6, 0), (-1, -3), (6, 0)], 'ci3'); a.poly([(-6, 0), (6, 0), (-1, 3)], 'ci2'); a.px(-5 if k else -4, -.5, 'hl3', 2, 1)
    FR('s_hielo', hielo, 14, 14, 7, 7, 2)
    FR('s_bala', orb('ro', 3.2), 10, 10, 5, 5, 2)
    def fuego(a, k): a.poly([(-6, 0), (-2, -3.4 - k * .6), (2.5, -4), (5.4, 0), (2.5, 4), (-2, 3.4 + k * .6)], 'fu1'); a.circ(1.4, 0, 2.8, 'fu2', f=1); a.circ(1.8, -.4, 1.4, 'fu3', f=1)
    FR('s_fuego', fuego, 14, 14, 7, 7, 2)
    def laser(a, k): a.rect(-7, -1.6, 7, 1.6, 'mg2'); a.rect(-6 + k, -.5, 6 - k, .5, 'mg3', f=1)
    FR('s_laser', laser, 16, 16, 8, 8, 2)
    def vacio(a, k): a.circ(0, 0, 5.6, 'vi1'); a.circ(0, 0, 3.6, 'k', f=1); a.arc(0, 0, 4.6, 1.3, 180 + 90 * k, 300 + 90 * k, 'mg3', f=1); a.px(-.6, -.6, 'vi3', 1.2, 1.2)
    FR('s_vacio', vacio, 14, 14, 7, 7, 2)
    def jefe(a, k):
        armas.pinchos(a, 0, 0, 6.4, 8, 2.6, 'ro2', 3, rot=22.5 * k); a.circ(0, 0, 6.8, 'ro1'); a.circ(-.5, -.5, 4.8, 'ro2', f=1); a.circ(-1, -1, 2.8, 'fu2', f=1); a.circ(-1.4, -1.4, 1.3, 'hl3', f=1)
    FR('s_jefe', jefe, 20, 20, 10, 10, 2)

# ---------------------------------------------------------------- EFECTOS (sin contorno: el borde es la sombra de su rampa) ----------------------------------------------------------------
@G('x_')
def efectos():
    def expl(a, k):
        if k == 0: nube(a, 0, 0, 7, ['fu2', 'fu3', 'hl3'], 1, 5)
        elif k == 1: nube(a, 0, 0, 14, ['fu1', 'fu2', 'fu3', 'hl3'], 2)
        elif k == 2: nube(a, 0, 0, 20, ['fu0', 'fu1', 'fu2', 'fu3'], 3, 7)
        elif k == 3: nube(a, 0, 0, 23, ['ro0', 'fu0', 'fu1', 'fu2'], 3, 7)
        elif k == 4: nube(a, 0, 0, 24, ['pi0', 'pi1', 'fu0', 'fu1'], 3, 7); a.ehole(6, 8, 3, 3)
        elif k == 5: nube(a, 0, 0, 24, ['pi0', 'pi1', 'pi2'], 3, 7); a.ehole(5, 7, 5, 5); a.ehole(-9, -3, 3, 3); a.px(-3, 2, 'fu1', 2, 2, g=1); a.px(8, -8, 'fu1', 2, 2, g=1)
        elif k == 6:
            for x, y, r in ((-12, -9, 7), (10, -11, 6), (12, 9, 6), (-9, 11, 5), (0, -1, 4)): nube(a, x, y, r, ['pi1', 'pi2'], int(x) + 20, 4)
        else:
            for x, y, r in ((-15, -12, 3.6), (13, -14, 3), (15, 11, 3), (-11, 14, 2.4)): nube(a, x, y, r, ['pi1', 'pi2'], 5, 3)
    FR('x_explosion', expl, 52, 52, 26, 26, 8)
    def humo(a, k):
        r = (3.4, 5.4, 7.4, 9, 10, 10.4)[k]; cols = (['pi1', 'pi2', 'pi3'], ['pi1', 'pi2', 'pi3'], ['pi1', 'pi2', 'pi3'], ['pi1', 'pi2'], ['pi1', 'pi2'], ['pi1'])[k]
        nube(a, 0, -k * .6, r, cols, 4, 5)
        if k >= 4: a.ehole(2, 1, 2 + (k - 4) * 2.4, 2 + (k - 4) * 2.4); a.ehole(-5, -4, 1.6 + (k - 4), 1.6 + (k - 4))
    FR('x_humo', humo, 28, 28, 14, 14, 6)
    def tajo(a, k):
        sp = (34, 62, 70, 64, 52)[k]; w = (3, 7, 6, 3.6, 1.8)[k]; r = 26
        if k < 4: a.arc(0, 0, r, w + 2.4, -sp * .1, -sp, 'ci2', g=1, w1=0); a.arc(0, 0, r, w + 2.4, -sp * .1, sp, 'ci2', g=1, w1=0)
        a.arc(0, 0, r + .8, w, 0, -sp * .92, 'hl2', g=1, w1=0); a.arc(0, 0, r + .8, w, 0, sp * .92, 'hl2', g=1, w1=0)
        if k in (1, 2): a.arc(0, 0, r + 1.8, w * .45, -sp * .6, sp * .6, 'hl3', g=1)
        if k >= 3: a.ehole(r * cos(.5), r * sin(.5), 2.4, 3); a.ehole(r * cos(-.7), r * sin(-.7), 2, 3)
    FR('x_tajo', tajo, 40, 66, 4, 33, 5)
    def imp(a, k):
        if k == 0: a.star(0, 0, 4.6, 1.8, 4, 'hl3', g=1)
        elif k == 1: a.star(0, 0, 9.6, 3, 4, 'fu2', g=1); a.star(0, 0, 7, 2.4, 4, 'hl3', rot=0, g=1); a.star(0, 0, 5, 1.6, 4, 'fu3', rot=45, g=1)
        elif k == 2: a.star(0, 0, 10.4, 2, 4, 'fu2', rot=45, g=1); a.ring(0, 0, 6, 1.4, 'hl3', g=1)
        else:
            for i in range(6): t = tau * i / 6 + .3; a.px(cos(t) * 8.6 - .6, sin(t) * 8.6 - .6, 'fu2' if i % 2 else 'hl3', 1.4, 1.4, g=1)
    FR('x_impacto', imp, 22, 22, 11, 11, 4)
    def anillo(a, k):
        r = (8, 13, 18, 22.5, 25.5, 27.5)[k]; w = (3.4, 3.2, 2.8, 2.2, 1.6, 1.1)[k]
        if k < 4: a.ring(0, 0, r, w, 'hl2', g=1); a.ring(0, 0, r - w * .2, w * .45, 'hl3', g=1)
        else:
            for i in range(10): t = 36 * i; a.arc(0, 0, r, w, t, t + (22 if k == 4 else 12), 'hl2', g=1)
    FR('x_anillo', anillo, 60, 60, 30, 30, 6)
    def fuego(a, k):
        h = (16, 19, 22, 20, 17, 14)[k]; ln = (-2, 1, 2.6, -1.6, 1.4, -1)[k]
        llama(a, 0, 0, h, 12, ['fu0', 'fu1', 'fu2', 'fu3'], ln)
        llama(a, -4.6 + (k % 2), 0, h * .55, 6, ['fu0', 'fu1', 'fu2'], -ln); llama(a, 4.6 - (k % 3) * .6, 0, h * .62, 6.4, ['fu0', 'fu1', 'fu2'], ln * .6)
        a.px(-3 + k, -h - 2 - k % 2, 'fu1', 1.4, 1.4, g=1); a.px(3 - k % 3, -h * .8 - 3, 'fu2', 1.2, 1.2, g=1)
    FR('x_fuego', fuego, 30, 40, 15, 34, 6)
    def chispa(a, k):
        rot = (0, 40, 10, 60)[k]; r = (4, 8, 7, 5)[k]
        if k < 3: a.star(0, 0, r, r * .22, 4, 'ci2', rot=rot, g=1); a.star(0, 0, r * .6, r * .16, 4, 'hl3', rot=rot, g=1)
        for i in range(4): t = math.radians(rot + 45 + 90 * i); d = r + 1.6; a.px(cos(t) * d - .5, sin(t) * d - .5, 'ci3', 1.2, 1.2, g=1)
    FR('x_chispa', chispa, 20, 20, 10, 10, 4)
    def hielo(a, k):
        r = (5, 9, 11.5, 12.5)[k]
        for i in range(6):
            t = tau * i / 6 + .26; d = r * (.55 if k < 2 else .8 + (k - 2) * .16); L = r * (.9 if k < 3 else .5)
            with a.at(cos(t) * d, sin(t) * d, rot=math.degrees(t)):
                a.poly([(-L * .5, 0), (0, -1.9), (L * .5, 0)], 'ci3' if i % 2 == 0 else 'hl3', g=1); a.poly([(-L * .5, 0), (L * .5, 0), (0, 1.9)], 'ci2', g=1)
        if k < 2: a.circ(0, 0, r * .5, 'ci2', g=1); a.circ(-.5, -.5, r * .28, 'hl3', g=1)
    FR('x_hielo', hielo, 30, 30, 15, 15, 4)
    def veneno(a, k):
        r = (5, 8, 10, 11)[k]; nube(a, 0, 0, r, (['ve0', 've1', 've2'], ['ve0', 've1', 've2'], ['ve0', 've1'], ['ve0'])[k], 6, 5)
        for i, (x, y) in enumerate(((-4, -3), (3, 2), (5, -5), (-6, 4))):
            if (i + k) % 2 == 0: a.ring(x * (1 + k * .22), y * (1 + k * .22) - k, 1.8, 1, 've3', g=1)
        if k == 3: a.ehole(1, 0, 4, 4)
    FR('x_veneno', veneno, 32, 30, 16, 15, 4)
    def rayo(a, k):
        pts = [(1, -60), (-3, -48), (4, -38), (-4, -27), (3, -17), (-2, -8), (0, 0)]
        if k == 0: zig(a, pts, ('ci1', 'ci2', 'hl3'), (6, 3.6, 1.6)); a.star(0, -1, 8, 2.4, 4, 'hl3', g=1)
        elif k == 1: zig(a, pts, ('ci2', 'hl3'), (3.6, 1.6)); a.line([(-4, -27), (-10, -20), (-8, -14)], 1.2, 'ci2', g=1); a.star(0, -1, 10, 3, 4, 'ci2', g=1); a.star(0, -1, 6.4, 2, 4, 'hl3', g=1)
        elif k == 2: zig(a, pts[2:], ('ci2',), (1.8,)); zig(a, pts[:2], ('ci1',), (1.4,)); a.ring(0, -1, 7, 1.4, 'ci2', g=1)
        else:
            for x, y in ((-3, -44), (3, -30), (-2, -14)): a.px(x, y, 'ci2', 1.4, 3, g=1)
            for i in range(5): t = tau * i / 5; a.px(cos(t) * 9 - .5, -1 + sin(t) * 4 - .5, 'ci3', 1.4, 1.4, g=1)
    FR('x_rayo', rayo, 26, 68, 13, 62, 4)
    def curar(a, k):
        for i, (x, y0, s) in enumerate(((-6, -4, 2.2), (5, -9, 1.7), (0, -15, 2.6), (7, -20, 1.4))):
            y = y0 - k * 2.2 + i
            if (k + i) % 6 < 5 and y > -28: c = 've3' if (k + i) % 3 == 0 else 've2'; a.rect(x - s, y - s * .36, x + s, y + s * .36, c, g=1); a.rect(x - s * .36, y - s, x + s * .36, y + s, c, g=1)
        if k < 4: a.arc(0, 0, 9 - k, 1.4, 200, 340, 've1', g=1)
    FR('x_curar', curar, 30, 34, 15, 30, 6)
    def nivel(a, k):
        r = 6 + k * 3; h = min(34, 8 + k * 6)
        if k < 6:
            with a.at(0, 0, sy=.42): a.ring(0, 0, r, max(1.2, 3.4 - k * .4), 'or2', g=1); a.ring(0, 0, r - 1, max(.8, 1.4 - k * .14), 'or3', g=1)
        if k < 7:
            w = max(1.2, 7 - k); a.poly([(-w, 0), (-w * .6, -h), (w * .6, -h), (w, 0)], 'or1' if k > 4 else 'or2', g=1); a.poly([(-w * .5, 0), (-w * .3, -h + 2), (w * .3, -h + 2), (w * .5, 0)], 'or3', g=1)
        for i, (x, y) in enumerate(((-13, -9), (12, -15), (-8, -24), (9, -30), (0, -37))):
            if i <= k <= i + 4: a.star(x, y - (k - i) * 1.6, 3.4 - abs(k - i - 2) * .6, 1, 4, 'or3' if (k + i) % 2 else 'hl3', g=1)
    FR('x_nivel', nivel, 60, 56, 30, 40, 8)
    def portal(a, k):
        with a.at(sy=1.22):
            a.circ(0, 0, 17, 'vi0', g=1); a.circ(0, 0, 14, 'vi1', g=1)
            for j in range(3): t0 = 120 * j + k * 60; a.arc(0, 0, 10.5, 3.6, t0, t0 + 95, 'vi2', g=1, w1=0); a.arc(0, 0, 6, 2.6, t0 + 50, t0 + 130, 'mg2', g=1, w1=0)
            a.circ(0, 0, 3, 'hl3' if k % 2 else 'mg3', g=1)
    FR('x_portal', portal, 44, 52, 22, 26, 6)
    def polvo(a, k):
        d = (3, 6, 9, 11)[k]; r = (3.4, 4.2, 4, 3)[k]; cols = (['ti1', 'ti2', 'ti3'], ['ti1', 'ti2', 'ti3'], ['ti1', 'ti2'], ['ti1'])[k]
        for s in (-1, 1): nube(a, s * d, -r * .7 - k * .6, r, cols, 3 + s, 4)
        if k < 2: nube(a, 0, -r * .8, r * .9, cols, 9, 4)
    FR('x_polvo', polvo, 32, 20, 16, 17, 4)
    def grieta(a, k):
        L = (10, 17, 22, 22)[k]; w = (2, 3.6, 3, 1.6)[k]
        pts = [(-L, 1), (-L * .55, -2), (-L * .2, 1.6), (L * .2, -1.6), (L * .6, 1.4), (L, -1)]
        if k < 3: a.line(pts, [0.6, w + 2, w + 2.6, w + 2.6, w + 2, 0.6], 'fu0', g=1); a.line(pts, [0.4, w, w + .6, w + .6, w, 0.4], 'k', g=1); a.line(pts, [0, w * .4, w * .5, w * .5, w * .4, 0], 'fu2' if k == 1 else 'fu1', g=1)
        else: a.line(pts, [0.4, w, w, w, w, 0.4], 'k', g=1)
        for i, (x, y) in enumerate(((-8, -7), (6, -8), (-2, 8), (11, 6))):
            if k in (1, 2): a.px(x * (1 + k * .2), y * (1 + k * .2), 'ti1' if i % 2 else 'fu1', 1.6, 1.6, g=1)
    FR('x_grieta', grieta, 50, 32, 25, 16, 4)
    def muerte(a, k):
        if k == 0: a.star(0, 0, 8, 3, 6, 'hl3', g=1)
        elif k < 4: nube(a, 0, -k, 5 + k * 3, (['ro0', 'ro1', 'hl3'], ['pi1', 'ro0', 'ro1'], ['pi1', 'pi2'])[k - 1], 8, 6)
        else:
            for x, y, r in ((-9, -8, 4.4), (8, -10, 3.6), (9, 6, 3.4), (-7, 8, 3)): nube(a, x * (1 + (k - 4) * .25), y * (1 + (k - 4) * .25) - k + 4, r - (k - 4) * 1.4, ['pi1', 'pi2'], 3, 3)
        if 1 <= k <= 3:
            for i in range(5): t = tau * i / 5 + k * .2; d = 7 + k * 3; a.px(cos(t) * d - .7, sin(t) * d - .7 + k, 'ro2', 1.6, 1.6, g=1)
    FR('x_muerte', muerte, 36, 36, 18, 18, 6)

# ---------------------------------------------------------------- RECOGIBLES ----------------------------------------------------------------
def _cofre(a, c, open_, banda='hi1'):
    R = a.rect
    R(-8, -7, 8, 0, c + '1'); R(-8, -7, 8, -6, c + '0', f=1)
    for x in (-8, 6): R(x, -7, x + 2, 0, banda)
    if not open_:
        a.poly([(-8, -7), (-7, -11), (7, -11), (8, -7)], c + '2'); R(-6.4, -11, -4.4, -7, banda); R(4.4, -11, 6.4, -7, banda); R(-1.5, -8.4, 1.5, -4.6, 'or2'); a.px(-.5, -7, 'k', 1, 1.4)
    else:
        a.poly([(-8, -9), (-7, -16), (7, -16), (8, -9)], c + '0'); a.poly([(-7, -9.6), (-6.2, -14.6), (6.2, -14.6), (7, -9.6)], c + '1', f=1)
        R(-7, -9, 7, -7, 'or2', f=1); a.px(-4, -9, 'or3', 2, 1); a.px(2, -8.6, 'or3', 3, 1); a.px(-1, -10, 'or3', 2, 1.4)
@G('k_')
def recogibles():
    def boti(a, k): a.rect(-7, -10, 7, 0, 'hl2'); a.rect(-7, -3, 7, 0, 'hl1', f=1); a.rect(-1, -9, 1, -2, 'ro2', f=1); a.rect(-4, -6.6, 4, -4.4, 'ro2', f=1); a.rect(-3, -12, 3, -10, 'hi2'); a.hole(-1.6, -11, 1.6, -10)
    FR('k_botiquin', boti, 16, 16, 8, 14)
    def iman(a, k):
        a.arc(0, -6, 4.6, 3.6, 180, 360, 'ro2'); a.rect(-6.4, -6, -2.8, -3, 'ro2'); a.rect(2.8, -6, 6.4, -3, 'ro2'); a.rect(-6.4, -3, -2.8, 0, 'ac2'); a.rect(2.8, -3, 6.4, 0, 'ac2')
    FR('k_iman', iman, 16, 16, 8, 14)
    def bomba(a, k): a.ball(0, -6, 6, 'hi', 1); a.rect(-1.5, -13.4, 1.5, -11.4, 'hi2'); a.line([(0, -13), (2, -15), (4, -14.6)], 1.1, 'ti2', f=1); a.star(5, -15, 2.4, .9, 4, 'fu3', g=1)
    FR('k_bomba', bomba, 16, 18, 8, 16)
    def bidon(a, k): a.poly([(-5, 0), (-5, -11), (-2, -13), (5, -13), (5, 0)], 'ro2'); a.rect(-4.4, -15.4, -1.4, -13, 'hi2'); a.rect(1, -15, 4.6, -13.6, 'hi1'); a.hole(2, -14.6, 3.6, -13.6); a.line([(-3, -9), (3, -3)], 1.1, 'ro1', f=1); a.line([(3, -9), (-3, -3)], 1.1, 'ro1', f=1)
    FR('k_bidon', bidon, 16, 18, 8, 16)
    def caja(a, k):
        a.rect(-7, -12, 7, 0, 'ov1'); a.rect(-7, -12, 7, -10.6, 'ov2', f=1)
        for x in (-7, 5): a.rect(x, -12, x + 2, 0, 'ov0', f=1)
        a.star(0, -5.4, 3.6, 1.5, 5, 'hl2', rot=-90, f=1)
    FR('k_caja', caja, 16, 16, 8, 14)
    for nm, c, b in (('k_cofre', 'ma', 'hi1'), ('k_cofre_oro', 'or', 'ro1')):
        fr = []
        for o in (False, True):
            a = Art(); _cofre(a, c, o, b); fr.append(a.out(win=(-10, -18, 20, 20)))
        guardar(nm, fr, 10, 18)

# ---------------------------------------------------------------- OBJETOS DE EVENTO ----------------------------------------------------------------
@G('z_')
def eventos():
    def merc(a, k):
        b = (0, 1, 0, -1)[k] * .6
        a.poly([(-15, -6), (-13, -30 + b), (-3, -34 + b), (-1, -10)], 'ox1'); a.rect(-15, -22 + b, -2, -20 + b, 'cu1', f=1); a.rect(-12, -36 + b, -5, -33 + b, 'ti2')       # mochila y rollo
        a.poly([(-9, 0), (-7, -22 + b), (0, -30 + b), (8, -22 + b), (11, 0)], 'cu1'); a.poly([(-3, 0), (-2, -18 + b), (3, -18 + b), (5, 0)], 'cu0', f=1)             # capa
        a.poly([(-6, -22 + b), (-4, -31 + b), (1, -34 + b), (7, -30 + b), (8, -22 + b)], 'cu2'); a.ell(1.6, -25.4 + b, 3.8, 3.4, 'k', f=1)                             # capucha
        a.px(0, -26.4 + b, 'or3', 1.4, 1.4); a.px(3, -26.4 + b, 'or3', 1.4, 1.4)
        a.line([(8, -18 + b), (15, -22 + b)], 1.6, 'cu2'); a.line([(15, -22 + b), (15, -17 + b)], 1, 'hi2', f=1)
        with a.capa(): a.rect(12.4, -17 + b, 17.6, -10 + b, 'or1'); a.rect(13.4, -16 + b, 16.6, -11 + b, 'fu3' if k % 2 else 'fu2', f=1); a.rect(13, -18 + b, 17, -17 + b, 'hi1')
        with a.capa(): a.circ(-9, -3, 3.4, 'or1'); a.px(-10.4, -5.4, 'or3', 2, 1); a.rect(-11, -7.4, -7, -6.4, 'cu2')
    FR('z_mercader', merc, 44, 52, 22, 42, 4)
    def sant(a, k):
        b = (0, -1, -2, -1)[k]
        a.poly([(-20, 0), (-17, -6), (17, -6), (20, 0)], 'pi1'); a.poly([(-13, -6), (-11, -12), (11, -12), (13, -6)], 'pi1'); a.rect(-11, -12, 11, -10.6, 'pi2', f=1)
        for s in (-1, 1):
            a.rect(s * 14 - 2.4, -30, s * 14 + 2.4, -6, 'pi1'); a.poly([(s * 14 - 3.6, -30), (s * 14, -36), (s * 14 + 3.6, -30)], 'pi1'); a.px(s * 14 - 1, -24, 'ci2', 2, 2); a.px(s * 14 - 1, -17, 'ci2', 2, 2)
        a.ell(0, -12.4, 7, 2, 'ci1', g=1)
        with a.at(0, -27 + b):
            a.poly([(0, -11), (-6, -3), (0, 0)], 'ci3', g=1); a.poly([(0, -11), (6, -3), (0, 0)], 'ci2', g=1); a.poly([(-6, -3), (0, 9), (0, 0)], 'ci2', g=1); a.poly([(6, -3), (0, 9), (0, 0)], 'ci1', g=1)
            a.px(-2.4, -5, 'hl3', 1.4, 2.4, g=1)
        for i in range(3): t = tau * i / 3 + k * .52; a.px(cos(t) * 11 - .6, -27 + sin(t) * 5 - .6, 'ci3', 1.4, 1.4, g=1)
    FR('z_santuario', sant, 52, 64, 26, 48, 4)
    def aro(a, k):
        a.poly([(-9, 0), (-6, -5), (6, -5), (9, 0)], 'hi2'); a.ring(0, -26, 17.4, 4.6, 'fu1'); a.ring(0, -26, 17.4, 1.2, 'fu2', f=1)
        for i in range(8):
            t = tau * i / 8 + pi / 8; on = (i + k) % 4 == 0
            a.circ(cos(t) * 17.4, -26 + sin(t) * 17.4, 1.5, 'hl3' if on else 'or1', f=1)
        a.poly([(-5, -29), (-1, -26), (-5, -23), (-2.4, -26)], 'or3' if k % 2 else 'or2', g=1); a.poly([(1, -29), (5, -26), (1, -23), (3.6, -26)], 'or3' if k % 2 else 'or2', g=1)
    FR('z_aro', aro, 40, 56, 20, 50, 4)
    def port(a, k):
        a.poly([(-21, 0), (-18, -6), (18, -6), (21, 0)], 'pi1')
        with a.at(0, -29, sy=1.24):
            a.ring(0, 0, 18, 5, 'pi1'); a.circ(0, 0, 15.6, 'vi0', f=1)
            for j in range(3): t0 = 120 * j + k * 60; a.arc(0, 0, 10, 4, t0, t0 + 100, 'vi2', f=1, w1=0); a.arc(0, 0, 5.4, 3, t0 + 40, t0 + 130, 'mg2', f=1, w1=0)
            a.circ(0, 0, 2.6, 'mg3' if k % 2 else 'hl3', f=1)
            for i in range(6): t = tau * i / 6; a.px(cos(t) * 18 - 1, sin(t) * 18 - 1, 'mg2' if (i + k) % 2 else 'vi2', 2, 2)
    FR('z_portal', port, 46, 60, 23, 54, 6)
    def met(a, k):
        j = (0, 1.4, -1, .6)[k]
        a.poly([(-9, -6), (2 + j, -34), (10, -8)], 'fu0', g=1); a.poly([(-6, -6), (3 + j * .6, -27), (8, -8)], 'fu1', g=1); a.poly([(-3, -6), (3, -19 + j), (6, -8)], 'fu2', g=1)
        nube(a, 0, 0, 10, ['fu1', 'fu2'], 2, 6, g=1)
        a.poly([(-7, -2), (-4, -8), (3, -8.6), (7.6, -3), (6, 4), (-1, 7), (-6, 4)], 'hi1'); a.px(-3, -5, 'fu1', 2, 1.4); a.px(1, 0, 'fu2', 2.4, 1.4); a.px(-3, 2.4, 'fu1', 1.6, 1.4)
    FR('z_meteoro', met, 40, 52, 20, 34, 4)
    def reac(a, k):
        g = ('ci1', 'ci2', 'ci3', 'ci2')[k]
        a.poly([(-18, 0), (-15, -8), (15, -8), (18, 0)], 'hi1'); a.rect(-13, -44, 13, -8, 'hi2'); a.rect(-15, -48, 15, -43, 'hi1'); a.rect(-9, -53, 9, -48, 'hi2'); a.rect(-3, -56, 3, -53, 'ac1')
        a.rect(-8, -40, 8, -12, 'k', f=1); a.rect(-6.6, -38.6, 6.6, -13.4, 'ci0', f=1); a.rect(-3.6, -37, 3.6, -15, g, f=1); a.rect(-1.2, -35, 1.2, -17, 'hl3' if k == 2 else 'ci3', f=1)
        for y in (-33, -26, -19): a.rect(-8, y, 8, y + 1.4, 'hi1', f=1)
        for s in (-1, 1): a.line([(s * 13, -30), (s * 19, -30), (s * 19, -6)], 2.6, 'ac1'); a.px(s * 11 - 1, -46.6, 'or2', 2, 2)
        a.rect(-13, -10.6, 13, -8, 'or2', f=1)
        for x in range(-12, 12, 5): a.poly([(x, -8), (x + 2, -8), (x + 4, -10.6), (x + 2, -10.6)], 'k', f=1)
    FR('z_reactor', reac, 48, 68, 24, 56, 4)
    def cmal(a, k):
        e = ('mg1', 'mg2', 'mg3', 'mg2')[k]
        a.rect(-13, -12, 13, 0, 'vi1'); a.poly([(-13, -12), (-11, -20), (11, -20), (13, -12)], 'vi2'); a.rect(-13, -13, 13, -11.6, 'vi0', f=1)
        for x in (-13, 10): a.rect(x, -12, x + 3, 0, 'hi1')
        a.rect(-10.4, -20, -7.6, -12, 'hi1'); a.rect(7.6, -20, 10.4, -12, 'hi1')
        a.ell(0, -11.6, 4.6, 3.4, 'k', f=1); a.ell(0, -11.6, 3.4, 2.2, e, f=1); a.rect(-.7, -13.4, .7, -9.8, 'k', f=1)
        for i in range(9): x = -12 + i * 3; a.ring(x, -4 + (1.4 if i % 2 else 0), 1.6, .9, 'ac1')
        for i, (x, y) in enumerate(((-9, -25), (8, -27), (0, -30))):
            if (i + k) % 2 == 0: a.px(x, y - k, e, 1.6, 2.4, g=1)
    FR('z_cofre_maldito', cmal, 36, 40, 18, 34, 4)

# ---------------------------------------------------------------- DIGITOS ----------------------------------------------------------------
DIG = {'0': ['.###.', '#...#', '#..##', '#.#.#', '##..#', '#...#', '.###.'], '1': ['..#..', '.##..', '..#..', '..#..', '..#..', '..#..', '.###.'],
       '2': ['.###.', '#...#', '....#', '..##.', '.#...', '#....', '#####'], '3': ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
       '4': ['...#.', '..##.', '.#.#.', '#..#.', '#####', '...#.', '...#.'], '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
       '6': ['.###.', '#....', '#....', '####.', '#...#', '#...#', '.###.'], '7': ['#####', '....#', '...#.', '..#..', '..#..', '.#...', '.#...'],
       '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'], '9': ['.###.', '#...#', '#...#', '.####', '....#', '....#', '.###.']}
@G('n_')
def digitos():
    for d, rows in DIG.items():
        a = Art(); bitmap(a, rows, {'#': 'hl3'}, -2, -3); bitmap(a, rows[-2:], {'#': 'hl1'}, -2, 2); guardar('n_' + d, a.out(win=(-3, -4, 7, 9)), 3, 4)
    a = Art(); a.star(0, 0, 7, 3.4, 8, 'fu1', rot=11); a.star(0, 0, 5, 2.6, 8, 'or2', rot=11, f=1); a.rect(-1, -3.6, 1, .6, 'ro1', f=1); a.rect(-1, 1.6, 1, 3.4, 'ro1', f=1)
    guardar('n_crit', a.out(win=(-8, -8, 16, 16)), 8, 8)

if __name__ == '__main__':
    flt = pix.FLT[0].split(',') if pix.FLT else []
    for name, fn in GEN:
        if not flt or name in flt: fn()
    print('objetos ok')
