# COCHES de combate: car_<id>, 24 direcciones, pitch 48. Paleta maestra (ESTILO.md). Eje +X = morro.
exec(open(os.path.join(ROOT, 'paleta.py'), encoding='utf8').read())
TIRE = pm('hi', grain=.15, osc=1); HUB = pm('ac', metal=True); STEEL = pm('ac', metal=True); IRON = pm('hi', metal=True); DARK = pm('hi', osc=1)
RUST = pm('ox', grain=.5); _c = RAMPS['cian']; GLASS = mat(_c[1], metal=True, ramp=[_c[0], _c[0], _c[0], _c[1], _c[2]])
def ruedas(xs, y, r, w=.34, hub=None, rs=None):
    for i, x in enumerate(xs):
        rr = rs[i] if rs else r
        for s in (-1, 1):
            cyl((x, s * y, rr), rr, w, TIRE, rot=(pi / 2, 0, 0), verts=14); cyl((x, s * (y + w / 2), rr), rr * .55, .06, hub or HUB, rot=(pi / 2, 0, 0), verts=10)
            cyl((x, s * (y + w / 2 + .03), rr), rr * .2, .05, DARK, rot=(pi / 2, 0, 0), verts=8)
def faros(x, y, z, c='fu', t=3, sz=(.1, .3, .18)):
    for s in (-1, 1): box((x, s * y, z), sz, pg(c, t))
def pinchos(x, z, ys, l=.5, r=.11, m=None):
    for y in ys: cyl((x + l / 2, y, z), r, l, m or STEEL, rot=(0, pi / 2, 0), r2=0, verts=8)
def oxl(pts, yw):
    """parches de oxido en los laterales: (x, z, ancho, alto)"""
    for x, z, w, h in pts:
        for s in (-1, 1): box((x, s * (yw + .006), z), (w, .03, h), RUST)
def oxt(pts):
    for x, y, z, sx, sy in pts: box((x, y, z + .006), (sx, sy, .03), RUST)
def escape(x, y, z, l=.5, r=.08, fuego=False):
    for s in (-1, 1):
        cyl((x - l / 2, s * y, z), r, l, STEEL, rot=(0, pi / 2, 0), verts=8)
        if fuego: cyl((x - l - .25, s * y, z), r * 1.3, .5, pg('fu', 2), rot=(0, pi / 2, 0), r2=0, verts=8); cyl((x - l - .12, s * y, z), r * .8, .25, pg('fu', 3), rot=(0, pi / 2, 0), r2=0, verts=8)

def buggy():
    Y = pm('or', grain=.35); CU = pm('cu', grain=.2)
    box((0, 0, .62), (3.3, 1.2, .16), IRON)
    prism([(-1.4, .6), (1.7, .6), (2.05, .8), (1.0, 1.05), (-1.4, 1.05)], 1.2, Y)
    prism([(1.0, 1.05), (2.05, .8), (2.1, .86), (1.05, 1.12)], 1.25, RUST)
    for s in (-1, 1):
        limb((.9, s * .6, 1.05), (.25, s * .6, 1.85), .07, IRON); limb((.25, s * .6, 1.85), (-1.15, s * .6, 1.8), .07, IRON); limb((-1.15, s * .6, 1.8), (-1.75, s * .6, .95), .07, IRON)
        limb((-.45, s * .6, 1.05), (-.45, s * .6, 1.82), .06, IRON)
    limb((.25, -.6, 1.85), (.25, .6, 1.85), .07, IRON); limb((-1.15, -.6, 1.8), (-1.15, .6, 1.8), .07, IRON)
    box((-.2, 0, 1.25), (.5, .9, .6), CU, bevel=.08); box((.55, 0, 1.2), (.1, .7, .3), DARK)
    box((-1.45, 0, 1.2), (.75, .95, .42), IRON, bevel=.06)
    for s in (-1, 1): cyl((-1.5, s * .3, 1.62), .08, .5, STEEL, verts=8); ball((.3, s * .35, 2.0), .14, pg('fu', 3))
    box((-1.45, 0, 1.44), (.4, .5, .08), RUST)
    ruedas((1.4, -1.4), .98, .58, .42)
    box((2.1, 0, .62), (.16, 1.9, .16), IRON); pinchos(2.15, .62, (-.8, -.4, 0, .4, .8), .55)
    box((-1.95, .35, 1.0), (.25, .4, .5), pm('ro', grain=.2), bevel=.04)
    oxl([(.3, .82, .5, .2), (-.9, .9, .4, .16)], .6)
sprite('car_buggy', buggy, 1, (88, 76), None, pitch=48, foot=30, directions=24)

