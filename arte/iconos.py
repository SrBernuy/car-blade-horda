"""ICONOS 24x24 de Car Blade: Horda: i_<pasivo>, t_<nodo>, m_<modo>, ev_<evento>, u_<interfaz>.  (sustituye a la libreria antigua; el motor es pix.py)
Mismas reglas que todo (ESTILO.md): objeto pequeño, contorno de 1 px, luz arriba-izquierda. Van sobre paneles oscuros: rellenos claros o saturados.
Uso: python arte/iconos.py [filtro]"""
import math
import pix, armas, objetos
from pix import Art, caja, guardar, fit, sin, cos, pi, tau
from armas import hoja, mango, pinchos, dientes
from objetos import nube, llama
I = {}
def ic(*names):
    def deco(fn):
        for n in names: I[n] = fn
        return fn
    return deco
def al(name, fn, **kw): I[name] = (lambda a: fn(a, **kw))

# ------------------------------------------------ motivos ------------------------------------------------
def espada(a, c='ac', g='or', mg=('cu1', 'cu0'), rot=-45, hi=2, lo=1):
    with a.at(-1.5, 1.5, rot=rot):
        hoja(a, -3, 15, 5, c, tip=6, hi=hi, lo=lo); a.rect(-4.8, -4.8, -3, 4.8, g + '1'); mango(a, -10.6, -4.8, 2.6, *mg); a.circ(-11.4, 0, 1.8, g + '1')
def corazon(a, c='ro', s=1.0):
    a.circ(-4.4 * s, -3 * s, 5 * s, c + '2'); a.circ(4.4 * s, -3 * s, 5 * s, c + '2'); a.poly([(-9.1 * s, -1 * s), (9.1 * s, -1 * s), (0, 9.6 * s)], c + '2'); a.px(-6.6 * s, -5.6 * s, c + '3', 2.6 * s, 1.6 * s)
def calavera(a, c='ti', eye='k', s=1.0, dy=0):
    with a.at(0, dy, sc=s):
        a.circ(0, -2, 8, c + '2'); a.rect(-4.6, 3, 4.6, 9, c + '2'); a.circ(-3.4, -1.4, 2.5, 'k', f=1); a.circ(3.4, -1.4, 2.5, 'k', f=1)
        if eye != 'k': a.circ(-3.4, -1.2, 1.3, eye, f=1); a.circ(3.4, -1.2, 1.3, eye, f=1)
        a.poly([(0, 1.4), (-1.4, 4), (1.4, 4)], 'k', f=1)
        for x in (-2.4, 0, 2.4): a.rect(x - .5, 6, x + .5, 9, c + '0', f=1)
def gota(a, c='ro'):
    a.circ(0, 3, 6.6, c + '2'); a.poly([(-5.6, .6), (0, -10.4), (5.6, .6)], c + '2'); a.px(-3.6, 1, c + '3', 1.6, 3)
def escudo(a, c='ac', rim=None, emb=None):
    P = [(-8.6, -9), (8.6, -9), (8.6, 0), (0, 10.4), (-8.6, 0)]
    if rim: a.poly([(x * 1.16, y * 1.1 + .4) for x, y in P], rim + '1')
    a.poly([(-8.6, -9), (0, -9), (0, 10.4), (-8.6, 0)], c + '2', f=1 if rim else 0); a.poly([(0, -9), (8.6, -9), (8.6, 0), (0, 10.4)], c + '1', f=1 if rim else 0)
    if emb: a.rect(-1.3, -6, 1.3, 5, emb, f=1); a.rect(-5, -3.4, 5, -.8, emb, f=1)
def engranaje(a, c='ac', r=7, n=8, s=1.0, hole=True):
    for i in range(n):
        with a.at(rot=360 * i / n + 22.5): a.rect(r * .7, -r * .26, r * 1.42, r * .26, c + '1')
    a.circ(0, 0, r, c + '1'); a.ring(0, 0, r * .62, r * .2, c + '2', f=1)
    if hole: a.circ(0, 0, r * .3, 'k', f=1)
def iman(a, s=1.0):
    with a.at(0, 1, sc=s):
        a.arc(0, -2, 6.2, 5, 180, 360, 'ro2'); a.rect(-8.7, -2, -3.7, 4, 'ro2'); a.rect(3.7, -2, 8.7, 4, 'ro2'); a.rect(-8.7, 4, -3.7, 8.6, 'ac2'); a.rect(3.7, 4, 8.7, 8.6, 'ac2')
def coche(a, c='ro', pin=True):
    a.poly([(-10, 2), (-9, -2), (-5, -3), (-2, -7.4), (5, -7.4), (7.6, -3), (10, -2), (10.4, 3.4), (-10, 3.4)], c + '2')
    a.poly([(-3.4, -3), (-1.2, -6), (4.2, -6), (5.8, -3)], 'ci1', f=1); a.rect(.6, -6, 1.6, -3, c + '1', f=1)
    for x in (-5.6, 5.6):
        with a.capa(): a.circ(x, 4.4, 3.2, 'hi2'); a.circ(x, 4.4, 1.2, 'ac2', f=1)
    if pin: a.poly([(10.2, -.6), (13, .6), (10.2, 2)], 'ac2')
def cofre(a, c='ma', b='hi2', s=1.25):
    with a.at(0, 9, sc=s): objetos._cofre(a, c, False, b)
def estrella(a, c='or', r=10.6):
    a.star(0, .6, r, r * .44, 5, c + '2', rot=-90); a.star(-.6, 0, r * .5, r * .22, 5, c + '3', rot=-90, f=1)
def flecha(a, c='ti3', d=1):
    with a.at(sc=d, sy=1): a.poly([(-9.4, -3.4), (1, -3.4), (1, -8.8), (10, 0), (1, 8.8), (1, 3.4), (-9.4, 3.4)], c)
def prohibido(a):
    a.ring(0, 0, 8.6, 3, 'ro2')
    with a.at(rot=45): a.rect(-8, -1.5, 8, 1.5, 'ro2')
