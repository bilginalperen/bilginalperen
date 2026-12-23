"""Müzik (MIDI -> FluidSynth, FluidR3 GM) + sentezlenmiş efektler ve karakter sesleri -> build/audio.wav"""
import json, os, struct, subprocess, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
D = os.path.dirname(os.path.abspath(__file__)); B = os.path.join(D, '../build'); os.makedirs(B, exist_ok=True)
SR = 44100
SC = json.load(open(f'{D}/timeline.json'))['scenes']; st = {}; a = 0
for s in SC: st[s['id']] = a; a += s['dur']
DUR = a; rng = np.random.default_rng(7)

# ------------------------------------------------------------------ MÜZİK
ev = []  # (saniye, bayt dizisi)
CH = dict(mel=0, harp=1, pad=2, bass=3, pizz=4, bell=5, mal=6, flute=7, brass=8, drum=9, cla=10, pno=11, choir=12)
PR = dict(mel=73, harp=46, pad=48, bass=32, pizz=45, bell=9, mal=12, flute=73, brass=60, cla=71, pno=0, choir=52)
def cc(t, ch, n, v): ev.append((t, bytes([0xB0 | CH[ch], n, v])))
for k, p in PR.items():
    ev.append((0, bytes([0xC0 | CH[k], p])))
for k, v, pan in [('mel',100,58),('harp',88,38),('pad',72,64),('bass',92,64),('pizz',88,80),('bell',74,90),('mal',88,44),('flute',90,72),('brass',70,84),('drum',84,64),('cla',88,50),('pno',84,60),('choir',58,64)]:
    cc(0, k, 7, v); cc(0, k, 10, pan); cc(0, k, 91, 62)
def note(t, d, ch, n, v):
    if n is None or t >= DUR: return
    ev.append((t, bytes([0x90 | CH[ch], n, int(max(1, min(127, v)))]))); ev.append((t + max(.04, d), bytes([0x80 | CH[ch], n, 0])))
CHORD = {'C':(48,[60,64,67]),'G':(43,[59,62,67]),'Am':(45,[60,64,69]),'F':(41,[60,65,69]),'Dm':(50,[62,65,69]),'Em':(40,[59,64,67]),'E':(40,[59,64,68]),'Bb':(46,[58,62,65]),'Fm':(41,[60,65,68]),'Gs':(43,[60,62,67])}
# Ana tema: 8 ölçü, (vuruş, süre, nota)
TH = [(0,1,67),(1,.5,72),(1.5,.5,74),(2,1.5,76),(3.5,.5,74), (4,1,72),(5,1,69),(6,2,64), (8,1,69),(9,.5,72),(9.5,.5,74),(10,1.5,77),(11.5,.5,76), (12,3,74),
      (16,1,76),(17,.5,79),(17.5,.5,76),(18,1,74),(19,1,72), (20,1,69),(21,.5,72),(21.5,.5,69),(22,2,64), (24,1,65),(25,1,69),(26,1,72),(27,1,74), (28,3,72)]
TCH = ['C','Am','F','G','C','Am','F','C']
def section(t0, t1, bars, chords, style, theme=None, lead='mel', tr=0, th_tr=0, vel=1.0, th_from=0):
    """Bölümü tam olarak t0..t1 arasına 'bars' ölçü olarak yayar."""
    b = (t1 - t0) / (bars * 4)
    T = lambda x: t0 + x * b
    for m in range(bars):
        root, tri = CHORD[chords[m % len(chords)]]; root += tr; tri = [n + tr for n in tri]; o = m * 4; last = m == bars - 1
        if 'pad' in style:
            for n in tri: note(T(o), 4 * b * .98, 'pad', n, 58 * vel)
        if 'low' in style:
            for n in (root - 0, root + 7): note(T(o), 4 * b * .98, 'pad', n, 66 * vel)
        if 'choir' in style:
            for n in tri: note(T(o), 4 * b * .98, 'choir', n + 12, 50 * vel)
        if 'bass' in style: note(T(o), 1.8 * b, 'bass', root, 88 * vel); note(T(o + 2), 1.7 * b, 'bass', root + (7 if root < 45 else -5), 78 * vel)
        if 'walk' in style:
            for k, x in enumerate([0, 7, 12, 7]): note(T(o + k), .8 * b, 'bass', root + x - (12 if root + x > 57 else 0), 88 * vel)
        if 'arp' in style:
            for k, x in enumerate([0, 1, 2, 3, 4, 3, 2, 1]): seq = tri + [tri[0] + 12, tri[1] + 12]; note(T(o + k / 2), .9 * b, 'harp', seq[x], (66 + 10 * (k == 0)) * vel)
        if 'rise' in style:
            seq = tri + [n + 12 for n in tri] + [tri[0] + 24, tri[1] + 24]
            for k in range(8): note(T(o + k / 2), 1.2 * b, 'harp', seq[k], (56 + 4 * k) * vel)
        if 'pizz' in style:
            for k in range(4): note(T(o + k + .5), .3 * b, 'pizz', tri[k % 3], 76 * vel); 
            note(T(o), .3 * b, 'pizz', root + 12, 84 * vel); note(T(o + 2), .3 * b, 'pizz', root + 7, 78 * vel)
        if 'mal' in style:
            for k, x in enumerate([0, 2, 1, 2, 0, 2, 1, 2]): note(T(o + k / 2), .4 * b, 'mal', tri[x] + (12 if k % 4 == 3 else 0), (70 + 12 * (k % 4 == 0)) * vel)
        if 'fast' in style:
            for k in range(16): note(T(o + k / 4), .22 * b, 'mal', (tri + [tri[1] + 12 - 12 * (k % 2)])[k % 4] + 0, (62 + 16 * (k % 4 == 0)) * vel)
        if 'bell' in style:
            for k, x in enumerate([2, 0, 1, 2]): note(T(o + k + .5 * (k % 2)), 1.5 * b, 'bell', tri[x] + 12, (50 + 8 * (k == 0)) * vel)
        if 'light' in style:
            for k in range(8): note(T(o + k / 2), .1, 'drum', 70 if k % 2 else 82, (40 + 14 * (k % 2)) * vel)
            note(T(o), .1, 'drum', 36, 60 * vel); note(T(o + 2), .1, 'drum', 37, 52 * vel)
        if 'drum' in style:
            for k in (0, 2.5): note(T(o + k), .1, 'drum', 36, 92 * vel)
            for k in (1, 3): note(T(o + k), .1, 'drum', 38 if 'big' in style else 39, 70 * vel)
            for k in range(8): note(T(o + k / 2), .1, 'drum', 42 if k % 4 != 3 else 46, (48 + 14 * (k % 2 == 0)) * vel)
            if m % 4 == 3:
                for k in range(4): note(T(o + 3 + k / 4), .1, 'drum', [50, 48, 47, 45][k], 74 * vel)
            if m % 4 == 0: note(T(o), 1, 'drum', 49, 62 * vel)
        if 'brass' in style:
            for k in (0, 1.5, 3): 
                for n in tri: note(T(o + k), .4 * b, 'brass', n, 62 * vel)
    if theme:
        for x, d, n in theme:
            if x < bars * 4: note(T(x + th_from), d * b * .95, lead, n + tr + th_tr, 92 * vel)
