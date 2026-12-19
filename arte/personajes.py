"""PERSONAJES jugables -> c_<id>_idle (4), c_<id>_run (6). Dibujo 2D a pixel sobre cuerpo.py/pix.py; sin arma (la pone el motor).
Cada personaje: proporciones (Q), cabeza en mapa de pixel a mano (cara 3/4 con ceja, ojo con blanco e iris, nariz, boca, mandibula)
y ropa por poligonos en el marco del torso. Nada de esferas.          Uso: python arte/personajes.py [filtro]"""
import math
from pix import Art, guardar, want, sin, cos, pi, tau
from cuerpo import *

WIN = (-28, -48, 56, 54)
PIEL = dict(S='ti3', s='ti2', z='ti1', d='ti0', n='ox3', W='hl3', i='k', e='ti0', m='ti1')
TOST = dict(S='ma3', s='ma2', z='ma1', d='ma0', n='ma2', W='hl3', i='k', e='cu0', m='ma1', T='ti3')
REG = []
def PJ(**k):
    def deco(fn): REG.append((fn, k)); return fn
    return deco
def cola(a, p0, pts, ws, c, f=0):
    miembro(a, [p0] + [sm(p0, q) for q in pts], ws, c, f)
def tronco(a, T, c, sh=(4.9, 4.6), wa=(4.1, 4.0), hi=(3.6, 3.6), f=0, pecho=0):
    """torso en 3/4 (marco del torso: origen cadera, -y arriba): cadera, cintura, pecho, hombros y arranque del cuello"""
    a.poly([(-hi[0], 1), (-wa[0], -3.8), (-sh[0], -T + 2), (-sh[0] + .9, -T + .2), (-1.2, -T - .8), (1.8, -T - .6), (sh[1] - .8, -T + .4), (sh[1] + pecho, -T + 3.2), (wa[1], -3.4), (hi[1], 1)], c, f)
def ondas(t, run): return [onda(t, -.13 * j, 2 if run else 1) for j in range(5)]
def falda(a, J, c, c0, largo=1.0, vuelo=0, back=3.6, front=3.4):
    """falda/tunica de la cintura al bajo: sigue a las piernas y se abre al correr"""
    C = J['C']; xs = [J['tA'][0], J['tB'][0], J['kA'][0], J['kB'][0]]; yb = lerp(C[1], -1.6, largo)
    x0 = min(min(xs) - 2.2, C[0] - back - 1) - vuelo; x1 = max(max(xs) + 2.4, C[0] + front + .6)
    a.poly([(C[0] - back, C[1] - .6), (C[0] + front, C[1] - .6), (x1, yb - .4), (lerp(x0, x1, .55), yb + .5), (x0, yb - .2 - vuelo * .3)], c)
    a.poly([(C[0] - back + 1.6, C[1] + 1.4), (C[0] - back + 2.6, C[1] + 1.4), (lerp(x0, x1, .3), yb - .8), (lerp(x0, x1, .18), yb - .8)], c0, f=1)       # pliegues
    a.poly([(C[0] + .6, C[1] + 2), (C[0] + 1.6, C[1] + 2), (lerp(x0, x1, .72), yb - .8), (lerp(x0, x1, .62), yb - .6)], c0, f=1)
def junta(a, p, w, c):
    a.poly([(p[0] - w, p[1]), (p[0], p[1] - w), (p[0] + w, p[1]), (p[0], p[1] + w)], c, f=1)

# ------------------------------------------------------------------ KAI: samurai de carretera
KAI_Q = Q(muslo=7.0, espi=6.6, torso=9.6, cuello=1.0, hN=(-3.0, 1.8), hF=(3.1, 2.0))
KAI_H = ['...HH.H...',
         '.hHHHHHHH.',
         '.hHHggHHHH',
         '.hbBBBBBBw',
         'hHHgSSSSSS',
         'hHHsSeeSSe',
         'hHhnSWiSWi',
         '.hhsSSSSsSS',
         '.hhzsSSmmS',
         '..hzzsSSSS',
         '...hzzzs..']
