"""Final mix for "The Phone That Calls Heaven" (the Wind Phone): the user's ElevenLabs voice + synthesized SFX on the
key actions + an original sad piano/strings score ducked under the voice, Ricks-style captions (1-2 words at a time)
and a small narravix69 watermark.
usage: python3 -I wind_mix.py video.mp4 voice.mp3 words.json wtime.ts out.mp4 [--no-music]"""
import json, re, subprocess, sys, wave
import numpy as np

video, voice_mp3, words_json, wtime_ts, out_mp4 = sys.argv[1:6]
NO_MUSIC = "--no-music" in sys.argv
AMB_G = next((float(a.split("=")[1]) for a in sys.argv if a.startswith("--amb=")), 1.0)  # ambience (wind / rain) level
SR = 48000
rng = np.random.default_rng(311)

src = open(wtime_ts).read()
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

# ambience beds per place
places = {"hill": [(SC[0], SC[1]), (SC[25], TOTAL + 0.6)], "garden": [(SC[4], SC[8 + 1]), (SC[19], SC[25])], "town": [(SC[1], SC[2]), (SC[9], SC[10])]}
for a, b in places["hill"] + places["garden"]: add(AMB, wind(b - a, 0.9), a)
for a, b in places["town"]: add(AMB, birds(b - a) + wind(b - a, 0.3), a)
add(AMB, rain(SC[18] - SC[17]), SC[17], 0.9); add(AMB, rain(SC[23] - SC[22] + 0.3), SC[22], 1.0)
add(AMB, wind(SC[14] - SC[13], 0.5), SC[13])
# hospital monitor: beeps, then the flat line
k = SC[2] + 0.15
while k < KW["cancer"] + 0.45: add(SFX, beep(), k, 0.35); k += 0.75
add(SFX, flat(1.8), KW["cancer"] + 0.5, 0.35)
add(SFX, heartbeat(), SC[3] + 0.2, 0.0)
add(SFX, whoosh(0.5), KW["booth"] - 0.5, 0.5); add(SFX, thud(0.6), KW["booth"] - 0.03, 1.0)
add(SFX, clunk(), KW["picked"] - 0.12, 0.8)
add(SFX, rumble(SC[11] - KW["earthquake"] + 0.6, 1.0), KW["earthquake"] - 0.08, 0.15)
add(SFX, thud(0.8), KW["hit"] + 0.25, 0.5); add(SFX, shatter(), KW["hit"] + 0.3, 0.35)
add(SFX, roar(SC[13] - SC[11] + 0.1, 1.0), SC[11], 0.3)
add(SFX, crash(3.0), KW["town"] + 0.1, 0.35)
for at in (KW["moms"], KW["dads"], KW["kids"]): add(SFX, heartbeat(), at - 0.05, 0.55)
add(SFX, creak(1.0), KW["opened"] - 0.3, 0.7)
add(SFX, chime(1568), KW["anyway"], 0.6); add(SFX, chime(1318), KW["grandpa"], 0.5); add(SFX, chime(1760), KW["say"], 0.6)
add(SFX, chime(1175, 2.4), KW["thousand"] - 0.2, 0.5)
add(SFX, clunk(), SC[25] + 0.1, 0.0)
add(SFX, whoosh(1.4, 0.8), SC[26] - 0.2, 0.7)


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
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", voice_mp3, "-ac", "1", "-ar", str(SR), "-af", "highpass=f=70", "/tmp/w_voice.wav"], check=True)
with wave.open("/tmp/w_voice.wav") as w:
    V = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
VO = np.zeros(N); VO[:min(N, len(V))] = V[:N]
VO *= 0.5 / max(1e-6, np.percentile(np.abs(VO), 99.5))
ve = lp(np.abs(VO), int(0.15 * SR)); vv = np.clip(ve / 0.04, 0, 1)
# keep the voice clean: effects + beds step well back whenever he is talking; no saturation on the voice
bg = SFX * 0.55 * (1 - 0.65 * vv) + AMB * 0.35 * AMB_G * (1 - 0.6 * vv) + MUS * 0.9 * (1 - 0.5 * vv)
lim = 0.45 / max(0.45, np.max(np.abs(lp(np.abs(bg), int(0.02 * SR)))))  # cap the loudest effect hits
mixed = VO + bg * lim
mixed *= 0.94 / max(1e-6, np.max(np.abs(mixed)))
with wave.open("/tmp/w_mix.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mixed * 32767).astype(np.int16).tobytes())

# ---------- captions: 1-2 words at a time ----------
words = [w for w in json.load(open(words_json))]
# Whisper missed the opening line and invented a repeat around 30 s: fix both
words = [w for w in words if abs(w[1] - 29.98) > 0.005]
opening = [["There's", 0.0, 0.3], ["a", 0.3, 0.38], ["phone", 0.38, 0.62], ["booth", 0.62, 0.86], ["in", 0.86, 0.96], ["Japan", 0.96, 1.18]]
words = opening + words
def ts(s): s = max(0, s); return f"{int(s // 3600)}:{int(s % 3600 // 60):02d}:{s % 60:05.2f}"
ass = ["[Script Info]", "ScriptType: v4.00+", "PlayResX: 1080", "PlayResY: 1920", "", "[V4+ Styles]",
       "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
       "Style: W,Montserrat ExtraBold,112,&H00FFFFFF,&H00FFFFFF,&H00141414,&H90000000,1,0,0,0,100,100,1,0,1,8,3,2,70,70,520,1",
       "Style: K,Montserrat ExtraBold,118,&H0070E8FF,&H0070E8FF,&H00141414,&H90000000,1,0,0,0,100,100,1,0,1,8,3,2,70,70,520,1",
       "Style: M,Montserrat ExtraBold,30,&H70FFFFFF,&H70FFFFFF,&H70000000,&H00000000,1,0,0,0,100,100,6,0,1,2,0,3,44,44,44,1",
       "", "[Events]", "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
KEY = {"DEAD", "CANCER", "CRAZY", "EARTHQUAKE", "TSUNAMI", "GONE", "MOMS", "DADS", "KIDS", "GOODBYES", "WIFE", "GRANDPA", "CRY", "THIRTY", "THOUSAND", "NOBODY", "JAPAN", "2010", "COUSIN"}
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
open("/tmp/w_caps.ass", "w").write("\n".join(ass) + "\n")

subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video, "-i", "/tmp/w_mix.wav", "-vf", "unsharp=5:5:0.5:5:5:0.0,eq=contrast=1.04:saturation=1.05:gamma=0.98,ass=/tmp/w_caps.ass",
                "-af", "volume=4dB,alimiter=limit=0.89:attack=4:release=120:level=false", "-map", "0:v:0", "-map", "1:a:0", "-c:v", "libx264", "-preset", "veryfast", "-crf", "20", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", out_mp4], check=True)
print("wrote", out_mp4)
