"""Build germs/gtime.ts from aligned narration words. usage: python3 -I build_gtime.py words.json total out.ts"""
import json, re, sys

words = json.load(open(sys.argv[1])); total = float(sys.argv[2])
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
W = [(norm(w), float(a), float(b)) for w, a, b in words]


class Cur:
    i = 0

    def find(self, word):
        k = norm(word)
        for j in range(self.i, len(W)):
            if W[j][0] == k or (len(k) >= 4 and W[j][0].startswith(k)):
                self.i = j + 1
                return W[j][1]
        raise SystemExit(f"not found: {word} after {self.i}")


# shot starts, in order (each shot opens on this word)
SC = [None, ("back", 0), ("but", 0), ("his", 0), ("so", 0), ("then", 0), ("maybe", 0), ("so", 0), ("few", 0.16), ("everyone", 0), ("you", 0), ("short", 0.14), ("stopped", 0.42), ("years", 0.24)]
c = Cur(); scenes = [0.0]
for w, back in SC[1:]:
    scenes.append(round(max(0, c.find(w) - 0.05 - back), 3))
# key words (in order)
KO = [("germs", "germs"), ("worked", "worked"), ("stress", "stress"), ("spicy", "spicy"), ("acid", "acid"), ("noticed", "noticed"),
      ("hundred", "hundred"), ("corkscrew", "corkscrew"), ("laughed", "laughed"), ("germs2", "germs"), ("nothing", "nothing"), ("grow", "grow"),
      ("nothing2", "nothing"), ("turns", "turns"), ("two", "two"), ("slow", "slow"), ("pigs", "pigs"), ("fine", "fine"), ("opinion", "opinion"), ("mixed", "mixed"),
      ("drank", "drank"), ("throwing", "throwing"), ("breath", "breath"), ("terrible", "terrible"), ("lost", "lost"), ("splinter", "splinter"),
      ("bandage", "bandage"), ("pull", "pull"), ("germ3", "germ"), ("antibiotics", "antibiotics"), ("healed", "healed"), ("soon", "soon"), ("pills", "pills"),
      ("stopped", "stopped"), ("nobel", "nobel"), ("drinking", "drinking")]
c = Cur(); kw = {}
for k, w in KO:
    kw[k] = round(c.find(w), 3)
assert all(b > a for a, b in zip(scenes, scenes[1:])), scenes
print("shot lengths:", [round(b - a, 2) for a, b in zip(scenes, scenes[1:] + [total])], file=sys.stderr)
with open(sys.argv[3], "w") as f:
    f.write("// am_puck narration timings (Whisper-aligned), built by build_gtime.py\n")
    f.write(f"export const TOTAL_S = {round(total, 2)};\nexport const SCENES = {json.dumps(scenes)};\nexport const KW = {json.dumps(kw)};\n")
