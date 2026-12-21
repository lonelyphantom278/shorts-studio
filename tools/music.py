#!/usr/bin/env python3
"""Royalty-free background music, synthesized from scratch (no samples).
python3 tools/music.py <horror|mystery|happy> <seconds> <out.wav> [seed]"""
import sys, numpy as np, soundfile as sf
SR = 44100
mood, dur, out = sys.argv[1], float(sys.argv[2]), sys.argv[3]
rng = np.random.default_rng(int(sys.argv[4]) if len(sys.argv) > 4 else 0)
t = np.arange(int(dur * SR)) / SR
def note(m): return 440 * 2 ** ((m - 69) / 12)
def pad(freqs, t, det=0.4):
    s = np.zeros_like(t)
    for f in freqs:
        for d in (-det, 0, det): s += np.sin(2 * np.pi * (f + d) * t + rng.random() * 6) + 0.3 * np.sin(2 * np.pi * 2 * (f + d) * t)
    return s / (len(freqs) * 3)
if mood == 'happy':
    prog = [[60, 64, 67], [57, 60, 64], [65, 69, 72], [67, 71, 74]]; bar = 2.0; bpm = 110
else:
    root = 45 + int(rng.integers(0, 5))
    prog = [[root, root + 3, root + 7], [root - 4, root, root + 3], [root - 2, root + 1, root + 5], [root - 5, root - 1, root + 2]] if mood == 'mystery' \
        else [[root, root + 3, root + 6], [root - 1, root + 3, root + 6], [root, root + 3, root + 7], [root - 2, root + 1, root + 6]]
    bar = 4.0; bpm = 60
mix = np.zeros_like(t)
for i in range(int(dur / bar) + 1):
    a, b = int(i * bar * SR), min(len(t), int((i + 1) * bar * SR))
    if a >= len(t): break
    seg = t[a:b] - t[a]; ch = prog[i % len(prog)]
    env = np.minimum(1, seg / 0.6) * np.minimum(1, (bar - seg) / 0.6)
    mix[a:b] += pad([note(m) for m in ch], seg) * env * 0.5
    mix[a:b] += np.sin(2 * np.pi * note(ch[0] - 12) * seg) * env * 0.35          # bass
beat = 60 / bpm
for k in np.arange(0, dur, beat):                                                   # pulse / heartbeat
    a = int(k * SR); n = int(0.25 * SR); seg = np.arange(min(n, len(t) - a)) / SR
    if mood == 'happy': hit = np.sin(2 * np.pi * 880 * seg) * np.exp(-seg * 30) * 0.12
    else: hit = np.sin(2 * np.pi * (55 * np.exp(-seg * 8) + 30) * seg) * np.exp(-seg * 12) * 0.5
    mix[a:a + len(seg)] += hit
    if mood == 'horror' and a + int(0.28 * SR) + len(seg) < len(t):
        b = a + int(0.28 * SR); mix[b:b + len(seg)] += hit * 0.6
if mood != 'happy':
    noise = rng.standard_normal(len(t)); k = np.ones(400) / 400; mix += np.convolve(noise, k, 'same') * 0.6 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.07 * t))
mix /= np.max(np.abs(mix)) + 1e-9
fade = int(0.3 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
sf.write(out, (mix * 0.8).astype(np.float32), SR)
