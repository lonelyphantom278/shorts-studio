"""Expressive classic-Roblox-style face decals (v2, Çınar 2026-12-29: "something is missing" — the v1 dot faces read as blank on a phone,
the hit videos' faces always say one emotion loudly: brows, squints, toothy grins, wide white eyes).
Rules: flat black ink like the classic catalogue faces, every face has EYEBROWS, eyes have a white shine, big readable shapes.
Never the wide black open "D" mouth Çınar hated: open mouths are small or full of white teeth.
Writes assets/faces/<name>.png (256x256, transparent). Run: python3 tools/make_faces.py  (pip install cairocffi)"""
import math, os, cairocffi as cairo

OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'faces')
S = 256
EX, EY = 26, 92            # eye offset from centre, eye centre y
MY = 158                   # mouth line y
INK = (0.05, 0.05, 0.06)
WHITE = (1, 1, 1)
PINK = (1, .45, .5)


def new():
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, S, S); g = cairo.Context(s)
    g.set_line_cap(cairo.LINE_CAP_ROUND); g.set_line_join(cairo.LINE_JOIN_ROUND); g.set_source_rgb(*INK)
    g.translate(128, 122); g.scale(1.32, 1.32); g.translate(-128, -122)   # big features: readable on a phone
    return s, g


def ell(g, x, y, rx, ry, col=INK):
    g.save(); g.translate(x, y); g.scale(rx, ry); g.new_sub_path(); g.arc(0, 0, 1, 0, 2 * math.pi); g.restore()
    g.set_source_rgb(*col); g.fill(); g.set_source_rgb(*INK)


def line(g, pts, w=6):
    g.set_line_width(w); g.move_to(*pts[0])
    for p in pts[1:]: g.line_to(*p)
    g.stroke()


def curve(g, a, c1, c2, b, w=6):
    g.set_line_width(w); g.move_to(*a); g.curve_to(*c1, *c2, *b); g.stroke()


def eyes(g, rx=11, ry=19, dy=0, shine=True):
    for sx in (-1, 1):
        ell(g, 128 + sx * EX, EY + dy, rx, ry)
        if shine: ell(g, 128 + sx * EX + 3, EY + dy - ry * .42, rx * .32, ry * .22, WHITE)


def white_eyes(g, rx=17, ry=21, px=0, py=0, pr=7, dy=0):
    for sx in (-1, 1):
        cx, cy = 128 + sx * EX, EY + dy
        ell(g, cx, cy, rx + 3, ry + 3, INK); ell(g, cx, cy, rx, ry, WHITE)
        ell(g, cx + px, cy + py, pr, pr * 1.15, INK); ell(g, cx + px + 2, cy + py - 3, 2.2, 2.2, WHITE)


def brows(g, inner, outer, y=EY - 34, w=7, length=22, gap=11):
    """inner/outer: y offsets of the brow ends (negative = up). inner lower = angry, inner higher = sad/worried"""
    for sx in (-1, 1):
        x0 = 128 + sx * gap; x1 = 128 + sx * (gap + length)
        curve(g, (x0, y + inner), (x0 + sx * length * .35, y + inner - 3), (x1 - sx * length * .3, y + outer - 3), (x1, y + outer), w)


def lids(g, amount=.5, rx=11, ry=19, dy=0):
    for sx in (-1, 1):
        cx, cy = 128 + sx * EX, EY + dy; yl = cy - ry + 2 * ry * amount
        g.save(); g.rectangle(0, yl, S, S); g.clip(); ell(g, cx, cy, rx, ry); g.restore()
        line(g, [(cx - rx - 4, yl), (cx + rx + 4, yl)], 6)


def happy_eyes(g, w=7):
    for sx in (-1, 1):
        cx = 128 + sx * EX; curve(g, (cx - 13, EY + 6), (cx - 8, EY - 10), (cx + 8, EY - 10), (cx + 13, EY + 6), w)


def cheeks(g, a=.55):
    g.set_source_rgba(*PINK, a)
    for sx in (-1, 1): g.save(); g.translate(128 + sx * 52, MY - 22); g.scale(15, 8); g.new_sub_path(); g.arc(0, 0, 1, 0, 2 * math.pi); g.restore(); g.fill()
    g.set_source_rgb(*INK)


def smile(g, w=34, d=24, y=MY, lw=6.5, x=128):
    curve(g, (x - w, y), (x - w * .45, y + d), (x + w * .45, y + d), (x + w, y), lw)


def grin_path(g, w, top, d, x, skew):
    g.new_path(); g.move_to(x - w, top + skew); g.curve_to(x - w * .5, top + d, x + w * .5, top + d, x + w, top - skew)
    g.curve_to(x + w * .4, top + 4, x - w * .4, top + 4, x - w, top + skew); g.close_path()


def teeth_grin(g, w=40, top=MY - 6, d=30, x=128, skew=0):
    """closed grin full of white teeth (no black hole)"""
    grin_path(g, w, top, d, x, skew); g.set_source_rgb(*WHITE); g.fill()
    g.save(); grin_path(g, w, top, d, x, skew); g.clip(); g.set_source_rgb(*INK)
    line(g, [(x - w, top + d * .42 + skew * .5), (x + w, top + d * .42 - skew * .5)], 3)
    for i in range(-3, 4): line(g, [(x + i * w / 4, top - 10), (x + i * w / 4, top + d + 10)], 3)
    g.restore(); grin_path(g, w, top, d, x, skew); g.set_source_rgb(*INK); g.set_line_width(6); g.stroke()