def muscle():
    R_ = pm('ro', metal=True, grain=.2)
    prism([(-2.2, .36), (2.2, .36), (2.3, .72), (2.15, .9), (.7, .98), (-1.2, .98), (-2.15, .92), (-2.3, .62)], 1.78, R_)
    prism([(-1.3, .98), (.6, .98), (.1, 1.4), (-.95, 1.4)], 1.5, GLASS); prism([(-1.0, 1.38), (.16, 1.38), (.1, 1.47), (-.95, 1.47)], 1.56, R_)
    box((1.45, 0, .955), (1.5, .42, .05), pm('hl')); box((-.42, 0, 1.47), (1.1, .42, .04), pm('hl')); box((-1.7, 0, .96), (.9, .42, .05), pm('hl'))
    box((1.25, 0, 1.16), (.62, .5, .36), STEEL, bevel=.05); box((1.3, 0, 1.38), (.5, .62, .1), IRON)
    for x in (1.05, 1.25, 1.45): box((x, 0, 1.16), (.06, .54, .3), DARK)
    ruedas((1.4, -1.4), .82, .44, .42, rs=(.42, .5))
    box((2.32, 0, .5), (.16, 1.85, .22), STEEL); pinchos(2.36, .5, (-.75, -.38, 0, .38, .75), .55)
    faros(2.3, .62, .76); faros(-2.3, .62, .76, 'ro', 2, (.08, .34, .14))
    for s in (-1, 1): cyl((-.3, s * .93, .34), .07, 1.6, STEEL, rot=(0, pi / 2, 0), verts=8)
    oxl([(-1.6, .7, .6, .22), (.9, .62, .5, .18), (-.3, .5, .4, .14)], .89); oxt([(-1.9, .55, .95, .4, .3), (1.8, -.6, .93, .35, .3)])
sprite('car_muscle', muscle, 1, (88, 76), None, pitch=48, foot=30, directions=24)

def pickup():
    O = pm('ov', grain=.3)
    prism([(-2.3, .5), (2.3, .5), (2.36, .85), (2.2, 1.05), (1.0, 1.1), (-2.3, 1.1)], 1.82, O)
    prism([(-.45, 1.1), (1.0, 1.1), (.75, 1.64), (-.4, 1.64)], 1.6, GLASS); box((.17, 0, 1.68), (1.22, 1.68, .1), O)
    box((-1.4, 0, 1.11), (1.62, 1.5, .04), DARK)
    for s in (-1, 1): box((-1.4, s * .86, 1.2), (1.75, .1, .22), O)
    box((-2.27, 0, 1.2), (.1, 1.8, .22), O)
    cyl((-1.4, 0, 1.3), .32, .4, IRON, verts=10); cyl((-1.4, 0, 1.7), .1, .5, IRON, verts=8)
    box((-1.25, 0, 2.0), (.8, .3, .3), IRON, bevel=.04); cyl((-.3, 0, 2.02), .07, 1.4, STEEL, rot=(0, pi / 2, 0), verts=8); cyl((.42, 0, 2.02), .11, .2, IRON, rot=(0, pi / 2, 0), verts=8)
    box((-1.0, 0, 2.05), (.08, .9, .55), IRON); box((-1.5, .3, 1.95), (.35, .3, .3), pm('ov', osc=1))
    box((2.4, 0, .75), (.12, 1.7, .5), IRON); box((2.46, 0, .62), (.1, 1.9, .14), IRON); pinchos(2.46, .9, (-.55, 0, .55), .4)
    for y in (-.5, -.17, .17, .5): ball((.5, y, 1.8), .11, pg('fu', 3))
    faros(2.36, .68, .92); faros(-2.32, .7, .9, 'ro', 2, (.06, .3, .16))
    ruedas((1.45, -1.45), .9, .52, .4)
    oxl([(.2, .8, .6, .2), (-1.7, .72, .5, .2), (1.6, .66, .4, .14)], .91); oxt([(1.6, .3, 1.08, .5, .4)])
    ball((1.5, 0, 1.085), .28, pm('hl'), scale=(1, 1, .08))
sprite('car_pickup', pickup, 1, (88, 80), None, pitch=48, foot=30, directions=24)

