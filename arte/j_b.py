"""JEFES 3-6: Raiz Madre, Hidra del Fango, Coloso Glacial, Triturador MK-IV."""
from enbase import *

# ================================================================== RAIZ MADRE: arbol ancestral
def copa(a, x, y, w, h, c='ve1', cl='ve2', cs='ve0'):
    """masa de hojas angulosa (poligono dentado, no bola)"""
    a.np(True); a.poly([(x - w, y), (x - w * .9, y - h * .5), (x - w * .56, y - h * .62), (x - w * .5, y - h * .96), (x - w * .1, y - h * .84), (x + w * .1, y - h * 1.14), (x + w * .46, y - h * .86), (x + w * .8, y - h * .9), (x + w * .84, y - h * .46), (x + w * 1.06, y - h * .1), (x + w * .6, y + h * .2), (x, y + h * .06), (x - w * .5, y + h * .24)], c)
    a.poly([(x - w * .9, y - h * .5), (x - w * .56, y - h * .62), (x - w * .5, y - h * .96), (x - w * .1, y - h * .84), (x - w * .2, y - h * .5), (x - w * .6, y - h * .3)], cl, f=1)
    a.poly([(x + w * .84, y - h * .46), (x + w * 1.06, y - h * .1), (x + w * .6, y + h * .2), (x, y + h * .06), (x + w * .5, y - h * .14)], cs, f=1)
    for dx, dy in ((-.2, -.3), (.3, -.56), (.1, -.1)): a.poly([(x + w * dx - 2, y + h * dy), (x + w * dx + 1, y + h * dy - 2.6), (x + w * dx + 2.4, y + h * dy + .6)], cl, f=1)