def small_open(g, rx=13, ry=12, y=MY + 6, tongue=True, x=128):
    ell(g, x, y, rx, ry)
    if tongue:
        g.save(); g.translate(x, y); g.scale(rx, ry); g.new_sub_path(); g.arc(0, 0, 1, 0, 2 * math.pi); g.restore(); g.clip()
        ell(g, x, y + ry * .75, rx * .8, ry * .55, (.9, .35, .4)); g.reset_clip()


def tear(g, x, y, k=1):
    g.set_source_rgb(.35, .75, 1); g.move_to(x, y - 9 * k); g.curve_to(x + 8 * k, y + 2 * k, x + 7 * k, y + 10 * k, x, y + 10 * k)
    g.curve_to(x - 7 * k, y + 10 * k, x - 8 * k, y + 2 * k, x, y - 9 * k); g.fill(); g.set_source_rgb(*INK)


def wavy(g, x0, y, n=6, step=7.5, amp=5, w=5.5):
    g.set_line_width(w); g.move_to(x0, y)
    for i in range(1, n + 1): g.line_to(x0 + i * step, y + (-amp if i % 2 else amp))
    g.stroke()


FACES = {}
def face(fn): FACES[fn.__name__] = fn; return fn

@face
def happy(g): brows(g, -4, -2); eyes(g); smile(g); cheeks(g, .4)
@face
def grin(g): brows(g, -6, -2); eyes(g, ry=17, dy=2); teeth_grin(g); cheeks(g, .45)
@face
def laugh(g): brows(g, -8, -4); happy_eyes(g); teeth_grin(g, w=42, d=34); cheeks(g, .6)
@face
def talk(g): brows(g, -3, -1); eyes(g); small_open(g)
@face
def neutral(g): brows(g, 0, 0, w=6); eyes(g); line(g, [(110, MY + 4), (146, MY + 4)], 6)
@face
def blank(g): eyes(g)
@face
def shock(g): brows(g, -12, -10, y=EY - 40); white_eyes(g, pr=6); ell(g, 128, MY + 12, 12, 17)
@face
def scared(g): brows(g, -14, 2, y=EY - 38); white_eyes(g, pr=5, py=2); wavy(g, 104, MY + 10, step=8, amp=6); tear(g, 200, EY - 30, .9)
@face
def worried(g): brows(g, -12, 2); eyes(g, ry=17, dy=2); wavy(g, 106, MY + 8)
@face
def sad(g): brows(g, -12, 4, y=EY - 32); eyes(g, ry=16, dy=3); smile(g, 24, -18, y=MY + 14); tear(g, 128 + EX + 4, EY + 30, .8)
@face
def cry(g):
    brows(g, -12, 4, y=EY - 32)
    for sx in (-1, 1): cx = 128 + sx * EX; curve(g, (cx - 13, EY + 2), (cx - 6, EY + 10), (cx + 6, EY + 10), (cx + 13, EY + 2), 7)
    g.set_source_rgba(.35, .75, 1, .95)
    for sx in (-1, 1): g.rectangle(128 + sx * EX - 5, EY + 9, 10, 64); g.fill()
    g.set_source_rgb(*INK); small_open(g, 16, 11, y=MY + 12, tongue=False)
@face
def angry(g):
    brows(g, 12, -10, y=EY - 28, w=9, length=24, gap=8); eyes(g, ry=14, dy=6)
    g.new_path(); g.move_to(100, MY + 14); g.curve_to(110, MY - 2, 146, MY - 2, 156, MY + 14); g.line_to(150, MY + 22); g.curve_to(140, MY + 12, 116, MY + 12, 106, MY + 22); g.close_path()
    g.set_source_rgb(*WHITE); g.fill_preserve(); g.set_source_rgb(*INK); g.set_line_width(6); g.stroke()
    for x in (114, 128, 142): line(g, [(x, MY + 4), (x, MY + 16)], 3)
@face
def smug(g):
    for sx, (i, o) in ((-1, (2, 2)), (1, (-10, -14))):
        x0 = 128 + sx * 11; x1 = 128 + sx * 33; curve(g, (x0, EY - 34 + i), (x0 + sx * 8, EY - 37 + i), (x1 - sx * 7, EY - 37 + o), (x1, EY - 34 + o), 7)
    lids(g, .45); teeth_grin(g, w=32, top=MY - 4, d=24, x=136, skew=9)
@face
def sus(g): brows(g, 6, -2, y=EY - 30); white_eyes(g, rx=16, ry=12, px=8, pr=6, dy=4); line(g, [(112, MY + 6), (148, MY + 2)], 6)
@face
def focus(g): brows(g, 8, -6, y=EY - 30, w=8); eyes(g, ry=16, dy=3); line(g, [(108, MY + 4), (148, MY + 4)], 7)
@face
def love(g):
    brows(g, -6, -2)
    for sx in (-1, 1):
        cx, cy = 128 + sx * EX, EY; g.set_source_rgb(.92, .15, .3); g.move_to(cx, cy + 14)
        g.curve_to(cx - 26, cy - 4, cx - 12, cy - 22, cx, cy - 8); g.curve_to(cx + 12, cy - 22, cx + 26, cy - 4, cx, cy + 14); g.fill()
    g.set_source_rgb(*INK); smile(g); cheeks(g, .6)

for n, fn in FACES.items():
    s, g = new(); fn(g); s.write_to_png(os.path.join(OUT, n + '.png'))
print('faces:', ' '.join(FACES))