def fantasma(a, c='hl'):
    a.circ(0, -2, 7.8, c + '2'); a.rect(-7.8, -2, 7.8, 7, c + '2')
    for x in (-5.2, 0, 5.2): a.circ(x, 7, 2.6, c + '2')
    a.circ(-3, -2.6, 1.8, 'k', f=1); a.circ(3, -2.6, 1.8, 'k', f=1); a.ell(0, 2.4, 1.6, 2.2, 'k', f=1)
def trebol(a):
    a.line([(0, 2), (3, 10)], 1.8, 've1')
    for x, y in ((-4, -5.4), (4, -5.4), (-4, 2.2), (4, 2.2)): a.circ(x, y, 4.3, 've2')
    a.px(-1, -2.4, 've1', 2, 2); a.px(-6, -7.4, 've3', 2, 1.4)
def colmillo(a):
    a.poly([(-7.6, -8), (-1, -8), (-3.6, 7.6), (-6, 1)], 'hl2'); a.poly([(1, -8), (7.6, -8), (6, -1), (4, 3.6)], 'hl2'); a.rect(-9.6, -10.6, 9.6, -7, 'ro1'); a.px(-8, -9.6, 'ro2', 5, 1)
    with a.capa(): a.circ(-3.4, 8.6, 2.2, 'ro2'); a.px(-4.4, 7.6, 'ro3', 1, 1)
def turbo(a):
    a.rect(2, -10, 10.4, -4.6, 'ac1'); a.circ(-1.4, 1.4, 8, 'ac1'); a.circ(-1.4, 1.4, 5, 'hi1', f=1)
    for i in range(6):
        with a.at(-1.4, 1.4, rot=60 * i): a.poly([(0, -1), (4.6, -2.2), (4.6, 0)], 'ac2', f=1)
    a.circ(-1.4, 1.4, 1.5, 'fu1', f=1); a.rect(9, -10.6, 10.8, -4, 'hi2')
def reloj_arena(a):
    a.poly([(-6, -8), (6, -8), (1.2, 0), (6, 8), (-6, 8), (-1.2, 0)], 'hl1'); a.poly([(-4, -6), (4, -6), (.6, -1)], 'or2', f=1); a.poly([(-4.4, 7), (4.4, 7), (0, 2.4)], 'or2', f=1); a.rect(-.5, -1, .5, 3, 'or2', f=1)
    a.rect(-7.6, -10.4, 7.6, -8, 'ox1'); a.rect(-7.6, 8, 7.6, 10.4, 'ox1')
def reloj(a):
    a.rect(-1.4, -10.6, 1.4, -8, 'ac1'); a.circ(0, .6, 9.2, 'ac1'); a.circ(0, .6, 7, 'hl2', f=1); a.rect(-.8, -5, .8, 1.2, 'k', f=1); a.rect(-.4, -.2, 4.6, 1.4, 'k', f=1); a.px(-5.4, -4.4, 'hl3', 2, 1)
def bidon(a):
    with a.at(0, 10, sc=1.28): a.poly([(-5, 0), (-5, -11), (-2, -13), (5, -13), (5, 0)], 'ro2'); a.rect(-4.4, -15.4, -1.4, -13, 'hi2'); a.rect(1, -15, 4.6, -13.6, 'ac1'); a.line([(-3, -9), (3, -3)], 1.1, 'ro1', f=1); a.line([(3, -9), (-3, -3)], 1.1, 'ro1', f=1)
def botiquin(a):
    a.rect(-9, -5, 9, 9, 'hl2'); a.rect(-9, 5, 9, 9, 'hl1', f=1); a.rect(-1.6, -3, 1.6, 7, 'ro2', f=1); a.rect(-5, .4, 5, 3.6, 'ro2', f=1); a.rect(-3.6, -8, 3.6, -5, 'ac1'); a.hole(-2, -6.6, 2, -5)
def moneda(a, c='or', R=10.2): objetos._cara(a, R, c, True)
def bota(a, cohete=False):
    a.poly([(-5, -10), (1.6, -10), (1.6, 1.6), (8.6, 3.6), (9.8, 8), (-6, 8)], 'ox1'); a.rect(-6.6, 8, 10.2, 10.4, 'hi2'); a.rect(-5.8, -10.6, 2.4, -7.4, 'ti2'); a.px(3.4, 3.2, 'ox2', 4, 1.4)
    if cohete: a.rect(-9.6, 1, -6, 7, 'ac1'); a.poly([(-10, 7), (-5.6, 7), (-7.8, 12.6)], 'fu2', g=1); a.px(-8.4, 7.4, 'fu3', 1.4, 2, g=1)
def chevrones(a, c='ci2', n=2):
    for i in range(n):
        x = -6.4 + i * 7.4 if n == 2 else -9 + i * 6
        with a.capa(): a.poly([(x - 2, -8.6), (x + 3, -8.6), (x + 9.4, 0), (x + 3, 8.6), (x - 2, 8.6), (x + 4.4, 0)], c)
def rayo_g(a, c='or', s=1.0):
    with a.at(sc=s): a.poly([(2, -10.6), (-6.6, 1.4), (-1, 1.4), (-3.4, 10.6), (6.6, -2.6), (1, -2.6), (4.6, -10.6)], c + '2'); a.px(-.4, -7, c + '3', 1.4, 4)
def trofeo(a):
    a.arc(-6.4, -4, 3.6, 1.8, 90, 270, 'or1'); a.arc(6.4, -4, 3.6, 1.8, -90, 90, 'or1')
    a.poly([(-6.6, -9.6), (6.6, -9.6), (5.6, -1), (1.6, 3), (-1.6, 3), (-5.6, -1)], 'or2'); a.rect(-1.4, 3, 1.4, 6.6, 'or1'); a.rect(-5.4, 6.6, 5.4, 10, 'or1'); a.px(-4, -7.6, 'or3', 1.6, 5)
def candado(a):
    a.arc(0, -3.4, 5, 2.6, 180, 360, 'ac2'); a.rect(-6.3, -3.4, -3.7, 0, 'ac2'); a.rect(3.7, -3.4, 6.3, 0, 'ac2'); a.rect(-8, -.6, 8, 10, 'or2'); a.circ(0, 3.6, 1.9, 'k', f=1); a.rect(-.8, 4, .8, 7.6, 'k', f=1)