KAI_P = dict(PIEL, h='hi0', H='hi1', g='hi2', b='hl1', B='hl2', w='hl3')
@PJ()
def kai(a, J, t, run):
    N = J['N']; C = J['C']; T = J['T']; w = ondas(t, run)
    r0 = sm(N, (-4.4, -3.6)); k0 = sm(N, (-5, -6.6))
    if run:
        co = [(-3, .6 + .6 * w[1]), (-6, 2.2 + 1.1 * w[2]), (-8.6, 4.4 + 1.4 * w[3])]
        c1 = [(-3, -1.2 + .8 * w[1]), (-5.6, -1.6 + 1.2 * w[2])]; c2 = [(-2.6, .4 + .8 * w[2]), (-4.6, 1.6 + 1.2 * w[3])]
    else:
        co = [(-2, 2.2), (-2.8, 5.2 + .3 * w[1]), (-2.2, 8 + .5 * w[2])]
        c1 = [(-2.4, .8), (-3.6, 2.8 + .5 * w[1])]; c2 = [(-1.4, 1.8), (-1.8, 4 + .5 * w[2])]
    a.np(False); cola(a, r0, co, [2.6, 3, 2.4, 1.2], 'hi1', f=1)                                    # coleta
    a.np(True); cola(a, k0, c2, [1.4, 1.4, 1], 'hl1', f=1); cola(a, k0, c1, [1.4, 1.6, 1.1], 'hl2', f=1)   # cintas de la bandana
    brazo(a, J, 'B', 'ro0', mano='ti1', w=(3.4, 3, 2.5)); pierna(a, J, 'B', 'ac0', cb='cu0')
    pierna(a, J, 'A', 'ac1', cb='cu1')
    a.np(True)
    with a.at(C[0], C[1], rot=J['lean']):
        tronco(a, T, 'ro1')
        a.poly([(-4.6, -T + 2.2), (-3.8, -T + .4), (-1, -T - .5), (-.4, -T + 1.6), (-2.6, -T + 3.2)], 'ro2', f=1)   # hombrera con luz
        a.poly([(-1.9, -T - 1.3), (2.2, -T - 1.2), (3, -T + .6), (-2, -T + .3)], 'ro0', f=1)        # cuello alzado
        a.poly([(2.2, -T + .6), (3, -T + .6), (2.9, .2), (2.2, .2)], 'ro0', f=1)                    # cremallera
        a.poly([(3.2, -3.6), (4.2, -3.4), (3.7, .8), (3.1, .8)], 'ro0', f=1)                        # costado en sombra
        a.rect(-3.7, -.2, 3.7, 1.2, 'hi0', f=1); a.px(1.4, -.2, 'or2', 1.4, 1.4)                    # cinturon y hebilla
    sello(a, KAI_H, N[0], N[1], KAI_P, (5, 10))
    brazo(a, J, 'A', 'ro1', mano='ti2', w=(3.7, 3.2, 2.6))
    e_, m_ = J['eA'], J['mA']; a.np(False); miembro(a, [mix(e_, m_, .72), mix(e_, m_, 1.02)], 2.9, 'ro0', f=1)   # puño de la manga

# ------------------------------------------------------------------ VERA: mercenaria de gabardina
VERA_Q = Q(muslo=7.2, espi=6.8, torso=9.2, cuello=1.0, hN=(-2.7, 1.7), hF=(2.8, 1.9))
VERA_H = ['...yYYYY..',
          '.yYYLLYYY.',
          '.yYYYYLYYY',
          'yYYYYYYYSS',
          'yYYYYSSSSS',
          'yYYkkAAkAA',
          'yYynSAcSAc',
          '.yysSSSSsS',
          '.yyzsSSmm.',
          '..yzzsSS..',
          '...zzzs...']
VERA_P = dict(PIEL, Y='or2', y='or1', L='or3', k='hi0', A='hi1', c='ac2', m='ox2')
@PJ()
def vera(a, J, t, run):
    N = J['N']; C = J['C']; T = J['T']; w = ondas(t, run); v = 3.4 if run else 0
    # faldon trasero de la gabardina
    a.np(True); a.poly([(C[0] - 3.4, C[1] - 1), (C[0] + 1, C[1] - 1), (C[0] + .6 - v * .4, C[1] + 7.6), (C[0] - 3.2 - v, C[1] + 8.4 + w[2] - v * .5), (C[0] - 5.2 - v * 1.2, C[1] + 6.6 + 1.2 * w[3] - v * .6)], 'ov1')
    brazo(a, J, 'B', 'ov1', mano='cu0', w=(3.2, 2.8, 2.4)); pierna(a, J, 'B', 'pi0', w=(3.8, 3.1, 2.4), cb='cu0', alto=3.6)
    pierna(a, J, 'A', 'pi1', w=(4, 3.2, 2.5), cb='cu1', alto=3.6)
    # faldon delantero sobre el muslo
    k = J['kA']; a.np(True); a.poly([(C[0] - 3.5, C[1]), (C[0] + 2.2, C[1]), (k[0] + 1.6, k[1] - .6), (k[0] - 2.6 - v * .3, k[1] + .4)], 'ov2')
    a.np(True)
    with a.at(C[0], C[1], rot=J['lean']):
        tronco(a, T, 'ov2', sh=(4.4, 4.3), wa=(3.3, 3.4), hi=(3.6, 3.5), pecho=.5)
        a.poly([(-.4, -T - .6), (2.4, -T - .4), (2.9, -T + 2.6), (1.4, -T + 4.4)], 'hl2', f=1)        # camiseta
        a.poly([(-1.8, -T - 1), (-.2, -T - .8), (1.6, -T + 4.6), (.4, -T + 3)], 'ov1', f=1)            # solapa
        a.poly([(2.4, -T - .4), (3.4, -T + .8), (3, -T + 3)], 'ov1', f=1)
        a.rect(-3.6, -1.6, 3.7, -.4, 'cu1', f=1); a.px(1.6, -1.7, 'or2', 1.3, 1.4)                     # cinturon
        a.px(-1.2, -T + 4.6, 'ov1', 1, 1); a.px(-1.2, -T + 6.2, 'ov1', 1, 1)                           # botones
    sello(a, VERA_H, N[0], N[1], VERA_P, (5, 10))
    brazo(a, J, 'A', 'ov2', mano='cu1', w=(3.4, 3, 2.5))

