#!/usr/bin/env python3
"""Synthesizes assets/sfx/amb_noon.wav (hot summer noon: cicada buzz + soft breeze; wavs are not in git). Run once before rendering."""
import os, numpy as np, soundfile as sf
SR = 48000; n = SR * 20; t = np.arange(n) / SR; rng = np.random.default_rng(11)
F = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR)
def band(lo, hi):
    x = np.fft.irfft(F * np.exp(-(np.log((f + 1) / np.sqrt(lo * hi)) ** 2) / (2 * (np.log(hi / lo) / 2) ** 2)), n); return x / x.std()
breeze = band(150, 800) * (.5 + .5 * np.sin(2 * np.pi * t / 8) ** 2) * .04
buzz = band(4200, 6500) * (.55 + .45 * np.sign(np.sin(2 * np.pi * 38 * t))) * (.4 + .6 * np.sin(2 * np.pi * t / 6.5) ** 2) * .018
x = breeze + buzz
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/sfx')
sf.write(os.path.join(d, 'amb_noon.wav'), x.astype('float32'), SR)