@JF((-84, -176, 200, 186))
def raiz(a, t, i, atk):
    sw = 1.6 * onda(t); b = 1.2 * onda(t, .1, 2); k = None if atk is None else int(atk * 4) % 4; o = 2 + 1.6 * onda(t, .2, 2) if atk is None else [4, 7, 12, 8][k]
    def pata_(hx, ph, c, dy, s_, l=1.0):
        fx, fy = paso(t + ph, 5 if atk is None else 0, 4); a.np(True); pata(a, (hx, -19 + b + dy), (hx + s_ * 17 * l + fx, fy + dy), 15 * l, 17 * l, -s_, (11, 8.6, 3.6), c, garra=(7 * s_, c))
    def brazo_(sx, sy, ang, c, c2, s_):
        e = mas((sx, sy), ang, 26); m = mas(e, ang + 34 * s_, 24)
        a.np(True); miembro(a, [(sx, sy), e, m], [11, 8.6, 6], c)
        for d in (-34, 0, 30): a.np(True); miembro(a, [m, mas(m, ang + 34 * s_ + d, 12), mas(mas(m, ang + 34 * s_ + d, 12), ang + 34 * s_ + d * 1.8, 7)], [3.6, 2.6, 1.2], c2)   # dedos-rama
        a.poly([(e[0] - 3, e[1] - 4), (e[0] + 3, e[1] - 5), (e[0] + 1, e[1] - 1)], 've1', f=1)
    aN = (150 + 5 * sw) if atk is None else [196, 176, 96, 128][k]; aF = (-140 - 5 * sw) if atk is None else [-190, -170, -100, -130][k]
    pata_(-6, .5, 'ma0', -2, -1, .9); pata_(10, 0, 'ma0', -2, 1, .9)
    brazo_(-17, -64 + b, aF, 'ma0', 'ma0', -1)
    pata_(-15, 0, 'ma1', 0, -1); pata_(15, .5, 'ma1', 0, 1); pata_(0, .25, 'ma1', 1, 1, .6)
    with a.at(0, b, rot=sw * .4):
        # ramas y copa
        for (x0, y0), (x1, y1), (x2, y2) in (((-12, -86), (-24, -104), (-40, -112)), ((0, -90), (-4, -112), (4, -128)), ((12, -88), (28, -104), (44, -108))):
            a.np(True); miembro(a, [(x0, y0), (x1, y1 + sw), (x2, y2 + sw * 1.6)], [8, 5.6, 3], 'ma1')
        copa(a, -44, -112 + sw * 1.6, 15, 15, 've0', 've1', 've0'); copa(a, 46, -108 + sw * 1.6, 15, 14, 've0', 've1', 've0')
        copa(a, 3, -131 + sw * 1.6, 23, 20); copa(a, -22, -116 + sw * 1.3, 16, 15); copa(a, 26, -114 + sw * 1.3, 17, 15)
        # tronco
        a.np(True); a.poly([(-22, -14), (-26, -30), (-21, -52), (-24, -70), (-18, -84), (-8, -91), (6, -93), (18, -87), (24, -72), (21, -54), (26, -32), (22, -14), (8, -8), (-8, -8)], 'ma1')
        a.poly([(10, -92), (18, -87), (24, -72), (21, -54), (26, -32), (22, -14), (8, -8), (13, -24), (12, -50), (15, -72)], 'ma0', f=1)
        for q in ([(-23, -66), (-18, -80), (-13, -78), (-17, -62)], [(-24, -32), (-20, -50), (-16, -48), (-19, -28)], [(-20, -16), (-22, -26), (-17, -24), (-16, -14)], [(-9, -88), (-2, -91), (-3, -84), (-8, -82)]): a.poly(q, 'ma2', f=1)
        for p0, p1 in (((-12, -78), (-13, -60)), ((-6, -30), (-8, -12)), ((5, -32), (4, -12)), ((0, -88), (1, -76)), ((-17, -44), (-15, -32))): a.line([p0, p1], 1.3, 'ma0', f=1, cap=False)
        # cara
        a.np(True); a.poly([(-16, -73), (-3, -66), (-3, -60), (-15, -62)], 'k'); a.poly([(3, -66), (17, -73), (16, -62), (3, -60)], 'k')
        a.poly([(-13, -69), (-5, -64.6), (-5, -61.6), (-12.6, -63)], 'fu2', g=1); a.poly([(5, -64.6), (14, -69), (13.6, -63), (5, -61.6)], 'fu2', g=1); a.px(-9, -66, 'fu3', 2.4, 2.4, g=1); a.px(7.6, -66, 'fu3', 2.4, 2.4, g=1)
        a.np(True); a.poly([(-19, -77), (-2, -68), (-3, -65), (-19, -72)], 'ma2'); a.poly([(2, -68), (20, -77), (20, -72), (3, -65)], 'ma1')                    # cejas de corteza
        a.poly([(-3, -60), (0, -52), (4, -53), (3, -60)], 'ma0', f=1)
        a.np(True); a.poly([(-15, -46), (-9, -41), (-3, -45), (3, -41), (9, -45), (15, -41), (17, -46), (14, -30 + o), (6, -26 + o), (-6, -26 + o), (-13, -30 + o)], 'k')   # boca
        a.poly([(-9, -32 + o), (0, -36 + o * .6), (9, -32 + o), (6, -27 + o), (-6, -27 + o)], 'fu0' if atk is None else 'fu1', g=1)
        for x in (-11, -5, 1, 7, 12): diente(a, x, -44.6, 4, 6 + (x % 3), 'ma3')
        for x in (-8, -2, 4, 10): diente(a, x, -27 + o, 4, -5, 'ma3')
        for x, y, l in ((-14, -28, 8), (-9, -24, 12), (11, -27, 9), (15, -30, 6)): a.poly([(x - 2, y + o), (x + 2, y + o), (x, y + o + l)], 've1')                 # barba de musgo
        # hongos luminosos
        for x, y, w, s_ in ((-25, -44, 7, -1), (-24, -58, 5, -1), (24, -40, 7, 1), (23, -62, 5, 1), (25, -24, 6, 1)):
            a.np(True); a.poly([(x, y), (x + s_ * w, y - 1), (x + s_ * w, y + 1), (x + s_ * 2, y + 2.6), (x, y + 2.6)], 'ci2', g=1); a.px(x + s_ * 2 - .6, y - .6, 'ci3', 2, 1.2, g=1)
    brazo_(18, -62 + b, aN, 'ma1', 'ma2', 1)
    if k == 2:
        for q in range(6): a.poly([(18 + q * 9, 2), (22 + q * 9, -7 - (q % 2) * 6), (25 + q * 9, 2)], 'ma2')                                                   # raices que brotan

