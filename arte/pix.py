"""PIX - motor 2D de pixel art de Car Blade: Horda (sustituye a iconos.py). Aplica ESTILO.md de forma automatica:
se dibuja con primitivas vectoriales en un lienzo x8 usando SOLO codigos de la paleta maestra ('ac2' = acero tono 2, 'k' = contorno),
se reduce por color mayoritario y entonces el motor pone la luz (borde arriba/izquierda +1 tono, abajo/derecha -1) y el contorno de 1 px.
  a = Art(rot=-45)            lienzo; rot en grados (negativo = antihorario en pantalla), sc = escala
  a.rect/poly/line/circ/ell/arc/ball(..., 'ac2')      f=1 -> plano (sin luz de borde);  g=1 -> energia (plano y sin contorno negro)
  with a.at(x,y,rot,sc): ...  marco local
  arr = a.out()               -> RGBA recortado (+1 px de contorno) ; a.anchor -> posicion del origen local dentro del recorte
  guardar('w_katana', caja(arr,40))        caja(): centra en un cuadro fijo ;  guardar(nombre, [frames], ax, ay)"""
import os, sys, math, contextlib
import numpy as np
from PIL import Image, ImageDraw
D = os.path.dirname(os.path.abspath(__file__)); OUT = D + '/sprites/'
sys.path.insert(0, D)
import paleta
S = 8
NAMES = list(paleta.RAMPS)
RID = {c: NAMES.index(n) + 1 for c, n in paleta.CODE.items()}
KID = 40                                   # id de "color contorno" dibujado a mano
LUT = np.zeros((64, 4, 3), np.uint8)
for _i, _n in enumerate(NAMES):
    for _t in range(4): LUT[_i + 1, _t] = paleta.rgb(paleta.RAMPS[_n][_t])
LUT[KID, :] = paleta.rgb(paleta.CONTORNO)
SHINY = np.zeros(64, bool)
for _n in paleta.BRILLA: SHINY[NAMES.index(_n) + 1] = True
A_BEV, A_FLAT, A_GLOW = 255, 250, 245
sin, cos, pi, tau = math.sin, math.cos, math.pi, math.tau
def code(c):
    if c == 'k': return (KID, 0)
    return (RID[c[:-1]], int(c[-1]))

