"""ARMAS de Car Blade: Horda -> w_<id> (40x40), w_<id>_evo, h_<id> (en mano, perfil a +X, anclaje en la empuñadura).
Reglas (ESTILO.md): fuego/tech de perfil horizontal, cuerpo de hierro + un acento; cuerpo a cuerpo en diagonal a 45 grados;
la evolucion cambia forma y material, nunca lleva halo.   Uso: python arte/armas.py [filtro]"""
import math
import numpy as np
from pix import Art, caja, guardar, want, sin, cos, pi, tau
REG = []
def W(mode):
    """mode: 'h' horizontal (fuego/tech), 'd' diagonal (cuerpo a cuerpo), 'o' objeto sin girar"""
    def deco(fn): REG.append((fn.__name__, fn, mode)); return fn
    return deco
# ---------------- piezas comunes ----------------
def hoja(a, x0, x1, w, c='ac', tip=None, hi=2, lo=1):
    """hoja recta de doble filo: cara de arriba clara, cara de abajo oscura"""
    t = w * 1.2 if tip is None else tip; h = w / 2
    a.poly([(x0, -h), (x1 - t, -h), (x1, 0), (x0, 0)], c + str(hi)); a.poly([(x0, 0), (x1, 0), (x1 - t, h), (x0, h)], c + str(lo))
def mango(a, x0, x1, w=3, c='cu1', c2='cu0', n=3):
    """empuñadura vendada"""
    a.rect(x0, -w / 2, x1, w / 2, c); x = x0 + 1
    while x < x1 - 1.5: a.poly([(x, -w / 2), (x + 1, -w / 2), (x + 2, w / 2), (x + 1, w / 2)], c2, f=1); x += n
def pinchos(a, cx, cy, r, n, l, c='ac2', w=2.6, rot=0):
    for i in range(n):
        t = math.radians(rot) + tau * i / n; nx, ny = cos(t), sin(t)
        a.poly([(cx + nx * (r - 1) - ny * w / 2, cy + ny * (r - 1) + nx * w / 2), (cx + nx * (r + l), cy + ny * (r + l)), (cx + nx * (r - 1) + ny * w / 2, cy + ny * (r - 1) - nx * w / 2)], c)
def dientes(a, cx, cy, r, n, l, c, sweep=.5, rot=0):
    """dientes de sierra alrededor de un disco"""
    for i in range(n):
        t0 = math.radians(rot) + tau * i / n; t1 = t0 + tau / n; tm = t0 + tau / n * sweep
        a.poly([(cx + (r - 1) * cos(t0), cy + (r - 1) * sin(t0)), (cx + (r + l) * cos(tm), cy + (r + l) * sin(tm)), (cx + (r - 1) * cos(t1), cy + (r - 1) * sin(t1))], c)
def cadena(a, pts, c1='ac1', c2='hi2', r=1.5):
    """eslabones a lo largo de una polilinea"""
    d = 0; out = []
    for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
        l = math.hypot(x1 - x0, y1 - y0); n = max(1, int(l / 2.4))
        for i in range(n): u = i / n; out.append((x0 + (x1 - x0) * u, y0 + (y1 - y0) * u))
    for i, (x, y) in enumerate(out): a.circ(x, y, r if i % 2 == 0 else r * .8, c1 if i % 2 == 0 else c2)

# =================================================== ARMAS DE FUEGO Y TECH (perfil) ===================================================
def _pist(a, acc='fu1', neo=False):
    R, P = a.rect, a.poly
    with a.at(-7, -15):
        R(1, 2, 29, 8, 'hi2')                                     # corredera
        R(29, 3, 30, 6, 'ac1')                                    # boca
        R(26, 1, 28, 2, 'hi1'); R(2, 1, 4, 2, 'hi1')              # miras
        R(3, 8, 28, 11, 'hi1')                                    # armazon
        P([(1, 8), (3, 8), (3, 11), (2, 11)], 'hi1')              # cola
        R(12, 11, 21, 16, 'hi1'); a.hole(13, 11, 20, 15)          # guardamonte
        R(15, 11, 16, 14, 'ac1')                                  # gatillo
        P([(4, 11), (12, 11), (10, 21), (2, 21)], 'cu1' if not neo else 'hi1')   # empuñadura
        for i in range(3): a.px(5 - i * .4, 13 + i * 2.4, 'cu0' if not neo else acc, 5, 1)
        R(2, 20, 10, 22, 'hi2')                                   # base del cargador
        for x in (5, 7, 9): R(x, 3, x + 1, 7, 'hi0', f=1)         # estrias
        R(15, 3, 21, 5, 'hi0', f=1)                               # ventana de expulsion
        if neo: R(11, 6, 28, 7, acc, f=1); a.px(27, 6, acc[:-1] + '3', 1, 1); R(29, 1, 32, 9, 'hi1'); a.px(30, 4, 'k', 2, 1)
        else: R(22, 6, 27, 7, acc, f=1)
@W('h')
def pistola(a, evo=False, **k):
    if not evo: return _pist(a)
    with a.at(-1, 5): _pist(a, 'mg2', True)
    with a.capa():
        with a.at(5, -6): _pist(a, 'ci2', True)

@W('h')
def escopeta(a, evo=False, **k):
    R, P = a.rect, a.poly
    with a.at(-15, -9):
        if not evo:
            P([(0, 3), (8, 2), (12, 2), (12, 8), (9, 10), (0, 12)], 'ma1'); R(0, 3, 1, 12, 'hi1')      # culata
            R(12, 2, 21, 9, 'hi1')                                                                   # cajon
            R(21, 2, 38, 5, 'hi2'); R(21, 5, 35, 6, 'hi0', f=1); R(21, 6, 35, 9, 'hi1')               # cañon y tubo
            R(24, 5, 32, 10, 'ma1')
            for x in (26, 28, 30): R(x, 6, x + 1, 9, 'ma0', f=1)                                     # corredera de madera
            R(14, 9, 19, 12, 'hi1'); a.hole(15, 9, 18, 11); R(16, 9, 17, 11, 'ac1')                  # guardamonte
            R(14, 4, 19, 6, 'hi0', f=1); a.px(16, 4, 'ro2', 2, 1)                                    # ventana y cartucho
            a.px(36, 1, 'ac2')                                                                       # punto de mira
        else:   # Dragon de Plomo: dos cañones, culata lacada en rojo, boca con cabeza de dragon dorada
            P([(0, 4), (8, 2), (12, 2), (12, 10), (9, 11), (0, 13)], 'ro1'); R(0, 4, 2, 13, 'or1')
            R(12, 2, 20, 10, 'hi1'); a.px(14, 4, 'or2', 4, 1); a.px(14, 7, 'or2', 4, 1)
            R(20, 2, 30, 5, 'hi2'); R(20, 5, 30, 6, 'hi0', f=1); R(20, 6, 30, 10, 'hi2')
            R(22, 1, 24, 11, 'or1'); R(14, 10, 19, 13, 'hi1'); a.hole(15, 10, 18, 12); R(16, 10, 17, 12, 'ac1')
            R(27, 2, 31, 11, 'or2')                                                                                   # nuca
            P([(29, 1), (34, 0), (38, 2), (40.5, 5), (40.5, 6), (34, 6), (33, 7), (29, 7)], 'or2')                    # craneo y morro
            P([(29, 9), (33, 9), (39.5, 9.4), (39.5, 10.4), (35.5, 13), (29, 13)], 'or1')                             # mandibula
            P([(30, 1), (24, -3.5), (25, -1), (33, 1)], 'or1')                                                        # cuerno
            a.px(34, 2.6, 'ro3', 1.4, 1.4); P([(33, 6.6), (38, 7), (36, 9), (33, 9)], 'fu2', g=1); a.px(33, 7.4, 'fu3', 2, 1, g=1)
            a.px(38, 6, 'ti3', 1, 1.2); a.px(36, 8.4, 'ti3', 1, 1)