# ================================================================== HIDRA DEL FANGO
def cabeza_hidra(a, x, y, rot, o, c='ve1', c2='ov2', glow=False):
    with a.at(x, y, rot=rot):
        a.np(True); a.poly([(-5, 2), (8, 2.6), (20, 3 + o), (18, 7 + o), (5, 8.6 + o * .6), (-6, 7)], c2)                                                       # mandibula
        for k in range(4): diente(a, 6 + k * 3.6, 3 + o * (.3 + k * .2), 2.6, -4)
        a.np(True); a.poly([(-4, 2), (20, 1), (19.6, 3 + o), (8, 3 + o * .5), (-4, 5)], 'ro0');
        if glow: a.poly([(2, 3), (14, 2.6), (16, 3 + o * .8), (4, 3.6 + o * .4)], 've3', g=1)
        a.np(True); a.poly([(-8, -6), (4, -9.6), (14, -6.6), (22, -2), (21.6, 2), (8, 2.4), (-4, 3.4), (-10, 0)], c)                                             # craneo
        a.poly([(-8, -6), (4, -9.6), (14, -6.6), (13, -4), (3, -6.6), (-6, -3.6)], 've2', f=1)
        for k in range(5): diente(a, 6 + k * 3.4, 2, 2.6, 4.4 + (k == 0) * 2)
        a.np(True); a.poly([(2, -4.6), (8.6, -3.4), (7.6, -.4), (2.6, -1)], 'k'); a.poly([(3.6, -3.8), (7.4, -3), (6.8, -1), (3.8, -1.4)], 'or2', g=1); a.px(5.2, -3.6, 'k', 1, 2.6)
        a.px(19, -1.6, 'k', 1.4, 1.2)
        a.np(True); a.poly([(-6, -5), (-16, -12), (-8, -3)], 'ti2'); a.np(True); a.poly([(-2, -8), (-10, -17), (-3, -6)], 'ti3')                                 # cuernos
        a.np(True); a.poly([(-9, 0), (-15, 3), (-9, 4)], 've2')
