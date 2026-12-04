"""Final mix for "The Dancing Plague of 1518" (adapted from the Mother's Last Text / Mansa mix) (Sichuan 2008): the user's ElevenLabs voice + synthesized SFX on the
key actions + an original sad piano/strings score ducked under the voice, Ricks-style captions (1-2 words at a time)
and a small narravix69 watermark.
usage: python3 -I dance_mix.py video.mp4 voice.mp3 words.json wtime.ts out.mp4 [--no-music]"""
import json, re, subprocess, sys, wave
import numpy as np

video, voice_mp3, words_json, time_ts, out_mp4 = sys.argv[1:6]
NO_MUSIC = "--no-music" in sys.argv
AMB_G = next((float(a.split("=")[1]) for a in sys.argv if a.startswith("--amb=")), 1.0)  # ambience (wind / rain) level
SR = 48000
rng = np.random.default_rng(311)

src = open(time_ts).read()
TOTAL = float(re.search(r"TOTAL_S = ([\d.]+)", src).group(1))
SC = json.loads(re.search(r"SCENES = (\[.*?\])", src).group(1))
KW = json.loads(re.search(r"KW = (\{.*?\})", src).group(1))
N = int((TOTAL + 0.6) * SR)


def tt(n): return np.arange(int(n * SR)) / SR
def noise(n): return rng.standard_normal(int(n * SR))
def lp(x, k): return x if k <= 1 else np.convolve(x, np.ones(k) / k, mode="same")
from scipy.signal import lfilter
def onepole(x, a):  # smooth low-pass (a close to 1 = darker)
    return lfilter([1 - a], [1, -a], x)
def fade(x, a=0.01, r=0.05):
    n = len(x); e = np.ones(n); ka = max(1, int(a * SR)); kr = max(1, int(r * SR))
    e[:ka] = np.linspace(0, 1, ka); e[-kr:] *= np.linspace(1, 0, kr); return x * e


SFX = np.zeros(N); AMB = np.zeros(N)
def add(buf, sig, at, g=1.0):
    i = int(max(0, at) * SR); j = min(N, i + len(sig))
    if j > i: buf[i:j] += sig[: j - i] * g

# ---------- sound effects ----------
def beep(f=1000, n=0.12): x = tt(n); return fade(np.sin(2 * np.pi * f * x) * 0.5, 0.005, 0.03)
def flat(n=2.0): x = tt(n); return fade(np.sin(2 * np.pi * 1000 * x) * 0.32, 0.005, 0.6)
def thud(n=0.5): x = tt(n); f = 80 * np.exp(-x / 0.08) + 42; return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / 0.12) + lp(noise(n), 30) * np.exp(-x / 0.05) * 0.6
def click(n=0.06): x = tt(n); return (np.sin(2 * np.pi * 1800 * x) * 0.5 + noise(n) * 0.5) * np.exp(-x / 0.008)
def clunk():
    out = np.zeros(int(0.3 * SR)); c = click(0.08) * 0.8; out[:len(c)] += c; th = thud(0.25) * 0.4; i = int(0.05 * SR); out[i:i + len(th)] += th[: len(out) - i]; return out
def wind(n, g=1.0):
    s = noise(n); w = onepole(s, 0.985); x = tt(n); mod = 0.6 + 0.4 * np.sin(2 * np.pi * x / 3.7) * np.sin(2 * np.pi * x / 1.9 + 1)
    return fade(w * mod * 6 * g, 0.4, 0.4)
def rumble(n, g=1.0):
    s = noise(n); r = onepole(onepole(s, 0.995), 0.99) * 40; x = tt(n)
    rattle = (noise(n) - lp(noise(n), 4)) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 11 * x))) * 0.08
    return fade((r + rattle) * g, 0.08, 0.5)
def roar(n, g=1.0):
    s = noise(n); x = tt(n); r = onepole(s, 0.97) * 3 * (x / n) ** 1.5 + onepole(s, 0.993) * 18 * (x / n) ** 2
    return fade(r * g, 0.2, 0.05)
def crash(n=2.5):
    s = noise(n); x = tt(n); return (onepole(s, 0.9) * 2 + onepole(s, 0.995) * 25) * np.exp(-x / 0.9) * 0.6
def rain(n, g=1.0):
    s = noise(n); hi = s - lp(s, 3); drops = np.zeros(int(n * SR))
    for k in range(int(n * 40)): i = rng.integers(0, len(drops) - 400); drops[i:i + 400] += np.exp(-np.arange(400) / 60) * rng.uniform(0.1, 0.4) * rng.choice([-1, 1])
    return fade((lp(hi, 2) * 0.12 + drops * 0.3 + onepole(s, 0.95) * 0.4) * g, 0.3, 0.3)
