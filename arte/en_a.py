"""enemigos de CARRETERA (zombi, perro, escorpion) y CIUDAD (punk, hinchado, rata)"""
from enbase import *

# ================================================================== zombis (compartido)
ZQ = Q(muslo=5.4, espi=5.0, talon=1.8, torso=7.6, cuello=.4, brazo=4.6, ante=4.6, hN=(-2.6, 1.4), hF=(2.4, 1.6), cN=-1, cF=1.3, pie=(-1.4, 3.2))
ZOMBI_H = ['..hhhh...',
           '.hGGGGGr.',
           '.gGkkGkk.',
           '.gGkyGky.',
           '.gzGGGzG.',
           '..zgtttt.',
           '..zgmmmm.',
           '...zgGtt.',
           '....zz...']
ZP = dict(G='ov3', g='ov2', z='ov1', h='cu0', k='k', y='fu2', t='ti3', m='ro0', r='ro1')
def zpose(t, lean=15, amp=.85):
    p = andar(t, amp, lean + 2 * onda(t, .1))
    p.update(aA=74 + 5 * onda(t, .2), eA=10, aB=62 + 5 * onda(t, .6), eB=14)
    return p
def ztorso(a, T, c, w=1.0):
    a.poly([(-3.2 * w, .8), (-3.6 * w, -3.4), (-4.1 * w, -T + 1.6), (-3.2 * w, -T + .1), (-.8, -T - .6), (1.6, -T - .5), (3.4 * w, -T + .5), (3.9 * w, -T + 2.8), (3.4 * w, -2.6), (3.1 * w, .8)], c)

@EN((-20, -34, 44, 38))
def zombi(a, t, i):
    J = articula(ZQ, zpose(t)); C = J['C']; N = J['N']; T = J['T']
    brazo(a, J, 'B', 'cu0', w=(3, 2.6, 2.2), mano='ov1', c2='ov1', lm=2.4, wm=2.4)
    pierna(a, J, 'B', 'pi0', w=(3.6, 3, 2.4), cb='cu0')
    pierna(a, J, 'A', 'pi1', w=(3.8, 3.2, 2.4), cb='ov2', c2='ov2', alto=1.2)             # pernera rota y pie descalzo
    a.np(True)
    with a.at(C[0], C[1], rot=J['lean']):
        ztorso(a, T, 'cu1')
        a.poly([(3.2, -3), (2.2, -2), (3, -.6), (2, .8), (3.4, 1.2)], 'ov2', f=1)        # jiron: se ve el costado
        a.px(2.2, -3.6, 'ti3', 1.6, .8); a.px(2, -2, 'ti3', 1.4, .8)                       # costillas
        a.poly([(-3.2, .8), (-2, .8), (-2.6, 2.6)], 'cu1', f=1); a.poly([(-.6, .8), (1, .8), (.2, 2.4)], 'cu1', f=1)   # bajo en jirones
        a.poly([(-1.6, -T - .9), (1.9, -T - .8), (2.6, -T + 1.2), (.6, -T + 2.4), (-1.9, -T + .5)], 'cu0', f=1)       # solapa
        a.px(-1.4, -T + 3, 'ac2', 1, 1); a.px(-2.6, -3, 'ac2', 1, 1)                      # tachuelas
    sello(a, ZOMBI_H, N[0] + 1, N[1] + .6, ZP, (4, 8), glow='y')
    brazo(a, J, 'A', 'cu1', w=(3.2, 2.8, 2.3), mano='ov3', c2='ov2', lm=2.6, wm=2.5)
    m = J['mA']; a.px(m[0] + 1.6, m[1] - .2, 'ro1', 1, 1)

# ================================================================== perro rabioso
PERRO_H = ['ee........',
           '.eMM......',
           '.MMMMMM...',
           '.MkrMMMMMn',
           '.mMMMtMtMt',
           '..mmRRRRR.',
           '..mMtMtMM.',
           '...mmMM...']
