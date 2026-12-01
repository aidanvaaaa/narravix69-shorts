"""Final mix for "The Dog Nobody Wanted": am_puck voice + synthesized SFX on every action + a sneaky-playful music bed,
word-by-word captions (lower centre, key words highlighted) and a small narravix69 watermark.
usage: python3 -I lamp_mix.py video.mp4 voice.mp3 words.json ltime.ts out.mp4"""
import json, re, subprocess, sys, wave
import numpy as np

video, voice_mp3, words_json, ltime_ts, out_mp4 = sys.argv[1:6]
SR = 48000
rng = np.random.default_rng(47)

# ---------- timings ----------
src = open(ltime_ts).read()
TOTAL = float(re.search(r"TOTAL_S = ([\d.]+)", src).group(1))
SCENES = json.loads(re.search(r"SCENES = (\[.*?\])", src).group(1))
KW = json.loads(re.search(r"KW = (\{.*?\})", src).group(1))
N = int(TOTAL * SR) + SR


def t(n):
    return np.arange(int(n * SR)) / SR


def env(n, a=0.005, r=None):
    x = t(n)
    e = np.minimum(1, x / max(a, 1e-4))
    if r:
        e *= np.exp(-x / r)
    return e


def lp(x, k):
    if k <= 1:
        return x
    return np.convolve(x, np.ones(k) / k, mode="same")


def noise(n):
    return rng.standard_normal(int(n * SR))


# ---------- sound effects ----------
def whoosh(n=0.32, up=True):
    x = t(n); s = noise(n)
    hi = s - lp(s, 3)
    band = lp(hi, 2) if up else lp(s, 6)
    e = np.sin(np.pi * np.clip(x / n, 0, 1)) ** 2
    return band * e * 0.35


def click(n=0.04, f=2400):
    x = t(n)
    return (np.sin(2 * np.pi * f * x) * 0.6 + noise(n) * 0.4) * np.exp(-x / 0.006)


def thud(n=0.35):
    x = t(n)
    f = 90 * np.exp(-x / 0.08) + 45
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / 0.09) * 0.9 + lp(noise(n), 20) * np.exp(-x / 0.03) * 0.5


def bell(f, n=1.2, d=0.35):
    x = t(n)
    return sum(a * np.sin(2 * np.pi * f * m * x) * np.exp(-x / (d / m ** 0.5)) for m, a in ((1, 1), (2.76, .45), (5.4, .2), (8.9, .1))) * 0.35


def chime():  # shop door chime: two bells
    out = np.zeros(int(1.4 * SR))
    for i, f in enumerate((1318.5, 1046.5)):
        b = bell(f, 1.1); o = int(i * 0.16 * SR); out[o:o + len(b)] += b
    return out


def kaching():  # register: drawer clunk + bright ring
    out = np.zeros(int(1.2 * SR))
    th = thud(0.25) * 0.5; out[:len(th)] += th
    for i, f in enumerate((2093, 2637, 3136)):
        b = bell(f, 0.9, 0.25) * 0.8; o = int((0.08 + i * 0.03) * SR); out[o:o + len(b)] += b
    return out


def coins():
    out = np.zeros(int(0.8 * SR))
    for i in range(9):
        b = bell(rng.uniform(3000, 5200), 0.25, 0.05) * 0.5; o = int(rng.uniform(0, 0.45) * SR); out[o:o + len(b)] += b
    return out


def boing(f0=220, f1=520, n=0.45):
    x = t(n)
    f = f0 + (f1 - f0) * (1 - np.exp(-x / 0.05)) + 30 * np.sin(2 * np.pi * 14 * x)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / 0.18) * 0.5


def gulp():
    x = t(0.3)
    f = 300 - 200 * x / 0.3
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / 0.3) * 0.45


def hit(n=1.6):  # deep cinematic hit
    x = t(n)
    f = 70 * np.exp(-x / 0.25) + 38
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / 0.5)
    crack = lp(noise(n), 4) * np.exp(-x / 0.04)
    return sub * 1.0 + crack * 0.6