def creak(n=0.8):
    x = tt(n); f = 180 + 60 * np.sin(2 * np.pi * 2.5 * x); saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    return fade(lp(saw, 6) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * x)) * 0.25, 0.05, 0.2)
def chime(f=1568, n=1.6): x = tt(n); return (np.sin(2 * np.pi * f * x) + 0.4 * np.sin(2 * np.pi * f * 2.01 * x)) * np.exp(-x / 0.5) * 0.25
def birds(n):
    out = np.zeros(int(n * SR))
    for k in range(int(n * 1.6)):
        d = 0.09 + rng.uniform(0, 0.08); x = tt(d); f = rng.uniform(2800, 4200) + 900 * np.sin(2 * np.pi * rng.uniform(8, 18) * x)
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * x / d) * 0.1; i = rng.integers(0, len(out) - len(s)); out[i:i + len(s)] += s
    return out
def heartbeat():
    out = np.zeros(int(0.9 * SR)); b = thud(0.2) * 0.7; out[:len(b)] += b; out[int(0.22 * SR):int(0.22 * SR) + len(b)] += b * 0.6; return out
def shatter(n=0.7): x = tt(n); s = noise(n); return (s - lp(s, 2)) * np.exp(-x / 0.12) * 0.6
def whoosh(n=0.6, g=1.0): x = tt(n); s = noise(n); return lp(s, 5) * np.sin(np.pi * x / n) ** 2 * 0.6 * g

def crinkle(n=0.5):
    out = np.zeros(int(n * SR))
    for k in range(int(n * 30)):
        i = rng.integers(0, len(out) - 800); out[i:i + 800] += (noise(800 / SR) - lp(noise(800 / SR), 3)) * np.exp(-np.arange(800) / 120) * rng.uniform(0.1, 0.35)
    return out
def whistle(n):
    x = tt(n); f = 1400 * (1 - 0.6 * x / n); return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.18 * (0.3 + 0.7 * x / n), 0.2, 0.02)
def drone(n):
    x = tt(n); s = sum(np.sin(2 * np.pi * f * x + k) for k, f in enumerate((62, 93, 124, 186))) * 0.06; return fade(s * (1 + 0.3 * np.sin(2 * np.pi * 7 * x)), 0.3, 0.4)
def crackle(n):
    out = np.zeros(int(n * SR))
    for k in range(int(n * 25)):
        i = rng.integers(0, len(out) - 300); out[i:i + 300] += noise(300 / SR) * np.exp(-np.arange(300) / 40) * rng.uniform(0.05, 0.3)
    return out + onepole(noise(n), 0.99) * 2
def flutter(n=0.6):
    x = tt(n); return fade(lp(noise(n), 8) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 14 * x))) * 0.25, 0.05, 0.2)
def tick(n=4.0):
    out = np.zeros(int(n * SR)); c = click(0.03) * 0.4
    for k in range(int(n)): i = int(k * SR); out[i:i + len(c)] += c
    return out
def dial():
    out = np.zeros(int(1.4 * SR)); c = click(0.02) * 0.5
    for k in range(7): i = int((0.1 + k * 0.09 + (0.4 if k > 3 else 0)) * SR); out[i:i + len(c)] += c
    return out
def door(): return thud(0.4) * 0.6 + np.concatenate([click(0.06) * 0.6, np.zeros(int(0.4 * SR) - int(0.06 * SR))])

def rattle(n):
    out = np.zeros(int(n * SR))
    for k in range(int(n * 30)):
        i = rng.integers(0, len(out) - 900); c = clink(0.04) * rng.uniform(0.1, 0.4); out[i:i + len(c)] += c
    return out
def clink(n=0.25):
    x = tt(n); return (np.sin(2 * np.pi * 2650 * x) * 0.5 + np.sin(2 * np.pi * 4100 * x) * 0.3 + noise(n) * 0.25 * np.exp(-x / 0.004)) * np.exp(-x / 0.05)
def collapse(n=2.5):
    x = tt(n); s = noise(n); return (onepole(s, 0.95) * 4 + onepole(s, 0.995) * 25) * np.exp(-x / 0.8) * 0.5 + crackle(n) * 0.4 * np.exp(-x / 1.0)
