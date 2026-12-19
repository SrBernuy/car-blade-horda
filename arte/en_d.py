"""enemigos de VOLCAN (diablillo, golem, murcielago) y NEON (cyborg, ninja, mecha)"""
from enbase import *

# ================================================================== diablillo
DQ = Q(muslo=4.6, espi=4.6, talon=1.6, torso=6.6, cuello=.2, brazo=4.2, ante=4.2, hN=(-2.4, 1.2), hF=(2.4, 1.4), cN=-1, cF=1.3, pie=(-1.2, 3.4))
DIABLO_H = ['..RRRRR..',
            '.RRRRRRR.',
            'eRkkRRkkR',
            'eRyyRRyyR',
            '.rRRRRRRn',
            '.rtRtRtRt',
            '..rkkkkk.',
            '...rRRR..']
@EN((-22, -40, 46, 44))
def diablillo(a, t, i):
    p = andar(t, 1.0, 12); p.update(aA=118 + 6 * onda(t, .2, 2), eA=20, aB=ciclo([26, 12, -6, -22, -6, 14], t), eB=40, air=.8 * abs(onda(t, 0, 1)))
    J = articula(DQ, p); C = J['C']; N = J['N']; T = J['T']; fl = [0, 1, 2][i % 3]
    # alitas de murcielago y cola con punta de flecha
    S0 = J['tor'](-2.6, -T + 1.6); up = [-4, -1, 2.6][fl]
    a.np(True); a.poly([S0, (S0[0] - 4, S0[1] - 5.6 - up), (S0[0] - 9.6, S0[1] - 4 - up * 1.4), (S0[0] - 7.6, S0[1] - .6 - up * .6), (S0[0] - 8.6, S0[1] + 2.4 - up * .3), (S0[0] - 4.6, S0[1] + 1), (S0[0] - 3.4, S0[1] + 3.4)], 'ro0')
    a.line([S0, (S0[0] - 9.6, S0[1] - 4 - up * 1.4)], .9, 'ro1', f=1, cap=False)
    pts = arco((C[0] - 2.4, C[1] - .6), -70, 4, 3, [-22, -28, 30, 40][0] * 0 + 0, 0, t); pts = [(C[0] - 2.4, C[1] - .6), (C[0] - 6, C[1] + 1.6), (C[0] - 9, C[1] - .4 + onda(t, .2)), (C[0] - 10.6, C[1] - 4 + 1.4 * onda(t, .3))]
    a.np(True); cadena(a, pts, [1.8, 1.5, 1.2, 1], 'ro1'); e = pts[-1]; a.poly([(e[0] - 2.2, e[1] + .6), (e[0] - .4, e[1] - 3.6), (e[0] + 2, e[1] + .2)], 'ro1')
    brazo(a, J, 'B', 'ro0', w=(2.6, 2.3, 2), mano='ro0', lm=2, wm=2.2)
    pierna(a, J, 'B', 'ro0', w=(3.2, 2.6, 2), cb='hi0', alto=1.2); pierna(a, J, 'A', 'ro1', w=(3.4, 2.8, 2.1), cb='hi1', alto=1.2)
    a.np(True)
    with a.at(C[0], C[1], rot=J['lean']):
        a.poly([(-2.8, .8), (-3.2, -3), (-3.6, -T + 1.4), (-2.6, -T), (-.6, -T - .6), (1.6, -T - .4), (3.2, -T + .6), (3.6, -T + 2.6), (3.6, -2), (2.8, .8)], 'ro1')
        a.poly([(1, -T + 1), (3.2, -T + 1.6), (3.4, -2.4), (1.6, -1.6)], 'ro2', f=1); a.poly([(-2.9, -.6), (2.9, -.6), (2.6, 1.6), (0, 2.6), (-2.6, 1.6)], 'cu1', f=1)       # pecho y taparrabos
    hx, hy = N[0] + .8, N[1] + .8
    a.np(True); a.poly([(hx - 3.4, hy - 6.6), (hx - 5.6, hy - 10), (hx - 4.4, hy - 12.6), (hx - 3.6, hy - 9.6), (hx - 1.6, hy - 7.4)], 'ti2')                               # cuernos
    sello(a, DIABLO_H, hx, hy, dict(R='ro2', r='ro1', e='ro1', k='k', y='or3', t='ti3', n='ro3'), (4, 7), glow='y')
    a.np(True); a.poly([(hx + 1, hy - 7.2), (hx + 1.6, hy - 11), (hx + 4.4, hy - 13), (hx + 3.6, hy - 9.6), (hx + 3.8, hy - 7)], 'ti3')
    brazo(a, J, 'A', 'ro1', w=(2.8, 2.5, 2.1), mano='ro2', lm=2, wm=2.4)
    m = mas(J['mA'], J['amA'], 2.4); f = [0, 1.2, -.6][fl]                                                                                                            # bola de fuego en la mano
    a.np(False); a.poly([(m[0] - 2.6, m[1] + .6), (m[0] - 3, m[1] - 2.6), (m[0] - 1.4, m[1] - 4.4 - f), (m[0] - .6, m[1] - 3), (m[0] + .8, m[1] - 6.6 - f), (m[0] + 2, m[1] - 3.6), (m[0] + 3.2, m[1] - 4.4 + f), (m[0] + 3, m[1] - 1), (m[0] + 1.6, m[1] + 1.2), (m[0] - 1, m[1] + 1.4)], 'fu1', g=1)
    a.poly([(m[0] - 1.6, m[1] + .4), (m[0] - 1.6, m[1] - 2), (m[0] + .6, m[1] - 4 - f * .5), (m[0] + 2, m[1] - 1.6), (m[0] + .8, m[1] + .6)], 'fu2', g=1); a.px(m[0] - .4, m[1] - 1.6, 'fu3', 1.4, 1.6, g=1)