def crono_ring(a, c='fu'): a.ring(0, 0, 8.6, 3, c + '1'); a.ring(0, 0, 8.6, .9, c + '2', f=1)

# ------------------------------------------------ ARBOL DE HABILIDADES t_* ------------------------------------------------
ic('t_espada', 'u_espada')(espada)
al('t_espada2', espada, c='hi', g='or', mg=('ro1', 'ro0'), hi=3, lo=2)
ic('t_reloj', 'u_reloj')(reloj)
@ic('t_area')
def _(a): a.ring(0, 0, 9.4, 2.2, 'fu1'); a.ring(0, 0, 5, 2, 'fu2'); a.circ(0, 0, 1.8, 'fu3')
@ic('t_mira')
def _(a):
    a.ring(0, 0, 7.4, 2.2, 'ro2')
    for i in range(4):
        with a.at(rot=90 * i): a.rect(5.6, -1.1, 11, 1.1, 'ro2')
    a.circ(0, 0, 1.6, 'hl3')
@ic('t_bala')
def _(a):
    with a.at(-.6, .6, rot=-45): a.rect(-9.6, -3.6, 2, 3.6, 'or2'); a.poly([(2, -3.6), (7, -2.8), (11, 0), (7, 2.8), (2, 3.6)], 'ox2'); a.rect(-11, -4.4, -9.4, 4.4, 'or1'); a.rect(.6, -3.6, 2, 3.6, 'or1', f=1)
ic('t_calavera', 'u_calavera', 'u_bajas')(calavera)
@ic('t_calavera2')
def _(a): llama(a, 0, 11, 22, 19, ['ro0', 'ro1', 'ro2']); calavera(a, 'ti', 'fu2', .78, 2)
@ic('t_critico')
def _(a): a.star(0, 0, 11, 6.4, 8, 'fu1', rot=11); a.star(0, 0, 8, 4.8, 8, 'or2', rot=11, f=1); a.rect(-1.3, -5.4, 1.3, 1.4, 'ro1', f=1); a.rect(-1.3, 3, 1.3, 5.6, 'ro1', f=1)
@ic('t_multi')
def _(a):
    for d, L in ((-6.4, 5), (6.4, 5), (0, 9.4)):
        with a.capa():
            with a.at(rot=-45):
                with a.at(-2, d): a.poly([(-8, -1.3), (L - 5, -1.3), (L - 5, -3.6), (L + 1.6, 0), (L - 5, 3.6), (L - 5, 1.3), (-8, 1.3)], 'or2')
@ic('t_corona')
def _(a): a.poly([(-9.4, 6), (-9.4, -5), (-4.6, 0), (0, -8.6), (4.6, 0), (9.4, -5), (9.4, 6)], 'or2'); a.rect(-9.4, 4.6, 9.4, 8.4, 'or1'); a.px(-1.2, 5.4, 'ro2', 2.4, 2); a.px(-6.6, 5.4, 'ci2', 2, 2); a.px(4.6, 5.4, 'ci2', 2, 2)
@ic('t_fuego')
def _(a): llama(a, 0, 10.6, 21, 15, ['fu0', 'fu1', 'fu2', 'fu3'], -1)
@ic('t_guillotina')
def _(a):
    a.rect(-8.6, -10, -6.4, 10, 'ma1'); a.rect(6.4, -10, 8.6, 10, 'ma1'); a.rect(-9.6, -11, 9.6, -8.6, 'ma2'); a.rect(-9.6, 8, 9.6, 10.6, 'ma1')
    a.poly([(-6.4, -6.6), (6.4, -6.6), (6.4, -1.6), (-6.4, 3)], 'ac2'); a.px(-5, .6, 'ac3', 3, 1); a.arc(0, 8, 3, 1.6, 180, 360, 'ma0')
@ic('t_eco')
def _(a):
    with a.at(3.4, -3.4): espada(a, 'ci', 'ci', ('ci1', 'ci0'), hi=1, lo=0)
    with a.capa():
        with a.at(-2, 2): espada(a)
@ic('t_adn')
def _(a):
    p1 = [(5.4 * sin(y * .42), y) for y in range(-10, 11)]; p2 = [(-x, y) for x, y in p1]
    for y in (-8, -4, 0, 4, 8): a.rect(-abs(5.4 * sin(y * .42)), y - .6, abs(5.4 * sin(y * .42)), y + .6, 'hl1', f=1)
    a.line(p2, 2.4, 'mg2'); a.line(p1, 2.4, 'ci2')
@ic('t_infinito', 'u_infinito')
def _(a): a.ring(-5.2, 0, 4.4, 2.8, 'or2'); a.ring(5.2, 0, 4.4, 2.8, 'or2')
ic('t_corazon', 'u_corazon', 'u_vida')(corazon)
@ic('t_corazon2')
def _(a): corazon(a); a.rect(-9.6, -1.4, 9.6, 1.6, 'ac1'); a.rect(-1.5, -7, 1.5, 9, 'ac1'); a.px(-8, -.8, 'ac3', 1.2, 1.2); a.px(6.8, -.8, 'ac3', 1.2, 1.2); a.px(-.6, -.6, 'ac3', 1.2, 1.2)
@ic('t_gota')
def _(a): gota(a, 've'); a.rect(-1, .6, 1, 6.6, 'hl3', f=1); a.rect(-3, 2.6, 3, 4.6, 'hl3', f=1)
al('t_escudo', escudo, c='ac', emb='ci1'); al('u_escudo', escudo, c='ac', emb='ci1')
al('t_escudo2', escudo, c='ac', rim='or', emb='ro2')
ic('t_bota')(bota)
@ic('t_dash', 'u_esquiva')
def _(a): chevrones(a, 'ci2')
@ic('t_espinas')
def _(a): pinchos(a, 0, 0, 6.6, 8, 4.4, 've2', 3.6, rot=22.5); a.ring(0, 0, 6, 3, 've1'); a.circ(0, 0, 1.6, 'ro2')
ic('t_colmillo')(colmillo)
@ic('t_fenix')
def _(a):
    for s in (-1, 1): a.poly([(0, 3), (s * 3.6, -3), (s * 10.6, -9.6), (s * 9.6, -1.6), (s * 5.4, 4.6)], 'fu1')
    a.poly([(-2.4, 5), (2.4, 5), (0, 11)], 'fu1'); a.ell(0, 1.6, 2.8, 5.4, 'fu2'); a.circ(0, -4.6, 2.4, 'fu3'); a.poly([(-1, -4.2), (1, -4.2), (0, -1.8)], 'ro1', f=1)
