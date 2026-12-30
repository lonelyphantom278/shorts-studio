#!/usr/bin/env python3
"""Render a story from stories/<slug>/ into videos/<slug>.mp4.

  python3 tools/render_story.py <slug>                 # full video (voice, captions, music)
  python3 tools/render_story.py <slug> --stills        # 3 stills per shot -> work/<slug>/stills_sheet.jpg (check before rendering!)
  python3 tools/render_story.py <slug> --stills hook,mistake   # only some shots

stories/<slug>/script.json:
  {"title": "...", "mood": "horror|mystery|happy", "ambient": "amb_night", "glitch": ["shot", ...],
   "lines": [ {"shot": "hook", "text": "In this town..."},
              {"shot": "moms_voice", "parts": [{"v": "n", "t": "Then I heard mom outside."}, {"v": "f", "t": "Milo, let me in."}]} ]}
  voices: n = narrator (young energetic male), f = woman, fw = woman whispering, m = man, k = kid/girl
"""
import asyncio, base64, json, os, subprocess, sys, threading, http.server, socketserver, functools, re
import numpy as np, cv2, soundfile as sf
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W, H, FPS, SR = 720, 1280, 60, 24000   # Çınar 2026-12-25: final videos never below 60 fps
VOICES = {'n': ('am_puck', 1.15, 3.5),   # narrator: same young voice, 2.5 semitones higher and calmer (Çınar: old one sounded too deep)
          'f': ('af_heart', 1.08), 'fw': ('af_heart', 0.98), 'm': ('am_michael', 1.0), 'm2': ('bm_george', 0.95), 'k': ('af_sky', 1.1)}   # m2: second man (a stranger, e.g. an inspector)
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
PORT = int(os.environ.get('PORT', '8765'))