def can(a, t, P, H, hpal, k=1.0, cola_=None, extra=None, zanc=7.0, alto=10.0, cuerpo=None, gro=(3.2, 2.4, 1.8), anc=(1, 3)):
    """cuadrupedo al galope: cuerpo poligonal con pecho hondo y vientre recogido, 4 patas por IK, cabeza en mapa de pixel. k = escala a lo largo"""
    b = -1.1 * onda(t, .08); e = onda(t, .3)                       # bote y estiramiento
    hf = (6.5 * k + .8 * e, -alto + 1 + b); hh = (-8 * k - .8 * e, -alto + b)
    ph = dict(hA=0, hB=.12, fA=.5, fB=.62)
    def leg(nm, H0, c, dx=0, dy=0):
        fx, fy = paso(t + ph[nm], zanc, 3.6, .42)
        base = (H0[0] + (1.5 if nm[0] == 'f' else -1) + fx + dx, fy + dy)
        if nm[0] == 'f': pata(a, (H0[0] + dx, H0[1] + dy), base, alto * .5, alto * .52, 1, gro, c, garra=(2.2, c))
        else: pata(a, (H0[0] + dx, H0[1] + dy), base, alto * .56, alto * .56, -1 if fy < -1 else 1, (gro[0] + 1.2, gro[1], gro[2]), c, garra=(2.4, c))
    a.np(True); leg('hB', hh, P['o'], 1.6, -.6); leg('fB', hf, P['o'], 1.8, -.6)
    if cola_: a.np(True); cola_(a, (hh[0] - 2.6, hh[1] - 2), b)
    a.np(True); leg('hA', hh, P['b']);
    a.np(True)
    with a.at(0, b):
        a.poly(cuerpo or [(-11, -alto - 2.6), (-4, -alto - 5.2), (5, -alto - 5.6), (9, -alto - 4.2), (11.4, -alto - 1), (9.6, -alto + 2.6), (6, -alto + 4.6), (-3, -alto + 2), (-8, -alto + 3), (-11.4, -alto + .6)], P['b'])
        if extra: extra(a, alto)
    a.np(True); leg('fA', hf, P['b'])
    hd = (11.5 * k + .8 * e, -alto - 3.4 + b + .6 * onda(t, .4))
    a.np(True); a.poly([(7 * k, -alto - 5 + b), (hd[0] + 1, hd[1] - 2.6), (hd[0] + 2, hd[1] + 2.4), (8.6 * k, -alto + 1.4 + b)], P['b'])       # cuello
    sello(a, H, hd[0], hd[1], hpal, anc, glow='rg')
    return hd, b
@EN((-26, -30, 56, 34))
def perro(a, t, i):
    P = dict(b='ma2', o='ma1')
    def rabo(a, p, b): cadena(a, arco(p, -70, 3, 3, 10, 14, t, 2), [1.8, 1.5, 1.2, .8], 'ma1')
    def ex(a, h):
        for k in range(3): a.poly([(3.4 + k * 1.9, -h - 2.6), (4.2 + k * 1.9, -h - 2.6), (3.2 + k * 1.9, -h + 2), (2.4 + k * 1.9, -h + 2)], 'ma1', f=1)     # costillas
        a.poly([(-7, -h - 2), (-4, -h - 3.2), (-2.6, -h - 1), (-5.6, -h)], 'ox3', f=1); a.poly([(-9.6, -h + .4), (-7.6, -h + .2), (-8, -h + 2)], 'ox3', f=1)        # calvas de sarna
        for k in range(4): a.poly([(-3 + k * 2.6, -h - 5.3 - (k == 3) * .2), (-2 + k * 2.6, -h - 6.6), (-1.2 + k * 2.6, -h - 5.3)], 'ma1')                              # lomo erizado
    hd, b = can(a, t, P, PERRO_H, dict(M='ma2', m='ma1', e='cu1', k='k', r='ro2', n='k', t='ti3', R='ro0'), cola_=rabo, extra=ex)
    d = (i % 3); a.px(hd[0] + 5, hd[1] + 4 + d, 'hl2', 1, 1.4 + d * .5)                                                                                         # baba

