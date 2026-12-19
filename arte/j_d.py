"""JEFES 9-10: La Parca Real, El Vacio Encarnado."""
from enbase import *

# ================================================================== LA PARCA REAL
@JF((-112, -200, 256, 214))
def parca(a, t, i, atk):
    b = 2 * onda(t); w = [2.2 * onda(t, .16 * q) for q in range(6)]; k = None if atk is None else int(atk * 4) % 4
    ang = (160 + 3 * onda(t, .2)) if atk is None else [212, 168, 78, 118][k]
    with a.at(0, b - 6):
        # jirones de la capa como alas
        for s_, c in ((1, 'hi0'), (-1, 'vi0')):
            x = lambda v: v * s_ + (8 if s_ > 0 else 0)
            a.np(True); a.poly([(x(-8), -98), (x(-32), -108 + w[1]), (x(-54), -88 + w[2]), (x(-46), -62 + w[2]), (x(-56), -34 + w[3]), (x(-40), -46 + w[3]), (x(-34), -22 + w[4]), (x(-24), -50), (x(-12), -70)], c)
            a.poly([(x(-30), -100 + w[1]), (x(-44), -84 + w[2]), (x(-38), -64 + w[2]), (x(-26), -80)], 'hi0' if s_ < 0 else 'k', f=1)
        # brazo lejano
        Hn = (18, -84); d = V(ang); Hf = (Hn[0] + d[0] * 15, Hn[1] + d[1] * 15)
        a.np(True); miembro(a, [(12, -98), (26, -90), Hf], [10, 9, 7.6], 'hi0')
        # tunica
        a.np(True)
        a.poly([(-13, -112), (-2, -129), (12, -117), (16, -101), (23, -95), (16, -85), (18, -50), (25, -12 + w[0]), (17 + w[0], -17), (11 + w[1], -3), (4 + w[1] * .5, -15), (-3 + w[2], -1), (-10 + w[2] * .5, -15), (-18 + w[3], -5), (-21, -46), (-16, -85), (-25, -93), (-17, -101)], 'vi0')
        a.poly([(-17, -101), (-13, -112), (-2, -129), (0, -124), (-9, -110), (-12, -97), (-16, -85), (-25, -93)], 'vi1', f=1)
        for p0, p1 in (((-12, -80), (-17, -12)), ((-3, -74), (-5, -10)), ((7, -76), (10, -12)), ((14, -70), (20, -18))): a.poly([p0, (p0[0] + 3, p0[1] + 2), (p1[0] + 2.6, p1[1])], 'hi0', f=1)
        a.poly([(-19, -44), (19, -47), (19.4, -43), (-19, -40)], 'or1', f=1); a.poly([(-16, -86), (16, -87), (16, -84), (-16, -83)], 'or1', f=1); rombo(a, 1, -85.4, 3, 'ro2')
        # capucha con calavera
        a.poly([(-4, -117), (11, -115), (14.6, -104), (11.6, -92), (1, -91), (-7, -102)], 'k')
        a.np(True); a.poly([(-.6, -113), (8.6, -113), (12.6, -107), (11.6, -99.6), (8.6, -96.4), (7.6, -92.6), (.6, -92.6), (-1.4, -97), (-3.6, -104.6)], 'ti3')
        a.poly([(-.6, -113), (2, -113), (-.6, -104), (.4, -96), (-1.4, -97), (-3.6, -104.6)], 'ti2', f=1)
        a.poly([(.6, -108.6), (4.8, -108), (4.6, -103.4), (.8, -103.8)], 'k'); a.poly([(7, -108), (11, -107.4), (10.8, -103), (7.2, -103.4)], 'k'); a.px(2.4, -106.6, 'vi3', 1.6, 1.6, g=1); a.px(8.6, -106.2, 'vi3', 1.6, 1.6, g=1)
        a.poly([(5, -102), (6.8, -99.2), (4.4, -99.4)], 'k'); a.poly([(1.4, -97.4), (9.4, -97), (9, -94.4), (1.6, -94.6)], 'ti3', f=1)
        for x in (3, 5, 7): a.px(x, -97, 'ti0', .8, 2.6)
        # corona
        a.np(True); a.poly([(-9, -123), (14, -120), (14.4, -115.6), (-9, -118.6)], 'or2')
        for q in range(5): x = -7.6 + q * 5; a.np(True); a.poly([(x - 2.4, -122.6 + q * .6), (x + .4, -131 + q * .6 - (q == 2) * 3), (x + 2.6, -122.4 + q * .6)], 'or2'); a.px(x - .6, -121.6 + q * .6, 'ro2' if q % 2 == 0 else 'ci2', 1.8, 1.8)
        a.poly([(-9, -123), (2, -121.6), (2, -120.4), (-9, -121.8)], 'or3', f=1)
        # guadaña
        P0 = (Hn[0] - d[0] * 36, Hn[1] - d[1] * 36); P1 = (Hn[0] + d[0] * 66, Hn[1] + d[1] * 66)
        a.np(True); miembro(a, [P0, P1], [3.4, 3], 'hi1'); a.line([mix(P0, P1, .1), mix(P0, P1, .9)], 1, 'hi2', f=1, cap=False)
        with a.at(P1[0], P1[1], rot=-ang):
            a.np(True); a.poly([(4, 5), (-14, 11), (-36, 10), (-56, 0), (-70, -18), (-52, -5), (-36, 1), (-14, 1), (4, -5)], 'ac2')
            a.poly([(4, 5), (-14, 11), (-36, 10), (-56, 0), (-70, -18), (-58, -6), (-37, 6), (-14, 7), (3, 2)], 'ac1', f=1)
            a.line([(-66, -14), (-52, -4), (-36, 1.6), (-14, 1.6), (2, -3.6)], 1.3, 'vi2', g=1, cap=False); a.poly([(-30, 9), (-24, 9.6), (-26, 4), (-31, 3.6)], 'vi0', f=1)
            a.np(True); a.poly([(-4, -7), (5, -7), (5, 8), (-4, 8)], 'or1'); rombo(a, .6, .4, 2.6, 'ro2')
        if atk is not None and k in (1, 2):                                                                    # estela del tajo
            for q in range(5): e = mas(Hn, ang + 14 + q * 13, 78 - q * 2); rombo(a, e[0], e[1], 4.6 - q * .7, 'vi2' if q % 2 else 'vi3', g=1)
        # brazo cercano y manos de hueso
        a.np(True); miembro(a, [(-6, -98), (6, -82), Hn], [11, 10, 8.6], 'vi0'); a.poly([(2, -80), (8, -76), (4, -66 + w[2]), (-2, -74)], 'vi0')
        for H_ in (Hf, Hn):
            a.np(True); a.poly([(H_[0] - 3.6, H_[1] - 3.6), (H_[0] + 3.6, H_[1] - 3.6), (H_[0] + 3.6, H_[1] + 3.6), (H_[0] - 3.6, H_[1] + 3.6)], 'ti3')
            for q in (-2.2, 0, 2.2): a.px(H_[0] - 3.6, H_[1] + q - .5, 'ti1', 7.2, .8)
        for q in range(4): rombo(a, -16 + q * 10 + w[q], 4 + ((i + q) % 3) * 2.4, 1.6, 'vi1', g=1)

