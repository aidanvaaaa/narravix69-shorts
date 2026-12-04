"""Build animated/src/videos/brasco/btime.ts (Donnie Brasco) from Whisper word timings.
usage: python3 -I build_btime.py words.json total_seconds out.ts"""
import json, re, sys
words = json.load(open(sys.argv[1])); total = float(sys.argv[2])
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
W = [(norm(w), float(a)) for w, a, b in words]
def find(word, after):
    k = norm(word)
    for n, a in W:
        if a >= after - 1e-6 and (n == k or (len(k) >= 4 and n.startswith(k))): return a
    raise SystemExit(f"word not found: {word} after {after}")
SCENE = [("new", 5.5), ("agent", 8.2), ("donnie", 10.9), ("no", 13.5), ("just", 15.4), ("he", 17.8), ("until", 20.2), ("lefty", 23.7), ("and", 25.3), ("lefty", 28.3), ("donnie", 30.0),
         ("he", 31.4), ("he", 32.7), ("captain", 34.0), ("then", 37.5), ("kill", 39.8), ("the", 41.1), ("and", 42.8), ("sonny", 45.8), ("weeks", 47.8), ("killed", 49.8), ("the", 51.8),
         ("his", 55.2), ("and", 57.9), ("because", 60.5)]
sc = [0.0]
for w, a in SCENE: sc.append(round(max(0, find(w, max(a, sc[-1] + 0.3)) - 0.04), 3))
KWL = [("years", "years", 0.7), ("mafia", "mafias", 1.9), ("trusted", "trusted", 2.5), ("fbi", "fbi", 3.9), ("agent", "agent", 4.2), ("york", "york", 5.9), ("y1976", "1976", 6.5), ("pistone", "pistone", 8.9),
       ("name", "name", 10), ("donnie", "donnie", 10.9), ("brasco", "brasco", 11.2), ("jewel", "jewel", 12.3), ("thief", "thief", 12.7), ("badge", "badge", 13.6), ("backup", "backup", 14.5), ("fake", "fake", 15.6),
       ("id", "id", 15.9), ("story", "story", 16.8), ("bars", "bars", 18.6), ("months", "months", 19.2), ("wiseguy", "wise", 20.3), ("lefty", "lefty", 21.1), ("ruggiero", "ruggiero", 21.5), ("wing", "wing", 22.9),
       ("vouches", "vouches", 24), ("mafia2", "mafia", 25.5), ("rat", "rat", 27.3), ("pays", "pays", 28.5), ("life", "life", 29.1), ("climbs", "climbs", 30.5), ("bosses", "bosses", 31.9), ("rules", "rules", 33.2),
       ("sonny", "sonny", 34.4), ("black", "black", 34.7), ("member", "member", 36.4), ("job", "job", 38.9), ("kill", "kill", 39.8), ("rival", "rival", 40.1), ("fbi2", "fbi", 41.2), ("out", "out", 42.1),
       ("tell", "tell", 43.3), ("really", "really", 44.6), ("believe", "believe", 47), ("weeks", "weeks", 47.9), ("vanished", "vanished", 48.9), ("killed", "killed", 49.9), ("letting", "letting", 50.3),
       ("half", "half", 52.4), ("contract", "contract", 53.4), ("head", "head", 54.6), ("hundred", "hundred", 56.6), ("prison", "prison", 57.7), ("never", "never", 59), ("forgot", "forgot", 59.5),
       ("almost", "almost", 60.9), ("six", "six", 61.3)]
kw = {k: round(find(w, a), 3) for k, w, a in KWL}
assert all(b > a for a, b in zip(sc, sc[1:])), sc
print("shots:", [round(s, 2) for s in sc], file=sys.stderr)
print("lengths:", [round(b - a, 2) for a, b in zip(sc, sc[1:] + [total])], file=sys.stderr)
with open(sys.argv[3], "w") as f:
    f.write("// Donnie Brasco narration timings (Whisper word starts), built by tools/mix/build_btime.py\n")
    f.write(f"export const TOTAL_S = {round(total, 2)};\nexport const SCENES = [" + ", ".join(str(s) for s in sc) + "];\nexport const KW = " + json.dumps(kw) + ";\n")