ic('t_botiquin')(botiquin)
@ic('t_burbuja')
def _(a): a.ring(0, 0, 8.8, 2.4, 'ci2'); a.arc(0, 0, 5.4, 1.6, 190, 260, 'hl3', f=1); a.circ(3.4, 3.4, 1.2, 'ci3')
@ic('t_explosion')
def _(a): a.star(0, 0, 11.4, 6.6, 9, 'fu0', rot=8, g=1); nube(a, 0, 0, 8.6, ['fu1', 'fu2', 'fu3', 'hl3'], 3, 7)
ic('t_turbo')(turbo)
ic('t_bidon')(bidon)
def _pin(a, c='ac', n=4, h=9):
    for i in range(n):
        x = -8.4 + i * 16.8 / (n - 1); a.poly([(x - 2.4, 3), (x, 3 - h), (x + 2.4, 3)], c + '2')
    a.rect(-10.6, 2.6, 10.6, 8, c + '1'); a.px(-8.6, 4.4, c + '3', 1.4, 1.4); a.px(7.2, 4.4, c + '3', 1.4, 1.4)
al('t_pinchos', _pin)
al('t_pinchos2', _pin, c='or', n=5, h=11)
al('t_iman', iman); al('u_iman', iman)
@ic('t_llave')
def _(a):
    with a.at(-1, -1, rot=45): a.rect(-1, -1.5, 12, 1.5, 'or2'); a.rect(7, 1.5, 9, 4.6, 'or2'); a.rect(10.4, 1.5, 12, 3.6, 'or2'); a.circ(-5, 0, 5.4, 'or2'); a.ehole(-5.6, 0, 2, 2)
@ic('t_torreta')
def _(a):
    a.poly([(-9, 10), (-6, 3), (6, 3), (9, 10)], 'hi2')
    with a.at(0, 0, rot=-28): a.rect(2, -4.6, 12, -2.4, 'ac1'); a.rect(2, .4, 12, 2.6, 'ac1')
    a.circ(0, 0, 6.2, 'ac1'); a.circ(-1, -1, 1.6, 'ro2', f=1)
@ic('t_nitro')
def _(a):
    with a.at(0, 1, rot=-45): a.rect(-9, -4.4, 3.6, 4.4, 'ci1'); a.ell(3.6, 0, 3, 4.4, 'ci1'); a.rect(5.6, -1.6, 9, 1.6, 'ac1'); a.rect(8, -3, 10, 3, 'ac2'); a.rect(-6, -4.4, -4, 4.4, 'hl2', f=1)
    rayo_g(a, 'or', .5)
@ic('t_derrape')
def _(a):
    a.arc(3, 4, 12, 2.2, 185, 262, 'fu1', g=1); a.arc(3, 4, 8, 2.2, 185, 262, 'fu2', g=1)
    with a.capa(): a.circ(4, 3.6, 6, 'hi2'); a.circ(4, 3.6, 2.6, 'ac2', f=1)
@ic('t_engranaje', 'u_ajustes')
def _(a): engranaje(a)
ic('t_fantasma')(fantasma)
@ic('t_coches')
def _(a):
    for x in (-6, 0, 6): a.rect(x - .7, -11, x + .7, -6, 'hl1', g=1)
    with a.at(0, 3.4, rot=24, sc=.92): coche(a, 'or', False)
ic('t_moneda')(moneda)
@ic('t_monedas')
def _(a):
    for i, y in enumerate((8, 4.4, .8)):
        with a.capa(): a.ell(-2, y, 7.6, 2.6, 'or1'); a.ell(-2, y - 1.4, 7.6, 2.6, 'or2')
    with a.capa():
        with a.at(5.4, -5.6, sc=.5): objetos._cara(a, 10.2, 'or', True)
@ic('t_libro')
def _(a):
    a.poly([(-9, -7), (5.6, -9.6), (9, -6.6), (9, 8), (-5.6, 10.4), (-9, 7.4)], 'ti3'); a.poly([(-9, -7), (5.6, -9.6), (5.6, 5.6), (-9, 7.4)], 'ci1'); a.rect(-9, -7, -7, 7.4, 'ci0', f=1)
    a.star(-1.4, -1.4, 3.6, 1.5, 4, 'or2', f=1)
ic('t_trebol')(trebol)
@ic('t_dado', 'u_dado')
def _(a):
    a.rect(-8.6, -8.6, 8.6, 8.6, 'hl2'); a.rect(-8.6, 6, 8.6, 8.6, 'hl1', f=1)
    for x, y in ((-4.6, -4.6), (4.6, -4.6), (0, 0), (-4.6, 4.2), (4.6, 4.2)): a.rect(x - 1.2, y - 1.2, x + 1.2, y + 1.2, 'ro1', f=1)
al('t_cofre', cofre)
ic('t_prohibido', 'u_prohibido', 'u_banish')(prohibido)
ic('t_estrella', 'u_estrella')(estrella)
al('t_flecha', flecha, c='ci2')
@ic('t_combo')
def _(a):
    llama(a, -2, 10.6, 21, 15, ['fu0', 'fu1', 'fu2'], 1)
    with a.capa():
        with a.at(4.4, 4.4, sc=.56): moneda(a)
