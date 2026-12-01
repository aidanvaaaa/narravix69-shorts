"""Make the narration flow: shorten dead air between words (keeping short breaths on the dramatic beats),
lift the tempo a touch (pitch kept), clean polish. Writes the new audio + remapped word timings.
usage: python3 -I smooth_voice.py in.mp3 words.json out.wav out_words.json"""
import json, subprocess, sys, wave
import numpy as np

src, wj, out_wav, out_words = sys.argv[1:5]
SR = 48000
import os
TEMPO = float(os.environ.get('TEMPO', '1.0'))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ac", "1", "-ar", str(SR), "/tmp/v_in.wav"], check=True)
with wave.open("/tmp/v_in.wav") as w:
    A = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
words = json.load(open(wj))

# target gap after a word (seconds of silence kept)
BEATS = {"worked.": 0.3, "laughed.": 0.22, "nothing.": 0.26, "slow.": 0.22, "fine.": 0.26, "broth": 0.34, "it.": 0.3, "terrible.": 0.2, "germ,": 0.24, "laughing.": 0.36, "prize": 0.34, "purpose,": 0.16}


def target(w, nxt):
    lw = w.lower()
    if lw in BEATS:
        return BEATS[lw]
    if nxt.startswith('"...'):
        return 0.24
    if lw.endswith((".", "?", "!")):
        return 0.17
    if lw.endswith(","):
        return 0.09
    return None  # inside a phrase: leave it alone


# find real silences in the audio (20 ms RMS below -40 dBFS), then shorten each to the target for that word boundary
n = int(0.02 * SR)
env = np.sqrt(np.convolve(A ** 2, np.ones(n) / n, mode="same"))
quiet = env < 0.01
runs, i = [], 0
while i < len(quiet):
    if quiet[i]:
        j = i
        while j < len(quiet) and quiet[j]:
            j += 1
        if (j - i) / SR > 0.12:
            runs.append((i / SR, j / SR))
        i = j
    else:
        i += 1
cuts = []
for rs, re_ in runs:
    mid = (rs + re_) / 2
    # the word boundary this silence belongs to: last word starting before it, next word starting after it
    k = max((idx for idx, w in enumerate(words) if w[1] < mid), default=None)
    if k is None or k + 1 >= len(words):
        continue
    tg = target(words[k][0], words[k + 1][0])
    if tg is None:
        tg = 0.07
    L = re_ - rs
    if L > tg + 0.03:
        cs = rs + tg * 0.5
        cuts.append((cs, cs + (L - tg)))
XF = int(0.012 * SR)
out, pos, removed = [], 0, []
for cs, ce in cuts:
    s0, s1 = int(cs * SR), int(ce * SR)
    out.append(A[pos:s0])
    pos = s1
    removed.append((cs, ce))
out.append(A[pos:])
# join with short crossfades
y = out[0]
for p in out[1:]:
    if len(y) > XF and len(p) > XF:
        r = np.linspace(0, 1, XF)
        y = np.concatenate([y[:-XF], y[-XF:] * (1 - r) + p[:XF] * r, p[XF:]])
    else:
        y = np.concatenate([y, p])


def remap(t):
    sh = 0.0
    for cs, ce in removed:
        if t >= ce:
            sh += ce - cs
        elif t > cs:
            sh += t - cs
    return (t - sh - 0.012 * sum(1 for cs, ce in removed if t >= ce)) / TEMPO


with wave.open("/tmp/v_cut.wav", "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes())
POL = (f"atempo={TEMPO},highpass=f=80,equalizer=f=220:t=q:w=1.2:g=1.5,equalizer=f=3200:t=q:w=1.4:g=1.8,"
       "equalizer=f=7200:t=q:w=2:g=-2.5,acompressor=threshold=-22dB:ratio=2.2:attack=12:release=180:makeup=2,"
       "loudnorm=I=-16:TP=-1.5:LRA=7")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/v_cut.wav", "-af", POL, "-ar", str(SR), out_wav], check=True)
nw = [[w, round(remap(a), 3), round(remap(b), 3)] for w, a, b in words]
json.dump(nw, open(out_words, "w"))
print(f"cuts: {len(removed)}  removed {sum(ce - cs for cs, ce in removed):.2f}s  new length ~{nw[-1][2]:.2f}s (was {words[-1][2]:.2f}s)")
