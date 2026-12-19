#!/usr/bin/env python3
"""Genera www/img/pixel.ttf: fuente de pixel propia (rejilla 5x7), TTF escrito a mano con struct.
Rejilla: 1 pixel = 100 unidades, em = 1200 (usar font-size multiplo de 12: 12, 24, 36...).
Filas: -3..-1 acentos de mayuscula, 0..6 cuerpo (mayus 0..6, x-height 2..6), 7..8 descendentes.
"""
import struct, os, sys

PX = 100
EM = 1200
ASC = 1000   # filas -3..6
DESC = 200   # filas 7..8

G = {}  # char -> (top, [filas])
def g(ch, rows, top=0):
    G[ch] = (top, rows.split())

# ---- mayusculas ----
g('A', '.###. #...# #...# ##### #...# #...# #...#')
g('B', '####. #...# #...# ####. #...# #...# ####.')
g('C', '.#### #.... #.... #.... #.... #.... .####')
g('D', '####. #...# #...# #...# #...# #...# ####.')
g('E', '##### #.... #.... ####. #.... #.... #####')
g('F', '##### #.... #.... ####. #.... #.... #....')
g('G', '.#### #.... #.... #.### #...# #...# .###.')
g('H', '#...# #...# #...# ##### #...# #...# #...#')
g('I', '### .#. .#. .#. .#. .#. ###')
g('J', '....# ....# ....# ....# #...# #...# .###.')
g('K', '#...# #..#. #.#.. ##... #.#.. #..#. #...#')
g('L', '#.... #.... #.... #.... #.... #.... #####')
g('M', '#...# ##.## #.#.# #.#.# #...# #...# #...#')
g('N', '#...# ##..# ##..# #.#.# #..## #..## #...#')
g('O', '.###. #...# #...# #...# #...# #...# .###.')
g('P', '####. #...# #...# ####. #.... #.... #....')
g('Q', '.###. #...# #...# #...# #.#.# #..#. .##.#')
g('R', '####. #...# #...# ####. #.#.. #..#. #...#')
g('S', '.#### #.... #.... .###. ....# ....# ####.')
g('T', '##### ..#.. ..#.. ..#.. ..#.. ..#.. ..#..')
g('U', '#...# #...# #...# #...# #...# #...# .###.')
g('V', '#...# #...# #...# #...# #...# .#.#. ..#..')
g('W', '#...# #...# #...# #.#.# #.#.# ##.## #...#')
g('X', '#...# #...# .#.#. ..#.. .#.#. #...# #...#')
g('Y', '#...# #...# .#.#. ..#.. ..#.. ..#.. ..#..')
g('Z', '##### ....# ...#. ..#.. .#... #.... #####')
# ---- minusculas ----
g('a', '.###. ....# .#### #...# .####', 2)
g('b', '#.... #.... ####. #...# #...# #...# ####.')
g('c', '.### #... #... #... .###', 2)
g('d', '....# ....# .#### #...# #...# #...# .####')
g('e', '.###. #...# ##### #.... .###.', 2)
g('f', '..## .#.. ###. .#.. .#.. .#.. .#..')
g('g', '.#### #...# #...# #...# .#### ....# .###.', 2)
g('h', '#.... #.... ####. #...# #...# #...# #...#')
g('i', '# . # # # # #')
g('j', '..# ... ..# ..# ..# ..# ..# #.# .#.')
g('k', '#... #... #..# #.#. ##.. #.#. #..#')
g('l', '##. .#. .#. .#. .#. .#. .##')
g('m', '##.#. #.#.# #.#.# #.#.# #.#.#', 2)
g('n', '####. #...# #...# #...# #...#', 2)
g('o', '.###. #...# #...# #...# .###.', 2)
g('p', '####. #...# #...# #...# ####. #.... #....', 2)
g('q', '.#### #...# #...# #...# .#### ....# ....#', 2)
g('r', '#.## ##.. #... #... #...', 2)
g('s', '.#### #.... .###. ....# ####.', 2)
g('t', '.#.. ###. .#.. .#.. .#.. ..##', 1)
g('u', '#...# #...# #...# #...# .####', 2)
g('v', '#...# #...# #...# .#.#. ..#..', 2)
g('w', '#...# #...# #.#.# #.#.# .#.#.', 2)
g('x', '#...# .#.#. ..#.. .#.#. #...#', 2)
g('y', '#...# #...# #...# .#### ....# #...# .###.', 2)
g('z', '##### ...#. ..#.. .#... #####', 2)
# ---- cifras ----
g('0', '.###. #...# #..## #.#.# ##..# #...# .###.')
g('1', '.#. ##. .#. .#. .#. .#. ###')
g('2', '.###. #...# ....# ...#. ..#.. .#... #####')
g('3', '####. ....# ....# .###. ....# ....# ####.')
g('4', '...#. ..##. .#.#. #..#. ##### ...#. ...#.')
g('5', '##### #.... ####. ....# ....# #...# .###.')
g('6', '.###. #.... #.... ####. #...# #...# .###.')
g('7', '##### ....# ...#. ..#.. .#... .#... .#...')
g('8', '.###. #...# #...# .###. #...# #...# .###.')
g('9', '.###. #...# #...# .#### ....# ....# .###.')
# ---- puntuacion y simbolos ----
g(' ', '...', 0); G[' '] = (0, [])
g('.', '#', 6)
g(',', '.# #.', 6)
g('!', '# # # # # . #')
g('?', '.###. #...# ....# ..##. ..#.. ..... ..#..')
g('\u00bf', '..#.. ..... ..#.. .#... #.... #...# .###.')
g('\u00a1', '# . # # # # #', 2)
g(':', '# . #', 3)
g(';', '# . . # #', 3)
g('-', '###', 3)
g('\u2013', '###', 3); g('\u2014', '####', 3)
g('+', '..#.. ..#.. ##### ..#.. ..#..', 1)
g('=', '#### .... ####', 2)
g('\u00d7', '#.# .#. #.#', 2)
g('/', '....# ...#. ...#. ..#.. .#... .#... #....')
g('%', '##..# ##..# ...#. ..#.. .#... #..## #..##')
g('(', '..# .#. #.. #.. #.. .#. ..#')
g(')', '#.. .#. ..# ..# ..# .#. #..')
g('\u00b0', '.#. #.# .#.')
g('\u00b7', '#', 3)
g('\u2022', '.#. ###  .#.'.replace('  ', ' '), 2)
g('\u221e', '.##.##. #..#..# #..#..# .##.##.', 2)
g("'", '# #')
g('"', '#.# #.#')
g('<', '..# .#. #.. .#. ..#', 1)
g('>', '#.. .#. ..# .#. #..', 1)
g('_', '#####', 8)
g('#', '.#.#. ##### .#.#. ##### .#.#.', 1)
g('*', '#.#.# .###. ##### .###. #.#.#', 1)
g('\u2026', '#.#.#', 6)
g('\u2192', '...#... ....#.. ####### ....#.. ...#...', 1)
g('\u2190', '...#... ..#.... ####### ..#.... ...#...', 1)
g('\u2191', '..#.. .###. #.#.# ..#.. ..#.. ..#..', 0)
g('\u2193', '..#.. ..#.. ..#.. #.#.# .###. ..#..', 1)