@JF((-112, -176, 240, 192))
def hidra(a, t, i, atk):
    b = 1.2 * onda(t, 0, 2); k = None if atk is None else int(atk * 4) % 4
    # cola
    pts = arco((-34, -12), -84, 6, 9, -9, 9, t, 1); a.np(True); cadena(a, pts, [16, 13, 10, 8, 6, 4, 2], 've1'); puas(a, pts[:5], 5, 've0', 3, lado=-1)
    def cuello(x, y, a0, gs, ls, ph, c, lunge=0):
        pts = [(x, y)]; ang = a0
        for q in range(len(gs)): ang += gs[q] + 5 * sin(tau * (t - ph - q * .1)); pts.append(mas(pts[-1], ang, ls + lunge))
        ws = [17 - q * 1.2 for q in range(len(pts))]
        a.np(True); cadena(a, pts, ws, c);
        for q in range(1, len(pts) - 1):
            d = (pts[q + 1][0] - pts[q - 1][0], pts[q + 1][1] - pts[q - 1][1]); l = math.hypot(*d) or 1; n = (d[1] / l, -d[0] / l)
            a.np(True); a.poly([(pts[q][0] + n[0] * ws[q] * .4 - d[0] / l * 3, pts[q][1] + n[1] * ws[q] * .4 - d[1] / l * 3), (pts[q][0] + n[0] * (ws[q] * .5 + 4.6), pts[q][1] + n[1] * (ws[q] * .5 + 4.6)), (pts[q][0] + n[0] * ws[q] * .4 + d[0] / l * 3, pts[q][1] + n[1] * ws[q] * .4 + d[1] / l * 3)], 've0')   # espinas dorsales
            a.poly([(pts[q][0] - n[0] * ws[q] * .5, pts[q][1] - n[1] * ws[q] * .5), (pts[q][0] - n[0] * ws[q] * .18 + d[0] / l * 3.4, pts[q][1] - n[1] * ws[q] * .18 + d[1] / l * 3.4), (pts[q][0] - n[0] * ws[q] * .18 - d[0] / l * 3.4, pts[q][1] - n[1] * ws[q] * .18 - d[1] / l * 3.4)], 'ov3', f=1)   # placas del vientre
        d = (pts[-1][0] - pts[-2][0], pts[-1][1] - pts[-2][1]); return pts[-1], math.degrees(math.atan2(d[1], d[0]))
    lu = 0 if atk is None else [0, -1.2, 2.6, 1][k]; o = (3 + 2 * onda(t, .2)) if atk is None else [4, 8, 14, 9][k]
    h1, r1 = cuello(-16, -34 + b, 196, [-8, -10, 12, 24, 30, 26], 12.4, 0, 've0', lu)
    cabeza_hidra(a, h1[0], h1[1], r1 * .8, o * .8, 've0', 'ov1', glow=atk is not None)
    # cuerpo que emerge del fango
    a.np(True); a.poly([(-48, 0), (-52, -12), (-40, -30 + b), (-18, -40 + b), (10, -38 + b), (32, -27 + b), (42, -12), (40, 0)], 've1')
    a.poly([(-40, -30 + b), (-18, -40 + b), (10, -38 + b), (8, -32 + b), (-16, -34 + b), (-36, -25 + b)], 've2', f=1)
    for x, y in ((-30, -24), (-18, -28), (-6, -29), (6, -28), (18, -24), (-24, -17), (-10, -20), (4, -20), (16, -16)): a.poly([(x - 3, y + b), (x, y - 2.6 + b), (x + 3, y + b), (x, y + 2 + b)], 've0', f=1)   # escamas
    a.np(True); a.poly([(-54, 2), (-50, -9), (-40, -13), (-30, -8), (-18, -12), (-4, -7), (10, -11), (24, -7), (36, -11), (46, -5), (46, 2)], 'cu1')              # fango
    a.poly([(-50, -9), (-40, -13), (-30, -8), (-18, -12), (-4, -7), (-6, -4), (-18, -8), (-30, -4), (-40, -9), (-48, -5)], 'cu2', f=1)
    for x, l in ((-36, 5), (-12, 4), (18, 5), (34, 4)): a.poly([(x - 2, -8), (x + 2, -8), (x, -8 + l + (i + x) % 3)], 'cu1', f=1)
    for s_, x in ((1, 30), (1, 14)):                                                                                                                    # garras delanteras
        a.np(True); miembro(a, [(x, -18 + b), (x + 10, -10), (x + 14, -1)], [10, 8, 6], 've1' if x > 20 else 've0')
        for q in (-3, 1, 5): diente(a, x + 14 + q, -1, 3, 4)
    h2, r2 = cuello(0, -38 + b, 186, [-4, 8, 10, -10, 26, 36, 30], 12.6, .33, 've1', lu)
    h3, r3 = cuello(18, -32 + b, 150, [-10, -12, 14, 26, 22], 12, .66, 've1', lu * 1.4)
    cabeza_hidra(a, h3[0], h3[1], r3 * .7, o, glow=atk is not None); cabeza_hidra(a, h2[0], h2[1], r2 * .8, o * 1.1, glow=atk is not None)
    if atk is not None and k >= 2:
        for (hx, hy) in (h2, h3):
            for q in range(3): rombo(a, hx + 26 + q * 7 + (k - 2) * 5, hy + 8 + q * 4, 2.4 - q * .5, 've3', g=1)                                            # veneno