def shovel():
    x = tt(0.35); out = lp(noise(0.35), 3) * np.exp(-x / 0.08) * 0.4; c = click(0.03) * 0.3; out[:len(c)] += c; return out
def phone_beep(): x = tt(0.18); return fade(np.sin(2 * np.pi * 1760 * x) * 0.25, 0.005, 0.05)
def type_tick(): x = tt(0.04); return np.sin(2 * np.pi * 3000 * x) * np.exp(-x / 0.006) * 0.25
def baby_coo(n=0.6):
    x = tt(n); f = 520 + 120 * np.sin(2 * np.pi * 2.2 * x); return fade(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.08 * np.sin(np.pi * x / n), 0.05, 0.2)

def jingle(n=0.9, k=9):   # a handful of gold coins: bright metallic pings with a soft rattle
    x = tt(n); out = np.zeros(len(x))
    for i in range(k):
        t0 = rng.uniform(0, n * 0.55); f = rng.uniform(2400, 4600); y = tt(n - t0)
        ping = (np.sin(2 * np.pi * f * y) + 0.5 * np.sin(2 * np.pi * f * 2.71 * y)) * np.exp(-y / rng.uniform(0.05, 0.14)) * rng.uniform(0.25, 0.5)
        s0 = int(t0 * SR); out[s0:s0 + len(ping)] += ping[: len(out) - s0]
    return out * 0.6
def camel_grunt(n=0.7): x = tt(n); f = 95 + 30 * np.sin(2 * np.pi * 3 * x); return (np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + lp(noise(n), 6) * 0.4) * np.sin(np.pi * x / n) ** 2 * 0.5
def crowd(n, g=1.0):   # distant murmur of many voices
    x = tt(n); s = lp(noise(n), 18); m = lp(np.abs(noise(n)), 2000); return s * (0.6 + m * 2.5) * 0.35 * g
def scale_clank(): c = clink(0.35) * 1.2; k = click(0.06) * 0.4; c[: len(k)] += k; return c
def gavel(): return thud(0.35) * 0.7

def stomps(n, bpm=150, g=1.0, swing=0.0):   # many feet on cobbles, slightly loose
    out = np.zeros(int(n * SR)); beat = 60 / bpm; t = 0.0; k = 0
    while t < n - 0.25:
        for j in range(3):
            d = t + rng.uniform(-0.03, 0.03); i = int(max(0, d) * SR); s = thud(0.16) * rng.uniform(0.3, 0.6); c = click(0.02) * 0.15; s[:len(c)] += c
            out[i:i + len(s)] += s[: len(out) - i]
        t += beat * (1 + (swing if k % 2 else -swing)); k += 1
    return fade(out * g, 0.2, 0.3)
def clop(n, rate=3.2):
    out = np.zeros(int(n * SR)); t = 0.0
    while t < n - 0.1:
        for d in (0.0, 0.11):
            i = int((t + d) * SR); c = (np.sin(2 * np.pi * 900 * tt(0.05)) * 0.4 + noise(0.05) * 0.3) * np.exp(-tt(0.05) / 0.01); out[i:i + len(c)] += c[: len(out) - i]
        t += 1 / rate
    return out
def bell(f=440, n=3.0): x = tt(n); return sum(np.sin(2 * np.pi * f * h * x) * a for h, a in ((1, 1), (2.0, 0.5), (2.76, 0.4), (5.4, 0.15))) * np.exp(-x / 1.1) * 0.25
def hammer(): return click(0.05) * 0.9
def crickets(n):
    out = np.zeros(int(n * SR)); x = tt(n)
    for f, r in ((4300, 3.1), (4700, 2.6)): out += np.sin(2 * np.pi * f * x) * (np.sin(2 * np.pi * r * x) > 0.6) * (np.sin(2 * np.pi * 40 * x) > 0) * 0.03
    return fade(out, 0.3, 0.3)
