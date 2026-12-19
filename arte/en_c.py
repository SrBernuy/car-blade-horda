"""enemigos de TUNDRA (yeti, lobo, espectro) y DESGUACE (chatarra, dron, sierra)"""
from enbase import *
from en_a import can

# ================================================================== yeti
YQ = Q(muslo=6, espi=5.8, talon=2.2, torso=15, cuello=-2, brazo=9.6, ante=9, hN=(-2.4, 2.8), hF=(6.6, 3.4), cN=-2.6, cF=3.2, pie=(-2.4, 5))
YETI_H = ['...WWWW...',
          '..WWWWWW..',
          '.WWDDDDDW.',
          '.WDDkDDkD.',
          '.WDDgDDgDD',
          '.wDDDDnnDD',
          '.wDtDDDDtD',
          '.wDkkkkkkD',
          '..wDtDDtD.',
          '..wwDDDD..']
@EN((-34, -54, 68, 58))
def yeti(a, t, i):
    sw = ciclo([26, 12, -6, -22, -6, 14], t)
    p = andar(t, .8, 12 + 1.5 * onda(t, .1, 2)); p.update(aA=6 + sw * .7, eA=20, aB=22 - sw * .7, eB=24)
    J = articula(YQ, p); C = J['C']; N = J['N']; T = J['T']
    brazo(a, J, 'B', 'hl0', w=(6, 5.6, 5), mano='ac0', lm=4, wm=5.4)
    pierna(a, J, 'B', 'hl0', w=(6.4, 5.4, 4.4), cb='ac0', alto=2); pierna(a, J, 'A', 'hl1', w=(7, 5.8, 4.6), cb='ac0', alto=2)
    a.np(True)
    with a.at(C[0], C[1], rot=J['lean']):
        # torso en cuña: hombros enormes, cintura estrecha, joroba de pelo
        a.poly([(-5, 1.8), (-6.4, -5), (-10.4, -T + 4), (-9.6, -T - .6), (-4, -T - 3.2), (3.6, -T - 2.4), (9, -T + 1.6), (9.6, -8), (6.8, -2), (5.6, 2)], 'hl1')
        puas(a, [(-6.4, -5), (-10.4, -T + 4), (-9.6, -T - .6), (-4, -T - 3.2), (3.6, -T - 2.4)], 2.4, 'hl1', 1.7, lado=-1)
        a.poly([(-5, 1.8), (-6.4, -5), (-9.4, -T + 5), (-6, -8), (-3, 1.8)], 'hl0', f=1)
        a.poly([(4, -T + 3), (8.6, -T + 3), (9, -8), (6.4, -2.4), (3.6, -3), (2.6, -8)], 'hl2', f=1)
        for x, y in ((4.6, -5), (6.6, -8.4), (-1, -3), (-3.6, -7), (.6, -9.6)): a.poly([(x - 1.2, y - 1), (x + 1, y - .6), (x - .2, y + 1.6)], 'hl0', f=1)
    hx, hy = N[0] + 3.6, N[1] + 3.4
    a.np(True); a.poly([(hx - 3.6, hy - 8), (hx - 6.6, hy - 12), (hx - 6, hy - 16.6), (hx - 3.6, hy - 18.6), (hx - 4, hy - 13.6), (hx - 1.4, hy - 9.4)], 'ci0')     # cuerno lejano
    sello(a, YETI_H, hx, hy, dict(W='hl2', w='hl1', D='ac0', k='k', g='ci3', t='hl3', n='hi0'), (5, 9), glow='g')
    a.np(True); a.poly([(hx + 1, hy - 8.6), (hx - .6, hy - 13), (hx + 1.6, hy - 17.4), (hx + 5.6, hy - 19.4), (hx + 3.4, hy - 14.4), (hx + 3.6, hy - 9.6)], 'ci1')    # cuerno cercano
    a.poly([(hx + 2.8, hy - 17), (hx + 5.6, hy - 19.4), (hx + 3.8, hy - 15.6)], 'ci3', f=1)
    brazo(a, J, 'A', 'hl2', w=(7.4, 6.6, 5.8), mano='ac0', lm=4.4, wm=6.2)
    s_, e_, m_ = J['sA'], J['eA'], J['mA']; puas(a, [mix(s_, e_, -.1), mix(s_, e_, .5), e_, mix(e_, m_, .6)], 2.2, 'hl2', 1.6, lado=1)
    am = J['amA']; q = mas(m_, am, 3.8)
    for k in (-2, 0, 2): a.np(True); a.poly([(q[0] + k - .9, q[1] - .4), (q[0] + k + 1.2, q[1] + 2.8), (q[0] + k + .9, q[1] - .6)], 'hi1')              # garras