# ================================================================== escorpion toxico
@EN((-28, -40, 60, 44))
def escorpion(a, t, i):
    b = .5 * onda(t, 0, 2); op = .9 + .9 * onda(t, .2)
    def patas(far):
        for k in range(4):
            hx = 5 - k * 3.1; p = t + (0 if k % 2 == 0 else .5) + (.5 if far else 0); fx, fy = paso(p, 2.6, 2.2)
            H = (hx, -6.2 + b - (1 if far else 0)); F = (hx + (2.6 - k * 2.2) + fx, fy - (3 if far else 0) + (.6 if not far else 0))
            a.np(True); pata_up(a, H, F, 4.6, 7.4, (2, 1.7, 1), 'ma1' if far else 'ma2', garra=None)
    def pinza(x, y, c, c2, k):
        a.np(True); miembro(a, [(x, y), (x + 4.6, y - 3 + k), (x + 7.6, y - .6 + k)], [2.8, 2.6, 2.6], c)
        with a.at(x + 7.4, y - .6 + k):
            a.poly([(-.6, -1.8), (3.6, -3.4 - op), (7.4, -1.4 - op), (4, -.6 - op * .4), (1, 0)], c2); a.poly([(-.6, .2), (4, .4), (7.4, 1 + op * .3), (4, 2.6), (-.4, 2)], c)
            a.poly([(6, -1.6 - op), (7.4, -1.4 - op), (6.4, -.8 - op * .7)], 'ox1', f=1); a.poly([(6, 1.4 + op * .2), (7.4, 1 + op * .3), (6.2, .6)], 'ox1', f=1)
    patas(True); pinza(7, -7.6 + b, 'ma1', 'ma2', -1.4)
    # cola: cinco segmentos que se arquean sobre el lomo y aguijon verde
    pts = arco((-9.4, -6.4 + b), -80, 5, [4.2, 4, 3.8, 3.6, 3.2], -35, 3.2, t)
    a.np(True); miembro(a, pts, [4.4, 4.2, 3.8, 3.4, 3, 2.6], 'ma2')
    for k in range(1, 5): rombo(a, pts[k][0], pts[k][1], 1.5, 'ma1')
    e = pts[-1]; d = (e[0] - pts[-2][0], e[1] - pts[-2][1]); l = math.hypot(*d); d = (d[0] / l, d[1] / l); n = (-d[1], d[0])
    a.np(True); a.poly([(e[0] - n[0] * 2.2, e[1] - n[1] * 2.2), (e[0] + d[0] * 2.4 - n[0] * 2.4, e[1] + d[1] * 2.4 - n[1] * 2.4), (e[0] + d[0] * 4 + n[0] * .4, e[1] + d[1] * 4 + n[1] * .4), (e[0] + n[0] * 2.2, e[1] + n[1] * 2.2)], 'ma3')
    s0 = (e[0] + d[0] * 3.4 + n[0] * .6, e[1] + d[1] * 3.4 + n[1] * .6)
    a.poly([(s0[0] - d[0] * 1.2, s0[1] - d[1] * 1.2), (s0[0] + d[0] * 1.6 + n[0] * 1.4, s0[1] + d[1] * 1.6 + n[1] * 1.4), (s0[0] + n[0] * 5.4 - d[0] * .6, s0[1] + n[1] * 5.4 - d[1] * .6), (s0[0] + n[0] * 1.6 - d[0] * 1.4, s0[1] + n[1] * 1.6 - d[1] * 1.4)], 've2', g=1)
    a.px(s0[0] + n[0] * 5.6 - d[0] * .6 - .5, s0[1] + n[1] * 5.6 - d[1] * .6 + (i % 3) * .9, 've3', 1, 1, g=1)
    # cuerpo de placas
    a.np(True)
    with a.at(0, b):
        for k in range(4):
            xa = 1.6 - k * 2.8; a.np(True); a.poly([(xa, -9.6 + k * .4), (xa - 3.2, -9.2 + k * .5), (xa - 3.2, -3.4 - k * .2), (xa, -3)], 'ma3' if k % 2 == 0 else 'ma2')
        a.np(True); a.poly([(1.2, -10), (7, -9.4), (10.6, -7), (10.2, -4.4), (7.6, -3), (1.2, -2.8)], 'ma3')
        a.px(8.6, -7.6, 'k', 1.2, 1.2); a.px(6.6, -8.2, 'k', 1, 1); a.poly([(9.6, -4.6), (11.6, -4), (9.8, -3)], 'ox1', f=1)
        a.poly([(2, -9.4), (6.4, -9), (5, -7.6), (2.4, -7.8)], 'ti3', f=1)
    patas(False); pinza(7.6, -5 + b, 'ma2', 'ma3', 0)