class Art:
    def __init__(s, rot=0, sc=1, W=112, H=112, mirror=False):
        s.W, s.H = W, H; s.im = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); s.d = ImageDraw.Draw(s.im)
        s.part = 1; s.edge = False
        r = math.radians(rot); c_, s_ = cos(r) * sc, sin(r) * sc
        s.m = (c_ * (-1 if mirror else 1), s_ * (-1 if mirror else 1), -s_, c_, W / 2, H / 2)
    def P(s, x, y):
        a, b, c, d, e, f = s.m; return ((a * x + c * y + e) * S, (b * x + d * y + f) * S)
    @contextlib.contextmanager
    def at(s, x=0, y=0, rot=0, sc=1, sy=None):
        old = s.m; a, b, c, d, e, f = s.m; r = math.radians(rot); cs, sn = cos(r), sin(r); sx = sc; sy = sc if sy is None else sy
        A, B, C, Dd = cs * sx, sn * sx, -sn * sy, cs * sy
        s.m = (a * A + c * B, b * A + d * B, a * C + c * Dd, b * C + d * Dd, a * x + c * y + e, b * x + d * y + f)
        try: yield s
        finally: s.m = old
    def np(s, edge=False):
        """pieza nueva. edge=True: sus bordes contra OTRAS piezas tambien reciben luz/sombra"""
        s.part = s.part % 250 + 1; s.edge = edge; return s
    def _fill(s, c, f, g):
        r, t = code(c); al = A_GLOW if g else (A_FLAT if (f or r == KID) else A_BEV)
        return (r, t + (8 if s.edge else 0), s.part, al)
    def poly(s, pts, c, f=0, g=0):
        if len(pts) >= 3: s.d.polygon([s.P(*p) for p in pts], fill=s._fill(c, f, g))
    def rect(s, x0, y0, x1, y1, c, f=0, g=0): s.poly([(x0, y0), (x1, y0), (x1, y1), (x0, y1)], c, f, g)
    def px(s, x, y, c, w=1, h=1, f=1, g=0): s.rect(x, y, x + w, y + h, c, f, g)
    def ell(s, cx, cy, rx, ry, c, f=0, g=0, rot=0, n=40, a0=0, a1=360):
        r = math.radians(rot); pts = []
        for i in range(n + 1):
            t = math.radians(a0 + (a1 - a0) * i / n); x, y = rx * cos(t), ry * sin(t)
            pts.append((cx + x * cos(r) - y * sin(r), cy + x * sin(r) + y * cos(r)))
        if a1 - a0 < 360: pts.append((cx, cy))
        s.poly(pts, c, f, g)
    def circ(s, cx, cy, r, c, f=0, g=0): s.ell(cx, cy, r, r, c, f, g)
    def line(s, pts, w, c, f=0, g=0, cap=True):
        """polilinea gruesa; w numero o lista por punto"""
        n = len(pts); ws = list(w) if isinstance(w, (list, tuple)) else [w] * n
        for i in range(n - 1):
            (x0, y0), (x1, y1) = pts[i], pts[i + 1]; dx, dy = x1 - x0, y1 - y0; l = math.hypot(dx, dy) or 1; nx, ny = -dy / l, dx / l
            a, b = ws[i] / 2, ws[i + 1] / 2
            s.poly([(x0 + nx * a, y0 + ny * a), (x1 + nx * b, y1 + ny * b), (x1 - nx * b, y1 - ny * b), (x0 - nx * a, y0 - ny * a)], c, f, g)
        if cap:
            for (x, y), wi in zip(pts[1:-1] if n > 2 else [], ws[1:-1]): s.circ(x, y, wi / 2, c, f, g)
    def arc(s, cx, cy, r, w, a0, a1, c, f=0, g=0, n=32, w1=None):
        """banda circular de a0 a a1 grados (0 = +X, crece hacia abajo/horario en pantalla); w1 = grosor final (cuña)"""
        o = []; i_ = []
        for k in range(n + 1):
            u = k / n; t = math.radians(a0 + (a1 - a0) * u); ww = w + ((w1 - w) * u if w1 is not None else 0)
            o.append((cx + (r + ww / 2) * cos(t), cy + (r + ww / 2) * sin(t))); i_.append((cx + (r - ww / 2) * cos(t), cy + (r - ww / 2) * sin(t)))
        s.poly(o + i_[::-1], c, f, g)
    def ring(s, cx, cy, r, w, c, f=0, g=0): s.arc(cx, cy, r, w, 0, 360, c, f, g, n=48)
    def ball(s, cx, cy, r, ramp, base=1, g=0, spec=True):
        """esfera con luz arriba-izquierda: sombra, base, luz y punto de brillo"""
        lo, hi = max(0, base - 1), min(3, base + 1)
        s.circ(cx, cy, r, ramp + str(lo), 1, g); s.circ(cx - r * .12, cy - r * .12, r * .84, ramp + str(base), 1, g)
        if r >= 2.5: s.circ(cx - r * .3, cy - r * .3, r * .5, ramp + str(hi), 1, g)
        if spec and r >= 4: s.circ(cx - r * .42, cy - r * .42, max(.6, r * .16), ramp + str(min(3, hi + 1)), 1, g)
    def star(s, cx, cy, r1, r2, n, c, rot=0, f=0, g=0):
        pts = []
        for i in range(2 * n):
            t = math.radians(rot) + pi * i / n; r = r1 if i % 2 == 0 else r2; pts.append((cx + r * cos(t), cy + r * sin(t)))
        s.poly(pts, c, f, g)
    def erase(s, pts): s.d.polygon([s.P(*p) for p in pts], fill=(0, 0, 0, 0))
    def hole(s, x0, y0, x1, y1): s.erase([(x0, y0), (x1, y0), (x1, y1), (x0, y1)])
    def ehole(s, cx, cy, rx, ry, n=24): s.erase([(cx + rx * cos(tau * i / n), cy + ry * sin(tau * i / n)) for i in range(n)])
    @contextlib.contextmanager
    def capa(s, w=1.0):
        """lo que se dibuje dentro queda SEPARADO de lo anterior por una linea de contorno de 1 px (objetos superpuestos)"""
        from PIL import ImageFilter, ImageChops
        old = s.im.copy()
        try: yield s
        finally:
            ch = ImageChops.difference(s.im, old).convert('L').point(lambda v: 255 if v else 0)
            # canales distintos pueden dar 0 en L por redondeo: usa maximo por canal
            d4 = ImageChops.difference(s.im, old); r, g, b, al = d4.split()
            ch = ImageChops.lighter(ImageChops.lighter(r, g), ImageChops.lighter(b, al)).point(lambda v: 255 if v else 0)
            k = int(round(w * S)); big = ch.filter(ImageFilter.MaxFilter(2 * k + 1))
            oa = old.split()[3].point(lambda v: 255 if v else 0)
            ringm = ImageChops.multiply(ImageChops.subtract(big, ch), oa)
            s.im.paste((KID, 0, s.part, A_FLAT), (0, 0), ringm); s.d = ImageDraw.Draw(s.im)
    # ---------- salida ----------
    def out(s, win=None, ol=True, thr=.45, bevel=True):
        """win=(x0,y0,w,h) en px relativo al origen (ventana fija, para animaciones). Sin win: recorte al contenido."""
        a = np.array(s.im)
        if win is None:
            bb = s.im.getbbox()
            if not bb: s.anchor = (0, 0); return np.zeros((1, 1, 4), np.uint8)
            x0, y0, x1, y1 = bb[0] // S - 1, bb[1] // S - 1, -(-bb[2] // S) + 1, -(-bb[3] // S) + 1
        else:
            x0 = int(s.W / 2 + win[0]); y0 = int(s.H / 2 + win[1]); x1 = x0 + win[2]; y1 = y0 + win[3]
        X0, Y0, X1, Y1 = max(0, x0), max(0, y0), min(s.W, x1), min(s.H, y1)
        sub = np.zeros(((y1 - y0) * S, (x1 - x0) * S, 4), np.uint8)
        sub[(Y0 - y0) * S:(Y1 - y0) * S, (X0 - x0) * S:(X1 - x0) * S] = a[Y0 * S:Y1 * S, X0 * S:X1 * S]
        R, T, Pt, F = _down(sub, thr)
        o = _finish(R, T, Pt, F, ol, bevel)
        ax, ay = int(round(s.W / 2 - x0)), int(round(s.H / 2 - y0))
        if win is None:   # recorta filas/columnas vacias
            ys, xs = np.nonzero(o[..., 3])
            if len(xs): o = o[ys.min():ys.max() + 1, xs.min():xs.max() + 1]; ax -= xs.min(); ay -= ys.min()
        s.anchor = (ax, ay)
        return o