# ================================================================== golem de lava
def roca(a, pts, c='pi1', luz=None, som=None):
    a.np(True); a.poly(pts, c)
    if luz: a.poly(luz, 'pi2', f=1)
    if som: a.poly(som, 'pi0', f=1)
def grieta(a, pts, w=1.0):
    a.line(pts, w + .8, 'fu0', f=0, g=1, cap=False); a.line(pts, w, 'fu2', g=1, cap=False)
@EN((-34, -56, 68, 60))
def golem(a, t, i):
    b = .8 * onda(t, .1, 2); sw = onda(t)
    def pierna_(x, ph, c, dy=0):
        fx, fy = paso(t + ph, 3, 2.6); x0 = x + fx; y0 = fy + dy
        roca(a, [(x0 - 4.6, y0), (x0 - 5, y0 - 6), (x0 - 2.6, y0 - 12 + b), (x0 + 3.6, y0 - 12 + b), (x0 + 5.6, y0 - 5), (x0 + 6.6, y0)], c, som=[(x0 + 2, y0 - 11.6 + b), (x0 + 3.6, y0 - 12 + b), (x0 + 5.6, y0 - 5), (x0 + 6.6, y0), (x0 + 3, y0)])
        grieta(a, [(x0 - 2, y0 - 9 + b), (x0, y0 - 6), (x0 - 1.4, y0 - 2.6)], .9)
    def brazo_(sx, sy, ang, c, far):
        e = mas((sx, sy), ang, 9); m = mas(e, ang + 22, 9)
        roca(a, [(sx - 4, sy - 2), (sx + 3.6, sy - 3), (e[0] + 4, e[1] + 1), (e[0] - 3.6, e[1] + 2.6)], c, som=None if far else [(sx + 1.6, sy - 2.6), (sx + 3.6, sy - 3), (e[0] + 4, e[1] + 1), (e[0] + 1.4, e[1] + 1.4)])
        roca(a, [(m[0] - 5.6, m[1] - 5), (m[0] + 1, m[1] - 7), (m[0] + 6, m[1] - 3), (m[0] + 6.4, m[1] + 3), (m[0] + 1, m[1] + 6), (m[0] - 5, m[1] + 3.6)], c, luz=None if far else [(m[0] - 5.6, m[1] - 5), (m[0] + 1, m[1] - 7), (m[0] + .6, m[1] - 3), (m[0] - 4.6, m[1] - 1)])   # puño
        grieta(a, [(e[0] - 1, e[1] - 1), (e[0] + 1, e[1] + 1.6), (m[0] - 1, m[1] - 4)], .9); a.px(m[0] + 1, m[1] + .6, 'fu2', 2, 1.2, g=1)
    brazo_(11, -30 + b, 16 - 12 * sw, 'pi0', True)
    pierna_(5, .5, 'pi0', -1); pierna_(-5, 0, 'pi1')
    with a.at(0, b):
        roca(a, [(-11, -13), (-14, -24), (-10, -34), (0, -37.6), (10, -33.6), (14, -24), (11, -13.6), (0, -10)], 'pi1',
             luz=[(-14, -24), (-10, -34), (0, -37.6), (2, -32), (-6, -28), (-10, -20)], som=[(6, -35.2), (10, -33.6), (14, -24), (11, -13.6), (0, -10), (5, -15), (9, -24)])
        grieta(a, [(-7, -30), (-3, -26), (-5, -21), (0, -17), (-2, -12)], 1.2); grieta(a, [(-3, -26), (3, -24), (6, -27)], 1); grieta(a, [(0, -17), (5, -16), (8, -19)], 1)
        a.px(-3.6, -26.6, 'fu3', 1.4, 1.4, g=1); a.px(-.6, -17.6, 'fu3', 1.4, 1.4, g=1)
        roca(a, [(0, -35), (1.6, -42), (8, -44), (12.6, -39.6), (10.6, -33.4), (4, -32.6)], 'pi1', luz=[(1.6, -42), (8, -44), (7, -41), (3, -39.6)])                 # cabeza
        a.poly([(4.6, -39.4), (7, -38.6), (7, -37.4), (4.6, -37.8)], 'fu3', g=1); a.poly([(8.6, -38.6), (11.4, -39.4), (11.4, -37.8), (8.6, -37.4)], 'fu3', g=1)       # ojos
        a.poly([(5, -35.6), (6.6, -34.6), (8, -35.6), (9.6, -34.6), (10.6, -35.4), (9.6, -33.6), (5.6, -33.6)], 'fu1', g=1)                                            # boca
        roca(a, [(-15.6, -27), (-13, -34.6), (-6, -36.6), (-2.6, -31), (-6, -26), (-12, -25)], 'pi1', luz=[(-13, -34.6), (-6, -36.6), (-7, -33.6), (-12, -31.6)])         # hombrera
    brazo_(-9, -29 + b, 4 + 12 * sw, 'pi1', False)
    for k in range(2): u = ((i + k * 3) % 6) / 6; a.px(-12 + k * 22 + sin(u * 6) * 1.4, -38 - u * 8, 'fu2' if u < .5 else 'fu1', 1.2, 1.2, g=1)                         # brasas

