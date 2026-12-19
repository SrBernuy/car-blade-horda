"""base comun de enemigos y jefes: registro, ayudas de dibujo (todo poligonos y mapas de pixel; nada de esferas)."""
import math
from pix import Art, guardar, want, sin, cos, pi, tau
from cuerpo import *

REG = []
def EN(win, n=6, pre='e_'):
    def deco(fn): REG.append((pre + fn.__name__, fn, win, n)); return fn
    return deco
def cola(a, p0, pts, ws, c, f=0): miembro(a, [p0] + [sm(p0, q) for q in pts], ws, c, f)
def rombo(a, x, y, r, c, f=1, g=0, ry=None):
    ry = r if ry is None else ry; a.poly([(x - r, y), (x, y - ry), (x + r, y), (x, y + ry)], c, f, g)
def pata_up(a, H, F, l1, l2, ws, c, f=0, c2=None, garra=None):
    """pata de artropodo: la rodilla siempre por encima"""
    K1, _ = ik(H, F, l1, l2, 1); K2, _ = ik(H, F, l1, l2, -1)
    return pata(a, H, F, l1, l2, 1 if K1[1] < K2[1] else -1, ws, c, f, c2, garra)
def puas(a, pts, l, c, w=1.6, f=0, lado=1):
    """mechones / pinchos angulosos a lo largo de una polilinea (pelaje, espinas, carambanos)"""
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        dx, dy = x1 - x0, y1 - y0; d = math.hypot(dx, dy) or 1; nx, ny = -dy / d * lado, dx / d * lado; mx, my = (x0 + x1) / 2, (y0 + y1) / 2
        a.poly([(mx - dx / d * w, my - dy / d * w), (mx + nx * l + dx / d * w * .6, my + ny * l + dy / d * w * .6), (mx + dx / d * w, my + dy / d * w)], c, f)
def generar(reg=None):
    for name, fn, win, n in (reg or REG):
        anim(name, fn, n, win)

# ------------------------------------------------------------------ jefes: b_<id> (6, andar) y b_<id>_atk (4, bucle de ataque)
JREG = []
def JF(win):
    """fn(a, t, i, atk): atk = None al andar; al atacar atk = fase 0..1 del bucle de 4 frames"""
    def deco(fn):
        JREG.append(('b_' + fn.__name__, (lambda a, t, i: fn(a, t, i, None)), win, 6))
        JREG.append(('b_' + fn.__name__ + '_atk', (lambda a, t, i: fn(a, t, i, i / 4)), win, 4))
        return fn
    return deco
def diente(a, x, y, w, h, c='ti3', f=0):
    """diente triangular: base centrada en (x, y), punta a h (negativo = hacia arriba)"""
    a.poly([(x - w / 2, y), (x + w * .1, y + h), (x + w / 2, y)], c, f)
def llama(a, x, y, w, h, k=0, c=('fu1', 'fu2', 'fu3')):
    """llama angulosa de tres tonos (sin contorno negro); k = fase de parpadeo 0..2"""
    d = [0, .14, -.1][k % 3]
    a.poly([(x - w / 2, y), (x - w * .56, y - h * .34), (x - w * .22, y - h * (.62 + d)), (x - w * .1, y - h * .4), (x + w * .08, y - h * (1 + d)), (x + w * .3, y - h * .5), (x + w * .5, y - h * (.7 - d)), (x + w * .52, y - h * .2), (x + w / 2, y)], c[0], g=1)
    a.poly([(x - w * .3, y), (x - w * .3, y - h * .3), (x - w * .04, y - h * (.6 + d)), (x + w * .2, y - h * .32), (x + w * .3, y)], c[1], g=1)
    a.poly([(x - w * .14, y), (x - w * .1, y - h * .22), (x + .02 * w, y - h * (.36 + d * .5)), (x + w * .14, y)], c[2], g=1)
