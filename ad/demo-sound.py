# The music and sounds of the holiday demo: "Jingle Bells" (1857), then "Auld Lang Syne" (1788), both free for anyone to use, played here on the
# instruments of the first film. Taps and landings follow the recording. Writes ad/demo-sound.wav. Times match ad/demo-stage.html.
import json
from pathlib import Path
import numpy as np
from instruments import *

LONG, COUNT, BOOM, END, MAKER = 38.5, 16, 18, 32, 36
N = int(R * LONG)
music, sounds = np.zeros((N, 2)), np.zeros((N, 2))
clip = lambda name: json.loads((Path(__file__).parent / f"art/demo/{name}.json").read_text())

def sleigh():
    t = T(.16); n = rng.standard_normal(len(t)); n -= smooth(n, 5)
    return (n * .5 + sum(np.sin(2*np.pi*f*t) for f in (5230, 6410, 7350)) * .3) * np.exp(-t*30) * fade(t, .003)
def horn():  # A paper party horn: it unrolls, wobbles and stops.
    t = T(.62); f = 392 + 70*np.clip(t/.09, 0, 1) + 9*np.sin(2*np.pi*27*t); p = 2*np.pi*np.cumsum(f)/R
    return sum(np.sin(k*p)/k for k in range(1, 12)) * fade(t, .02) * np.clip((.62-t)/.08, 0, 1) * .5
def crackle(s=.3):  # A sticker coming off its paper.
    t = T(s); n = rng.standard_normal(len(t)); n -= smooth(n, 10)
    return n * (rng.random(len(t)) > .93) * np.sin(np.pi*t/s) * (1 + t/s)
def cheer(s=1.5):  # Paper in the air.
    t = T(s); n = rng.standard_normal(len(t)); n -= smooth(n, 14); return n * np.exp(-t*3.2) * fade(t, .002)

C, F, G, D7, Am = [60,64,67], [65,69,72], [67,71,74], [62,66,72], [57,60,64]
chords = [C, C, C, C, F, C, D7, G] + [None] + [C, G, C, F, C, G, F, C, F, C, C]
bars = lambda start, notes: [(start + b, n) for b, n in notes]
jingle = [(0,76),(.5,76),(1,76),(2,76),(2.5,76),(3,76),(4,76),(4.5,79),(5,72),(5.75,74),(6,76),(8,77),(8.5,77),(9,77),(9.75,77),(10,77),(10.5,76),(11,76),(11.5,76),(11.75,76),(12,76),(12.5,74),(13,74),(13.5,76),(14,74),(15,79)]
auld = [(17.75,67),(18,72),(18.75,72),(19,72),(19.5,76),(20,74),(20.75,72),(21,74),(21.5,76),(22,72),(22.75,72),(23,76),(23.5,79),(24,81),(25.5,81),(26,79),(26.75,76),(27,76),(27.5,72),(28,74),(28.75,72),(29,74),(29.5,76),(30,72),(30.75,69),(31,69),(31.5,67),(32,72),(34,81),(34.5,79),(35,76),(35.5,74),(36,72)]
for at, n in jingle: add(music, at, bell(n, 1.3), .2, .15); add(music, at, bell(n + 12, .7), .05, -.35)
for at, n in auld: add(music, at, bell(n, 1.5), .21, .15); add(music, at, bell(n + 12, .8), .06, -.35); at >= BOOM and add(music, at, uke(n, .9), .07, -.1)

for step in range(int(LONG / .25)):  # Eighth notes at 120 beats a minute.
    at, bar, e = step * .25, step // 8, step % 8
    if COUNT <= at < BOOM or at >= MAKER + .5 or bar >= len(chords): continue
    c, swing, party = chords[bar], .018 if e % 2 else 0, at >= BOOM
    if e % 2 == 0 or party:
        for k, n in enumerate(c): add(music, at + swing + k*.009, uke(n), .075 if e % 4 else .05, -.35 + .1*k)
    if not party:
        add(music, at + swing, sleigh(), .13 if e % 2 == 0 else .06, .3)
        if at >= 3 and e in (0, 4): add(music, at, bass(c[0] - 12 if c[0] < 63 else c[0] - 24), .24); add(music, at, kick(), .3)
        if at >= 7 and e in (2, 6): add(music, at, clap(), .09, .1)
    else:
        if e in (0, 3, 4, 6): add(music, at, bass(c[0] - 12 if c[0] < 63 else c[0] - 24), .27)
        if e in (0, 4): add(music, at, kick(), .45)
        if e in (2, 6): add(music, at, clap(), .15, .1)
        add(music, at + swing, shake(), .05 if e % 2 else .08, .35)