s = st
# 1 gün doğumu
section(0, 14.4, 6, ['C','F','Am','F','Dm','G'], {'pad','rise'}, [(2,2,67),(4,1,72),(5,1,67),(6,2,69),(8,1,69),(9,1,72),(10,2,76),(12,3,72),(16,1,69),(17,1,72),(18,2,77),(20,1.5,74),(21.5,.5,76),(22,1,77),(23,1,79)], 'flute', vel=.85)
section(14.4, 24, 5, ['C','Am','F','G','C'], {'pad','arp','bass','light','pizz'}, TH[:14] + [(16,1,76),(17,1,79),(18,2,84)])
# 2 deniz altı
for i in range(1): section(24, 52, 12, ['F','C','Dm','Am','Bb','F','Gs','C','F','Dm','Bb','C'], {'pad','arp','bass','bell','light','mal'}, [(0,1.5,72),(1.5,.5,74),(2,1,77),(3,1,76),(4,2,72),(6,2,67),(8,1.5,69),(9.5,.5,72),(10,1,77),(11,1,74),(12,3,76),(16,1,77),(17,1,74),(18,1,70),(19,1,74),(20,2,77),(22,1,76),(23,1,77),(24,2,79),(26,1,77),(27,1,74),(28,3,76),(32,1.5,77),(33.5,.5,79),(34,2,81),(36,1.5,77),(37.5,.5,76),(38,2,74),(40,1,70),(41,1,74),(42,2,77),(44,1,76),(45,1,79),(46,2,84)], 'cla', vel=.88)
# 3 buharlaşma: ağır, tembel sıcak -> büyülü yükseliş
section(52, 68, 7, ['C','F','C','F','Dm','F','G'], {'bass','pizz','light'}, [(1,.5,67),(1.5,.5,70),(2,1.5,69),(5,.5,72),(5.5,.5,69),(6,1.5,65),(9,.5,67),(9.5,.5,70),(10,1.5,72),(13,.5,69),(13.5,.5,67),(14,1.5,65),(17,.5,69),(17.5,.5,72),(18,1.5,74),(20,1,72),(21,1,74),(22,1,76),(23,1,77),(24,1,79),(25,1,81),(26,2,83)], 'cla', vel=.9)
section(68, 86, 8, ['C','Em','F','G','Am','Em','F','G'], {'pad','rise','choir','bell'}, [(0,3,79),(3,1,76),(4,4,71),(8,3,77),(11,1,81),(12,4,79),(16,3,76),(19,1,81),(20,4,79),(24,2,77),(26,2,81),(28,4,83)], 'flute', th_tr=-12, vel=.95)
# 4 yükseliş, soğuma, yoğuşma
section(86, 102, 8, TCH, {'pad','arp','bass','light','pizz'}, TH, 'mel', tr=2)
section(102, 109, 3, ['Am','Fm','E'], {'pad','bell'}, [(0,1,76),(2,1,75),(4,1,72),(6,1,71),(8,2,68)], 'bell', vel=.8)
section(109, 118, 4, ['F','G','Am','G'], {'pad','rise','bass','choir'}, [(0,1,72),(1,1,77),(2,2,81),(4,1,79),(5,1,83),(6,2,86),(8,1,84),(9,1,81),(10,2,88),(12,4,86)], 'bell', vel=.95)
# 5 bulut, rüzgâr
section(118, 127, 5, ['C','F','C','G','C'], {'pizz','walk','light','mal'}, [(0,.5,72),(.5,.5,76),(1,1,79),(2,.5,76),(2.5,.5,79),(3,1,84),(4,.5,81),(4.5,.5,77),(5,1,72),(6,2,69),(8,.5,72),(8.5,.5,76),(9,1,79),(10,.5,84),(10.5,.5,83),(11,1,79),(12,.5,74),(12.5,.5,79),(13,1,83),(14,1,79),(15,1,74),(16,2,72)], 'cla')
section(127, 142, 8, TCH, {'pad','bass','drum','arp','pizz'}, TH, 'mel', tr=0, vel=1.0)
section(142, 148, 3, ['Am','Dm','E'], {'pad','low','pizz'}, [(0,1,69),(2,1,72),(4,1,74),(6,1,77),(8,1,76),(10,1,80)], 'cla', vel=.85)
# 6 kuraklık, hapşırık, yağmur, kökler, çiçekler
section(148, 157.5, 4, ['Am','Dm','Am','E'], {'pad','low'}, [(1,1,64),(2,1,69),(3,1,68),(4,3,65),(9,1,64),(10,1,72),(11,1,71),(12,3,68)], 'cla', vel=.85)
section(157.8, 165, 4, TCH[:4], {'bass','light','fast','pizz'}, TH[:14], 'mel')
section(165, 173, 4, ['Dm','Am','Bb','G'], {'pad','bass','mal','bell'}, [(0,1,69),(1,1,74),(2,2,77),(4,1,76),(5,1,72),(6,2,69),(8,1,70),(9,1,74),(10,2,77),(12,1,74),(13,1,79),(14,2,83)], 'cla', vel=.85)
section(173, 184, 6, ['C','Am','F','G','F','C'], {'pad','bass','arp','drum','bell','choir'}, TH[:14] + [(16,1,81),(17,1,77),(18,1,81),(19,1,86),(20,3.5,84)], 'mel', vel=1.0)
# 7 soğuk, kar, ninni
section(184, 196, 5, ['Am','Em','F','Dm','E'], {'pad','bell'}, [(0,2,76),(2,1,74),(3,1,72),(4,3,71),(8,2,72),(10,1,69),(11,1,72),(12,3,74),(16,1,76),(17,1,80),(18,2,83)], 'bell', vel=.8)
def waltz(t0, t1, bars, ch, mel, vel=.8):
    b = (t1 - t0) / (bars * 3)
    for m in range(bars):
        r, tri = CHORD[ch[m % len(ch)]]; o = m * 3
        note(t0 + o * b, b * 2.8, 'bass', r, 62 * vel)
        for n in tri: note(t0 + o * b, b * 2.95, 'pad', n, 46 * vel); note(t0 + (o + 1) * b, b * .8, 'harp', n, 58 * vel); note(t0 + (o + 2) * b, b * .8, 'harp', n, 52 * vel)
    for x, d, n in mel: note(t0 + x * b, d * b, 'bell', n, 88 * vel); note(t0 + x * b, d * b, 'flute', n - 12, 62 * vel)