def gasp(n=0.5): x = tt(n); return lp(noise(n), 4) * np.sin(np.pi * x / n) ** 2 * 0.35
def band(n, tempo=1.0):  # the hired musicians: a shawm-like pipe tune over a frame drum, getting faster
    out = np.zeros(int(n * SR)); beat = 60 / 132 / tempo; tune = [587, 659, 740, 659, 587, 494, 440, 494, 587, 659, 740, 880, 740, 659, 587, 587]
    t = 0.0; k = 0
    while t < n - beat:
        f = tune[k % len(tune)]; d = beat * 0.9; x = tt(d); ph = 2 * np.pi * np.cumsum(f * (1 + 0.006 * np.sin(2 * np.pi * 6 * x))) / SR
        s = (np.sign(np.sin(ph)) * 0.25 + np.sin(ph * 2) * 0.2 + np.sin(ph * 3) * 0.1) * fade(np.ones(len(x)), 0.01, 0.04) * 0.25
        i = int(t * SR); out[i:i + len(s)] += onepole(s, 0.6)[: len(out) - i]
        if k % 2 == 0: dr = thud(0.18) * 0.5; out[i:i + len(dr)] += dr[: len(out) - i]
        else: tp = (noise(0.06) - lp(noise(0.06), 3)) * np.exp(-tt(0.06) / 0.012) * 0.25; out[i:i + len(tp)] += tp[: len(out) - i]
        t += beat; k += 1
    return fade(out, 0.05, 0.1)

# ambience: market square murmur + birds, the time-lapse night (crickets), mountain wind + birds, dusk crickets
for s0, s1, kind in ((0.0, SC[14], "town"), (SC[14], SC[17], "mtn"), (SC[17], SC[19], "dusk"), (SC[19], TOTAL + 0.6, "town")):
    n = s1 - s0
    if kind == "town": add(AMB, crowd(n, 0.8), s0); add(AMB, birds(n), s0, 0.8); add(AMB, wind(n, 0.08), s0)
    if kind == "mtn": add(AMB, wind(n, 0.4), s0); add(AMB, birds(n), s0)
    if kind == "dusk": add(AMB, crickets(n), s0); add(AMB, wind(n, 0.15), s0)
add(AMB, crickets(SC[5] - SC[4]), SC[4], 0.8)
# dancing feet: the hook, Troffea alone, the crowd growing, the frenzy, the loop
add(SFX, stomps(SC[1] - 0.1, 150, 1.0), 0.0, 0.9)
add(SFX, thud(0.5), KW["stop"], 0.5)
add(SFX, door(), KW["steps"] - 0.25, 0.5)
add(SFX, stomps(SC[5] - KW["dance"], 120, 0.5), KW["dance"], 0.6)
add(SFX, whoosh(0.6), SC[4] + 0.2, 0.3); add(SFX, whoosh(0.6), SC[5] - 0.8, 0.3)
add(SFX, stomps(SC[7] - SC[5], 140, 1.0), SC[5], 0.8); add(SFX, crowd(SC[7] - SC[5], 1.0), SC[5], 0.5)
add(SFX, whoosh(0.8), KW["hundreds"] - 0.3, 0.4)
add(SFX, stomps(SC[9] - SC[7], 150, 1.0), SC[7], 0.9)
add(SFX, whoosh(0.4), KW["shoes"] - 0.05, 0.4); add(SFX, thud(0.3), KW["shoes"] + 0.45, 0.35)
add(SFX, gasp(0.6), KW["beg"], 0.5); add(SFX, thud(0.5), KW["stop2"], 0.45)
add(SFX, stomps(SC[11] - SC[9], 120, 0.4), SC[9], 0.4)
add(SFX, chime(988, 1.0), KW["hot"], 0.25); add(SFX, chime(1318, 1.4), KW["more"], 0.3)
add(SFX, creak(0.9), KW["open"] - 0.05, 0.6); add(SFX, door(), KW["open"] + 0.6, 0.4)
for k in range(6): add(SFX, hammer(), KW["stage"] - 0.35 + k * 0.13, 0.5)
add(SFX, thud(0.4), KW["stage"] + 0.15, 0.4)
add(SFX, band(KW["bans"] - KW["musicians"] + 0.05, 1.0), KW["musicians"], 0.55)
add(SFX, band(KW["bans"] - SC[12], 1.25), SC[12], 0.25)
add(SFX, stomps(KW["bans"] - SC[11], 170, 0.8), SC[11], 0.6)
add(SFX, thud(0.5), KW["worse"], 0.4)
for k in range(3): add(SFX, thud(0.4), KW["collapsed"] + k * 0.09, 0.45)
add(SFX, crinkle(0.5), SC[13], 0.5); add(SFX, gavel(), KW["bans"], 0.6)
add(SFX, rumble(SC[15] - SC[14], 0.35), SC[14], 0.8); add(SFX, clop(SC[15] - SC[14]), SC[14], 0.5)
add(SFX, bell(440, 3.0), KW["shrine"], 0.5)
add(SFX, jingle(0.9, 8) * 0.6, KW["red"], 0.4); add(SFX, chime(1568, 1.6), KW["red"], 0.4)
add(SFX, chime(1046, 2.2), KW["prayed"] + 0.1, 0.25)
add(SFX, stomps(KW["stops"] - SC[16], 90, 0.3), SC[16], 0.4); add(SFX, chime(784, 2.4), KW["stops"] + 0.05, 0.3)
add(SFX, whoosh(0.6), SC[17] + 0.05, 0.3)
add(SFX, chime(659, 1.2), KW["panic"], 0.2); add(SFX, chime(587, 1.2), KW["famine"], 0.2); add(SFX, chime(523, 1.4), KW["moldy"], 0.3)
add(SFX, stomps(TOTAL - SC[19], 150, 0.8), SC[19], 0.8); add(SFX, whoosh(1.0), KW["y1518"] - 0.4, 0.4)


