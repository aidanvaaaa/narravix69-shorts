"""Build animated/src/videos/quake/qtime.ts (The Mother's Last Text) from Whisper word timings.
usage: python3 -I build_qtime.py words.json total_seconds out.ts"""
import json, re, sys
words = json.load(open(sys.argv[1])); total = float(sys.argv[2])
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
W = [(norm(w), float(a)) for w, a, b in words]
def find(word, after):
    k = norm(word)
    for n, a in W:
        if a >= after - 1e-6 and (n == k or (len(k) >= 4 and n.startswith(k))): return a
    raise SystemExit(f"word not found: {word} after {after}")
SCENE = [("may", 7.0), ("a", 11.3), ("he", 15.5), ("it", 17.7), ("until", 19.8), ("one", 21.9), ("buildings", 25.6), ("she", 28.2), ("she", 32.0),
         ("the", 37.7), ("the", 39.8), ("still", 43.9), ("she", 49.0), ("but", 50.3), ("when", 55.7), ("on", 59.1), ("dear", 62.8), ("the", 67.3), ("because", 70.3)]
sc = [0.0]
for w, a in SCENE: sc.append(round(max(0, find(w, max(a, sc[-1] + 0.3)) - 0.04), 3))
KWL = [("baby", "baby", 0), ("collapsed", "collapsed", 0), ("message", "message", 0), ("phone", "phone", 0), ("cry", "cry", 0), ("y2008", "2008", 0), ("t228", "228", 0),
       ("mother", "mother", 11), ("boy", "boy", 14), ("months", "months", 16), ("normal", "normal", 0), ("shaking", "shaking", 0), ("earthquakes", "earthquakes", 0),
       ("mountains", "mountains", 24), ("crashing", "crashing", 0), ("run", "run", 29), ("could", "could", 31), ("dropped", "dropped", 0), ("knees", "knees", 32),
       ("wrapped", "wrapped", 33), ("blanket", "blanket", 34), ("covered", "covered", 0), ("body", "body", 36), ("walls", "walls", 0), ("fell", "fell", 38),
       ("next", "next", 0), ("rubble", "rubble", 0), ("found", "found", 42.5), ("knees2", "knees", 44), ("hands", "hands", 45), ("weight", "weight", 0), ("shield", "shield", 0),
       ("gone", "gone", 0), ("underneath", "underneath", 0), ("alive", "alive", 0), ("scratch", "scratch", 0), ("asleep", "asleep", 0), ("doctor", "doctor", 0),
       ("unwrapped", "unwrapped", 0), ("phone2", "phone", 58), ("screen", "screen", 0), ("typed", "typed", 0), ("dark", "dark", 61), ("dear", "dear", 62), ("survive", "survive", 0),
       ("remember", "remember", 0), ("love", "love", 66), ("stood", "stood", 0), ("cried", "cried", 0), ("moments", "moments", 0), ("herself", "herself", 0)]
kw = {k: round(find(w, a), 3) for k, w, a in KWL}
assert all(b > a for a, b in zip(sc, sc[1:])), sc
print("shot lengths:", [round(b - a, 2) for a, b in zip(sc, sc[1:] + [total])], file=sys.stderr)
with open(sys.argv[3], "w") as f:
    f.write("// The Mother's Last Text narration timings (Whisper word starts), built by tools/mix/build_qtime.py\n")
    f.write(f"export const TOTAL_S = {round(total, 2)};\nexport const SCENES = [" + ", ".join(str(s) for s in sc) + "];\nexport const KW = " + json.dumps(kw) + ";\n")
