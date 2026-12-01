"""Final mix for "The Man Who Sold the Eiffel Tower (Twice)": am_puck voice + synthesized SFX on every action + a sneaky-playful music bed,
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


# whoosh on every location change; a big whip + hit on frame 0 so the very first second grabs
for s_ in SCENES[1:]:
    add(whoosh(0.3), s_ - 0.12, 0.35)
add(whoosh(0.5), 0.0, 0.9); add(hit(1.2), 0.85, 0.5)
add(sparkle(), KW["again"] - 0.05, 0.6); add(boing(240, 380, 0.3), KW["again"] + 0.1, 0.35)
add(click(0.03, 3000), KW["lustig"] + 0.05, 0.5); add(sparkle(), KW["lustig"] + 0.1, 0.4)
add(click(0.05, 900), KW["newspaper"], 0.5); add(sting(), KW["rusting"] - 0.3, 0.6); add(sparkle(), KW["fortune"], 0.5)
for k in range(5): add(click(0.05, 500), KW["printed"] + k * 0.24, 0.8)      # stamp, stamp, stamp
add(whoosh(0.4), KW["rented"] - 0.1, 0.6); add(applause(1.0), KW["suite"], 0.25)
for k in range(3): add(click(0.04, 700), KW["invited"] + k * 0.3, 0.5)      # door knocks / footsteps
add(gasp(0.6, 1.0), KW["anyone"] - 0.1, 0.9); add(gasp(0.5, 1.2), KW["anyone"] + 0.1, 0.6)
add(sparkle(), KW["poisson"], 0.6); add(boing(300, 520, 0.4), KW["badly"], 0.4)
add(womp(), KW["sure"] + 0.1, 0.7)
add(sparkle(), KW["genius"], 0.6)
add(sting(), KW["bribe"] - 0.35, 0.7)
add(click(0.05, 1200), KW["took"] + 0.05, 0.6)
add(boing(420, 300, 0.25), KW["never"] - 0.05, 0.35)
add(sparkle(), KW["real"], 0.5)
add(click(0.04, 2000), KW["paid"], 0.5); add(click(0.04, 2400), KW["paid2"], 0.5)
add(whistle(0.6), KW["train"] - 0.2, 0.5); add(sparkle(), KW["cash"] - 0.05, 0.7)
add(womp(), KW["embarrassed"] - 0.1, 0.7); add(crickets(0.8), KW["police"] + 0.2, 0.7)
add(sparkle(), KW["sold2"], 0.5)
add(hit(1.0), KW["police2"] - 0.02, 0.5); add(whistle(0.6), KW["straight"], 0.7)
add(hit(1.0), SCENES[18] + 0.05, 0.5); add(whoosh(0.4), SCENES[18] + 0.05, 0.7); add(crickets(0.8), KW["gone"] + 0.2, 0.8)
add(sparkle(), KW["right"], 0.5)
add(boing(500, 260, 0.45), KW["fish"] - 0.15, 0.5)
add(whoosh(0.6), KW["took2"] + 0.05, 1.0); add(hit(1.4), KW["took2"] + 0.08, 0.7); add(boing(200, 900, 0.5), KW["took2"] + 0.1, 0.5)
# ---------- music bed: sneaky, playful pizzicato + marimba, 104 bpm ----------
def music():
    bpm = 104; beat = 60 / bpm; out = np.zeros(N)

    def pluck(f, n=0.35, g=1.0):
        x = t(n); return (np.sin(2 * np.pi * f * x) + 0.4 * np.sin(4 * np.pi * f * x)) * np.exp(-x / 0.09) * g

    def mar(f, n=0.5, g=1.0):
        x = t(n); return (np.sin(2 * np.pi * f * x) + 0.25 * np.sin(2 * np.pi * 4 * f * x) * np.exp(-x / 0.02)) * np.exp(-x / 0.2) * g

    def put(sig, at):
        o = int(at * SR); e = min(N, o + len(sig))
        if o < N: out[o:e] += sig[:e - o]
    # sneaky minor walking bass (D minor), tiptoe on beats
    bass = [65.4, 0, 82.4, 0, 98.0, 0, 82.4, 73.4, 87.3, 0, 110.0, 0, 98.0, 0, 82.4, 73.4]
    mel = [523, 0, 659, 0, 0, 784, 0, 659, 0, 0, 698, 0, 659, 0, 0, 0, 523, 0, 659, 0, 880, 0, 784, 0, 698, 0, 659, 0, 587, 0, 0, 0]
    i = 0; tt = 0.0
    while tt < TOTAL + 1:
        b = bass[i % len(bass)]
        if b: put(pluck(b, 0.4, 0.9), tt)
        m = mel[i % len(mel)]
        if m and (i // 32) % 2 == 0: put(mar(m, 0.45, 0.35), tt)
        if m and (i // 32) % 2 == 1: put(mar(m * 1.5, 0.45, 0.25), tt)
        if i % 4 == 2: put(lp(noise(0.03), 1) * np.exp(-t(0.03) / 0.008) * 0.15, tt)  # light tick
        i += 1; tt += beat / 2
    # drop out for the reveal beats, come back bigger after "owner"
    x = np.arange(N) / SR
    g = np.ones(N)
    for a, b in ((SCENES[11] - 0.2, SCENES[11] + 1.1), (KW["sure"] - 0.2, KW["sure"] + 0.6), (SCENES[18] - 0.1, SCENES[18] + 0.9)):
        g *= 1 - 0.85 * np.clip(np.minimum((x - a) / 0.15, (b - x) / 0.3), 0, 1)
    g *= np.clip((TOTAL + 0.6 - x) / 1.2, 0, 1)
    return out * g * 0.2


MUS = music()

# ---------- voice ----------
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", voice_mp3, "-ac", "1", "-ar", str(SR), "/tmp/voice.wav"], check=True)
with wave.open("/tmp/voice.wav") as w:
    V = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
VO = np.zeros(N); VO[:min(N, len(V))] = V[:N]
# duck the music under the voice
ve = lp(np.abs(VO), int(0.12 * SR))
duck = 1 - 0.55 * np.clip(ve / 0.05, 0, 1)
mixed = VO * 1.0 + SFX * 0.55 + MUS * duck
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