@W('h')
def subfusil(a, evo=False, **k):
    R, P = a.rect, a.poly
    with a.at(-11, -13):
        if not evo:
            R(7, 4, 27, 10, 'hi1'); R(9, 3, 24, 4, 'hi2'); R(10, 2, 12, 3, 'hi2'); R(21, 1, 23, 3, 'hi2')   # cajon, carril, miras
            R(27, 5, 34, 8, 'hi2'); R(34, 5, 36, 8, 'ac1')
            for x in (28, 30, 32): a.px(x, 6, 'hi0')
            R(1, 5, 7, 7, 'hi2'); R(0, 5, 2, 13, 'hi2')                                                   # culata de alambre
            P([(9, 10), (14, 10), (13, 19), (8, 19)], 'hi1'); a.px(9.6, 13, 'hi0', 3, 1); a.px(9.3, 16, 'hi0', 3, 1)   # pistolete
            R(14, 10, 19, 13, 'hi1'); a.hole(15, 10, 18, 12)
            P([(19, 10), (24, 10), (26, 22), (21, 22)], 'hi2'); a.px(21.5, 14, 'hi0', 3, 1); a.px(22.2, 18, 'hi0', 3, 1)   # cargador
            R(12, 6, 20, 7, 'fu1', f=1)
        else:   # Tormenta P-90: bullpup redondeado, cargador ambar encima, acento cian
            P([(0, 6), (2, 3), (24, 3), (29, 5), (29, 9), (26, 12), (17, 16), (9, 16), (5, 13), (0, 13)], 'hi1')
            R(5, 1, 24, 3, 'or1'); a.px(7, 1, 'or3', 3, 1)                                                # cargador horizontal
            R(26, 0, 28, 3, 'hi2'); R(12, 0, 14, 1, 'hi2')
            R(29, 6, 35, 8, 'hi2'); R(35, 5, 37, 9, 'ac1')
            a.ehole(11, 11, 3, 2.2); a.ehole(20, 10.5, 3, 2.2)                                           # agujeros del pulgar y del gatillo
            a.px(19, 9, 'ac1', 1, 2)
            R(2, 6, 9, 7, 'ci2', f=1); R(23, 6, 27, 7, 'ci2', f=1); a.px(2, 6, 'ci3')

@W('h')
def francotirador(a, evo=False, **k):
    R, P = a.rect, a.poly
    with a.at(-10, -9):
        if not evo:
            R(19, 5, 27, 9, 'hi1'); R(27, 6, 36, 8, 'hi2'); R(34, 5, 38, 9, 'hi1'); a.px(36, 6, 'hi0', 1, 2)   # guardamanos, cañon, freno
            R(8, 5, 21, 10, 'hi1')
            R(11, 1, 21, 3, 'hi2'); R(8, 0, 11, 4, 'hi2'); R(21, 0, 25, 4, 'hi2'); a.px(24, 1, 'ci2', 1, 2); a.px(24, 1, 'ci3', 1, 1)   # mira
            R(13, 3, 14, 5, 'hi1'); R(19, 3, 20, 5, 'hi1')
            P([(0, 6), (8, 5), (8, 10), (6, 10), (4, 13), (0, 13)], 'ov2'); a.hole(3, 8, 6, 10); R(0, 6, 1, 13, 'hi1')   # culata con pulgar
            P([(9, 10), (12, 10), (11, 14), (8, 14)], 'ov2'); R(12, 10, 16, 12, 'hi1'); a.hole(13, 10, 15, 11)
            R(16, 10, 20, 13, 'hi2'); a.px(15, 6, 'ac2', 2, 1)
            a.line([(29, 8), (27, 13.5)], 1.2, 'hi2'); a.line([(30, 8), (32, 13.5)], 1.2, 'hi2')          # bipode
        else:   # Cañon de Riel: dos railes de acero, bobinas de cobre, celda cian
            R(13, 3, 38, 5, 'ac1'); R(13, 8, 38, 10, 'ac1'); R(13, 5, 37, 8, 'hi0', f=1); R(14, 6, 38, 7, 'ci2', f=1); a.px(36, 6, 'ci3', 2, 1)
            for x in (17, 23, 29): R(x, 2, x + 2, 11, 'ox2')
            P([(3, 2), (13, 2), (14, 11), (5, 12)], 'hi1'); R(6, 4, 11, 7, 'ci1', f=1); a.px(7, 5, 'ci3', 3, 1)
            P([(0, 5), (3, 4), (5, 12), (2, 14), (0, 11)], 'hi2')
            P([(7, 11), (11, 11), (10, 16), (6, 16)], 'hi2'); R(8, 0, 12, 2, 'hi2'); a.px(11, 0, 'ci2')

@W('h')
def minigun(a, evo=False, **k):
    R, P = a.rect, a.poly
    with a.at(-4, -10):
        if not evo:
            R(15, 5, 37, 13, 'hi0', f=1)
            for y in (5, 8, 11): R(15, y, 37, y + 2, 'ac1')
            for x in (19, 27, 35): R(x, 4, x + 2, 14, 'hi2')
            R(6, 3, 15, 15, 'hi1'); R(8, 6, 13, 7, 'hi0', f=1); R(8, 9, 13, 10, 'hi0', f=1); a.px(9, 12, 'fu1', 2, 1)
            R(7, 0, 18, 2, 'hi2'); R(7, 2, 9, 3, 'hi2'); R(16, 2, 18, 4, 'hi2')                           # asa superior
            R(0, 6, 6, 13, 'hi1'); a.hole(2, 8, 5, 11)                                                   # empuñadura trasera
            R(5, 15, 14, 21, 'ov1'); R(5, 15, 14, 16, 'ov2', f=1); a.px(10, 13, 'or2', 2, 2); a.px(7, 18, 'ov0', 5, 1)   # caja de municion
        else:   # Trituradora Vulcan: seis cañones al rojo, dos tambores rojos, aros dorados
            R(14, 2, 37, 16, 'hi0', f=1)
            for y in (2, 5, 8, 11, 14): R(14, y, 37, y + 2, 'ac1')
            for y in (2, 5, 8, 11, 14): a.px(35, y, 'fu1', 2, 2); a.px(37, y, 'fu2', 1, 2)
            for x in (18, 26): R(x, 1, x + 2, 17, 'or1')
            R(5, 2, 14, 16, 'hi1'); R(7, 5, 12, 6, 'hi0', f=1); R(7, 8, 12, 9, 'hi0', f=1); R(7, 11, 12, 12, 'hi0', f=1)
            R(6, 0, 17, 2, 'hi2'); R(0, 6, 5, 13, 'hi1'); a.hole(2, 8, 4, 11)
            a.circ(9, 20, 5.6, 'ro1'); a.circ(9, 20, 2, 'or2', f=1); a.px(15, 17, 'or2', 2, 2); a.px(17, 19, 'or2', 2, 2); a.px(19, 17.4, 'or2', 2, 2)

@W('h')
def plasma(a, evo=False, **k):
    R, P = a.rect, a.poly
    with a.at(-8, -13):
        if not evo:
            P([(4, 4), (21, 3), (26, 5), (26, 11), (17, 12), (6, 12)], 'hi1')
            P([(0, 5), (5, 5), (6, 12), (2, 13), (0, 10)], 'hi2')
            R(26, 4, 37, 6, 'hi2'); R(26, 10, 37, 12, 'hi2')                                             # horquilla
            R(26, 7, 34, 9, 'ci2', f=1); a.px(27, 7, 'ci3', 5, 1); a.circ(35, 8, 1.7, 'ci3', f=1)         # nucleo
            R(9, 6, 19, 8, 'ci1', f=1); a.px(10, 6, 'ci2', 6, 1); a.px(10, 6, 'ci3', 2, 1)
            R(11, 12, 17, 16, 'ci1'); a.px(12, 13, 'ci3', 1, 2)                                          # celda
            P([(6, 12), (10, 12), (9, 18), (5, 18)], 'hi2'); R(12, 2, 18, 3, 'hi2')
            for x in (21, 23): a.px(x, 6, 'k', 1, 3)
        else:   # Singularidad: aro violeta que sujeta un agujero negro
            P([(4, 4), (20, 3), (24, 5), (24, 11), (16, 12), (6, 12)], 'hi1')
            P([(0, 5), (5, 5), (6, 12), (2, 13), (0, 10)], 'hi2')
            P([(6, 12), (10, 12), (9, 18), (5, 18)], 'hi2'); R(8, 6, 18, 8, 'vi1', f=1); a.px(9, 6, 'vi3', 3, 1)
            a.ring(31, 8, 6.5, 2.4, 'vi2'); a.circ(31, 8, 4.4, 'k', f=1); a.arc(31, 8, 4.4, 1.2, 180, 300, 'vi3', f=1); a.px(33, 9, 'mg2')
            R(22, 6, 25, 10, 'hi2'); R(11, 12, 17, 15, 'vi1'); a.px(12, 13, 'vi3')