# ================================================================== murcielago igneo
@EN((-28, -34, 56, 36))
def murcielago(a, t, i):
    k3 = i % 3; b = [1.4, 0, -1.4][k3]
    with a.at(0, b - 4):
        def ala(s_, c, cm):
            tip = [(13.4, -22), (16.6, -13.6), (12.6, -4)][k3]; mid = [(7.6, -19.6), (9, -15.6), (7.4, -8.6)][k3]
            sx = lambda p: (p[0] * s_, p[1])
            a.np(True); a.poly([sx((1.6, -12)), sx(mid), sx(tip), sx((tip[0] - 2.6, tip[1] + 4.4)), sx((tip[0] - 5, tip[1] + 3)), sx((tip[0] - 6.4, tip[1] + 7.4)), sx((tip[0] - 9, tip[1] + 5)), sx((2, -7))], cm)   # membrana
            miembro(a, [sx((1.6, -12)), sx(mid), sx(tip)], [1.8, 1.5, 1], c); a.line([sx(mid), sx((tip[0] - 5, tip[1] + 3))], .9, c, f=1, cap=False); a.line([sx(mid), sx((tip[0] - 9, tip[1] + 5))], .9, c, f=1, cap=False)
            a.poly([sx((tip[0] - 1.4, tip[1] + 1)), sx((tip[0] + 1.6, tip[1] - 3.4)), sx((tip[0] + .8, tip[1] + 1.4))], 'fu3', g=1)                                     # llama en la punta
        ala(-1, 'ox0', 'fu0'); ala(1, 'ox1', 'fu1')
        a.np(True); a.poly([(-3, -7), (-3.6, -12), (-2, -15), (2.4, -15), (4, -12), (3.4, -7), (.4, -4.6)], 'cu1')                                                    # cuerpo
        a.poly([(-3, -15), (-4.4, -19.6), (-1.4, -16.4)], 'cu1'); a.poly([(1.6, -16.4), (4.6, -19.6), (3.4, -15)], 'cu1')                                             # orejas
        a.px(-1.8, -13, 'fu3', 1.4, 1.2, g=1); a.px(1.4, -13, 'fu3', 1.4, 1.2, g=1); a.px(-.6, -10.6, 'ti3', .9, 1.4); a.px(1, -10.6, 'ti3', .9, 1.4)
        a.poly([(-2, -6.6), (0, -8), (2.4, -6.6), (.4, -4.6)], 'ox1', f=1)
        for k in range(3): u = ((i + k * 2) % 6) / 6; a.poly([(-1.4 + k * 1.4 - u * 2, -3.6 + u * 5), (-.4 + k * 1.4 - u * 2, -6 + u * 5), (.8 + k * 1.4 - u * 2, -3.4 + u * 5)], 'fu2' if u < .5 else 'fu1', g=1)   # estela

