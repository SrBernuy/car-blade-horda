"""JEFES 1-3: Devorador de Asfalto, El Alcalde, Raiz Madre. Dibujo 2D a pixel (poligonos; solo ruedas y discos son redondos)."""
from enbase import *

# ================================================================== DEVORADOR DE ASFALTO: camion monstruo vivo
def rueda(a, cx, cy, R, rot, far=False):
    a.np(True)
    for k in range(14):                                                   # tacos del neumatico
        t0 = math.radians(rot + k * 360 / 14); t1 = t0 + math.radians(15)
        a.poly([((R - 1) * cos(t0) + cx, (R - 1) * sin(t0) + cy), ((R + 3) * cos(t0 + .05) + cx, (R + 3) * sin(t0 + .05) + cy), ((R + 3) * cos(t1 - .05) + cx, (R + 3) * sin(t1 - .05) + cy), ((R - 1) * cos(t1) + cx, (R - 1) * sin(t1) + cy)], 'hi0' if far else 'hi1')
    a.circ(cx, cy, R, 'hi0'); a.ring(cx, cy, R - 3.4, 1.4, 'hi1', f=1)
    a.np(True); a.circ(cx, cy, R * .5, 'ac0' if far else 'ac1')
    for k in range(5):                                                    # cuchillas de la llanta
        t0 = math.radians(rot * 1 + k * 72); n = (-sin(t0), cos(t0))
        a.np(True); a.poly([(cx + cos(t0) * R * .2 - n[0] * 2.4, cy + sin(t0) * R * .2 - n[1] * 2.4), (cx + cos(t0 + .22) * R * 1.02, cy + sin(t0 + .22) * R * 1.02), (cx + cos(t0) * R * .34 + n[0] * 2.4, cy + sin(t0) * R * .34 + n[1] * 2.4)], 'ac1' if far else 'ac2')
    a.np(True); a.poly([(cx + 5 * cos(math.radians(rot + k * 60)), cy + 5 * sin(math.radians(rot + k * 60))) for k in range(6)], 'hi1'); rombo(a, cx, cy, 1.8, 'ac2')