waltz(196, 212, 11, ['C','Em','F','C','Dm','G','C','F','C','G','C'], [(0,2,79),(2,1,76),(3,2,83),(5,1,79),(6,2,81),(8,1,77),(9,3,76),(12,1,74),(13,1,77),(14,1,81),(15,2,79),(17,1,74),(18,2,76),(20,1,79),(21,2,81),(23,1,77),(24,2,76),(26,1,72),(27,2,74),(29,1,71),(30,3,72)])
# 8 erime -> dere coşkusu
section(212, 223, 5, ['C','F','Am','F','G'], {'pad','rise','bass'}, [(1,1,67),(2,1,72),(3,1,74),(4,3,77),(8,1,76),(9,1,79),(10,2,84),(12,1,81),(13,1,84),(14,2,81),(16,.5,79),(16.5,.5,81),(17,.5,83),(17.5,.5,84),(18,1,86),(19,1,88)], 'flute', vel=.9)
section(223, 234.6, 8, TCH, {'walk','drum','fast','pizz','big'}, TH, 'mel', tr=2, vel=1.05)
section(234.6, 241, 4, ['F','G','F','G'], {'pad','bass','drum','rise','big'}, [(0,1,81),(1,1,84),(2,2,89),(4,1,86),(5,1,83),(6,2,79),(8,2,77),(10,1,81),(11,1,84),(12,3,86)], 'mel')
section(241, 250, 4, ['C','Am','F','G'], {'pad','walk','light','arp','pizz'}, TH[:14], 'cla', vel=.9)
# 9-10 kavuşma ve final
section(250, 262, 6, ['F','C','Dm','Am','Bb','Gs'], {'pad','arp','bass','bell','light','mal'}, [(0,1.5,72),(1.5,.5,74),(2,2,77),(4,1,79),(5,1,76),(6,2,72),(8,1,74),(9,1,77),(10,2,81),(12,1,79),(13,1,76),(14,2,72),(16,1,74),(17,1,77),(18,2,82),(20,1,79),(21,1,81),(22,2,83)], 'cla', vel=.92)
section(262, 277, 8, TCH, {'pad','bass','drum','arp','brass','bell','big'}, TH, 'mel', vel=1.08)
section(277, 282.6, 3, ['F','G','C'], {'pad','bass','arp','light','choir'}, [(0,1,81),(1,1,77),(2,2,84),(4,1,83),(5,1,79),(6,2,86),(8,4,84)], 'mel', vel=.95)
for n in (72, 76, 79, 84, 88): note(282.7 + (n - 72) * .012, 1.8, 'harp', n, 80); note(282.7, 1.8, 'bell', n, 56)

