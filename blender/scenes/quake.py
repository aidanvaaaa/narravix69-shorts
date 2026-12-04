# "The Mother's Last Text" (Sichuan, 12 May 2008) in the Blender look.  20 shots timed to the narration words
# (animated/src/videos/quake/qtime.ts).  Sets: TOWN, ROOM (her apartment), RUB (the rubble the next morning).
# Frame f (1-based in Blender) shows time t = (f - 1) / 30.
import bpy, math, os, re, json, random
from mathutils import Vector, Quaternion
from rc import mat as M, props as P, toon as T, look
from scenes import quake_sets as Q

HERE = os.path.dirname(os.path.abspath(__file__))
TS = open(os.path.join(HERE, "..", "..", "animated", "src", "videos", "quake", "qtime.ts")).read()
TOTAL_S = float(re.search(r"TOTAL_S = ([\d.]+)", TS).group(1))
S = json.loads(re.search(r"SCENES = (\[.*?\])", TS).group(1))
KW = json.loads(re.search(r"KW = (\{.*?\})", TS).group(1))
FPS = 30
NF = int(math.ceil(TOTAL_S * FPS))
ORG = {"TOWN": Vector((0, 0, 0)), "ROOM": Vector((1500, 0, 0)), "RUB": Vector((3000, 0, 0))}
SET_OF = {1: "RUB", 2: "TOWN", 3: "ROOM", 4: "ROOM", 5: "ROOM", 6: "ROOM", 7: "TOWN", 8: "TOWN", 9: "ROOM", 10: "ROOM", 11: "ROOM",
          12: "RUB", 13: "RUB", 14: "RUB", 15: "RUB", 16: "RUB", 17: "RUB", 18: "RUB", 19: "RUB", 20: "RUB"}
MOOD = {1: "morning", 2: "day", 3: "warm", 4: "warm", 5: "warm", 6: "warm", 7: "quake", 8: "dust", 9: "dust", 10: "dust", 11: "dark",
        12: "morning", 13: "grey", 14: "grey", 15: "morning", 16: "morning", 17: "morning", 18: "morning", 19: "grey", 20: "gold"}


def end(i): return S[i + 1] if i + 1 < len(S) else TOTAL_S
def shot_at(t):
    for i in range(len(S) - 1, -1, -1):
        if t >= S[i] - 1e-6: return i + 1
    return 1
def sm(x): x = max(0.0, min(1.0, x)); return x * x * (3 - 2 * x)
def lerp(a, b, k): return a + (b - a) * k
def V(*a): return Vector(a)


# ---------------- cameras: keys (t, pos, look, lens) relative to the shot's set; glide between keys ----------------
LOOP = (V(0.55, -2.15, 1.48), V(0.1, -0.4, 1.24), 50)
WIDE_R = (V(3.4, -7.2, 2.7), V(0.0, 0.9, 1.0), 30)
def G(i, a, b): return [(S[i], *a), (end(i), *b)]
CAMS = {
    1: [(S[0], *LOOP), (3.0, V(0.6, -2.5, 1.5), V(0.1, -0.4, 1.24), 46), (7.1, *WIDE_R)],
    2: G(1, (V(0.0, -9.0, 1.9), V(0.0, 30, 5.0), 26), (V(0.0, -6.5, 1.9), V(0.0, 30, 5.2), 26)),
    3: G(2, (V(-0.3, -2.4, 1.28), V(0.05, 0.35, 1.12), 32), (V(-0.22, -2.12, 1.26), V(0.05, 0.35, 1.12), 32)),
    4: G(3, (V(0.45, -0.55, 1.3), V(1.3, 1.1, 0.7), 34), (V(0.55, -0.35, 1.22), V(1.32, 1.12, 0.7), 36)),
    5: G(4, (V(0.95, -1.0, 1.25), V(-1.55, -0.1, 0.95), 34), (V(0.8, -0.85, 1.22), V(-1.55, -0.1, 0.95), 36)),
    6: G(5, (V(0.6, -0.65, 1.2), V(-1.55, -0.1, 1.0), 36), (V(0.45, -0.55, 1.18), V(-1.55, -0.1, 1.0), 38)),
    7: G(6, (V(0.0, -30, 18), V(0.0, 140, 24), 30), (V(0.0, -27, 17), V(0.0, 140, 26), 30)),
    8: G(7, (V(2.2, -6, 1.6), V(0.0, 26, 7.0), 26), (V(2.0, -5, 1.5), V(0.0, 26, 6.0), 26)),
    9: G(8, (V(0.95, -2.2, 1.45), V(0.3, -0.2, 1.15), 34), (V(0.8, -1.9, 1.4), V(0.3, -0.2, 1.15), 36)),
    10: G(9, (V(0.85, -1.75, 1.0), V(0.3, -0.2, 0.75), 34), (V(0.7, -1.45, 0.95), V(0.3, -0.2, 0.7), 36)),
    11: G(10, (V(1.3, -2.4, 1.7), V(0.3, -0.2, 0.6), 32), (V(1.4, -2.6, 1.8), V(0.3, -0.2, 0.6), 30)),
    12: G(11, (V(3.8, -7.0, 3.0), V(0.0, 1.4, 0.9), 30), (V(3.2, -6.0, 2.6), V(0.0, 1.4, 0.9), 30)),
    13: G(12, (V(1.1, -1.2, 0.72), V(0.0, 1.15, 0.8), 32), (V(0.9, -0.8, 0.7), V(0.0, 1.15, 0.8), 34)),
    14: None,   # aimed at her face at run time
    15: G(14, (V(1.1, -2.9, 1.5), V(0.1, -0.4, 1.15), 38), (V(0.85, -2.4, 1.45), V(0.1, -0.4, 1.2), 40)),
    16: G(15, (V(0.9, -2.5, 1.5), V(0.15, -0.4, 1.22), 38), (V(0.7, -2.0, 1.45), V(0.2, -0.45, 1.25), 42)),
    17: None, 18: None,   # on the phone
    19: G(18, (V(0.2, -5.0, 1.7), V(0.1, 0.0, 1.2), 32), (V(0.2, -4.4, 1.65), V(0.1, 0.0, 1.2), 32)),
    20: [(S[19], V(0.3, -3.6, 1.7), V(0.1, 0.0, 1.55), 34), (KW["herself"] - 0.4, V(0.4, -3.1, 1.65), V(0.1, 0.0, 1.45), 36), (KW["herself"] - 0.35, *LOOP), (TOTAL_S, *LOOP)],
}