# ================================================================== EL VACIO ENCARNADO
def anillo(a, cx, cy, rx, ry, tilt, cols, ph, cerca, n=18):
    r = math.radians(tilt)
    for q in range(n):
        a0 = tau * (q + ph) / n; a1 = a0 + tau / n * .72; am = (a0 + a1) / 2
        if (sin(am) > 0) != cerca: continue
        pt = lambda u: (cx + rx * cos(u) * cos(r) - ry * sin(u) * sin(r), cy + rx * cos(u) * sin(r) + ry * sin(u) * cos(r))
        a.np(False); miembro(a, [pt(a0), pt(a1)], 3.6 if cerca else 2.6, cols[1] if cerca else cols[0], g=1)
        if cerca: miembro(a, [pt(a0 + .03), pt(a1 - .03)], 1.2, cols[2], g=1)
def mano_vacio(a, x, y, rot, s_, far, ab=0, glow=False):
    c = 'vi0' if far else 'vi1'
    with a.at(x, y, rot=rot, sc=s_, sy=1):
        for q, (yy, l) in enumerate(((-6, 13), (-2.4, 16), (1.6, 15), (5.4, 11))):                                # dedos
            a.np(True); miembro(a, [(6, yy), (6 + l * .55, yy - 2 + q * 1.2 - ab), (6 + l, yy + 1 + q * .8 - ab * 2.4)], [3.6, 3, 1.2], c); a.px(5 + l, yy + q * .8 - ab * 2.4, 'mg2', 1.6, 1.6, g=1)
        a.np(True); miembro(a, [(-2, -6), (2, -13), (8, -16 - ab)], [3.6, 3, 1.2], c)                                 # pulgar
        a.np(True); a.poly([(-8, -7), (5, -9), (9.6, 0), (6.6, 9), (-6, 9), (-10, 1)], c); a.poly([(-8, -7), (5, -9), (6, -5), (-6, -3.6)], 'vi2' if not far else 'vi1', f=1)
        rombo(a, 0, 1, 3.6, 'mg1'); rombo(a, 0, 1, 2.2, 'mg3' if glow else 'mg2', g=1)
        a.np(True); a.poly([(-10, -5), (-16, -3), (-17, 3), (-10, 6)], 'vi0'); a.px(-19.6, -1, 'mg2', 2, 2, g=1)