# ---- acentos por composicion ----
def compose(base, acc, cap):
    top, rows = G[base]
    cells = {}
    for i, r in enumerate(rows):
        cells[top + i] = r
    w = max((len(r) for r in rows), default=0)
    if base == 'i':  # sin punto: tallo ancho 3
        cells = {2 + i: '.#.' for i in range(5)}; w = 3
    pat = {'acute': ['..#', '.#.'], 'diaer': ['#.#'], 'tilde': ['.##.#'[:5], '#.##.'][:2]}[acc]
    if acc == 'tilde':
        pat = ['.##.#', '#.##.']
    pw = len(pat[0])
    off = max(0, (w - pw) // 2)
    wn = max(w, off + pw)
    if acc == 'diaer':
        start = -2 if cap else 0
    else:
        start = -3 if cap else 0
    for i, pr in enumerate(pat):
        cells[start + i] = '.' * off + pr
    t = min(cells)
    b = max(cells)
    out = []
    for r in range(t, b + 1):
        s = cells.get(r, '')
        out.append((s + '.' * wn)[:wn] if s else '.' * wn)
    return (t, out)

for ch, base, acc in [('\u00e1','a','acute'),('\u00e9','e','acute'),('\u00ed','i','acute'),('\u00f3','o','acute'),('\u00fa','u','acute'),('\u00fc','u','diaer'),('\u00f1','n','tilde')]:
    G[ch] = compose(base, acc, False)
for ch, base, acc in [('\u00c1','A','acute'),('\u00c9','E','acute'),('\u00cd','I','acute'),('\u00d3','O','acute'),('\u00da','U','acute'),('\u00dc','U','diaer'),('\u00d1','N','tilde')]:
    G[ch] = compose(base, acc, True)

# ---- construccion de glifos ----
def glyph_info(ch):
    top, rows = G[ch]
    w = max((len(r) for r in rows), default=0)
    if ch == ' ': w = 3
    return top, rows, w

def rects(top, rows):
    """rectangulos (x0,x1,r0,r1) fusionando runs iguales en filas consecutivas"""
    runs = {}
    for i, r in enumerate(rows):
        x = 0
        while x < len(r):
            if r[x] == '#':
                x0 = x
                while x < len(r) and r[x] == '#': x += 1
                runs.setdefault((x0, x), []).append(top + i)
            else:
                x += 1
    out = []
    for (x0, x1), rs in runs.items():
        rs.sort(); a = rs[0]; p = rs[0]
        for r in rs[1:]:
            if r == p + 1: p = r
            else:
                out.append((x0, x1, a, p)); a = p = r
        out.append((x0, x1, a, p))
    return out

def build_glyph(rs):
    """devuelve (bytes, xmin,ymin,xmax,ymax, npts, ncont)"""
    if not rs:
        return b'', 0, 0, 0, 0, 0, 0
    contours = []
    for (x0, x1, r0, r1) in rs:
        X0, X1 = x0 * PX, x1 * PX
        yb = (6 - r1) * PX; yt = (7 - r0) * PX
        contours.append([(X0, yb), (X0, yt), (X1, yt), (X1, yb)])
    pts = [p for c in contours for p in c]
    xmin = min(p[0] for p in pts); xmax = max(p[0] for p in pts)
    ymin = min(p[1] for p in pts); ymax = max(p[1] for p in pts)
    b = struct.pack('>hhhhh', len(contours), xmin, ymin, xmax, ymax)
    end = 0
    for c in contours:
        end += len(c); b += struct.pack('>H', end - 1)
    b += struct.pack('>H', 0)
    b += bytes([1]) * len(pts)
    px = 0
    for p in pts: b += struct.pack('>h', p[0] - px); px = p[0]
    py = 0
    for p in pts: b += struct.pack('>h', p[1] - py); py = p[1]
    while len(b) % 4: b += b'\0'
    return b, xmin, ymin, xmax, ymax, len(pts), len(contours)

def build():
    chars = sorted(G.keys(), key=ord)
    glyphs = []  # (name, bytes, adv, lsb, bbox)
    # .notdef: caja
    nd = rects(0, ['#####', '#...#', '#...#', '#...#', '#...#', '#...#', '#####'])
    nd = [(0, 5, 0, 0), (0, 1, 1, 5), (4, 5, 1, 5), (0, 5, 6, 6)]
    gb = build_glyph(nd)
    glyphs.append((gb, 6 * PX))
    cmap = []
    for i, ch in enumerate(chars):
        top, rows, w = glyph_info(ch)
        gb = build_glyph(rects(top, rows))
        glyphs.append((gb, (w + 1) * PX))
        cmap.append((ord(ch), i + 1))
    # glyf / loca
    glyf = b''; loca = []
    for (gb, adv) in glyphs:
        loca.append(len(glyf)); glyf += gb[0]
    loca.append(len(glyf))
    n = len(glyphs)
    loca_b = b''.join(struct.pack('>I', o) for o in loca)
    hmtx = b''.join(struct.pack('>Hh', adv, gb[1]) for (gb, adv) in glyphs)
    xmin = min(gb[1] for (gb, a) in glyphs if gb[0]); ymin = min(gb[2] for (gb, a) in glyphs if gb[0])
    xmax = max(gb[3] for (gb, a) in glyphs if gb[0]); ymax = max(gb[4] for (gb, a) in glyphs if gb[0])
    maxpts = max(gb[5] for (gb, a) in glyphs); maxc = max(gb[6] for (gb, a) in glyphs)
    maxadv = max(a for (gb, a) in glyphs)
    head = struct.pack('>IIIIHHqqhhhhHHhhh', 0x00010000, 0x00010000, 0, 0x5F0F3CF5, 1, EM, 0, 0, xmin, ymin, xmax, ymax, 0, 8, 2, 1, 0)
    hhea = struct.pack('>IhhhHhhhhhhhhhhhH', 0x00010000, ASC, -DESC, 0, maxadv, 0, 0, xmax, 1, 0, 0, 0, 0, 0, 0, 0, n)
    maxp = struct.pack('>IHHHHHHHHHHHHHH', 0x00010000, n, maxpts, maxc, 0, 0, 2, 0, 0, 0, 0, 0, 0, 0, 0)
    # cmap formato 4, un segmento por caracter
    segs = cmap + [(0xFFFF, 0)]
    sc = len(segs)
    pw = 1
    while pw * 2 <= sc: pw *= 2
    search = pw * 2; esel = pw.bit_length() - 1; rshift = sc * 2 - search
    ends = b''.join(struct.pack('>H', c) for c, _ in segs)
    starts = ends
    deltas = b''.join(struct.pack('>H', ((gid - c) & 0xFFFF) if c != 0xFFFF else 1) for c, gid in segs)
    offs = b'\0\0' * sc
    sub = struct.pack('>HHHHHHH', 4, 16 + sc * 8, 0, sc * 2, search, esel, rshift) + ends + b'\0\0' + starts + deltas + offs
    cm = struct.pack('>HH', 0, 2) + struct.pack('>HHI', 3, 1, 20) + struct.pack('>HHI', 0, 3, 20) + sub
    # name
    names = [(1, 'Pixel Car Blade'), (2, 'Regular'), (3, 'PixelCarBlade-1.0'), (4, 'Pixel Car Blade'), (5, 'Version 1.0'), (6, 'PixelCarBlade-Regular')]
    strs = b''; recs = b''
    for nid, s in names:
        e = s.encode('utf-16-be')
        recs += struct.pack('>HHHHHH', 3, 1, 0x409, nid, len(e), len(strs)); strs += e
    name = struct.pack('>HHH', 0, len(names), 6 + len(names) * 12) + recs + strs
    post = struct.pack('>IIhhIIIII', 0x00030000, 0, -150, 50, 0, 0, 0, 0, 0)
    first = min(c for c, _ in cmap); last = max(c for c, _ in cmap)
    avg = sum(a for (gb, a) in glyphs) // n
    os2 = struct.pack('>HhHHHhhhhhhhhhhh', 3, avg, 400, 5, 0, 600, 600, 0, 200, 600, 600, 0, 600, 100, 400, 0)
    os2 += bytes(10)
    os2 += struct.pack('>IIII', 0x00000003, 0, 0, 0) + b'PXCB'
    os2 += struct.pack('>HHHhhhHHII', 0x0040, first, min(last, 0xFFFF), ASC, -DESC, 0, ASC, DESC, 1, 0)
    os2 += struct.pack('>hhHHH', 700, 700, 0, 32, 0)
    assert len(os2) == 96, len(os2)
    tables = {b'OS/2': os2, b'cmap': cm, b'glyf': glyf, b'head': head, b'hhea': hhea, b'hmtx': hmtx, b'loca': loca_b, b'maxp': maxp, b'name': name, b'post': post}
    return tables

def checksum(b):
    b = b + b'\0' * (-len(b) % 4)
    s = 0
    for i in range(0, len(b), 4): s = (s + struct.unpack('>I', b[i:i+4])[0]) & 0xFFFFFFFF
    return s

def write(path):
    tables = build()
    tags = sorted(tables)
    nt = len(tags)
    pw = 1
    while pw * 2 <= nt: pw *= 2
    out = struct.pack('>IHHHH', 0x00010000, nt, pw * 16, pw.bit_length() - 1, nt * 16 - pw * 16)
    off = 12 + nt * 16
    body = b''; ent = b''; head_off = 0
    for t in tags:
        d = tables[t]
        if t == b'head': head_off = off + len(body)
        ent += t + struct.pack('>III', checksum(d), off + len(body), len(d))
        body += d + b'\0' * (-len(d) % 4)
    font = bytearray(out + ent + body)
    adj = (0xB1B0AFBA - checksum(bytes(font))) & 0xFFFFFFFF
    struct.pack_into('>I', font, head_off + 8, adj)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    open(path, 'wb').write(font)
    print('escrito', path, len(font), 'bytes', len(G), 'glifos')

if __name__ == '__main__':
    here = os.path.dirname(os.path.abspath(__file__))
    write(os.path.join(here, '..', 'www', 'img', 'pixel.ttf'))
    # hoja de prueba legible
    if '--sheet' in sys.argv:
        for ch in sorted(G, key=ord):
            top, rows, w = glyph_info(ch)
            print(repr(ch), w)
            for i, r in enumerate(rows): print('  %2d %s' % (top + i, r.replace('.', ' ')))
