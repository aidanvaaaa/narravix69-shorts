# Entry point:  blender -b --python blender/run.py -- blender/scenes/<scene>.py
# The scene script defines build(extra) -> {"start", "end", "update"(frame)}.  Env: RC_MODE stills|video, RC_FRAMES,
# RC_CHUNK / RC_NCHUNK (video split), RC_ENGINE eevee|cycles, RC_EXTRA "k=v k=v".  Frames go to out/.
import bpy, sys, os, time, runpy, traceback

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from rc import look  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1:]
scene_path = argv[0]
extra = dict(kv.split("=", 1) for kv in os.environ.get("RC_EXTRA", "").split() if "=" in kv)
engine = os.environ.get("RC_ENGINE", "eevee")
mode = os.environ.get("RC_MODE", "stills")
out = os.path.abspath("out"); os.makedirs(out, exist_ok=True)
chunk, nchunk = int(os.environ.get("RC_CHUNK", "0")), int(os.environ.get("RC_NCHUNK", "1"))

t0 = time.time()
look.reset()
mod = runpy.run_path(scene_path)
info = mod["build"](extra)
sc = bpy.context.scene
look.engine(sc, engine, extra)
log = [f"build {time.time() - t0:.1f}s engine={engine}"]
if extra.get("dbg"):
    sc.frame_set(int(extra["dbg"])); info["update"](int(extra["dbg"]))
    for c in bpy.data.collections:
        print(f"[dbg] coll {c.name} hide_render={c.hide_render} n={len(c.objects)}")
    for ob in bpy.data.objects:
        if ob.type == "LIGHT" or ob.name.startswith(("floor", "bw", "lw_", "ceil", "ROOM_root", "sofa")):
            print(f"[dbg] {ob.name:14s} {ob.type:6s} hide={ob.hide_render} coll={[c.name for c in ob.users_collection]} world={tuple(round(v, 2) for v in ob.matrix_world.translation)} dims={tuple(round(v, 2) for v in ob.dimensions)} vis={ob.visible_get() if hasattr(ob, 'visible_get') else '?'}")
    w = sc.world; print("[dbg] world", w.name, [(n.type) for n in w.node_tree.nodes])

fr = os.environ.get("RC_FRAMES", "").strip()
if mode == "video":
    a, b = (int(x) for x in fr.split("-")) if "-" in fr else (info["start"], info["end"])
    allf = list(range(a, b + 1)); per = -(-len(allf) // nchunk)
    frames = allf[chunk * per:(chunk + 1) * per]
else:
    frames = [int(x) for x in fr.split(",") if x.strip()] or [info["start"]]

for f in frames:
    t1 = time.time()
    try:
        sc.frame_set(f)
        info["update"](f)
        sc.render.filepath = os.path.join(out, (f"f_{f:05d}" if mode == "video" else f"still_{f}") + ".png")
        bpy.ops.render.render(write_still=True)
    except Exception:
        traceback.print_exc(); log.append(f"frame {f} FAILED"); raise
    log.append(f"frame {f}: {time.time() - t1:.1f}s")
    print(log[-1], flush=True)
open(os.path.join(out, f"timing_{chunk}.txt"), "w").write("\n".join(log) + f"\ntotal {time.time() - t0:.1f}s\n")
print("\n".join(log))