fx = lambda at, w, g, p=0: add(sounds, at, w, g, p)
def sparkle(at, notes, gap=.05, gain=.1):
    for k, n in enumerate(notes): fx(at + k*gap, bell(n, .7), gain, -.5 + k/len(notes))

# What the finger does, read from the recording.
first, second = clip("christmas"), clip("party")
for start, c, until in ((0, first, COUNT), (BOOM, second, END)):
    down = [f[2] for f in c["frames"]]
    for i in range(1, len(down)):
        at = start + i / c["fps"]
        if down[i] >= .99 > down[i-1] and at < until: fx(at, pop(300, .08), .26, .1)
m, p = first["mark"], {k: v + BOOM for k, v in second["mark"].items()}
fx(.02, whoosh(.45), .32); fx(.42, pop(260), .3)
for at in (m["tap1"], m["tap2"], p["tap1"]): fx(at - .12, boing(), .38); sparkle(at, [88, 93, 96], .06, .08)
fx(m["sheet"] - .05, whoosh(.24), .16)
for i, k in enumerate(("one", "two")):
    fx(m[k] - 1.15, crackle(), .5, -.2); fx(m[k] - .02, pop(480 + 90*i), .45, -.3 + .5*i); sparkle(m[k] + .08, [84 + 3*i, 88 + 3*i, 91 + 3*i, 96 + 3*i], .055, .11)
for k, n in enumerate((67, 72, 76, 79, 84)): fx(m["dark"] - .1 + k*.05, bell(n, 1.4), .1, -.4 + .2*k)
# Three, two, one.
fx(COUNT - .12, whoosh(.36), .4)
for i in range(3): add(music, 16.5 + i*.5, kick(), .6); add(music, 16.5 + i*.5, bell(72 + [0, 4, 7][i], .8), .3); add(music, 16.5 + i*.5, bass(48 + [0, 4, 7][i]), .22); fx(16.5 + i*.5, clap(), .22)
for i in range(8): add(music, 17.5 + i*.0625, clap(), .05 + .018*i, .1)
fx(17.5, whoosh(.52, 1.6), .5)
fx(BOOM, kick(), .7); fx(BOOM, cheer(), .34); fx(BOOM + .1, horn(), .11, -.5); fx(BOOM + .5, horn(), .08, .5); fx(BOOM + .55, cheer(.8), .16, .3)
sparkle(BOOM + .25, [84, 88, 91, 96], .125, .15); fx(BOOM + .6, boing(), .35)
fx(19.38, whoosh(.4), .34)
for i, k in enumerate(("ko", "ja", "es")): fx(p[f"{k}Open"], pop(560, .09), .2, .3); fx(p[k], pop(440 + 90*i), .36, .1); sparkle(p[k] + .05, [88 + 2*i, 91 + 2*i, 96 + 2*i], .05, .09)
# The name, then the maker.
fx(END - .1, whoosh(.42), .4); fx(END + .15, pop(300), .3); fx(END + .45, boing(), .35); sparkle(END + .45, [84, 88, 91, 96, 100, 103, 108], .05, .12); fx(END + .1, cheer(1), .14); fx(END + 1.12, pop(420), .34)
fx(MAKER - .42, whoosh(.42), .38); fx(MAKER, whoosh(.5, .7), .2)
for i in range(3): fx(MAKER + .24 + i*.24, pop(400 + 90*i), .28, -.5 + .5*i)
for k, n in enumerate((48, 60, 64, 67, 72, 76, 84)): add(music, MAKER + .86 + k*.028, bell(n, 1.5), .16, -.4 + .13*k)
save(music, sounds, "demo-sound.wav")