# ================================================================== punk zombi
PQ = Q(muslo=5.8, espi=5.4, talon=1.8, torso=7.8, cuello=.4, brazo=4.6, ante=4.6, hN=(-2.6, 1.4), hF=(2.4, 1.6), cN=-1, cF=1.3, pie=(-1.4, 3.2))
@EN((-22, -40, 46, 44))
def punk(a, t, i):
    p = andar(t, .95, 11 + onda(t, .1)); p.update(aA=30 + 5 * onda(t, .1, 2), eA=80, aB=ciclo([26, 12, -6, -22, -6, 14], t), eB=24)
    J = articula(PQ, p); C = J['C']; N = J['N']; T = J['T']
    brazo(a, J, 'B', 'ov1', w=(3, 2.6, 2.2), mano='ov1', lm=2.2, wm=2.4)
    pierna(a, J, 'B', 'ac0', w=(3.6, 3, 2.4), cb='hi0', alto=2.8)
    pierna(a, J, 'A', 'ac1', w=(3.8, 3.2, 2.4), cb='hi1', alto=2.8)
    k_ = J['kA']; a.np(False); rombo(a, k_[0] + .4, k_[1], 1.5, 'ov3')                                    # rodilla al aire
    a.np(True)
    with a.at(C[0], C[1], rot=J['lean']):
        ztorso(a, T, 'hi1')
        a.poly([(.4, -T - .4), (2.6, -T + .4), (3.2, -T + 3), (2.6, .6), (1, .6)], 'ov2', f=1)             # chaleco abierto: pecho
        a.px(1.4, -3.8, 'ti3', 1.4, .8); a.px(1.4, -2.2, 'ti3', 1.2, .8)
        for x, y in ((-2.6, -T + 2.4), (-1.2, -T + 1.6), (-2.8, -2.4), (-.6, -1)): a.px(x, y, 'ac2', 1, 1)   # tachuelas
        a.rect(-3.2, -.4, 3.2, .8, 'hi0', f=1); a.px(.8, -.5, 'ac2', 1.3, 1.3)
    sello(a, ZOMBI_H, N[0] + .6, N[1] + .4, dict(ZP, h='ov2', y='ro2', r='ov3'), (4, 8), glow='y')
    hx, hy = N[0] + .6, N[1] - 6.4
    for k in range(5):                                                                                  # cresta
        x = hx - 3.6 + k * 1.8; a.np(True); a.poly([(x - 1.2, hy - .2 + abs(k - 2) * .5), (x - .6 - (2 - k) * .5, hy - 4.6 + abs(k - 2) * .9), (x + 1.2, hy - .2 + abs(k - 2) * .5)], 'mg2' if k % 2 == 0 else 'mg1')
    a.px(N[0] + 4, N[1] - 2.6, 'ac2', 1, 1)
    # bate con clavos al hombro
    m = J['mA']; e = mas(m, 180 - 34 + 4 * onda(t, .1, 2), 13.4)
    a.np(True); miembro(a, [mas(m, -34, 1.6), mix(m, e, .45), e], [1.5, 2.2, 3.2], 'ma2')
    for u, s_ in ((.7, 1), (.84, -1), (.94, 1)): q = mix(m, e, u); a.poly([(q[0] + s_ * 1.2, q[1] - .6), (q[0] + s_ * 3.4, q[1] - 1), (q[0] + s_ * 1.2, q[1] + .6)], 'ac2')
    brazo(a, J, 'A', 'ov2', w=(3.2, 2.8, 2.3), mano='ov3', lm=2.2, wm=2.6)
    s_, e_ = J['sA'], J['eA']; a.np(False); miembro(a, [mix(s_, e_, .7), mix(s_, e_, .9)], 3.4, 'hi0', f=1)   # brazalete

