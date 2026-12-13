"""Music, synthesised effects and mix of the trailer (output/trailer/mix.wav, then the finished film)."""
import importlib.util, subprocess as sp, sys
from pathlib import Path
import numpy as np, scipy.io.wavfile as wavfile, scipy.signal as sg
ROOT = Path(__file__).resolve().parents[1]; SRC = ROOT / 'output/trailer'; SR = 48000
spec = importlib.util.spec_from_file_location('edit', ROOT / 'scripts/trailer-edit.py'); ed = importlib.util.module_from_spec(spec); spec.loader.exec_module(ed)
at, HIT, LENGTH = ed.at, ed.HIT, ed.LENGTH; rng = np.random.default_rng(11); N = int(LENGTH * SR)
dry, wet = np.zeros((N + SR * 4, 2)), np.zeros((N + SR * 4, 2))
def t(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def band(x, lo, hi, order=2):
    if lo <= 20: return sg.sosfilt(sg.butter(order, hi, 'lp', fs=SR, output='sos'), x)
    return sg.sosfilt(sg.butter(order, [lo, hi], 'bp', fs=SR, output='sos'), x)
def put(x, when, gain=1., pan=0., room=.25):
    """pan -1..1; room is the part sent to the hall."""
    i = int(when * SR); a, b = max(i, 0), min(i + len(x), len(dry)); x = x[a - i:b - i]; p = (pan + 1) * np.pi / 4; st = np.stack([x * np.cos(p), x * np.sin(p)], 1) * 1.414 * gain if x.ndim == 1 else x * gain
    dry[a:b] += st; wet[a:b] += st * room
def fade(x, a=.004, r=.02):
    n, m = int(a * SR), int(r * SR); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x

def boom(size=1.):
    q = t(2.6); f = 34 + 78 * np.exp(-q * 13); sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-q * 2.3 / size); drum = band(noise(2.6), 40, 420) * np.exp(-q * 13) * 2.4; skin = band(noise(2.6), 700, 3200) * np.exp(-q * 42) * .7
    return fade(np.tanh((sub * 1.25 + drum + skin) * 1.4) * .8, .001, .3)
def whoosh(d=.6, lo=300, hi=5200, peak=.62):
    q = t(d); k = q / d; env = np.where(k < peak, (k / peak) ** 2.4, np.clip((1 - k) / (1 - peak), 0, 1) ** 1.6); n = noise(d); out = np.zeros_like(n); edges = np.geomspace(lo, hi, 7); c = lo * (hi / lo) ** np.where(k < peak, k / peak, 1 - .6 * (k - peak) / (1 - peak))
    for a, b in zip(edges, edges[1:]): m = np.sqrt(a * b); out += band(n, a, b) * np.exp(-(np.log2(c / m) / .7) ** 2)
    return out * env
def riser(d):
    q = t(d); k = q / d; return band(noise(d), 900, 7000) * k ** 3 * .5 + np.sin(2 * np.pi * np.cumsum(110 * 2 ** (k * 2)) / SR) * k ** 2.5 * .12 + np.sin(2 * np.pi * np.cumsum(165 * 2 ** (k * 2)) / SR) * k ** 2.5 * .08
def sword():
    q = t(1.8); x = sum(a * np.sin(2 * np.pi * f * q + p) * np.exp(-q * d) for f, a, d, p in ((2217, .5, 3.2, 0), (3481, .42, 3.8, 1), (4703, .34, 4.6, 2), (6127, .28, 5.5, 3), (7919, .2, 7, 4), (9533, .12, 9, 5))); return fade(x * .5 + band(noise(1.8), 3500, 14000) * (np.exp(-q * 26) * .8 + np.exp(-((q - .05) / .03) ** 2) * .4), .001, .2)
def coin(f=None):
    f = f or rng.uniform(3200, 5200); q = t(.34); return fade(sum(a * np.sin(2 * np.pi * f * m * q) * np.exp(-q * d) for m, a, d in ((1, .5, 14), (1.51, .35, 18), (2.37, .25, 24), (3.2, .14, 34))), .0006, .05)
def wood(f=230, d=.22):
    q = t(d); return fade(np.sin(2 * np.pi * f * q * (1 + .25 * np.exp(-q * 90))) * np.exp(-q * 34) + np.sin(2 * np.pi * f * 2.76 * q) * np.exp(-q * 55) * .5 + band(noise(d), 900, 5000) * np.exp(-q * 110) * .9, .0005, .03)
def bell(f, d=1.6):
    q = t(d); return fade(sum(a * np.sin(2 * np.pi * f * m * q) * np.exp(-q * k / d * 1.6) for m, a, k in ((1, .6, 3), (2, .28, 4), (3.01, .12, 6), (4.2, .07, 9))), .002, .1)
