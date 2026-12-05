"""LickPick Christmas reel soundtrack (original). python3 mix.py <GeneralUser-GS.sf2> out.wav
Music = the actual test jam LickPick analysed (jam.wav, synthesised by jam.py, 108 BPM, A minor): the flubbed run under
"camera roll", then the lick the app picked (jam 0:15 onward) from the reveal to the end. Plus stab, sleigh bells, UI ticks,
pick-scrape wipes and the KEEP crash. GM sounds: GeneralUser GS v2.0.3 (free for commercial use). No copyrighted music.
© 2026 3Shamrocks Studio (Dave Markovich). All rights reserved."""
import sys, heapq, numpy as np, soundfile as sf, tinysoundfont, pyloudnorm as pyln
from scipy.signal import butter, sosfilt
SR = 48000; DUR = 17.5; N = int(DUR * SR); B = 60 / 108
mix = np.zeros((N, 2))
def put(x, at, g=1.0):
    s = int(at * SR); e = min(N, s + len(x)); mix[s:e] += g * x[:e - s]
def gm(events, dur, progs):
    syn = tinysoundfont.Synth(samplerate=SR); sfid = syn.sfload(sys.argv[1])
    for ch, (bank, prog) in progs.items(): syn.program_select(ch, sfid, bank, prog)
    q = []
    for (t, ch, n, v, d) in events: heapq.heappush(q, (t, 1, ch, n, v)); heapq.heappush(q, (t + d, 0, ch, n, 0))
    out = np.zeros((int(dur * SR), 2), np.float32); pos = 0
    while q:
        t, on, ch, n, v = heapq.heappop(q); s = min(len(out), int(t * SR))
        if s > pos: a = np.frombuffer(syn.generate(s - pos), np.float32).reshape(-1, 2); out[pos:s] = a; pos = s
        (syn.noteon(ch, n, v) if on else syn.noteoff(ch, n))
    if pos < len(out): out[pos:] = np.frombuffer(syn.generate(len(out) - pos), np.float32).reshape(-1, 2)
    return out.astype(np.float64)
jam, jsr = sf.read('jam.wav'); assert jsr == SR
T = dict(s2=1.75, wipe=3.72, app=4.07, done=7.55, keep=11.35, outro=13.75)
ev = []
# hook stab (A5 power chord) + crash + kick on frame 0, snare on each sticker slam
for n in (45, 52, 57, 64): ev.append((0.0, 0, n, 118, 1.3))
ev += [(0.0, 9, 49, 110, .1), (0.0, 9, 36, 120, .1), (0.12, 9, 38, 100, .1), (T['s2'] + .55, 9, 38, 105, .1)]
# bulbs: soft string ticks as each light pops on
for i in range(11): ev.append((.06 + i * .085, 1, 88 + (i * 5) % 12, 52, .08))
# sleigh bells in 8ths through the hook, then on the lick's beat grid from the reveal
t = 0
while t < T['wipe'] - .05: ev.append((t, 9, 83, 70 if int(t / B * 2) % 2 == 0 else 48, .05)); t += B / 2
t = T['done']
while t < DUR - .6: ev.append((t, 9, 83, 74 if int(round((t - T['done']) / B * 2)) % 2 == 0 else 50, .05)); t += B / 2
# scanning bed: soft pad on A minor + UI ticks each beat, riser of hats into the reveal
for n in (57, 60, 64): ev.append((T['app'], 2, n, 55, T['done'] - T['app']))
t = T['app'] + B
while t < T['done'] - .1: ev.append((t, 1, 96, 40, .05)); t += B
for k in range(8): ev.append((T['done'] - .6 + k * .075, 9, 42, 40 + k * 8, .04))
# KEEP: crash + snare; outro button slam
ev += [(T['keep'], 9, 49, 118, .1), (T['keep'], 9, 38, 120, .1), (T['outro'] + .9, 9, 38, 100, .1), (T['outro'] + .9, 9, 57, 90, .1)]
fx = gm(ev, DUR, {0: (0, 29), 1: (0, 24), 2: (0, 89), 9: (128, 0)})
put(fx, 0, 1.0)
# camera-roll: the flubbed run from the jam (jam 10.4-12.6 s), a little thin, as if from a phone speaker
fl = jam[int(10.4 * SR):int(12.6 * SR)].copy()
fl = sosfilt(butter(2, [300, 5000], 'band', fs=SR, output='sos'), fl, axis=0)
fl[:int(.02 * SR)] *= np.linspace(0, 1, int(.02 * SR))[:, None]; fl[-int(.1 * SR):] *= np.linspace(1, 0, int(.1 * SR))[:, None]
put(fl, T['s2'] + .05, 1.25)
# the lick LickPick picked: jam 0:15.0 onward, full range, from the reveal to the end
lk = jam[int(15.0 * SR):int((15.0 + DUR - T['done']) * SR)].copy()
lk[:int(.01 * SR)] *= np.linspace(0, 1, int(.01 * SR))[:, None]
put(lk, T['done'], 1.0)
# pick-scrape wipes (noise sweeping down)
def scrape(d=.38):
    n = int(d * SR); x = np.random.default_rng(4).standard_normal(n); out = np.zeros(n); zi = None; blk = 256
    for i in range(0, n, blk):
        fc = 7000 * (0.15 / 1) ** (i / n) + 300; sos = butter(2, [fc * .6, min(20000, fc * 1.6)], 'band', fs=SR, output='sos')
        y = sosfilt(sos, x[i:i + blk]); out[i:i + blk] = y
    env = np.sin(np.linspace(0, np.pi, n)) ** .7; out = out * env / np.abs(out).max(); return np.stack([out, out * .9], 1)
put(scrape(), T['wipe'] - .03, .45); put(scrape(), T['outro'] - .23, .4)
# fade the tail
f = int(.7 * SR); mix[-f:] *= np.linspace(1, 0, f)[:, None]
# loudness -14 LUFS, true peak <= -1 dBTP (4x oversampled check)
meter = pyln.Meter(SR); mix = pyln.normalize.loudness(mix, meter.integrated_loudness(mix), -14.0)
from scipy.signal import resample_poly
import pedalboard
for _ in range(3):   # limiter, then re-trim loudness; converges in 2-3 passes
    mix = pedalboard.Limiter(threshold_db=-2.0, release_ms=60)(mix.T.astype(np.float32), SR).T.astype(np.float64)
    mix = pyln.normalize.loudness(mix, meter.integrated_loudness(mix), -14.0)
print('LUFS', round(meter.integrated_loudness(mix), 2), 'TP dBFS', round(20 * np.log10(np.abs(resample_poly(mix, 4, 1, axis=0)).max()), 2))
sf.write(sys.argv[2], mix.astype(np.float32), SR)
