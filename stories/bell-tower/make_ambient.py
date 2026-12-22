#!/usr/bin/env python3
"""Synthesizes assets/sfx/amb_town.wav (soft morning breeze + little bird chirps) and bell.wav (wavs are not in git). Run once before rendering."""
import os, numpy as np, soundfile as sf
SR = 48000; n = SR * 20; t = np.arange(n) / SR; rng = np.random.default_rng(3)
F = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR)
def band(lo, hi):
    x = np.fft.irfft(F * np.exp(-(np.log((f + 1) / np.sqrt(lo * hi)) ** 2) / (2 * (np.log(hi / lo) / 2) ** 2)), n); return x / x.std()
x = band(150, 900) * (.5 + .5 * np.sin(2 * np.pi * t / 7) ** 2) * .05
for _ in range(26):   # chirps
    s = int(rng.uniform(0, n - SR)); L = int(SR * rng.uniform(.05, .12)); tt = np.arange(L) / SR; f0 = rng.uniform(2800, 4200)
    c = np.sin(2 * np.pi * (f0 * tt + rng.uniform(4000, 9000) * tt ** 2 * (1 if rng.random() > .5 else -1))) * np.sin(np.pi * tt / tt[-1]) ** 2 * .05
    for r in range(int(rng.integers(1, 4))):
        o = s + r * int(SR * .14)
        if o + L < n: x[o:o + L] += c
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/sfx')
sf.write(os.path.join(d, 'amb_town.wav'), x.astype('float32'), SR)
# church-bell strike (inharmonic partials, long decay)
L = SR * 4; tt = np.arange(L) / SR; f0 = 196
b = sum(a * np.sin(2 * np.pi * f0 * p * tt) * np.exp(-tt * dk) for p, a, dk in [(.5, .5, .7), (1, 1, 1.0), (1.19, .55, 1.4), (1.5, .45, 1.8), (2, .6, 2.2), (2.52, .3, 3), (3.01, .25, 3.5), (4.1, .15, 5)])
b *= np.minimum(1, tt / .004); b = b / np.abs(b).max() * .8
sf.write(os.path.join(d, 'bell.wav'), b.astype('float32'), SR)