# ------------------------------------------------------------------ BRUNO: herrero demoledor
BRUNO_Q = Q(muslo=6.4, espi=6.0, torso=10.2, cuello=.4, brazo=6.4, ante=5.8, hN=(-4.4, 2.2), hF=(4.4, 2.4), cN=-1.7, cF=2.1, pie=(-2, 4.4))
BRUNO_H = ['...oOOOo..',
           '..oOOqOOo.',
           '.oOOOSSSSS',
           '.oOsSSSSSS',
           '.oOsSeeSee',
           '.oOnSWiSWi',
           '.oosSSSSsSS',
           '.oOOOqOOOOO',
           '.oOOOOmmOO',
           '..oOqOOOOO',
           '...oOOOOO.',
           '....oOOo..']
BRUNO_P = dict(PIEL, O='ox2', o='ox1', q='ox3', e='ox0', m='ox0')
@PJ(amp=.86, lean=9)
def bruno(a, J, t, run):
    N = J['N']; C = J['C']; T = J['T']
    brazo(a, J, 'B', 'ti1', mano='ti1', w=(5, 4.4, 3.6), c2='cu0', lm=3, wm=3.4); pierna(a, J, 'B', 'pi0', w=(5, 4.2, 3.2), cb='hi0', alto=3)
    pierna(a, J, 'A', 'pi1', w=(5.4, 4.4, 3.4), cb='hi1', alto=3)
    a.np(True)
    with a.at(C[0], C[1], rot=J['lean']):
        tronco(a, T, 'pi1', sh=(6.4, 6.2), wa=(5.4, 5.4), hi=(4.8, 4.8))
        a.poly([(-2.6, -T + 1.4), (4.4, -T + 1.6), (5.8, -T + 4), (5.2, 1), (-3.4, 1)], 'cu2')          # peto del delantal
        a.poly([(-3.4, -T - .2), (-2, -T - .4), (-1.6, -T + 1.6), (-2.8, -T + 1.6)], 'cu1', f=1); a.poly([(2.6, -T - .2), (3.8, -T + .2), (4.4, -T + 1.8), (3, -T + 1.6)], 'cu1', f=1)   # tirantes
        a.rect(-5, -1.4, 5.2, 0, 'cu0', f=1); a.px(2, -1.6, 'ac2', 1.6, 1.8)                             # cinturon
        a.px(-1.4, -T + 4, 'cu1', 3, 1); a.px(1, -4.6, 'cu1', 1.6, 1.6)                                    # costura y quemadura
    # faldon del delantal sobre los muslos
    k = J['kA']; a.np(True); a.poly([(C[0] - 3.6, C[1] - .2), (C[0] + 5, C[1] - .2), (max(k[0], J['kB'][0]) + 3, k[1] + .6), (min(k[0], J['kB'][0]) - 2, k[1] + 1.4)], 'cu2')
    a.poly([(C[0] + 2.4, C[1] + 1), (C[0] + 4.6, C[1] + 1), (C[0] + 4.4, C[1] + 3.6), (C[0] + 2.6, C[1] + 3.6)], 'cu1', f=1)   # bolsillo
    sello(a, BRUNO_H, N[0], N[1], BRUNO_P, (5, 10))
    brazo(a, J, 'A', 'ti2', mano='ti2', w=(5.6, 5, 4), c2='cu1', lm=3.2, wm=3.8)
    s_, e_ = J['sA'], J['eA']; a.np(False); miembro(a, [mix(s_, e_, -.1), mix(s_, e_, .25)], 5.8, 'pi1', f=1)       # manga corta

# ------------------------------------------------------------------ LUNA: cazadora nocturna
LUNA_Q = Q(muslo=7.2, espi=6.8, torso=9.0, cuello=1.0, hN=(-2.6, 1.7), hF=(2.7, 1.9))
LUNA_H = ['...vVVVv..',
          '..vVUUVVv.',
          '.vVUVVVVVv',
          '.vVVVVVVVVV',
          'vVVvwWWWwS',
          'vVVvWeeSSe',
          'vVvvwWiSWi',
          '.VvvwSSSsS',
          '.VVvzsSmm.',
          '..VvzzsSS.',
          '...vvzzs..']