def fuego():
    B = pm('hi', metal=True)
    prism([(-2.2, .28), (2.3, .28), (2.42, .5), (1.0, .76), (-1.6, .82), (-2.28, .7)], 1.88, B)
    prism([(-1.2, .8), (.9, .76), (.2, 1.12), (-.8, 1.14)], 1.4, GLASS); box((-.3, 0, 1.14), (.9, 1.3, .04), B)
    box((-2.12, 0, 1.12), (.32, 1.86, .07), B)
    for s in (-1, 1):
        box((-2.1, s * .7, .95), (.1, .08, .3), B)
        prism([(2.3, .36), (1.3, .4), (1.0, .62), (.6, .42), (.2, .58), (-.3, .4), (-.9, .5), (-1.4, .36), (-1.4, .32), (2.3, .3)], .03, pg('fu', 1), loc=(0, s * .945, 0))
        prism([(2.25, .34), (1.2, .36), (1.0, .48), (.5, .36), (2.25, .31)], .03, pg('fu', 2), loc=(0, s * .95, 0))
        cyl((1.35, s * .45, .7), .17, 1.5, pg('fu', 1), rot=(0, -pi / 2 - .1, 0), r2=0, verts=8); cyl((1.75, s * .45, .65), .1, .7, pg('fu', 2), rot=(0, -pi / 2 - .1, 0), r2=0, verts=8)
    ruedas((1.45, -1.45), .86, .42, .42, hub=pm('fu', metal=True))
    faros(2.38, .62, .5, 'fu', 3, (.08, .4, .1)); faros(-2.28, .6, .68, 'ro', 2, (.06, .5, .08))
    escape(-2.2, .4, .4, .3, .1, True)
    box((2.42, 0, .34), (.14, 1.7, .1), STEEL)
sprite('car_fuego', fuego, 1, (88, 76), None, pitch=48, foot=30, directions=24)

def taxi():
    T = pm('or', metal=True, grain=.15)
    prism([(-2.2, .4), (2.2, .4), (2.27, .75), (2.12, .93), (.9, .99), (-1.5, .99), (-2.2, .92)], 1.78, T)
    prism([(-1.4, .99), (.8, .99), (.35, 1.44), (-1.0, 1.44)], 1.56, GLASS); box((-.33, 0, 1.47), (1.4, 1.6, .08), T)
    for i in range(11):
        for s in (-1, 1):
            box((-2.0 + i * .4, s * .9, .7), (.2, .03, .12), DARK if i % 2 == 0 else pm('hl')); box((-1.8 + i * .4, s * .9, .58), (.2, .03, .12), DARK if i % 2 == 0 else pm('hl'))
    box((-.33, 0, 1.56), (.5, .9, .1), DARK); box((-.33, 0, 1.7), (.4, .8, .22), pg('or', 3))
    box((2.28, 0, .5), (.14, 1.84, .2), STEEL); box((-2.26, 0, .5), (.12, 1.84, .2), STEEL)
    for y in (-.5, -.25, 0, .25, .5): box((2.3, y, .72), (.06, .1, .26), IRON)
    faros(2.26, .68, .78); faros(-2.22, .68, .8, 'ro', 2, (.06, .3, .14))
    ruedas((1.4, -1.4), .82, .43, .38)
    oxl([(1.5, .52, .5, .12), (-1.6, .5, .4, .12)], .89); oxt([(1.6, .4, .96, .4, .3)])
sprite('car_taxi', taxi, 1, (88, 76), None, pitch=48, foot=30, directions=24)

def segadora():
    R_ = pm('ro', grain=.45); 
    box((-.7, 0, 1.35), (3.0, 2.0, 1.5), R_, bevel=.15)
    box((.5, 0, 2.5), (1.15, 1.45, .85), GLASS, bevel=.08); box((.5, 0, 2.96), (1.3, 1.6, .1), R_)
    prism([(.8, .5), (2.0, .3), (2.0, 1.2), (.8, 1.5)], 3.3, pm('ro', grain=.45, osc=1))
    for s in (-1, 1): prism([(1.3, .2), (3.1, .2), (3.2, .6), (2.2, 1.35), (1.3, 1.35)], .12, R_, loc=(0, s * 1.72, 0))
    cyl((2.45, 0, .68), .3, 3.3, IRON, rot=(pi / 2, 0, 0), verts=10)
    for k in range(6): box((2.45, 0, .68), (1.36, 3.25, .06), STEEL, rot=(0, k * pi / 6, 0))
    for y in (-1.2, -.4, .4, 1.2): cyl((2.45, y, .68), .5, .08, pm('ro', osc=1), rot=(pi / 2, 0, 0), verts=10)
    ruedas((.5,), 1.12, .9, .5, hub=pm('or', grain=.3)); ruedas((-1.75,), .95, .5, .4, hub=pm('or', grain=.3))
    cyl((-1.3, .6, 2.6), .13, 1.2, IRON, verts=8); cyl((-1.3, .6, 3.25), .2, .16, DARK, verts=8)
    limb((-1.2, -.3, 2.1), (-2.5, -1.0, 2.9), .2, R_); box((-2.6, -1.05, 2.86), (.3, .4, .36), IRON)
    faros(1.05, .5, 2.1, 'fu', 3, (.1, .26, .2)); 
    for y in (-.45, 0, .45): ball((1.0, y, 3.08), .12, pg('fu', 3))
    oxl([(-1.5, 1.6, .7, .5), (-.3, .9, .9, .3), (-1.0, 2.0, .4, .2)], 1.0); oxt([(-1.4, .4, 2.1, .7, .6), (-.4, -.6, 2.1, .5, .4)])
    box((-2.22, 0, 1.3), (.06, 1.5, .8), DARK)