# ================================================================== lobo glacial
LOBO_H = ['ee..........',
          '.eW.........',
          '.WWWWW......',
          '.WWWWWWWW...',
          '.WkgWWWWWWWn',
          '.wWWWtWtWtWt',
          '..wwRRRRRRR.',
          '..wWtWtWWW..',
          '...wwWWW....']
@EN((-32, -36, 68, 40))
def lobo(a, t, i):
    P = dict(b='hl1', o='hl0')
    def rabo(a, p, b):
        pts = arco((p[0] + 1, p[1] + 1), -78, 3, 4, 8, 8, t, 2); a.np(True); cadena(a, pts, [3.2, 4.6, 4, 1.4], 'hl1'); a.poly([pts[2], pts[3], (pts[2][0], pts[2][1] + 2)], 'hl2', f=1)
    def ex(a, h):
        a.poly([(-3.6, -h + 2), (7, -h + 4.6), (11.4, -h + 2.6), (7.2, -h + 1.4)], 'hl2', f=1)                               # pecho claro
        a.poly([(-13, -h - 2), (-6, -h - 4.6), (-5, -h - 2), (-11.6, -h)], 'hl0', f=1)
        for k in range(6):                                                                                                # carambanos del lomo
            x = -10.6 + k * 3.6; y = -h - 4.6 - [0, 1.6, 2.4, 2.6, 2, .6][k]; l = [3, 4.4, 5.6, 5, 4.2, 3][k]
            a.np(True); a.poly([(x - 1.5, y + 1), (x - 1.6, y - l), (x + 1.7, y + 1)], 'ci2'); a.poly([(x - 1.5, y - l + 1.6), (x - 1.6, y - l), (x - .6, y - l + 1.8)], 'ci3', f=1)
    hd, b = can(a, t, P, LOBO_H, dict(W='hl2', w='hl1', e='hl0', k='k', g='ci3', n='hi0', t='hl3', R='ac0'), k=1.24, cola_=rabo, extra=ex, zanc=8.4, alto=12.4, gro=(3.8, 2.8, 2.1),
                cuerpo=[(-14, -15), (-6, -17.6), (5, -18.4), (11, -17), (14.4, -13), (12, -9.6), (7.6, -7.4), (-3.6, -10), (-10, -8.6), (-14.4, -11.6)], anc=(1, 4))
    a.px(hd[0] - 1.6 - (i % 3), hd[1] - 2.4 - (i % 3) * .5, 'ci3', 1, 1, g=1)                                              # estela del ojo

# ================================================================== espectro de hielo
CALAVERA5 = ['.TTT.',
             'TgTgT',
             'TTkTT',
             '.TtT.']