def sting():  # tense stare-down: low string-ish swell
    n = 1.3; x = t(n)
    s = sum(np.sin(2 * np.pi * f * x + 3 * np.sin(2 * np.pi * 5 * x) * 0.02) for f in (110, 116.5, 220))
    return s * (np.minimum(1, x / 0.9)) * np.exp(-np.maximum(0, x - 1.0) / 0.1) * 0.18


def crickets(n=1.0):
    x = t(n)
    gate = (np.sin(2 * np.pi * 28 * x) > 0.2) * (np.sin(2 * np.pi * 1.6 * x) > -0.1)
    c = np.sin(2 * np.pi * 4600 * x) * lp(gate.astype(float), 40)
    return c * 0.12 * np.sin(np.pi * x / n) ** 0.3


def sparkle():
    out = np.zeros(int(0.9 * SR))
    for i, f in enumerate((2637, 3136, 3951, 5274)):
        b = bell(f, 0.6, 0.12) * 0.5; o = int(i * 0.05 * SR); out[o:o + len(b)] += b
    return out


def gasp(n=0.55, pitch=1.0):  # crowd-ish gasp: rising breathy noise bursts
    out = np.zeros(int(n * SR))
    for k in range(5):
        x = t(n * 0.8); s = noise(n * 0.8)
        band = lp(s, int(rng.integers(3, 7))) - lp(s, int(rng.integers(14, 30)))
        e = np.minimum(1, x / 0.04) * np.exp(-x / (0.16 * pitch))
        o = int(rng.uniform(0, 0.08) * SR); out[o:o + len(band)] += band * e * 0.5
    return out


def applause(n=2.2):
    out = np.zeros(int(n * SR))
    for k in range(int(n * 160)):
        c = lp(noise(0.012), 2) * np.exp(-t(0.012) / 0.003); o = int(rng.uniform(0, n - 0.02) * SR)
        out[o:o + len(c)] += c * rng.uniform(0.2, 0.6)
    x = t(n)
    return out * np.minimum(1, x / 0.2) * np.minimum(1, (n - x) / 0.6) * 0.5


def confetti():
    out = np.zeros(int(1.0 * SR))
    p = lp(noise(0.08), 3) * np.exp(-t(0.08) / 0.015) * 1.2; out[:len(p)] += p
    for k in range(40):
        c = noise(0.01) * np.exp(-t(0.01) / 0.002); o = int(rng.uniform(0.05, 0.9) * SR); out[o:o + len(c)] += c * 0.15
    return out


def womp():  # sad trombone-ish two notes
    out = np.zeros(int(1.3 * SR))
    for i, (f, n) in enumerate(((233, 0.35), (220, 0.8))):
        x = t(n); ff = f * (1 - 0.03 * x / n) + 3 * np.sin(2 * np.pi * 6 * x)
        s = sum(np.sin(2 * np.pi * m * np.cumsum(ff) / SR) / m for m in range(1, 6))
        o = int(i * 0.38 * SR); out[o:o + len(s)] += s * np.minimum(1, x / 0.03) * np.exp(-x / 0.6) * 0.18
    return out


SFX = np.zeros(N)
BED = np.zeros(N)   # continuous beds (wind, paws, runners): ducked hard under the voice


def add(sig, at, gain=1.0):
    o = int(max(0, at) * SR); e = min(N, o + len(sig))
    SFX[o:e] += sig[:e - o] * gain


def whistle(n=0.7):  # police whistle: trilled pea whistle
    x = t(n); f = 2900 + 120 * np.sign(np.sin(2 * np.pi * 26 * x))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, x / 0.02) * np.minimum(1, (n - x) / 0.08) * 0.22


def creak(n=0.6):  # wooden lid / door creak
    x = t(n); f = 180 + 120 * np.sin(2 * np.pi * 1.3 * x) + 40 * np.sin(2 * np.pi * 9 * x)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 60 * x))) * np.sin(np.pi * x / n) * 0.18


def camclick():
    out = np.zeros(int(0.15 * SR)); a = click(0.04, 3200) * 0.8; b = click(0.05, 1800) * 0.6
    out[:len(a)] += a; o = int(0.06 * SR); out[o:o + len(b)] += b
    return out


