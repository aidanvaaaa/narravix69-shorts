"""Build animated/src/videos/dance/dtime.ts (The Dancing Plague of 1518) from Whisper word timings.
usage: python3 -I build_dtime.py words.json total_seconds out.ts"""
import json, re, sys
words = json.load(open(sys.argv[1])); total = float(sys.argv[2])
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
W = [(norm(w), float(a)) for w, a, b in words]
def find(word, after):
    k = norm(word)
    for n, a in W:
        if a >= after - 1e-6 and (n == k or (len(k) >= 4 and n.startswith(k))): return a
    raise SystemExit(f"word not found: {word} after {after}")
SCENE = [("strasbourg", 4), ("a", 6.4), ("no", 10.9), ("she", 13), ("within", 15), ("by", 18), ("they", 21), ("they", 25), ("so", 28.5), ("and", 33.5), ("they", 36),
         ("it", 43), ("so", 48), ("they", 49.9), ("there", 53.8), ("and", 57), ("no", 59.5), ("some", 61.5), ("but", 67)]
sc = [0.0]
for w, a in SCENE: sc.append(round(max(0, find(w, max(a, sc[-1] + 0.3)) - 0.04), 3))
KWL = [("dancing", "dancing", 1), ("stop", "stop", 2.9), ("strasbourg", "strasbourg", 4), ("july", "july", 5), ("troffea", "troffea", 7.3), ("steps", "steps", 8), ("dance", "dance", 10),
       ("music", "music", 11.1), ("reason", "reason", 12), ("days", "days", 13.9), ("week", "week", 15.5), ("dozens", "dozens", 16), ("joined", "joined", 17.2), ("month", "month", 18.6),
       ("hundreds", "hundreds", 19.9), ("shoes", "shoes", 22.1), ("through", "through", 22.8), ("feet", "feet", 23.9), ("bleed", "bleed", 24.2), ("beg", "beg", 25.4), ("help", "help", 25.9),
       ("stop2", "stop", 27.7), ("leaders", "leaders", 29.1), ("doctors", "doctors", 29.9), ("diagnosis", "diagnosis", 31), ("hot", "hot", 32.2), ("blood", "blood", 32.5),
       ("cure", "cure", 33.7), ("more", "more", 34.7), ("dancing2", "dancing", 34.9), ("open", "open", 36.3), ("guildhalls", "guildhalls", 36.7), ("stage", "stage", 38.3),
       ("musicians", "musicians", 39.7), ("strong", "strong", 40.7), ("hold", "hold", 41.6), ("worse", "worse", 44.1), ("collapsed", "collapsed", 46.3), ("heat", "heat", 47.3),
       ("bans", "bans", 48.6), ("music2", "music", 48.9), ("wagons", "wagons", 51), ("mountain", "mountain", 52.5), ("shrine", "shrine", 52.7), ("red", "red", 54.7), ("shoes2", "shoes", 55),
       ("prayed", "prayed", 55.9), ("slowly", "slowly", 57.2), ("stops", "stops", 58.4), ("why", "why", 60.3), ("panic", "panic", 62.1), ("famine", "famine", 63.5), ("disease", "disease", 64),
       ("moldy", "moldy", 65.7), ("bread", "bread", 66.2), ("summer", "summer", 67.6), ("y1518", "1518", 68.5)]
kw = {k: round(find(w, a), 3) for k, w, a in KWL}
assert all(b > a for a, b in zip(sc, sc[1:])), sc
print("shots:", [round(s, 2) for s in sc], file=sys.stderr)
print("shot lengths:", [round(b - a, 2) for a, b in zip(sc, sc[1:] + [total])], file=sys.stderr)
with open(sys.argv[3], "w") as f:
    f.write("// The Dancing Plague of 1518 narration timings (Whisper word starts), built by tools/mix/build_dtime.py\n")
    f.write(f"export const TOTAL_S = {round(total, 2)};\nexport const SCENES = [" + ", ".join(str(s) for s in sc) + "];\nexport const KW = " + json.dumps(kw) + ";\n")
