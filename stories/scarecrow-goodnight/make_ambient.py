#!/usr/bin/env python3
"""Synthesizes assets/sfx/amb_farm.wav (evening farm: soft wind through corn, crickets; wavs are not in git). Run once before rendering."""
import os, numpy as np, soundfile as sf
SR = 48000; n = SR * 20; t = np.arange(n) / SR; rng = np.random.default_rng(41)
F = np.fft.rfft(rng.standard_normal(n)); f = np.fft.rfftfreq(n, 1 / SR)
def band(lo, hi):
    x = np.fft.irfft(F * np.exp(-(np.log((f + 1) / np.sqrt(lo * hi)) ** 2) / (2 * (np.log(hi / lo) / 2) ** 2)), n); return x / x.std()
x = band(150, 900) * (.4 + .6 * np.sin(2 * np.pi * t / 8) ** 2) * .03          # wind
x += band(1800, 4200) * (.2 + .8 * np.sin(2 * np.pi * t / 6.5 + 1) ** 6) * .007   # leaves rustling
for c in range(5):   # crickets: chirp trains of a pulsed sine
    f0 = rng.uniform(3900, 4700); per = rng.uniform(.7, 1.1); ph = rng.uniform(0, per); g = rng.uniform(.006, .012)
    env = ((t + ph) % per < .18).astype(float) * (np.sin(2 * np.pi * 30 * t) > 0)
    x += np.sin(2 * np.pi * f0 * t) * np.convolve(env, np.ones(48) / 48, 'same') * g
d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../assets/sfx')
sf.write(os.path.join(d, 'amb_farm.wav'), x.astype('float32'), SR)
