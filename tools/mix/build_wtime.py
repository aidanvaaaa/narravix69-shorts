"""Build animated/src/videos/wind/wtime.ts from Whisper word timings of the Wind Phone narration.
usage: python3 -I build_wtime.py words.json total_seconds out.ts"""
import json, re, sys

words = json.load(open(sys.argv[1]))
total = float(sys.argv[2])
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
W = [(norm(w), float(a), float(b)) for w, a, b in words]

def find(word, after):
    k = norm(word)
    for n, a, b in W:
        if a >= after - 1e-6 and (n == k or (len(k) >= 4 and n.startswith(k))):
            return a
    raise SystemExit(f"word not found: {word} after {after}")

# (scene-start word, earliest time) in story order; each shot opens 0.04 s before its word
SCENE_WORDS = [("in", 4.0), ("lost", 0), ("he", 9.0), ("so", 11.0), ("looking", 0), ("the", 17.0), ("he", 19.0),
               ("his", 22.5), ("then", 28.0), ("earthquake", 30.0), ("then", 31.5), ("thirty", 33.0), ("in", 36.5),
               ("moms", 0), ("dads", 0), ("kids", 0), ("no", 44.0), ("so", 45.5), ("and", 49.5), ("a", 51.0),
               ("a", 54.5), ("some", 58.0), ("some", 62.0), ("more", 66.0), ("nobody", 0), ("because", 74.0)]
scenes = [0.0]
for w, after in SCENE_WORDS:
    s = find(w, max(after, scenes[-1] + 0.3))
    if w == "earthquake": s -= 0.12  # open on "the earthquake"
    scenes.append(round(max(0.0, s - 0.04), 3))
KW_LIST = [("dead", "dead", 0), ("y2010", "2010", 0), ("sasaki", "sasaki", 0), ("cancer", "cancer", 0), ("missing", "missing", 0),
           ("booth", "booth", 0), ("hill", "hill", 0), ("garden", "garden", 0), ("ocean", "ocean", 0), ("anything", "anything", 0),
           ("picked", "picked", 0), ("talked", "talked", 0), ("anyway", "anyway", 0), ("neighbors", "neighbors", 0), ("crazy", "crazy", 0),
           ("line", "line", 0), ("year", "year", 0), ("earthquake", "earthquake", 0), ("hit", "hit", 30.5), ("tsunami", "tsunami", 0),
           ("waves", "waves", 0), ("crashed", "crashed", 0), ("town", "town", 0), ("minutes", "minutes", 0), ("ten", "ten", 0),
           ("gone", "gone", 0), ("moms", "moms", 0), ("dads", "dads", 0), ("kids", "kids", 0), ("goodbyes", "goodbyes", 0),
           ("opened", "opened", 0), ("everyone", "everyone", 0), ("came", "came", 49.0), ("wife", "wife", 0), ("home", "home", 0),
           ("grandma", "grandma", 0), ("grandsons", "grandsons", 0), ("grandpa", "grandpa", 0), ("cry", "cry", 0),
           ("finally", "finally", 0), ("words", "words", 0), ("say", "say", 65.0), ("thousand", "thousand", 0), ("call", "call", 69.0),
           ("nobody", "nobody", 0), ("answers", "answers", 0), ("keep", "keep", 0), ("calling", "calling", 73.0),
           ("somewhere", "somewhere", 0), ("booth2", "booth", 76.0), ("japan", "japan", 77.0), ("dead2", "dead", 79.0)]
kw = {k: round(find(w, a), 3) for k, w, a in KW_LIST}
assert all(b > a for a, b in zip(scenes, scenes[1:])), scenes
print("shot lengths:", [round(b - a, 2) for a, b in zip(scenes, scenes[1:] + [total])], file=sys.stderr)
with open(sys.argv[3], "w") as f:
    f.write("// The Wind Phone narration timings (Whisper word starts), built by tools/mix/build_wtime.py\n")
    f.write(f"export const TOTAL_S = {round(total, 2)};\n")
    f.write("export const SCENES = [" + ", ".join(str(s) for s in scenes) + "];\n")
    f.write("export const KW = " + json.dumps(kw) + ";\n")
    # word-by-word captions for the mix: [word, start, end]