@W('h')
def bazuca(a, evo=False, **k):
    R, P = a.rect, a.poly
    with a.at(-17, -9):
        if not evo:
            R(3, 3, 34, 9, 'ov1'); P([(0, 2), (3, 3), (3, 9), (0, 10)], 'hi1')                            # tubo y tobera
            R(33, 2, 36, 10, 'hi1'); P([(36, 3), (39, 5), (39, 7), (36, 9)], 'ac1'); R(36, 3, 37, 9, 'ro2', f=1)   # cabeza del misil
            R(8, 2, 10, 10, 'hi1'); R(27, 2, 29, 10, 'hi1')
            R(14, 0, 19, 3, 'hi1'); a.px(18, 1, 'ci2')
            P([(15, 9), (19, 9), (18, 15), (14, 15)], 'hi1'); R(19, 9, 23, 11, 'hi1'); a.hole(20, 9, 22, 10)
            R(25, 9, 27, 14, 'hi1'); R(4, 9, 11, 11, 'cu1')
        else:   # Apocalipsis: bloque lanzador con tres misiles de punta roja
            R(1, 5, 18, 10, 'hi1'); P([(-1, 4), (1, 5), (1, 10), (-1, 11)], 'hi2')
            R(16, 0, 34, 15, 'hi1'); R(17, 0, 20, 15, 'or2')
            for y in (2, 6, 10): a.px(17, y, 'k', 3, 2)
            for y in (1, 6, 11):
                R(21, y, 34, y + 3, 'hi2'); P([(34, y), (36.5, y + .4), (38.4, y + 1.5), (36.5, y + 2.6), (34, y + 3)], 'ro2'); a.px(35, y + 1, 'ro3', 1, 1)
            P([(7, 10), (11, 10), (10, 16), (6, 16)], 'hi2'); R(11, 10, 15, 12, 'hi1'); a.hole(12, 10, 14, 11)
            R(6, 2, 11, 5, 'hi2'); a.px(10, 3, 'ro3')

@W('h')
def lanzallamas(a, evo=False, **k):
    R, P = a.rect, a.poly
    with a.at(-6, -11):
        c = 'ro1' if not evo else 'ci1'
        R(4, 3, 24, 8, 'hi1' if not evo else 'ac1'); R(7, 2, 13, 3, 'hi2')
        P([(5, 8), (9, 8), (8, 15), (4, 15)], 'hi2'); R(9, 8, 13, 11, 'hi1'); a.hole(10, 8, 12, 10)
        R(13.5, 9, 25.5, 17, c); a.ell(13.5, 13, 2.5, 4, c); a.ell(25.5, 13, 2.5, 4, c); R(15, 8, 17, 18, 'hi1'); R(22, 8, 24, 18, 'hi1')                      # deposito con abrazaderas
        a.px(18, 10, c[:-1] + '2', 3, 1, f=1)
        if not evo:
            R(24, 4, 35, 6, 'ac1'); P([(34, 3), (37, 2), (37, 8), (34, 7)], 'hi2')
            a.line([(26, 12), (29, 10), (30, 6)], 1.4, 'hi2')
            P([(37, 3.5), (40, 5), (37, 6.5)], 'fu2', g=1); a.px(37, 4.5, 'fu3', 1, 1, g=1)                # llama piloto
        else:   # Infierno Azul: dos toberas y llama azul
            R(24, 2, 34, 4, 'ac1'); R(24, 7, 34, 9, 'ac1'); R(26, 4, 28, 7, 'hi1')
            for y in (3, 8):
                P([(33, y - 2), (36, y - 2.5), (36, y + 2.5), (33, y + 2)], 'hi2'); P([(36, y - 1.5), (39.5, y), (36, y + 1.5)], 'ci2', g=1); a.px(36, y - .5, 'ci3', 1, 1, g=1)
            a.line([(26, 12), (29, 11), (30, 9)], 1.4, 'hi2')

# =================================================== CUERPO A CUERPO (diagonal) ===================================================
@W('d')
def katana(a, evo=False, **k):
    L, w, cur = (40, 3.2, 5) if not evo else (42, 4.6, 8)
    y = lambda x: -cur * ((x - 10) / (L - 10)) ** 2
    xs = np.linspace(10, L - 3, 12); top = [(x, y(x) - w / 2) for x in xs]; bot = [(x, y(x) + w / 2) for x in np.linspace(10, L - 6, 12)]
    tip = (L + 1.5, y(L) - w / 2 - .6)
    if not evo:
        a.poly(top + [tip] + bot[::-1], 'ac2')
        mango(a, -9, 7.5, 3.2, 'hi1', 'ti2'); a.rect(-10.5, -1.9, -9, 1.9, 'or1')
        a.rect(8.6, -2.1, 10.6, 2.1, 'or1'); a.ell(7.9, 0, 1.3, 4.6, 'or2')
    else:   # Muramasa: acero negro con filo de sangre, guarda en estrella
        a.poly(top + [tip] + bot[::-1], 'hi1')
        a.poly([(x, y(x) + w / 2 - 1.9) for x in np.linspace(10, L - 4, 12)] + [tip] + bot[::-1], 'ro2', f=1)
        a.erase([(26, y(26) + w / 2 + .2), (28.6, y(27) + w / 2 - 1.3), (29.4, y(29) + w / 2 + .6)])
        mango(a, -9, 7.5, 3.4, 'ro1', 'or2'); a.rect(-11, -2.2, -9, 2.2, 'or2')
        a.rect(8.6, -2.4, 10.6, 2.4, 'or1'); a.star(7.9, 0, 6, 2.4, 4, 'or2')

def _cuchillo(a, evo=False):
    a.poly([(0, 0), (4, -2.7), (15, -1.1), (18.5, 0)], 'ac2'); a.poly([(0, 0), (18.5, 0), (15, 1.1), (4, 2.7)], 'ac1')
    if evo: a.rect(-9, -1, 0, 1, 'or1'); return
    a.rect(-9, -1.3, 0, 1.3, 'hi1'); a.rect(-3, -1.5, -1, 1.5, 'ro2'); a.ring(-10.6, 0, 1.9, 1.1, 'hi2')
@W('d')
def cuchillos(a, evo=False, hand=False, **k):
    if hand: return _cuchillo(a)
    angs = [-24, 24, 0] if not evo else [-54, 54, -36, 36, -18, 18, 0]
    for i, r in enumerate(angs):
        with a.capa():
            with a.at(-12, 0, rot=r):
                with a.at(12, 0): _cuchillo(a, evo)
    if evo:
        with a.capa(): a.circ(-10, 0, 5.4, 'or2'); a.ring(-10, 0, 3, 1, 'or1', f=1); a.circ(-10, 0, 1.6, 'hi1', f=1)