LUNA_P = dict(PIEL, V='vi1', v='vi0', U='vi2', w='hl1', m='mg1', e='ac0', i='vi0')
@PJ()
def luna(a, J, t, run):
    N = J['N']; C = J['C']; T = J['T']; w = ondas(t, run); v = 3.6 if run else 0
    S0 = J['tor'](-1, -T + .4)
    # capa corta al viento y carcaj
    a.np(True); a.poly([sm(S0, (-3, -1)), sm(S0, (2, -1.4)), sm(S0, (1.2 - v * .3, 8.4)), sm(S0, (-3.4 - v, 11 + w[2] - v * .7)), sm(S0, (-6.4 - v * 1.3, 9 + 1.3 * w[3] - v * .9)), sm(S0, (-5.4 - v * .5, 3))], 'vi0')
    a.np(True); q0 = J['tor'](-3.6, -T + 1); miembro(a, [sm(q0, (1.4, 5)), sm(q0, (-1.6, -2.6))], [2.6, 3], 'cu1')
    for dx in (-2.6, -1.4): a.px(q0[0] + dx, q0[1] - 4.8, 'ac2', 1, 2.4)
    a.np(False); cola(a, sm(N, (-4.6, -7.6)), [(-3.2, .6 + (w[1] if run else 2))], [3, .8], 'vi1', f=1)                # pico de la capucha
    brazo(a, J, 'B', 'hi0', mano='cu0', w=(3, 2.6, 2.3)); pierna(a, J, 'B', 'pi0', w=(3.7, 3, 2.4), cb='cu0', alto=4.4)
    pierna(a, J, 'A', 'pi1', w=(3.9, 3.1, 2.5), cb='cu1', alto=4.4)
    a.np(True)
    with a.at(C[0], C[1], rot=J['lean']):
        tronco(a, T, 'hi1', sh=(4.2, 4.1), wa=(3.1, 3.2), hi=(3.5, 3.4), pecho=.5)
        a.rect(-3.3, -.9, 3.4, .3, 'cu1', f=1); a.px(1.4, -1, 'ac2', 1.2, 1.4)
        a.poly([(1.2, -T + 3), (2.2, -T + 3), (2, -1), (1.2, -1)], 'vi1', f=1)                         # cordones del corpiño
        a.poly([(-4.9, -T + 3.4), (-4.4, -T), (-1.4, -T - 1.2), (2.2, -T - 1), (4.6, -T + .6), (4.9, -T + 2.8), (2, -T + 2.2), (-1.8, -T + 3.6)], 'vi1')   # esclavina
        a.px(1.6, -T + .2, 'or2', 1.2, 1.2)                                                                  # broche
    sello(a, LUNA_H, N[0], N[1], LUNA_P, (5, 10))
    brazo(a, J, 'A', 'hi1', mano='ti2', w=(3.2, 2.8, 2.4), c2='cu1')

# ------------------------------------------------------------------ REX: piloto kamikaze
REX_Q = Q(muslo=7.0, espi=6.6, torso=9.6, cuello=.6, hN=(-3.0, 1.8), hF=(3.1, 2.0))
REX_H = ['...wWWWW..',
         '..wWxrWWWW',
         '.wWWxrWWWW',
         '.wWkkkkkkkk',
         'wWWkCCCCCCC',
         'wWWkCgCCCCd',
         'wWWkdCCCCdd',
         '.wWWkSSSsSS',
         '.wwWzsSmmS',
         '..wwwzsSSS',
         '...wzzzs..']
REX_P = dict(PIEL, W='hl2', w='hl1', x='hl3', r='fu1', k='hi0', C='ci1', g='ci3', d='ci0')
@PJ()
def rex(a, J, t, run):
    N = J['N']; C = J['C']; T = J['T']
    brazo(a, J, 'B', 'fu0', mano='hi0', w=(3.4, 3, 2.5)); pierna(a, J, 'B', 'fu0', cb='hi0', alto=3.4)
    pierna(a, J, 'A', 'fu1', cb='hi1', alto=3.4)
    h_, k_ = J['hA'], J['kA']; a.np(False); miembro(a, [mix(h_, k_, .1), mix(h_, k_, .9)], 1, 'hl2', f=1)       # franja lateral
    a.np(True)
    with a.at(C[0], C[1], rot=J['lean']):
        tronco(a, T, 'fu1')
        a.poly([(-1.9, -T - 1.2), (2.2, -T - 1.1), (2.8, -T + .4), (-2, -T + .2)], 'hl1', f=1)       # cuello
        a.poly([(1.8, -T + .4), (2.5, -T + .4), (2.4, .2), (1.8, .2)], 'fu0', f=1)                    # cremallera
        a.poly([(-4.2, -T + 2.4), (-2.4, -T + 3.4), (-2.6, -4), (-4, -4)], 'hl2', f=1)                # franja del costado
        a.rect(-3.7, -.4, 3.7, 1, 'hi1', f=1); a.px(1.2, -.5, 'ac2', 1.4, 1.5)                         # arnes
        a.px(-.6, -T + 2.6, 'ci2', 2, 1.6)                                                               # parche
    sello(a, REX_H, N[0], N[1], REX_P, (5, 10))
    brazo(a, J, 'A', 'fu1', mano='hi1', w=(3.7, 3.2, 2.6))
    s_, e_ = J['sA'], J['eA']; a.np(False); miembro(a, [mix(s_, e_, .3), mix(s_, e_, .52)], 3.9, 'hl2', f=1)

