#!/usr/bin/env python3
"""Synthesizes assets/sfx/amb_library.wav (quiet sunny afternoon indoors: soft room tone, a ticking clock,
distant birds, an occasional page turn; wavs are not in git). Run once before rendering."""
import os, numpy as np, soundfile as sf
SR = 48000; n = SR * 20; t = np.arange(n) / SR; rng = np.random.default_rng(77)
F = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR)
def band(lo, hi):
    x = np.fft.irfft(F * np.exp(-(np.log((f + 1) / np.sqrt(lo * hi)) ** 2) / (2 * (np.log(hi / lo) / 2) ** 2)), n); return x / x.std()
x = band(80, 500) * .012                                   # room tone
tick = np.zeros(n)
for k in range(20):                                        # clock: tick-tock once per second
    i = int((k + .1) * SR); L = 900; e = np.exp(-np.arange(L) / 120)
    tick[i:i + L] += np.sin(2 * np.pi * (2600 if k % 2 else 2100) * np.arange(L) / SR) * e * .05
x += tick
for b in range(9):                                         # distant birds through the window
    t0 = rng.uniform(0, 19); L = int(SR * rng.uniform(.08, .16)); f0 = rng.uniform(2800, 4200); tt = np.arange(L) / SR
    ch = np.sin(2 * np.pi * (f0 + 900 * np.sin(2 * np.pi * 18 * tt)) * tt) * np.sin(np.pi * tt / tt[-1]) * .02
    i = int(t0 * SR); x[i:i + L] += ch[:n - i]
for p in (4.3, 12.8):                                      # page turns
    i = int(p * SR); L = int(SR * .35); env = np.sin(np.pi * np.arange(L) / L) ** 2
    x[i:i + L] += band(1500, 6000)[i:i + L] * env * .025
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/sfx')
sf.write(os.path.join(d, 'amb_library.wav'), x.astype('float32'), SR)