def _daga(a, evo=False):
    if not evo:
        hoja(a, 4, 23, 5.2, tip=8); a.rect(6, -.6, 16, .6, 'ac1', f=1)
        a.rect(2.4, -4.6, 4.6, 4.6, 'or1'); mango(a, -6, 2.4, 2.8); a.circ(-7.2, 0, 1.9, 'or1')
    else:   # colmillo curvo de hueso con veneno
        a.poly([(4, -3.2), (12, -3), (19, -1.2), (25.4, 2.8), (18.6, 3.2), (11, 3.6), (4, 3.2)], 'ti2')
        a.poly([(4, 1.6), (11, 2), (18.6, 1.6), (25.4, 2.8), (18.6, 3.2), (11, 3.6), (4, 3.2)], 've2', f=1); a.circ(27, 4.6, 1.2, 've2', g=1)
        a.rect(2, -4, 4.4, 4, 'or1'); mango(a, -6, 2, 2.8, 'hi1', 've1'); a.circ(-7.2, 0, 2, 've2'); a.px(-8, -1, 've3', 1, 1)
@W('o')
def dagas(a, evo=False, hand=False, **k):
    if hand: return _daga(a, False)
    with a.at(rot=-135, sc=1.3, sy=-1.3):
        with a.at(-8, 0): _daga(a, evo)
    with a.capa():
        with a.at(rot=-45, sc=1.3):
            with a.at(-8, 0): _daga(a, evo)

@W('d')
def hacha(a, evo=False, **k):
    if not evo:
        a.line([(-10, .8), (4, 0), (23, -.8)], 2.6, 'ma1'); a.rect(-10.5, -1, -7.5, 2.4, 'cu1')
        a.poly([(14, -3.2), (22.5, -3.4), (24, 2), (28, 9.5), (24.5, 12), (20, 12.8), (15.5, 12), (12, 9.5), (15.6, 3)], 'ac1')
        a.poly([(12.5, 8), (27.4, 8), (28, 9.5), (24.5, 12), (20, 12.8), (15.5, 12), (12, 9.5)], 'ac2', f=1)   # filo
        a.px(15, 10, 'ac3', 2, 1); a.rect(15.4, -1.6, 23, 1.2, 'hi1')
    else:   # Verdugo: hacha doble de acero negro, pica y vendas rojas
        a.rect(-11, -1.5, 26, 1.5, 'hi1'); mango(a, -10, 2, 3.2, 'ro1', 'ro0'); a.circ(-11.5, 0, 2.2, 'hi2')
        for sy in (1, -1):
            with a.at(sy=sy):
                a.poly([(13, 1), (24, 1), (25, 4), (30, 11), (26, 14.5), (20, 15.5), (14, 14.5), (10, 11), (15, 4)], 'hi2')
                a.poly([(10.5, 9.4), (29.4, 9.4), (30, 11), (26, 14.5), (20, 15.5), (14, 14.5), (10, 11)], 'ac2', f=1)
        hoja(a, 25, 34, 4.4, tip=7); a.rect(14, -2, 25, 2, 'hi1'); a.px(19, -.8, 'ro2', 2, 1.6)

@W('d')
def martillo(a, evo=False, **k):
    if not evo:
        a.rect(-11, -1.4, 23, 1.4, 'ma1'); mango(a, -10, 0, 3.2); a.rect(-12, -2, -10, 2, 'hi1')
        a.rect(20, -9.5, 31, 9.5, 'ac1'); a.rect(20, -9.5, 31, -7, 'ac2', f=1); a.rect(20, 7, 31, 9.5, 'hi2', f=1)
        a.rect(22.5, -3.4, 28.5, 3.4, 'hi1'); a.px(25, -1, 'ac2', 1, 1)
    else:   # Mjolnir: mango corto, cabeza enorme achaflanada, runa cian, aros de oro
        mango(a, -5, 13, 3.4, 'cu1', 'cu0'); a.rect(-6.5, -2.3, -4.5, 2.3, 'or2'); a.ring(-9, 0, 2.2, 1.2, 'or1')
        a.poly([(12, -9), (15.5, -13.5), (27.5, -13.5), (31, -9), (31, 9), (27.5, 13.5), (15.5, 13.5), (12, 9)], 'ac1')
        a.rect(16, -8, 27, 8, 'ac2', f=1)
        a.rect(13.5, -11.3, 29.5, -9.6, 'or2'); a.rect(13.5, 9.6, 29.5, 11.3, 'or2')
        a.line([(19, -5), (24, -1.5), (19, 1), (24, 5)], 1.5, 'ci2', f=1); a.px(19, -5.5, 'ci3', 1, 1)

@W('o')
def chakram(a, evo=False, **k):
    if not evo:
        pinchos(a, 0, 0, 13, 6, 3.6, 'ac1', 4.5, rot=15); a.ring(0, 0, 11.5, 4, 'ac2')
        a.arc(0, 0, 11.5, 4, 55, 125, 'ro1'); a.px(-9, -8, 'ac3', 2, 1)
    else:   # Sierra Eterna: disco dorado dentado con nucleo naranja
        dientes(a, 0, 0, 12, 12, 4.5, 'or2', .15); a.circ(0, 0, 12, 'or2'); a.ring(0, 0, 7.5, 1.3, 'or1', f=1)
        a.circ(0, 0, 4.2, 'hi1', f=1); a.circ(0, 0, 2, 'fu2', f=1); a.px(-.8, -.8, 'fu3', 1, 1); a.px(-8, -8, 'or3', 2, 1)

@W('d')
def mangual(a, evo=False, **k):
    if not evo:
        a.rect(-13, -1.5, 7, 1.5, 'ma1'); mango(a, -12, -3, 3.2); a.rect(6, -2.1, 9, 2.1, 'hi1')
        cadena(a, [(10, 0), (15, -.6), (20, -2), (25, -4.4)])
        pinchos(a, 32, -7, 6.5, 8, 3.6); a.ball(32, -7, 6.5, 'hi', 2)
    else:   # Lucero del Alba: tres bolas al rojo, mango de hierro con aros de oro
        a.rect(-13, -1.6, 6, 1.6, 'hi1'); a.rect(-13, -2.1, -11, 2.1, 'or2'); a.rect(-2, -2.1, 0, 2.1, 'or2'); a.rect(5, -2.3, 8, 2.3, 'or2')
        for r in (-52, 52, 0):
            dx, dy = cos(math.radians(r)), sin(math.radians(r))
            cadena(a, [(9, 0), (9 + dx * 10, dy * 10)])
            with a.capa():
                pinchos(a, 9 + dx * 16, dy * 16, 5, 8, 3, 'hi2', 2.4); a.ball(9 + dx * 16, dy * 16, 5, 'fu', 1)

@W('d')
def lanza(a, evo=False, **k):
    if not evo:
        a.rect(-23, -1.1, 18, 1.1, 'ma1'); a.rect(-24, -1.6, -22, 1.6, 'hi1')
        a.poly([(17, 0), (21, -3.4), (32, 0)], 'ac2'); a.poly([(17, 0), (32, 0), (21, 3.4)], 'ac1')
        a.rect(15, -1.9, 18.5, 1.9, 'hi1'); a.poly([(12, 1), (15, 1), (14.5, 6), (11.5, 5)], 'ro2')
    else:   # Tridente Abisal: tres puas de hielo
        a.rect(-23, -1.2, 14, 1.2, 'hi1')
        for x in (-16, -6, 4): a.rect(x, -1.6, x + 2, 1.6, 'ci1')
        a.rect(12, -7.5, 15, 7.5, 'ac1')
        for sy in (-1, 1):
            a.poly([(14, sy * 4.6), (25, sy * 4.8), (29, sy * 6.2), (25, sy * 7.8), (14, sy * 7.6)], 'ci2' if sy < 0 else 'ci1')
        a.poly([(14, -1.8), (26, -2.2), (33, 0), (14, 0)], 'ci2'); a.poly([(14, 0), (33, 0), (26, 2.2), (14, 1.8)], 'ci1')
        a.px(27, -1, 'ci3', 3, 1); a.px(22, -7, 'ci3', 3, 1)