# ================================================================== COLOSO GLACIAL
GQ = Q(muslo=24, espi=22, talon=6, torso=38, cuello=1, brazo=24, ante=22, hN=(-12, 7), hF=(12, 8), cN=-5, cF=6, pie=(-6, 14))
PIE_C = [(-6, -10), (6, -10), (6.6, -2), (14.6, 2), (14.6, 6), (-6, 6)]
def cristal(a, x, y, w, h, rot=0, c='ci2', cl='ci3', cs='ci1'):
    with a.at(x, y, rot=rot):
        a.np(True); a.poly([(-w / 2, 0), (-w * .3, -h * .7), (0, -h), (w * .36, -h * .6), (w / 2, 0)], c); a.poly([(-w / 2, 0), (-w * .3, -h * .7), (0, -h), (-w * .06, 0)], cl, f=1); a.poly([(w * .2, -h * .76), (w * .36, -h * .6), (w / 2, 0), (w * .22, 0)], cs, f=1)
@JF((-84, -232, 224, 244))
def coloso(a, t, i, atk):
    if atk is None:
        p = andar(t, .8, 5 + onda(t, .1, 2)); p.update(aA=46 + 3 * onda(t, .1, 2), eA=56, aB=40, eB=44); hz = 158 + 3 * onda(t, .1, 2)
    else:
        k = int(atk * 4) % 4; p = dict(tA=-12, kA=14, tB=22, kB=26, lean=[-5, 0, 18, 9][k], aA=[152, 140, 56, 82][k], eA=[30, 22, 12, 30][k], aB=[142, 130, 48, 72][k], eB=[36, 30, 20, 34][k]); hz = [206, 178, 82, 112][k]
    J = articula(GQ, p); C = J['C']; N = J['N']; T = J['T']
    brazo(a, J, 'B', 'hl0', w=(13, 11.6, 10), mano='hl0', lm=7, wm=9.6, c2='ci0')
    pierna(a, J, 'B', 'hl0', w=(15, 12, 10.6), cb='ci0', pie=PIE_C, c2='ci0'); pierna(a, J, 'A', 'hl1', w=(16.6, 13, 11.6), cb='ci1', pie=PIE_C, c2='ci1')
    k_ = J['kA']; cristal(a, k_[0] + 2, k_[1] + 2, 9, 10, 20)
    a.np(True)
    with a.at(C[0], C[1], rot=J['lean']):
        a.poly([(-12, 4), (-13, -8), (13, -8), (12, 4), (6, 12), (0, 6), (-6, 13)], 'ac0')                                                                   # faldon de piel
        a.np(True); a.poly([(-13, -6), (-15, -T + 6), (-12, -T), (-3, -T - 2.6), (6, -T - 2), (13.6, -T + 2), (16, -T + 12), (14, -6)], 'ci1')                   # coraza de cristal
        a.poly([(-15, -T + 6), (-12, -T), (-3, -T - 2.6), (0, -T + 6), (-6, -T + 14), (-13, -T + 16)], 'ci2', f=1); a.poly([(6, -T + 8), (15.6, -T + 12), (14, -6), (4, -6), (8, -16)], 'ci0', f=1)
        a.poly([(-6, -T + 14), (0, -T + 6), (6, -T + 8), (8, -16), (2, -10), (-5, -14)], 'ci3', f=1); a.line([(-6, -T + 14), (2, -10)], 1, 'hl3', f=1, cap=False)
        a.rect(-13.4, -8, 14.2, -4, 'hi1', f=1); rombo(a, 2, -6, 3, 'ci3', g=1)
    hx, hy = N[0] + 3, N[1] + 3
    cristal(a, J['sB'][0] + 2, J['sB'][1] - 3, 13, 20, 24, 'ci1', 'ci2', 'ci0')
    with a.at(hx, hy, rot=J['lean'] * .4):                                                                                                              # cabeza
        a.np(True); a.poly([(-9, -3), (-10.6, -13), (-8, -21), (-2, -25), (6, -24.4), (11, -19), (12.6, -11), (11.6, -4), (4, -1)], 'hl1')
        a.poly([(-9, -3), (-10.6, -13), (-8, -21), (-5, -20), (-6.6, -12), (-5, -3)], 'hl0', f=1); a.poly([(0, -18), (12.4, -16), (12.6, -13.4), (0, -14.6)], 'ac0', f=1)
        a.px(2, -14.4, 'ci3', 3.6, 2.2, g=1); a.px(8.6, -13.8, 'ci3', 3, 2, g=1); a.poly([(6.4, -12), (9, -7.6), (5.6, -7.8)], 'hl0', f=1)
        for q in range(6): x = -4 + q * 3; a.np(True); a.poly([(x - 1.8, -5 + q * .2), (x + .4, 6 + (q % 2) * 6 + (q == 3) * 4), (x + 1.8, -5 + q * .2)], 'hl2' if q % 2 else 'ci3')   # barba de carambanos
        a.poly([(-3, -6.6), (11.6, -5.6), (11.4, -3.4), (-3, -4)], 'hl2', f=1)
        for x, h, r in ((-8, 17, -22), (-2, 22, -6), (5, 20, 10), (10.6, 14, 26)): cristal(a, x, -21, 6.6, h, r)                                           # corona de cristales
    # hacha de hielo
    m = J['mA']; h1 = mas(m, hz, 56); h0 = mas(m, hz, -16)
    a.np(True); miembro(a, [h0, h1], [4, 3.6], 'ac0'); a.line([mas(m, hz, 8), mas(m, hz, 46)], 1, 'ac1', f=1, cap=False)
    with a.at(h1[0], h1[1], rot=-hz):
        a.np(True); a.poly([(2, -12), (10, -20), (26, -22), (32, -8), (30, 8), (24, 20), (10, 14), (2, 6)], 'ci2'); a.poly([(10, -20), (26, -22), (32, -8), (27, -6), (22, -16), (12, -14)], 'ci3', f=1)
        a.poly([(26, -22), (32, -8), (30, 8), (24, 20), (26, 6), (27, -6)], 'hl3', f=1); a.poly([(2, 6), (10, 14), (24, 20), (20, 10), (10, 6)], 'ci1', f=1)
        a.np(True); a.poly([(-2, -10), (-9, -17), (-21, -17), (-25, -4), (-20, 10), (-9, 10), (-2, 4)], 'ci1'); a.poly([(-21, -17), (-25, -4), (-20, 10), (-19, -2)], 'ci3', f=1)
        a.np(True); a.poly([(-3.4, -13), (3.4, -13), (3.4, 9), (-3.4, 9)], 'hi1'); cristal(a, 0, -12, 6, 12)
    brazo(a, J, 'A', 'hl1', w=(14.6, 12.6, 10.6), mano='hl2', lm=7.4, wm=10, c2='ci1')
    cristal(a, J['sA'][0] - 1, J['sA'][1] - 2, 16, 26, -16); cristal(a, J['sA'][0] - 9, J['sA'][1] + 1, 10, 16, -44); cristal(a, J['sA'][0] + 7, J['sA'][1] - 1, 9, 15, 14)   # hombrera de cristal
    if atk is not None and int(atk * 4) % 4 == 2:
        hd = mas(h1, hz, 8)
        for q in range(5): cristal(a, hd[0] - 16 + q * 10, 3, 7, 10 + (q % 2) * 8, (q - 2) * 12, 'ci3', 'hl3', 'ci2')