def vlq(n):
    o = [n & 127]; n >>= 7
    while n: o.append((n & 127) | 128); n >>= 7
    return bytes(reversed(o))
ev.sort(key=lambda e: (e[0], (e[1][0] & 0xF0) == 0x90)); last = 0; tr = b'\x00\xff\x51\x03' + (1000000).to_bytes(3, 'big')  # 1 vuruş = 1 sn
for t, m in ev: k = round(t * 960); tr += vlq(k - last) + m; last = k
tr += b'\x00\xff\x2f\x00'
open(f'{B}/music.mid', 'wb').write(b'MThd' + struct.pack('>IHHH', 6, 0, 1, 960) + b'MTrk' + struct.pack('>I', len(tr)) + tr)
subprocess.run(['fluidsynth', '-ni', '-g', '0.6', '-r', str(SR), '-F', f'{B}/music.wav', '/usr/share/sounds/sf2/FluidR3_GM.sf2', f'{B}/music.mid'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
w = wave.open(f'{B}/music.wav'); mus = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2).astype(float) / 32768
N = int(DUR * SR); music = np.zeros((N, 2)); music[:min(N, len(mus))] = mus[:N]

# ------------------------------------------------------------------ EFEKTLER
fx = np.zeros((N + SR * 6, 2))
def put(t, x, g=1, pan=0):
    i = int(t * SR); x = x[:max(0, len(fx) - i)]; fx[i:i + len(x), 0] += x * g * np.cos((pan + 1) * np.pi / 4) * 1.2; fx[i:i + len(x), 1] += x * g * np.sin((pan + 1) * np.pi / 4) * 1.2
tt = lambda d: np.arange(int(d * SR)) / SR
def filt(x, lo=None, hi=None, o=2):
    if lo and hi: s_ = butter(o, [lo, hi], 'band', fs=SR, output='sos')
    elif lo: s_ = butter(o, lo, 'high', fs=SR, output='sos')
    else: s_ = butter(o, hi, 'low', fs=SR, output='sos')
    return sosfilt(s_, x)
nz = lambda d: rng.standard_normal(int(d * SR))
def env(d, a_=.01, r=.1): t = tt(d); return np.minimum(1, t / a_) * np.minimum(1, (d - t) / r).clip(0)
def norm(x): return x / (np.abs(x).max() + 1e-9)
def sweep(fs, d): f = np.interp(tt(d), np.linspace(0, d, len(fs)), fs); return 2 * np.pi * np.cumsum(f) / SR
VOW = {'a': (850, 1500, 2900), 'o': (520, 950, 2700), 'u': (380, 850, 2600), 'i': (330, 2500, 3300), 'e': (550, 2000, 2900), 'm': (280, 1100, 2300)}
def voice(fs, d, v='a', v2=None, breath=.04, vib=.0, size=1.25):
    """Küçük karakter sesi: harmonik kaynak + formant süzgeci (sözcük yok)."""
    f = np.interp(tt(d), np.linspace(0, d, len(fs)), fs) * (1 + vib * np.sin(2 * np.pi * 6.5 * tt(d))); ph = 2 * np.pi * np.cumsum(f) / SR
    A = np.array(VOW[v]) * size; Z = np.array(VOW[v2 or v]) * size; m = np.linspace(0, 1, len(f)); out = np.zeros(len(f))
    for h in range(1, 16):
        fh = f * h; g = sum(w_ * np.exp(-((fh - (A[k] * (1 - m) + Z[k] * m)) / bw) ** 2) for k, (w_, bw) in enumerate([(1, 260), (.55, 330), (.25, 450)])) + .06
        out += np.sin(ph * h) * g / h ** .55 * (fh < 15000)
    return norm(out + nz(d)[:len(out)] * breath) * env(d, .025, min(.12, d / 2))
seq = lambda parts, gap=.02: np.concatenate([np.concatenate([p, np.zeros(int(gap * SR))]) for p in parts])
yay = lambda p=1: voice([430 * p, 760 * p, 900 * p, 700 * p], .55, 'i', 'a', vib=.02)
woo = lambda p=1, d=1.0: voice([420 * p, 880 * p, 980 * p, 620 * p], d, 'u', 'u', vib=.03)
ooh = lambda p=1: voice([480 * p, 700 * p, 640 * p], .5, 'u', 'o')
giggle = lambda p=1, n=5: seq([voice([(780 - 35 * i) * p, (640 - 30 * i) * p], .095, 'i', 'e', .12) * (1 - .1 * i) for i in range(n)], .035)
hum = lambda p=1: seq([voice([500 * p, 560 * p], .2, 'm'), voice([620 * p, 700 * p], .28, 'm')])
gasp = lambda p=1: seq([filt(nz(.18), 1500, 5000) * env(.18, .12, .04) * .25, voice([720 * p, 980 * p], .25, 'o')], .0)
def brr(p=1, d=1.0): t = tt(d); return voice([560 * p, 520 * p, 560 * p], d, 'u', 'i')* (.55 + .45 * np.sign(np.sin(2 * np.pi * 15 * t)))
yawn = lambda p=1: voice([300 * p, 470 * p, 520 * p, 360 * p, 220 * p], 1.9, 'a', 'o', .1, .01, 1.0)
whee = lambda p=1, d=1.5: voice([520 * p, 1000 * p, 1080 * p, 1000 * p, 760 * p], d, 'i', 'i', vib=.025)
uhoh = lambda p=1: seq([voice([640 * p, 660 * p], .16, 'a'), voice([480 * p, 440 * p], .3, 'o')], .06)
phew = lambda p=1: seq([filt(nz(.6), 700, 3000) * env(.6, .1, .4) * .5, voice([460 * p, 300 * p], .5, 'u')], 0)
def pop(f=500, d=.12): return np.sin(sweep([f, f * 2.4], d)) * np.exp(-tt(d) * 26)
def bubble(f=600): return np.sin(sweep([f, f * 1.25, f * 1.9], .14)) * env(.14, .01, .08)
def boing(f=200, d=.5): t = tt(d); return np.sin(2 * np.pi * np.cumsum(f * (1 + .9 * t / d) * (1 + .13 * np.sin(2 * np.pi * 15 * t))) / SR) * np.exp(-t * 6)
def splash(d=1.0, lo=500): t = tt(d); x = filt(nz(d), lo, 7000) * np.exp(-t * 5) * np.minimum(1, t / .012); y = sum(np.concatenate([np.zeros(int(q * SR)), bubble(rng.uniform(500, 1500)), np.zeros(int(d * SR))])[:len(x)] * .3 for q in rng.uniform(.05, d * .7, 9)); return norm(x * .5 + y * .35)
def whoosh(d=.8, lo=300, hi=3500): x = nz(d); e = np.sin(np.pi * tt(d) / d) ** 2; return norm(filt(x, lo, hi) * e)
def chime(notes, gap=.07, d=1.2): out = np.zeros(int((gap * len(notes) + d) * SR)); t = tt(d); [out.__setitem__(slice(int(i * gap * SR), int(i * gap * SR) + len(t)), out[int(i * gap * SR):int(i * gap * SR) + len(t)] + sum(np.sin(2 * np.pi * 440 * 2 ** ((n - 69) / 12) * k * t) * np.exp(-t * (3 + 3 * k)) / k for k in (1, 2.76, 5.4))) for i, n in enumerate(notes)]; return norm(out)
magic = lambda up=True: chime([72, 76, 79, 84, 88, 91, 96][::1 if up else -1])
def thunder(d=2.6): t = tt(d); return norm(filt(nz(d), 35, 260) * np.exp(-t * 1.7) * (1 + .6 * np.sin(2 * np.pi * 3.1 * t)))
gull = lambda p=1: seq([voice([1300 * p, 1750 * p, 1150 * p], .28, 'a', 'e', .08, 0, 1.6) for _ in range(3)], .07)
dolphin = lambda: seq([np.sin(sweep([2200, 4300, 3000], .28)) * env(.28, .02, .1)] + [filt(nz(.012), 3000, 9000) * .5 for _ in range(10)] + [np.sin(sweep([2600, 4800], .22)) * env(.22, .02, .1)], .022)
def frog(p=1): t = tt(.32); x = np.sign(np.sin(sweep([95 * p, 140 * p], .32))) * (.5 + .5 * np.sin(2 * np.pi * 42 * t)); y = filt(x, 300, 1500) * env(.32, .02, .08); return seq([norm(y), norm(y) * .85], .07)
def duck(p=1): d = .17; x = 2 * ((sweep([310 * p, 240 * p], d) / 2 / np.pi) % 1) - 1; return norm(filt(x, 700, 2600)) * env(d, .008, .06)
def bird(p=1): return seq([np.sin(sweep([f * p, f * 1.3 * p, f * .9 * p], .09)) * env(.09, .01, .04) for f in rng.choice([3000, 3500, 4000, 2700], 4)], .04)
def sneeze(): return seq([voice([330, 420, 520], .55, 'a', 'a', .15, 0, .85), voice([420, 560, 680], .5, 'a', 'a', .2, 0, .85), np.zeros(int(.15 * SR)), (voice([620, 330, 200], .6, 'i', 'u', .2, 0, .85) * .8 + filt(nz(.6), 900, 9000)[:int(.6 * SR)] * np.exp(-tt(.6) * 6) * .5)], .05)
click = lambda: filt(nz(.03), 1500, 6000) * np.exp(-tt(.03) * 160)
def bed(t0, t1, x, g, f=1.0, pan=0): e = env(t1 - t0, f, f); put(t0, x[:len(e)] * e[:len(x)], g, pan)
def sea(d): t = tt(d); return norm(filt(nz(d), 150, 1600) * (.5 + .35 * np.sin(2 * np.pi * .16 * t) + .15 * np.sin(2 * np.pi * .27 * t + 1)))
def windb(d): t = tt(d); return norm(filt(nz(d), 250, 900) * (.55 + .45 * np.sin(2 * np.pi * .35 * t)))
rainb = lambda d: norm(filt(nz(d), 1200, 9000)) ; streamb = lambda d: norm(filt(nz(d), 400, 3200))
low = lambda d: norm(filt(nz(d), 60, 400))
S = lambda k, t: st[k] + t
# 1
bed(0, 25, sea(25), .16); put(4.6, yawn(.62), .34, .3); put(7.3, giggle(.6, 4), .28, .3)
for x, p in [(6.8, -.7), (9, -.3), (12.4, .3), (17.5, .8)]: put(x, gull(), .09, p)
for x, p in [(9.5, -.5), (10.1, -.6), (12.6, .4)]: put(x, splash(.8), .24, p); put(x + .3, dolphin(), .13, p); put(x + 1.6, splash(.9), .28, p + .2)
put(14.4, splash(1.3), .45); put(14.5, yay(), .42); put(14.9, whoosh(.8), .15); put(15.85, splash(.8), .3); put(16.1, boing(), .16); put(17.4, hum(), .34); put(19.2, giggle(), .4); put(20.7, giggle(1.05, 4), .34); put(22.2, whee(1, .9), .36); put(23.35, splash(1.4), .45)
# 2
bed(24, 53, low(29), .16)
for x in np.arange(24.3, 51.8, .42): put(x + rng.uniform(0, .3), bubble(rng.uniform(350, 1000)), rng.uniform(.04, .11), rng.uniform(-.8, .8))
for x, w_ in [(24.4, ooh()), (27.3, giggle()), (30.6, whee(1, 1.1)), (34.3, giggle(1.1, 6)), (37.5, woo()), (40.6, giggle()), (43.8, yay()), (45.2, giggle(1, 6)), (48.3, hum(1.1))]: put(x, w_, .36, -.15)
for x in (26.8, 31.4, 36, 41.5, 44.4, 46): put(x, seq([bubble(700), bubble(950), bubble(1200)], .05), .2, .35); put(x + .1, voice([900, 1250, 1000], .22, 'u', 'o', 0, 0, 1.6), .16, .35)
put(37, voice([210, 260, 190], .8, 'o', 'u', .05, 0, .8), .2, .5); put(38.6, giggle(1.3), .16, .4); put(49.8, whoosh(1.6, 300, 2000), .2)
for x in (39.5, 39.75, 40.0, 45.8, 46.05): put(x, click(), .3, .3)
# 3
o = st['s3']; bed(o, o + 28, sea(28), .13)
for x, w_ in [(1, hum()), (3.2, giggle())]: put(o + x, w_, .36, -.1)
put(o + 5.4, voice([280, 420, 330], .8, 'a', 'o', .04, .02, .9), .3, .5); put(o + 6.5, pop(), .3, -.6)
for x in (8.6, 11.4, 13.8): put(o + x, phew(), .36, -.1)
for x in np.arange(13, 26, .3): put(o + x, bubble(rng.uniform(500, 1500)), .05, rng.uniform(-.8, .8))
for x, p, q in [(16, -.1, 1), (18.2, -.6, 1.25), (19.6, .3, .9), (21, .7, 1.4)]: put(o + x, magic(), .22, p); put(o + x + .5, gasp(q), .34, p); put(o + x + 1.3, woo(q, .9), .28, p); [put(o + x + .7 + i * .16, chime([100 + i % 3], d=.25), .05, p) for i in range(8)]
put(o + 22.5, giggle(), .34); put(o + 25.5, giggle(1.25), .2, -.5); put(o + 27.5, whee(1, 1.6), .28); put(o + 26.4, pop(700), .2, -.6); bed(o + 23, o + 34, windb(11), .1)
# 4
o = st['s4']; bed(o, o + 32, windb(32), .11)
for x, w_, p in [(1, ooh(), 0), (4.8, gull(1.1), .4), (5.5, giggle(), 0), (6.5, gull(.95), -.4), (10.4, hum(), 0), (12.2, yay(1.3), .5), (13, giggle(1.2), -.4), (13.6, yay(1.4), .5), (17.6, brr(), 0), (19, brr(1.25), -.5), (19.9, brr(.9), .5), (21.4, ooh(), .1)]: put(o + x, w_, .32, p)
put(o + 15.5, pop(), .3, -.6); put(o + 28.4, pop(700), .2, -.6)
for i in range(5): x = 23 + i * .7; put(o + x, magic(False), .16, [0, -.5, .5, -.2, .2][i]); put(o + x + .9, pop(420 + 60 * i), .4, [0, -.5, .5, -.2, .2][i]); put(o + x + 1.1, yay([1, 1.2, .9, 1.1, 1.35][i]), .28, [0, -.5, .5, -.2, .2][i])
put(o + 26, whoosh(3, 200, 1500), .22); put(o + 30.3, giggle(1.2), .28)
# 5
o = st['s5']
for i in range(5):
    f = 5 + i * .35; k = np.arange(1, 9) * np.pi
    for z in (k - i * 1.1) / (f / 2):
        if .2 < z < 8.4: put(o + z, boing(170 + 45 * i, .32), .1, [0, -.6, .6, -.3, .3][i])
put(o + 2.4, voice([240, 400, 330], .6, 'o', 'a', .04, 0, .8), .34); put(o + 3.8, giggle(.62, 5), .32); put(o + 1, giggle(), .26); put(o + 5.4, giggle(1.2, 6), .26, .4)
put(o + 8, voice([200, 330], .7, 'u', 'u', .3, 0, .8), .3, -.6); put(o + 8.8, gasp(), .34); put(o + 9.3, whoosh(2.2, 250, 2500), .4, -.2); bed(o + 9, o + 29, windb(20), .24, 1.5); put(o + 10.4, whee(1, 1.4), .32)
for x in (13, 17, 21, 25): put(o + x, whoosh(1.8, 300, 2400), .17, -.3); put(o + x + 1.2, bird(), .06, .5)
for i in range(12): put(o + 14.6 + i * 1.25, pop(380 + 30 * i), .16, rng.uniform(-.4, .4))
put(o + 15.5, giggle(), .26); put(o + 27, voice([260, 210, 180], .9, 'o', 'u', .08, 0, .7), .3)
# 6
o = st['s6']
for x in (.8, 2.8): put(o + x, frog(.8), .16, -.5)
for x in np.arange(0, 5, .5): put(o + x, seq([click() * .5 for _ in range(5)], .03), .06, .6)
put(o + 4, uhoh(.9), .2, -.4); put(o + 7.6, giggle(1.1, 3), .26); put(o + 7.75, sneeze(), .6); put(o + 9.6, whoosh(.9, 400, 5000), .4); put(o + 9.8, thunder(), .5, .3); put(o + 10.1, woo(1.1, .6), .25)
bed(o + 9.7, o + 28, rainb(18.3), .13, .8); put(o + 12.9, thunder(2.2), .24, .5); put(o + 15.3, thunder(2.2), .28, .6)
for i, p in enumerate([1.2, .9, 1.1, 1.35]): x = 10.3 + i * .6; q = [-.1, .15, -.4, .4][i]; put(o + x, whee(p, 1.3), .2, q); put(o + x + 1.5, splash(.6), .28, q); put(o + x + 1.7, giggle(p, 4), .22, q)
for x in (12.6, 14.4, 16): put(o + x, frog(), .26, -.5)
for i, x in enumerate(np.arange(17, 24.5, .28)): put(o + x, bubble(rng.uniform(260, 620)), .16, rng.uniform(-.6, .6))
put(o + 18.2, ooh(1.2), .24, -.2); put(o + 19.6, voice([300, 380, 320], .4, 'o', 'e', .02, 0, .9), .24, -.5); put(o + 22.2, giggle(1.1), .22, .2)
for x in np.arange(21.5, 24.8, .55): put(o + x, np.sin(sweep([300, 900], .4)) * env(.4, .05, .2), .07, rng.uniform(-.3, .8))
for i in range(5): x = 25 + i * .75; put(o + x, np.sin(sweep([260 + 40 * i, 640 + 90 * i], .5)) * env(.5, .05, .2), .13, -.4 + i * .28); put(o + x + .6, magic(), .15, -.4 + i * .28); put(o + x + 1.1, giggle(1.3 + .08 * i, 3), .15, -.4 + i * .28)
put(o + 28, chime([72, 74, 76, 79, 81, 84, 86, 88, 91], .13, 1.6), .22)
for x in (28.9, 30.6, 32.3, 34): put(o + x, boing(150, .4), .14, -.5); put(o + x + .8, frog(1.1), .18, -.5)
for x in (29.5, 31.5, 33.2): put(o + x, bird(), .09, .4)
put(o + 32, yay(), .34, .4); put(o + 34, giggle(), .28, .4)
# 7
o = st['s7']; bed(o, o + 28, windb(28), .13)
put(o + 2.6, pop(), .28, -.6); put(o + 11.8, pop(700), .18, -.6)
for x, p, q in [(3.6, 0, 1), (4.8, -.4, 1.25), (5.8, .4, .9), (6.8, 0, 1.05)]: put(o + x, brr(q, .8), .28, p)
put(o + 5.2, voice([260, 230, 250], .9, 'o', 'u', .05, .04, .75), .2)
for x, p in [(8, 0), (9, -.4), (9.8, .4)]: put(o + x, chime([84, 88, 91, 95, 98, 103], .11, 1.4), .2, p); put(o + x + .9, gasp(1.05), .24, p); [put(o + x + rng.uniform(.2, 2), chime([rng.integers(96, 108)], d=.3), .06, p) for _ in range(9)]
put(o + 12, whee(1, 1.6), .34); put(o + 12.1, whoosh(1.4), .2); put(o + 15.4, giggle(), .28); put(o + 17, giggle(1.3), .16, -.6); put(o + 18, giggle(1.15), .16, .6)
for x in np.arange(12.5, 27, .5): put(o + x + rng.uniform(0, .4), chime([rng.choice([84, 88, 91, 96, 100])], d=.8), .035, rng.uniform(-.9, .9))
put(o + 22.4, filt(nz(.25), 300, 2500) * np.exp(-tt(.25) * 18), .3); put(o + 22.6, giggle(1.4, 5), .28, .4); put(o + 23.4, hum(), .28); put(o + 24.9, yawn(1.05), .24)
put(o + 26.4, voice([330, 380, 300], .9, 'm', 'm', .15), .14)
# 8
o = st['s8']; put(o + 1, voice([330, 380, 300], .9, 'm', 'm', .15), .14); put(o + 2.4, yawn(1.1), .28); put(o + 2.8, pop(), .26, -.6); put(o + 9.6, pop(700), .16, -.6); put(o + 3.2, giggle(.62, 4), .24, .3)
for x in np.arange(5, 11, .27): put(o + x, bubble(rng.uniform(900, 2000)), .1, rng.uniform(-.9, .9))
put(o + 6, magic(False), .24); put(o + 6.5, gasp(), .32); put(o + 7.9, pop(420), .35); put(o + 8.3, yay(), .4)
for i in range(3): put(o + 7.9 + i * .35, pop(500 + 80 * i), .26, [-.4, .3, -.6][i])
put(o + 9, boing(), .18); put(o + 9.7, whee(1, 1.2), .36); bed(o + 8.5, o + 38, streamb(29.5), .11, 1.2)
for a_, l, q in [(2.2, 1.25, 1), (5.1, 1.3, 1.08), (8.1, 1.35, 1.15)]: put(o + 11 + a_ - .1, whee(q, 1.3), .4); put(o + 11 + a_, whoosh(l), .2); put(o + 11 + a_ + l, splash(.8), .34); put(o + 11 + a_ + .8, whee(1.25, .9), .16, -.5)
for x in (12, 15, 18.2, 21): put(o + x, giggle(rng.uniform(.95, 1.2)), .28, -.1); put(o + x + .4, splash(.6), .14, -.3)
bed(o + 22.4, o + 29.2, norm(filt(nz(6.8), 120, 4200)), .2, .5); put(o + 22.8, uhoh(), .36); put(o + 23.3, woo(1.05, 1.9), .4); put(o + 23.6, whee(1.3, 1.5), .16, .4)
for x in (25.25, 25.4, 25.6, 25.9): put(o + x, splash(1.1, 300), .36, rng.uniform(-.4, .4))
put(o + 26.8, giggle(1, 6), .34)
for x, p in [(30.5, .8), (31.5, .6), (33.2, .3), (35, 0), (36.4, -.4)]: put(o + x, seq([duck(), duck()], .09), .15, p); put(o + x + .5, seq([duck(1.9), duck(2), duck(1.9)], .06), .08, p + .15)
for x in (32.4, 34, 35.6): put(o + x, frog(1.05), .16, .4)
for x in (29.8, 32, 34.5, 36.8): put(o + x, bird(), .08, rng.uniform(-.8, .8))
put(o + 30.2, hum(), .3); put(o + 32.8, giggle(), .28); put(o + 34.7, yay(), .36)
for x in np.arange(29, 34, .35): put(o + x, seq([click()], 0) * .6, .1, .4)
# 9
o = st['s9']; put(o + .3, splash(1.3), .4); bed(o, o + 12.5, low(12.5), .14)
for x in np.arange(.5, 12, .4): put(o + x, bubble(rng.uniform(350, 1000)), rng.uniform(.04, .1), rng.uniform(-.8, .8))
put(o + 1, ooh(), .3); put(o + 2.5, yay(), .4); put(o + 2.7, voice([900, 1300, 1000], .3, 'u', 'o', 0, 0, 1.6), .24, .3); put(o + 4, giggle(1, 6), .36)
for x, q, p in [(4.8, 1.2, -.5), (6, .9, .5), (7.2, 1.35, -.3), (8.4, 1.05, 0), (9.8, 1.2, .5)]: put(o + x, giggle(q), .22, p)
put(o + 4.6, whoosh(1.4, 300, 2000), .16); put(o + 10.3, whee(1, 1), .3)
# 10
o = st['s10']; bed(o, o + 23, sea(23), .08)
for x, w_, p, g in [(1, yay(), -.5, .3), (2.2, magic(), -.5, .14), (3.6, woo(), -.4, .24), (5, giggle(), 0, .28), (6.8, chime([91, 95, 98, 103], .1), .5, .14), (7.4, yay(1.1), .5, .24), (9, whee(1, 1.3), .3, .3), (11, frog(1.1), -.1, .14), (12.8, splash(.9), -.5, .28), (13.8, yay(), -.2, .34), (15, seq([yay(1.2), yay(1.35)], .1), .2, .2), (16.4, giggle(1, 6), 0, .34), (17.6, giggle(1.25), .3, .2), (18.6, magic(), 0, .22), (19, gasp(), 0, .28), (20, giggle(), 0, .34), (21, woo(1, .9), 0, .28), (22.3, pop(420), 0, .4)]: put(o + x, w_, g, p)
for x in (14.6, 16.8, 19): put(o + x, splash(.6), .14, -.1)
# geçişler
for s_ in SC[:-1]: put(st[s_['id']] + s_['dur'] - .9, whoosh(1.7, 250, 3000), .2)
for x in (11, 22.6, 29): put(st['s8'] + x - .45, splash(.9), .26)

# hafif oda yankısı, karıştırma, yumuşak sınırlayıcı
L = int(.9 * SR); ir = np.stack([rng.standard_normal(L), rng.standard_normal(L)], 1) * np.exp(-np.arange(L) / SR * 6.5)[:, None]; ir /= np.sqrt((ir ** 2).sum(0))
fx = fx[:N]; wet = np.stack([fftconvolve(fx[:, k], ir[:, k])[:N] for k in (0, 1)], 1); fx = fx + wet * .16
e = np.sqrt(np.convolve((fx ** 2).mean(1)[::441], np.ones(12) / 12, 'same')); duck_ = 1 - .28 * np.clip(np.interp(np.arange(N), np.arange(len(e)) * 441, e) / .12, 0, 1)
rms = lambda x: np.sqrt((x ** 2).mean()); music *= .085 / rms(music); print('rms müzik/efekt', rms(music), rms(fx))
mix = music * duck_[:, None] + fx * .95; mix = np.tanh(mix * 1.15) ; mix[-int(.5 * SR):] *= np.linspace(1, 0, int(.5 * SR))[:, None]
p = (mix / np.abs(mix).max() * .92 * 32767).astype('<i2'); w = wave.open(f'{B}/audio.wav', 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(p.tobytes()); w.close()