@EN((-24, -42, 52, 50))
def espectro(a, t, i):
    b = 1.1 * onda(t); w = [1.4 * onda(t, .2 * k) for k in range(5)]
    with a.at(0, b - 2):
        a.np(True); miembro(a, [(-1, -17), (5, -13.6), (10.6, -15.6 + w[1] * .4)], [3.6, 3.2, 2.6], 'ci0')                 # manga lejana
        for d in ((3, -2.4), (3.8, .4), (2.4, 2.4)): a.poly([(10.4, -16.4 + w[1] * .4), (10.6 + d[0], -15.6 + w[1] * .4 + d[1]), (10.4, -14.6 + w[1] * .4)], 'ci2')
        a.np(True)
        a.poly([(-4, -28), (1, -30.4), (5.8, -27.6), (7.8, -22), (7, -15), (8.8, -8), (6.4 + w[0], -2.6), (4.2 + w[0] * .5, -6.6), (2.2 + w[1], -.6), (0, -5.4), (-2.6 + w[2], 0), (-4.6 + w[2] * .5, -6), (-7.4 + w[3], -1.6), (-8.2, -9), (-6.6, -16), (-7.8, -22)], 'ci1')
        a.poly([(-6, -15), (-3, -13), (-4, -6.6), (-7.2 + w[3] * .5, -3)], 'ci0', f=1); a.poly([(2, -13), (4.6, -14), (5.6, -7.4), (2.4 + w[1] * .5, -2.6)], 'ci0', f=1)     # pliegues
        a.poly([(-7.4, -22), (-4, -27.6), (-1, -29), (-4.4, -24), (-5.4, -17.6)], 'ci2', f=1)                                                              # capucha con luz
        a.poly([(-1.4, -26.8), (4.8, -26.2), (6.4, -22), (4.8, -18.2), (0, -17.8), (-2.8, -22)], 'k')                                                      # hueco de la capucha
        sello(a, CALAVERA5, 1.8, -22.4, dict(T='hl2', t='hl1', g='ci3', k='k'), (2, 1), glow='g')
        a.np(True); miembro(a, [(1, -16.4), (6.6, -11.6), (12.6, -12.6 + w[2] * .4)], [4, 3.6, 2.8], 'ci1')                  # manga cercana
        hx, hy = 12.6, -12.6 + w[2] * .4
        for d in ((4.4, -2.6), (5.2, .6), (3.4, 3)): a.np(True); a.poly([(hx - .6, hy - 1.4), (hx + d[0], hy + d[1]), (hx - .4, hy + 1.4)], 'hl2')                 # garras de hielo
        a.px(hx + 1, hy - .6, 'ci3', 1.4, 1.2, g=1)
        for k in range(3): rombo(a, -6 + k * 5.6 + w[k], 2.6 + ((i + k) % 3) * 1.2, 1, 'ci2', g=1)                            # jirones que se desprenden

