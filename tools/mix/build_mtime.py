"""Build animated/src/videos/mansa/mtime.ts (The King Who Broke Egypt) from Whisper word timings.
usage: python3 -I build_mtime.py words.json total_seconds out.ts"""
import json, re, sys
words = json.load(open(sys.argv[1])); total = float(sys.argv[2])
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
W = [(norm(w), float(a)) for w, a, b in words]
def find(word, after):
    k = norm(word)
    for n, a in W:
        if a >= after - 1e-6 and (n == k or (len(k) >= 4 and n.startswith(k))): return a
    raise SystemExit(f"word not found: {word} after {after}")
# shot starts: (first word of the shot, search from)
SCENE = [("his", 6), ("the", 9.8), ("he", 12), ("sixty", 15.5), ("and", 18), ("when", 20), ("he", 21.5), ("the", 23.3), ("mansa", 25.5), ("he", 27.5),
         ("then", 29.5), ("the", 37.5), ("and", 41), ("when", 43), ("the", 47.5), ("twelve", 51), ("one", 56.5), ("and", 61.5)]
sc = [0.0]
for w, a in SCENE: sc.append(round(max(0, find(w, max(a, sc[-1] + 0.3)) - 0.04), 3))
KWL = [("king", "king", 1), ("egypt", "egypt", 2), ("broke", "broke", 4), ("economy", "economy", 5), ("mansa", "mansa", 7), ("mali", "mali", 9), ("richest", "richest", 9.9),
       ("africa", "africa", 11), ("mecca", "mecca", 13), ("light", "light", 14.9), ("sixty", "sixty", 15.9), ("people", "people", 16.5), ("camels", "camels", 18), ("gold1", "gold", 19),
       ("cairo", "cairo", 20.5), ("sultan", "sultan", 22), ("guards", "guards", 23.4), ("kiss", "kiss", 24.5), ("ground", "ground", 24.9), ("no", "no", 26.5), ("pray", "pray", 28),
       ("nothing", "nothing", 28.9), ("gifts", "gifts", 31), ("every1", "every", 32), ("officer", "officer", 32.3), ("every2", "every", 33.3), ("official", "official", 33.4),
       ("every3", "every", 34.3), ("court", "court", 35.4), ("gold2", "gold", 36.7), ("merchants", "merchants", 37.7), ("fortunes", "fortunes", 38.8), ("selling", "selling", 39.7),
       ("problem", "problem", 42), ("everyone", "everyone", 43.1), ("suddenly", "suddenly", 44), ("gold3", "gold", 44.8), ("stops", "stops", 45.9), ("special", "special", 46.6),
       ("price", "price", 47.9), ("fell", "fell", 49), ("stayed", "stayed", 50.1), ("down", "down", 50.4), ("twelve", "twelve", 51.4), ("talking", "talking", 53.9),
       ("generous", "generous", 55.6), ("trip", "trip", 57.7), ("country", "country", 58.8), ("decade", "decade", 60.1), ("recover", "recover", 60.8), ("only", "only", 62), ("pray2", "pray", 63.3)]
kw = {k: round(find(w, a), 3) for k, w, a in KWL}
assert all(b > a for a, b in zip(sc, sc[1:])), sc
print("shot lengths:", [round(b - a, 2) for a, b in zip(sc, sc[1:] + [total])], file=sys.stderr)
with open(sys.argv[3], "w") as f:
    f.write("// The King Who Broke Egypt narration timings (Whisper word starts), built by tools/mix/build_mtime.py\n")
    f.write(f"export const TOTAL_S = {round(total, 2)};\nexport const SCENES = [" + ", ".join(str(s) for s in sc) + "];\nexport const KW = " + json.dumps(kw) + ";\n")
