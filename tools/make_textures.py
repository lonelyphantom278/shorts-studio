"""Tileable surface textures for the sets (Çınar 2026-12-28: "the ground looks like a toy; Roblox-textured, realistic: a sidewalk should be
real tiles, not flat grey"). Each material gets a colour map and a normal map (relief from a height map) in assets/tex/:
  pavers (sidewalk slabs), brick, cobble (garden paths), planks (wood floors/porches), siding (house walls), shingles (roofs), tiles (kitchen/shop).
Run: python3 tools/make_textures.py   (numpy + opencv)"""
import os, numpy as np, cv2

OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'tex')
N = 1024
rng = np.random.default_rng(7)


def noise(scale, octaves=4, seed=0):
    """tileable value noise in 0..1"""
    r = np.random.default_rng(seed); out = np.zeros((N, N), np.float32); amp, tot = 1.0, 0.0
    for o in range(octaves):
        g = max(2, int(scale * 2 ** o)); base = r.random((g, g)).astype(np.float32)
        big = cv2.resize(np.tile(base, (3, 3)), (N * 3, N * 3), interpolation=cv2.INTER_CUBIC)[N:2 * N, N:2 * N]
        out += big * amp; tot += amp; amp *= .5
    out /= tot; return (out - out.min()) / (out.max() - out.min() + 1e-6)


def normal_map(h, strength=6.0):
    hp = np.pad(h, 1, mode='wrap')
    dx = (hp[1:-1, 2:] - hp[1:-1, :-2]) * strength; dy = (hp[2:, 1:-1] - hp[:-2, 1:-1]) * strength
    n = np.dstack([-dx, dy, np.ones_like(h)]); n /= np.linalg.norm(n, axis=2, keepdims=True)
    return ((n * .5 + .5) * 255).astype(np.uint8)


def bevel(mask, width):
    """height 0 in the joints rising to 1 inside a piece over `width` px (distance transform, wrapped)"""
    m = np.tile(mask.astype(np.uint8), (3, 3)); d = cv2.distanceTransform(m, cv2.DIST_L2, 5)[N:2 * N, N:2 * N]
    return np.clip(d / width, 0, 1) ** .7


def save(name, col, h, strength=6.0):
    col = np.clip(col, 0, 255).astype(np.uint8)
    cv2.imwrite(os.path.join(OUT, f'{name}_col.jpg'), cv2.cvtColor(col, cv2.COLOR_RGB2BGR), [cv2.IMWRITE_JPEG_QUALITY, 90])
    cv2.imwrite(os.path.join(OUT, f'{name}_nrm.png'), cv2.cvtColor(normal_map(h, strength), cv2.COLOR_RGB2BGR))
    print(name)


def pieces(rects, tints, joint_col, grain, bev=10, jitter=12):
    """rects: list of (x, y, w, h) in px (may cross the edge: drawn wrapped); tints: RGB per rect"""
    col = np.zeros((N, N, 3), np.float32); col[:] = joint_col; mask = np.zeros((N, N), np.uint8); idx = np.full((N, N), -1, np.int32)
    for i, (x, y, w, h) in enumerate(rects):
        for ox in (-N, 0, N):
            for oy in (-N, 0, N):
                x0, y0 = int(x + ox), int(y + oy); x1, y1 = x0 + int(w), y0 + int(h)
                xa, ya, xb, yb = max(0, x0), max(0, y0), min(N, x1), min(N, y1)
                if xa < xb and ya < yb: mask[ya:yb, xa:xb] = 1; idx[ya:yb, xa:xb] = i
    t = np.array(tints, np.float32); inside = idx >= 0
    col[inside] = t[idx[inside]]
    hgt = bevel(mask, bev)
    col *= (0.82 + 0.3 * grain)[..., None]
    col = col * (0.75 + 0.25 * hgt[..., None]) * inside[..., None] + col * (~inside)[..., None]
    return col, hgt * (0.85 + 0.15 * grain)


def var(base, k, n):
    return [np.clip(np.array(base) * (1 + rng.uniform(-k, k)) + rng.uniform(-10, 10, 3), 0, 255) for _ in range(n)]


# sidewalk pavers: 4 x 4 square slabs (each ~1.25 studs at the repeat used), warm stone with slab-to-slab variation
g = noise(16, 5, 1) * .6 + noise(64, 3, 2) * .4
S = N / 4; rects = [(i * S + 4, j * S + 4, S - 8, S - 8) for i in range(4) for j in range(4)]
tints = [np.array(rng.choice([[198, 188, 172], [186, 176, 162], [205, 196, 180], [176, 168, 158], [192, 178, 160]])) * rng.uniform(.95, 1.04) for _ in rects]
col, h = pieces(rects, tints, (92, 86, 80), g, bev=9)
sp = (noise(180, 2, 3) > .8) * -18; col += sp[..., None]
save('pavers', col, h, 7)

# brick, running bond
g = noise(24, 5, 4); rows, cols = 16, 4; BH, BW = N / rows, N / cols; rects = []
for r in range(rows):
    off = (BW / 2) * (r % 2)
    for c in range(cols): rects.append((c * BW + off + 4, r * BH + 4, BW - 8, BH - 8))
tints = var([168, 74, 52], .12, len(rects))
col, h = pieces(rects, tints, (205, 196, 182), g, bev=6)
save('brick', col, h, 6)

