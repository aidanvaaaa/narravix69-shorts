"""Append a per-frame MOUTH track (open '1' / closed '0') to gtime.ts for the quoted lines, from the final narration audio.
usage: python3 -I lipsync.py voice.wav words.json gtime.ts"""
import json, re, subprocess, sys, wave
import numpy as np

wav, wj, ts = sys.argv[1:4]
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-ac", "1", "-ar", "48000", "/tmp/ls.wav"], check=True)
with wave.open("/tmp/ls.wav") as w:
    A = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
SR, FPS = 48000, 30
src = open(ts).read(); total = float(re.search(r"TOTAL_S = ([\d.]+)", src).group(1)); N = int(np.ceil(total * FPS))
words = json.load(open(wj)); low = [re.sub(r"[^a-z]", "", w[0].lower()) for w in words]


def span(start_word, end_word, after=0):
    i = next(k for k in range(after, len(low)) if low[k] == start_word)
    j = next(k for k in range(i, len(low)) if low[k] == end_word)
    return words[i][1], words[j][2], j


s1, e1, j = span("germs", "barry", next(k for k, w in enumerate(low) if w == "laughed"))
s2, e2, _ = span("maybe", "opinion", j)
env = np.array([np.sqrt(np.mean(A[int(f / FPS * SR): int((f + 1) / FPS * SR)] ** 2) + 1e-12) for f in range(N)])
ref = np.percentile(env[env > 0.005], 70) if np.any(env > 0.005) else 0.05
m = ["0"] * N
for a, b in ((s1, e1), (s2, e2)):
    for f in range(int(a * FPS), min(N, int(b * FPS) + 1)):
        m[f] = "1" if env[f] > ref * 0.55 else "0"
# never hold a mouth state for just one frame (looks like flicker)
for f in range(1, N - 1):
    if m[f - 1] == m[f + 1] != m[f]:
        m[f] = m[f - 1]
src = re.sub(r"\nexport const MOUTH = .*", "", src) + f'export const MOUTH = "{"".join(m)}";\nexport const QUOTES = [[{s1:.3f}, {e1:.3f}], [{s2:.3f}, {e2:.3f}]];\n'
open(ts, "w").write(src)
print("quote 1", round(s1, 2), round(e1, 2), "quote 2", round(s2, 2), round(e2, 2), "open frames", m.count("1"))
