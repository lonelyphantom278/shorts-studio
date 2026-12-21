#!/usr/bin/env python3
"""Synthesizes assets/sfx/amb_sea.wav (wavs are not in git). Run once before rendering this story."""
import os, numpy as np, soundfile as sf
SR = 48000; n = SR * 20; t = np.arange(n) / SR
F = np.fft.rfft(np.random.default_rng(1).standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR)
def b(lo, hi):
    x = np.fft.irfft(F * np.exp(-(np.log((f + 1) / np.sqrt(lo * hi)) ** 2) / (2 * (np.log(hi / lo) / 2) ** 2)), n); return x / x.std()
w = lambda p, ph: (.5 + .5 * np.sin(2 * np.pi * t / p + ph)) ** 2.2
x = b(100, 500) * (.3 + w(5, 0)) * .12 + b(1200, 5000) * w(5, -.6) * .07 + b(400, 2000) * w(4, 2) * .05
sf.write(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/sfx/amb_sea.wav'), x.astype('float32'), SR)
