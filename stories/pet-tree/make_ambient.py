#!/usr/bin/env python3
"""Synthesizes assets/sfx/amb_meadow.wav (sunny morning meadow: soft breeze, leaves, little bird chirps; wavs are not in git). Run once before rendering."""
import os, numpy as np, soundfile as sf
SR = 48000; n = SR * 20; t = np.arange(n) / SR; rng = np.random.default_rng(23)
F = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR)
def band(lo, hi):
    x = np.fft.irfft(F * np.exp(-(np.log((f + 1) / np.sqrt(lo * hi)) ** 2) / (2 * (np.log(hi / lo) / 2) ** 2)), n); return x / x.std()
x = band(120, 700) * (.45 + .55 * np.sin(2 * np.pi * t / 9) ** 2) * .035 + band(2500, 5000) * (.3 + .7 * np.sin(2 * np.pi * t / 5.5) ** 4) * .006
for k in range(26):   # chirps: quick rising sine sweeps
    s = int(rng.uniform(0, n - SR)); L = int(SR * rng.uniform(.06, .12)); tt = np.arange(L) / SR; f0 = rng.uniform(2800, 4200)
    for r in range(int(rng.integers(1, 4))):
        o = s + r * int(SR * .14)
        x[o:o + L] += np.sin(2 * np.pi * (f0 * tt + 9000 * tt ** 2)) * np.sin(np.pi * tt / tt[-1]) ** 2 * .03
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/sfx')
sf.write(os.path.join(d, 'amb_meadow.wav'), x.astype('float32'), SR)