def _down(a, thr):
    h, w = a.shape[0] // S, a.shape[1] // S
    k = np.ascontiguousarray(a).view(np.uint32).reshape(h, S, w, S).transpose(0, 2, 1, 3).reshape(h, w, S * S)
    cov = (k != 0).sum(-1); best = np.zeros((h, w), np.uint32)
    uni = (k == k[..., :1]).all(-1); best[uni] = k[..., 0][uni]
    ys, xs = np.nonzero(~uni & (cov >= thr * S * S))
    for y, x in zip(ys, xs):
        v = k[y, x]; v = v[v != 0]; u, c = np.unique(v, return_counts=True); best[y, x] = u[c.argmax()]
    best[cov < thr * S * S] = 0
    b = best.view(np.uint8).reshape(h, w, 4)
    return b[..., 0].copy(), b[..., 1].copy(), b[..., 2].copy(), b[..., 3].copy()
def _sh(m, dy, dx, fill):
    o = np.full_like(m, fill); h, w = m.shape
    o[max(0, dy):h + min(0, dy), max(0, dx):w + min(0, dx)] = m[max(0, -dy):h + min(0, -dy), max(0, -dx):w + min(0, -dx)]
    return o
def _finish(R, T, Pt, F, ol=True, bevel=True):
    op = R > 0; edge = (T & 8) > 0; T = (T & 7).astype(np.int16)
    if bevel:
        def outside(dy, dx):
            nop = _sh(op, dy, dx, False); npt = _sh(Pt, dy, dx, 0)
            return ~nop | (edge & (npt != Pt))
        lit = outside(1, 0) | outside(0, 1)       # vecino de arriba / de la izquierda fuera
        shd = outside(-1, 0) | outside(0, -1)     # vecino de abajo / de la derecha fuera
        can = op & (F == A_BEV)
        up = can & lit & ~shd; dn = can & shd & ~lit
        cap = np.where(SHINY[R], 3, 2)
        paso = np.where((R == RID['hi']) & (T <= 1), 2, 1)      # el hierro oscuro recibe un filo de luz mas marcado (se lee sobre paneles oscuros)
        T = np.where(up, np.maximum(T, np.minimum(T + paso, cap)), T); T = np.where(dn, np.maximum(T - 1, 0), T)
    o = np.zeros(R.shape + (4,), np.uint8); o[..., :3] = LUT[R, np.clip(T, 0, 3)]; o[..., 3] = np.where(op, 255, 0)
    if ol:
        src = op & (F != A_GLOW)
        n = _sh(src, 1, 0, False) | _sh(src, -1, 0, False) | _sh(src, 0, 1, False) | _sh(src, 0, -1, False)
        e = n & ~op; o[e] = (*paleta.rgb(paleta.CONTORNO), 255)
    o[o[..., 3] == 0] = 0
    return o

