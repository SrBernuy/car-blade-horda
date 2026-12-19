"""JEFES 7-8: Señor del Magma, Kaiju-9."""
from enbase import *

def grieta(a, pts, w=1.4):
    a.line(pts, w + 1.2, 'fu0', g=1, cap=False); a.line(pts, w, 'fu2', g=1, cap=False)

# ================================================================== SEÑOR DEL MAGMA
MQ = Q(muslo=23, espi=21, talon=6, torso=38, cuello=0, brazo=23, ante=21, hN=(-15, 7), hF=(15, 8), cN=-6, cF=7, pie=(-6, 14))
PIE_M = [(-6, -9), (6, -9), (7, -2), (11, 0), (15, 6), (9, 6), (7, 3), (3, 6), (-6, 6)]
def ala_fuego(a, x, y, s_, ab, k3, far):
    """ala de llamas: tres plumas-lengua angulosas que salen del hombro"""
    c = ('fu0', 'fu1', 'fu2') if far else ('fu1', 'fu2', 'fu3')
    for q, (ang, l) in enumerate(((-150 - ab, 62), (-124 - ab * .6, 54), (-98 - ab * .3, 42))):
        d = [0, 5, -4][(k3 + q) % 3]; e = mas((x, y), ang * s_, l + d); n = mas((0, 0), ang * s_ + 90, 1)
        m1 = mas((x, y), ang * s_, l * .5)
        a.np(False); a.poly([(x - n[0] * 7, y - n[1] * 7), (m1[0] - n[0] * (11 + d), m1[1] - n[1] * (11 + d)), e, (m1[0] + n[0] * 6, m1[1] + n[1] * 6), (x + n[0] * 7, y + n[1] * 7)], c[0], g=1)
        a.poly([(x - n[0] * 4, y - n[1] * 4), (m1[0] - n[0] * (6 + d * .5), m1[1] - n[1] * (6 + d * .5)), mix((x, y), e, .82), (m1[0] + n[0] * 3, m1[1] + n[1] * 3), (x + n[0] * 4, y + n[1] * 4)], c[1], g=1)
        a.poly([(x - n[0] * 2, y - n[1] * 2), (m1[0] - n[0] * 2.6, m1[1] - n[1] * 2.6), mix((x, y), e, .6), (x + n[0] * 2, y + n[1] * 2)], c[2], g=1)