def cam_keys(keys, t):
    if t <= keys[0][0]: return keys[0][1:]
    for a, b in zip(keys, keys[1:]):
        if t <= b[0]:
            if b[0] - a[0] < 0.06: return b[1:]   # a cut
            k = sm((t - a[0]) / (b[0] - a[0]))
            return (a[1].lerp(b[1], k), a[2].lerp(b[2], k), lerp(a[3], b[3], k))
    return keys[-1][1:]


def shake_amt(t, sid):
    if 6 <= sid <= 11:
        q = 1.0
        if sid == 6: q = sm((t - KW["shaking"] + 0.1) / 0.4)
        if sid == 11: q = 1 - sm((t - KW["fell"] - 0.6) / 1.0)
        return q * (0.09 if sid in (7, 8) else 0.03 if sid == 10 else 0.045)
    return 0.0


# ---------------- textures for effects ----------------
def _star(a):
    import numpy as np
    h, w = a.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; x = (xx - w / 2) / (w / 2); y = (yy - h / 2) / (h / 2)
    al = np.clip(1 - (np.abs(x) ** 0.5 + np.abs(y) ** 0.5) / 1.0, 0, 1) ** 1.2
    al = np.maximum(al, np.clip(1 - np.sqrt(x * x + y * y) / 0.35, 0, 1) ** 2)
    a[..., :3] = 1.0; a[..., 3] = al


def _heart(a):
    import numpy as np
    h, w = a.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; x = (xx - w / 2) / (w / 2) * 1.3; y = -(yy - h / 2) / (h / 2) * 1.3 + 0.25
    m = (x * x + y * y - 1) ** 3 - x * x * y ** 3 <= 0
    a[..., :3] = M.hexf("#ff4a6a"); a[..., 3] = m.astype(np.float32)
    edge = ((x * x + y * y - 1) ** 3 - x * x * y ** 3 <= 0.06) & ~m
    a[edge, :3] = M.hexf("#3a1020"); a[edge, 3] = 1


def _petal(a):
    import numpy as np
    h, w = a.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]; x = (xx - w / 2) / (w / 2); y = (yy - h / 2) / (h / 2)
    m = (x / 0.55) ** 2 + (y / 0.95) ** 2 <= 1
    a[..., :3] = M.hexf("#f7c6d4"); a[..., 3] = m.astype(np.float32)


class Pool:
    """camera-facing quads with an image; place(i, pos, size, alpha, rot) each frame, the rest stay hidden"""
    def __init__(self, name, img, n, col="#ffffff", emit=0.0):
        self.mat = Q.billboard_mat("bb_" + name, img, col, emit)
        self.obs = []
        for k in range(n):
            ob = M.mesh_from(name + "%d" % k, [(-0.5, -0.5, 0), (0.5, -0.5, 0), (0.5, 0.5, 0), (-0.5, 0.5, 0)], [(0, 1, 2, 3)], None, smooth_=False)
            ob.data.uv_layers.new(); uv = ob.data.uv_layers.active.data
            for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uv[i].uv = c
            # each quad gets its own material copy so its alpha can differ
            m = self.mat.copy(); ob.data.materials.append(m)
            ob.hide_render = True; ob.visible_shadow = False
            self.obs.append(ob)
        self.used = 0

    def begin(self): self.used = 0

    def place(self, pos, size, alpha=1.0, rot=0.0, cam=None):
        if self.used >= len(self.obs) or alpha <= 0.01: return
        ob = self.obs[self.used]; self.used += 1
        ob.hide_render = False; ob.location = pos
        sx, sy = (size, size) if not isinstance(size, tuple) else size
        ob.scale = (sx, sy, 1)
        ob["rot"] = rot
        m = ob.data.materials[0]; nd = m.node_tree.nodes.get(self.mat["mul"])
        if nd: nd.inputs[1].default_value = alpha

    def end(self, cam):
        q = cam.matrix_world.to_quaternion()
        for ob in self.obs[:self.used]:
            ob.rotation_mode = "QUATERNION"; ob.rotation_quaternion = q @ Quaternion((0, 0, 1), ob.get("rot", 0.0))
        for ob in self.obs[self.used:]: ob.hide_render = True