# ================================================================== TRITURADOR MK-IV
@JF((-84, -160, 180, 168))
def triturador(a, t, i, atk):
    b = 1.6 * onda(t, .1, 2); k = None if atk is None else int(atk * 4) % 4; o = (5 + 4 * onda(t, .2, 2)) if atk is None else [2, 14, 0, 12][k]; rot = i * 15
    def pata_(hx, ph, c, c2, dy, far):
        fx, fy = paso(t + ph, 9 if atk is None else 0, 7); H = (hx, -56 + b + dy); F = (hx + 6 + fx, fy + dy - 5)
        a.np(True); K, F2 = pata(a, H, F, 27, 29, 1, (14, 11, 8), c, c2=c2); rombo(a, K[0], K[1], 5, 'hi1', f=0); rombo(a, K[0], K[1], 2.2, 'ac2')
        a.np(False); miembro(a, [mix(H, K, .2), mix(K, F2, .5)], 2, 'ac1', f=1)                                                                         # piston
        a.np(True); a.poly([(F2[0] - 9, F2[1] + 5), (F2[0] - 7, F2[1] - 3), (F2[0] + 7, F2[1] - 3), (F2[0] + 17, F2[1] + 2), (F2[0] + 17, F2[1] + 5)], 'hi1' if not far else 'hi0')
        for q in (2, 9, 15): diente(a, F2[0] + q, F2[1] + 5.4, 3.6, -3.6, 'ac2')
    pata_(10, .5, 'ox1', 'ox0', -3, True)
    # brazo sierra (lejano, en alto)
    sc = (-6, -134 + b) if atk is None else [(-10, -138 + b), (24, -132 + b), (52, -100 + b), (30, -124 + b)][k]
    a.np(True); miembro(a, [(-12, -92 + b), mix((-12, -92 + b), sc, .5), sc] if atk is None else [(-12, -92 + b), (mix((-12, -92 + b), sc, .5)[0] - 6, mix((-12, -92 + b), sc, .5)[1] - 12), sc], [9, 7.6, 6], 'hi1')
    a.np(True)
    for q in range(12):
        t0 = math.radians(rot + q * 30); t1 = t0 + math.radians(30); tm = t0 + math.radians(9)
        a.poly([(sc[0] + 13 * cos(t0), sc[1] + 13 * sin(t0)), (sc[0] + 18 * cos(tm), sc[1] + 18 * sin(tm)), (sc[0] + 13 * cos(t1), sc[1] + 13 * sin(t1))], 'ac2')
    a.circ(sc[0], sc[1], 14, 'ac1'); a.ring(sc[0], sc[1], 10, 1.2, 'ac2', f=1); a.np(True); a.poly([(sc[0] + 4.6 * cos(math.radians(q * 60)), sc[1] + 4.6 * sin(math.radians(q * 60))) for q in range(6)], 'hi1'); rombo(a, sc[0], sc[1], 1.8, 'ro2', g=1)
    for q in range(3): u = ((i + q * 2) % 6) / 6; a.px(sc[0] + 14 + u * 10, sc[1] + 6 + u * 8 - q * 3, 'fu3' if u < .5 else 'fu2', 1.6, 1.6, g=1)
    with a.at(0, b):
        # escapes y humo
        for x, h in ((-30, -112), (-24, -118)):
            a.np(True); a.poly([(x - 3, -84), (x - 3, h), (x + 3, h), (x + 3, -84)], 'hi1'); a.rect(x - 3.8, h, x + 3.8, h + 3, 'ac1')
            for q in range(2): u = ((i + q * 3 + (x > -28)) % 6) / 6; rombo(a, x - u * 8, h - 4 - u * 16, 2 + u * 3, 'pi2' if u < .5 else 'pi1')
        # casco
        a.np(True); a.poly([(-32, -54), (-36, -86), (-24, -100), (14, -102), (30, -88), (33, -60), (20, -48), (-22, -48)], 'ox2')
        a.poly([(-36, -86), (-24, -100), (14, -102), (16, -97), (-22, -95), (-32, -84)], 'ox3', f=1); a.poly([(-32, -54), (-33.6, -66), (33, -68), (33, -60), (20, -48), (-22, -48)], 'ox1', f=1)
        for q in range(8): x = -32 + q * 8; a.poly([(x, -74), (x + 4, -74), (x + 1, -68), (x - 3, -68)], 'or2' if q % 2 == 0 else 'hi0', f=1)                          # franja de peligro
        a.poly([(-6, -96), (12, -97), (22, -88), (-4, -86)], 'hi0', f=1); a.poly([(-3, -94), (10, -95), (18, -89), (-2, -88)], 'fu2' if atk is None else 'ro2', g=1); a.px(2, -93, 'fu3', 4, 2, g=1)   # cabina
        a.poly([(-30, -82), (-18, -83), (-18, -78), (-30, -77)], 'ox1', f=1); a.px(-28, -81, 'hi0', 8, 1); a.px(-28, -79, 'hi0', 8, 1)
        for x, y in ((-33, -60), (-22, -52), (0, -52), (18, -52), (-30, -92), (10, -99), (28, -82)): a.px(x, y, 'ac2', 1.8, 1.8)
        a.poly([(-14, -66), (-6, -66), (-7, -58), (-13, -57)], 'ov2', f=1)
        # prensa-mandibula
        for x in (32, 46): a.np(True); a.poly([(x, -78), (x + 3, -78), (x + 3, -56 + o), (x, -56 + o)], 'hi1')                                                    # vastagos hidraulicos
        a.np(True); a.poly([(27, -92), (56, -88), (60, -76), (30, -74)], 'ac1'); a.poly([(27, -92), (56, -88), (57, -84), (28, -87)], 'ac2', f=1)
        for q in range(5): diente(a, 33 + q * 5.6, -75, 5, 7, 'ac2')
        a.np(True); a.poly([(30, -58 + o), (60, -60 + o), (58, -47 + o), (27, -45 + o)], 'ac1'); a.poly([(29, -50 + o), (59, -52 + o), (58, -47 + o), (27, -45 + o)], 'ac0', f=1)
        for q in range(5): diente(a, 35 + q * 5.6, -59.4 + o, 5, -7, 'ac2')
        for q in range(3): a.poly([(34 + q * 10, -58 + o), (38 + q * 10, -58.4 + o), (36 + q * 10, -52 + o), (32 + q * 10, -51.6 + o)], 'or2' if q % 2 == 0 else 'hi0', f=1)
    pata_(-10, 0, 'ox2', 'ox1', 0, False)
    # brazo garra (cercano)
    sh = (8, -64 + b); el = (30, -42 + b + (0 if atk is None else [0, -6, 4, -2][k])); wr = (48, -52 + b + 2 * onda(t, .3)) if atk is None else [(46, -54 + b), (54, -66 + b), (66, -44 + b), (56, -58 + b)][k]
    a.np(True); miembro(a, [sh, el, wr], [10, 8.6, 7], 'ox2'); rombo(a, el[0], el[1], 4.6, 'hi1', f=0); rombo(a, sh[0], sh[1], 5.6, 'hi1', f=0)
    g = (4 + 3 * onda(t, .4)) if atk is None else [8, 10, 1, 6][k]
    for s_ in (-1, 1): a.np(True); miembro(a, [wr, (wr[0] + 8, wr[1] + s_ * (5 + g * .6)), (wr[0] + 17, wr[1] + s_ * g)], [5, 4, 1.6], 'ac1')
    a.np(True); a.poly([(wr[0] - 4, wr[1] - 5), (wr[0] + 4, wr[1] - 5), (wr[0] + 4, wr[1] + 5), (wr[0] - 4, wr[1] + 5)], 'hi1')