# ---------- original score: slow piano over warm strings, Am - F - C - G (66 bpm) ----------
def music():
    out = np.zeros(N); beat = 60 / 66
    def piano(f, n, g=1.0):
        x = tt(n); s = sum(np.sin(2 * np.pi * f * h * x) / h ** 1.6 for h in (1, 2, 3, 4)) * np.exp(-x / (0.9 + 200 / f))
        return fade(s * 0.22 * g, 0.004, 0.2)
    def strings(fs, n, g=1.0):
        x = tt(n); s = np.zeros(len(x))
        for f in fs:
            for d in (-0.15, 0.0, 0.17):
                ph = 2 * np.pi * (f * (1 + d / 100)) * x; s += 2 * ((ph / (2 * np.pi)) % 1) - 1
        s = onepole(s, 0.96) * 0.05 * g * (1 + 0.05 * np.sin(2 * np.pi * 5 * x))
        return fade(s, 0.9, 0.9)
    def put(sig, at, g=1.0):
        i = int(at * SR); j = min(N, i + len(sig))
        if j > i: out[i:j] += sig[: j - i] * g
    A3, C4, D4, E4, F3, G3, A4, B4, C5, D5, E5, G4, F4 = 220, 261.6, 293.7, 329.6, 174.6, 196, 440, 493.9, 523.3, 587.3, 659.3, 392, 349.2
    chords = [([A3, C4, E4], [110, 55]), ([F3, A3, C4], [87.3, 43.7]), ([C4, E4, G4], [130.8, 65.4]), ([G3, B4 / 2, D4], [98, 49])]
    melody = [E5, D5, C5, None, C5, B4, A4, None, A4, G4, E4, None, D5, C5, B4, None]
    def level(t):  # the score's arc follows the story
        if t < SC[1]: return 0.75
        if t < SC[9]: return 0.6
        if t < SC[11]: return 0.45
        if t < SC[13]: return 0.25          # under the quake + wave
        if t < SC[17]: return 0.7           # grief: Moms. Dads. Kids.
        if t < SC[18]: return 0.35          # "No goodbyes": almost nothing
        if t < SC[23]: return 0.8
        return 1.0                          # the words, thirty thousand, the ending
    t = 0.0; bar = 0
    while t < TOTAL + 0.5:
        ch, bass = chords[bar % 4]; g = level(t)
        put(strings(ch, beat * 4 + 1.2, 1.0 + 0.6 * (g > 0.9)), t, g)
        put(piano(bass[0], beat * 4, 0.8), t, g)
        for k in range(4):  # gentle broken chord
            put(piano(ch[[0, 1, 2, 1][k]] * 2, beat * 2, 0.45), t + k * beat, g)
        if t > SC[1] - 0.5 and not (SC[11] <= t < SC[13]) and not (SC[17] <= t < SC[18]):
            for k in range(2):
                m = melody[(bar * 2 + k) % len(melody)]
                if m: put(piano(m, beat * 2.5, 0.7 + 0.4 * (g > 0.9)), t + k * beat * 2, g)
        t += beat * 4; bar += 1
    # a low swell under the wave, a soft cymbal-like rise into the ending
    put(strings([55, 82.4], SC[13] - SC[11] + 1, 2.2), SC[11], 0.9)
    return out


MUS = np.zeros(N) if NO_MUSIC else music()

# ---------- voice ----------
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", voice_mp3, "-ac", "1", "-ar", str(SR), "-af", "highpass=f=70", "/tmp/d_voice.wav"], check=True)
with wave.open("/tmp/d_voice.wav") as w:
    V = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