# ------------------------------------------------------------------ NOVA: ingeniera
NOVA_Q = Q(muslo=7.1, espi=6.7, torso=9.0, cuello=1.0, hN=(-2.6, 1.7), hF=(2.7, 1.9))
NOVA_H = ['...pPPPP..',
          '.pPPLLPPP.',
          '.pPPPPLPPP',
          'pPPPPPPPSS',
          'pPPPPSSSSS',
          'pPkkkGGGGGG',
          'pPpnkGccccG',
          '.ppsSSSSsS',
          '.pPzsSSmm.',
          '.pPzzsSS..',
          '.pp.zzzs..']
NOVA_P = dict(PIEL, P='mg2', p='mg1', L='mg3', k='hi0', G='hi1', c='ci3', m='ro3')
@PJ()
def nova(a, J, t, run):
    N = J['N']; C = J['C']; T = J['T']; w = ondas(t, run)
    r0 = sm(N, (-4.6, -2.6))
    co = [(-2.8, 1 + .6 * w[1]), (-5.6, 3 + 1.1 * w[2]), (-7.6, 6 + 1.4 * w[3])] if run else [(-1.6, 3), (-2.2, 6.4 + .3 * w[1]), (-1.6, 9.6 + .5 * w[2])]
    a.np(False); cola(a, r0, co, [3.4, 3.6, 2.8, 1.2], 'mg1', f=1); cola(a, sm(r0, (.6, -.6)), [sm(q, (.6, -.6)) for q in co[:2]], [1.2, 1.2, .9], 'mg2', f=1)
    # mochila tecnologica
    a.np(True); b0 = J['tor'](-4.2, -T + 1.2)
    with a.at(b0[0], b0[1], rot=J['lean']):
        a.poly([(-3.6, -.6), (.6, -1), (.8, 6.6), (-3, 7), (-4.2, 5), (-4.4, 1)], 'hi1'); a.rect(-3.4, 1, -1.2, 2.4, 'ci3', g=1); a.rect(-3.4, 3.6, -1.2, 4.4, 'ci1', f=1)
        a.rect(-2.6, -5, -1.8, -.8, 'hi2'); a.px(-2.9, -6.2, 'ro2', 1.4, 1.4)                          # antena
    brazo(a, J, 'B', 'ci0', mano='hl1', w=(3, 2.6, 2.3)); pierna(a, J, 'B', 'ci0', w=(3.7, 3, 2.4), cb='hl1', alto=3.2)
    pierna(a, J, 'A', 'ci1', w=(3.9, 3.1, 2.5), cb='hl2', alto=3.2)
    a.np(True)
    with a.at(C[0], C[1], rot=J['lean']):
        tronco(a, T, 'ci1', sh=(4.2, 4.1), wa=(3.1, 3.2), hi=(3.5, 3.4), pecho=.5)
        a.poly([(-1.8, -T - 1.1), (2.1, -T - 1), (2.7, -T + .5), (-1.9, -T + .3)], 'hl2', f=1)
        a.poly([(1.6, -T + .5), (2.4, -T + .5), (2.2, .2), (1.6, .2)], 'hl2', f=1)                      # franja central
        a.rect(-3.4, -.6, 3.5, .6, 'hi1', f=1); a.px(1.2, -.7, 'or2', 1.3, 1.4)
        a.poly([(-4, -T + 2.4), (-2.6, -T + 3), (-2.8, -3.6), (-3.6, -3.6)], 'ci0', f=1)                # correa de la mochila
    sello(a, NOVA_H, N[0], N[1], NOVA_P, (5, 10), glow='c')
    brazo(a, J, 'A', 'ci1', mano='hl2', w=(3.2, 2.8, 2.4))
    s_, e_ = J['sA'], J['eA']; a.np(False); miembro(a, [mix(s_, e_, .3), mix(s_, e_, .5)], 3.4, 'hl2', f=1)

# ------------------------------------------------------------------ FANG: monje del filo
FANG_Q = Q(muslo=7.0, espi=6.6, torso=9.4, cuello=1.0, hN=(-3.0, 1.8), hF=(3.0, 2.0))
FANG_H = ['...SSSSS..',
          '..SSTTSSS.',
          '.sSSTSSSSS',
          '.sSSSSSSrS',
          'ssSSSSSSSS',
          'ssSsSeeSSe',
          '.snzSWiSWi',
          '.ssSSSSSsSS',
          '.szzsSSmmS',
          '..zzzsSSSS',
          '...zzzzs..']