@W('o')
def orbe(a, evo=False, hand=False, **k):
    if not evo:
        a.ball(0, 0, 9.5, 'vi', 1); a.arc(0, 0, 5.2, 1.5, 20, 150, 'vi3', f=1)
        if hand: return
        a.arc(0, 0, 14.5, 1, 285, 330, 'vi2', g=1); a.arc(0, 0, 14.5, 1, 105, 150, 'vi2', g=1)
        a.ball(11.5, -9, 3.2, 'vi', 2); a.ball(-11.5, 9, 2.6, 'vi', 2)
    else:   # Sistema Solar: sol con anillo y dos planetas
        with a.at(rot=-18, sy=.38): a.ring(0, 0, 16, 1.5, 'or1', f=1)
        a.star(0, 0, 10.5, 7, 8, 'fu1', rot=10, g=1); a.ball(0, 0, 7.5, 'fu', 2)
        with a.at(rot=-18, sy=.38): a.arc(0, 0, 16, 1.5, 10, 170, 'or2', f=1)
        a.ball(-12, 7.5, 3.4, 'ci', 2); a.ball(14.5, -7.5, 2.6, 'ro', 2)

@W('d')
def maza(a, evo=False, **k):
    if not evo:
        a.rect(-13, -1.3, 16, 1.3, 'ma1'); mango(a, -12, -2, 3.2); a.rect(-14, -2, -12, 2, 'hi1'); a.rect(13, -2.1, 16, 2.1, 'hi1')
        pinchos(a, 22.5, 0, 7, 8, 4, 'ac2', 3, rot=22.5); a.ball(22.5, 0, 7, 'hi', 2)
    else:   # Rompetumbas: cabeza de lapida de piedra con flejes de hierro y cruz espectral
        a.rect(-13, -1.7, 14, 1.7, 'hi1'); mango(a, -12, -1, 3.6, 'cu1', 'cu0'); a.rect(-14.5, -2.4, -12.5, 2.4, 'hi2')
        a.rect(12, -10, 23, 10, 'pi1'); a.ell(23, 0, 9, 10, 'pi1')
        a.rect(14, -10.5, 16.5, 10.5, 'hi1'); 
        with a.at(23.5, 0, rot=45): a.rect(-1.2, -6, 1.2, 6, 've2', f=1); a.rect(-4, -3.4, 4, -1.2, 've2', f=1)

@W('o')
def minas(a, evo=False, **k):
    b = 'ov' if not evo else 'or'
    a.ell(0, 5, 13, 7, b + '1'); a.rect(-13, 0, 13, 5, b + '1'); a.ell(0, 0, 13, 7, b + '2', f=1)
    for x in (-10, -6, 6, 10): a.px(x, 6 if abs(x) > 7 else 8, b + '0', 1, 3)
    if not evo:
        a.ell(0, .6, 6.5, 3.4, 'hi1', f=1); a.ell(0, -.6, 6.5, 3.4, 'hi2', f=1); a.px(-1, -2, 'ro2', 2, 2); a.px(-1, -2, 'ro3', 1, 1)
        for x in (-10, 9): a.rect(x, -4.5, x + 1.2, -1, 'ac1')
    else:   # Campo Nuclear: amarillo con trebol radiactivo y banda verde
        with a.at(0, 0, sy=.54):
            for ang in (-90, 30, 150): a.ell(0, 0, 10.5, 10.5, 'k', f=1, a0=ang - 30, a1=ang + 30)
            a.circ(0, 0, 4, 'or2', f=1); a.circ(0, 0, 2, 'k', f=1)
        a.rect(-13, 3.4, 13, 5, 've2', f=1); a.px(-12, 3.4, 've3', 3, 1)

@W('d')
def rayo(a, evo=False, **k):
    if not evo:
        a.rect(-23, -1.2, 13, 1.2, 'ma1')
        for x in (-23, -4, 10): a.rect(x, -1.7, x + 2, 1.7, 'or2')
        a.arc(19, 0, 6.5, 2.6, 105, 255, 'or1')
        a.poly([(14.5, 0), (20, -4), (28, 0)], 'ci3', f=1); a.poly([(14.5, 0), (28, 0), (20, 4)], 'ci1', f=1); a.poly([(17, 0), (20, -2), (25, 0), (20, 2)], 'ci2', f=1)
    else:   # Tesla Suprema: baston de acero con bobina de cobre y esfera
        a.rect(-23, -1.2, 9, 1.2, 'ac1')
        for x in (-23, -12): a.rect(x, -1.7, x + 2, 1.7, 'hi1')
        for x, h in ((7, 6.5), (12, 5.5), (17, 4.5)): a.ell(x, 0, 1.5, h, 'ox2')
        a.rect(18, -1.4, 22, 1.4, 'hi1'); a.ball(25, 0, 4.6, 'ci', 2)
        a.line([(28, -3.5), (30.5, -6.5), (29.5, -8), (32.5, -10.5)], 1, 'ci3', g=1); a.line([(29, 3), (32, 4), (31.5, 6), (34, 7.5)], 1, 'ci3', g=1)

@W('d')
def espadon(a, evo=False, **k):
    if not evo:
        mango(a, -9, 4, 3.2); a.circ(-10.6, 0, 2.5, 'or1')
        hoja(a, 6, 44, 8.4, tip=9); a.rect(9, -.7, 33, .7, 'ac1', f=1)
        a.poly([(3.6, -8.6), (6.6, -7.6), (6.6, 7.6), (3.6, 8.6), (3.2, 5), (3.2, -5)], 'or1')
    else:   # Matadragones: losa de hierro de un solo filo, mango vendado
        mango(a, -10, 3, 3.6, 'ti1', 'ti2'); a.rect(-12, -2.3, -10, 2.3, 'hi1'); a.rect(3, -3.2, 5.5, 3.2, 'hi1')
        a.poly([(5.5, -6), (38, -6), (46, 2.5), (44, 7), (5.5, 7)], 'hi2')
        a.poly([(5.5, 4), (44.8, 4), (44, 7), (5.5, 7)], 'ac2', f=1); a.px(40, 5, 'ac3', 2, 1)
        a.erase([(17, 7.3), (19, 5), (21, 7.3)]); a.erase([(30, 7.3), (31.5, 5.6), (33, 7.3)])
        for x in (8.5, 12.5): a.px(x, -2, 'hi3', 1.4, 1.4)

def _dron(a, eye='ci', evo=False):
    a.rect(-12, -4.6, 12, -3.2, 'hi2')
    for s in (-1, 1):
        a.rect(s * 11.5 - 1, -7, s * 11.5 + 1, -3.2, 'hi2'); a.ell(s * 11.5, -7.6, 6.2, 1.3, 'hl1', f=1)
    a.ell(0, 0, 8, 5.4, 'hi1'); a.rect(-4, -1.6, 4, 1, eye + '1', f=1); a.rect(-3, -1.6, 2, 0, eye + '2', f=1); a.px(-3, -1.6, eye + '3', 2, 1)
    if not evo: a.rect(-1, 5, 1, 7, 'ac1'); a.rect(-1, 6.4, 5, 7.8, 'ac1')
    else: a.poly([(-3, 5), (3, 5), (2, 9), (0, 10.5), (-2, 9)], 'ro2'); a.poly([(-9, 1), (-12, 4), (-7, 3)], 'hi2'); a.poly([(9, 1), (12, 4), (7, 3)], 'hi2')
@W('o')
def drones(a, evo=False, hand=False, **k):
    if not evo: return _dron(a)
    for x, y in ((-9, -9), (10, -10)):
        with a.capa():
            with a.at(x, y, sc=.6): _dron(a, 'ro', True)
    with a.capa():
        with a.at(0, 4): _dron(a, 'ro', True)

