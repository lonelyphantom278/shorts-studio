#!/usr/bin/env python3
"""Compilation of 10 Shorts into one landscape YouTube video (Çınar: one compilation every 10 Shorts).

  python3 tools/compile.py                  # next compilation if 10 unused Shorts exist, else "not yet: k/10"
  python3 tools/compile.py --thumb a,b      # choose the two Shorts shown on the thumbnail
  python3 tools/compile.py --thumb-t 0.6    # time (s) inside each Short to grab the thumbnail frame (default 1.0, rendered from the engine without captions)
  python3 tools/compile.py --test 3         # quick test with the last 3 Shorts -> work/compile_test.mp4/.jpg (nothing recorded)

Writes videos/compilation-<n>.mp4 (1280x720, < 95 MB), videos/compilation-<n>.jpg (1280x720 thumbnail) and appends to compilations.json.
"""
import json, os, subprocess, sys, csv
from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
N = 10
FONT = os.path.join(ROOT, 'assets/fonts/Montserrat-900.ttf')
MAX_MB = 92

def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default

def dur(p):
    return float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True, check=True).stdout)

def hook(slug):
    s = os.path.join(ROOT, 'stories', slug, 'script.json')
    if not os.path.exists(s): return slug
    L = json.load(open(s))['lines'][0]
    t = L.get('text') or ' '.join(p['t'] for p in L['parts'])
    return t.split(',')[0].split('.')[0].strip() + '...'

def engine_frames(slugs, t):
    """render each slug's first shot (hook) at time t straight from the engine: same picture as frame 0, without captions"""
    out = []
    try:
        sys.path.insert(0, os.path.join(ROOT, 'tools')); import asyncio, render_story as R, cv2
        from playwright.async_api import async_playwright
        async def go():
            srv = R.serve(); res = []
            async with async_playwright() as p:
                for s in slugs:
                    try:
                        cfg = json.load(open(os.path.join(ROOT, 'stories', s, 'script.json')))
                        b, pg, _ = await R.open_page(p, s); f = await R.grab(pg, cfg['lines'][0]['shot'], t, 4.0); await b.close()
                        fp = os.path.join(ROOT, 'work', f'_eng_{s}.png'); cv2.imwrite(fp, R.grade(f)); res.append(fp)
                    except Exception as e: print('engine frame failed for', s, e); res.append(None)
            srv.shutdown(); return res
        out = asyncio.run(go())
    except Exception as e: print('engine frames unavailable:', e); out = [None] * len(slugs)
    return out

def chapter_name(slug):
    s = os.path.join(ROOT, 'stories', slug, 'script.json')
    if not os.path.exists(s): return slug.replace('-', ' ').title()
    t = json.load(open(s))['title'].split('#')[0].strip()
    rest = t.split('...', 1)[1].strip() if '...' in t else t
    return rest[:1].upper() + rest[1:]

def ts(sec):
    sec = int(sec); return f'{sec // 60}:{sec % 60:02d}'

def best_two(slugs):
    """the two slugs with the best stayed_to_watch in analytics/log.csv (latest row per slug), else the first two"""
    score = {}
    p = os.path.join(ROOT, 'analytics/log.csv')
    if os.path.exists(p):
        for r in csv.DictReader(open(p)):
            d = r.get('drop_line') or ''
            if 'stayed_to_watch=' in d:
                try: score[r['slug']] = float(d.split('stayed_to_watch=')[1].split('%')[0])
                except ValueError: pass
    ranked = sorted(slugs, key=lambda s: -score.get(s, -1))
    return ranked[:2] if score else slugs[:2]