def caja(arr, w=40, h=None, dx=0, dy=0, base=False):
    """centra arr en un cuadro w x h (base=True: apoyado abajo)."""
    h = h or w; H, W = arr.shape[:2]; o = np.zeros((h, w, 4), np.uint8)
    ox = (w - W) // 2 + dx; oy = (h - H if base else (h - H) // 2) + dy
    sx, sy = max(0, -ox), max(0, -oy); ex, ey = min(W, w - ox), min(H, h - oy)
    if ex > sx and ey > sy: o[oy + sy:oy + ey, ox + sx:ox + ex] = arr[sy:ey, sx:ex]
    return o
def guardar(name, arrs, ax=None, ay=None):
    """escribe sprites/name_FF.png y name.txt 'ax ay n' (anclaje por defecto: centro)"""
    import glob
    os.makedirs(OUT, exist_ok=True)
    if not isinstance(arrs, list): arrs = [arrs]
    for old in glob.glob(OUT + name + '_[0-9][0-9].png'): os.remove(old)
    h, w = arrs[0].shape[:2]
    for i, a in enumerate(arrs): Image.fromarray(a).save(OUT + '%s_%02d.png' % (name, i))
    open(OUT + name + '.txt', 'w').write('%d %d %d' % (w // 2 if ax is None else ax, h // 2 if ay is None else ay, len(arrs)))
FLT = [a for a in sys.argv[1:] if not a.startswith('-')]
def want(name): return not FLT or any(f in name for f in FLT[0].split(','))

def fit(fn, rot=0, maxpx=38, sc=1, **kw):
    """dibuja fn(a) y, si pasa de maxpx, lo reduce lo justo. Devuelve (arr, anchor)"""
    for _ in range(4):
        a = Art(rot=rot, sc=sc); fn(a, **kw); arr = a.out()
        m = max(arr.shape[0], arr.shape[1])
        if m <= maxpx: break
        sc *= (maxpx - .6) / m
    return arr, a.anchor

def lamina(path, names, s=4, W=1500, bg=(96, 112, 84), frames=False, fondo=None):
    """lamina de revision ampliada. names: 'w_katana,h_*' (comodin final). frames=True: todos los frames."""
    import glob
    fs = []
    for q in names.split(','):
        pat = OUT + (q[:-1] + '*' if q.endswith('*') else q) + ('_[0-9][0-9].png' if frames else '_00.png')
        fs += sorted(glob.glob(pat))
    x = y = rh = 0; pos = []
    for f in fs:
        a = Image.open(f).convert('RGBA'); a = a.resize((a.width * s, a.height * s), 0)
        if x + a.width > W: x = 0; y += rh + 6; rh = 0
        pos.append((a, x, y)); x += a.width + 6; rh = max(rh, a.height)
    im = Image.new('RGBA', (W, y + rh + 6), bg + (255,))
    if fondo:
        t = Image.open(fondo).convert('RGBA'); t = t.resize((t.width * s, t.height * s), 0)
        for yy in range(0, im.height, t.height):
            for xx in range(0, W, t.width): im.paste(t, (xx, yy))
    for a, x, y in pos: im.paste(a, (x, y), a)
    im.save(path); print(path, im.size, len(fs))
if __name__ == '__main__' and len(sys.argv) > 2 and sys.argv[1] == '--sheet':
    lamina(sys.argv[2], sys.argv[3], int(sys.argv[4]) if len(sys.argv) > 4 else 4, frames='--frames' in sys.argv)
