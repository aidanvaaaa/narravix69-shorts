"""Build animated/src/videos/tulip/ttime.ts (Tulip Mania) from Whisper word timings.
usage: python3 -I build_ttime.py words.json total_seconds out.ts"""
import json, re, sys
words = json.load(open(sys.argv[1])); total = float(sys.argv[2])
norm = lambda s: re.sub(r"[^a-z0-9]", "", s.lower())
W = [(norm(w), float(a)) for w, a, b in words]
def find(word, after):
    k = norm(word)
    for n, a in W:
        if a >= after - 1e-6 and (n == k or (len(k) >= 4 and n.startswith(k))): return a
    raise SystemExit(f"word not found: {word} after {after}")
SCENE = [("holland", 3), ("tulips", 5), ("and", 8), ("the", 11.4), ("was", 13.5), ("so", 16.7), ("bakers", 18.4), ("they", 21), ("and", 22.3), ("that", 23.1), ("they", 25.3),
         ("they", 27.1), ("one", 29.1), ("sheep", 32.1), ("prices", 37.2), ("then", 40.3), ("a", 43.9), ("the", 45.1), ("and", 47.2), ("not", 48.7), ("panic", 50.5),
         ("within", 52.3), ("and", 55.3), ("those", 56.4), ("the", 59.9), ("historians", 63.5), ("but", 67.3), ("because", 68.9)]
sc = [0.0]
for w, a in SCENE: sc.append(round(max(0, find(w, max(a, sc[-1] + 0.3)) - 0.04), 3))
KWL = [("flower", "flower", 0.3), ("house", "house", 2), ("holland", "holland", 3), ("y1636", "1636", 3.5), ("tulips", "tulips", 5.3), ("hottest", "hottest", 6.2), ("country", "country", 7.1),
       ("rarest", "rarest", 8.1), ("flames", "flames", 9), ("petals", "petals", 10.4), ("famous", "famous", 11.6), ("semper", "semper", 12.4), ("augustus", "augustus", 12.7),
       ("priced", "priced", 13.7), ("mansion", "mansion", 14.4), ("amsterdam", "amsterdam", 15.3), ("canal", "canal", 15.5), ("everyone", "everyone", 16.8), ("wants", "wants", 17.3),
       ("bakers", "bakers", 18.4), ("weavers", "weavers", 19.3), ("chimney", "chimney", 20), ("sweeps", "sweeps", 20.2), ("meet", "meet", 21.2), ("taverns", "taverns", 21.5), ("night", "night", 22.1),
       ("trade", "trade", 22.5), ("bulbs", "bulbs", 22.8), ("buried", "buried", 23.8), ("ground", "ground", 24.5), ("never", "never", 25.4), ("see", "see", 25.8), ("flower2", "flower", 26.3),
       ("call", "call", 27.3), ("wind", "wind", 28), ("trade2", "trade", 28.2), ("bulb", "bulb", 29.4), ("worth", "worth", 30.3), ("oxen", "oxen", 30.5), ("pigs", "pigs", 31.4), ("sheep", "sheep", 32.2),
       ("wine", "wine", 33), ("beer", "beer", 33.4), ("cheese", "cheese", 34), ("bed", "bed", 34.85), ("silver", "silver", 36), ("cup", "cup", 36.3), ("double", "double", 37.7), ("double2", "double", 39),
       ("again", "again", 39.2), ("february", "february", 40.9), ("y1637", "1637", 41.2), ("haarlem", "haarlem", 43.2), ("normal", "normal", 43.9), ("auction", "auction", 44.1), ("seller", "seller", 45.2),
       ("calls", "calls", 45.4), ("price", "price", 46.1), ("nobody", "nobody", 47.3), ("bids", "bids", 47.6), ("one", "one", 48.9), ("person", "person", 49.2), ("panic", "panic", 50.5),
       ("overnight", "overnight", 51), ("days", "days", 52.4), ("bulbs2", "bulbs", 53.3), ("worthless", "worthless", 54), ("twist", "twist", 55.5), ("beautiful", "beautiful", 56.5),
       ("flames2", "flames", 57), ("petals2", "petals", 57.9), ("virus", "virus", 59), ("flowers", "flowers", 60.2), ("fought", "fought", 61.1), ("sick", "sick", 62.4), ("argue", "argue", 64.4),
       ("ruined", "ruined", 66.3), ("lesson", "lesson", 67.5), ("stuck", "stuck", 67.7), ("back", "back", 68.9), ("y1637b", "1637", 69.3)]
kw = {k: round(find(w, a), 3) for k, w, a in KWL}
assert all(b > a for a, b in zip(sc, sc[1:])), sc
print("shots:", [round(s, 2) for s in sc], file=sys.stderr)
print("lengths:", [round(b - a, 2) for a, b in zip(sc, sc[1:] + [total])], file=sys.stderr)
with open(sys.argv[3], "w") as f:
    f.write("// Tulip Mania narration timings (Whisper word starts), built by tools/mix/build_ttime.py\n")
    f.write(f"export const TOTAL_S = {round(total, 2)};\nexport const SCENES = [" + ", ".join(str(s) for s in sc) + "];\nexport const KW = " + json.dumps(kw) + ";\n")