@ic('t_pacto')
def _(a):
    a.rect(-7, -8, 7, 8, 'ti2'); a.rect(-9, -10.4, 9, -7.4, 'ti3'); a.rect(-9, 7.4, 9, 10.4, 'ti3'); a.ell(0, 0, 5, 3.2, 'k', f=1); a.circ(0, 0, 1.8, 'mg2', f=1); a.px(-.6, -.6, 'mg3', 1, 1)
@ic('t_cartas')
def _(a):
    for i, r in enumerate((-33, -11, 11, 33)):
        with a.capa():
            with a.at(0, 11, rot=r): a.rect(-4.4, -20, 4.4, -7, 'hl2'); a.rect(-2.6, -18, 0, -15, 'ro2' if i % 2 else 'hi1', f=1)
@ic('t_evento')
def _(a):
    with a.at(rot=45): a.rect(-7.4, -7.4, 7.4, 7.4, 'or2')
    a.rect(-1.3, -5.4, 1.3, 1.6, 'k', f=1); a.rect(-1.3, 3.2, 1.3, 5.6, 'k', f=1)
@ic('t_banco')
def _(a):
    a.poly([(-10.4, -4), (0, -10.4), (10.4, -4)], 'ti2'); a.rect(-10.4, -4, 10.4, -2, 'ti3'); a.rect(-10.4, 7, 10.4, 10, 'ti2')
    for x in (-7.4, -2.4, 2.6, 7.6): a.rect(x - 1.4, -2, x + 1.2, 7, 'ti3')
    a.circ(0, -6, 1.6, 'or2', f=1)

# ------------------------------------------------ PASIVOS i_* ------------------------------------------------
@ic('i_filo')
def _(a):
    with a.at(0, 3, rot=-16): a.rect(-9.6, 0, 9.6, 6.4, 'pi2'); a.rect(-9.6, 4.4, 9.6, 6.4, 'pi1', f=1)
    with a.capa():
        with a.at(-9, 2, rot=-36): hoja(a, 0, 20, 4.6, tip=7)
    a.star(3, -2.6, 3.4, 1, 4, 'fu3', g=1); a.px(7, -6, 'fu2', 1.4, 1.4, g=1)
@ic('i_polvora')
def _(a):
    a.rect(-6.6, -4.4, 6.6, 9.6, 'ma1'); a.ell(0, -4.4, 6.6, 2.4, 'ma2'); a.rect(-6.6, -1.4, 6.6, .4, 'hi2'); a.rect(-6.6, 5, 6.6, 6.8, 'hi2')
    a.line([(0, -5), (2, -8.4), (5, -9)], 1.2, 'ti2', f=1); a.star(6.4, -9.4, 3.2, 1.1, 4, 'fu3', g=1)
@ic('i_gatillo')
def _(a):
    a.rect(-10, -9.6, 10, -3, 'hi2'); a.rect(-8, -8, 2, -6.6, 'hi3', f=1); a.arc(-.6, -3, 7.4, 2.2, 0, 180, 'hi2')
    a.poly([(-2.6, -3), (1, -3), (-.4, 3.6), (-4.4, 2.4), (-2.4, .6)], 'or2'); a.px(7, -7.6, 'fu1', 2, 2)
al('i_botas', bota, cohete=True)
@ic('i_placa')
def _(a):
    a.rect(-9.4, -8.4, 9.4, 8.4, 'ac1'); a.rect(-7.4, -6.4, 7.4, 6.4, 'ac2', f=1)
    for x in (-8.2, 7):
        for y in (-7.2, 6): a.px(x, y, 'ac3', 1.4, 1.4)
    a.line([(-4, 3), (1, -2), (3.6, -1)], 1, 'ac1', f=1)
@ic('i_corazon')
def _(a):
    corazon(a)
    with a.capa():
        with a.at(4.6, 4.6): engranaje(a, 'ac', 3.8, 6)
al('i_iman', iman)
ic('i_trebol')(trebol)
@ic('i_municion')
def _(a):
    for x in (-6.8, 0, 6.8):
        with a.capa(): a.rect(x - 2.4, -4, x + 2.4, 9.6, 'or2'); a.poly([(x - 2.4, -4), (x - 1.6, -8), (x, -10.6), (x + 1.6, -8), (x + 2.4, -4)], 'ox2')
    with a.capa(): a.rect(-10.6, 1, 10.6, 5.6, 'cu2')
ic('i_turbo')(turbo)
ic('i_vampiro')(colmillo)
@ic('i_lente')
def _(a):
    a.circ(0, 0, 9.6, 'hi2'); a.circ(0, 0, 7.2, 'ci0', f=1); a.rect(-7, -.6, 7, .6, 'ro2', f=1); a.rect(-.6, -7, .6, 7, 'ro2', f=1); a.circ(0, 0, 1.7, 'ro3', f=1); a.arc(0, 0, 5.4, 1.2, 200, 250, 'ci2', f=1)
ic('i_reloj')(reloj_arena)
@ic('i_resorte')
def _(a):
    a.line([(-5.6, -7), (5.6, -4.6), (-5.6, -2), (5.6, .6), (-5.6, 3), (5.6, 5.6), (-5.6, 8)], 2.2, 'ac2'); a.rect(-7.4, -10.4, 7.4, -7.6, 'hi2'); a.rect(-7.4, 7.6, 7.4, 10.4, 'hi2')
@ic('i_hucha')
def _(a):
    a.rect(-6.4, 5, -3.6, 9.6, 'mg2'); a.rect(2.6, 5, 5.4, 9.6, 'mg2'); a.ell(-.6, 1.6, 8.6, 6.4, 'mg3'); a.poly([(-5, -5.6), (-2.6, -8.6), (-1.4, -4.4)], 'mg2'); a.rect(7, -.6, 10.4, 3.6, 'mg2')
    a.px(8, .6, 'mg1', 1, 1.6); a.px(9.4, .6, 'mg1', .9, 1.6); a.px(3.6, -1.4, 'k', 1.4, 1.4); a.rect(-3, -4, 1.6, -3, 'mg1', f=1)
    with a.capa(): a.circ(-.6, -8, 2.8, 'or2')