@W('d')
def alabarda(a, evo=False, **k):
    if not evo:
        a.rect(-25, -1.1, 22, 1.1, 'ma1'); a.rect(-26, -1.6, -24, 1.6, 'hi1'); a.rect(7, -1.7, 22, 1.7, 'hi1')
        hoja(a, 21, 33, 4.6, tip=9)
        a.poly([(11, 1), (21, 1), (22, 4), (25, 10.5), (21.5, 12.6), (17.5, 13.2), (13.5, 12.4), (9.5, 10), (13, 5)], 'ac1')
        a.poly([(10, 8.6), (24.2, 8.6), (25, 10.5), (21.5, 12.6), (17.5, 13.2), (13.5, 12.4), (9.5, 10)], 'ac2', f=1)
        a.poly([(13, -1), (20, -1), (19.5, -4), (14.5, -8.5), (16, -4)], 'ac1')
    else:   # Luna Creciente: gran creciente de acero lunar, asta negra con cintas cian
        a.rect(-25, -1.2, 17, 1.2, 'hi1')
        for x in (-25, -10, 5): a.rect(x, -1.7, x + 2, 1.7, 'ci1')
        a.arc(27, 0, 9.5, 7, 180, 62, 'hl2', w1=0); a.arc(27, 0, 9.5, 7, 180, 298, 'hl1', w1=0)
        a.arc(27, 0, 12.4, 1.2, 150, 210, 'hl3', f=1)
        a.rect(15, -2.2, 19, 2.2, 'hi2'); a.ball(17, 0, 2.4, 'ci', 2)

@W('d')
def guadana(a, evo=False, **k):
    if not evo:
        a.line([(-23, 1.5), (0, -.6), (22, 0)], 2.4, 'ma1'); a.rect(-24, .2, -21.5, 2.8, 'hi1'); a.rect(19, -2, 24, 2, 'hi1')
        out_ = [(24, 1.5), (24.5, -7), (20, -14.5), (11, -19), (1, -19.5), (-8, -15.5)]
        inn = [(-1, -15.6), (8, -14.6), (15, -11.5), (18.6, -6), (19.4, 1.5)]
        a.poly(out_ + inn, 'ac2'); a.px(2, -18.6, 'ac3', 6, 1)
    else:   # Segadora de Almas: asta de hueso con calavera, hoja espectral verde dentada
        a.line([(-23, 1.5), (0, -.6), (22, 0)], 2.6, 'ti2')
        for x, y in ((-18, 1.1), (-11, .5), (-4, -.2), (3, -.5), (10, -.3)): a.circ(x, y, 1.9, 'ti2')
        out_ = [(24, 2), (25, -8), (20.5, -16.5), (11, -21.5), (0, -22), (-10, -17)]
        inn = [(-2, -17.6), (4, -15.4), (8, -17), (12, -13.2), (15.5, -13.6), (17.6, -8.4), (20.4, -7), (19.4, 2)]
        a.poly(out_ + inn, 've2'); a.poly([(24.5, -7), (20.5, -16.5), (11, -21.5), (0, -22), (-10, -17), (-4, -19.4), (2, -20.4), (10.5, -19.6), (19, -15.4), (22.8, -7)], 've3', f=1)
        with a.capa(): a.circ(22, 0, 4.4, 'ti2'); a.circ(20.6, -.9, 1, 'k', f=1); a.circ(22.6, 1.1, 1, 'k', f=1)

@W('o')
def granada(a, evo=False, **k):
    def g(c):
        a.ell(0, 2, 6.6, 7.6, c + '1')
        for x in (-2.3, 2.3): a.rect(x - .5, -4.5, x + .5, 8.5, c + '0', f=1)
        for y in (-.6, 4.4): a.rect(-6, y - .5, 6, y + .5, c + '0', f=1)
        a.rect(-3, -8, 3, -5, 'hi1')
        a.poly([(2, -9), (6.5, -9), (9.5, -2), (8.6, 3.4), (7, 3.4), (7.6, -2), (5, -7), (2, -7)], 'ac1')
        a.ring(-5.8, -7.4, 2.4, 1.2, 'ac2')
    if not evo: return g('ov')
    for x, y, r in ((-7, 5, -22), (8, 5, 22), (0, -6, 0)):
        with a.capa():
            with a.at(x, y, rot=r, sc=.86): g('ro')
    with a.capa(): a.rect(-9, 6.4, 10, 8.8, 'or2'); a.px(-1, 6.4, 'or3', 3, 1)

@W('o')
def aura(a, evo=False, **k):
    if not evo:
        dientes(a, 0, 0, 12, 10, 4, 'ac2', .2); a.circ(0, 0, 12, 'ac2'); a.ring(0, 0, 8, 1.2, 'ac1', f=1)
        for i in range(3): t = tau * i / 3 + .5; a.ehole(5.2 * cos(t), 5.2 * sin(t), 1.5, 1.5)
        a.circ(0, 0, 3, 'hi1', f=1); a.px(-1, -1, 'ac2', 1, 1); a.px(-9, -8, 'ac3', 2, 1)
    else:   # Picadora Humana: acero negro de dientes ganchudos ensangrentados y corazon en el eje
        dientes(a, 0, 0, 13, 12, 5, 'ro2', .05); a.circ(0, 0, 13.6, 'hi2'); a.ring(0, 0, 9, 1.3, 'hi1', f=1)
        a.circ(0, 0, 6, 'hi0', f=1)
        a.circ(-2, -1.4, 2.5, 'ro2', f=1); a.circ(2, -1.4, 2.5, 'ro2', f=1); a.poly([(-4.4, -.6), (4.4, -.6), (0, 4.6)], 'ro2', f=1); a.px(-3, -3, 'ro3', 1.4, 1.4)

@W('d')
def ballesta(a, evo=False, **k):
    st = 'ma1' if not evo else 'hi1'; A = 42; tx, ty = 2 + 20 * cos(math.radians(A)), 20 * sin(math.radians(A))
    for s in (-1, 1): a.line([(tx, s * ty), (5, 0)], 1, 'ti2' if not evo else 'vi2', f=1)                 # cuerda
    a.poly([(-12, -3), (-5, -3), (-3, -1.8), (22, -1.8), (22, 1.8), (-3, 1.8), (-5, 3), (-12, 3)], st)      # tablero y culata
    a.arc(2, 0, 20, 2.6, -A, A, 'hi2')                                                                   # arco
    if evo:   # Lluvia Negra: ballesta negra de repeticion, doble arco y cargador violeta
        a.arc(-5, 0, 20, 2.2, -32, 32, 'hi2'); a.rect(5, -3.4, 13, 3.4, 'vi1'); a.rect(7, -3.4, 8.4, 3.4, 'vi3', f=1)
        for s in (-1, 1): a.circ(tx, s * ty, 1.8, 'vi2')
    a.rect(4, -.8, 25, .8, 'ac1' if not evo else 'hi2'); a.poly([(24, -2.4), (30.5, 0), (24, 2.4)], 'ac2' if not evo else 'vi3')
    if not evo: a.rect(5, -1.7, 9, 1.7, 'ro2')
    a.rect(-2, -2.6, 0, 2.6, 'hi2')

# =================================================== ARMAS NUEVAS (propuesta de ampliacion; ids nuevos, ver informe) ===================================================
NUEVAS = ['bifilo', 'motosierra', 'clavadora', 'laser', 'crio', 'arpon', 'sonico', 'disco', 'guantelete', 'acido', 'latigo', 'bumeran']
@W('d')
def bifilo(a, evo=False, **k):
    """Hoja Gemela: empuñadura central y dos hojas curvas de energia"""
    c = 'ci' if not evo else 'fu'
    for s in (-1, 1):
        with a.at(sy=s):
            a.poly([(3, 1.4), (9, 8), (24, 9), (39, 2.6), (24, 3.4), (10, 3)], c + '1', g=1)
            a.poly([(5.5, 2.6), (10, 6.8), (24, 7.6), (35.5, 3.2), (24, 4.6), (10, 4.2)], c + '2', g=1)
            a.line([(11, 5.5), (24, 6.1), (31.5, 4.4)], 1.1, c + '3', g=1)
    if evo: a.poly([(5, -1.5), (22, 0), (5, 1.5)], 'fu3', g=1); a.poly([(5, -1.5), (22, 0), (5, 0)], 'fu2', g=1)
    h1, h2 = ('hi1', 'hi2') if not evo else ('or1', 'or2')
    a.rect(-10, -1.8, 4, 1.8, h1); a.ring(-3.5, 0, 4.6, 1.8, h2); a.rect(3, -3.6, 6, 3.6, h2)
    a.px(3.6, -2.6, c + '3', 1.6, 1.6); a.px(3.6, 1, c + '3', 1.6, 1.6); a.rect(-11.5, -2.3, -9.5, 2.3, h2)

