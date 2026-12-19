# ESCENARIO de los 10 mundos: o_<mundo>_0..3 (pequeños), o_<mundo>_4..5 (grandes), d_<mundo>_0..7 (decoracion sin colision).
# Paleta maestra (ESTILO.md). Anclaje en la base. Uso: forge ... arte/modelos/escenario.py [filtro]  ->  pixelize  ->  paleta.py o_,d_
import random
exec(open(os.path.join(ROOT, 'paleta.py'), encoding='utf8').read())
def M(n, g=.35, metal=False, osc=0): return pm(n, grain=g, metal=metal, osc=osc)
def FOL(c): return pm(c, grain=.6, osc=1)
DARK = pm('hi', osc=1); TIRE = pm('hi', grain=.15, osc=1); IRON = pm('hi', metal=True); STEEL = pm('ac', metal=True)
RND = random.Random
def arange(a, b, s):
    o = []
    while a < b: o.append(a); a += s
    return o
# ------------------------------------------------ naturaleza ------------------------------------------------
def roca(c='pi', s=1.0, seed=1, n=5, moss=None, snow=False, glow=None, flat=.8, loc=(0, 0, 0)):
    r = RND(seed); bl = []
    for i in range(n):
        a = r.uniform(0, tau); d = r.uniform(0, .55) * s; rr = r.uniform(.45, .75) * s
        bl.append((loc[0] + cos(a) * d, loc[1] + sin(a) * d * .7, loc[2] + rr * flat * r.uniform(.6, 1.0), rr))
    blob(bl, M(c, .5), res=.1)
    if moss: blob([(x, y, z + rr * .5, rr * .62) for x, y, z, rr in bl[:max(2, n // 2)]], M(moss, .4), res=.1)
    if snow: blob([(x, y, z + rr * .55, rr * .68) for x, y, z, rr in bl], M('hl', .1), res=.1)
    if glow:
        for x, y, z, rr in bl[:4]: ball((x + rr * .25, y - rr * 1.02, z + rr * .15), rr * .3, pg(glow, 1), scale=(1.8, .5, .5)); ball((x + rr * .25, y - rr * 1.1, z + rr * .15), rr * .16, pg(glow, 2), scale=(1.8, .5, .5)); ball((x - rr * .5, y - rr * .9, z + rr * .6), rr * .15, pg(glow, 2))
def pino(h=3.6, c='ve', snow=False, dead=False):
    cyl((0, 0, h * .14), .17, h * .3, M('ma', .3), verts=8)
    for i in range(4):
        z = h * (.18 + .2 * i); r = h * (.36 - .075 * i); hh = h * .36
        cyl((0, 0, z + hh / 2), r, hh, FOL(c), r2=.02, verts=9)
        if snow: cyl((0, 0, z + hh * .66 + .06 * h), r * .66, hh * .66, M('hl', .1), r2=.02, verts=9)
def roble(h=3.4, c='ve', seed=0, dead=False, moss=False, big=1.0, tm='ma'):
    r = RND(seed); T = M(tm, .45); tops = []
    limb((0, 0, 0), (.1 * big, 0, h * .45), .27 * big, T, r2=.2 * big)
    for s in (-1, 1): limb((s * .1, 0, .2), (s * .55 * big, -.1, 0), .14 * big, T, r2=.06)
    n = 5
    for i in range(n):
        a = tau * i / n + r.uniform(-.3, .3); L = h * r.uniform(.3, .45); e = (.1 * big + cos(a) * L * .85, sin(a) * L * .5, h * .45 + L * r.uniform(.5, .95))
        limb((.1 * big, 0, h * .42), e, .14 * big, T, r2=.05 * big); tops.append(e)
        if dead: limb(e, (e[0] + cos(a) * L * .55, e[1], e[2] + L * .35), .05 * big, T, r2=.02); limb(e, (e[0] - cos(a) * L * .2, e[1], e[2] + L * .5), .04 * big, T, r2=.02)
    if not dead:
        blob([(x, y, z, h * .27) for x, y, z in tops] + [(.1, 0, h * .82, h * .3)], FOL(c), res=.12)
        blob([(x - h * .05, y - h * .08, z + h * .1, h * .15) for x, y, z in tops[:3]] + [(0, -h * .1, h * .98, h * .16)], M(c, .6), res=.12)
    if moss:
        for e in tops[:4]: blob([(e[0], e[1] - .1, e[2] - .1, .24), (e[0], e[1] - .1, e[2] - .5, .15)], M(moss, .4))
def tocon(s=1.0, c='ma', top='ti'):
    cyl((0, 0, .35 * s), .5 * s, .7 * s, M(c, .45), r2=.42 * s, verts=10); cyl((0, 0, .71 * s), .4 * s, .04, M(top, .3), verts=10); cyl((0, 0, .72 * s), .2 * s, .04, M(top, .3, osc=1), verts=8)
    for a in (.4, 2.2, 3.6, 5.2): limb((cos(a) * .3 * s, sin(a) * .3 * s, .25 * s), (cos(a) * .85 * s, sin(a) * .7 * s, 0), .15 * s, M(c, .45), r2=.06)
def cactus(h=2.4, s=1.0):
    m = M('ov', .3); limb((0, 0, 0), (0, 0, h), .3 * s, m)
    limb((0, 0, h * .45), (.65 * s, 0, h * .45), .18 * s, m); limb((.65 * s, 0, h * .45), (.65 * s, 0, h * .8), .18 * s, m)
    limb((0, 0, h * .3), (-.6 * s, 0, h * .3), .16 * s, m); limb((-.6 * s, 0, h * .3), (-.6 * s, 0, h * .6), .16 * s, m)
    ball((0, -.1, h + .22 * s), .12 * s, pm('mg'))
def hierba(c='ov', n=6, h=.5, seed=0, tip=None, r0=.3):
    r = RND(seed)
    for i in range(n):
        a = r.uniform(0, tau); d = r.uniform(0, r0); hh = h * r.uniform(.6, 1.0)
        cyl((cos(a) * d, sin(a) * d * .6, hh / 2), .07, hh, M(c, .2), r2=0, verts=5, rot=(r.uniform(-.3, .3), r.uniform(-.3, .3), 0))
        if tip: ball((cos(a) * d, sin(a) * d * .6, hh), .07, M(tip, .1))
def piedritas(c='pi', seed=0, n=3, s=.24, snow=False):
    r = RND(seed)
    for i in range(n):
        x, y, rr = r.uniform(-.45, .45), r.uniform(-.25, .25), s * r.uniform(.6, 1.1)
        ball((x, y, rr * .5), rr, M(c, .4), scale=(1, .9, .7))
        if snow: ball((x, y, rr * .85), rr * .7, M('hl', .1), scale=(1, .9, .5))
def craneo(s=1.0, loc=(0, 0, 0), horns=False, c='ti'):
    x, y, z = loc; m = M(c, .2)
    ball((x, y, z + .22 * s), .24 * s, m); box((x + .12 * s, y, z + .08 * s), (.22 * s, .26 * s, .16 * s), m, bevel=.03)
    for dy in (-.1, .1): ball((x + .12 * s, y - .16 * s + dy * s * 0, z + .22 * s), .0, m)
    ball((x + .08 * s, y - .2 * s, z + .24 * s), .07 * s, DARK); ball((x + .22 * s, y - .13 * s, z + .24 * s), .06 * s, DARK)
    if horns:
        for d in (-1, 1): limb((x, y + d * .15 * s, z + .35 * s), (x - .1 * s, y + d * .55 * s, z + .6 * s), .07 * s, m, r2=.02)
def huesos(s=1.0, skull=True):
    m = M('ti', .2)
    limb((-.45 * s, .05, .07), (.4 * s, -.1, .07), .06 * s, m); limb((-.3 * s, -.2, .07), (.3 * s, .2, .09), .06 * s, m)
    for p in ((-.45 * s, .05, .07), (.4 * s, -.1, .07), (-.3 * s, -.2, .07), (.3 * s, .2, .09)): ball(p, .1 * s, m)
    if skull: craneo(s * .9, (.05, -.05, .05))
def arbusto(c='ov', s=1.0, seed=0, dry=False, snow=False, fruit=None):
    r = RND(seed)
    if dry:
        for i in range(7):
            a = r.uniform(0, tau); limb((0, 0, 0), (cos(a) * .5 * s, sin(a) * .3 * s, r.uniform(.3, .75) * s), .045 * s, M(c, .3), r2=.02)
        return
    bl = [(r.uniform(-.35, .35) * s, r.uniform(-.2, .2) * s, r.uniform(.25, .45) * s, r.uniform(.3, .42) * s) for i in range(4)]
    blob(bl, FOL(c) if c == 've' else M(c, .55), res=.1)
    if snow: blob([(x, y, z + rr * .5, rr * .7) for x, y, z, rr in bl], M('hl', .1), res=.1)
    if fruit:
        for x, y, z, rr in bl[:3]: ball((x, y - rr * .9, z + .05), .07 * s, pg(fruit, 2))
def setas(cap='ro', n=3, s=1.0, glow=False, seed=0):
    r = RND(seed)
    for i in range(n):
        x, y, h = r.uniform(-.35, .35) * s, r.uniform(-.15, .15) * s, r.uniform(.25, .5) * s
        cyl((x, y, h / 2), .06 * s, h, M('ti', .2), verts=6); ball((x, y, h), .19 * s * r.uniform(.8, 1.2), pg(cap, 2) if glow else M(cap, .2), scale=(1, 1, .6))
        if glow: ball((x - .05, y - .1, h + .04), .05 * s, pg(cap, 3))
def hojas(cs=('ox', 'or'), seed=0, n=7):
    r = RND(seed)
    for i in range(n): ball((r.uniform(-.5, .5), r.uniform(-.3, .3), .04), r.uniform(.1, .17), M(cs[i % len(cs)], .3), scale=(1, .6, .2), rot=(0, 0, r.uniform(0, 3)))
def monticulo(c='hl', s=1.0, g=.15, top=None):
    ball((0, 0, .05), .6 * s, M(c, g), scale=(1, .8, .45)); ball((.35 * s, .05, .03), .32 * s, M(c, g), scale=(1, .8, .45))
    if top: ball((-.05, 0, .2 * s), .3 * s, M(top, g), scale=(1, .8, .4))
def cristales(c='ci', n=4, s=1.0, seed=0, glow=False, loc=(0, 0, 0)):
    r = RND(seed)
    for i in range(n):
        a = tau * i / n + r.uniform(-.4, .4); d = (0 if i == 0 else r.uniform(.2, .45)) * s; h = (1.5 if i == 0 else r.uniform(.6, 1.1)) * s
        cyl((loc[0] + cos(a) * d, loc[1] + sin(a) * d * .6, loc[2] + h / 2), .2 * s, h, pm(c, metal=True, grain=.1), r2=.03, verts=5, rot=(sin(a) * .3 * min(1, d * 4), cos(a) * .35 * min(1, d * 4), r.uniform(0, 1)))
    if glow: ball((loc[0], loc[1] - .12 * s, loc[2] + .5 * s), .1 * s, pg(c, 3))
def juncos(h=1.6, n=6, seed=0):
    r = RND(seed)
    for i in range(n):
        x, y, hh = r.uniform(-.35, .35), r.uniform(-.15, .15), h * r.uniform(.6, 1.0); tx = x + r.uniform(-.2, .2)
        limb((x, y, 0), (tx, y, hh), .035, M('ov', .2)); limb((tx, y, hh - .05), (tx, y, hh + .22), .07, M('cu', .2))
def charco(c='ve', r=.6, glow=False, burb=False, ring=None):
    cyl((0, 0, .015), r, .03, pg(c, 0) if glow else M(c, .1, osc=1), verts=14); cyl((.05, -.05, .03), r * .72, .02, pg(c, 1) if glow else M(c, .1), verts=12)
    if ring: torus((0, 0, .03), r, .04, pg(ring, 2))
    if burb:
        for x, y in ((-.2, 0), (.15, -.15), (.2, .2)): ball((x * r * 2, y * r * 2, .05), .07, pg(c, 3))
# ------------------------------------------------ objetos ------------------------------------------------
def barril(c='ox', tumbado=False, toxic=False, s=1.0, loc=(0, 0, 0)):
    x, y, z = loc; m = M('ov' if toxic else c, .45)
    if tumbado:
        cyl((x, y, z + .38 * s), .38 * s, 1.05 * s, m, rot=(0, pi / 2, .3), verts=12)
        if toxic: charco('ve', .5, True, False)
        return
    cyl((x, y, z + .55 * s), .4 * s, 1.1 * s, m, verts=12)
    for zz in (.25, .55, .85): torus((x, y, z + zz * s), .41 * s, .04 * s, M(c, .3, osc=1))
    cyl((x, y, z + 1.1 * s), .36 * s, .04, M(c, .3, osc=1), verts=12)
    if toxic: cyl((x, y, z + 1.12 * s), .3 * s, .05, pg('ve', 2), verts=10); ball((x + .1, y - .1, z + 1.2 * s), .09, pg('ve', 3)); box((x, y - .4 * s, z + .58 * s), (.34 * s, .03, .26 * s), pm('or'))
def senal(kind=0):
    limb((0, 0, 0), (.15, 0, 2.2), .06, STEEL)
    if kind == 0: cyl((.16, -.05, 2.3), .5, .06, M('ro', .3), rot=(pi / 2, 0, 0), verts=8); box((.16, -.1, 2.3), (.6, .03, .16), pm('hl'))
    else: box((.16, -.05, 2.25), (1.0, .06, .6), M('or', .35), rot=(0, .15, 0)); box((.16, -.1, 2.25), (.6, .03, .12), DARK, rot=(0, .15, 0))
def farola(bent=False, glow='fu'):
    limb((0, 0, 0), (0, 0, 2.6), .08, IRON); limb((0, 0, 2.6), (.5, 0, 3.0 if not bent else 2.5), .07, IRON); box((.7, 0, 2.95 if not bent else 2.4), (.5, .26, .14), IRON)
    box((.7, 0, 2.86 if not bent else 2.31), (.4, .2, .06), pg(glow, 3)); cyl((0, 0, .15), .16, .3, IRON, verts=8)
def contenedor(c='ov'):
    box((0, 0, .6), (1.7, 1.0, 1.0), M(c, .4), bevel=.05); box((0, 0, 1.14), (1.8, 1.08, .12), M(c, .3, osc=1)); box((.3, -.52, .6), (.5, .03, .4), pm('ox', grain=.5))
    for x in (-.7, .7): cyl((x, -.4, .1), .1, .1, TIRE, rot=(pi / 2, 0, 0), verts=8)
def hidrante():
    m = M('ro', .25); cyl((0, 0, .45), .2, .9, m, verts=10); ball((0, 0, .92), .22, m); cyl((0, -.22, .55), .1, .16, STEEL, rot=(pi / 2, 0, 0), verts=8); cyl((0, 0, .06), .28, .12, m, verts=10); cyl((0, 0, 1.12), .07, .12, STEEL, verts=6)
def barricada(c='pi'):
    prism([(-1.1, 0), (1.1, 0), (1.1, .3), (-1.1, .3)], .7, M(c, .4)); prism([(-1.1, .3), (1.1, .3), (1.1, .95), (-1.1, .95)], .34, M(c, .4))
    for i, x in enumerate((-.8, -.4, 0, .4, .8)): box((x, -.18, .62), (.22, .03, .4), pm('or') if i % 2 == 0 else DARK, rot=(0, .5, 0))
def cono(): cyl((0, 0, .38), .24, .7, pm('fu', grain=.2), r2=.05, verts=8); cyl((0, 0, .4), .17, .14, pm('hl'), r2=.14, verts=8); box((0, 0, .04), (.6, .6, .08), pm('fu', grain=.2))
def neumatico(n=1, s=1.0, tumbado=True):
    for i in range(n): torus((RND(i).uniform(-.05, .05), 0, .16 * s + i * .3 * s), .34 * s, .16 * s, TIRE)
    if not tumbado: torus((.6 * s, 0, .48 * s), .34 * s, .16 * s, TIRE, rot=(pi / 2, 0, .4))
def chatarra(seed=0, s=1.0, n=9, cs=('ox', 'pi', 'hi', 'ox')):
    r = RND(seed)
    for i in range(n):
        x, y, z = r.uniform(-.7, .7) * s, r.uniform(-.4, .4) * s, r.uniform(.1, .8) * s * (1 - abs(r.uniform(-.5, .5)))
        m = M(cs[i % len(cs)], .5, metal=i % 3 == 1)
        if i % 3 == 0: box((x, y, z), (r.uniform(.4, .9) * s, r.uniform(.3, .6) * s, r.uniform(.1, .4) * s), m, rot=(r.uniform(-.5, .5), r.uniform(-.5, .5), r.uniform(0, 3)))
        elif i % 3 == 1: cyl((x, y, z), .12 * s, r.uniform(.6, 1.3) * s, m, rot=(r.uniform(1, 2), 0, r.uniform(0, 3)), verts=8)
        else: torus((x, y, z), .28 * s, .1 * s, TIRE if i % 2 else m, rot=(r.uniform(0, 1.5), 0, 0))
def coche_roto(c='ox', loc=(0, 0, 0), rot=(0, 0, 0), ruedas=True, s=1.0):
    n = node(loc, rot=rot); n.scale = (s, s, s); m = M(c, .6)
    prism([(-2, .3), (2, .3), (2.1, .65), (1.9, .85), (.8, .92), (-1.2, .92), (-2, .85)], 1.6, m, n)
    prism([(-1.2, .9), (.6, .9), (.2, 1.3), (-.9, 1.3)], 1.4, m, n)
    for sg in (-1, 1): box((-.3, sg * .71, 1.08), (1.0, .03, .22), DARK, n); box((1.5, sg * .81, .6), (.5, .03, .2), M('ox', .6, osc=1), n)
    box((.44, 0, 1.1), (.05, 1.2, .26), DARK, n, rot=(0, -.4, 0)); box((2.08, 0, .5), (.06, 1.2, .2), DARK, n)
    if ruedas:
        for x in (-1.3, 1.3):
            for sg in (-1, 1): cyl((x, sg * .76, .34), .34, .26, TIRE, n, rot=(pi / 2, 0, 0), verts=10)
    return n
def escombros(c='pi', seed=0, n=6, s=1.0, rebar=True):
    r = RND(seed)
    for i in range(n): box((r.uniform(-.5, .5) * s, r.uniform(-.3, .3) * s, r.uniform(.08, .25) * s), (r.uniform(.25, .6) * s, r.uniform(.2, .45) * s, r.uniform(.12, .3) * s), M(c, .45), rot=(r.uniform(-.4, .4), r.uniform(-.4, .4), r.uniform(0, 3)))
    if rebar: limb((0, 0, .1), (.3 * s, 0, .7 * s), .03, pm('ox'))
def velas(n=3, seed=0, c='ti'):
    r = RND(seed)
    for i in range(n):
        x, y, h = (i - (n - 1) / 2) * .22 + r.uniform(-.05, .05), r.uniform(-.1, .1), r.uniform(.2, .5)
        cyl((x, y, h / 2), .07, h, M(c, .1), verts=7); cyl((x, y, h + .1), .055, .2, pg('fu', 2), r2=0, verts=6); ball((x, y, h + .06), .04, pg('fu', 3))
def lapida(kind=0, s=1.0, moss=False, rota=False):
    m = M('pi', .45)
    if kind == 0:
        box((0, 0, .5 * s), (.9 * s, .3 * s, 1.0 * s), m); cyl((0, 0, 1.0 * s), .45 * s, .3 * s, m, rot=(pi / 2, 0, 0), verts=12)
        box((0, -.16 * s, .75 * s), (.12 * s, .03, .5 * s), M('pi', .3, osc=1)); box((0, -.16 * s, .85 * s), (.4 * s, .03, .12 * s), M('pi', .3, osc=1))
    elif kind == 1:
        box((0, 0, .9 * s), (.3 * s, .26 * s, 1.8 * s), m); box((0, 0, 1.25 * s), (1.1 * s, .26 * s, .3 * s), m); box((0, 0, .12 * s), (.8 * s, .5 * s, .24 * s), m)
    else:
        box((0, 0, .3 * s), (.9 * s, .3 * s, .6 * s), m, rot=(0, .12, 0)); box((.5 * s, -.3, .12), (.5 * s, .3 * s, .2 * s), m, rot=(.2, .3, .6))
    if moss: ball((-.2 * s, -.1, .1), .3 * s, M('ov', .4), scale=(1, .7, .5))
def domo(R, m, n=4, z0=0.0):
    for i in range(n):
        a0, a1 = (pi / 2) * i / n, (pi / 2) * (i + 1) / n
        cyl((0, 0, z0 + R * (sin(a0) + sin(a1)) / 2), R * cos(a0), R * (sin(a1) - sin(a0)), m, r2=max(.02, R * cos(a1)), verts=14)
# ------------------------------------------------ grandes ------------------------------------------------
def ruina(w=5.0, d=2.6, h=6.0, c='pi', seed=0, win='hi'):
    r = RND(seed); m = M(c, .4); n = 5
    box((0, 0, .1), (w, d, .2), M(c, .3, osc=1))
    for i in range(n):
        x = -w / 2 + (i + .5) * w / n; hh = h * (r.uniform(.45, 1.0) if i else 1.0)
        box((x, d / 2, hh / 2), (w / n + .02, .4, hh), m)
        for z in arange(1.2, hh - .7, 1.5): box((x, d / 2 - .21, z), (w / n * .5, .05, .75), DARK); box((x, d / 2 - .23, z - .42), (w / n * .6, .08, .08), M(c, .3))
        if r.random() < .5: limb((x, d / 2, hh), (x + .1, d / 2, hh + .5), .03, pm('ox'))
    for j in range(3):
        y = -d / 2 + (j + .5) * d / 3; hh = h * r.uniform(.25, .8)
        box((w / 2, y, hh / 2), (.4, d / 3 + .02, hh), m)
        for z in arange(1.2, hh - .7, 1.5): box((w / 2 + .21, y, z), (.05, d / 3 * .5, .75), DARK)
    for i in range(7): box((r.uniform(-w / 2, w / 2 - .5), r.uniform(-d / 2, 0), r.uniform(.2, .35)), (r.uniform(.3, .8), r.uniform(.3, .6), r.uniform(.2, .4)), m, rot=(r.uniform(-.4, .4), r.uniform(-.4, .4), r.uniform(0, 3)))
def gasolinera():
    m = M('ox', .5); w = M('ti', .35)
    for x in (-2.4, 2.4): box((x, 0, 1.5), (.3, .3, 3.0), M('pi', .4))
    box((0, 0, 3.15), (6.2, 2.6, .35), w); box((0, -1.31, 3.15), (6.2, .04, .2), m); box((0, 0, 3.4), (2.0, .2, .5), m); box((0, -.11, 3.4), (1.4, .03, .26), pm('or'))
    for x in (-.9, .9):
        box((x, 0, .7), (.6, .45, 1.4), m, bevel=.05); box((x, -.24, 1.0), (.4, .03, .3), DARK); box((x, -.24, .5), (.3, .03, .3), pm('hl')); limb((x + .3, -.1, 1.0), (x + .55, -.1, .4), .04, DARK)
    box((0, 0, .08), (3.0, 1.0, .16), M('pi', .4)); barril('ro', loc=(2.9, .6, 0)); neumatico(2, 1.0) if False else None
def cabana():
    m = M('ma', .5); box((0, 0, 1.0), (3.6, 2.6, 2.0), m)
    for z in (.5, 1.0, 1.5): box((0, -1.31, z), (3.6, .03, .06), M('ma', .3, osc=1))
    prism([(-2.1, 2.0), (2.1, 2.0), (0, 3.5)], 2.9, M('cu', .5)); prism([(-2.25, 1.9), (-2.0, 2.05), (0, 3.62), (2.0, 2.05), (2.25, 1.9), (0, 3.45)], 3.05, M('ov', .5, osc=1))
    box((-.7, -1.32, .75), (.8, .05, 1.5), DARK); box((.9, -1.32, 1.2), (.7, .05, .6), pg('fu', 1)); box((.9, -1.34, 1.2), (.08, .05, .6), m); box((.9, -1.34, 1.2), (.7, .05, .08), m)
    box((1.2, .5, 3.2), (.5, .5, 1.4), M('pi', .4)); roca('pi', .5, 3, 3, moss='ov', loc=(-2.2, -1.2, 0))
def palafito():
    m = M('ma', .5); d = M('cu', .5)
    for x in (-1.6, 1.6):
        for y in (-.8, .8): limb((x, y, 0), (x, y, 1.3), .1, d)
    box((0, 0, 1.35), (4.0, 2.2, .14), m); box((.3, .2, 2.1), (2.4, 1.5, 1.4), m)
    prism([(-1.1, 2.8), (1.7, 2.8), (.3, 3.6)], 1.9, M('ov', .5)); box((-.2, -.56, 1.95), (.6, .05, 1.1), DARK)
    for i in range(5): box((-3.0 - i * .0 + 0, -1.6 - i * .0, 0), (0, 0, 0), m)
    for i in range(4): box((-2.6 - i * .55, -.6, 1.2 - i * .28), (.5, 1.0, .08), m, rot=(0, -.45, 0))
    limb((-2.0, -.9, 1.4), (-2.0, -.9, 2.2), .05, d); ball((-2.0, -.9, 2.3), .14, pg('ve', 2)); barril('ov', toxic=True, s=.8, loc=(1.4, -.7, 1.42))
def iglu():
    m = M('hl', .12); domo(2.3, m, 5); cyl((0, -2.2, .55), .8, 1.2, m, rot=(pi / 2, 0, 0), verts=12); cyl((0, -2.82, .5), .55, .06, DARK, rot=(pi / 2, 0, 0), verts=12)
    for z, R in ((.6, 2.24), (1.2, 1.98), (1.75, 1.5)): torus((0, 0, z), R, .03, M('hl', .1, osc=1))
    monticulo('hl', 1.2);
def barco():
    h = M('ma', .5); n = node((0, 0, .2), rot=(.28, .06, 0))
    prism([(-3.4, .2), (-3.0, 1.9), (3.0, 1.7), (4.2, 2.0), (3.2, .3), (2.2, 0), (-2.6, 0)], 2.0, h, n)
    prism([(-3.0, 1.9), (3.0, 1.7), (3.0, 1.82), (-3.0, 2.02)], 2.1, M('cu', .4), n); box((-2.0, 0, 2.6), (1.8, 1.5, 1.3), M('ox', .5), n); box((-2.0, -.76, 2.75), (1.2, .04, .4), DARK, n)
    limb((.6, 0, 1.8), (1.2, .2, 4.6), .12, h, n); limb((.9, .1, 3.4), (2.2, .3, 3.8), .06, h, n); cyl((-2.4, 0, 3.6), .22, .8, IRON, n, verts=8)
    for x, z, r in ((-2.0, 3.3, .9), (2.6, 2.0, .8), (.2, 1.95, .7)): ball((x, 0, z), r, M('hl', .1), n, scale=(1.2, 1, .32))
    monticulo('hl', 2.0); cristales('ci', 3, 1.0, 3, loc=(3.6, -.8, 0))
def pila_coches():
    coche_roto('ox', (0, .2, 0), (0, 0, .1), False); coche_roto('ro', (.2, .1, 1.3), (.06, 0, -.25), False, .95); coche_roto('or', (-.3, 0, 2.5), (-.05, .08, .5), True, .9)
    neumatico(3, 1.1); chatarra(5, 1.2, 6)
def grua():
    y = M('or', .45); box((0, 0, .5), (2.4, 2.0, 1.0), M('hi', .3), bevel=.1)
    for s in (-1, 1): box((0, s * 1.05, .4), (3.0, .5, .8), TIRE, bevel=.2)
    box((0, 0, 1.6), (1.8, 1.6, 1.2), y, bevel=.06); box((.5, -.81, 1.8), (.7, .04, .6), DARK); box((-.9, 0, 1.5), (.6, 1.4, .9), M('hi', .3))
    limb((.6, 0, 2.2), (3.4, 0, 6.4), .16, y); limb((.2, 0, 2.2), (3.4, 0, 6.4), .08, y, r2=.08); limb((-.6, 0, 2.3), (3.4, 0, 6.4), .03, DARK)
    for t in (.25, .5, .75): limb((.6 + 2.8 * t, -.12, 2.2 + 4.2 * t), (.6 + 2.8 * t, .12, 2.2 + 4.2 * t), .2, DARK)
    limb((3.4, 0, 6.4), (3.4, 0, 3.6), .03, DARK); cyl((3.4, 0, 3.45), .7, .3, IRON, verts=12); cyl((3.4, 0, 3.25), .5, .12, pm('ro'), verts=10)
    box((3.5, 0, 3.0), (.5, .4, .3), M('ox', .5), rot=(.3, .2, .5))
def craneo_dragon():
    b = M('ti', .3)
    blob([(1.6, 0, .9, 1.0), (2.8, 0, .7, .7), (3.7, 0, .5, .5)], b, res=.12); ball((1.9, -.75, 1.1), .3, DARK); ball((3.5, -.35, .7), .12, DARK)
    for s in (-1, 1): limb((1.0, s * .5, 1.5), (-.4, s * 1.1, 2.6), .22, b, r2=.04)
    for i in range(5): cyl((2.4 + i * .32, -.5, .22), .07, .35, b, r2=0, verts=5, rot=(pi, 0, 0))
    for i in range(5):
        x = .3 - i * .85; hh = 2.0 - i * .22
        for s in (-1, 1): limb((x, 0, .4), (x - .2, s * .9, hh * .7), .1, b); limb((x - .2, s * .9, hh * .7), (x - .1, s * .35, hh), .08, b, r2=.03)
        ball((x, 0, .4), .22, b)
    limb((.9, 0, .5), (-3.4, 0, .35), .14, b, r2=.08)
def volcancito():
    m = M('hi', .5); cyl((0, 0, 1.3), 3.0, 2.6, m, r2=1.0, verts=11); cyl((0, 0, 2.62), .85, .06, pg('fu', 2), verts=10); cyl((0, 0, 2.66), .5, .06, pg('fu', 3), verts=8)
    for a, L in ((-1.2, 2.6), (-2.2, 2.0), (-.5, 1.6)):
        limb((cos(a) * .95, sin(a) * .95, 2.6), (cos(a) * (1 + L * .75), sin(a) * (1 + L * .75), 2.6 - L * .95), .14, pg('fu', 1), r2=.07)
        limb((cos(a) * .95, sin(a) * .95, 2.62), (cos(a) * (1 + L * .4), sin(a) * (1 + L * .4), 2.62 - L * .5), .08, pg('fu', 2), r2=.03)
    roca('hi', .8, 4, 4, glow='fu', loc=(2.6, -1.6, 0)); roca('hi', .6, 5, 3, loc=(-2.8, -1.2, 0))
def torre_neon():
    m = M('hi', .2); box((0, 0, 3.4), (2.6, 2.2, 6.8), m); box((0, 0, 7.0), (2.0, 1.6, .5), DARK); limb((.6, 0, 7.2), (.6, 0, 8.6), .04, IRON); ball((.6, 0, 8.6), .1, pg('ro', 2))
    for z in arange(.9, 6.4, .9):
        box((0, -1.11, z), (2.2, .03, .12), pg('ci', 1 if int(z * 3) % 2 else 2)); box((1.31, 0, z), (.03, 1.8, .12), pg('mg', 1))
    box((-1.7, -.6, 4.6), (.16, 1.0, 2.8), DARK); box((-1.7, -1.12, 4.6), (.9, .06, 2.6), pg('mg', 2))
    for i, z in enumerate((5.5, 4.9, 4.3, 3.7)): box((-1.7 + (.12 if i % 2 else -.12), -1.16, z), (.5 if i % 2 else .34, .04, .22), pg('hl', 3))
    box((0, -1.12, .9), (.9, .05, 1.6), DARK); box((0, -1.14, 1.8), (1.1, .05, .14), pg('ci', 3))
def pantalla():
    m = M('hi', .2); box((0, 0, .5), (5.0, 1.6, 1.0), m, bevel=.1);
    for x in (-1.8, 1.8): box((x, 0, 2.0), (.4, .4, 2.6), m)
    box((0, 0, 3.6), (5.4, .5, 2.6), DARK); box((0, -.27, 3.6), (5.0, .04, 2.2), pg('ci', 0)); box((-.6, -.3, 3.8), (2.6, .04, .9), pg('ci', 2)); box((1.2, -.3, 3.0), (2.0, .04, .3), pg('mg', 2)); box((-1.6, -.3, 3.0), (1.0, .04, .3), pg('or', 2))
    ball((1.6, -.32, 4.0), .34, pg('mg', 3), scale=(1, .1, 1)); box((0, -.82, .5), (4.4, .04, .12), pg('mg', 1))
    for x in (-2.2, -1.1, 0, 1.1, 2.2): box((x, -.82, .8), (.5, .04, .12), pg('ci', 1))
def mausoleo():
    m = M('pi', .45); box((0, 0, .15), (4.2, 3.2, .3), m); box((0, .2, 1.7), (3.4, 2.4, 2.8), m)
    for x in (-1.5, -.75, .75, 1.5): cyl((x, -1.25, 1.6), .17, 2.6, m, verts=8)
    prism([(-2.1, 3.0), (2.1, 3.0), (0, 4.3)], 3.0, m); prism([(-2.25, 2.95), (2.25, 2.95), (2.25, 3.1), (-2.25, 3.1)], 3.2, M('pi', .3, osc=1))
    box((0, -1.02, 1.3), (1.0, .06, 2.0), DARK); cyl((0, -1.02, 2.3), .5, .06, DARK, rot=(pi / 2, 0, 0), verts=10); box((0, -1.06, 1.3), (.5, .04, .3), pg('vi', 1))
    box((0, -1.4, 4.4), (.14, .14, .8), m); box((0, -1.4, 4.55), (.5, .14, .14), m); velas(3, 1); ball((-1.6, -1.2, .45), .5, M('ov', .4), scale=(1, .7, .4))
def angel():
    m = M('pi', .4); box((0, 0, .5), (1.6, 1.6, 1.0), m, bevel=.06); box((0, 0, 1.1), (1.2, 1.2, .3), m)
    cyl((0, 0, 2.2), .6, 2.0, m, r2=.34, verts=10); ball((0, 0, 3.55), .34, m); limb((0, -.3, 3.0), (0, -.5, 2.5), .13, m); limb((.3, -.2, 3.0), (.2, -.5, 2.5), .13, m)
    for s in (-1, 1): prism([(s * .3, 3.2), (s * 1.6, 4.4), (s * 1.9, 3.4), (s * 1.5, 2.2), (s * .5, 2.3)], .16, m, loc=(0, .3, 0))
    ball((-.4, -.6, 1.3), .3, M('ov', .4), scale=(1, .6, .4)); torus((0, 0, 3.95), .22, .03, pg('or', 2))
def monolito(h=2.6, s=1.0, glow='mg', hover=.5):
    m = pm('vi', metal=True, grain=.15, osc=1)
    cyl((0, 0, hover + h * .75 * s), .45 * s, h * .5 * s, m, r2=.03, verts=5); cyl((0, 0, hover + h * .25 * s), .03, h * .5 * s, m, r2=.45 * s, verts=5)
    box((0, -.3 * s, hover + h * .5 * s), (.06, .2, h * .35 * s), pg(glow, 2)); box((0, -.31 * s, hover + h * .58 * s), (.3 * s, .2, .06), pg(glow, 3))
    for a in (.5, 2.5, 4.4): ball((cos(a) * .8 * s, sin(a) * .5 * s, hover + .3 + sin(a * 3) * .3), .12 * s, m)
    cyl((0, 0, .02), .5 * s, .03, pg('vi', 0), verts=10)
def pilar_ruina(h=2.4, s=1.0, glow='ci'):
    m = M('pi', .45); cyl((0, 0, .15), .6 * s, .3, m, verts=6); cyl((0, 0, h / 2), .42 * s, h, m, verts=6); box((.1, 0, h + .12), (.9 * s, .7 * s, .24), m, rot=(.1, .2, .3))
    for z in (h * .3, h * .55, h * .8): torus((0, 0, z), .43 * s, .035, pg(glow, 2))
def aro_portal(R=1.0, c='vi', g='mg', z=None):
    z = R + .25 if z is None else z
    torus((0, 0, z), R, .16 * R + .04, pm(c, metal=True, osc=1), rot=(pi / 2, 0, 0)); cyl((0, .02, z), R * .92, .04, pg(c, 0), rot=(pi / 2, 0, 0), verts=14)
    cyl((0, -.02, z), R * .62, .04, pg(g, 1), rot=(pi / 2, 0, 0), verts=12); cyl((0, -.05, z), R * .3, .04, pg(g, 3), rot=(pi / 2, 0, 0), verts=10)
    box((0, 0, .12), (R * 1.4, .6, .24), M('pi', .4))
def arco_alien():
    m = M('pi', .45); v = pm('vi', metal=True, osc=1)
    for s in (-1, 1):
        cyl((s * 2.2, 0, 1.6), .6, 3.2, m, r2=.45, verts=6); box((s * 2.2, 0, .2), (1.6, 1.4, .4), m)
        limb((s * 2.2, 0, 3.2), (s * 1.3, 0, 5.0), .4, m, r2=.34); torus((s * 2.2, 0, 1.2), .6, .05, pg('mg', 2)); torus((s * 2.2, 0, 2.2), .55, .05, pg('mg', 2))
    limb((-1.3, 0, 5.0), (0, 0, 5.6), .34, m, r2=.3); limb((1.3, 0, 5.0), (.5, 0, 5.45), .34, m, r2=.2)
    ball((0, 0, 4.2), .5, pg('vi', 2)); ball((-.12, -.3, 4.3), .22, pg('vi', 3)); cristales('vi', 4, 1.0, 2, True, loc=(-3.2, -.8, 0)); escombros('pi', 5, 5, 1.2, False)
def portal_grande():
    aro_portal(2.6, 'vi', 'mg', 3.0); m = M('pi', .45)
    for s in (-1, 1): box((s * 2.9, 0, .6), (1.0, 1.2, 1.2), m, bevel=.08); cyl((s * 2.9, 0, 1.6), .3, .9, pm('vi', metal=True), r2=.03, verts=5)
    box((0, -.5, .1), (4.0, 1.2, .2), m); cristales('vi', 3, .8, 7, loc=(3.6, -.9, 0))
def arbol_gigante(): roble(7.5, 've', 4, big=2.3); setas('ci', 4, 1.6, True, 2)
def mangle(): roble(7.0, 'ov', 9, dead=True, moss='ov', big=2.2, tm='cu'); charco('ve', 1.4, True, True)

# ------------------------------------------------ tabla de mundos ------------------------------------------------
L = lambda f, *a, **k: (lambda: f(*a, **k))
def varios(*fs): return lambda: [f() for f in fs]
def neon_maquina(c='ci'):
    box((0, 0, 1.0), (1.1, .8, 2.0), M('hi', .2), bevel=.05); box((-.12, -.41, 1.25), (.62, .04, 1.1), pg(c, 1)); box((.36, -.41, 1.2), (.2, .04, .7), DARK)
    for i in range(3):
        for j in range(3): box((-.3 + j * .18, -.44, 1.6 - i * .3), (.1, .03, .16), pg(('mg', 'or', 'ci')[(i + j) % 3], 2))
    box((0, -.41, .35), (.7, .04, .25), DARK); box((0, -.42, 1.93), (.9, .04, .1), pg(c, 3))
def neon_cartel(): limb((0, 0, 0), (0, 0, 2.6), .06, IRON); box((.35, 0, 2.1), (1.2, .12, .9), DARK); box((.35, -.08, 2.25), (1.0, .04, .24), pg('mg', 2)); box((.2, -.08, 1.9), (.7, .04, .2), pg('ci', 2)); box((0, 0, .08), (.5, .5, .16), IRON)
def neon_holo(c='ci'):
    cyl((0, 0, .15), .5, .3, M('hi', .2), verts=10); cyl((0, 0, .32), .36, .06, pg(c, 2), verts=10)
    for z, r in ((.8, .28), (1.25, .38), (1.7, .28)): torus((0, 0, z), r, .03, pg(c, 2))
    cyl((0, 0, 1.25), .12, 1.0, pg(c, 3), r2=.12, verts=6); ball((0, 0, 1.25), .22, pg(c, 3), scale=(1, 1, 1.5))
def neon_bolardo(): cyl((0, 0, .5), .22, 1.0, M('hi', .2), verts=8); cyl((0, 0, 1.04), .2, .1, pg('ci', 3), verts=8); torus((0, 0, .55), .225, .03, pg('mg', 2)); box((0, 0, .04), (.6, .6, .08), IRON)
def geiser(): cyl((0, 0, .4), .75, .8, M('hi', .5), r2=.3, verts=9); cyl((0, 0, .81), .26, .04, pg('fu', 2), verts=8); blob([(0, 0, 1.3, .3), (.1, 0, 1.8, .36), (-.1, 0, 2.3, .28)], M('hl', .1))
def basalto(n=6, s=1.0, seed=0, glow=None):
    r = RND(seed)
    for i in range(n):
        a = tau * i / n; d = 0 if i == 0 else .55 * s; h = (2.4 if i == 0 else r.uniform(.8, 2.0)) * s
        cyl((cos(a) * d, sin(a) * d * .7, h / 2), .34 * s, h, M('hi', .4), verts=6); cyl((cos(a) * d, sin(a) * d * .7, h), .3 * s, .03, M('pi', .3), verts=6)
    if glow: charco('fu', .9 * s, True)
def obsidiana(s=1.0): cristales('hi', 4, s, 11); ball((0, -.2, .3), .08, pg('fu', 2))
def motor(): box((0, 0, .4), (1.0, .7, .7), M('hi', .4), bevel=.05); [cyl((x, 0, .85), .12, .25, STEEL, verts=8) for x in (-.3, 0, .3)]; cyl((.6, 0, .4), .25, .15, M('ox', .5), rot=(0, pi / 2, 0), verts=10); box((0, -.36, .3), (.6, .03, .2), M('ox', .5))
def tundra_tronco(): tocon(.9, 'cu'); ball((0, 0, .7), .42, M('hl', .1), scale=(1, 1, .4))
def muneco(): ball((0, 0, .45), .5, M('hl', .12)); ball((0, 0, 1.1), .36, M('hl', .12)); cyl((.3, -.2, 1.1), .06, .3, pm('fu'), r2=0, rot=(pi / 2 + .6, 0, -.9), verts=6); [ball((.14 + i * .1 * 0, -.3, 1.2), .0, DARK) for i in range(1)]; ball((.12, -.32, 1.22), .05, DARK); ball((.28, -.22, 1.24), .05, DARK); limb((-.4, 0, .7), (-.9, 0, 1.1), .03, pm('ma')); limb((.4, 0, .7), (.9, .1, 1.0), .03, pm('ma'))
def tapa(): cyl((0, 0, .03), .55, .06, M('hi', .3, metal=True), verts=12); box((0, 0, .07), (.8, .08, .02), DARK); box((0, 0, .07), (.08, .8, .02), DARK)
def bolsa(): blob([(0, 0, .3, .4), (.25, 0, .25, .32), (-.1, .1, .5, .22)], M('hi', .2)); ball((-.1, .05, .72), .08, M('hi', .2))
def papel(): box((0, 0, .02), (.5, .36, .02), pm('hl'), rot=(0, 0, .5)); box((.3, .1, .03), (.4, .3, .02), pm('ti'), rot=(0, 0, -.3)); box((.02, -.02, .035), (.3, .04, .01), DARK, rot=(0, 0, .5))
def botella(): cyl((0, 0, .09), .08, .5, pm('ve', metal=True), rot=(0, pi / 2, .4), verts=8); cyl((.3, .13, .09), .04, .16, pm('ve', metal=True), rot=(0, pi / 2, .4), verts=6); cyl((-.3, -.3, .14), .1, .28, pm('ro', metal=True), verts=8)
def engranaje(): cyl((0, 0, .06), .36, .12, M('ac', .2, metal=True), verts=12); cyl((0, 0, .08), .12, .12, DARK, verts=8); [box((cos(a) * .4, sin(a) * .4, .06), (.16, .12, .12), M('ac', .2, metal=True), rot=(0, 0, a)) for a in arange(0, tau, tau / 8)]
def tubo(): cyl((0, 0, .14), .14, 1.1, M('ox', .5), rot=(0, pi / 2, .5), verts=10); cyl((-.3, .3, .1), .1, .7, STEEL, rot=(0, pi / 2, -.4), verts=8)
def chapa(): box((0, 0, .06), (.9, .6, .04), M('ox', .6), rot=(.1, .12, .4)); box((.3, -.2, .1), (.5, .4, .04), M('pi', .4, metal=True), rot=(-.1, .1, -.3))
def tuercas(): [torus((x, y, .05), .1, .045, STEEL) for x, y in ((-.3, 0), (.1, .15), (.25, -.15))]; cyl((-.05, -.2, .05), .05, .3, STEEL, rot=(0, pi / 2, 1), verts=6)
def lata(): cyl((0, 0, .2), .16, .4, M('ro', .3), verts=10); cyl((0, 0, .41), .1, .04, STEEL, verts=8); cyl((.18, -.05, .32), .03, .2, STEEL, rot=(0, .8, 0), verts=5); charco('hi', .4)
def muelle(): [torus((0, 0, .08 + i * .1), .16, .035, STEEL) for i in range(5)]
def tapacubos(): cyl((0, 0, .03), .38, .06, STEEL, verts=12); cyl((0, 0, .06), .12, .04, DARK, verts=8)
def brasa(): roca('hi', .32, 6, 3, glow='fu')
def ceniza(): monticulo('pi', .8, .4); ball((.1, -.2, .12), .06, pg('fu', 1))
def respiradero(): cyl((0, 0, .12), .4, .24, M('hi', .5), r2=.2, verts=8); cyl((0, 0, .25), .16, .03, pg('fu', 2), verts=7)
def tocon_quemado(): cyl((0, 0, .3), .3, .6, M('hi', .5, osc=1), r2=.2, verts=8); ball((.08, -.2, .35), .06, pg('fu', 1)); limb((0, 0, .5), (.25, 0, .9), .06, M('hi', .4, osc=1), r2=.02)
def luz_suelo(c='ci'): box((0, 0, .05), (1.1, .3, .1), IRON); box((0, 0, .11), (.9, .16, .03), pg(c, 2)); box((0, 0, .12), (.5, .08, .03), pg(c, 3))
def cable(): torus((0, 0, .06), .34, .06, DARK); torus((.05, 0, .14), .3, .06, M('hi', .2)); limb((.3, 0, .08), (.8, -.3, .04), .05, DARK); ball((.8, -.3, .05), .07, pg('mg', 2))
def dron_roto(): box((0, 0, .14), (.5, .4, .2), M('hi', .3), rot=(.2, .1, .4)); [limb((0, 0, .16), (cos(a) * .5, sin(a) * .4, .1), .04, IRON) for a in (.6, 2.3, 3.9, 5.4)]; ball((.12, -.2, .2), .07, pg('ro', 2))
def caja_tech(): box((0, 0, .3), (.7, .6, .6), M('hi', .25), bevel=.05); box((0, -.31, .32), (.5, .03, .08), pg('ci', 2)); box((.2, -.31, .48), (.12, .03, .06), pg('mg', 2))
def antena(): cyl((0, 0, .08), .2, .16, IRON, verts=8); limb((0, 0, .1), (.1, 0, 1.2), .03, STEEL); ball((.1, 0, 1.24), .07, pg('ro', 2)); torus((.06, 0, .7), .12, .02, STEEL, rot=(pi / 2, 0, 0))
def rejilla(): box((0, 0, .03), (.9, .7, .05), IRON); [box((x, 0, .06), (.08, .56, .02), DARK) for x in (-.3, -.1, .1, .3)]
def urna(): cyl((0, 0, .1), .2, .2, M('pi', .4), verts=8); ball((0, 0, .45), .3, M('pi', .4), scale=(1, 1, 1.1)); cyl((0, 0, .78), .14, .12, M('pi', .4), verts=8); ball((0, 0, .88), .08, M('pi', .4))
def losa(): box((0, 0, .06), (1.2, .7, .12), M('pi', .45), rot=(0, 0, .2)); box((0, 0, .13), (.5, .08, .02), M('pi', .3, osc=1), rot=(0, 0, .2)); box((0, 0, .13), (.08, .3, .02), M('pi', .3, osc=1), rot=(0, 0, .2))
def cruz_peq(): lapida(1, .55)
def flotantes(): [(ball((x, y, z), r, pm('vi', metal=True, grain=.2, osc=1), scale=(1, .8, .7)), cyl((x, y, .02), r * .8, .02, pg('vi', 0), verts=8)) for x, y, z, r in ((-.3, 0, .5, .2), (.2, .1, .8, .15), (.35, -.1, .35, .12))]
def runa(): cyl((0, 0, .05), .5, .1, M('hi', .3), verts=7); box((0, 0, .11), (.5, .07, .02), pg('mg', 2)); box((-.1, .1, .11), (.07, .4, .02), pg('mg', 2)); box((.15, -.1, .11), (.07, .3, .02), pg('mg', 3))
def estrella(): cyl((0, 0, .45), .16, .5, pg('hl', 3), r2=0, verts=4); cyl((0, 0, .15), 0.01, .3, pg('vi', 3), r2=.16, verts=4); box((0, 0, .3), (.6, .04, .04), pg('vi', 3)); cyl((0, 0, .02), .25, .02, pg('vi', 1), verts=8)
def tentaculo(): [limb(a, b, r, M('vi', .35), r2=r * .75) for a, b, r in (((0, 0, 0), (.1, 0, .4), .16), ((.1, 0, .4), (.3, 0, .75), .12), ((.3, 0, .75), (.25, 0, 1.05), .09), ((.25, 0, 1.05), (.05, 0, 1.2), .06))]; [ball((x, -.12, z), .04, pg('mg', 2)) for x, z in ((.08, .3), (.22, .6), (.28, .9))]
def fatuo(c='ci'): ball((0, 0, .5), .2, pg(c, 2)); ball((-.03, -.05, .54), .1, pg(c, 3)); cyl((0, 0, .85), .12, .4, pg(c, 1), r2=0, verts=6); cyl((0, 0, .02), .22, .02, pg(c, 0), verts=8)
def nenufar(): cyl((0, 0, .02), .4, .03, M('ve', .2), verts=10); cyl((.45, .2, .02), .25, .03, M('ve', .2), verts=8); ball((.05, 0, .1), .1, pm('mg'));
def barro(): monticulo('cu', .8, .4); ball((.2, -.2, .12), .07, pg('ve', 2))
def brote(): limb((0, 0, 0), (.05, 0, .5), .05, M('ov', .2)); ball((.05, 0, .58), .14, pg('ve', 2)); ball((.02, -.08, .62), .06, pg('ve', 3)); hierba('ov', 3, .3, 4)
def flores(c='mg'): hierba('ov', 4, .35, 2); [ball((x, y, z), .08, pg(c, 2)) for x, y, z in ((-.2, -.05, .35), (.1, -.1, .42), (.25, .05, .3))]
def tronquito(): cyl((0, 0, .14), .14, 1.0, M('ma', .45), rot=(0, pi / 2, .4), verts=8); ball((.3, .2, .2), .14, M('ov', .4), scale=(1, 1, .5))
def carambano(): cristales('ci', 3, .5, 5); monticulo('hl', .6)
def huella(): piedritas('hl', 3, 4, .16); hierba('ti', 3, .3, 9)
W = {
 'carretera': ([L(cactus), L(roca, 'ti', 1.0, 2), L(senal, 0), L(barril, 'ox')],
               [varios(L(coche_roto, 'ox', (0, 0, 0), (0, .05, .2)), L(roca, 'ti', .6, 4, 3, loc=(-2.4, -1.0, 0)), L(arbusto, 'ov', 1, 2, True)), gasolinera],
               [L(cactus, 1.0, .5), L(piedritas, 'ti', 1), L(huesos), L(arbusto, 'ti', 1, 3, True), L(neumatico), cono, L(craneo, 1.3, (0, 0, 0), True), L(hierba, 'ov', 6, .5, 5)]),
 'ciudad': ([L(farola, True), L(contenedor, 'ov'), hidrante, L(barricada)],
            [L(ruina, 5.0, 2.6, 6.2, 'pi', 3), varios(L(coche_roto, 'or', (0, 0, 1.55), (pi, 0, .15), True), L(escombros, 'pi', 2, 6, 1.6), L(barricada))],
            [L(escombros, 'pi', 1), bolsa, papel, tapa, botella, cono, L(neumatico), L(hierba, 'ov', 5, .45, 7)]),
 'bosque': ([L(pino, 3.8, 've'), L(roble, 3.2, 've', 2), L(tocon), L(roca, 'pi', 1.0, 5, moss='ov')],
            [arbol_gigante, cabana],
            [L(setas, 'ci', 3, 1.0, True), L(hierba, 've', 7, .55, 1), L(arbusto, 've', .8, 4, fruit='ro'), L(hojas), L(flores, 'mg'), tronquito, L(setas, 'ro', 3), L(piedritas, 'pi', 6)]),
 'pantano': ([L(roble, 3.4, 'ov', 5, True, 'ov', 1.0, 'cu'), L(barril, 've', False, True), L(juncos, 2.2, 8), L(roca, 'ov', 1.0, 7, moss='ve')],
             [mangle, palafito],
             [nenufar, L(juncos, 1.1, 5, 2), L(charco, 've', .6, True, True), L(setas, 'vi', 3), L(huesos), L(barril, 've', True, True), barro, brote]),
 'tundra': ([L(pino, 3.8, 'ov', True), L(cristales, 'ci', 5, 1.2, 1), L(roca, 'pi', 1.0, 8, snow=True), muneco],
            [iglu, barco],
            [L(monticulo, 'hl', 1.0), carambano, L(arbusto, 'ov', .8, 6, snow=True), L(cristales, 'ci', 2, .5, 4), L(piedritas, 'pi', 2, 3, .24, True), tundra_tronco, huella, L(arbusto, 'ti', .9, 8, True)]),
 'desguace': ([L(neumatico, 4, 1.15), L(chatarra, 1), L(barril, 'ro'), motor],
              [pila_coches, grua],
              [L(neumatico), engranaje, tubo, chapa, tuercas, lata, muelle, tapacubos]),
 'volcan': ([L(basalto, 6, 1.0, 1), L(roca, 'hi', 1.0, 9, glow='fu'), geiser, L(obsidiana, 1.2)],
            [craneo_dragon, volcancito],
            [brasa, L(huesos), ceniza, respiradero, L(roca, 'hi', .4, 12, 3), tocon_quemado, L(obsidiana, .5), L(craneo, 1.2)]),
 'neon': ([neon_maquina, neon_cartel, neon_holo, neon_bolardo],
          [torre_neon, pantalla],
          [L(luz_suelo, 'ci'), cable, dron_roto, caja_tech, botella, antena, L(luz_suelo, 'mg'), rejilla]),
 'necropolis': ([L(lapida, 0, 1.2), L(lapida, 1, 1.1), L(roble, 3.2, 'ov', 11, True, None, 1.0, 'cu'), varios(L(velas, 4, 2), L(craneo, 1.0, (-.5, -.2, 0)), L(craneo, .9, (.45, .1, 0)))],
                [mausoleo, angel],
                [L(lapida, 2, .9), L(huesos), L(craneo, 1.2), L(velas, 3), L(arbusto, 'ti', .9, 5, True), cruz_peq, urna, losa]),
 'abismo': ([L(monolito), L(cristales, 'vi', 5, 1.2, 3, True), L(pilar_ruina), L(aro_portal, .9)],
            [arco_alien, portal_grande],
            [L(cristales, 'vi', 3, .5, 6, True), flotantes, runa, estrella, tentaculo, L(charco, 'vi', .6, True, False, 'mg'), L(pilar_ruina, .8, .7), L(fatuo, 'mg')]),
}
for wid, (sm, big, deco) in W.items():
    for i, f in enumerate(sm): sprite('o_%s_%d' % (wid, i), f, 1, (92, 104), None, pitch=32, foot=9, ppu=18)
    for i, f in enumerate(big): sprite('o_%s_%d' % (wid, 4 + i), f, 1, (192, 196), None, pitch=32, foot=42)
    for i, f in enumerate(deco): sprite('d_%s_%d' % (wid, i), f, 1, (68, 68), None, pitch=32, foot=12, ppu=21)