# ================================================================== ciborg
CYQ = Q(muslo=6, espi=5.8, talon=2, torso=8.6, cuello=.4, brazo=5, ante=5, hN=(-3, 1.6), hF=(3, 1.8), cN=-1.2, cF=1.5, pie=(-1.6, 3.8))
CYBORG_H = ['..HHHHH..',
            '.HHHHHHH.',
            '.HHHHHHHH',
            '.HmMMMMMM',
            '.HmMwMMMM',
            '.hHHHHHHH',
            '.hHhkkkHh',
            '..hhHHHh.']
@EN((-22, -42, 50, 46))
def cyborg(a, t, i):
    p = andar(t, .9, 7); p.update(aA=62 + 2 * onda(t, 0, 2), eA=28, eB=30)
    J = articula(CYQ, p); C = J['C']; N = J['N']; T = J['T']
    brazo(a, J, 'B', 'hi0', w=(3.2, 2.8, 2.6), mano='hi0', lm=2.2, wm=2.8)
    pierna(a, J, 'B', 'hi0', w=(4, 3.2, 2.8), cb='hi0', alto=3); pierna(a, J, 'A', 'hi1', w=(4.4, 3.4, 3), cb='hi1', alto=3)
    h_, k_, t_ = J['hA'], J['kA'], J['tA']; a.np(False); miembro(a, [mix(h_, k_, .2), mix(h_, k_, .8)], 1, 'mg2', f=1, g=1); rombo(a, k_[0], k_[1], 1.6, 'hi2')
    a.np(True)
    with a.at(C[0], C[1], rot=J['lean']):
        a.poly([(-4.6, -T + 1), (-6.6, -T + 4), (-6.2, -3), (-4, -2.4)], 'hi0')                                                                 # mochila
        a.np(True); a.poly([(-3.4, 1), (-3.8, -3.6), (-4.8, -T + 2), (-3.8, -T + .2), (-1.2, -T - .8), (1.8, -T - .6), (4, -T + .4), (4.8, -T + 3), (4, -3.4), (3.4, 1)], 'hi1')
        a.poly([(.6, -T + 1.6), (4.2, -T + 2.6), (3.8, -4), (1, -4.6)], 'hi2', f=1); a.rect(1.4, -T + 3.6, 3.6, -T + 4.6, 'mg2', g=1); a.rect(-3.5, -1, 3.5, .2, 'hi0', f=1); a.px(-.6, -1, 'mg2', 1.4, 1, g=1)
    sello(a, CYBORG_H, N[0], N[1] + .4, dict(H='hi1', h='hi0', M='mg2', m='mg1', w='mg3', k='k'), (4, 7), glow='Mw')
    # brazo-cañon
    s_, e_ = J['sA'], J['eA']; am = J['amA']; a.np(True); miembro(a, [s_, e_], [4.4, 3.6], 'hi1'); a.np(True); a.poly([(s_[0] - 2.6, s_[1] - 2.6), (s_[0] + 2.4, s_[1] - 2.8), (s_[0] + 3, s_[1] + 1), (s_[0] - 2.4, s_[1] + 1.4)], 'hi2')
    q0 = mas(e_, am, -1); q1 = mas(e_, am, 8.4); a.np(True); miembro(a, [q0, q1], [4.6, 4.2], 'hi1'); miembro(a, [mas(e_, am, 2), mas(e_, am, 3.4)], 5, 'mg2', f=1, g=1)
    miembro(a, [q1, mas(e_, am, 10)], [3, 3], 'hi0'); m_ = mas(e_, am, 10.6); a.px(m_[0] - .6, m_[1] - .8, 'mg3', 1.6, 1.6, g=1)