@ic('i_cerebro')
def _(a):
    for v in (-5, 0, 5): a.rect(v - 1, -10.6, v + 1, 10.6, 'ac2'); a.rect(-10.6, v - 1, 10.6, v + 1, 'ac2')
    a.rect(-7.6, -7.6, 7.6, 7.6, 'hi2'); a.rect(-4.6, -4.6, 4.6, 4.6, 'ci1', f=1); a.rect(-2.4, -2.4, 2.4, 2.4, 'ci2', f=1); a.px(-1, -1, 'ci3', 1.4, 1.4); a.px(-6.4, -6.4, 'ac3', 1.2, 1.2)
@ic('i_corona')
def _(a):
    a.poly([(-9.4, 6), (-9.4, -5), (-4.6, 0), (0, -8.6), (4.6, 0), (9.4, -5), (9.4, 6)], 'vi2'); a.rect(-9.4, 4.6, 9.4, 8.4, 'vi1'); a.px(-1.2, 5.4, 'mg3', 2.4, 2); a.px(-6.6, 5.4, 'mg2', 2, 2); a.px(4.6, 5.4, 'mg2', 2, 2)
    a.px(-3.4, -.6, 'k', 2, 2.4); a.px(1.4, -.6, 'k', 2, 2.4)

# ------------------------------------------------ MODOS m_* ------------------------------------------------
@ic('m_historia', 'u_mapa')
def _(a):
    a.rect(-8, -8, 8, 8, 'ti2'); a.rect(-9.6, -10.4, 9.6, -7.4, 'ti3'); a.rect(-9.6, 7.4, 9.6, 10.4, 'ti3')
    for x, y in ((-5, 4), (-2.4, 1.6), (.4, .6), (3, -1.6)): a.px(x, y, 'cu1', 1.6, 1.2)
    with a.at(4.6, -4, rot=45): a.rect(-2.6, -.8, 2.6, .8, 'ro2', f=1); a.rect(-.8, -2.6, .8, 2.6, 'ro2', f=1)
@ic('m_carrera')
def _(a):
    a.rect(-9.6, -10.4, -7.4, 10.6, 'ac1')
    for i in range(4):
        for j in range(3): a.rect(-7.4 + i * 4.2, -9 + j * 4, -3.2 + i * 4.2, -5 + j * 4, 'hl3' if (i + j) % 2 == 0 else 'hi1', f=1)
@ic('m_diario')
def _(a):
    a.rect(-9, -7, 9, 9.6, 'hl2'); a.rect(-9, -8.6, 9, -3.6, 'ro2'); a.rect(-5.6, -10.6, -3.6, -6.6, 'ac2'); a.rect(3.6, -10.6, 5.6, -6.6, 'ac2')
    for i in range(3):
        for j in range(2): a.px(-6 + i * 5, -1 + j * 4.6, 'hi2', 2.4, 2.4)
    a.px(4, 3.6, 'fu1', 2.4, 2.4)
@ic('m_sinfin')
def _(a): a.ring(-5.2, 0, 4.4, 2.8, 'ci2'); a.ring(5.2, 0, 4.4, 2.8, 'ci2'); a.px(-1, -1, 'hl3', 2, 2)
@ic('m_jefes')
def _(a):
    for s in (-1, 1): a.poly([(s * 4, -6), (s * 10.6, -11), (s * 9, -3.6), (s * 6.6, -1)], 'ro1')
    calavera(a, 'ti', 'ro2', .86, 1.6)
@ic('m_defensa')
def _(a): escudo(a, 'ci', 'ac'); a.circ(0, -1, 3.2, 'hl3', f=1); a.circ(0, -1, 1.6, 'ci2', f=1)
@ic('m_caos')
def _(a):
    for i in range(8):
        with a.at(rot=45 * i): a.rect(0, -1, 7.6 if i % 2 else 9.6, 1, 'mg2'); a.poly([(6 if i % 2 else 8, -2.6), (9.6 if i % 2 else 11.4, 0), (6 if i % 2 else 8, 2.6)], 'mg2')
    a.circ(0, 0, 3.2, 'mg3'); a.circ(0, 0, 1.4, 'k', f=1)
@ic('m_cristal')
def _(a): corazon(a, 'ci'); a.line([(-1, -6.6), (1.6, -2), (-1.6, 1), (1, 6)], 1.1, 'k', f=1); a.px(4.6, -5.4, 'hl3', 1.4, 2.4); a.px(4, -4.8, 'hl3', 2.6, 1.2)

# ------------------------------------------------ EVENTOS ev_* ------------------------------------------------
@ic('ev_lluvia_oro')
def _(a):
    for x, y in ((-6, -2), (1, 5), (6.6, -4.6)):
        a.rect(x - .7, y - 9, x + .7, y - 3.4, 'or1', g=1)
        with a.capa(): a.circ(x, y, 3.4, 'or2'); a.px(x - 1.6, y - 1.6, 'or3', 1.6, 1.2)
@ic('ev_eclipse')
def _(a): a.star(0, 0, 11.4, 8, 12, 'fu1', g=1); a.circ(0, 0, 8.4, 'or2', g=1); a.circ(.8, .8, 7, 'hi0', g=1); a.arc(.8, .8, 5.4, 1.2, 190, 260, 'hi1', g=1)
@ic('ev_estampida')
def _(a):
    for s in (-1, 1): a.arc(s * 6, -4, 5, 2.6, 180 if s < 0 else 270, 270 if s < 0 else 360, 'ti3'); a.poly([(s * 9.8, -4), (s * 11.4, -9.6), (s * 7.4, -5)], 'ti3')
    a.poly([(-6, -5), (6, -5), (7, 2), (3.6, 9.6), (-3.6, 9.6), (-7, 2)], 'ox1'); a.px(-4.6, -1, 'ro3', 2.4, 2); a.px(2.2, -1, 'ro3', 2.4, 2); a.rect(-3, 5.4, 3, 8.6, 'ox2', f=1); a.px(-2, 6.4, 'k', 1.2, 1.4); a.px(.8, 6.4, 'k', 1.2, 1.4)