# cobblestones (voronoi with wrap) for garden paths
pts = rng.random((70, 2)) * N; P = np.concatenate([pts + [dx, dy] for dx in (-N, 0, N) for dy in (-N, 0, N)])
yy, xx = np.mgrid[0:N, 0:N].astype(np.float32); d1 = np.full((N, N), 1e9, np.float32); d2 = d1.copy(); idv = np.zeros((N, N), np.int32)
for i, (px, py) in enumerate(P):
    d = np.hypot(xx - px, yy - py); closer = d < d1
    d2 = np.where(closer, d1, np.minimum(d2, d)); idv = np.where(closer, i % 70, idv); d1 = np.where(closer, d, d1)
edge = d2 - d1; h = np.clip(edge / 22, 0, 1) ** .6
tints = np.array([np.array(rng.choice([[150, 142, 132], [128, 122, 116], [166, 152, 130], [140, 128, 112]])) * rng.uniform(.9, 1.08) for _ in range(70)], np.float32)
g = noise(32, 4, 5); col = tints[idv] * (0.8 + 0.3 * g)[..., None]; col = col * (0.6 + 0.4 * h[..., None]) + (1 - h[..., None]) * np.array([70, 64, 56]) * .4
save('cobble', col, h * (0.9 + 0.1 * g), 6)

# wood planks (floors, porches): 6 boards across, staggered end joints, grain
W6 = N / 6; rects = []
for i in range(6):
    L = N / 2; off = rng.uniform(0, L)
    for k in range(2): rects.append((i * W6 + 3, off + k * L + 3, W6 - 6, L - 6))
tints = var([176, 122, 74], .14, len(rects))
gr = noise(4, 3, 6); streak = cv2.resize(np.tile(rng.random((N, 1)).astype(np.float32), (1, 8)), (N, N)) if False else None
ys = np.linspace(0, 1, N)[None, :].repeat(N, 0)
grain = 0.55 + 0.45 * np.sin((xx / N * 6 * 2 * np.pi * 7) + noise(6, 3, 8) * 9) * .5 + noise(40, 3, 9) * .25
col, h = pieces(rects, tints, (70, 46, 28), grain.T.astype(np.float32), bev=4)
save('planks', col, h, 4)

# house siding: horizontal clapboards (light, tinted per house in the engine)
B = N / 16; hgt = ((yy % B) / B).astype(np.float32); g = noise(8, 4, 10)
col = np.dstack([np.full((N, N), 235.0)] * 3) * (0.82 + 0.18 * hgt[..., None]) * (0.93 + 0.07 * g[..., None])
col[(yy % B) < 3] *= .55
save('siding', col, hgt, 5)

# roof shingles: offset rows of tabs
R = N / 16; Wt = N / 8; rects = []
for r in range(16):
    off = (Wt / 2) * (r % 2) + rng.uniform(-6, 6)
    for c in range(8): rects.append((c * Wt + off + 3, r * R + 2, Wt - 6, R - 3))
tints = [np.array([196, 196, 200]) * rng.uniform(.85, 1.08) for _ in rects]
col, h = pieces(rects, tints, (60, 60, 64), noise(30, 4, 11), bev=5)
h = h * (0.6 + 0.4 * ((yy % R) / R))
save('shingles', col, h, 6)

# floor tiles (kitchen, shop): 8x8 glazed squares with grout
T = N / 8; rects = [(i * T + 3, j * T + 3, T - 6, T - 6) for i in range(8) for j in range(8)]
tints = [np.array([238, 236, 228]) * rng.uniform(.96, 1.02) for _ in rects]
col, h = pieces(rects, tints, (150, 146, 138), noise(20, 3, 12) * .3 + .7, bev=4)
save('tiles', col, h, 4)

# sky clouds: wide panorama (wraps around x), white puffy cumulus with soft shaded undersides, alpha = cloud density
CW, CH = 2048, 512
def cnoise(sx, sy, octaves, seed):
    r = np.random.default_rng(seed); out = np.zeros((CH, CW), np.float32); amp = 1.0; tot = 0
    for o in range(octaves):
        gx, gy = int(sx * 2 ** o), max(2, int(sy * 2 ** o)); base = r.random((gy, gx)).astype(np.float32)
        big = cv2.resize(np.tile(base, (1, 3)), (CW * 3, CH), interpolation=cv2.INTER_CUBIC)[:, CW:2 * CW]
        out += big * amp; tot += amp; amp *= .5
    return out / tot
n = cnoise(14, 4, 6, 21) * .75 + cnoise(40, 10, 3, 22) * .25
yy2 = np.linspace(0, 1, CH)[:, None]
band = np.exp(-((yy2 - .62) / .22) ** 2) * .9 + np.exp(-((yy2 - .35) / .12) ** 2) * .35     # more clouds low on the horizon
dens = np.clip((n - .56 + .28 * band) * 2.6, 0, 1) ** 1.3 * np.clip((1 - yy2) * 6, 0, 1) * np.clip(yy2 * 8, 0, 1)
dens = cv2.GaussianBlur(dens, (0, 0), 1.2)
occl = cv2.GaussianBlur(np.roll(dens, 14, 0), (0, 0), 8); shade = np.clip(1.04 - .42 * occl, .6, 1.04)   # lit tops, darker bellies
rgb = np.dstack([shade * 255] * 3); rgba = np.dstack([rgb, dens * 255]).clip(0, 255).astype(np.uint8)
cv2.imwrite(os.path.join(OUT, 'clouds.png'), cv2.cvtColor(rgba, cv2.COLOR_RGBA2BGRA)); print('clouds')