@W('h')
def motosierra(a, evo=False, **k):
    R, P = a.rect, a.poly; c = 'fu' if not evo else 'ro'
    with a.at(-8, -10):
        R(13, 4, 31, 14, 'hi1'); a.ell(31, 9, 4.6, 5, 'hi1')                                              # cadena
        if evo: R(13, 0, 28, 5, 'hi1'); a.ell(28, 2.5, 3, 2.5, 'hi1'); R(14, 1, 28, 4, 'ac1'); a.ell(28, 2.5, 2, 1.5, 'ac1')
        R(14, 5.6, 31, 12.4, 'ac1'); a.ell(31, 9, 3.2, 3.4, 'ac1'); R(16, 8, 29, 10, 'ac2', f=1)          # espada
        for x in range(15, 33, 3): a.px(x, 3, 'ac2' if not evo else 'ro2', 1.4, 1.2); a.px(x + 1.5, 13.8, 'ac2' if not evo else 'ro2', 1.4, 1.2)
        R(0, 3, 13, 14, c + '1'); R(12, 4, 14, 14, 'hi2')                                                # motor
        for y in (5, 7, 9): R(2, y, 8, y + 1, 'hi0', f=1)
        a.px(9, 11, 'hl2', 3, 1); R(6, 0, 12, 2, 'hi1'); R(6, 2, 7.4, 3, 'hi1'); R(10.6, 2, 12, 3, 'hi1')  # asa
        R(-3, 5, 0, 14, 'hi1'); R(-3, 5, 1, 7, 'hi1'); R(-3, 12, 1, 14, 'hi1')                            # empuñadura trasera

@W('h')
def clavadora(a, evo=False, **k):
    R, P = a.rect, a.poly; c = 'or' if not evo else 'ro'
    with a.at(-10, -15):
        P([(4, 2), (26, 2), (28, 4), (28, 10), (4, 10), (2, 8), (2, 4)], c + '1')
        for y in (4, 6): R(4, y, 10, y + 1, 'hi0', f=1)
        R(15, 4, 24, 7, 'hi1', f=1); a.px(16, 5, c + '2', 6, 1)
        if not evo: R(28, 5, 33, 9, 'ac1'); R(33, 6, 36, 8, 'ac2')
        else:
            for y in (3, 8): R(28, y, 34, y + 2, 'ac1'); a.px(34, y, 'fu1', 2, 2); a.px(36, y + .4, 'fu2', 1, 1.2)
        P([(8, 10), (15, 10), (14, 22), (7, 22)], 'hi1'); a.px(9, 13, 'hi0', 4, 1); a.px(8.6, 16, 'hi0', 4, 1)
        R(15, 10, 19, 13, 'hi1'); a.hole(16, 10, 18, 12); R(16, 10, 17, 12, 'ac1')
        P([(13, 18), (16, 22), (30, 13), (28, 10)], 'hi2')
        for i in range(5): a.px(16.5 + i * 2.6, 18.6 - i * 1.6, 'ac2' if not evo else 'or2', 1.2, 1.2)

@W('h')
def laser(a, evo=False, **k):
    R, P = a.rect, a.poly; b, ring, rod, g = ('hi1', 'hi2', 'ac1', 'ro') if not evo else ('hl1', 'or2', 'or1', 'ci')
    with a.at(-7, -13):
        P([(0, 5), (4, 4), (16, 4), (18, 6), (18, 10), (4, 11), (0, 10)], b)
        for x in (6, 9, 12): R(x, 2, x + 2, 4, ring)
        R(18, 6, 33, 9, rod)
        for x in (20, 25, 30): R(x, 5, x + 2, 10, ring)
        R(5, 6, 14, 8, g + '1', f=1); a.px(6, 6, g + '3', 3, 1)
        P([(6, 11), (10, 11), (9, 16), (5, 16)], 'hi2'); R(10, 10.5, 14, 13, 'hi1'); a.hole(11, 11, 13, 12)
        if not evo: P([(33, 5.5), (38, 7.5), (33, 9.5)], 'ro2', g=1); a.px(33, 7, 'ro3', 2, 1, g=1)
        else:   # prisma de cristal con el arcoiris dentro
            P([(32, 2), (39, 7.5), (32, 13)], 'hl2'); P([(32, 2), (39, 7.5), (32, 7.5)], 'hl3', f=1)
            a.px(33, 5, 'ro2', 2, 1); a.px(33, 7, 'or2', 4, 1); a.px(33, 9, 'ci2', 2, 1)

@W('h')
def crio(a, evo=False, **k):
    R, P = a.rect, a.poly
    with a.at(-6, -15):
        if not evo: a.ball(10, 5, 5.6, 'ci', 2)
        else: a.ball(7, 5, 4.8, 'ci', 2); a.ball(17, 5, 4.8, 'ci', 2)
        R(3, 8, 22, 13, 'hi1'); R(0, 9, 3, 12, 'hi2'); a.px(14, 10, 'ci2', 4, 1); a.px(14, 10, 'ci3', 1, 1)
        P([(22, 8), (30, 6), (34, 5), (34, 16), (30, 15), (22, 13)], 'hl1'); R(34, 4, 36, 17, 'ac1')
        P([(24, 13.6), (26.4, 13.6), (25, 17.4)], 'hl2'); P([(28, 14.6), (30.4, 14.6), (29, 18.6)], 'hl2')
        P([(5, 13), (9, 13), (8, 19), (4, 19)], 'hi2'); R(9, 13, 13, 15.6, 'hi1'); a.hole(10, 13, 12, 14.6)
        if evo:
            for y0, y1, x in ((6, 9, 41), (9.4, 12, 43), (12.4, 15, 40)): P([(36, y0), (x, (y0 + y1) / 2), (36, y1)], 'ci2'); a.px(37, y0 + .6, 'ci3', 2, 1)

@W('h')
def arpon(a, evo=False, **k):
    R, P = a.rect, a.poly
    with a.at(-7, -11):
        R(3, 5, 26, 9, 'hi1'); R(22, 4, 25, 10, 'hi2'); R(8, 3.6, 12, 5, 'hi2'); R(0, 5, 3, 8, 'hi2')
        P([(5, 9), (10, 9), (9, 15), (4, 15)], 'ma1'); R(10, 9, 14, 11.6, 'hi1'); a.hole(11, 9, 13, 10.6)
        a.line([(5, 6), (22, 5.6)], 1, 'ro2', f=1)
        if not evo:
            a.circ(18, 11.6, 3.6, 'ti1'); a.circ(18, 11.6, 1.3, 'hi1', f=1)
            R(26, 6, 33, 8, 'ac1'); P([(31, 3), (38.5, 7), (31, 11), (33.4, 7)], 'ac2')
        else:   # Kraken: tridente dorado y carrete de cadena
            a.circ(18, 12, 4.4, 'ac1'); a.ring(18, 12, 2.6, 1, 'hi1', f=1); a.circ(18, 12, 1, 'hi0', f=1)
            R(26, 6, 31, 8, 'or1'); R(30, 2, 32, 12, 'or1')
            for y in (2, 6, 10): P([(32, y), (38.5, y + 1), (32, y + 2)], 'or2')
            for x in (7, 14): P([(x, 5), (x + 2, 5), (x + 4, 9), (x + 2, 9)], 'vi2', f=1)