@JF((-100, -176, 200, 186))
def vacio(a, t, i, atk):
    b = 2.4 * onda(t); k = None if atk is None else int(atk * 4) % 4; hot = atk is not None
    l = (1.5 * onda(t, .2)) if atk is None else [2, 4, 5, 4][k]; cx, cy = 0, -74 + b; ph = t * 1 if atk is None else atk * 2
    A = (cx, cy, 54, 15, -18, ('ci0', 'ci2', 'ci3'), ph); B = (cx, cy, 47, 13, 24, ('mg0', 'mg2', 'mg3'), -ph + .5)
    anillo(a, *A, False); anillo(a, *B, False)
    # corona de tentaculos
    for q in range(7):
        a0 = 180 + (q - 3) * 24; p0 = mas((cx, cy), a0, 30); pts = arco(p0, a0, 5, [11, 10, 9, 8, 7], (q % 2 * 2 - 1) * 14, 12, t + q * .14, 1)
        a.np(True); cadena(a, pts, [8, 6.6, 5.2, 3.8, 2.6, 1.2], 'vi0' if q % 2 else 'vi1'); rombo(a, pts[-1][0], pts[-1][1], 2, 'mg2', g=1)
        for u in pts[1:4]: a.px(u[0] - .8, u[1] - .8, 'mg1', 1.6, 1.6)
    for q in range(4):                                                                                            # tentaculos colgantes
        p0 = (cx - 18 + q * 12, cy + 28); pts = arco(p0, (q - 1.5) * 8, 5, 8, 0, 14, t + q * .2, 1); a.np(True); cadena(a, pts, [6.6, 5.4, 4.2, 3, 2, 1], 'vi0'); rombo(a, pts[-1][0], pts[-1][1], 1.6, 'ci2', g=1)
    hy = 3 * onda(t, .3); hp = ((-64, -40 + hy, 20), (66, -44 - hy, -20)) if atk is None else ((-58 + k * 2, -84 + [0, -8, -14, -6][k], 50), (60 - k * 2, -88 + [0, -8, -14, -6][k], -50))
    mano_vacio(a, hp[1][0], hp[1][1], hp[1][2], -1, True, 2 * onda(t, .5), hot)
    # nucleo de placas
    with a.at(cx, cy):
        for ang_, ln in ((-150, 15), (-110, 12), (-64, 14), (-24, 12), (36, 12), (150, 12)):
            p0 = (36 * cos(math.radians(ang_)), 34 * sin(math.radians(ang_))); n = (cos(math.radians(ang_)), sin(math.radians(ang_))); tg = (-n[1], n[0])
            a.np(True); a.poly([(p0[0] - tg[0] * 5 - n[0] * 4, p0[1] - tg[1] * 5 - n[1] * 4), (p0[0] + n[0] * ln, p0[1] + n[1] * ln), (p0[0] + tg[0] * 5 - n[0] * 4, p0[1] + tg[1] * 5 - n[1] * 4)], 'vi0')   # puas de cristal
        a.np(True); a.poly([(-35, -4), (-31, -22), (-17, -35), (2, -38), (21, -32), (33, -19), (37, 0), (31, 19), (17, 31), (-2, 35), (-21, 30), (-32, 15)], 'vi1')
        a.poly([(-35, -4), (-31, -22), (-17, -35), (2, -38), (0, -29), (-14, -25), (-25, -9)], 'vi2', f=1); a.poly([(37, 0), (31, 19), (17, 31), (-2, 35), (4, 25), (19, 19), (27, 5)], 'vi0', f=1)
        for p0, p1 in (((-31, -22), (-25, -9)), ((-17, -35), (-14, -25)), ((21, -32), (16, -22)), ((33, -19), (25, -13)), ((31, 19), (24, 13)), ((-21, 30), (-15, 22)), ((-32, 15), (-25, 10))): a.line([p0, p1], 1.1, 'vi0', f=1, cap=False)
        # el ojo
        a.np(True); a.poly([(-27, 0), (-12, -16 - l), (8, -18 - l), (28, -2), (12, 15 + l), (-10, 16 + l)], 'hl2'); a.poly([(-27, 0), (-10, 16 + l), (12, 15 + l), (28, -2), (14, 9 + l), (-9, 10 + l)], 'hl1', f=1)
        for pts in ([(-26, 0), (-19, -3), (-15, -1)], [(-22, 4), (-16, 6)], [(27, -2), (21, -5), (18, -3)], [(22, 4), (17, 7)], [(-8, -14), (-6, -10)]): a.line(pts, 1, 'ro2', f=1, cap=False)
        a.circ(3, -1, 13, 'vi0', f=1); a.circ(3, -1, 11.4, 'mg2', f=1); a.circ(3, -1, 7.6, 'mg1' if not hot else 'mg3', f=1, g=1 if hot else 0)      # iris (redondo de verdad)
        for q in range(8): t0 = tau * q / 8 + .2; a.line([(3 + 8 * cos(t0), -1 + 8 * sin(t0)), (3 + 11 * cos(t0), -1 + 11 * sin(t0))], 1, 'mg3', f=1, cap=False)
        pw = 3 if not hot else 1.6; a.poly([(3 - pw * .6, -10), (3 + pw * .6, -10), (3 + pw, -1), (3 + pw * .6, 8), (3 - pw * .6, 8), (3 - pw, -1)], 'k'); a.px(-3, -8, 'hl3', 3, 2.4); a.px(8, 4, 'hl3', 1.6, 1.6)
        a.np(True); a.poly([(-30, -1), (-13, -20 - l), (9, -22 - l), (31, -3), (9, -18 - l), (-12, -16 - l)], 'vi1'); a.np(True); a.poly([(-30, 1), (-11, 17 + l), (13, 16 + l), (31, -1), (13, 20 + l), (-12, 21 + l)], 'vi0')   # parpados
        for x in (-14, -6, 2, 10, 18): a.np(True); diente(a, x, -19.6 - l + abs(x - 2) * .34, 4, -6, 'vi0')
        if hot: g_ = [4, 7, 10, 7][k]; rombo(a, 3, -1, g_, 'mg3', g=1); rombo(a, 3, -1, g_ * .5, 'hl3', g=1)
    anillo(a, *A, True); anillo(a, *B, True)
    for q in range(5): a0 = tau * (q / 5 + t); rombo(a, cx + 62 * cos(a0), cy + 20 * sin(a0) - 8, 2.2, 'ci3' if q % 2 else 'mg3', g=1)                   # esquirlas en orbita
    mano_vacio(a, hp[0][0], hp[0][1], hp[0][2], 1, False, 2 * onda(t, .1), hot)