@ic('ev_meteoritos')
def _(a):
    a.poly([(-7, 2), (9.6, -10.6), (2, 8)], 'fu0', g=1); a.poly([(-5, 3), (7, -7.6), (1, 7)], 'fu1', g=1); a.poly([(-3, 4), (4, -4), (0, 6)], 'fu2', g=1)
    with a.capa(): a.poly([(-9.6, 3), (-7, -1.6), (-2, -2), (1.6, 2), (.6, 7.4), (-4, 9.6), (-8.6, 7.6)], 'hi2'); a.px(-6, 2, 'fu1', 2, 1.4); a.px(-3.6, 5.4, 'fu2', 1.6, 1.4)
@ic('ev_suministros')
def _(a):
    a.line([(-8.6, -4), (-3.4, 3)], .9, 'ti2', f=1); a.line([(8.6, -4), (3.4, 3)], .9, 'ti2', f=1); a.ell(0, -4, 9.6, 6.6, 'hl2', a0=180, a1=360)
    a.ell(0, -4, 3.4, 6.6, 'ro2', f=1, a0=180, a1=360); a.rect(-4.6, 2.6, 4.6, 10.4, 'ov1'); a.rect(-4.6, 2.6, 4.6, 4, 'ov2', f=1); a.star(0, 7.2, 2.6, 1.1, 5, 'hl2', rot=-90, f=1)
@ic('ev_santuario')
def _(a):
    a.poly([(-9.6, 10.4), (-7, 6), (7, 6), (9.6, 10.4)], 'pi2'); a.ell(0, 5.6, 5, 1.4, 'ci1', g=1)
    a.poly([(0, -10.6), (-5.6, -3.4), (0, 0)], 'ci3'); a.poly([(0, -10.6), (5.6, -3.4), (0, 0)], 'ci2'); a.poly([(-5.6, -3.4), (0, 4.4), (0, 0)], 'ci2'); a.poly([(5.6, -3.4), (0, 4.4), (0, 0)], 'ci1')
@ic('ev_luna_sangre')
def _(a): a.circ(0, 0, 9.6, 'ro2'); a.ehole(4.4, -3, 7.4, 7.4); a.px(-6.6, -3, 'ro3', 1.6, 4); a.circ(5.6, 7, 1.6, 'ro2'); a.poly([(4.4, 6.4), (5.6, 3), (6.8, 6.4)], 'ro2')
@ic('ev_checkpoints')
def _(a):
    crono_ring(a); a.poly([(-5, -4), (-1, 0), (-5, 4), (-2.6, 0)], 'or3', g=1); a.poly([(.6, -4), (4.6, 0), (.6, 4), (3, 0)], 'or3', g=1)
@ic('ev_invasion')
def _(a):
    with a.at(sy=1.16):
        a.circ(0, 0, 9, 'vi1'); a.circ(0, 0, 7, 'vi0', f=1)
        for j in range(3): t0 = 120 * j; a.arc(0, 0, 4.6, 2.4, t0, t0 + 100, 'vi2', f=1, w1=0)
        a.circ(0, 0, 1.8, 'mg3', f=1)
    for s in (-1, 1): a.poly([(s * 3, 5), (s * 5.6, 9), (s * 8.6, 10.6), (s * 6, 6.4)], 'mg2')
@ic('ev_tormenta')
def _(a):
    with a.at(0, -3.6): nube(a, 0, 0, 7.4, ['hi2', 'hi3', 'hl1'], 5, 6, g=0)
    with a.capa():
        with a.at(0, 4.6, sc=.62): rayo_g(a)
@ic('ev_mercader')
def _(a):
    a.poly([(-8.6, 10.4), (-7.6, -1), (-3, -9), (2.6, -10.6), (7.6, -5), (8.6, 10.4)], 'cu2'); a.ell(.6, 1, 5, 5.6, 'k', f=1); a.px(-2, 0, 'or3', 2, 2); a.px(2, 0, 'or3', 2, 2)
    with a.capa(): a.circ(6.4, 7, 3.6, 'or2'); a.px(4.6, 5.4, 'or3', 1.6, 1.2)
@ic('ev_cofre_maldito')
def _(a):
    cofre(a, 'vi', 'hi2'); a.ell(0, 1.6, 4.4, 3, 'k', f=1); a.ell(0, 1.6, 3, 1.8, 'mg2', f=1); a.rect(-.6, 0, .6, 3.2, 'k', f=1)

# ------------------------------------------------ INTERFAZ u_* ------------------------------------------------
@ic('u_jugar', 'u_play')
def _(a): a.poly([(-6.6, -9.6), (9.6, 0), (-6.6, 9.6)], 'fu1'); a.poly([(-4, -5), (4.6, 0), (-4, 5)], 'fu2', f=1)
@ic('u_habilidades', 'u_arbol')
def _(a):
    for x, y in ((-6.6, 5.6), (6.6, 5.6)): a.line([(0, -5.6), (x, y)], 1.6, 'ti2')
    a.line([(0, -5.6), (0, 6)], 1.6, 'ti2')
    for x, y, c in ((0, -6.6, 'or2'), (-6.8, 6.4, 'ro2'), (0, 6.4, 've2'), (6.8, 6.4, 'ci2')):
        with a.capa(): a.circ(x, y, 3.2, c)
@ic('u_armeria')
def _(a):
    with a.at(sc=-1, sy=1): espada(a)
    with a.capa(): espada(a)
@ic('u_garaje')
def _(a):
    with a.at(rot=-45):
        a.rect(-9, -1.8, 5, 1.8, 'ac2'); a.circ(7.4, 0, 4.6, 'ac2'); a.hole(7.4, -1.7, 13, 1.7); a.circ(-9.4, 0, 3, 'ac2'); a.ehole(-9.8, 0, 1.2, 1.2)