FANG_P = dict(PIEL, T='or3', r='ro2', e='cu0')
@PJ(lean=13)
def fang(a, J, t, run):
    N = J['N']; C = J['C']; T = J['T']; w = ondas(t, run); v = 2.6 if run else 0
    brazo(a, J, 'B', 'fu0', mano='ti1', w=(3.8, 3.4, 2.8)); pierna(a, J, 'B', 'ti1', w=(3.4, 2.8, 2.3), cb='cu0', alto=1.2)
    pierna(a, J, 'A', 'ti2', w=(3.6, 3, 2.4), cb='cu1', alto=1.2)
    a.np(True); falda(a, J, 'or2', 'or1', largo=.62, vuelo=v + .6 * w[2])
    a.np(True)
    with a.at(C[0], C[1], rot=J['lean']):
        tronco(a, T, 'or2')
        a.poly([(1, -T - .7), (3.6, -T + .2), (4.6, -T + 3), (4.2, -3), (3.9, .6), (-3.6, .8), (-4.1, -3.6), (-2.6, -4.6)], 'fu1')                    # kasaya naranja en bandolera (hombro lejano a cadera)
        a.poly([(1, -T - .7), (2, -T - .3), (-3, -3.4), (-4.1, -3.6), (-2.6, -4.6)], 'fu0', f=1)                                                    # borde
        a.rect(-3.8, -.8, 3.8, .6, 'ro1', f=1)                                                                                                    # fajin
        for k_ in range(5): a.px(-.8 + k_ * .9, -T + 2.8 - abs(k_ - 2) * .5, 'ma0' if k_ % 2 == 0 else 'ma1', .9, 1)                             # collar de cuentas
        a.px(.8, -T + 4, 'or3', 1.2, 1.2)
    a.np(True); cola(a, J['tor'](-3.2, .2), [(-1.6 - v, 3 + .5 * w[2]), (-2 - v * 1.6, 6.4 + w[3] - v * .6)], [2.2, 2, 1.2], 'ro1')                 # cabo del fajin
    sello(a, FANG_H, N[0], N[1], FANG_P, (5, 10))
    brazo(a, J, 'A', 'ti2', mano='ti2', w=(3.6, 3.1, 2.6), c2='ti2')
    m_, e_ = J['mA'], J['eA']; a.np(False); miembro(a, [mix(e_, m_, .62), mix(e_, m_, .92)], 3, 'cu1', f=1)                                       # venda de la muñeca

# ------------------------------------------------------------------ DAHLIA: bruja de la tormenta
DAHLIA_Q = Q(muslo=7.2, espi=6.8, torso=9.0, cuello=1.0, hN=(-2.6, 1.7), hF=(2.7, 1.9))
DAHLIA_H = ['..........',
            '..........',
            '..hHHHHHH.',
            '.hHHHHHHHH',
            'hHHHHSSSSS',
            'hHHhSeeSSe',
            'hHHhSgiSgi',
            'hHHhsSSSsS',
            'hHHHzsSmm.',
            'hHHHhzsSS.',
            'hHHh.zzs..']