# ================================================================== chatarrobot
CQ = Q(muslo=5.6, espi=5.6, talon=2, torso=8.8, cuello=.6, brazo=5.2, ante=5.2, hN=(-4, 1.6), hF=(4, 1.8), cN=-1.6, cF=2, pie=(-2, 4))
@EN((-22, -42, 46, 46))
def chatarra(a, t, i):
    p = andar(t, .82, 5 + 1.5 * onda(t, 0, 2)); p.update(aA=34 + 8 * onda(t, .5), eA=56, eB=30)
    J = articula(CQ, p); C = J['C']; N = J['N']; T = J['T']
    brazo(a, J, 'B', 'hi1', w=(2.4, 2.2, 2.2), mano='hi0', c2='ox0', lm=2.6, wm=3.2)
    pierna(a, J, 'B', 'hi0', w=(2.4, 2.2, 3.4), cb='hi0', c2='ox0', alto=1.6); rombo(a, J['kB'][0], J['kB'][1], 1.6, 'hi1')
    pierna(a, J, 'A', 'hi1', w=(2.6, 2.4, 3.8), cb='hi1', c2='ox1', alto=1.6); rombo(a, J['kA'][0], J['kA'][1], 1.8, 'ac1')
    a.np(True)
    with a.at(C[0], C[1], rot=J['lean']):
        a.poly([(-3.4, 1.4), (-3.6, -1), (3.6, -1), (3.4, 1.4)], 'hi1')                                                     # pelvis
        a.np(True); a.poly([(-4.8, -.6), (-5.4, -T + .8), (-3.8, -T - .8), (3.8, -T - .6), (5.4, -T + 1.2), (4.8, -.6)], 'ox2')   # caja del torso
        a.poly([(1, -T + 1), (4.4, -T + 1.6), (4, -4.4), (1, -4.4)], 'ox1', f=1); a.poly([(-4.6, -5), (-1.6, -5.4), (-1.4, -1.4), (-4.4, -1.2)], 'ov2', f=1)   # chapas de otro coche
        for y in (-T + 2.4, -T + 3.8): a.px(1.6, y, 'hi0', 2.2, .8)
        a.px(-3.6, -T + 1.4, 'fu2', 1.6, 1.6, g=1); a.px(-4.2, -6.2, 'ac2', 1, 1); a.px(3.6, -1.8, 'ac2', 1, 1); a.px(-.8, -1.8, 'ac2', 1, 1)
        a.line([(-2, -5.2), (-2.6, -3), (-1.6, -1.4)], .9, 'ro1', f=1, cap=False)                                              # cable suelto
        a.np(True); a.poly([(-6.4, -T + 3), (-5, -T + 2.6), (-5.2, -T - 3.4), (-6.6, -T - 3)], 'hi1'); a.px(-7.2 - (i % 3) * .6, -T - 5.4 - (i % 3) * 1.4, 'pi2', 1.6, 1.6)   # escape y humo
    hx, hy = N[0] + .4, N[1]
    a.np(True); a.poly([(hx - 3.6, hy + .4), (hx - 4, hy - 5.8), (hx - 2.2, hy - 7.6), (hx + 3, hy - 7.4), (hx + 4.4, hy - 5.6), (hx + 4, hy + .4)], 'ac1')    # cabeza-cubo
    a.poly([(hx - 1.4, hy - 5.2), (hx + 4.2, hy - 5), (hx + 4, hy - 2.6), (hx - 1.2, hy - 2.8)], 'hi0', f=1); a.px(hx + 1.6, hy - 4.6, 'ro2', 1.8, 1.6, g=1); a.px(hx + 2.2, hy - 4.6, 'ro3', 1, 1, g=1)
    a.px(hx - 2.6, hy - 1.4, 'ac0', 1, 1); a.px(hx + 2.4, hy - 1.2, 'ac0', 1.4, .9)
    a.np(True); miembro(a, [(hx - 2, hy - 7.4), (hx - 3, hy - 10.6), (hx - 1.4, hy - 12.4)], [1.1, 1, .9], 'hi1'); a.px(hx - 2, hy - 13.6, 'ro2', 1.4, 1.4, g=1)
    brazo(a, J, 'A', 'ac1', w=(2.8, 2.6, 3.4), mano=None, c2='ox2')
    m = J['mA']; am = J['amA']; rombo(a, J['eA'][0], J['eA'][1], 1.7, 'hi1')
    for s_ in (-1, 1): a.np(True); miembro(a, [mas(m, am, .4), mas(mas(m, am, 2.2), am + 90 * s_, 2), mas(mas(m, am, 4.6), am + 90 * s_, .9 + .5 * onda(t))], [1.8, 1.6, 1], 'hi1')   # pinza