# ---------- the storm, the dogs, the ice ----------
STORMS = {1: 1.0, 3: 0.3, 4: 0.25, 5: 0.2, 6: 0.2, 8: 0.15, 10: 1.0, 11: 0.75, 12: 1.0, 13: 0.55, 14: 0.5, 15: 0.2, 17: 0.15, 18: 0.1, 19: 0.15}
def shot_of(x):
    k = 1
    for i, s_ in enumerate(SCENES):
        if x >= s_: k = i + 1
    return k
# wind bed: filtered noise whose level follows the storm, with a howl (slow resonant sweep) in the blizzard
xs = np.arange(N) / SR
lvl = np.array([STORMS.get(shot_of(x), 0.0) for x in xs[::SR // 50]]); lvl = np.repeat(lvl, SR // 50)[:N]; lvl = np.pad(lvl, (0, max(0, N - len(lvl))), "edge")
lvl = lp(lvl, int(0.25 * SR))
wn = lp(lp(rng.standard_normal(N), 70), 30) * 3.0
howl_f = 380 + 260 * np.sin(2 * np.pi * 0.23 * xs) + 120 * np.sin(2 * np.pi * 0.61 * xs)
howl = np.sin(2 * np.pi * np.cumsum(howl_f) / SR) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.17 * xs)) * 0.05
BED += (wn * 0.1 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.4 * xs) ** 2) + howl * np.clip(lvl - 0.5, 0, 1) * 2) * lvl

def bark(f=520, n=0.16):
    x = t(n); fr = f * (1.25 - 0.5 * x / n); s2 = np.sin(2 * np.pi * np.cumsum(fr) / SR) + 0.5 * np.sin(4 * np.pi * np.cumsum(fr) / SR)
    return (s2 * 0.6 + lp(noise(n), 3) * 0.6) * np.exp(-x / 0.05) * np.minimum(1, x / 0.004) * 0.5
def pant(n=0.9, rate=5.2):
    x = t(n); return lp(noise(n), 6) * (0.5 + 0.5 * np.sin(2 * np.pi * rate * x)) ** 3 * 0.18
def crunch(n=0.06):
    x = t(n); return lp(noise(n), 6) * np.exp(-x / 0.018) * 0.45
def groan(n=1.4):
    x = t(n); f = 55 + 25 * np.sin(2 * np.pi * 0.9 * x) + 10 * np.sin(2 * np.pi * 6 * x)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * x)) * np.sin(np.pi * x / n) * 0.55
def crack(n=1.2):
    x = t(n); snap = noise(n) * np.exp(-x / 0.012) * 1.0; rumble = lp(noise(n), 60) * np.exp(-x / 0.4) * 2.2
    return snap + rumble + np.sin(2 * np.pi * 42 * x) * np.exp(-x / 0.35) * 0.5
def shatter(n=0.9):
    out = lp(noise(n), 1) * np.exp(-t(n) / 0.06) * 0.7
    for k in range(18):
        o = int(rng.uniform(0, 0.5) * SR); b2 = bell(rng.uniform(2500, 6000), 0.25, 0.04) * 0.25
        e = min(len(out), o + len(b2)); out[o:e] += b2[: e - o]
    return out
def heartbeat(n=0.8):
    x = t(n); h = lambda o: np.sin(2 * np.pi * 52 * (x - o)) * np.exp(-np.clip(x - o, 0, None) / 0.07) * (x > o)
    return (h(0) + 0.7 * h(0.22)) * 0.8
def cough(n=0.35):
    x = t(n); return lp(noise(n), 4) * (np.exp(-x / 0.05) + 0.6 * np.exp(-np.clip(x - 0.14, 0, None) / 0.05) * (x > 0.14)) * 0.35

TEAMS = {1: (0.0, SCENES[1]), 4: (SCENES[3], SCENES[4]), 10: (SCENES[9], SCENES[10]), 11: (SCENES[10], SCENES[11]), 12: (SCENES[11], SCENES[12]), 13: (SCENES[12], KW["shore"] + 0.3), 15: (SCENES[14], SCENES[15])}
for k_, (a_, b_) in TEAMS.items():
    tt = a_; e_ = min(b_, a_ + 0.7)    # just a short burst of paws as each team shot cuts in, fading out
    while tt < e_:
        add(crunch(), tt, (0.18 + 0.06 * rng.random()) * (1 - (tt - a_) / 0.7)); tt += 1 / 5.2 / 2
    if k_ in (4, 10): add(pant(0.9), a_ + 0.2, 0.25)
    hs = lp(lp(noise(b_ - a_), 12), 6) * 0.03; fd = np.minimum(1, np.minimum(np.arange(len(hs)), np.arange(len(hs))[::-1]) / (0.3 * SR))
    o_ = int(a_ * SR); e2 = min(N, o_ + len(hs)); BED[o_:e2] += (hs * fd)[: e2 - o_]     # runners hissing on the snow
