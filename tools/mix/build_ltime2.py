"""Build animated/src/videos/ladder/ltime.ts (Ladder of Love narration) from Whisper word timings.
usage: python3 -I build_ltime2.py words.json total_seconds out.ts"""
import json, re, sys
words = json.load(open(sys.argv[1])); total = float(sys.argv[2])
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
W = [(norm(w), float(a)) for w, a, b in words]
def find(word, after):
    k = norm(word)
    for n, a in W:
        if a >= after - 1e-6 and (n == k or (len(k) >= 4 and n.startswith(k))): return a
    raise SystemExit(f"word not found: {word} after {after}")
SCENE = [("in", 6.5), ("a", 10.0), ("her", 12.5), ("she", 14.5), ("the", 18.5), ("a", 20.8), ("so", 25.5), ("up", 27.8), ("they", 29.9),
         ("but", 35.3), ("so", 39.9), ("he", 41.7), ("one", 45.6), ("for", 49.5), ("in", 51.6), ("6", 56.5), ("he", 61.8), ("china", 66.0),
         ("today", 69.1), ("they", 73.5), ("because", 75.7)]
sc = [0.0]
for w, a in SCENE: sc.append(round(max(0, find(w, max(a, sc[-1] + 0.3)) - 0.04), 3))
KWL = [("carved", "carved", 0), ("steps", "steps", 0), ("hands", "hands", 0), ("woman", "woman", 0), ("village", "village", 8), ("china", "china", 9),
       ("liu", "liu", 11), ("love", "love", 11.5), ("xu", "xu", 13), ("older", "older", 15), ("widow", "widow", 16), ("kids", "kids", 17), ("laughed", "laughed", 0),
       ("young", "young", 21), ("shameful", "shameful", 0), ("ran", "ran", 25), ("together", "together", 0), ("mountain2", "mountain", 27.9), ("judge", "judge", 0),
       ("cave", "cave", 0), ("electricity", "electricity", 0), ("neighbors", "neighbors", 0), ("other", "other", 0), ("steep", "steep", 0), ("slipped", "slipped", 0),
       ("hurt", "hurt", 0), ("promise", "promise", 0), ("chisel", "chisel", 0), ("carving", "carving", 0), ("rock", "rock", 0), ("step1", "step", 45.8),
       ("another", "another", 0), ("every", "every", 0), ("day", "day", 48.5), ("years", "years", 50), ("hikers", "hikers", 0), ("believe", "believe", 0),
       ("208", "208", 56.9), ("carved2", "carved", 58), ("down", "down", 60.5), ("tools", "tools", 0), ("never", "never", 0), ("fall", "fall", 0),
       ("greatest", "greatest", 0), ("year", "year", 68), ("couples", "couples", 0), ("climb", "climb", 0), ("hands2", "hands", 72), ("ladder", "ladder", 0),
       ("love2", "love", 74.8), ("loved", "loved", 0), ("much", "much", 0)]
kw = {k: round(find(w, a), 3) for k, w, a in KWL}
assert all(b > a for a, b in zip(sc, sc[1:])), sc
print("shot lengths:", [round(b - a, 2) for a, b in zip(sc, sc[1:] + [total])], file=sys.stderr)
with open(sys.argv[3], "w") as f:
    f.write("// Ladder of Love narration timings (Whisper word starts), built by tools/mix/build_ltime2.py\n")
    f.write(f"export const TOTAL_S = {round(total, 2)};\nexport const SCENES = [" + ", ".join(str(s) for s in sc) + "];\nexport const KW = " + json.dumps(kw) + ";\n")