@JF((-110, -200, 220, 208))
def magma(a, t, i, atk):
    k3 = i % 3
    if atk is None:
        p = andar(t, .8, 7 + onda(t, .1, 2)); p.update(aA=26 + ciclo([26, 12, -6, -22, -6, 14], t + .5) * .6, eA=40, aB=30 + ciclo([26, 12, -6, -22, -6, 14], t) * .6, eB=44); ab = 6 * onda(t)
    else:
        k = int(atk * 4) % 4; p = dict(tA=-14, kA=16, tB=24, kB=28, lean=[-6, -8, 4, -2][k], aA=[150, 164, 120, 140][k], eA=[30, 20, 40, 34][k], aB=[140, 156, 112, 132][k], eB=[36, 24, 44, 38][k]); ab = [10, 24, 34, 20][k]
    J = articula(MQ, p); C = J['C']; N = J['N']; T = J['T']
    S = J['tor'](-4, -T + 6)
    ala_fuego(a, S[0] + 8, S[1], -1, -ab + 60, k3, True); ala_fuego(a, S[0] - 4, S[1], 1, ab, k3, False)
    # cola de lava
    pts = arco((C[0] - 8, C[1]), -60, 6, 9, -14, 8, t, 1); a.np(True); cadena(a, pts, [10, 8.6, 7, 5.6, 4, 2.6, 1.4], 'pi1'); grieta(a, pts[1:5], 1); rombo(a, pts[-1][0], pts[-1][1], 3, 'fu2', g=1)
    brazo(a, J, 'B', 'pi1', w=(16, 14, 12), mano='pi1', lm=8, wm=12); grieta(a, [J['sB'], mix(J['sB'], J['eB'], .6), J['eB'], mix(J['eB'], J['mB'], .6)], 1)
    pierna(a, J, 'B', 'pi1', w=(18, 14, 11), cb='pi1', pie=PIE_M); pierna(a, J, 'A', 'pi2', w=(20, 15.6, 12), cb='pi2', pie=PIE_M)
    grieta(a, [J['hA'], mix(J['hA'], J['kA'], .5), sm(J['kA'], (2, -2)), mix(J['kA'], J['tA'], .6)], 1.2)
    a.np(True)
    with a.at(C[0], C[1], rot=J['lean'], sc=1.26, sy=1.03):
        a.poly([(-12, 4), (-13.6, -12), (-17, -T + 6), (-13, -T), (-3, -T - 2.6), (7, -T - 2), (15, -T + 2), (17.6, -T + 12), (14, -10), (12, 4)], 'pi2')                  # torso de roca
        a.poly([(-17, -T + 6), (-13, -T), (-3, -T - 2.6), (-1, -T + 4), (-9, -T + 10), (-14, -T + 16)], 'pi3', f=1); a.poly([(8, -T + 6), (17.6, -T + 12), (14, -10), (12, 4), (5, 4), (9, -12)], 'pi1', f=1)
        a.poly([(-2, -T + 10), (7, -T + 8), (10, -T + 17), (4, -T + 24), (-3, -T + 19)], 'fu1', g=1); a.poly([(0, -T + 12), (6, -T + 11), (7.6, -T + 17), (3.6, -T + 21), (-.6, -T + 18)], 'fu2', g=1); rombo(a, 3.4, -T + 16, 2.2, 'fu3', g=1)   # nucleo
        grieta(a, [(-12, -T + 10), (-6, -T + 16), (-3, -T + 19)], 1.2); grieta(a, [(4, -T + 24), (2, -14), (6, -8), (3, 0)], 1.2); grieta(a, [(2, -14), (-6, -11), (-10, -4)], 1); grieta(a, [(10, -T + 17), (15, -T + 20)], 1)
        a.poly([(-12, 4), (-13, -3), (13.6, -3), (12, 4), (6, 12), (0, 6), (-6, 12)], 'hi0')
    hx, hy = N[0] + 3, N[1] + 4
    with a.at(hx, hy, rot=J['lean'] * .4 + (0 if atk is None else -8), sc=1.2):
        a.np(True); a.poly([(-8, -14), (-20, -24), (-25, -40), (-19, -52), (-10, -58), (-15, -46), (-13, -34), (-5, -22)], 'ti2')                                         # cuerno lejano
        a.np(True); a.poly([(-9, -3), (-10.6, -13), (-8, -21), (-2, -25), (6, -24.4), (11, -19), (13, -11), (15, -6), (11, -3), (8, 3), (0, 4)], 'pi2')                       # craneo
        a.poly([(-9, -3), (-10.6, -13), (-8, -21), (-5, -20), (-6.6, -12), (-5, -3)], 'pi1', f=1); a.poly([(-8, -21), (-2, -25), (6, -24.4), (4, -21), (-3, -21)], 'pi3', f=1)
        a.poly([(0, -18.6), (6, -15.6), (5.6, -12.6), (.6, -14)], 'fu3', g=1); a.poly([(8.6, -15.6), (13, -17.6), (13, -13.6), (9, -12.6)], 'fu3', g=1)                        # ojos
        a.np(True); a.poly([(-2, -21), (7, -16.6), (6.6, -15), (-2, -18)], 'pi1'); a.poly([(8, -16.6), (14, -20), (14, -17.6), (8.6, -15)], 'pi1')
        o = 3 if atk is None else 8
        a.np(True); a.poly([(2, -7), (14, -6), (13, 0 + o), (3, 2 + o)], 'fu1', g=1); a.poly([(4, -5), (12, -4.6), (11, -1 + o), (5, o)], 'fu2', g=1)                          # boca de fuego
        for q in range(4): diente(a, 4 + q * 3, -7, 2.6, 4.6, 'ti3')
        for q in range(3): diente(a, 5 + q * 3, 2 + o, 2.6, -4, 'ti3')
        a.np(True); a.poly([(1, 2 + o), (12.6, o), (11, 5 + o), (2, 7 + o), (-2, 4)], 'pi2')
        a.np(True); a.poly([(2, -22), (4, -36), (12, -50), (24, -58), (32, -56), (22, -48), (16, -36), (13, -22)], 'ti3'); a.poly([(4, -36), (12, -50), (24, -58), (20, -52), (12, -44), (8, -34)], 'or3', f=1)   # cuerno cercano
        for u in (.3, .55, .8): q = mix((8, -24), (28, -56), u); a.line([(q[0] - 4, q[1] - 1), (q[0] + 3, q[1] + 2)], 1, 'ti1', f=1, cap=False)
    brazo(a, J, 'A', 'pi2', w=(18.6, 16, 13), mano='pi2', lm=8.6, wm=13)
    grieta(a, [J['sA'], mix(J['sA'], J['eA'], .5), sm(J['eA'], (-1, 1)), mix(J['eA'], J['mA'], .7)], 1.3)
    a.np(True); a.poly([(J['sA'][0] - 9, J['sA'][1] + 3), (J['sA'][0] - 7, J['sA'][1] - 8), (J['sA'][0] + 2, J['sA'][1] - 11), (J['sA'][0] + 9, J['sA'][1] - 5), (J['sA'][0] + 7, J['sA'][1] + 4)], 'pi2')   # hombrera
    a.poly([(J['sA'][0] - 7, J['sA'][1] - 8), (J['sA'][0] + 2, J['sA'][1] - 11), (J['sA'][0] + 1, J['sA'][1] - 6), (J['sA'][0] - 6, J['sA'][1] - 3)], 'pi3', f=1)
    for s_ in 'AB':
        m = mas(J['m' + s_], J['am' + s_], 7)
        for q in (-3.4, 0, 3.4): a.np(True); diente(a, m[0] + q, m[1], 3, 5 if p.get('a' + s_, 0) < 90 else -5, 'fu2' if s_ == 'A' else 'fu1')                                # garras al rojo
        if atk is not None: a.np(False); llama(a, m[0], m[1] - 3, 18 + 6 * (int(atk * 4) % 2), 24 + 8 * (int(atk * 4) % 3), k3 + (s_ == 'B'))
    for q in range(4): u = ((i + q * 2) % 6) / 6; a.px(-30 + q * 22 + sin(u * 6 + q) * 3, -40 - u * 30 - q * 14, 'fu2' if u < .5 else 'fu1', 1.6, 1.6, g=1)                    # pavesas