VO = np.zeros(N); VO[:min(N, len(V))] = V[:N]
VO *= 0.5 / max(1e-6, np.percentile(np.abs(VO), 99.5))
ve = lp(np.abs(VO), int(0.15 * SR)); vv = np.clip(ve / 0.04, 0, 1)
# keep the voice clean: effects + beds step well back whenever he is talking; no saturation on the voice
bg = SFX * 0.55 * (1 - 0.65 * vv) + AMB * 0.35 * AMB_G * (1 - 0.6 * vv) + MUS * 0.9 * (1 - 0.5 * vv)
lim = 0.45 / max(0.45, np.max(np.abs(lp(np.abs(bg), int(0.02 * SR)))))  # cap the loudest effect hits
mixed = VO + bg * lim
mixed *= 0.94 / max(1e-6, np.max(np.abs(mixed)))
with wave.open("/tmp/d_mix.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mixed * 32767).astype(np.int16).tobytes())

# ---------- captions: 1-2 words at a time ----------
words = [w for w in json.load(open(words_json))]
# Whisper missed the opening line and invented a repeat around 30 s: fix both
merged = []   # Whisper splits "6,000" / "hand-carved" into pieces: glue them back
for w in words:
    if merged and (w[0].startswith(",") or w[0].startswith("-")): merged[-1] = [merged[-1][0] + w[0], merged[-1][1], w[2]]
    else: merged.append(list(w))
words = merged
for w in words:
    pass
def ts(s): s = max(0, s); return f"{int(s // 3600)}:{int(s % 3600 // 60):02d}:{s % 60:05.2f}"
ass = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "", "[V4+ Styles]",
       "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
       "Style: W,Montserrat ExtraBold,112,&H00FFFFFF,&H00FFFFFF,&H00141414,&H90000000,1,0,0,0,100,100,1,0,1,8,3,2,70,70,520,1",
       "Style: K,Montserrat ExtraBold,118,&H0070E8FF,&H0070E8FF,&H00141414,&H90000000,1,0,0,0,100,100,1,0,1,8,3,2,70,70,520,1",
       "Style: M,Montserrat ExtraBold,30,&H70FFFFFF,&H70FFFFFF,&H70000000,&H00000000,1,0,0,0,100,100,6,0,1,2,0,3,44,44,44,1",
       "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
KEY = {"1518", "CITY", "DANCING", "STOP", "STRASBOURG", "JULY", "FRAU", "TROFFEA", "DANCE", "MUSIC", "REASON", "DAYS", "DOZENS", "HUNDREDS", "SHOES", "BLEED", "HELP", "DOCTORS",
       "HOT", "BLOOD", "MORE", "STAGE", "MUSICIANS", "WORSE", "COLLAPSED", "BANS", "WAGONS", "SHRINE", "RED", "STOPS", "WHY", "PANIC", "FAMINE", "DISEASE", "MOLDY", "BREAD", "SUMMER"}
chunks, cur = [], []
for w, a, b in words:
    cur.append((w, a, b))
    if len(cur) == 2 or re.search(r'[.,!?…"]$', w) or len(re.sub(r"[^A-Za-z]", "", w)) > 8:
        chunks.append(cur); cur = []
if cur: chunks.append(cur)
for i, ch in enumerate(chunks):
    a = ch[0][1]; end = chunks[i + 1][0][1] if i + 1 < len(chunks) else ch[-1][2] + 0.5
    end = min(end, ch[-1][2] + 0.5)
    toks = [re.sub(r'^[".…]+|[".,!?…]+$', "", w).strip().upper() for w, _, _ in ch]
    text = " ".join(x for x in toks if x)
    if not text: continue
    style = "K" if any(re.sub(r"[^A-Z0-9]", "", x) in KEY for x in toks) else "W"
    ass.append(f"Dialogue: 0,{ts(a - 0.04)},{ts(end - 0.04)},{style},,0,0,0,,{{\\fscx106\\fscy106\\t(0,70,\\fscx100\\fscy100)}}{text}")
ass.append(f"Dialogue: 0,{ts(0)},{ts(TOTAL + 0.6)},M,,0,0,0,,narravix69")
open("/tmp/d_caps.ass", "w").write("\n".join(ass) + "\n")

subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-i", "/tmp/d_mix.wav", "-vf", "unsharp=5:5:0.5:5:5:0.0,eq=contrast=1.04:saturation=1.05:gamma=0.98,ass=/tmp/d_caps.ass",
                "-af", "volume=4dB,alimiter=limit=0.89:attack=4:release=120:level=false", "-map", "0:v:0", "-map", "1:a:0", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out_mp4], check=True)
print("wrote", out_mp4)