# hook: a whoosh-hit out of the whiteout + barking team charging in
add(whoosh(0.5), 0.0, 1.0); add(hit(1.6), 0.05, 0.7)
for k in range(3): add(bark(480 + k * 40), 0.25 + k * 0.3, 0.35)
add(hit(1.4), KW["wanted"] - 0.05, 0.6)
for s_ in SCENES[1:]: add(whoosh(0.3), s_ - 0.12, 0.35)
for k in range(4): add(cough(), KW["kids"] + 0.1 + k * 0.7, 0.8)
add(sting(), KW["away"] - 0.4, 0.7)
add(bark(560), KW["togo"] + 0.05, 0.8); add(sparkle(), KW["togo"], 0.5)
add(bark(760, 0.12), KW["small"] + 0.1, 0.7)
for k in range(4): add(bark(820 + k * 30, 0.1), KW["puppy"] + k * 0.3, 0.6)
add(click(0.05, 500), KW["gave"], 0.5); add(womp(), KW["gave"] + 0.1, 0.4)
for k in range(5): add(boing(170 + k * 25, 250 + k * 35, 0.16), KW["laughed"] + k * 0.17, 0.35)
add(shatter(), KW["glass"] - 0.02, 1.0); add(hit(1.0), KW["glass"], 0.4)
add(whoosh(0.4), KW["ran"] - 0.1, 0.5); add(bark(780, 0.1), KW["home"], 0.6)
add(hit(1.6), KW["blizzard"], 0.5); add(sting(), KW["wind"] - 0.3, 0.6); add(hit(1.2), KW["below"], 0.5)
add(groan(1.0), KW["frozen"], 0.6)
add(crack(0.8), KW["broke"], 0.6); add(hit(2.0), KW["gone"] + 0.05, 0.8)
for k in range(9): add(heartbeat(), KW["gone"] + 0.45 + k * 0.6, 0.9 - k * 0.04)
add(groan(1.4), KW["groaned"] - 0.15, 1.0); add(crack(0.7), KW["groaned"] + 0.4, 0.5)
add(whoosh(0.8, True), KW["screamed"] - 0.2, 1.0)
for k in range(3): add(bark(500, 0.14), KW["pulling"] - 0.2 + k * 0.25, 0.7)
add(hit(1.8), KW["shore"] - 0.05, 0.9); add(applause(1.6), KW["shore"] + 0.1, 0.35)
for k in range(3): add(bark(600 + k * 50, 0.13), KW["shore"] + 0.2 + k * 0.2, 0.7)
add(crack(1.6), KW["cracked"] - 0.05, 1.2); add(crack(1.2), KW["cracked"] + 0.6, 0.8); add(groan(1.6), KW["drifted"] - 0.3, 0.7)
add(applause(2.6), KW["stopped"] - 0.4, 0.6); add(sparkle(), KW["stopped"], 0.5)
add(sting(), KW["statue"] - 0.3, 0.5); for_k = [add(camclick(), KW["balto"] + 0.2 + k * 0.45, 0.4) for k in range(4)]
for k in range(5): add(camclick(), KW["newspapers"] - 0.2 + k * 0.3, 0.45)
add(bark(560), KW["truth"] + 0.1, 0.5); add(bark(640, 0.12), KW["truth"] + 0.55, 0.3); add(bark(660, 0.12), KW["truth"] + 0.75, 0.25); add(sparkle(), KW["truth"] + 0.5, 0.45); add(hit(1.6), KW["saved"] - 0.05, 0.6); add(sparkle(), KW["saved"] + 0.1, 0.7); add(applause(1.8), KW["saved"] + 0.2, 0.4)
# ---------- music bed: an epic, driving score (D minor ostinato -> silence on the ice -> D major hero) ----------
def music():
    bpm = 124; beat = 60 / bpm; out = np.zeros(N); x_all = np.arange(N) / SR

    def saw(f, n, d=0.18, g=1.0):
        x = t(n); ph = (f * x) % 1.0; return (2 * ph - 1) * np.exp(-x / d) * np.minimum(1, x / 0.004) * g
    def pad(fs, n, g=1.0):
        x = t(n); sig = sum((2 * ((f * x * (1 + 0.003 * k)) % 1.0) - 1) for k, f in enumerate(fs)) / len(fs)
        return lp(sig, 6) * np.minimum(1, x / 0.4) * np.minimum(1, (n - x) / 0.4) * g
    def timp(f=55, n=0.9, g=1.0):
        x = t(n); return np.sin(2 * np.pi * np.cumsum(f * (1 + 0.6 * np.exp(-x / 0.03))) / SR) * np.exp(-x / 0.35) * g
    def brass(fs, n, g=1.0):
        x = t(n); sig = sum(np.sign(np.sin(2 * np.pi * f * x)) * 0.5 + np.sin(2 * np.pi * f * x) for f in fs) / len(fs)
        return lp(sig, 5) * np.minimum(1, x / 0.08) * np.exp(-x / (n * 0.8)) * g
    def put(sig, at, g=1.0):
        o = int(at * SR); e = min(N, o + len(sig))
        if o < N and e > o: out[o:e] += sig[:e - o] * g

    D_MIN = [73.4, 110.0, 146.8, 174.6]; BB = [58.3, 87.3, 116.5, 146.8]; C = [65.4, 98.0, 130.8, 164.8]; A_ = [55.0, 82.4, 110.0, 138.6]
    prog = [D_MIN, BB, C, A_]
    D_MAJ = [146.8, 185.0, 220.0, 293.7]; G_MAJ = [196.0, 246.9, 293.7, 392.0]; A_MAJ = [220.0, 277.2, 329.6, 440.0]
    hero = [D_MAJ, G_MAJ, A_MAJ, D_MAJ]
    drop_a, drop_b = KW["gone"] + 0.1, KW["shore"] - 0.08
    sad_a, sad_b = SCENES[16] - 0.1, SCENES[18] - 0.1
    tt = 0.0; step = 0
    while tt < TOTAL + 1:
        bar = step // 8; ch = prog[bar % 4]
        in_drop = drop_a <= tt < drop_b; heroic = drop_b <= tt < sad_a or tt >= sad_b; sad = sad_a <= tt < sad_b
        if not in_drop:
            intense = 1.4 if SCENES[9] <= tt < drop_a else 1.0
            if heroic:
                hc = hero[bar % 4]
                put(saw(hc[0] / 2, beat / 2 * 0.95, 0.12, 0.5), tt)
                if step % 8 == 0: put(brass(hc, beat * 4, 0.55), tt); put(timp(55, 1.0, 0.9), tt)
                if step % 2 == 0: put(timp(73.4, 0.4, 0.35), tt)
            elif sad:
                if step % 8 == 0: put(pad([f * 2 for f in ch], beat * 4, 0.35), tt)
                if step % 2 == 0: put(saw(ch[2] * 2, 0.5, 0.12, 0.15), tt)
            else:
                note = [ch[0], ch[1], ch[2], ch[1]][step % 4]
                put(saw(note, beat / 2 * 0.9, 0.09, 0.42 * intense), tt)
                if step % 8 == 0: put(pad(ch, beat * 4, 0.3 * intense), tt); put(timp(55, 0.9, 0.7 * intense), tt)
                if intense > 1 and step % 2 == 1: put(timp(65, 0.25, 0.25), tt)
        tt += beat / 2; step += 1
    # risers into the big beats
    for a_ in (SCENES[9], drop_b, SCENES[18]):
        n = 1.6; x = t(n); rs = lp(noise(n), 3) * (x / n) ** 2 * 0.25 + np.sin(2 * np.pi * np.cumsum(200 + 600 * (x / n) ** 2) / SR) * (x / n) ** 2 * 0.08
        put(rs, a_ - n)
    g = np.ones(N)
    g *= np.clip((x_all - 0.0) / 0.3, 0, 1); g *= np.clip((TOTAL + 0.6 - x_all) / 1.2, 0, 1)
    return out * g * 0.24