@JF((-86, -144, 184, 152))
def devorador(a, t, i, atk):
    k3 = i % 3
    if atk is None: by = 1.6 * onda(t, 0, 2); o = 3 + 2.4 * onda(t, .1, 2); tilt = .8 * onda(t, .2, 2); rot = t * 360 / 14 * 4
    else: s_ = sin(tau * atk); by = -2.4 - 2 * s_; o = 12 + 6 * s_; tilt = -4 - 2 * s_; rot = atk * 360 / 14 * 2
    rueda(a, -27, -27, 19, rot, True); rueda(a, 50, -27, 19, rot, True)
    with a.at(0, by, rot=tilt):
        a.np(True); a.poly([(-56, -37), (58, -37), (58, -30), (-56, -30)], 'hi1')                                                # chasis
        for x in (-40, 38): a.line([(x - 5, -31), (x - 2, -27), (x - 5, -23), (x - 2, -19)], 1.6, 'ac1', cap=False)                 # ballestas
        # escapes con fuego
        for x, h in ((-36, -100), (-29, -106)):
            a.np(True); a.poly([(x - 2.4, -58), (x - 2.4, h), (x + 2.4, h), (x + 2.4, -58)], 'ac1'); a.rect(x - 3.2, h, x + 3.2, h + 3, 'hi1'); a.rect(x - 3, -76, x + 3, -73.6, 'hi1')
            a.np(False); llama(a, x, h, 9 if atk is None else 13, 12 if atk is None else 22, k3 + (x > -30))
        # caja trasera con pinchos
        a.np(True); a.poly([(-66, -37), (-68, -57), (-24, -59), (-24, -37)], 'ox2'); a.poly([(-68, -57), (-24, -59), (-24, -55), (-67.6, -53)], 'ox3', f=1)
        a.poly([(-66, -37), (-66.8, -45), (-24, -46), (-24, -37)], 'ox1', f=1); a.poly([(-60, -52), (-52, -52.6), (-54, -47), (-61, -47)], 'ox1', f=1)
        for x in (-62, -52, -42, -32): a.np(True); diente(a, x, -57.6, 5, -8, 'ac2')
        for x in (-63, -47, -31): a.px(x, -42, 'ac2', 1.6, 1.6)
        # cabina
        a.np(True); a.poly([(-25, -37), (-25, -79), (-19, -90), (14, -92), (25, -72), (27, -37)], 'ox2')
        a.poly([(-25, -79), (-19, -90), (14, -92), (15.6, -88.6), (-17, -86.6), (-22, -78)], 'ox3', f=1); a.poly([(-25, -37), (-25, -46), (27, -47), (27, -37)], 'ox1', f=1)
        a.poly([(-25, -60), (26, -62), (26.4, -57), (-25, -55)], 'ro1', f=1); a.line([(-2, -86), (-1, -38)], 1, 'ox1', f=1, cap=False)   # franja y puerta
        a.poly([(-21, -85), (-4, -87), (-3, -68), (-21, -66)], 'ci0', f=1); a.poly([(-19.6, -83.4), (-12, -84.4), (-17, -70), (-19.6, -70)], 'ci1', f=1)   # ventanilla
        a.poly([(2, -88), (13, -88.6), (23, -71), (4, -69)], 'ci0', f=1); a.poly([(4, -86), (8.6, -86.4), (12, -72), (5.6, -71.6)], 'ci1', f=1); a.line([(14, -84), (12, -78), (16, -74)], .9, 'hl2', f=1, cap=False)
        a.px(-9, -62.6, 'ac2', 3, 1.6); a.poly([(-18, -52), (-10, -52.6), (-11, -44), (-17, -43.6)], 'ox1', f=1)
        for x in (-12, -2, 8): a.np(True); a.poly([(x - 3, -91), (x - 2.4, -95.6), (x + 2.4, -95.8), (x + 3, -91.2)], 'hi1'); a.px(x - 1.4, -94.6, 'or2' if atk is None else 'or3', 2.8, 2.2, g=1)   # focos
        # mandibula inferior (parachoques)
        a.np(True); a.poly([(27, -30), (27, -31 + o), (60, -33 + o), (70, -27 + o), (66, -17 + o), (30, -16 + o), (27, -20)], 'ac1')
        a.poly([(30, -20 + o), (66, -21 + o), (66, -17 + o), (30, -16 + o)], 'ac0', f=1); a.px(40, -22 + o, 'ox2', 5, 2); a.px(56, -24 + o, 'ox2', 3, 2)
        for k in range(6): a.np(True); diente(a, 33 + k * 6.2, -31.6 + o - k * .3, 5.4, -7.4 - (k % 2) * 2)
        # fauces
        a.np(True); a.poly([(27, -45), (62, -46), (66, -40), (64, -32 + o), (27, -30 + o)], 'ro0')
        a.poly([(30, -34 + o * .6), (46, -39 + o * .4), (58, -35 + o * .6), (50, -31 + o), (32, -30 + o)], 'ro2', f=1); a.poly([(38, -35 + o * .5), (48, -37 + o * .4), (50, -34.6 + o * .5)], 'ro3', f=1)   # lengua
        # morro = mandibula superior, con ojos en los faros
        with a.at(27, -44, rot=-o * .9):
            a.np(True); a.poly([(-2, -27), (22, -23), (38, -15), (43, -5), (37, 1), (-1, 2)], 'ox2')
            a.poly([(-2, -27), (22, -23), (38, -15), (36, -12), (21, -19.6), (-2, -23)], 'ox3', f=1); a.poly([(-1, -4), (38, -5), (37, 1), (-1, 2)], 'ox1', f=1)
            a.poly([(4, -22), (16, -19.6), (15, -10), (4, -10.6)], 'ox1', f=1); a.line([(6, -19), (6, -12)], 1, 'hi0', f=1, cap=False); a.line([(9, -18.6), (9, -12)], 1, 'hi0', f=1, cap=False); a.line([(12, -18), (12, -12)], 1, 'hi0', f=1, cap=False)   # rejilla
            a.np(True); a.poly([(17, -19), (32, -15), (35, -8.6), (19, -10)], 'k'); a.poly([(19, -17), (31, -13.6), (33, -9.6), (20.6, -10.8)], 'or2', g=1); a.poly([(23, -15), (29, -13.4), (30, -10.6), (24, -11)], 'or3', g=1)   # ojo-faro
            a.poly([(26, -15.4), (28, -15), (27.6, -10.4), (25.6, -10.6)], 'k'); a.np(True); a.poly([(15, -22.6), (34, -17), (33, -14.4), (15.6, -19)], 'ox1')                          # ceja de chapa
            a.np(True); a.poly([(37, -13), (42, -11), (43, -7), (38.6, -7.6)], 'k'); a.px(39.4, -10.6, 'or3', 2.4, 2, g=1)
            for k in range(7): a.np(True); diente(a, 3 + k * 5.6, .6, 5.2, 7 + (k % 2) * 2.6 + (k == 6) * 2)
            for x, y in ((2, -24), (24, -20.6), (36, -3), (10, -2)): a.px(x, y, 'ac2', 1.6, 1.6)
    rueda(a, -40, -22, 22, rot); rueda(a, 38, -22, 22, rot)
    if atk is not None:
        for k in range(4): u = ((i + k) % 4) / 4; a.px(74 + u * 10, -26 - k * 5 + u * 6, 'hl2', 2, 1.4)                             # babas

