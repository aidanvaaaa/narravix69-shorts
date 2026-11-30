"""Build animated/src/videos/lamp/ltime.ts from Whisper word timings of the am_puck narration.
usage: python3 -I build_ltime.py words.json total_seconds out.ts"""
import json, re, sys

words = json.load(open(sys.argv[1]))
total = float(sys.argv[2])
norm = lambda s: re.sub(r"[^a-z]", "", s.lower())
W = [(norm(w), float(a), float(b)) for w, a, b in words]


class Cur:
    def __init__(self):
        self.i = 0

    def find(self, word, nth=1):
        """start time of the nth occurrence of word at/after the cursor; moves the cursor to it"""
        k = norm(word)
        hits = 0
        for j in range(self.i, len(W)):
            if W[j][0] == k or (len(k) >= 4 and W[j][0].startswith(k)):
                hits += 1
                if hits == nth:
                    self.i = j
                    return W[j][1]
        raise SystemExit(f"word not found: {word} after index {self.i}")


# scene starts (in story order) – each shot opens on this word
SCENE_WORDS = [None, "every", "he", "sets", "and", "and", "no", "then", "the", "kyle", "brenda", "manager", "week",
               "a", "she", "nothing", "she", "looks", "says", "the", "the", "pulls", "he", "for", "dana", "kyle", "and"]
c = Cur()
scenes = [0.0]
for w in SCENE_WORDS[1:]:
    scenes.append(round(max(0.0, c.find(w) - 0.04), 3))
    c.i += 1

KW_ORDER = [("forty", "forty"), ("monday", "monday"), ("counter", "counter"), ("work", "work"), ("refund", "refund"),
            ("questions", "questions"), ("tuesday", "tuesday"), ("back", "back"), ("pool", "pool"), ("kyle", "kyle"),
            ("crazy", "crazy"), ("brenda", "brenda"), ("love", "love"), ("manager", "manager"), ("eye", "eye"), ("jerry", "jerry"), ("alien", "alien"),
            ("week", "week"), ("dana", "dana"), ("nobody", "nobody"), ("plugs", "plugs"), ("nothing", "nothing"),
            ("shade", "shade"), ("bulb", "bulb"), ("dead", "dead"), ("sir", "sir"), ("never", "never"),
            ("silent", "silent"), ("smiles", "smiles"), ("tag", "tag"), ("finally", "finally"), ("owner", "owner"),
            ("weeks", "weeks"), ("check", "check"), ("promoted", "promoted"), ("duty", "duty"), ("lamp2", "lamp"),
            ("still", "still")]
c = Cur()
kw = {}
for key, w in KW_ORDER:
    if key == "never":
        c.find("this")  # skip "There was never a bulb" – we want "has never worked"
    kw[key] = round(c.find(w), 3)
    c.i += 1

# hand tweaks: shot 27 opens on "And the lamp?" (not "Kyle and"), quick plug insert, "Nothing." gets a beat
W_ = {w[0]: None for w in W}
def wstart(word, after):
    k = norm(word)
    return next(a for (n, a, b) in W if n == k and a > after)
scenes[26] = round(wstart("and", kw["duty"]) - 0.04, 3)
scenes[1] = round(wstart("times", 0) - 0.04, 3)
scenes[21] = round(max(scenes[21], scenes[20] + 0.85), 3)  # give "the man smiles" a beat
scenes[14] = round(kw["plugs"] - 0.34, 3)
scenes[15] = round(kw["nothing"] - 0.2, 3)
assert all(b > a for a, b in zip(scenes, scenes[1:])), scenes
lens = [round(b - a, 2) for a, b in zip(scenes, scenes[1:] + [total])]
print("shot lengths:", lens, file=sys.stderr)
with open(sys.argv[3], "w") as f:
    f.write("// real am_puck timings (Whisper word starts), built by build_ltime.py\n")
    f.write(f"export const TOTAL_S = {round(total, 2)};\n")
    f.write("export const SCENES = [" + ", ".join(f"{s}" for s in scenes) + "];\n")
    f.write("export const KW = " + json.dumps(kw) + ";\n")
