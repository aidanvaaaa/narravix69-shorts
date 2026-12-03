"""Build animated/src/videos/sadako/stime.ts from Whisper word timings of the Sadako narration.
usage: python3 -I build_stime.py words.json total_seconds out.ts"""
import json, re, sys
words = json.load(open(sys.argv[1])); total = float(sys.argv[2]); SC_K = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
# Whisper repeated a phrase at 59.5 s (64.67 s in the calm voice) and at the end; drop the zero-length repeats
W = [(norm(w), float(a), float(b)) for w, a, b in words if not (abs(float(a) - 59.5) < 0.01 or abs(float(a) - 64.674) < 0.01)]
def find(word, after):
    k = norm(word)
    for n, a, b in W:
        if a >= after - 1e-6 and (n == k or (len(k) >= 4 and n.startswith(k))): return a
    raise SystemExit(f"word not found: {word} after {after}")
SCENE = [("and", 4.0), ("her", 7.5), ("when", 10.0), ("the", 11.4), ("on", 12.7), ("she", 14.0), ("ten", 15.5), ("she", 16.6),
         ("theres", 20.0), ("fold", 22.0), ("so", 26.0), ("when", 29.4), ("her", 33.5), ("she", 39.0), ("she", 45.0), ("she", 49.0),
         ("because", 52.5), ("so", 55.8), ("she", 60.5), ("one", 64.0), ("we", 66.5), ("on", 70.0), ("whispered", 74.0), ("then", 76.5),
         ("those", 79.0), ("today", 82.0), ("for", 86.5)]
sc = [0.0]
for w, a in SCENE: sc.append(round(max(0, find(w, max(a * SC_K, sc[-1] + 0.3)) - 0.04), 3))
KWL = [("thousand", "thousand", 0), ("wish", "wish", 4), ("herself", "herself", 0), ("sadako", "sadako", 0), ("two", "two", 0), ("bomb", "bomb", 11),
       ("fell", "fell", 0), ("hiroshima", "hiroshima", 0), ("survived", "survived", 0), ("years", "years", 15), ("leukemia", "leukemia", 0),
       ("bomb2", "bomb", 18), ("legend", "legend", 0), ("fold", "fold", 22), ("one", "one", 24.5), ("wish2", "wish", 25), ("hospital", "hospital", 0),
       ("folding", "folding", 0), ("paper", "paper", 31.0), ("wrappers", "wrappers", 0), ("weak", "weak", 0), ("small", "small", 36), ("rice", "rice", 38),
       ("hurts", "hurts", 0), ("worry", "worry", 44), ("cried", "cried", 0), ("leave", "leave", 0), ("called", "called", 0), ("money", "money", 0),
       ("dad", "dad", 54), ("debt", "debt", 55), ("reached", "reached", 0), ("thousand2", "thousand", 57), ("live", "live", 59.6), ("wished", "wished", 0),
       ("debt2", "debt", 62), ("away", "away", 0), ("brother", "brother", 0), ("stars", "stars", 0), ("die", "die", 68), ("dont", "dont", 69), ("rice2", "rice", 72),
       ("delicious", "delicious", 0), ("thank", "thank", 0), ("family", "family", 0), ("last", "last", 80), ("words", "words", 80), ("million", "million", 0),
       ("year", "year", 85), ("girl", "girl", 87), ("folded2", "folded", 88), ("cranes2", "cranes", 89)]
kw = {k: round(find(w, a * SC_K), 3) for k, w, a in KWL}
assert all(b > a for a, b in zip(sc, sc[1:])), sc
print("shot lengths:", [round(b - a, 2) for a, b in zip(sc, sc[1:] + [total])], file=sys.stderr)
with open(sys.argv[3], "w") as f:
    f.write("// Sadako narration timings (Whisper word starts), built by tools/mix/build_stime.py\n")
    f.write(f"export const TOTAL_S = {round(total, 2)};\nexport const SCENES = [" + ", ".join(str(s) for s in sc) + "];\nexport const KW = " + json.dumps(kw) + ";\n")