def title(name, body, size, col="#ffe8c0"):
    g = bpy.data.objects.new(name, None); M.link(g)
    front = M.text(name + "_f", body, size, (0, 0, 0), M.emission("title_" + col, col, 1.6), g, rot=(math.pi / 2, 0, 0), extrude=size * 0.04)
    back = M.text(name + "_b", body, size, (0, size * 0.03, 0), M.emission("title_shadow", "#140c08", 1.0), g, rot=(math.pi / 2, 0, 0), extrude=size * 0.02)
    back.data.offset = size * 0.05
    for ob in (g, front, back): ob.hide_render = True
    return g


def build(extra):
    sc = bpy.context.scene
    sc.frame_start, sc.frame_end = 1, NF
    W = {}
    rnd = random.Random(3)
    # ---------------- sets ----------------
    _, WT = Q.town(ORG["TOWN"]); _, WR = Q.room(ORG["ROOM"]); _, WB = Q.rubble(ORG["RUB"])
    W.update(T=WT, R=WR, B=WB)
    O = ORG
    # ---------------- people ----------------
    M.collection("ROOM")
    mom_o = T.Outfit(top="#f08ca0", legs="#2a3a5a", shoes="#f4f4f4", skin="#f6d0ac", hair="#1c1410", hair_style="bob", dress=True, buttons="#ffffff", collar="#ffffff")
    mom = T.Toon("mom", mom_o, O["ROOM"] + V(0.05, 0.35, 0))
    babyR = T.baby_bundle("babyR", (0.0, -0.21, 0.93), mom.body, awake=True)
    babyC = T.baby_bundle("babyC", O["ROOM"] + V(1.35, 1.12, 0.62), None, awake=True); babyC.rotation_euler = (-1.25, 0, 0)
    M.collection("RUB")
    dust_o = T.Outfit(top="#b8aaa6", legs="#6a6a70", shoes="#9a968e", skin="#d8ccc0", hair="#4a4640", hair_style="bob", dress=True, buttons="#c8c4bc", collar="#d8d4cc")
    momD = T.Toon("momD", dust_o, O["RUB"] + V(0.0, 1.2, 0))
    resc = []
    for k in range(7):
        o = T.Outfit(top="#f06a1e", legs="#e85a14", shoes="#2a2a2a", skin=["#f2c9a6", "#e8bf9c", "#d9a47e", "#f0c8a0", "#e6c09a"][k % 5], helmet="#f2c230" if k % 3 != 1 else "#f4f4f4", buttons=None, stripes="#f4f0a0", build=1.08 if k % 4 == 3 else 1.0)
        resc.append(T.Toon("resc%d" % k, o, O["RUB"] + V(0, -0.4, 0)))
    doc = T.Toon("doc", T.Outfit(top="#f6f6f4", legs="#3a4a6a", shoes="#1a1a1a", skin="#eec9a0", hair="#1c1410", hair_style="short", coat=True, buttons="#c8d0d8", collar="#f6f6f4", stetho=True), O["RUB"] + V(0.1, -0.4, 0))
    babyB = T.baby_bundle("babyB", O["RUB"] + V(0, 0, -5), None, awake=False)
    ghost = T.Toon("ghost", mom_o, O["RUB"] + V(0.1, 0.6, 0.35))
    ghost.set_arms((0.35, 0.6), (0.35, 0.6)); ghost.set_expr("smile_closed"); ghost.spirit(0.0)
    ph, words, cursor = Q.phone()
    M.collection("TOWN")
    walkers = []
    cols = ["#3a7ad8", "#e8443a", "#3fae6a", "#f2c230", "#6a4a7a", "#2a2a34", "#e87ab0", "#8a5a36"]
    for k in range(12):
        o = T.Outfit(top=cols[k % 8], legs=["#2a2a40", "#3a3a40", "#4a3a2a"][k % 3], shoes="#1a1a1a", skin=["#f2c9a6", "#e8bf9c", "#d9a47e", "#f0c8a0"][k % 4],
                     hair=["#1c1410", "#2a1c14", "#8a8a8a"][k % 3], hair_style=["short", "bob", "bun"][k % 3], dress=k % 3 == 1, buttons="#f4f4f4" if k % 2 else None)
        walkers.append(T.Toon("walker%d" % k, o, O["TOWN"] + V(0, 0, 0), kid=(k % 5 == 4)))
    M.collection("FX")
    dust = Pool("dust", Q.dust_tex(), 40, "#d8ccb8")
    stars = Pool("star", M.image("star", 128, 128, _star), 6, "#fff4c0", emit=4.0)
    hearts = Pool("heart", M.image("heart", 128, 128, _heart), 4, "#ffffff", emit=1.2)
    petals = Pool("petal", M.image("petal", 64, 64, _petal), 30, "#f7c6d4", emit=0.4)
    glows = Pool("glow", Q.dust_tex(), 4, "#ffe0b0", emit=3.0)
    T1 = title("t_date", "MAY 12, 2008", 1.0); T2 = title("t_time", "2:28 PM", 0.8); T3 = title("t_next", "THE NEXT DAY", 0.42)
    # ---------------- light, world, camera ----------------
    sun = P.sun((-0.35, -1.0, -0.55), "#ffcf9a", energy=5.0, angle=1.5)
    P.world_sky("#6a9ae0", "#ffe6cc", strength=1.3)
    cam = look.camera((0, -5, 1.6), (0, 0, 1.2), lens=32, fstop=float(extra.get("fstop", 2.4)))
    W.update(mom=mom, momD=momD, resc=resc, doc=doc, walkers=walkers)

    MOODS = {   # sun dir (travel), sun colour, sun energy, sky top, sky horizon, sky strength, exposure
        "morning": ((0.55, 0.75, -0.5), "#ffd8a8", 4.0, "#7aa0d8", "#f6e2cc", 1.1, 0.0),
        "day": ((0.3, 0.6, -0.75), "#fff0d8", 4.5, "#5f90dc", "#e8eef0", 1.2, 0.0),
        "warm": ((-0.35, -1.0, -0.55), "#ffcf9a", 5.0, "#6a9ae0", "#ffe6cc", 1.3, 0.0),
        "quake": ((0.3, 0.6, -0.75), "#f8e8d0", 3.6, "#8a98b0", "#d8d0c4", 1.0, -0.1),
        "dust": ((0.3, 0.6, -0.6), "#e8d4b8", 3.0, "#a89a84", "#d0c2aa", 0.9, -0.2),
        "dark": ((0.3, 0.6, -0.6), "#a89880", 1.2, "#3a3630", "#5a5244", 0.4, -0.8),
        "grey": ((0.4, 0.6, -0.65), "#e8e8ec", 2.4, "#9aa4b0", "#dcdad4", 1.0, -0.05),
        "gold": ((0.5, 0.4, -0.45), "#ffc880", 4.5, "#8a8ac0", "#ffd8a8", 1.2, 0.05),
    }
    world = bpy.context.scene.world
    ramp = [n for n in world.node_tree.nodes if n.type == "VALTORGB"][0]; bg = [n for n in world.node_tree.nodes if n.type == "BACKGROUND"][0]
    colls = {k: bpy.data.collections[k] for k in ("TOWN", "ROOM", "RUB")}
    HOLD = (0.0, 1.0)

    def head_w(toon): return toon.head.matrix_world.translation.copy()

    def update(f):
        t = (f - 1) / FPS
        sid = shot_at(t); T0 = S[sid - 1]; setn = SET_OF[sid]; o = ORG[setn]
        for k, c in colls.items(): c.hide_render = k != setn
        # ---- mood ----
        d, sc_, se, top, hor, ss, ex = MOODS[MOOD[sid]]
        dv = Vector(d).normalized(); sun.rotation_mode = "QUATERNION"; sun.rotation_quaternion = (-dv).to_track_quat("-Z", "Y")
        sun.data.color = M.srgb(sc_)[:3]; sun.data.energy = se
        ramp.color_ramp.elements[0].color = M.srgb(hor); ramp.color_ramp.elements[1].color = M.srgb(top); bg.inputs["Strength"].default_value = ss
        # fade to black when the walls fall, back up the next day
        fade = 0.0
        if KW["fell"] <= t < S[11]: fade = sm((t - KW["fell"]) / 0.6)
        elif S[11] <= t < S[11] + 0.9: fade = 1 - sm((t - S[11]) / 0.9)
        bpy.context.scene.view_settings.exposure = ex - 9.0 * fade
        # ---- reset per-frame things ----
        for p in (dust, stars, hearts, petals, glows): p.begin()
        for ob in (T1, T2, T3):
            for c in [ob] + list(ob.children): c.hide_render = True
        ph.hide_render = True
        for c in ph.children_recursive: c.hide_render = True
        # ================= shots =================
        if setn == "ROOM": room_shot(t, sid, T0)
        elif setn == "TOWN": town_shot(t, sid, T0)
        else: rub_shot(t, sid, T0)
        bpy.context.view_layer.update()
        # ---- camera (after the people, so it can aim at them) ----
        if sid == 14:
            hp = head_w(momD); fp = hp
            look.aim(cam, hp + V(0.42, -0.62, 0.06) + V(-0.04, 0.06, 0) * sm((t - T0) / (end(13) - T0)), hp + V(0, 0, -0.02)); cam.data.lens = 40
        elif sid in (17, 18):
            pp = ph.matrix_world.translation.copy(); fp = pp
            if sid == 17: look.aim(cam, pp + V(0.05, -0.34 + 0.06 * sm((t - T0) / (end(16) - T0)), 0.02), pp); cam.data.lens = 50
            else: look.aim(cam, pp + V(0.0, -0.2 + 0.012 * sm((t - T0) / (end(17) - T0)), 0.0), pp + V(0, 0, -0.008)); cam.data.lens = 50
        else:
            pos, at, lens = cam_keys(CAMS[sid], t)
            look.aim(cam, o + pos, o + at); cam.data.lens = lens; fp = o + at
        cam.data.dof.focus_distance = max(0.05, (cam.location - fp).length)
        sh = shake_amt(t, sid)
        if sh:
            cam.location += V(math.sin(t * 47) * 0.6 + math.sin(t * 31 + 1) * 0.4, 0, math.sin(t * 39 + 2) * 0.5) * sh
            cam.rotation_quaternion = cam.rotation_quaternion @ Quaternion((0, 0, 1), math.sin(t * 29) * sh * 0.25)
        bpy.context.view_layer.update()
        if sid == 12 and t < T0 + 2.6:
            for c in [T3] + list(T3.children): c.hide_render = False
            a = sm((t - T0 - 0.1) / 0.3); q = cam.matrix_world.to_quaternion()
            T3.location = cam.location + (q @ V(0, 0.5, -2.0)); T3.rotation_mode = "QUATERNION"
            T3.rotation_quaternion = q @ Quaternion((1, 0, 0), -math.pi / 2); T3.scale = (0.85 + 0.15 * a,) * 3
        for p in (dust, stars, hearts, petals, glows): p.end(cam)

    # ---------------- ROOM ----------------
    def room_shot(t, sid, T0):
        o = ORG["ROOM"]; R = WR
        mom.show(True); babyC.hide_render = True
        for c in babyC.children_recursive: c.hide_render = True
        mom.root.rotation_euler = (0, 0, 0)
        qk = 0.0
        if sid >= 6: qk = 1.0 if sid > 6 else sm((t - KW["shaking"] + 0.1) / 0.4)
        # clock flips to 2:28 when the shaking starts
        P.set_clock(R["clock"], 2, 28 if (sid > 6 or (sid == 6 and t > KW["shaking"] - 0.1)) else 27)
        for k, cp in enumerate(R["cups"]):
            cp.rotation_euler = (qk * math.sin(t * 29 + k) * 0.25, qk * math.sin(t * 23 + k) * 0.2, 0)
        R["lamp"].rotation_euler = (qk * math.sin(t * 5 + 1) * 0.3, qk * math.sin(t * 6) * 0.45, 0)
        for c in R["cracks"]: c.hide_render = sid < 9
        for ch in R["chunks"]: ch.location = V(0, 0, -5)
        mom.set_mode("stand"); mom.root.location = o + V(0.05, 0.35, 0)
        babyR.parent = mom.body; babyR.location = (0.0, -0.21, 0.93); babyR.rotation_euler = (0.25 + math.sin(t * 2) * 0.03, 0, 0.1)
        blink = (t % 2.6) < 0.1
        if sid == 3:
            mom.set_arms(HOLD); mom.set_expr("smile", blink); mom.pose(t, tilt=-0.08)
            glows.place(o + V(0.25, 1.85, 1.6), 2.4, 0.35, cam=cam)
        elif sid == 4:
            babyC.hide_render = False
            for c in babyC.children_recursive: c.hide_render = False
            babyR.parent = None; babyR.location = o + V(0, 0, -5)
            mom.root.location = o + V(0.75, 0.55, 0); mom.root.rotation_euler = (0, 0, math.radians(-35))
            mom.set_arms((0.05, 0.0), (0.35, 0.55)); mom.set_expr("smile_closed"); mom.pose(t, lean=0.22, tilt=0.12)
            if t > KW["months"] - 0.2: hearts.place(o + V(1.35, 1.1, 1.0 + (t - KW["months"]) * 0.25), 0.14, 1 - sm((t - KW["months"] - 1.2) / 0.6), cam=cam)
            stars.place(o + V(1.55, 1.0, 0.95), 0.1 * sm((t - KW["months"]) * 3), 1 - sm((t - KW["months"] - 0.8) / 0.4), rot=t, cam=cam)
        elif sid in (5, 6):
            shock = sid == 6 and t > KW["shaking"] - 0.1
            mom.root.location = o + V(-1.62, -0.1, 0); mom.root.rotation_euler = (0, 0, math.radians(90))
            mom.set_mode("sit"); mom.set_arms(HOLD)
            mom.set_expr("shock" if shock else "smile", blink and not shock); mom.pose(t, tilt=0.05, shake=0.015 * qk)
            if shock:
                for k in range(8):
                    u = ((t - KW["shaking"]) * 1.2 + k * 0.137) % 1
                    dust.place(o + V(-1.6 + (k % 4) * 0.7, -0.8 + (k // 4) * 0.9, 2.7 - u * 2.4), 0.25, 0.5 * (1 - u), cam=cam)
            glows.place(o + V(0.25, 1.85, 1.6), 2.4, 0.3, cam=cam)
        elif sid == 9:
            mom.root.location = o + V(0.3, -0.2, 0); mom.set_arms(HOLD); mom.set_expr("shock"); mom.pose(t, shake=0.02, tilt=math.sin(t * 9) * 0.05)
            _falling(t, o, 10, 1.2, sz=1.0)
            _dust_room(t, o, 6, 0.45)
        elif sid in (10, 11):
            down = sm((t - (KW["dropped"] - 0.1)) / 0.45) if sid == 10 else 1.0
            cover = sm((t - (KW["covered"] - 0.1)) / 0.6) if sid == 10 else 1.0
            mom.root.location = o + V(0.3, -0.2, 0)
            mom.set_mode("kneel", down)
            tight = (0.0, 1.0) if cover < 0.5 else [mom.shoulder(-1), V(-0.2, -0.16, 0.86), V(-0.06, -0.22, 0.8)]
            tightR = (0.0, 1.0) if cover < 0.5 else [mom.shoulder(1), V(0.2, -0.16, 0.86), V(0.06, -0.22, 0.8)]
            mom.set_arms(tight, tightR)
            mom.set_expr("cry" if cover > 0.4 else "shock"); mom.pose(t, lean=0.55 * cover, nod=0.25 * cover, shake=0.012)
            mom.tears(t, cover > 0.4)
            babyR.location = (0.0, -0.21 + 0.03 * cover, 0.93 - 0.08 * cover)
            if sid == 10:
                _falling(t, o, 8, 1.1, sz=0.9); _dust_room(t, o, 5, 0.5)
            else:
                _falling(t, o, 20, 1.6, sz=2.2, heavy=True); _dust_room(t, o, 14, 0.9, big=True)
        if sid not in (10, 11): mom.tears(t, False)

    def _falling(t, o, n, rate, sz=1.0, heavy=False):
        for k in range(n):
            ch = WR["chunks"][k]
            u = ((t * rate + k * 0.173) % 1)
            x = 0.3 + (((k * 37) % 23) / 23 - 0.5) * (1.6 if heavy else 2.6); y = -0.2 + (((k * 53) % 19) / 19 - 0.5) * 1.8
            ch.location = V(x, y, max(0.05, 2.7 - u * u * 3.2)); ch.rotation_euler = (u * 6 + k, u * 4, k)
            ch.scale = (sz,) * 3

    def _dust_room(t, o, n, op, big=False):
        for k in range(n):
            u = (t * 0.3 + k * 0.17) % 1
            dust.place(o + V(0.3 + ((k * 7) % 11 / 11 - 0.5) * 3, -0.2 + ((k * 5) % 7 / 7 - 0.5) * 2, 0.3 + u * 1.5), (2.4 if big else 1.6) * (0.8 + u * 0.6), op * (1 - u * 0.5), rot=k, cam=cam)

    # ---------------- TOWN ----------------
    def town_shot(t, sid, T0):
        o = ORG["TOWN"]
        for b in WT["blocks"]:
            b["ob"].location = b["base"].copy(); b["ob"].rotation_euler = (0, 0, -b["dir"] * math.pi / 2)
            if sid == 7: b["ob"].location.x += math.sin(t * 40 + b["base"].y) * 0.1
            if sid == 8 and b["fall"]:
                u = sm((t - (KW["crashing"] - 0.8) - b["k"] * 0.12) / 1.6)
                b["ob"].location.z = b["base"].z - u * 14; b["ob"].rotation_euler = (u * 0.25 * b["dir"], u * 0.3 * b["dir"], -b["dir"] * math.pi / 2)
                b["ob"].location.x += math.sin(t * 40) * 0.12
                if u > 0.03:
                    for j in range(2): dust.place(b["base"] + V(-b["dir"] * 3.0, (j - 0.5) * 4, 2 + u * 5 + j), 9 + u * 8, 0.85 * min(1, u * 3), rot=j + b["k"], cam=cam)
        for k, w in enumerate(walkers):
            w.show(sid in (2, 8))
            if sid == 2:
                dirn = 1 if k % 2 else -1; side = -5.0 if k % 2 else 5.0
                y = ((k * 6.3 + t * 1.1 * dirn) % 60) + 0
                w.root.location = o + V(side + (k % 3) * 0.4, y, 0.14); w.root.rotation_euler = (0, 0, 0 if dirn < 0 else math.pi)
                w.walk(t * 0.9 + k * 0.31); w.set_expr("smile" if k % 3 else "neutral", (t + k) % 3 < 0.1); w.pose(t, breathe=0.5)
            elif sid == 8:
                y = 26 - (t - T0) * 4.5 - k * 1.6
                w.root.location = o + V(((k * 7) % 9 - 4) * 0.7, y, 0.0); w.root.rotation_euler = (0, 0, 0)
                w.walk((t - T0) * 1.8 + k * 0.27, run=True); w.set_expr("shock"); w.pose(t, breathe=0.5, lean=0.15)
        if sid == 2:
            for ob, t0, z, hold in ((T1, T0 + 0.1, 6.2, 4.0), (T2, KW["t228"] - 0.1, 4.8, 2.0)):
                if t0 <= t < t0 + hold:
                    for c in [ob] + list(ob.children): c.hide_render = False
                    a = sm((t - t0) / 0.3); ob.location = o + V(0, 6.0, z + (t - t0) * 0.05); ob.scale = (0.85 + 0.15 * a,) * 3
        if sid == 7:
            for k in range(8):
                u = sm((t - T0 - k * 0.25) / 2.5)
                dust.place(o + V(-130 + k * 37, 170 + (k % 3) * 40, 12 + u * 30), 30 + u * 40, 0.75 * u, rot=k, cam=cam)
        if sid == 8:
            for k in range(10):
                u = (t * 0.8 + k * 0.11) % 1
                dust.place(o + V(((k * 13) % 11 - 5) * 1.2, 6 + k * 2.2, 9 - u * 9), 0.7, 1.0, rot=u * 6, cam=cam)

    # ---------------- RUBBLE ----------------
    def rub_shot(t, sid, T0):
        o = ORG["RUB"]; B = WB
        for p in resc + [doc, momD, ghost]: p.show(False)
        babyB.parent = None
        for c in [babyB] + list(babyB.children_recursive): c.hide_render = False
        B["slab"].hide_render = sid not in (12, 13, 14)
        for pr in B["slab_props"]: pr.hide_render = sid not in (12, 13, 14)
        r0 = resc[0]
        loop_end = (sid == 20 and t >= KW["herself"] - 0.35)

        def hold(who, expr, tears=False, blink=True):
            who.show(True); who.root.location = o + V(0.1, -0.4, 0); who.root.rotation_euler = (0, 0, math.radians(-8))
            who.set_mode("stand"); who.set_arms(HOLD); who.set_expr(expr, blink and (t % 2.7) < 0.1); who.pose(t, tilt=-0.06)
            who.tears(t, tears)
            babyB.parent = who.body; babyB.location = (0.0, -0.21, 0.93); babyB.rotation_euler = (0.25 + math.sin(t * 1.5) * 0.02, 0, 0.1)

        def crowd(expr, crying=False, n=6):
            for k in range(n):
                p = resc[k + 1]; p.show(True)
                a = math.pi * (0.12 + k * (0.76 / (n - 1))); r = 1.55 + (k % 2) * 0.4
                p.root.location = o + V(math.cos(a) * r * 1.1, -0.4 + math.sin(a) * r * 0.55 + 0.25, 0)
                p.root.rotation_euler = (0, 0, -math.cos(a) * 0.5)
                p.set_mode("stand"); p.set_arms([p.shoulder(-1), V(-0.2, -0.12, 0.95), V(-0.06, -0.16, 1.22)] if crying and k % 2 == 0 else (-0.15, 0.0), (-0.15, 0.0))
                p.set_expr(expr, (t + k * 0.7) % 2.9 < 0.1); p.pose(t + k, tilt=(k % 3 - 1) * 0.06)
                p.tears(t + k * 0.2, crying)

        if sid == 1 or loop_end:
            cryk = sid == 1 and t > KW["cry"] - 0.3
            hold(r0, "cry" if cryk else "sad", tears=cryk, blink=not cryk)
            if sid == 1 and t > 2.4: crowd("sad")
            glows.place(babyB.matrix_world.translation + V(0.02, -0.12, 0.0), 0.5, 0.35 + 0.1 * math.sin(t * 3), cam=cam)
        elif sid == 12:
            babyB.location = o + V(0, 0, -5)
            for k in range(6):
                p = resc[k + 1]; p.show(True)
                x = -2.4 + k * 0.95
                p.root.location = o + V(x, 0.15 - (k % 2) * 0.55 + abs(x) * 0.25, 0.0); p.root.rotation_euler = (0, 0, math.pi + (0.4 if x < 0 else -0.4))
                sw = math.sin(t * 3.2 + k * 1.3)
                found = k == 2 and t > KW["found"] - 0.3
                if found:
                    p.root.rotation_euler = (0, 0, -0.3); p.set_arms((0.9, 0.0), (0.2, 0.0)); p.set_expr("shock"); p.pose(t, lean=-0.05)
                else:
                    p.set_arms((-0.25 + 0.25 * sw, 0.6), (-0.25 - 0.25 * sw, 0.6)); p.set_expr("deadpan"); p.pose(t, lean=0.3 + 0.12 * sw)
            momD.show(True); momD.root.location = o + V(0, 1.2, 0); _kneel_shield(momD)
            _motes(t, o)
        elif sid in (13, 14):
            babyB.location = o + V(0, 0, -5)
            momD.show(True); momD.root.location = o + V(0, 1.2, 0); _kneel_shield(momD)
            if sid == 13: stars.place(o + V(0.35, 1.0, 1.05), 0.14 * sm((t - KW["shield"]) * 3), 1 - sm((t - KW["shield"] - 0.8) / 0.4), rot=t, cam=cam)
            _motes(t, o)
        elif sid == 15:
            lift = sm((t - (KW["alive"] - 0.6)) / 1.1)
            r0.show(True); r0.root.location = o + V(0.1, -0.4, 0); r0.root.rotation_euler = (0, 0, math.radians(-8)); r0.set_mode("stand")
            r0.set_arms((lerp(-0.2, 0.0, lift), lerp(0.8, 1.0, lift))); r0.set_expr("smile" if lift > 0.6 else "shock"); r0.pose(t, lean=0.35 * (1 - lift), tilt=-0.05)
            r0.tears(t, lift > 0.85)
            bpy.context.view_layer.update()
            hw = r0.body.matrix_world @ V(0.0, -0.21, 0.93)
            babyB.location = (o + V(0.05, 0.55, 0.18)).lerp(hw, lift); babyB.rotation_euler = (lerp(-1.1, 0.25, lift), 0, 0.1)
            glows.place(hw + V(0.0, -0.1, 0.0), 1.0 * lift, 0.5 * lift, cam=cam)
            stars.place(hw + V(0.22, -0.12, 0.22), 0.12 * sm((t - KW["scratch"]) * 3), 1 - sm((t - KW["scratch"] - 0.8) / 0.4), rot=t, cam=cam)
            stars.place(hw + V(-0.2, -0.12, 0.18), 0.1 * sm((t - KW["asleep"]) * 3), 1 - sm((t - KW["asleep"] - 0.8) / 0.4), rot=-t, cam=cam)
        elif sid == 16:
            hold(doc, "shock" if t > KW["phone2"] - 0.1 else "smile")
            if t > KW["phone2"] - 0.1:
                _phone_at(doc, t)
                glows.place(ph.matrix_world.translation + V(0, -0.03, 0), 0.4, 0.5, cam=cam)
        elif sid in (17, 18):
            hold(doc, "sad"); _phone_at(doc, t)
            n = 0 if sid == 17 else sum(1 for x in [KW["dear"], KW["dear"] + 0.24, KW["survive"] - 0.28, KW["survive"] - 0.12, KW["survive"], KW["remember"] - 0.3, KW["remember"], KW["remember"] + 0.26, KW["love"] - 0.12, KW["love"], KW["love"] + 0.18] if t >= x - 0.04)
            for k, wd in enumerate(words): wd.hide_render = k >= n
            cursor.hide_render = (t * 2.2) % 1 > 0.55
            if n < len(words) and n > 0:
                wd = words[n - 1]; cursor.location = wd.location + V(0.0035 * len(Q.MSG_EN[n - 1]) + 0.001, 0, 0)
            elif n == 0: cursor.location = (-0.0235, -0.0069, 0.0098)
            else: cursor.hide_render = True
            if sid == 18 and t > KW["love"] - 0.1:
                hearts.place(ph.matrix_world @ V(0.012, -0.012, -0.005 + (t - KW["love"]) * 0.01), 0.012, 1 - sm((t - KW["love"] - 1.0) / 0.5), cam=cam)
        elif sid == 19:
            hold(doc, "cry", tears=True, blink=False); crowd("cry", crying=True)
        elif sid == 20 and not loop_end:
            hold(doc, "smile_closed", tears=True, blink=False); crowd("sad")
            op = sm((t - T0 - 0.2) / 1.2)
            ghost.show(op > 0.02); ghost.root.location = o + V(0.1, 0.45, 0.32 + math.sin(t * 1.4) * 0.03); ghost.spirit(op * 0.85)
            ghost.pose(t, tilt=0.06)
            glows.place(o + V(0.1, 0.5, 1.4), 2.4, 0.55 * op, cam=cam)
            if t > KW["moments"]: hearts.place(o + V(0.12, -0.5, 1.6 + ((t - KW["moments"]) % 2.4) * 0.2), 0.16, 1 - ((t - KW["moments"]) % 2.4) / 2.4, cam=cam)
            for k in range(24):
                u = (t * 0.2 + k * 0.0417 * 7) % 1
                petals.place(o + V(-2 + (k * 0.618 % 1) * 4, -0.6 + (k * 0.37 % 1) * 1.6, 3.4 - u * 3.3), 0.07, 1.0, rot=u * 9 + k, cam=cam)

    def _kneel_shield(p):
        p.set_mode("kneel"); p.root.rotation_euler = (0, 0, 0)
        p.set_arms([p.shoulder(-1), V(-0.24, -0.25, 0.62), V(-0.2, -0.36, 0.33)], [p.shoulder(1), V(0.24, -0.25, 0.62), V(0.2, -0.36, 0.33)])
        p.set_expr("peace"); p.pose(0.0, breathe=0.0, lean=0.38, nod=0.3)

    def _phone_at(who, t):
        ph.hide_render = False
        for c in ph.children_recursive:
            if not c.name.startswith("ph_en") and c.name != "ph_cursor": c.hide_render = False
        bpy.context.view_layer.update()
        p = who.body.matrix_world @ V(0.2, -0.36, 1.12)
        ph.location = p; ph.rotation_euler = (0.1, 0, -0.12)
        ph.scale = (1.4,) * 3
        bpy.context.view_layer.update()

    def _motes(t, o):
        for k in range(6):
            u = (t * 0.12 + k * 0.17) % 1
            dust.place(o + V(-2 + k * 0.8, 0.5 + (k % 3) * 0.6, 0.2 + u * 1.6), 1.4, 0.18 * (1 - u), rot=k, cam=cam)

    # a cheap per-shot culling helper for speed: nothing else to do here
    return {"start": 1, "end": NF, "update": update}