def thumbnail(clips, frames, title, sub, out, t):
    W, H = 1280, 720
    im = Image.new('RGB', (W, H), (10, 10, 16))
    for i, (c, fr) in enumerate(zip(clips[:2], frames)):
        if fr is None:                                          # fallback: frame from the mp4 (has captions around y=640..900)
            fr = os.path.join(ROOT, 'work', f'_thumb{i}.png')
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-ss', str(t), '-i', c, '-frames:v', '1', fr], check=True)
            f = Image.open(fr).convert('RGB'); cw = int(630 * 640 / 720); x0 = (f.width - cw) // 2; f = f.crop((x0, 0, x0 + cw, 630))
        else:                                                   # clean engine frame, no captions: centre crop 640x720
            f = Image.open(fr).convert('RGB'); f = f.crop((40, 160, 680, 880))
        im.paste(f.resize((640, 720), Image.LANCZOS), (i * 640, 0))
    # darken the bottom for the title, thin divider
    ov = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    for y in range(380, H): d.line([(0, y), (W, y)], fill=(0, 0, 0, int(200 * (y - 380) / (H - 380))))
    d.rectangle([636, 0, 643, H], fill=(255, 255, 255, 255))
    im = Image.alpha_composite(im.convert('RGBA'), ov)
    d = ImageDraw.Draw(im)
    def text(s, size, y, col):
        f = ImageFont.truetype(FONT, size)
        while d.textlength(s, font=f) > W - 80 and size > 30: size -= 4; f = ImageFont.truetype(FONT, size)
        d.text(((W - d.textlength(s, font=f)) / 2, y), s, font=f, fill=col, stroke_width=max(6, size // 9), stroke_fill=(0, 0, 0))
    text(sub, 58, 470, (255, 255, 255))
    text(title, 112, 545, (255, 214, 40))
    im.convert('RGB').save(out, quality=92)

def build(clips, out, tags=True):
    durs = [dur(c) for c in clips]; total = sum(durs)
    vbit = int(min(2_500_000, MAX_MB * 8e6 / total - 160_000))
    args = ['ffmpeg', '-loglevel', 'error', '-y']
    for c in clips: args += ['-i', c]
    fc = []
    for i in range(len(clips)):
        tag = (f",drawtext=fontfile={FONT}:text='STORY {i + 1}/{len(clips)}':x=36:y=30:fontsize=38:fontcolor=white:borderw=4:bordercolor=black") if tags else ''
        fc.append(f'[{i}:v]split[a{i}][b{i}];[a{i}]scale=1280:720:force_original_aspect_ratio=increase,crop=1280:720,boxblur=24:2,eq=brightness=-0.18:saturation=0.8[bg{i}];'
                  f'[b{i}]scale=-2:720[fg{i}];[bg{i}][fg{i}]overlay=(W-w)/2:0{tag},setsar=1,fps=30,format=yuv420p[v{i}];'
                  f'[{i}:a]aresample=48000,aformat=channel_layouts=stereo[s{i}]')
    fc.append(''.join(f'[v{i}][s{i}]' for i in range(len(clips))) + f'concat=n={len(clips)}:v=1:a=1[v][a]')
    args += ['-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '[a]', '-c:v', 'libx264', '-preset', 'veryfast',
             '-b:v', str(vbit), '-maxrate', str(int(vbit * 1.3)), '-bufsize', str(vbit * 2), '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', out]
    subprocess.run(args, check=True)
    return durs

def main():
    rot = json.load(open(os.path.join(ROOT, 'rotation.json')))
    cj = os.path.join(ROOT, 'compilations.json')
    comps = json.load(open(cj)) if os.path.exists(cj) else []
    used = {s for c in comps for s in c['slugs']}
    avail = [e['slug'] for e in rot if e['slug'] not in used and os.path.exists(os.path.join(ROOT, 'videos', e['slug'] + '.mp4'))]
    test = arg('--test')
    if test:
        slugs = avail[-int(test):]
    else:
        if len(avail) < N: print(f'not yet: {len(avail)}/{N} new Shorts with an mp4 ({", ".join(avail)})'); return
        slugs = avail[:N]
    clips = [os.path.join(ROOT, 'videos', s + '.mp4') for s in slugs]
    n = len(comps) + 1
    out = os.path.join(ROOT, 'work', 'compile_test.mp4') if test else os.path.join(ROOT, 'videos', f'compilation-{n}.mp4')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    durs = build(clips, out)
    size = os.path.getsize(out) / 1e6
    if size > 95: raise SystemExit(f'{out} is {size:.0f} MB: too big for GitHub, lower MAX_MB')
    th = arg('--thumb'); pick = th.split(',') if th else best_two(slugs)
    title = f'{len(slugs)} ROBLOX STORIES'
    tt = float(arg('--thumb-t', '1.0'))
    thumbnail([os.path.join(ROOT, 'videos', s + '.mp4') for s in pick], engine_frames(pick, tt), title, 'IN THIS TOWN...', out[:-4] + '.jpg', tt)
    t = 0.0; chapters = []
    for s, d in zip(slugs, durs): chapters.append(f'{ts(t)} {chapter_name(s)}'); t += d
    entry = {'n': n, 'slugs': slugs, 'thumb': pick, 'file': os.path.relpath(out, ROOT), 'length_s': round(t, 1),
             'title': f'{len(slugs)} Roblox "In This Town" Stories 😱 Compilation #{n}',
             'description': f'{len(slugs)} creepy Roblox "In this town / In this world" stories in one video.\n\n' + '\n'.join(chapters) + '\n\n#roblox #robloxstory #inthistown'}
    print(json.dumps(entry, ensure_ascii=False, indent=1)); print(f'{out}  {size:.1f} MB  {t:.0f} s')
    if not test:
        comps.append(entry); json.dump(comps, open(cj, 'w'), ensure_ascii=False, indent=1)

if __name__ == '__main__':
    main()