# ---------------- server ----------------
def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(Q, directory=ROOT)
    socketserver.TCPServer.allow_reuse_address = True
    srv = socketserver.ThreadingTCPServer(('127.0.0.1', PORT), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv

async def open_page(p, slug):
    b = await p.chromium.launch(executable_path=CHROME, args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    pg = await b.new_page(viewport={'width': W, 'height': H})
    msgs = []; pg.on('console', lambda m: msgs.append(m.text)); pg.on('pageerror', lambda e: msgs.append('ERR ' + str(e)))
    q = '&q=hi' if os.environ.get('QUALITY', 'hi') == 'hi' else ''
    await pg.goto(f'http://127.0.0.1:{PORT}/engine/index.html?story={slug}{q}')
    for _ in range(900):
        if await pg.evaluate('!!window.ready'): break
        await asyncio.sleep(0.1)
    else:
        print('\n'.join(msgs[-15:])); raise SystemExit('page never became ready')
    errs = [m for m in msgs if m.startswith('ERR')]
    if errs: print('\n'.join(errs))
    return b, pg, msgs

async def grab(pg, name, t, D):
    url = await pg.evaluate(f'draw({json.dumps(name)},{t},{D})')
    f = cv2.imdecode(np.frombuffer(base64.b64decode(url.split(',')[1]), np.uint8), cv2.IMREAD_COLOR)
    return f if f.shape[1] == W else cv2.resize(f, (W, H), interpolation=cv2.INTER_AREA)   # supersampled -> 720x1280

# ---------------- look ----------------
FONT = ImageFont.truetype(os.path.join(ROOT, 'assets/fonts/Montserrat-900.ttf'), 50)
YELLOW = (255, 214, 40)
_cap = {}
def cap_img(words, idx, color):
    """1-3 words, the spoken word (idx) in yellow, the rest in `color` (white for the narrator, light blue for quoted voices)"""
    key = (tuple(words), idx, color)
    if key not in _cap:
        im = Image.new('RGBA', (W, 200), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        sp = d.textlength(' ', font=FONT); ws = [d.textlength(w_, font=FONT) for w_ in words]
        lines, cur, cw = [], [], 0                                  # wrap by words, keep their indexes
        for i, w_ in enumerate(ws):
            if cur and cw + sp + w_ > W - 90: lines.append(cur); cur, cw = [], 0
            cw += (sp if cur else 0) + w_; cur.append(i)
        lines.append(cur); y = 100 - len(lines) * 31
        for ln in lines:
            tw = sum(ws[i] for i in ln) + sp * (len(ln) - 1); x = (W - tw) / 2
            for i in ln:
                d.text((x, y), words[i], font=FONT, fill=(YELLOW if i == idx else color) + (255,), stroke_width=7, stroke_fill=(0, 0, 0, 255)); x += ws[i] + sp
            y += 62
        _cap[key] = im
    return _cap[key]

# ---- ref4 captions (Çınar 2026-12-27, from the 2.5M-view references): 2 lines at ~70% height, small white words on top,
# the KEY word of the group big, UPPERCASE and coloured on the line below; the whole group pops in at once (no karaoke).
# Mark key words in script.json with ^ ("everyone is ^born"): a group ends at a marked word and its LAST word is the big one. Colour by meaning:
# ^word = auto (good -> green, bad -> red, else cycles blue/yellow/orange/purple), ^g ^r ^b ^y ^o ^p force a colour (^r:word).
CAPSTYLE = os.environ.get('CAPSTYLE', 'ref4')
FT_S = ImageFont.truetype(os.path.join(ROOT, 'assets/fonts/Montserrat-900.ttf'), 34)
FT_K = ImageFont.truetype(os.path.join(ROOT, 'assets/fonts/Montserrat-900.ttf'), 46)
KCOL = {'g': (60, 235, 90), 'r': (240, 50, 45), 'b': (40, 150, 255), 'y': (255, 214, 40), 'o': (255, 140, 30), 'p': (190, 80, 255)}
GOOD = set('luck lucky good best happy love free win won winning safe saved alive home gift money smile laugh hero friend friends yes rich gold green magic perfect wish'.split())
BAD = set('bad dead die died death dying kill monster scream screaming blood fear afraid scared never no wrong gone lost danger attack attacked heart cry crying alone dark worst red trap fate curse cursed broken'.split())
_kc = [0]
def key_of(g):
    """-> (index of the key word = the last word, colour) for a caption group (the last word may carry a ^x: colour marker)"""
    m = g[-1][1:] if g[-1].startswith('^') else ''
    return len(g) - 1, (KCOL[m[0].lower()] if len(m) > 2 and m[1] == ':' and m[0].lower() in KCOL else None)
def strip(w_):
    w_ = w_[1:] if w_.startswith('^') else w_
    return w_[2:] if len(w_) > 2 and w_[1] == ':' and w_[0].lower() in KCOL else w_
def auto_col(word):
    b = word.lower().strip('.,!?…"\'')
    if b in GOOD: return KCOL['g']
    if b in BAD: return KCOL['r']
    _kc[0] += 1; return [KCOL['b'], KCOL['y'], KCOL['o'], KCOL['p']][_kc[0] % 4]
_cap4 = {}
def cap4_img(g, color):
    key = (tuple(g), color)
    if key not in _cap4:
        ki, kc = key_of(g); words = [strip(w_) for w_ in g]
        kw = words[ki].strip('.,!?…;:').upper(); kc = kc or auto_col(words[ki]); top = ' '.join(words[:ki]).lower()
        im = Image.new('RGBA', (W, 140), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        if top:
            tw = d.textlength(top, font=FT_S); d.text(((W - tw) / 2, 10), top, font=FT_S, fill=color + (255,), stroke_width=5, stroke_fill=(0, 0, 0, 255))
        tw = d.textlength(kw, font=FT_K); d.text(((W - tw) / 2, 52), kw, font=FT_K, fill=kc + (255,), stroke_width=6, stroke_fill=(0, 0, 0, 255))
        _cap4[key] = im
    return _cap4[key]

def caption(frame, words, idx, age, color=(255, 255, 255)):
    if CAPSTYLE == 'ref4':
        im = cap4_img(words, color); sc = 1.0 + 0.18 * max(0, 1 - age / 0.1)
        if sc != 1.0: im = im.resize((int(W * sc), int(140 * sc)), Image.BILINEAR)
        ov = np.array(im); h, w = ov.shape[:2]; x0 = (W - w) // 2; y0 = int(H * 0.70) - (h - 140) // 2
        xs, xe = max(0, x0), min(W, x0 + w); ov = ov[:, xs - x0: xs - x0 + (xe - xs)]
        a = ov[..., 3:4].astype(np.float32) / 255; reg = frame[y0:y0 + h, xs:xe].astype(np.float32)
        frame[y0:y0 + h, xs:xe] = (reg * (1 - a) + ov[..., :3][..., ::-1].astype(np.float32) * a).astype(np.uint8)
        return frame
    words = [strip(w_) for w_ in words]
    im = cap_img(words, idx, color); sc = 1.0 + 0.12 * max(0, 1 - age / 0.08)
    if sc != 1.0: im = im.resize((int(W * sc), int(200 * sc)), Image.BILINEAR)
    ov = np.array(im); h, w = ov.shape[:2]; x0 = (W - w) // 2; y0 = int(H * 0.60) - (h - 200) // 2
    xs, xe = max(0, x0), min(W, x0 + w); ov = ov[:, xs - x0: xs - x0 + (xe - xs)]
    a = ov[..., 3:4].astype(np.float32) / 255; reg = frame[y0:y0 + h, xs:xe].astype(np.float32)
    frame[y0:y0 + h, xs:xe] = (reg * (1 - a) + ov[..., :3][..., ::-1].astype(np.float32) * a).astype(np.uint8)
    return frame

def grade(f):
    hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV); hsv[..., 1] = cv2.convertScaleAbs(hsv[..., 1], alpha=1.45)
    return cv2.convertScaleAbs(cv2.cvtColor(hsv, cv2.COLOR_HSV2BGR), alpha=1.06, beta=6)

rng = np.random.default_rng(7)
def glitch(f):
    b, g, r = cv2.split(f); k = int(rng.integers(6, 18)); f = cv2.merge([np.roll(b, -k, 1), g, np.roll(r, k, 1)])
    for _ in range(int(rng.integers(2, 5))):
        y = int(rng.integers(0, H - 40)); hh = int(rng.integers(8, 40)); f[y:y + hh] = np.roll(f[y:y + hh], int(rng.integers(-60, 60)), axis=1)
    return f

def chunks(text, dur, t0=0.0):
    """-> [(start, end, words_of_group, index_of_spoken_word)]: groups of <=3 words (break after punctuation), timed by word length"""
    words = text.replace('...', '…').split(); groups, cur = [], []
    for w_ in words:
        cur.append(w_)
        if len(cur) >= 3 or w_[-1] in '.,!?…"' or (CAPSTYLE == 'ref4' and w_.startswith('^')): groups.append(cur); cur = []
    if cur: groups.append(cur)
    tot = sum(len(w_.lstrip('^')) + 2 for w_ in words) or 1; t = t0; res = []
    for g in groups:
        clean = [w_.replace('…', '...').replace('"', '') if CAPSTYLE == 'ref4' else w_.replace('…', '...').replace('"', '').upper() for w_ in g]
        for i, w_ in enumerate(g):
            d = dur * (len(w_) + 2) / tot; res.append((t, t + d, clean, i)); t += d
    return res

# ---------------- audio ----------------
def pitch_shift(a, st):
    """raise pitch by st semitones, keep duration (ffmpeg asetrate + atempo)"""
    f = 2 ** (st / 12)
    r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', f'asetrate={SR * f:.0f},aresample={SR},atempo={1 / f:.6f}',
                        '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-'], input=a.astype(np.float32).tobytes(), capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32).copy()

_k = None
def tts(text, v):
    global _k
    if _k is None:
        from kokoro_onnx import Kokoro
        _k = Kokoro(os.path.join(ROOT, 'tools/models/kokoro.onnx'), os.path.join(ROOT, 'tools/models/voices.bin'))
    voice, speed, *pitch = VOICES[v]
    a, sr = _k.create(text, voice=voice, speed=speed, lang='en-us'); assert sr == SR
    a = a.astype(np.float32)
    if pitch and pitch[0]: a = pitch_shift(a, pitch[0])
    if v == 'fw': a = np.convolve(a, np.ones(3) / 3, 'same') * 0.6   # softer, darker whisper-ish
    # trim silence
    nz = np.where(np.abs(a) > 0.01)[0]
    return a[max(0, nz[0] - 200): nz[-1] + 1200] if len(nz) else a

def build_voice(lines, workdir):
    """returns list of (audio, [(t0,t1,caption,color)...]) per line"""
    out = []
    for i, L in enumerate(lines):
        parts = L.get('parts') or [{'v': L.get('v', 'n'), 't': L['text']}]
        segs, caps, t = [], [], 0.0
        for j, p in enumerate(parts):
            a = tts(re.sub(r'\^([grbyopGRBYOP]:)?', '', p['t']), p['v'])
            if j: segs.append(np.zeros(int(0.06 * SR), np.float32)); t += 0.06
            d = len(a) / SR; col = (255, 255, 255) if p['v'] == 'n' else (150, 225, 255)
            caps += [(a0, a1, g, k, col) for a0, a1, g, k in chunks(p['t'], d, t)]
            segs.append(a); t += d
        a = np.concatenate(segs); sf.write(os.path.join(workdir, f'line{i:02d}.wav'), a, SR)
        out.append((a, caps))
    return out

# ---------------- render ----------------
async def render(slug, stills=None):
    sdir = os.path.join(ROOT, 'stories', slug); cfg = json.load(open(os.path.join(sdir, 'script.json')))
    lines = cfg['lines']; work = os.path.join(ROOT, 'work', slug); os.makedirs(work, exist_ok=True)
    srv = serve()
    from playwright.async_api import async_playwright
    async with async_playwright() as p:
        b, pg, _ = await open_page(p, slug)
        known = await pg.evaluate('window.SHOTS')
        missing = [L['shot'] for L in lines if L['shot'] not in known]
        if missing: raise SystemExit(f'shots missing in shots.js: {missing}')
        if stills is not None:
            names = stills or [L['shot'] for L in lines]
            tiles = []
            order = [L['shot'] for L in lines]
            for n in names:
                await pg.evaluate(f'window.T0 = {order.index(n) * 3.0 if n in order else 0}')   # stills: every line counts as 3 s
                for k in (0.05, 0.3, 0.55, 0.8, 0.97):   # 5 per shot: limbs through walls hide between samples
                    f = await grab(pg, n, k * 3.0, 3.0)
                    cv2.putText(f, f'{n} {k:.2f}', (12, 40), cv2.FONT_HERSHEY_SIMPLEX, 1.1, (0, 255, 255), 3)
                    tiles.append(cv2.resize(f, (180, 320)))
            cols = 10; rows = (len(tiles) + cols - 1) // cols
            sheet = np.full((rows * 324, cols * 184, 3), 255, np.uint8)
            for i, tl in enumerate(tiles): sheet[(i // cols) * 324:(i // cols) * 324 + 320, (i % cols) * 184:(i % cols) * 184 + 180] = tl
            out = os.path.join(work, 'stills_sheet.jpg'); cv2.imwrite(out, sheet); print('stills ->', out)
            await b.close(); srv.shutdown(); return
        voice = build_voice(lines, work)
        tmpv = os.path.join(work, 'video.mp4')
        ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                               '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '19', '-pix_fmt', 'yuv420p', tmpv], stdin=subprocess.PIPE)
        audio = []; gl = set(cfg.get('glitch', [])); timeline = []; t_acc = 0.0
        only = [x for x in os.environ.get('ONLY', '').split(',') if x]   # ONLY=shotA,shotB: re-render just these lines, copy the rest from the last render
        prev = None
        if only:
            import shutil; pv = os.path.join(work, 'video_prev.mp4'); shutil.copy(tmpv, pv) if not os.path.exists(pv) else None; prev = cv2.VideoCapture(pv)
        for li, (L, (a, caps)) in enumerate(zip(lines, voice)):
            lead = 0.0 if li == 0 else 0.03; tail = 0.1 if li < len(lines) - 1 else 0.4   # tiny breath only: audio never goes silent
            D = lead + len(a) / SR + tail; N = int(round(D * FPS)); D = N / FPS
            seg = np.zeros(int(round(D * SR)), np.float32); st = int(lead * SR); seg[st:st + len(a)] = a[:len(seg) - st]
            for fx in L.get('sfx', []):   # sound effects on this line: [{"name": "knock_3", "at": 0.4, "vol": 0.9}] from assets/sfx
                r = subprocess.run(['ffmpeg', '-loglevel', 'error', '-i', os.path.join(ROOT, 'assets/sfx', fx['name'] + '.wav'), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
                w = np.frombuffer(r.stdout, np.float32) * fx.get('vol', 0.8); p0 = int(fx.get('at', 0) * SR); w = w[:max(0, len(seg) - p0)]; seg[p0:p0 + len(w)] += w
            audio.append(seg)
            await pg.evaluate(f'window.T0 = {t_acc}')   # story time at the start of this line: shots can run one continuous action (E.now(t))
            if prev is not None and L['shot'] not in only:
                for i in range(N): ok, f = prev.read(); assert ok, 'previous render too short'; ff.stdin.write(f.tobytes())
                timeline.append({'shot': L['shot'], 'start': round(t_acc, 2), 'end': round(t_acc + D, 2), 'text': L.get('text') or ' '.join(p['t'] for p in L['parts'])}); t_acc += D
                print(f'{li:2d} {L["shot"]:<14} {D:5.2f}s (copied)', flush=True); continue
            if prev is not None:
                for i in range(N): prev.read()
            cold = cfg.get('cold') if li == 0 else None   # cold open: the craziest moment of the story fills the first second, then the hook line's own shots
            for i in range(N):
                t = i / FPS
                if cold and t < cold.get('len', 1.2):
                    await pg.evaluate(f'window.T0 = {cold.get("T0", 0)}')
                    f = grade(await grab(pg, cold['shot'], cold.get('t', 0) + t, cold.get('D', 2.0)))
                    if t + 1 / FPS >= cold.get('len', 1.2): await pg.evaluate(f'window.T0 = {t_acc}')
                else: f = grade(await grab(pg, L['shot'], t, D))
                if L['shot'] in gl and rng.random() < 0.07: f = glitch(f)
                ct = t - lead
                for ci, (a0, a1, g, k, col) in enumerate(caps):
                    if a0 <= ct < a1 + (0.2 if ci == len(caps) - 1 else 0):
                        g0 = next(j for j in range(ci, -1, -1) if j == 0 or caps[j - 1][2] is not g)   # first word of this group: pop once per group
                        f = caption(f, g, k, ct - caps[g0][0], col); break
                ff.stdin.write(f.tobytes())
            timeline.append({'shot': L['shot'], 'start': round(t_acc, 2), 'end': round(t_acc + D, 2),
                             'text': L.get('text') or ' '.join(p['t'] for p in L['parts'])}); t_acc += D
            print(f'{li:2d} {L["shot"]:<14} {D:5.2f}s', flush=True)
        await b.close()
    srv.shutdown(); ff.stdin.close(); ff.wait()
    json.dump(timeline, open(os.path.join(sdir, 'timeline.json'), 'w'), indent=1)   # which line plays when (used by the retention review)
    vo = np.concatenate(audio); sf.write(os.path.join(work, 'voice.wav'), vo, SR); dur = len(vo) / SR
    music = os.path.join(work, 'music.wav')
    track = cfg.get('music')   # a real track from assets/music/<name>.m4a (credit it in the YouTube description, see assets/music/CREDITS.md)
    if track:
        st = float(cfg.get('music_start', 0)); fo = max(0.0, dur - 1.8)
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-ss', f'{st}', '-i', os.path.join(ROOT, 'assets/music', track + '.m4a'), '-t', f'{dur:.3f}',
                        '-af', f'afade=t=in:d=0.3,afade=t=out:st={fo:.2f}:d=1.8,volume={cfg.get("music_vol", 0.9)}', '-ar', '24000', music], check=True)
    else:
        subprocess.run([sys.executable, os.path.join(ROOT, 'tools/music.py'), cfg.get('mood', 'horror'), f'{dur:.3f}', music, str(abs(hash(slug)) % 1000)], check=True)
    amb = os.path.join(ROOT, 'assets/sfx', cfg.get('ambient', 'amb_night') + '.wav')
    os.makedirs(os.path.join(ROOT, 'videos'), exist_ok=True); out = os.path.join(ROOT, 'videos', f'{slug}.mp4')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', tmpv, '-i', os.path.join(work, 'voice.wav'), '-i', music, '-stream_loop', '-1', '-i', amb,
        '-filter_complex', f'[1:a]aresample=48000,volume=1.6,asplit=2[v1][v2];[2:a]aresample=48000,volume=0.55[m];[m][v1]sidechaincompress=threshold=0.03:ratio=6:attack=20:release=300[md];'
        f'[3:a]aresample=48000,atrim=0:{dur},asetpts=PTS-STARTPTS,volume=0.25[amb];[md][v2][amb]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.95[a]',
        '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', f'{dur}', '-movflags', '+faststart', out], check=True)
    print('done ->', out, f'{dur:.1f}s')

if __name__ == '__main__':
    slug = sys.argv[1]
    st = None
    if '--stills' in sys.argv:
        i = sys.argv.index('--stills'); st = sys.argv[i + 1].split(',') if len(sys.argv) > i + 1 else []
    asyncio.run(render(slug, st))