@ic('u_personajes', 'u_personaje')
def _(a):
    a.poly([(-9.6, 10.6), (-8.6, 4), (-3.6, 1.4), (3.6, 1.4), (8.6, 4), (9.6, 10.6)], 'ro2'); a.rect(-1.4, 1.4, 1.4, 10.6, 'ro1', f=1)
    with a.capa(): a.circ(0, -4.4, 5.4, 'ti2'); a.arc(0, -4.4, 4.6, 2.6, 190, 350, 'hi1', f=1); a.rect(-5.4, -5.6, 5.4, -4.2, 'hl3', f=1)
ic('u_logros', 'u_trofeo')(trofeo)
al('u_atras', flecha, c='ti3', d=-1); al('u_flecha_izq', flecha, c='ti3', d=-1)
al('u_flecha', flecha, c='ti3'); al('u_flecha_der', flecha, c='ti3')
ic('u_candado')(candado)
@ic('u_check')
def _(a): a.line([(-8, 0), (-2.6, 6), (8.6, -6.6)], 4, 've2')
@ic('u_cerrar')
def _(a):
    for r in (45, -45):
        with a.at(rot=r): a.rect(-10, -1.9, 10, 1.9, 'ro2')
@ic('u_codigo')
def _(a):
    a.rect(-10.4, -7.6, 10.4, 7.6, 'ac1'); a.rect(-8.6, -5.8, 8.6, 5.8, 'hi0', f=1)
    for x in (-5.6, -1.4, 2.8): a.star(x, -.6, 2.2, .8, 4, 'or3', rot=45, f=1)
    a.rect(5.4, 1.6, 7.6, 3, 'ci2', f=1)
@ic('u_pausa')
def _(a): a.rect(-7.6, -9, -2.2, 9, 'ti3'); a.rect(2.2, -9, 7.6, 9, 'ti3')
al('u_coche', coche)
@ic('u_reroll', 'u_reiniciar')
def _(a):
    a.arc(0, 0, 7, 2.8, -150, 0, 'ci2'); a.arc(0, 0, 7, 2.8, 30, 180, 'ci2')
    a.poly([(3, -.6), (11, -.6), (7, 5.4)], 'ci2'); a.poly([(-11, .6), (-3, .6), (-7, -5.4)], 'ci2')
@ic('u_skip', 'u_saltar')
def _(a):
    a.poly([(-9.6, -7.6), (-.6, 0), (-9.6, 7.6)], 'ti3'); a.poly([(-.6, -7.6), (7, 0), (-.6, 7.6)], 'ti3'); a.rect(7, -7.6, 9.8, 7.6, 'ti3')
@ic('u_rayo')
def _(a): rayo_g(a)

@ic('u_musica')
def _(a): a.rect(-1.6, -9.6, .8, 6, 'ti3'); a.poly([(-1.6, -9.6), (7.4, -7.4), (7.4, -3), (-1.6, -5.2)], 'ti3'); a.circ(-4.4, 6, 3.8, 'ti3')
@ic('u_sonido')
def _(a): a.rect(-9.6, -3.4, -4, 3.4, 'ti3'); a.poly([(-4.4, -3.4), (1.4, -9), (1.4, 9), (-4.4, 3.4)], 'ti3'); a.arc(1, 0, 5.4, 2, -52, 52, 'ci2'); a.arc(1, 0, 9.4, 2, -45, 45, 'ci2')
@ic('u_vibrar')
def _(a):
    a.rect(-4.6, -9.6, 4.6, 9.6, 'ti3'); a.rect(-3, -7.4, 3, 5.4, 'hi0', f=1); a.px(-1, 7, 'hi1', 2, 1.4)
    for s in (-1, 1): a.line([(s * 7.4, -5), (s * 9.6, -2.4), (s * 7.4, 0), (s * 9.6, 2.4), (s * 7.4, 5)], 1.6, 'ci2')
@ic('u_casa')
def _(a): a.rect(-7.4, -1, 7.4, 9.6, 'ti3'); a.poly([(-10.4, -.6), (0, -10.4), (10.4, -.6)], 'ro2'); a.rect(-2, 3, 2, 9.6, 'cu1', f=1); a.rect(4.4, -9.6, 6.8, -4, 'ro1')
@ic('u_bolsa')
def _(a): a.poly([(-3, -4.6), (-5.4, -10), (5.4, -10), (3, -4.6)], 'ox1'); a.circ(0, 3, 7.6, 'ox1'); a.rect(-3.6, -5.6, 3.6, -3.4, 'or2'); a.circ(0, 3.4, 3, 'or2', f=1); a.px(-1.6, 1.8, 'or3', 1.6, 1.2)
@ic('u_regalo')
def _(a):
    a.rect(-8.6, -2, 8.6, 9.6, 'ro2'); a.rect(-9.6, -5.4, 9.6, -1.6, 'ro2'); a.rect(-1.6, -5.4, 1.6, 9.6, 'or2', f=1)
    for s in (-1, 1): a.poly([(0, -5.4), (s * 5.6, -10.4), (s * 6.6, -6.4)], 'or2')
@ic('u_bestiario')
def _(a):
    a.poly([(-9, -7), (5.6, -9.6), (9, -6.6), (9, 8), (-5.6, 10.4), (-9, 7.4)], 'ti3'); a.poly([(-9, -7), (5.6, -9.6), (5.6, 5.6), (-9, 7.4)], 'vi1'); a.rect(-9, -7, -7, 7.4, 'vi0', f=1)
    a.circ(-1.6, -2, 3.4, 'ti3', f=1); a.rect(-3.2, 0, 0, 2.6, 'ti3', f=1); a.px(-3.2, -2.6, 'k', 1.2, 1.4); a.px(-1, -2.6, 'k', 1.2, 1.4)
@ic('u_info')
def _(a): a.circ(0, 0, 9.6, 'ci1'); a.rect(-1.5, -1.6, 1.5, 6, 'hl3', f=1); a.rect(-1.5, -6, 1.5, -3.4, 'hl3', f=1)

def generar():
    n = 0
    for name, fn in I.items():
        if pix.want(name):
            arr, _ = fit(fn, maxpx=24); guardar(name, caja(arr, 24)); n += 1
    objetos.monedas()   # u_moneda sale de la misma cara que las monedas del juego
    print('iconos:', n)
if __name__ == '__main__': generar()