# ================================================================== dron asesino
@EN((-28, -36, 56, 38))
def dron(a, t, i):
    b = 1.1 * onda(t); k3 = i % 3
    with a.at(0, b - 3, sc=1.2):
        def rotor(x, y, c, far):
            a.np(True); miembro(a, [(0 if far else x * .3, -9), (x, y + 2.4)], [1.8, 1.5], c)
            a.poly([(x - 1.4, y + 2.6), (x - 1.2, y), (x + 1.2, y), (x + 1.4, y + 2.6)], 'hi1')
            w = [7, 4.4, 6][(k3 + (1 if x > 0 else 0)) % 3]
            a.np(False); a.poly([(x - w, y - .9), (x + w, y - 1.3), (x + w, y - .3), (x - w, y + .1)], 'hl1' if far else 'hl2', f=1)
            a.px(x - .6, y - 1.6, 'hi0', 1.2, 1.2)
        rotor(-8, -15.6, 'hi0', True); rotor(9.6, -15.6, 'hi0', True)
        a.np(True); miembro(a, [(-2, -5), (-3.6, -1.6), (-5.6, -1.4)], [1.3, 1.2, 1.2], 'hi0'); miembro(a, [(3, -5), (4.4, -1.6), (6.4, -1.4)], [1.3, 1.2, 1.2], 'hi0')   # patines
        a.np(True); a.poly([(1.6, -6), (11.4, -5.6), (11.4, -3.6), (1.6, -3.6)], 'hi1'); a.px(10.4, -5.4, 'hi0', 1.4, 1.6); a.px(4, -3.4, 'hi0', 2, 1.6)                # cañon
        a.np(True); a.poly([(-6.2, -9.2), (-3.2, -12.6), (4, -12.6), (7.8, -10), (7.2, -6.4), (3, -4.6), (-4, -4.6), (-6.8, -6.2)], 'ac1')                              # cuerpo
        a.poly([(-6.8, -6.2), (-4, -4.6), (3, -4.6), (7.2, -6.4), (6.4, -7.4), (2.6, -6), (-3.6, -6)], 'ac0', f=1)
        a.poly([(-2.6, -11.6), (1, -11.6), (.6, -9.6), (-2.2, -9.6)], 'hi0', f=1)
        rombo(a, 4.6, -8.8, 2.1, 'hi0'); rombo(a, 4.6, -8.8, 1.4, 'ro2', g=1); a.px(4.2, -9.4, 'ro3', 1, 1, g=1)                                                          # ojo rojo
        a.px(-5.4, -8.6, 'ro2' if i % 2 == 0 else 'ro0', 1.2, 1.2, g=1); a.np(True); miembro(a, [(-3, -12.4), (-4.4, -15.4)], [1, .8], 'hi1')
        rotor(-11.6, -11.6, 'hi1', False); rotor(13, -11.6, 'hi1', False)

# ================================================================== sierra rodante
@EN((-22, -36, 44, 40))
def sierra(a, t, i):
    cy = -13.4 + .4 * onda(t, 0, 2); r = 10.6; rot = i * 15
    a.np(True)
    for k in range(12):                                                                                            # dientes
        a0 = math.radians(rot + k * 30); a1 = a0 + math.radians(30); am = a0 + math.radians(9)
        a.poly([((r - 1) * cos(a0), cy + (r - 1) * sin(a0)), ((r + 3) * cos(am), cy + (r + 3) * sin(am)), ((r - 1) * cos(a1), cy + (r - 1) * sin(a1))], 'ac2' if k not in (2, 7) else 'ro1')
    a.circ(0, cy, r, 'ac1'); a.ring(0, cy, r - 2.4, 1, 'ac2', f=1)
    for k in range(4):                                                                                             # ranuras
        a0 = math.radians(rot * 1 + k * 90 + 20); a.line([(4.6 * cos(a0), cy + 4.6 * sin(a0)), (7 * cos(a0 + .3), cy + 7 * sin(a0 + .3))], 1.3, 'ac0', f=1, cap=False)
    a.np(True); a.poly([(-3.6, cy), (-1.8, cy - 3.2), (1.8, cy - 3.2), (3.6, cy), (1.8, cy + 3.2), (-1.8, cy + 3.2)], 'hi1')    # buje hexagonal con ojo
    rombo(a, .4, cy, 1.9, 'ro2', g=1); a.px(0, cy - .6, 'ro3', 1.2, 1.2, g=1)
    for k in range(3):                                                                                             # chispas del asfalto
        u = ((i + k * 2) % 6) / 6; a.px(-5 - u * 8 - k, -1 - u * (4 + k * 2) + u * u * 5, 'fu3' if u < .4 else 'fu2', 1.2, 1.2, g=1)
    a.px(-3.4, -.8, 'fu3', 1.6, 1, g=1)