# ================================================================== ninja neon
NQ = Q(muslo=6.2, espi=6, talon=1.8, torso=7.8, cuello=.4, brazo=4.8, ante=4.8, hN=(-2.6, 1.4), hF=(2.6, 1.6), cN=-1, cF=1.3, pie=(-1.4, 3.4))
NINJA_H = ['..HHHHH..',
           '.HHHHHHH.',
           '.HHHHHHHH',
           '.HkccHccH',
           '.hHHHHHHH',
           '.hHHHHHH.',
           '..hhHHH..']
@EN((-34, -40, 60, 44))
def ninja(a, t, i):
    p = correr(t, .95, 24, arma=False); p.update(aA=-64 + 6 * onda(t, 0, 2), eA=14, aB=-52 - 6 * onda(t, 0, 2), eB=12)
    J = articula(NQ, p); C = J['C']; N = J['N']; T = J['T']; w = [onda(t, -.13 * j, 2) for j in range(4)]
    k0 = sm(N, (-3.4, -1.6)); a.np(False); cola(a, k0, [(-4, -.6 + w[1]), (-8, -1 + 1.4 * w[2]), (-11.6, .6 + 1.6 * w[3])], [1.8, 2, 1.6, .8], 'ci1', f=1); cola(a, k0, [(-3.6, 1.4 + w[2]), (-7, 2.6 + 1.4 * w[3])], [1.6, 1.6, .8], 'ci2', f=1)   # cintas
    brazo(a, J, 'B', 'hi1', w=(2.8, 2.4, 2.1), mano='hi1', lm=2, wm=2.2)
    pierna(a, J, 'B', 'hi1', w=(3.6, 2.9, 2.3), cb='hi1', alto=2.4); pierna(a, J, 'A', 'pi1', w=(3.8, 3, 2.4), cb='pi1', alto=2.4)
    for s_ in 'A': h_, k_, t_ = J['h' + s_], J['k' + s_], J['t' + s_]; a.np(False); miembro(a, [mix(h_, k_, .15), k_, mix(k_, t_, .8)], .9, 'ci2', f=1, g=1)
    a.np(True)
    with a.at(C[0], C[1], rot=J['lean']):
        a.poly([(-3, .8), (-3.4, -3.4), (-4.2, -T + 1.6), (-3.2, -T + .1), (-.8, -T - .6), (1.6, -T - .5), (3.4, -T + .5), (4, -T + 2.8), (3.4, -2.6), (3, .8)], 'pi1')
        a.rect(-3.2, -.8, 3.2, .4, 'ci1', f=1); a.poly([(-2, -T + .4), (-1.2, -T + .2), (3.2, -3), (3, -2)], 'ci2', g=1)
    sello(a, NINJA_H, N[0] + .6, N[1] + .6, dict(H='pi1', h='hi1', k='k', c='ci3'), (4, 6), glow='c')
    # katana de luz hacia atras
    m = J['mA']; e = mas(m, -112 + 4 * onda(t, .1, 2), 15)
    a.np(False); miembro(a, [mas(m, 68, 2.6), m], 1.6, 'hi2', f=1); miembro(a, [m, e], [2.4, 1.2], 'ci1', g=1); miembro(a, [m, mix(m, e, .96)], [1.2, .7], 'ci3', g=1); rombo(a, m[0], m[1], 1.5, 'hi2')
    brazo(a, J, 'A', 'pi1', w=(3, 2.6, 2.2), mano='pi1', lm=2, wm=2.4)
    s_, e_, m_ = J['sA'], J['eA'], J['mA']; a.np(False); miembro(a, [mix(s_, e_, .2), e_, mix(e_, m_, .8)], .9, 'ci2', f=1, g=1)