def shimmer(d=1.6, n=34):
    x = np.zeros(int((d + .7) * SR))
    for _ in range(n): c = bell(rng.choice([1047, 1319, 1568, 2093, 2637, 3136]), .6) * rng.uniform(.05, .16); i = int(rng.random() ** 1.5 * d * SR); x[i:i + len(c)] += c
    return x
def thud(): q = t(.5); return fade(np.sin(2 * np.pi * (70 * q + 24 * (1 - np.exp(-q * 30)) / 3)) * np.exp(-q * 13) * 1.1 + band(noise(.5), 120, 900) * np.exp(-q * 30) * 1.2 + band(noise(.5), 1500, 6000) * np.exp(-q * 20) * .12, .001, .05)
def spray(when, n, spread, gain):
    for _ in range(n): put(coin(), when + rng.random() ** 1.4 * spread, gain * rng.uniform(.4, 1), rng.uniform(-.5, .5), .3)

beat = ed.BAR / 4
put(boom(1.3), HIT['sale'], .55, 0, .5)                                                           # the land is for sale
for i in range(4): put(thud(), HIT['rulers'] + i * beat, .62, (i - 1.5) * .4, .35); put(whoosh(.3, 500, 4000, .8), HIT['rulers'] + i * beat - .24, .22, (i - 1.5) * .5); put(sword(), HIT['rulers'] + i * beat, .05 + .012 * i, (i - 1.5) * .4, .5)
put(riser(2.6), HIT['logo'] - 2.6, .42, 0, .3)
put(boom(1.6), HIT['logo'], 1.0, 0, .5); put(sword(), HIT['logo'] + .02, .34, -.35, .6); put(sword()[::1], HIT['logo'] + .11, .26, .4, .6); put(shimmer(1.5), HIT['logo'] + .1, .5, 0, .6)
for k, g in (('auction', .7), ('growth', .6), ('chest', .6), ('crown', .75)): put(boom(.8), HIT[k], g, 0, .35); put(whoosh(.42, 400, 6000, .8), HIT[k] - .34, .34, 0, .2)
for k in ('place', 'lands', 'designs', 'device'): put(whoosh(.62, 260, 6500, .58), HIT[k] - .36, .5, 0, .3); put(boom(.6), HIT[k], .45, 0, .3)
film = at(32) - 3.033                                                                             # auction: rank, slide, lock
put(wood(420), film + .767, .34, -.1, .12); put(whoosh(.22, 900, 5000, .5), film + .78, .16, -.2)
for i in range(13): put(coin(3300 + i * 130), film + 1.64 + i * .066, .11 + .006 * i, -.15 + i * .02, .12)
for d, g in ((0, 1.), (.2, .85)): put(wood(205, .3), film + 3.033 + d, .85 * g, 0, .45)             # the gavel
put(whoosh(.35, 600, 6000, .4), film + 3.1, .2); spray(film + 3.3, 10, .7, .12)
film = at(35) - 2.267                                                                             # a tile is turned and set
put(wood(520, .15), film + .717, .3, -.1, .1); put(whoosh(.2, 700, 5000, .5), film + .72, .16); put(wood(380), film + 1.467, .34, -.2, .12)
for i, f in enumerate((523, 659, 784, 1047)): put(bell(f, .9), film + 1.48 + i * .055, .13, -.2 + i * .1, .5)
put(thud(), film + 2.267, 1.0, -.1, .4); put(boom(.5), film + 2.267, .4, 0, .3); spray(film + 2.32, 22, .8, .15); put(shimmer(.9, 16), film + 2.35, .4, 0, .5)
scale = (392, 440, 523, 587, 659, 784, 880, 1047)
for i in range(8): put(thud(), HIT['growth'] + i * beat, .5, -.3, .25); put(bell(scale[i], 1.1), HIT['growth'] + i * beat, .2, -.2, .5); spray(HIT['growth'] + i * beat + .04, 2 + i, .3, .1)
for i in range(1, 6): put(whoosh(.4, 350, 5200, .5), HIT['lands'] + i * beat * 2 - .12, .42, -.5 if i % 2 else .5, .3); put(thud(), HIT['lands'] + i * beat * 2, .35, 0, .4)
pop = at(42); q = t(1.0); put(band(noise(1.0), 30, 240) * (q ** 1.5) * 1.6 * (1 + .6 * np.sin(2 * np.pi * 17 * q)), pop - 1.02, .7, 0, .25); put(riser(1.0), pop - 1.0, .5, 0, .3)
for i in range(6): put(wood(150 + 14 * i, .12), pop - .95 + i * .15, .26, (-1) ** i * .2, .2)
put(boom(1.2), pop, .95, 0, .5); put(shimmer(1.8, 60), pop + .02, .9, 0, .6); spray(pop + .05, 46, 1.2, .2); put(sword(), pop, .12, 0, .6)
for i in range(8): put(wood(330 + 22 * i, .14), HIT['designs'] + i * beat, .4, -.2, .2); put(bell(scale[i] * 1.5, .8), HIT['designs'] + i * beat, .13, -.1, .5); put(whoosh(.24, 900, 7000, .4), HIT['designs'] + i * beat - .06, .2, -.3)
for i, f in enumerate((392, 494, 587, 784, 988, 1175)): put(bell(f, 1.8), HIT['crown'] + .82 + i * .085, .2, (i - 2.5) * .15, .6)
for i in range(3): put(bell((1047, 1319, 1568)[i], 1.2), HIT['crown'] + 1.3 + i * .2, .18, (i - 1) * .4, .6)
put(shimmer(1.6, 30), HIT['crown'] + .9, .5, 0, .6); spray(HIT['crown'] + 1.4, 12, 1, .1)
put(thud(), HIT['device'] + .05, .5, -.4, .3); put(thud(), HIT['device'] + .18, .5, .5, .3); put(riser(1.3), HIT['end'] - 1.3, .42, 0, .3)
put(boom(1.9), HIT['end'], 1.1, 0, .6); put(sword(), HIT['end'] + .02, .34, -.35, .7); put(sword(), HIT['end'] + .1, .28, .4, .7); put(shimmer(2, 44), HIT['end'] + .1, .55, 0, .7); put(thud(), HIT['end'] + beat, .7, 0, .5); put(bell(784, 2.4), HIT['end'] + beat, .2, 0, .7)