# ================================================================== KAIJU-9
@JF((-150, -160, 270, 168))
def kaiju(a, t, i, atk):
    b = 1.8 * onda(t, .1, 2); k = None if atk is None else int(atk * 4) % 4; o = (5 + 3 * onda(t, .2)) if atk is None else [8, 14, 18, 14][k]
    hot = atk is not None; PL = ('mg2', 'mg3') if not hot else ('mg3', 'hl3')
    def placa(x, y, w, h, r=0):
        with a.at(x, y, rot=r):
            a.np(True); a.poly([(-w / 2, 0), (-w * .3, -h * .66), (w * .1, -h), (w * .4, -h * .5), (w / 2, 0)], 'mg1'); a.poly([(-w * .3, -1), (-w * .16, -h * .6), (w * .08, -h * .84), (w * .26, -h * .44), (w * .3, -1)], PL[0], g=1)
            a.poly([(-w * .1, -1), (0, -h * .56), (w * .12, -1)], PL[1], g=1)
    def pata_(hx, ph, c, c2, dy, far):
        fx, fy = paso(t + ph, 11 if atk is None else 0, 8); H = (hx, -62 + b + dy); An = (hx - 6 + fx, -14 + fy + dy)
        a.np(True); K, A2 = pata(a, H, An, 30, 27, -1, (27, 16, 9), c, c2=c2)
        a.np(True); a.poly([(K[0] - 5, K[1] - 7), (K[0] + 7, K[1] - 4), (K[0] + 6, K[1] + 6), (K[0] - 4, K[1] + 7)], 'hi1'); rombo(a, K[0] + 1, K[1], 2.6, 'mg2' if not far else 'mg1', g=1)   # rodillera
        a.np(False); miembro(a, [mix(H, K, .3), mix(K, A2, .6)], 2.2, 'hi0', f=1)
        a.np(True); a.poly([(A2[0] - 6, A2[1] - 4), (A2[0] + 4, A2[1] - 5), (A2[0] + 20, fy + dy - 4), (A2[0] + 24, fy + dy + 3), (A2[0] - 9, fy + dy + 3), (A2[0] - 10, fy + dy - 3)], c)          # pie
        for q in (4, 12, 20): a.np(True); diente(a, A2[0] + q + 2, fy + dy + 3, 5, -6, 'hl2' if not far else 'hl1')
    pata_(-4, .5, 'ac0', 'hi1', -4, True)
    # cola segmentada
    pts = arco((-34, -64 + b), -96, 7, 15, 3, 5, t, 1); pts = [(x, y + .02 * (x + 34) ** 2 * .1) for x, y in pts]
    a.np(True); cadena(a, pts, [28, 24, 20, 16, 12, 9, 6, 3], 'ac1')
    for q in range(1, 7):
        d = (pts[q + 1][0] - pts[q - 1][0], pts[q + 1][1] - pts[q - 1][1]); l = math.hypot(*d) or 1; n = (-d[1] / l, d[0] / l); w = [28, 24, 20, 16, 12, 9, 6][q] / 2
        a.line([(pts[q][0] + n[0] * w, pts[q][1] + n[1] * w), (pts[q][0] - n[0] * w, pts[q][1] - n[1] * w)], 1.2, 'hi1', f=1, cap=False)
        if q < 6: placa(pts[q][0] - n[0] * (w - 1), pts[q][1] - n[1] * (w - 1), 10 - q, 15 - q * 1.6, -24)
    with a.at(0, b):
        # torso
        a.np(True); a.poly([(-42, -66), (-32, -86), (-6, -94), (22, -92), (40, -82), (47, -68), (37, -55), (10, -47), (-20, -49)], 'ac1')
        a.poly([(-32, -86), (-6, -94), (22, -92), (24, -87), (-5, -88), (-30, -81)], 'ac2', f=1); a.poly([(-20, -49), (10, -47), (37, -55), (47, -68), (38, -64), (12, -56), (-18, -57)], 'hi1', f=1)   # panza de placas
        for x in (-10, 2, 14, 26): a.line([(x, -57 + (x > 20) * 2), (x - 2, -48 - (x > 20) * 3)], 1.1, 'hi0', f=1, cap=False)
        for x in (-22, -6, 12, 30): a.line([(x, -88 + abs(x) * .06), (x + 2, -62)], 1, 'ac0', f=1, cap=False)
        a.poly([(-28, -72), (20, -76), (20.4, -73.6), (-28, -69.6)], PL[0], g=1)
        for x, y in ((-36, -70), (-14, -90), (10, -90), (36, -78), (0, -52), (24, -54)): a.px(x, y, 'hl2', 1.8, 1.8)
        # cuello y cabeza
        a.np(True); a.poly([(26, -90), (44, -106), (60, -112), (64, -96), (48, -74), (36, -70)], 'ac1'); a.poly([(26, -90), (44, -106), (60, -112), (60, -108), (46, -101), (31, -87)], 'ac2', f=1)
        for u in (.3, .6): q = mix((34, -80), (56, -104), u); a.line([(q[0] - 5, q[1] - 5), (q[0] + 6, q[1] + 6)], 1.1, 'hi1', f=1, cap=False)
        hd = (0, -1.5 * onda(t, .3) - (0 if atk is None else [2, 5, 3, 4][k]))
        with a.at(hd[0], hd[1]):
            a.np(True); a.poly([(60, -96), (76, -95), (100, -93 + o), (97, -86 + o), (72, -85 + o * .6), (58, -89)], 'hi1')                                                # mandibula
            for q in range(6): diente(a, 70 + q * 4.6, -93.6 + o * (.36 + q * .12), 3.6, -5.4, 'hl3')
            a.np(True); a.poly([(62, -98), (102, -97), (100, -93 + o), (76, -94 + o * .2), (62, -92)], 'mg0')
            if hot: g_ = [3, 6, 9, 6][k]; rombo(a, 88, -95 + o * .5, g_ + 3, 'mg2', g=1); rombo(a, 88, -95 + o * .5, g_, 'mg3', g=1); rombo(a, 88, -95 + o * .5, g_ * .5, 'hl3', g=1)   # carga del rayo
            a.np(True); a.poly([(52, -113), (70, -120), (93, -114), (106, -103), (104, -97), (76, -95), (56, -97)], 'ac1')                                                 # craneo
            a.poly([(52, -113), (70, -120), (93, -114), (92, -110), (70, -115), (55, -109)], 'ac2', f=1); a.poly([(76, -99), (104, -101), (104, -97), (76, -95)], 'hi1', f=1)
            for q in range(7): diente(a, 74 + q * 4.4, -96, 3.6, 5.6 + (q % 2) * 1.6, 'hl3')
            a.np(True); a.poly([(72, -112), (86, -108), (85, -104), (72, -106)], 'k'); a.poly([(74, -110.6), (84, -107.6), (83.4, -105), (74, -106.6)], PL[0], g=1); a.px(79, -109, PL[1], 3, 2, g=1)   # ojo
            a.np(True); a.poly([(68, -116), (88, -110), (87, -107.4), (68, -112.6)], 'hi1'); a.px(101, -104, 'k', 2, 1.6); a.px(60, -104, 'hl2', 1.8, 1.8); a.px(94, -100, 'hl2', 1.6, 1.6)
        # bracitos
        for x, c in ((44, 'ac0'), (38, 'ac1')):
            a.np(True); miembro(a, [(x, -66), (x + 12, -56), (x + 20, -62 + 2 * onda(t, .2))], [8, 6.4, 5], c)
            for q in (-2, 2): a.np(True); diente(a, x + 22, -62 + 2 * onda(t, .2) + q, 3, 5, 'hl2')
        # placas dorsales
        for x, y, w, h, r in ((-36, -80, 12, 18, -34), (-24, -86, 16, 26, -22), (-9, -91, 19, 33, -10), (8, -92, 19, 34, 0), (24, -89, 16, 27, 12), (38, -98, 12, 19, 36), (50, -108, 9, 13, 50)): placa(x, y, w, h + (4 if hot else 0), r)
    pata_(-16, 0, 'ac1', 'ac0', 0, False)
