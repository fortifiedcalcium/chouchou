# The instruments of both films: plain waves, so nobody else's recording is used. Needs numpy.
import wave
from pathlib import Path
import numpy as np

R = 48000
rng = np.random.default_rng(4)
hz = lambda note: 440 * 2 ** ((note - 69) / 12)

def add(bus, at, wave_, gain=1.0, pan=0.0):
    i = int(at * R)
    if i >= len(bus): return
    w = wave_[: len(bus) - i] * gain
    bus[i:i + len(w), 0] += w * np.cos((pan + 1) * np.pi / 4)
    bus[i:i + len(w), 1] += w * np.sin((pan + 1) * np.pi / 4)

T = lambda s: np.arange(int(s * R)) / R
fade = lambda t, s=0.004: np.clip(t / s, 0, 1)
def smooth(x, k):
    c = np.cumsum(np.insert(x, 0, np.zeros(k)))
    return (c[k:] - c[:-k]) / k

def bell(note, s=1.1):  # A music box.
    t, f = T(s), hz(note)
    return fade(t, .002) * (np.sin(2*np.pi*f*t) * np.exp(-t*5) + .35*np.sin(2*np.pi*f*3.01*t) * np.exp(-t*11) + .16*np.sin(2*np.pi*f*5.4*t) * np.exp(-t*24))
def uke(note, s=.6):
    t, f = T(s), hz(note)
    return fade(t, .003) * sum(np.sin(2*np.pi*f*k*t + k) / k**1.6 * np.exp(-t*(5 + 2.2*k)) for k in range(1, 8))
def bass(note, s=.42):
    t, f = T(s), hz(note)
    return fade(t, .006) * (np.sin(2*np.pi*f*t) + .3*np.sin(4*np.pi*f*t)) * np.exp(-t*5) * np.clip((s-t)/.05, 0, 1)
def kick():
    t = T(.24); return np.sin(2*np.pi*(48*t + 5.2*(1-np.exp(-t*28)))) * np.exp(-t*15) * fade(t, .001)
def clap():
    t = T(.18); n = rng.standard_normal(len(t)); n -= smooth(n, 24)
    return n * (np.exp(-t*30) + .7*np.exp(-np.maximum(t-.012, 0)*60)*(t > .012)) * .5
def shake():
    t = T(.05); n = rng.standard_normal(len(t)); return (n - smooth(n, 6)) * np.exp(-t*85) * fade(t, .004)

def pop(f=520, s=.13):
    t = T(s); return np.sin(2*np.pi*(f*t + f*.9*t*t/s)) * np.exp(-t*26) * fade(t, .002)
def boing():
    t = T(.34); return np.sin(2*np.pi*(170*t + 9*np.sin(2*np.pi*8*t)*np.exp(-t*6)/6)) * np.exp(-t*9) * fade(t, .003)
def whoosh(s=.42, bright=1):
    t = T(s); n = rng.standard_normal(len(t)); low, high = smooth(n, 60), smooth(n, 9)
    x = t / s; return (low*(1-x)*3 + high*x*bright) * np.sin(np.pi * x**1.6) ** 2
# A small, soft room.
def room(x):
    y = x.copy()
    for d, g in ((.031, .2), (.047, .15), (.073, .1), (.109, .07)):
        k = int(d * R); y[k:] += g * x[:-k, ::-1]
    return y
def save(music, sounds, name):
    mix = room(music) * .85 + room(sounds) * .8
    mix[-int(.12*R):] *= np.linspace(1, 0, int(.12*R))[:, None]
    mix = np.tanh(mix * 1.5 / np.abs(mix).max() * 1.1); mix *= .82 / np.abs(mix).max()
    with wave.open(str(Path(__file__).with_name(name)), "wb") as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(R); f.writeframes((mix * 32767).astype("<i2").tobytes())
