#!/usr/bin/env python3
"""Synthesizes assets/sfx/amb_snow.wav (soft winter wind, wavs are not in git). Run once before rendering."""
import os, numpy as np, soundfile as sf
SR = 48000; n = SR * 20; t = np.arange(n) / SR; rng = np.random.default_rng(7)
F = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR)
def band(lo, hi):
    x = np.fft.irfft(F * np.exp(-(np.log((f + 1) / np.sqrt(lo * hi)) ** 2) / (2 * (np.log(hi / lo) / 2) ** 2)), n); return x / x.std()
x = band(200, 1400) * (.35 + .65 * np.sin(2 * np.pi * t / 9) ** 2) * .05 + band(2500, 6000) * (.5 + .5 * np.sin(2 * np.pi * t / 5 + 1) ** 2) * .012
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/sfx')
sf.write(os.path.join(d, 'amb_snow.wav'), x.astype('float32'), SR)