# ================================================================== araña mecha
@EN((-42, -50, 86, 56))
def mecha(a, t, i):
    b = .7 * onda(t, .1, 2)
    def pata_(H, F0, ph, c, c2, far):
        fx, fy = paso(t + ph, 4, 4.4); F = (F0[0] + fx, F0[1] + fy)
        a.np(True); K, F2 = pata_up(a, (H[0], H[1] + b), F, 11.4, 17.4, (5, 4.2, 2.6), c, c2=c2)
        a.poly([(F2[0] - 3.4, F2[1] + .8), (F2[0] - 1.6, F2[1] - 2.4), (F2[0] + 1.6, F2[1] - 2.4), (F2[0] + 3.6, F2[1] + .8)], 'hi1' if not far else 'hi0')        # zapata
        a.np(True); rombo(a, K[0], K[1], 2.8, 'hi1'); rombo(a, K[0], K[1], 1.3, 'mg2' if not far else 'mg1', g=1)
        miembro(a, [mix((H[0], H[1] + b), K, .3), mix(K, F2, .35)], 1.2, 'hi0', f=1)                                                                          # piston
    pata_((13, -19), (27, -6.6), .5, 'vi0', 'hi0', True); pata_((-12, -19), (-27, -6.6), 0, 'vi0', 'hi0', True)
    with a.at(0, b):
        a.np(True); a.poly([(-13, -15), (-9, -12), (9, -12), (14, -15), (10, -16.6), (-10, -16.6)], 'hi0')                                                          # panza
        a.np(True); a.poly([(-14, -22), (-10, -28), (6, -29.6), (15, -25.6), (18.6, -19.6), (13.6, -14.6), (-11, -14.6), (-16.6, -17.6)], 'vi1')                       # casco
        a.poly([(-14, -22), (-10, -28), (6, -29.6), (8, -27), (-8, -25.4), (-12, -20.6)], 'vi2', f=1); a.poly([(9, -16.4), (15.6, -22), (18.6, -19.6), (13.6, -14.6)], 'vi0', f=1)
        a.poly([(-11, -19.6), (10, -20.6), (10.4, -19.2), (-11, -18.2)], 'mg2', g=1); a.px(-14, -19.6, 'mg3', 1.6, 1.4, g=1)                                          # franja de neon
        for x in (-6, -2, 2): a.px(x, -16.6, 'hi0', 2.4, 1)
        a.px(-9.6, -24.4, 'ac2', 1.2, 1.2); a.px(4, -26.4, 'ac2', 1.2, 1.2); a.px(13.6, -22.4, 'ac2', 1.2, 1.2)
        a.np(True); a.poly([(-7, -28), (-5, -35.6), (4.6, -36.4), (8.6, -33), (9, -28.6)], 'vi1'); a.poly([(-5, -35.6), (4.6, -36.4), (5.4, -34.6), (-4, -33.6)], 'vi2', f=1)   # torreta
        a.np(True); a.poly([(7.6, -33.6), (24, -34), (24, -31), (7.6, -30.4)], 'ac1'); a.poly([(21.6, -35), (26, -35), (26, -30), (21.6, -30)], 'hi1'); a.px(25, -33.4, 'k', 1, 2)   # cañon
        rombo(a, 1.6, -32, 2.4, 'hi0'); rombo(a, 1.6, -32, 1.5, 'mg2', g=1); a.px(1, -32.8, 'mg3', 1, 1, g=1)                                                         # ojo sensor
        a.np(True); miembro(a, [(-4, -35.6), (-6.4, -41)], [1.1, .9], 'hi1'); a.px(-7.2, -42.4, 'mg2' if i % 2 else 'mg0', 1.6, 1.6, g=1)
    pata_((10, -15.4), (24, 0), 0, 'vi1', 'ac1', False); pata_((-10, -15.4), (-24, 0), .5, 'vi1', 'ac1', False)