MUS = music()

# ---------- voice ----------
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", voice_mp3, "-ac", "1", "-ar", str(SR), "/tmp/voice.wav"], check=True)
with wave.open("/tmp/voice.wav") as w:
    V = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
VO = np.zeros(N); VO[:min(N, len(V))] = V[:N]
# duck the music under the voice
ve = lp(np.abs(VO), int(0.12 * SR))
vv = np.clip(ve / 0.05, 0, 1)
duck = 1 - 0.45 * vv
mixed = VO * 1.0 + SFX * 0.5 * (1 - 0.3 * vv) + BED * 0.55 * (1 - 0.75 * vv) + MUS * duck
mixed = mixed[: int((TOTAL + 0.5) * SR)]
mixed = np.tanh(mixed * 1.1) / np.tanh(1.1)
mixed *= 0.95 / max(1e-6, np.max(np.abs(mixed)))
with wave.open("/tmp/mix.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mixed * 32767).astype(np.int16).tobytes())

# ---------- captions (ASS): one big word at a time, lower centre, key words in yellow with a pop ----------
words = json.load(open(words_json))
KEY = {"germs", "worked", "stress", "spicy", "acid", "barry", "hundred", "100", "corkscrew", "laughed", "nothing", "slow", "pigs", "fine", "opinion", "drank", "throwing", "breath", "terrible", "lost", "splinter", "bandage", "germ", "antibiotics", "healed", "pills", "laughing", "nobel", "prize"}


def ts(s):
    s = max(0, s); return f"{int(s // 3600)}:{int(s % 3600 // 60):02d}:{s % 60:05.2f}"


# merge "forty" + "-seven"
merged = []
for w, a, b in words:
    if merged and w.startswith("-"):
        merged[-1][0] += w; merged[-1][2] = b
    else:
        merged.append([w, a, b])
ass = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "", "[V4+ Styles]",
       "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
       "Style: W,Montserrat ExtraBold,112,&H00FFFFFF,&H00FFFFFF,&H00141414,&H90000000,1,0,0,0,100,100,1,0,1,8,3,2,70,70,520,1",
       "Style: M,Montserrat ExtraBold,30,&H70FFFFFF,&H70FFFFFF,&H70000000,&H00000000,1,0,0,0,100,100,1,0,1,2,0,3,40,40,40,1",
       "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
# Ricks-style captions: 1-2 words at a time, plain bold white, thick dark outline (break chunks at punctuation)
chunks, cur = [], []
for w, a, b in merged:
    cur.append((w, a, b))
    if len(cur) == 2 or re.search(r'[.,!?…"]$', w) or len(re.sub(r"[^A-Za-z]", "", w)) > 9:
        chunks.append(cur); cur = []
if cur: chunks.append(cur)
for i, ch in enumerate(chunks):
    a = ch[0][1]; end = chunks[i + 1][0][1] if i + 1 < len(chunks) else ch[-1][2] + 0.5
    end = min(end, ch[-1][2] + 0.45)
    text = " ".join(re.sub(r'^[".…]+|[".,!?…]+$', "", w).strip().upper() for w, _, _ in ch).strip()
    if not text: continue
    ass.append(f"Dialogue: 0,{ts(a - 0.04)},{ts(end - 0.04)},W,,0,0,0,,{{\\fscx104\\fscy104\\t(0,60,\\fscx100\\fscy100)}}{text}")
ass.append(f"Dialogue: 0,{ts(0)},{ts(TOTAL + 0.5)},M,,0,0,0,,narravix69")
open("/tmp/caps.ass", "w").write("\n".join(ass) + "\n")

subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-i", "/tmp/mix.wav", "-vf", "unsharp=5:5:0.6:5:5:0.0,eq=contrast=1.05:saturation=1.06:gamma=0.98,colorbalance=rm=0.02:bm=-0.015:rh=0.01,vignette=angle=PI/7,noise=alls=2:allf=t,ass=/tmp/caps.ass",
                "-map", "0:v", "-map", "1:a", "-c:v", "libx264", "-preset", "veryfast", "-crf", "21", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out_mp4], check=True)
print("wrote", out_mp4)