# ================================================================== hinchado
HQ = Q(muslo=4.2, espi=4.0, talon=1.8, torso=12.4, cuello=-.6, brazo=5, ante=4.4, hN=(-6.8, 3), hF=(6.6, 3.2), cN=-2.8, cF=3.2, pie=(-1.6, 3.6))
@EN((-24, -42, 50, 46))
def hinchado(a, t, i):
    p = andar(t, .55, 4); p.update(aA=24 + 6 * onda(t), eA=22, aB=30 - 6 * onda(t), eB=20, x=.9 * onda(t, .25))
    J = articula(HQ, p); C = J['C']; N = J['N']; T = J['T']; j = .7 * onda(t, .1, 2)
    brazo(a, J, 'B', 'ov1', w=(3.6, 3, 2.6), mano='ov1', lm=2.2, wm=2.8)
    pierna(a, J, 'B', 'pi0', w=(5, 4, 3), cb='ov1', alto=1.2); pierna(a, J, 'A', 'pi1', w=(5.4, 4.2, 3.2), cb='ov2', alto=1.2)
    a.np(True)
    with a.at(C[0], C[1], rot=J['lean']):
        # barriga a punto de reventar: masa de facetas planas que cuelga sobre el pantalon
        a.poly([(-6.4, 1.8), (-8, -3), (-8.2, -8), (-6.4, -T + .6), (-2, -T - .8), (3, -T - .6), (6.8, -T + 1.6), (9.6 + j, -6.4), (10.4 + j, -1.6), (8.6 + j * .6, 2.6 + j * .4), (4, 4.2 + j * .4), (-2, 3.6)], 'ov2')
        a.poly([(-7, -T + 1.4), (-2, -T - .2), (2.6, -T), (3.6, -T + 3), (-1, -T + 4.6), (-6.6, -T + 4.2)], 'ti1', f=1)       # camiseta que ya no cierra
        a.poly([(-6.6, -T + 4.2), (-1, -T + 4.6), (-2.2, -T + 6.2), (-4, -T + 5), (-5.6, -T + 6.4)], 'ti1', f=1)
        a.poly([(3, 3.8 + j * .4), (8.4 + j * .6, 2.4 + j * .4), (10 + j, -1.4), (7, .8), (3, 1.6)], 'ov1', f=1)                   # pliegue de sombra
        a.poly([(1, -7), (5.4, -8.4), (8.6 + j, -5), (6, -2.6), (2, -3.4)], 'ov3', f=1)                                          # piel tirante con luz
        for x, y, r in ((4.6 + j * .6, -5.6, 1.5), (7.6 + j, -1.6, 1.3), (1.6, -1.6, 1.2), (-4, -2.4, 1.3), (-1.4, 2, 1.1), (6, 1.8 + j * .4, 1)):   # pustulas
            rombo(a, x, y, r + .7, 've1'); rombo(a, x, y, r, 've3', g=1)
        a.line([(-6, -5.6), (-1.6, -4.4)], .9, 'ro1', f=1, cap=False)
        for k in range(3): a.px(-5.4 + k * 1.6, -6.2 + k * .44, 'ti3', .8, 1.8)                                                  # costura que revienta
    sello(a, ZOMBI_H, N[0] + 1, N[1] + 2.4, dict(ZP, h='ov2', r='ov3'), (4, 8), glow='y')
    brazo(a, J, 'A', 'ov2', w=(4, 3.4, 2.8), mano='ov3', lm=2.4, wm=3)

# ================================================================== rata mutante
RATA_H = ['.EE......',
          'EpE......',
          '.GGGGG...',
          '.GGyGGGGn',
          '.gGGGGGtt',
          '..ggGGG..']
@EN((-30, -22, 58, 26))
def rata(a, t, i):
    with a.at(sc=1.12):
        b = -.6 * onda(t, .1, 2)
        def leg(ph, hx, c, dy=0):
            fx, fy = paso(t + ph, 3.4, 1.8, .45); a.np(True); pata(a, (hx, -4.4 + b + dy), (hx + .6 + fx, fy + dy), 2.6, 2.6, 1 if hx > 0 else -1, (2.4, 1.8, 1.4), c, garra=(1.6, 'ro3'))
        leg(.5, -4.4, 'pi1', -.5); leg(0, 4.6, 'pi1', -.5)
        a.np(True); cadena(a, arco((-7, -4.4 + b), -84, 5, 2.8, [8, -14, -10, 12, 16][i % 5] * .0 + 6 * onda(t, .2), 16, t, 1), [2, 1.7, 1.4, 1.2, 1, .7], 'ro3')
        leg(0, -4, 'pi2');
        a.np(True); a.poly([(-7.6, -3.4 + b), (-7, -7.4 + b), (-2.6, -9.6 + b), (3, -9 + b), (6.4, -7 + b), (7.4, -3.6 + b), (3, -1.8 + b), (-4, -1.6 + b)], 'pi2')
        puas(a, [(-6.6, -7.6 + b), (-3.4, -9.4 + b), (-.2, -9.6 + b), (3, -9.2 + b)], 1.4, 'pi1', 1.1, lado=-1)
        a.poly([(-5, -3.6 + b), (2, -3.4 + b), (2, -2 + b), (-4, -1.8 + b)], 'pi1', f=1)
        leg(.5, 4.2, 'pi2')
        sello(a, RATA_H, 7.4, -6.2 + b, dict(G='pi2', g='pi1', E='pi1', p='ro3', y='or2', n='ro3', t='ti3'), (1, 3), glow='y')
        a.px(15.4, -5.6 + b, 'hl2', 1.6, .8); a.px(15, -4 + b, 'hl2', 1.4, .8)