DAHLIA_P = dict(PIEL, H='hi1', h='hi0', g='ci3', i='ci1', m='mg1', e='hi0')
@PJ()
def dahlia(a, J, t, run):
    N = J['N']; C = J['C']; T = J['T']; w = ondas(t, run); v = 3 if run else 0
    r0 = sm(N, (-4.4, -1))
    co = [(-2.6 - v * .4, 2.4 + .6 * w[1]), (-4.4 - v, 5.6 + w[2] - v * .4), (-5.4 - v * 1.5, 9 + 1.3 * w[3] - v)] if run else [(-1, 3.4), (-1.6, 7 + .3 * w[1]), (-1.2, 10.4 + .5 * w[2])]
    a.np(False); cola(a, r0, co, [4, 4.4, 3.4, 1.4], 'hi0', f=1); cola(a, sm(r0, (.8, -.4)), [sm(q, (.8, -.4)) for q in co[:2]], [1.2, 1.2, .9], 'hi1', f=1)   # melena
    brazo(a, J, 'B', 'vi0', mano='ti1', w=(3, 2.6, 2.6)); pierna(a, J, 'B', 'hi0', w=(3.2, 2.6, 2.2), cb='hi0', alto=2)
    pierna(a, J, 'A', 'hi1', w=(3.4, 2.8, 2.3), cb='hi1', alto=2)
    a.np(True); falda(a, J, 'vi0', 'hi0', largo=.86, vuelo=v + .7 * w[2], back=3.4, front=3.3)
    a.np(True)
    with a.at(C[0], C[1], rot=J['lean']):
        tronco(a, T, 'vi0', sh=(4.2, 4.1), wa=(3, 3.1), hi=(3.5, 3.4), pecho=.5)
        a.poly([(-.6, -T - .4), (2.4, -T - .2), (1.2, -T + 2.8)], 'ti2', f=1)                           # escote
        a.rect(-3.2, -1.6, 3.3, .2, 'hi1', f=1); a.px(1.2, -1.4, 'ci3', 1.4, 1.4, g=1)                 # corse y gema
        a.poly([(-4.3, -T + 2), (-3.4, -T + .2), (-1.2, -T - .8), (-1, -T + .6), (-3, -T + 3.2)], 'vi1', f=1)   # hombrera
    sello(a, DAHLIA_H, N[0], N[1], DAHLIA_P, (5, 10), glow='g')
    # sombrero de bruja: ala angulosa y cono doblado hacia atras
    hx, hy = N[0], N[1] - 7; b = .8 * w[1] if run else .3 * w[1]
    a.np(True); a.poly([(hx - 7.4, hy + .6), (hx - 4, hy - 1.4), (hx + 4.4, hy - 1.6), (hx + 8, hy + .2), (hx + 5, hy + 1.6), (hx - 4.4, hy + 1.8)], 'ci0')
    a.np(True); a.poly([(hx - 3.8, hy - 1), (hx - 2.4, hy - 6), (hx - 4 - b, hy - 9.4), (hx - 7.6 - 1.6 * b, hy - 10.6 + b), (hx - 3.4 - b, hy - 11.4), (hx + .6, hy - 8.4), (hx + 3.8, hy - 1.2)], 'ci0')
    a.poly([(hx - 3.7, hy - 2.6), (hx + 3.7, hy - 2.8), (hx + 3.9, hy - 1.2), (hx - 3.9, hy - 1)], 'or2', f=1); a.px(hx + .6, hy - 3, 'or3', 1.6, 1.8)   # cinta y hebilla
    brazo(a, J, 'A', 'vi0', mano='ti2', w=(3.1, 2.7, 3))
    m_ = J['mA']; e_ = J['eA']; a.np(False); miembro(a, [mix(e_, m_, .8), mix(e_, m_, 1.0)], 3.4, 'vi1', f=1)

# ------------------------------------------------------------------ OSO: artillero pesado
OSO_Q = Q(muslo=7.2, espi=6.8, torso=11.0, cuello=.2, brazo=6.8, ante=6.0, hN=(-4.8, 2.4), hF=(4.8, 2.6), cN=-1.9, cF=2.3, pie=(-2.2, 4.8))
OSO_H = ['...oOOOO..',
         '.oOOQQOOOO',
         '.oOOOOOOOOO',
         'oooooooooooo',
         '.oOsSSSSSSS',
         '.oOssSeeSee',
         '.onzSWiSWi',
         '.oszSSSSsSS',
         '.ozzzsSmmccf',
         '..zzzzsSSS',
         '...zzzzzs.']
OSO_P = dict(TOST, O='ov2', o='ov1', Q='ov3', c='ma1', f='fu2')
@PJ(amp=.82, lean=8)
def oso(a, J, t, run):
    N = J['N']; C = J['C']; T = J['T']
    brazo(a, J, 'B', 'ma1', mano='ma1', w=(5.4, 4.8, 3.8), lm=3, wm=3.6, c2='ma1'); pierna(a, J, 'B', 'ov1', w=(5.4, 4.4, 3.4), cb='hi0', alto=3.4)
    pierna(a, J, 'A', 'ov2', w=(5.8, 4.6, 3.6), cb='hi1', alto=3.4)
    k_, h_ = J['kA'], J['hA']; a.np(False); a.px(mix(h_, k_, .5)[0] - 1.6, mix(h_, k_, .5)[1] - 1, 'ov1', 2.4, 1.6); a.px(mix(h_, k_, .9)[0] + .2, mix(h_, k_, .9)[1], 'ov1', 1.8, 1.4)   # camuflaje
    a.np(True)
    with a.at(C[0], C[1], rot=J['lean']):
        tronco(a, T, 'ov1', sh=(7, 6.8), wa=(6, 6), hi=(5.2, 5.2))
        a.poly([(-5.6, -T + 1), (-3.6, -T + .2), (5.6, -2.2), (5.2, -.2), (-6.4, -T + 3)], 'or1', f=1)        # cananas cruzadas
        a.poly([(5.4, -T + 1.6), (3.6, -T + .4), (-5.6, -2.4), (-5.4, -.4), (6.2, -T + 3.4)], 'or1', f=1)
        for k in range(6): a.px(-4.6 + k * 1.8, -T + 1.6 + k * 1.34, 'or2', .9, 1.6); a.px(4 - k * 1.8, -T + 1.8 + k * 1.34, 'or3' if k == 1 else 'or2', .9, 1.6)
        a.rect(-5.4, -.6, 5.5, 1, 'hi0', f=1); a.px(1.6, -.8, 'ac2', 1.8, 1.8)
    sello(a, OSO_H, N[0], N[1], OSO_P, (5, 10), glow='f')
    brazo(a, J, 'A', 'ma2', mano='ma2', w=(6, 5.2, 4.2), lm=3.2, wm=4, c2='ma2')
    s_, e_ = J['sA'], J['eA']; a.np(False); miembro(a, [mix(s_, e_, -.12), mix(s_, e_, .16)], 6.2, 'ov1', f=1)
    m_ = J['mA']; e_ = J['eA']; miembro(a, [mix(e_, m_, .7), mix(e_, m_, 1.0)], 4.4, 'hi1', f=1)                 # guante

