"""Draw the classic-Roblox-style face decals (Çınar 2026-12-28: "klasik roblox suratları kullan", the old smile looked bad).
Simple and flat like the classic default face: two black vertical oval eyes, thin black curved mouth lines, no gradients.
Writes assets/faces/<name>.png (256x256, transparent), same layout the engine expects (features inside x 60..196, y 40..210).
Run: python3 tools/make_faces.py   (needs: pip install cairocffi)"""
import math, os, cairocffi as cairo

OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'faces')
S = 256
EX, EY, ERX, ERY = 22, 84, 9.5, 17     # eye offset from centre, eye centre y, eye radii (classic tall ovals)
MY = 150                               # mouth line y
INK = (0.06, 0.06, 0.07)


def new():
    s = cairo.ImageSurface(cairo.FORMAT_ARGB32, S, S); g = cairo.Context(s)
    g.set_line_cap(cairo.LINE_CAP_ROUND); g.set_line_join(cairo.LINE_JOIN_ROUND); g.set_source_rgb(*INK); return s, g


def oval(g, x, y, rx, ry, fill=True):
    g.save(); g.translate(x, y); g.scale(rx, ry); g.arc(0, 0, 1, 0, 2 * math.pi); g.restore()
    g.fill() if fill else g.stroke()


def eyes(g, ry=ERY, rx=ERX, dy=0, shine=False):
    for sx in (-1, 1): oval(g, 128 + sx * EX, EY + dy, rx, ry)
    if shine:
        g.set_source_rgb(1, 1, 1)
        for sx in (-1, 1): oval(g, 128 + sx * EX + 3, EY + dy - ry * .45, 3, 4)
        g.set_source_rgb(*INK)


def arc_mouth(g, w, depth, y=MY, lw=5.5, x=128):
    """smile if depth > 0, frown if depth < 0 (quadratic curve through the corners)"""
    g.set_line_width(lw); g.move_to(x - w, y); g.curve_to(x - w * .45, y + depth, x + w * .45, y + depth, x + w, y); g.stroke()


def brows(g, inner, outer, y=EY - 30, w=17, lw=5):
    g.set_line_width(lw)
    for sx in (-1, 1):
        x0 = 128 + sx * (EX - w * .55); x1 = 128 + sx * (EX + w * .75)
        g.move_to(x0, y + inner); g.line_to(x1, y + outer); g.stroke()


def open_mouth(g, path, teeth=False, tongue=False):
    path(g); g.set_source_rgb(*INK); g.fill_preserve()
    g.save(); g.clip()
    if teeth: g.set_source_rgb(1, 1, 1); g.rectangle(0, 0, S, MY - 2 + 7); g.fill()
    if tongue: g.set_source_rgb(.85, .32, .36); oval(g, 128, MY + 28, 22, 13)
    g.restore()
    path(g); g.set_source_rgb(*INK); g.set_line_width(4.5); g.stroke()


def D(name, fn):
    s, g = new(); fn(g); s.write_to_png(os.path.join(OUT, name + '.png'))


# classic default smile: ovals + thin friendly arc
D('happy', lambda g: (eyes(g), arc_mouth(g, 30, 22)))
D('neutral', lambda g: (eyes(g), arc_mouth(g, 16, 4)))
D('blank', lambda g: eyes(g))
# big grin: classic wide smile, only a thin strip of white teeth (NOT a wide-open mouth — Çınar disliked the full open mouth)
def grin(g):
    eyes(g, ry=16, dy=1)
    open_mouth(g, lambda g: (g.move_to(98, MY - 2), g.curve_to(110, MY + 18, 146, MY + 18, 158, MY - 2),
                             g.curve_to(146, MY + 8, 110, MY + 8, 98, MY - 2), g.close_path()), teeth=True)
D('grin', grin)
# talking: small open oval (alternates with happy for lip flap)
def oval_path(g, x, y, rx, ry): g.save(); g.translate(x, y); g.scale(rx, ry); g.new_sub_path(); g.arc(0, 0, 1, 0, 2 * math.pi); g.restore()
D('talk', lambda g: (eyes(g), open_mouth(g, lambda g: oval_path(g, 128, MY + 4, 13, 10), tongue=True)))
# shocked: tall eyes + white glints, round open mouth
D('shock', lambda g: (eyes(g, ry=20, rx=10.5, shine=True), brows(g, -6, -10, y=EY - 34, lw=4.5),
                      open_mouth(g, lambda g: oval_path(g, 128, MY + 8, 12, 17))))
D('sad', lambda g: (eyes(g, ry=15, dy=2), brows(g, -8, 2, y=EY - 28, lw=4.5), arc_mouth(g, 22, -16, y=MY + 12)))
D('angry', lambda g: (eyes(g, ry=13, dy=4), brows(g, 6, -9, y=EY - 22, lw=6), arc_mouth(g, 22, -12, y=MY + 10, lw=6)))
def worried(g):
    eyes(g, ry=16, dy=2); brows(g, -9, 1, y=EY - 28, lw=4.5)
    g.set_line_width(5); g.move_to(104, MY + 6)
    for i in range(1, 7): g.line_to(104 + i * 8, MY + 6 + (-5 if i % 2 else 5))
    g.stroke()
D('worried', worried)
def cry(g):
    brows(g, -9, 1, y=EY - 28, lw=4.5)
    g.set_line_width(5.5)
    for sx in (-1, 1): g.move_to(128 + sx * EX - 11, EY + 2); g.curve_to(128 + sx * EX - 5, EY + 9, 128 + sx * EX + 5, EY + 9, 128 + sx * EX + 11, EY + 2); g.stroke()
    g.set_source_rgba(.35, .7, 1, .95)
    for sx in (-1, 1): g.rectangle(128 + sx * EX - 4, EY + 8, 8, 60); g.fill(); oval(g, 128 + sx * EX, EY + 70, 7, 9)
    g.set_source_rgb(*INK)
    open_mouth(g, lambda g: (g.move_to(108, MY + 18), g.curve_to(114, MY - 4, 142, MY - 4, 148, MY + 18), g.close_path()))
D('cry', cry)
def smug(g):
    for sx in (-1, 1): oval(g, 128 + sx * EX, EY + 6, ERX, 11)
    g.set_source_rgb(*INK); g.set_line_width(5)
    for sx in (-1, 1): g.move_to(128 + sx * EX - 13, EY - 3); g.line_to(128 + sx * EX + 13, EY - 3); g.stroke()
    g.move_to(104, MY + 4); g.curve_to(122, MY + 14, 142, MY + 10, 156, MY - 8); g.stroke()
D('smug', smug)
def sus(g):
    oval(g, 128 - EX, EY, ERX, ERY)
    oval(g, 128 + EX, EY + 6, ERX, 8)
    g.set_line_width(5); g.move_to(128 + EX - 13, EY - 6); g.line_to(128 + EX + 13, EY - 10); g.stroke()
    g.move_to(110, MY + 4); g.line_to(150, MY); g.stroke()
D('sus', sus)
print('faces ->', os.path.abspath(OUT))