n = int(2.6 * SR); q = np.arange(n) / SR; hall = np.stack([band(rng.standard_normal(n), 180, 7000) * np.exp(-q * 2.7) for _ in range(2)], 1); hall[:int(.018 * SR)] *= .1; hall /= np.sqrt((hall ** 2).sum(0))
fx = dry + np.stack([sg.fftconvolve(wet[:, c], hall[:, c])[:len(dry)] for c in range(2)], 1) * .85
sr, music = wavfile.read(SRC / 'music.wav'); music = music[int(ed.START * SR):int(ed.START * SR) + N].astype(float); music = np.pad(music, ((0, len(dry) - len(music)), (0, 0)))
env = np.convolve(np.abs(fx).max(1), np.ones(2400) / 2400, 'same'); duck = 1 - .42 * np.clip(sg.sosfiltfilt(sg.butter(1, 4, 'lp', fs=SR, output='sos'), env) / .5, 0, 1)
gain = np.interp(np.arange(len(dry)) / SR, [0, .4, HIT['logo'], HIT['lands'] - .1, HIT['lands'] + .3, HIT['chest'], HIT['chest'] + .5], [.0, .95, 1.12, 1.08, 1.12, 1.15, 1.08])
mix = (music * (gain * duck)[:, None] * 1.0 + fx * .62)[:N]
mix[-int(.8 * SR):] *= np.linspace(1, 0, int(.8 * SR))[:, None] ** 1.5
low = sg.sosfiltfilt(sg.butter(2, 95, 'lp', fs=SR, output='sos'), mix, axis=0); mix = sg.sosfilt(sg.butter(2, 28, 'hp', fs=SR, output='sos'), mix - .3 * low, axis=0)   # tidy the deepest octave
air = sg.sosfilt(sg.butter(1, 5500, 'hp', fs=SR, output='sos'), mix, axis=0); mix = mix + .22 * air; peak = np.abs(mix).max(); mix = mix / peak * .97; wavfile.write(SRC / 'mix.wav', SR, mix.astype(np.float32)); print('mix ready', round(N / SR, 2))
if '--film' in sys.argv:
    text = sp.run(['ffmpeg', '-hide_banner', '-i', str(SRC / 'mix.wav'), '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    GAIN = round(-13.6 - float(text.rsplit('I:', 1)[1].split('LUFS')[0]), 2)
    target = ROOT / 'marketing/HexEmpire-trailer-1080p60.mp4'
    sp.run(['ffmpeg', '-y', '-v', 'error', '-i', str(SRC / 'picture.mp4'), '-i', str(SRC / 'mix.wav'), '-map', '0:v', '-map', '1:a', '-af', f'volume={GAIN}dB,alimiter=limit=0.84:attack=3:release=90:level=false,aresample=48000', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-maxrate', '20M', '-bufsize', '40M', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-shortest', str(target)], check=True); print(target.name, target.stat().st_size // 1024, 'KB')