# ------------------------------------------------------------------ CERO: androide prohibido
CERO_Q = Q(muslo=7.2, espi=6.8, torso=9.6, cuello=1.0, hN=(-3.0, 1.8), hF=(3.1, 2.0))
CERO_H = ['....wWWW..',
          '..wWWxxWW.',
          '.wWWWWWWWW',
          '.wWWKKKKKKK',
          'wWWKKKKKKKK',
          'wWaKKKrRrKK',
          'wWWKKKKKKKK',
          '.wWWKKKKKK.',
          '.wwWWKKKK..',
          '..wwWWWW...',
          '...kKKk....']
CERO_P = dict(W='hl2', w='hl1', x='hl3', K='hi0', k='hi1', r='ro2', R='ro3', a='ac1')
@PJ()
def cero(a, J, t, run):
    N = J['N']; C = J['C']; T = J['T']; w = ondas(t, run); v = 3.6 if run else 0
    k0 = sm(N, (-3, 1.4))
    a.np(True); cola(a, k0, [(-3 - v * .5, 1.6 + .8 * w[1] - v * .4), (-5.4 - v, 4.4 + 1.3 * w[2] - v * .9), (-6.4 - v * 1.5, 7.6 + 1.5 * w[3] - v * 1.5)], [2.8, 3, 2.6, 1.2], 'ro0')   # bufanda roja
    cola(a, k0, [(-2.6 - v * .4, 2.6 + .8 * w[2] - v * .3), (-3.8 - v * .9, 6 + 1.3 * w[3] - v * .7)], [2.4, 2.4, 1.2], 'ro1')
    brazo(a, J, 'B', 'hl0', mano='hi0', w=(3.2, 2.8, 2.4), c2='hl0'); junta(a, J['eB'], 1.6, 'hi0')
    pierna(a, J, 'B', 'hl0', w=(3.9, 3.1, 2.5), cb='hi0', c2='hl0'); junta(a, J['kB'], 1.8, 'hi0')
    pierna(a, J, 'A', 'hl2', w=(4.1, 3.3, 2.6), cb='hi1', c2='hl1'); junta(a, J['kA'], 2, 'hi0')
    a.np(True)
    with a.at(C[0], C[1], rot=J['lean']):
        tronco(a, T, 'hi0', sh=(4.6, 4.4), wa=(3.4, 3.4), hi=(3.5, 3.5))
        a.np(True); a.poly([(-4.8, -T + 2.2), (-3.6, -T), (-1, -T - .8), (2, -T - .6), (4.4, -T + .6), (4.9, -T + 3), (3, -T + 5.4), (-.4, -T + 4.2), (-4, -T + 5)], 'hl2')   # peto
        a.poly([(1.4, -T + 1.6), (3, -T + 2), (2.4, -T + 3.8)], 'ro2', g=1)                                 # nucleo
        a.np(True); a.poly([(-3.2, -1.4), (3.3, -1.4), (3.7, 1), (-3.7, 1)], 'hl1')                           # pelvis
    sello(a, CERO_H, N[0], N[1], CERO_P, (5, 10), glow='rR')
    a.np(True); a.poly([sm(N, (-3.6, -.6)), sm(N, (3, -1)), sm(N, (3.6, 1)), sm(N, (-.6, 2.4)), sm(N, (-4, 1.6))], 'ro1')                              # vuelta de la bufanda
    brazo(a, J, 'A', 'hl2', mano='hi1', w=(3.5, 3, 2.6), c2='hl1'); junta(a, J['eA'], 1.8, 'hi0')

def generar():
    for fn, k in REG:
        n = fn.__name__; q = globals()[n.upper() + '_Q']; amp = k.get('amp', 1.0); lean = k.get('lean', 11)
        anim('c_%s_idle' % n, lambda a, t, i: fn(a, articula(q, quieto(t)), t, False), 4, WIN)
        anim('c_%s_run' % n, lambda a, t, i: fn(a, articula(q, correr(t, amp, lean)), t, True), 6, WIN)
if __name__ == '__main__': generar()