@W('h')
def sonico(a, evo=False, **k):
    R, P = a.rect, a.poly; h = 'hi' if not evo else 'or'
    with a.at(-6, -16):
        R(2, 7, 18, 13, 'hi1'); R(4, 5, 10, 7, 'hi2'); R(0, 8, 2, 12, 'hi2'); a.px(6, 9, 'mg2', 2, 2); a.px(10, 9, 'mg2', 2, 2); a.px(14, 9, 'mg3', 2, 2)
        P([(18, 7), (25, 1), (28, 1), (28, 19), (25, 19), (18, 13)], h + '2'); R(28, 0, 30, 20, h + '1')
        R(25, 4, 27, 16, 'mg1', f=1); R(25, 7, 27, 13, 'mg2', f=1)
        a.arc(23, 10, 11, 1.3, -38, 38, 'mg2', g=1); a.arc(23, 10, 14, 1.3, -30, 30, 'mg1', g=1)
        if evo: a.arc(23, 10, 17, 1.3, -22, 22, 'mg1', g=1)
        P([(5, 13), (9, 13), (8, 19), (4, 19)], 'hi2'); R(9, 13, 13, 15.6, 'hi1'); a.hole(10, 13, 12, 14.6)

@W('h')
def disco(a, evo=False, **k):
    R, P = a.rect, a.poly; d = 'ac' if not evo else 'ci'
    with a.at(-6, -14):
        R(0, 8, 20, 13, 'hi1'); R(18, 9.4, 27, 11.6, 'hi2'); R(3, 9.6, 10, 10.8, 'fu1', f=1); R(2, 6, 8, 8, 'hi2')
        P([(4, 13), (8, 13), (7, 19), (3, 19)], 'hi2'); R(8, 13, 12, 15.6, 'hi1'); a.hole(9, 13, 11, 14.6)
        for i in range(3): R(11, 13.4 + i * 1.8, 19, 14.4 + i * 1.8, d + '1')
        if evo:
            with a.capa(): dientes(a, 19, 3, 5, 8, 2, d + '2', .2); a.circ(19, 3, 5, d + '2'); a.circ(19, 3, 1.6, 'hi1', f=1)
        with a.capa():
            dientes(a, 28, 9, 7.5, 10, 2.6, d + '2', .2); a.circ(28, 9, 7.5, d + '2'); a.ring(28, 9, 4.6, 1, d + '1', f=1); a.circ(28, 9, 2.2, 'hi1', f=1); a.px(27.4, 8.4, 'fu2', 1.2, 1.2)

@W('o')
def guantelete(a, evo=False, **k):
    R, P = a.rect, a.poly; b1, b2 = ('hi1', 'hi2') if not evo else ('or1', 'or2')
    R(-15, -7, -3, 7, 'hi1'); R(-11, -10, -1, -8, 'ac1'); R(-11, 8, -1, 10, 'ac1'); R(-16, -8, -13, 8, b2)
    R(-10, -3, -5, 3, 'fu1', f=1); P([(-9, 3), (-7.6, 3), (-6, -3), (-7.4, -3)], 'k', f=1)
    P([(-3, -10), (7, -10), (10, -7), (10, 8), (7, 10), (-3, 10)], b2)
    for i in range(4):
        y = -10 + i * 5
        with a.capa(): R(7, y, 13, y + 4.4, b1); P([(13, y + .6), (17.5 if not evo else 19.5, y + 2.2), (13, y + 3.8)], 'ac2')
    with a.capa(): P([(-1, 6), (7, 7), (9, 11.5), (1, 12)], b1)
    if evo: a.circ(2, -2, 3.6, 'ci1', f=1); a.circ(2, -2, 2.4, 'ci2', f=1); a.px(1, -3.4, 'ci3', 1.4, 1.4)
    else: a.px(0, -6, 'ac2', 1.4, 1.4); a.px(4, -6, 'ac2', 1.4, 1.4)

@W('h')
def acido(a, evo=False, **k):
    R, P = a.rect, a.poly
    with a.at(-6, -15):
        for x0 in ((7,) if not evo else (4, 14)):
            w = 12 if not evo else 8
            R(x0, 1, x0 + w, 8, 've1'); a.ell(x0, 4.5, 2, 3.5, 've1'); a.ell(x0 + w, 4.5, 2, 3.5, 've1'); R(x0, 4, x0 + w, 8, 've2', f=1)
            a.px(x0 + 2, 5, 've3', 1.2, 1.2); a.px(x0 + w - 3, 6, 've3', 1.2, 1.2); R(x0 + w / 2 - 2, -.6, x0 + w / 2 + 2, 1, 'hi1')
        R(3, 8, 22, 13, 'hi1'); R(0, 9, 3, 12, 'hi2'); R(16, 8, 18.4, 13, 'or2'); a.px(16, 10, 'k', 2.4, 1)
        P([(5, 13), (9, 13), (8, 19), (4, 19)], 'hi2'); R(9, 13, 13, 15.6, 'hi1'); a.hole(10, 13, 12, 14.6)
        ys = (9,) if not evo else (6.4, 9, 11.6)
        for y in ys: a.line([(22, 10.5), (33, y + 1)], 2, 'ac1')
        for y in ys: P([(32, y - .6), (35.5, y - 1), (35.5, y + 3), (32, y + 2.6)], 'hi2')
        a.px(35.6, ys[-1] + 3.4, 've2', 1.2, 2, g=1); a.px(35.8, ys[-1] + 6.6, 've2', 1, 1, g=1)

@W('o')
def latigo(a, evo=False, **k):
    pts = []; n = 38
    for i in range(n):
        t = .5 * pi + i * .24; r = 2.5 + 1.25 * (t - .5 * pi); pts.append((cos(t) * r, sin(t) * r))
    if not evo:
        for i, (x, y) in enumerate(pts): a.circ(x, y, 1.75 if i % 2 == 0 else 1.3, 'ac2' if i % 2 == 0 else 'ac1')
    else:
        a.line(pts, 3.2, 'ci1', g=1); a.line(pts, 1.5, 'ci3', g=1)
        for i in (7, 18, 29): x, y = pts[i]; a.star(x, y, 3.6, 1.2, 4, 'ci3', rot=20 * i, g=1)
    x0, y0 = pts[0]; a.poly([(x0 - 1, y0 - 2.2), (x0 + 5, y0 - .5), (x0 - 1, y0 + 2.2)], 'ac3' if not evo else 'hl3'); a.px(x0 - 2.4, y0 - 1, 'ro2', 1.6, 2)
    x1, y1 = pts[-1]; t = .5 * pi + (n - 1) * .24
    with a.capa():
        with a.at(x1, y1, rot=math.degrees(math.atan2(cos(t), -sin(t)))):
            mango(a, 0, 13, 3.6, 'cu1' if not evo else 'hi2', 'cu0' if not evo else 'ci2'); a.rect(-1.5, -2.5, 1, 2.5, 'ac1' if not evo else 'or2'); a.circ(14, 0, 2.4, 'ac1' if not evo else 'or2')

@W('o')
def bumeran(a, evo=False, **k):
    n = 3 if not evo else 5; c = 'ac' if not evo else 'or'
    for i in range(n):
        with a.capa():
            with a.at(rot=360 * i / n - 90):
                a.arc(8.5, 0, 8.5, 6.4, 180, 345 if not evo else 330, c + '2', w1=0); a.arc(8.5, 0, 10.6, 1.4, 190, 330 if not evo else 315, c + '3' if evo else c + '1', f=1, w1=0)
    with a.capa(): a.circ(0, 0, 4, 'hi1'); a.ring(0, 0, 2.6, 1, 'hi2', f=1); a.circ(0, 0, 1.4, 'ro2' if not evo else 'fu2', f=1)


def generar():
    from pix import fit
    for name, fn, mode in REG:
        rot = -45 if mode == 'd' else 0
        if want('w_' + name) or want('h_' + name):
            for evo in (False, True):
                arr, _ = fit(fn, rot=rot, maxpx=40, evo=evo)
                guardar('w_' + name + ('_evo' if evo else ''), caja(arr, 40))
            a = Art(); fn(a, evo=False, hand=True); arr = a.out(); guardar('h_' + name, arr, *a.anchor)
    print('armas:', len(REG))
if __name__ == '__main__': generar()
