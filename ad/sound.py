# The music and sounds of the ad. The instruments are in instruments.py. Writes ad/sound.wav. Times match ad/stage.html.
import numpy as np
from instruments import *

LONG = 25.5
N = int(R * LONG)
music, sounds = np.zeros((N, 2)), np.zeros((N, 2))
chords = [[60,64,67],[57,60,64],[65,69,72],[67,71,74]] * 2 + [[60,64,67],[65,69,72],[60,64,67],[65,69,72],[67,71,74],[60,64,67]]
tune = [[79,None,76,None,72,74,76,None],[76,None,72,None,69,72,76,None],[77,None,81,79,77,None,72,None],[74,77,79,None,83,None,79,None]]
for step in range(int(LONG / .25)):  # Eighth notes at 120 beats a minute.
    at, bar, e = step * .25, step // 8, step % 8
    if at >= 22.5 or 18.5 <= at < 19: continue  # A breath before the name.
    c = chords[bar]; soft = .55 if at < .5 else 1
    swing = .018 if e % 2 else 0
    if e in (2, 3, 6, 7) or at < 2:
        for k, n in enumerate(c): add(music, at + swing + k*.009, uke(n), .085*soft, -.35 + .1*k)
    if at >= 2 and e in (0, 3, 4, 6): add(music, at, bass(c[0]-24 if c[0] > 62 else c[0]-12), .27)
    if at >= 2 and e in (0, 4): add(music, at, kick(), .42)
    if at >= 2 and e in (2, 6): add(music, at, clap(), .13, .1)
    if at >= 2: add(music, at + swing, shake(), .05 if e % 2 else .08, .35)
    n = tune[bar % 4][e]
    if n and at >= 1: add(music, at + swing, bell(n), .17, .22); 
    if n and at >= 9: add(music, at + swing, bell(n + 12, .6), .045, -.4)
for k, n in enumerate([48, 60, 64, 67, 72, 76, 84]): add(music, 23.75 + k*.028, bell(n, 1.5), .15, -.4 + .13*k)
add(music, 19, kick(), .55); add(music, 23.75, kick(), .5)

def sparkle(at, notes, gap=.05, gain=.1):
    for k, n in enumerate(notes): add(sounds, later(at) + k*gap, bell(n, .7), gain, -.5 + k/len(notes))
# The IZNA scene lasts two seconds, so everything after it is two seconds later.
later = lambda at: at + 2 if at > 4.7 else at
fx = lambda at, w, g, p=0: add(sounds, later(at), w, g, p)

fx(.05, whoosh(.32), .25); fx(.36, boing(), .5)
for i in range(4): fx(.42 + i*.09, pop(430 + 90*i), .32, [-.6, .6, -.5, .5][i]); fx(1 + i*.11, pop(640 + 80*i, .09), .16, [-.6, .6, -.5, .5][i])
fx(1.6, whoosh(.42), .42)
for i in range(11): fx(2.3 + 1.9*(.5 + np.sign(i-5)*abs((i-5)/5)**.62*.45), whoosh(.13, 1.6), .13, .5 if i % 2 else -.5)
fx(4.35, pop(380), .35); fx(4.72, whoosh(.34), .3)
for i, at in enumerate([5.75, 6.25, 6.75, 7.0, 7.25, 7.5]):
    fx(at, pop(480 + 70*i), .42, [-.4, .4, -.4, .4, -.4, .4][i]); sparkle(at + .03, [84 + [0, 2, 4, 7, 9, 12][i], 91 + i], .06, .085)
fx(7.72, whoosh(.3), .2); sparkle(8.0, [84, 88, 91, 96, 100, 103], .055, .13); fx(8.2, boing(), .3, .5)
fx(8.66, whoosh(.38), .42)
for i in range(4): fx(9.04 + i*.09, whoosh(.2, 1.4), .15, .6 if i % 2 else -.6)
fx(10, pop(560), .5, .3); sparkle(10.03, [88, 93, 96], .07, .12); fx(10.4, boing(), .4)
fx(11.12, whoosh(.4), .42)
for i in range(6): fx(11.68 + i*.125, pop(520 + 60*i, .1), .24, -.4 + .16*i)
fx(12.42, whoosh(.3), .25); fx(12.66, pop(330), .3)
for d in (0, .12): sparkle(13 + d, [100, 107], .01, .16)
fx(13.75, pop(600), .42); sparkle(13.78, [88, 91, 96, 100], .05, .1)
for i in range(4): fx(14.46 + i*.5, whoosh(.16, 1.8), .24, -.4 if i % 2 else .4)
fx(16.46, whoosh(.44), .42); fx(17, boing(), .45); sparkle(17.02, [84, 88, 91, 96, 100, 103, 108], .05, .13)
fx(18.02, pop(420), .36)
for i in range(4): fx(18.25 + i*.125, pop(480 + 80*i), .28, -.45 + .3*i)

add(sounds, 4.74, whoosh(.36), .32); add(sounds, 5.7, whoosh(.2), .2)
for i in range(6): add(sounds, 5.77 + i*.075, pop(440 + 70*i), .34, -.5 if i % 2 == 0 else .5)

# The star rolls past the Anthracite logo.
fx(20.48, whoosh(.42), .4); fx(20.96, whoosh(.5, .7), .22)
for i in range(3): fx(21.24 + i*.24, pop(400 + 90*i), .3, -.5 + .5*i)
sparkle(21.77, [84, 88, 91, 96, 100, 103], .05, .12)
save(music, sounds, "sound.wav")
