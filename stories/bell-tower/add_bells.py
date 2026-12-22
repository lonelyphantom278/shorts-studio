#!/usr/bin/env python3
"""After render_story.py: mixes the bell strikes (assets/sfx/bell.wav from make_ambient.py) into videos/bell-tower.mp4
at the moments the bell rings on screen (times from timeline.json)."""
import json, os, subprocess, shutil
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
tl = {s['shot']: s for s in json.load(open(os.path.join(R, 'stories/bell-tower/timeline.json')))}
seg = lambda n: (tl[n]['start'], tl[n]['end'])
# hook: rings at once; ring1/ring2/ring3: the bell close-up is the middle (or first) third of the line
hits = [0.0]
for n, third in (("ring1", 1.5), ("ring2", 0), ("ring3", 0)):
    a, b = seg(n); hits.append(a + (b - a) * third / 3 + 0.05)
vid = os.path.join(R, 'videos/bell-tower.mp4'); tmp = vid + '.tmp.mp4'; bell = os.path.join(R, 'assets/sfx/bell.wav')
inputs, chains = ['-i', vid], []
for i, h in enumerate(hits):
    inputs += ['-i', bell]; ms = int(h * 1000)
    chains.append(f'[{i + 1}:a]aresample=48000,volume={0.55 if i else 0.45},adelay={ms}|{ms}[b{i}]')
fc = ';'.join(chains) + ';[0:a]' + ''.join(f'[b{i}]' for i in range(len(hits))) + f'amix=inputs={len(hits) + 1}:duration=first:normalize=0,alimiter=limit=0.95[a]'
subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', *inputs, '-filter_complex', fc, '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
                '-movflags', '+faststart', tmp], check=True)
shutil.move(tmp, vid); print('bells at', [round(h, 2) for h in hits])