sprite('car_segadora', segadora, 1, (116, 104), None, pitch=48, foot=40, directions=24)

def tesla():
    Wm = pm('hl', metal=True); CY = pg('ci', 2)
    prism([(-2.1, .34), (2.2, .34), (2.38, .55), (1.4, .86), (-1.7, .92), (-2.22, .76)], 1.82, Wm)
    prism([(-1.2, .9), (1.0, .84), (.3, 1.22), (-.8, 1.24)], 1.46, pm('ci', metal=True))
    for s in (-1, 1):
        box((0, s * .915, .56), (3.7, .03, .08), CY); box((-1.3, s * .45, .95), (.5, .34, .1), IRON)
        for i, r in enumerate((.26, .21, .16)): torus((-1.3, s * .45, 1.1 + i * .2), r, .07, pm('ox', metal=True))
        cyl((-1.3, s * .45, 1.3), .06, .7, IRON, verts=8); ball((-1.3, s * .45, 1.78), .2, pg('ci', 3))
    box((2.34, 0, .5), (.05, 1.6, .08), pg('ci', 3)); box((-2.2, 0, .74), (.05, 1.6, .06), pg('mg', 2))
    ruedas((1.45, -1.45), .84, .42, .36, hub=pg('ci', 2))
    box((.2, 0, 1.24), (.5, .5, .04), pg('ci', 1))
    pinchos(2.3, .42, (-.6, 0, .6), .4, .09)
sprite('car_tesla', tesla, 1, (88, 76), None, pitch=48, foot=30, directions=24)

def tanque():
    G_ = pm('pi', grain=.3, metal=True); G2 = pm('pi', grain=.3, osc=1)
    for s in (-1, 1):
        box((0, s * 1.08, .5), (4.6, .58, 1.0), TIRE, bevel=.3)
        for x in (-1.7, -.85, 0, .85, 1.7): cyl((x, s * 1.38, .45), .3, .06, pm('pi', metal=True), rot=(pi / 2, 0, 0), verts=10)
        box((0, s * 1.08, 1.04), (4.3, .7, .08), G_)
    prism([(-2.15, .6), (2.0, .6), (2.5, .92), (1.7, 1.36), (-2.1, 1.36)], 1.7, G_)
    cyl((-.3, 0, 1.68), .92, .66, G_, verts=10, r2=.78); box((.5, 0, 1.68), (.5, .7, .5), G2, bevel=.06)
    cyl((1.9, 0, 1.7), .17, 2.6, IRON, rot=(0, pi / 2, 0), verts=10); cyl((3.1, 0, 1.7), .26, .5, IRON, rot=(0, pi / 2, 0), verts=10); cyl((3.36, 0, 1.7), .15, .04, pg('fu', 1), rot=(0, pi / 2, 0), verts=8)
    cyl((-.6, .35, 2.06), .3, .12, G2, verts=10); limb((-1.0, -.6, 2.0), (-1.2, -.6, 3.1), .03, IRON, r2=.02); box((-1.2, -.5, 3.0), (.04, .3, .2), pm('ro'))
    # calavera pintada en el techo de la torreta
    ball((-.1, -.25, 2.02), .34, pm('hl'), scale=(1, .9, .12)); box((.18, -.25, 2.03), (.2, .34, .04), pm('hl'))
    for dy in (-.14, .14): ball((-.06, -.25 + dy, 2.06), .1, DARK, scale=(1, 1, .2))
    pinchos(2.42, .78, (-.7, -.35, 0, .35, .7), .5, .12)
    for s in (-1, 1): cyl((-2.25, s * .5, 1.2), .1, .4, IRON, rot=(0, pi / 2, 0), verts=8); cyl((-2.5, s * .5, 1.2), .07, .1, pg('fu', 2), rot=(0, pi / 2, 0), verts=8)
    box((-1.5, 0, 1.4), (.9, 1.2, .1), G2); 
    oxl([(-1.2, .8, .9, .3), (1.0, .75, .6, .22)], .855); oxt([(1.2, .4, 1.33, .5, .4), (-1.6, -.5, 1.42, .5, .4)])
    for s in (-1, 1): box((.9, s * 1.08, 1.1), (1.0, .72, .05), RUST)
sprite('car_tanque', tanque, 1, (120, 104), None, pitch=48, foot=42, directions=24)