# ================================================================== EL ALCALDE: zombi gigante con chistera y mazo
AQ = Q(muslo=22, espi=20, talon=5, torso=34, cuello=1, brazo=20, ante=18, hN=(-9.6, 6), hF=(9.6, 7), cN=-4, cF=5, pie=(-5, 12))
PIE_G = [(-5, -8), (5, -8), (5.6, -1.6), (12.6, 2), (12.6, 5), (-5, 5)]
@JF((-64, -180, 200, 190))
def alcalde(a, t, i, atk):
    if atk is None:
        p = andar(t, .8, 6 + onda(t, .1, 2)); p.update(aA=52 + 3 * onda(t, .1, 2), eA=58, aB=44 + 3 * onda(t, .1, 2), eB=40); mz = 152 + 4 * onda(t, .1, 2); o = 1.6 + 1.2 * onda(t, .2, 2)
    else:
        k = int(atk * 4) % 4; p = dict(tA=-12, kA=14, tB=22, kB=26, fA=0, fB=0, lean=[-4, 2, 20, 10][k], aA=[150, 138, 58, 80][k], eA=[30, 24, 14, 30][k], aB=[140, 128, 50, 70][k], eB=[36, 30, 20, 34][k])
        mz = [205, 176, 84, 112][k]; o = [3, 5, 8, 5][k]
    J = articula(AQ, p); C = J['C']; N = J['N']; T = J['T']
    brazo(a, J, 'B', 'hi0', w=(10.6, 9.4, 8), mano='ov1', lm=6.4, wm=8)
    pierna(a, J, 'B', 'hi0', w=(13, 10.4, 8.4), cb='cu0', pie=PIE_G); pierna(a, J, 'A', 'hi1', w=(14, 11, 8.8), cb='cu1', pie=PIE_G)
    k_, t_ = J['kA'], J['tA']; a.np(False); a.poly([(k_[0] - 2, k_[1] + 2), (k_[0] + 4, k_[1] + 1), (mix(k_, t_, .5)[0] + 3, mix(k_, t_, .5)[1]), (mix(k_, t_, .4)[0] - 3, mix(k_, t_, .4)[1])], 'ov2', f=1)   # pernera rota
    a.np(True)
    with a.at(C[0], C[1], rot=J['lean']):
        a.poly([(-11, 3), (-12.6, -12), (-14.6, -T + 5.6), (-11.4, -T + .4), (-3, -T - 2.2), (5.6, -T - 1.8), (12, -T + 1.8), (14, -T + 10), (13, -9), (11, 3)], 'hi1')        # chaque
        for x in (-10, -5, 0, 6): a.poly([(x - 2.6, 2.6), (x + 2.6, 2.6), (x + .6, 9 + (x % 3))], 'hi1')                                                                # faldon en jirones
        a.np(True); a.poly([(3, -T + 3), (12.6, -T + 9), (16.6, -18), (17, -8), (13, 0), (4, 2.6)], 'ti2')                                                               # camisa y barriga
        a.poly([(11, -5), (16.6, -9), (17, -8), (13, 0), (4, 2.6), (8, -1)], 'ti1', f=1); a.poly([(9, -15), (14, -13), (12, -8), (8.6, -10)], 'ro1', f=1); a.px(12, -6.6, 'ro1', 2, 2.6)
        for y in (-22, -15, -8): a.px(10.6 + (y + 22) * .16, y, 'hi0', 1.6, 1.6)
        a.np(True); a.poly([(6.6, -T + 2), (9.6, -T + 3), (10.6, -T + 16), (8, -T + 19.6), (5.6, -T + 15.6)], 'ro1')                                                        # corbata
        a.np(True); a.poly([(-3, -T - 2), (3, -T - 1), (7.6, -T + 12), (3, -T + 15), (-1, -T + 6)], 'hi0'); a.poly([(9.6, -T + .6), (12.4, -T + 3), (12.6, -T + 12), (10, -T + 8)], 'hi0')   # solapas
        a.np(True); a.poly([(-13.4, -T + 6.6), (-8, -T + 1), (15.6, -6.6), (13, .6)], 'ro1'); a.line([(-12.4, -T + 5), (15.4, -7.6)], 1.3, 'or2', f=1, cap=False); a.line([(-10, -T + 9.6), (13.6, -.6)], 1.3, 'or2', f=1, cap=False)   # banda de alcalde
        rombo(a, 3.6, -14.6, 3.4, 'or1', f=0); rombo(a, 3.6, -14.6, 2, 'or3')
        a.np(True); a.poly([(-12, -13), (-7, -14.6), (-6, -7), (-11.4, -5.6)], 'ro0'); a.px(-10.6, -12, 'ti3', 4, 1.3); a.px(-10.4, -9.4, 'ti3', 3.6, 1.3)                    # costillas al aire
    # cabeza
    hx, hy = N[0] + 3, N[1] + 3
    with a.at(hx, hy, rot=J['lean'] * .4):
        a.np(True); a.poly([(-2, -1), (1.6, -2), (2, 2 + o), (10.6, 1.4 + o), (9.6, 5.6 + o), (1, 6.6 + o), (-4, 3)], 'ov2')                                               # mandibula
        for k in range(4): diente(a, 3.4 + k * 2.2, 2 + o, 2, -2.6)
        a.np(True); a.poly([(-9, -4), (-10.4, -13), (-8, -21), (-2, -25), (6, -24.4), (11, -19), (12.4, -11), (11, -5.6), (8, -3), (-2, -1)], 'ov3')                          # craneo
        a.poly([(-9, -4), (-10.4, -13), (-8, -21), (-5, -20), (-6.6, -12), (-5, -3)], 'ov2', f=1); a.poly([(0, -17.6), (12, -15.6), (12.2, -13.4), (0, -14.4)], 'ov1', f=1)
        a.poly([(1, -15), (5.6, -14.4), (5.4, -10.6), (1.4, -11)], 'k'); a.poly([(8, -14.2), (11.6, -13.6), (11.4, -10.6), (8.2, -10.8)], 'k')
        a.px(2.6, -13.4, 'fu2', 2, 2, g=1); a.px(9.2, -13, 'fu2', 1.8, 1.8, g=1); a.px(3, -13.2, 'fu3', 1, 1, g=1)
        a.poly([(7, -10.4), (9, -7.6), (6.4, -7.6)], 'k'); a.poly([(-1, -9), (4, -8.4), (3, -5), (-1.6, -5.6)], 'ov2', f=1); a.poly([(-7.4, -13.6), (-4.6, -14.4), (-4.6, -9), (-6.8, -8.4)], 'ov1', f=1)
        a.poly([(1.6, -4.6), (11.2, -3.6), (10.6, 1.4 + o), (2, 2 + o)], 'ro0'); a.poly([(2, -6.6), (11.4, -5.6), (11.2, -3.2), (2, -4.2)], 'ti3', f=1)
        for x in (4, 6.2, 8.4, 10.2): a.px(x, -6.2, 'ti1', .7, 2.6)
        a.poly([(-3.6, -5), (-.6, -6), (-1, -2.6), (-3, -2.4)], 'ro1', f=1); a.line([(-10, -16), (-12.6, -10)], 1.2, 'pi2', f=1, cap=False); a.line([(-9, -8), (-11.6, -3)], 1.2, 'pi2', f=1, cap=False)
        with a.at(0, -21, rot=-7):                                                                                                                                # chistera
            a.np(True); a.poly([(-9.6, -1), (-11, -21), (9.4, -20.4), (10, 0)], 'hi1'); a.poly([(-11, -21), (-7, -20.8), (-6, -1), (-9.6, -1)], 'hi2', f=1); a.poly([(4, -20.6), (9.4, -20.4), (10, 0), (5, -.4)], 'hi0', f=1)
            a.poly([(-9.8, -6), (9.8, -5), (10, -1), (-9.6, -2)], 'ro1', f=1); a.poly([(2, -20.4), (5, -16), (7.6, -20.4)], 'k')
            a.np(True); a.poly([(-14, -1.6), (13.6, .6), (14, 3.4), (-14, 1.4)], 'hi0')
    # mazo
    m = J['mA']; h1 = mas(m, mz, 46); h0 = mas(m, mz, -12)
    a.np(True); miembro(a, [h0, h1], [3.6, 3.2], 'ma1'); a.line([mas(m, mz, 6), mas(m, mz, 40)], 1, 'ma2', f=1, cap=False)
    with a.at(h1[0], h1[1], rot=-mz):
        a.np(True); a.poly([(-15, -10), (15, -10), (15, 10), (-15, 10)], 'ma2'); a.poly([(-15, 4), (15, 4), (15, 10), (-15, 10)], 'ma1', f=1)
        for x in (-6, 0, 6): a.line([(x, -8), (x + 1, 2)], .9, 'ma1', f=1, cap=False)
        a.np(True); a.poly([(-17, -11.6), (-11, -11.6), (-11, 11.6), (-17, 11.6)], 'ac1'); a.np(True); a.poly([(11, -11.6), (17, -11.6), (17, 11.6), (11, 11.6)], 'ac1')
        for x in (-14, 14):
            for y in (-8, 0, 8): a.px(x - .8, y - .8, 'ac2', 1.6, 1.6)
        a.poly([(-9, -6), (-3, -7), (-4, -2), (-8, -1)], 'ro1', f=1)
    brazo(a, J, 'A', 'hi1', w=(11.6, 10, 8.4), mano='ov3', lm=6.6, wm=8.6)
    e_, m_ = J['eA'], J['mA']; a.np(False); miembro(a, [mix(e_, m_, .74), mix(e_, m_, .98)], 9, 'ti2', f=1)                                                         # puño de la camisa
    if atk is not None and int(atk * 4) % 4 == 2:
        hd = mas(h1, mz, 6)
        for k in range(5): a.poly([(hd[0] - 14 + k * 9, 2), (hd[0] - 10 + k * 9, -6 - (k % 2) * 5), (hd[0] - 7 + k * 9, 2)], 'fu2', g=1)                              # impacto
