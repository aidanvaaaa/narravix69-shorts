# Sets for "The Mother's Last Text": the Sichuan mountain town (street of tiled blocks, shop signs, poles and wires,
# lanterns, trees, bikes, cars, green peaks), her third-floor apartment, and the rubble the next morning (slabs,
# rebar, broken walls with exposed floors, rescue tent, floodlights, an excavator, an ambulance).
import bpy, math, random
from mathutils import Vector
from rc import mat as M, props as P


def _adopt(before, root):
    """parent every new top-level object to the set root"""
    for ob in bpy.data.objects:
        if ob.name not in before and ob.parent is None and ob is not root: ob.parent = root


def _root(name, origin):
    M.collection(name)
    r = bpy.data.objects.new(name + "_root", None); M.link(r)
    return r, set(o.name for o in bpy.data.objects)


def concrete_tex(seed=1):
    rnd = random.Random(seed)
    def p(a):
        a[..., :3] = M.hexf("#a39e94")
        h, w = a.shape[:2]
        import numpy as np
        rng = np.random.default_rng(seed)
        n = rng.random((h // 8, w // 8)); n = np.kron(n, np.ones((8, 8)))[:h, :w]
        a[..., :3] *= (0.85 + 0.25 * n)[..., None]
        for k in range(14):   # cracks
            x, y = rnd.randint(0, w), rnd.randint(0, h)
            for s in range(30):
                x += rnd.randint(-4, 4); y += rnd.randint(-1, 5)
                M.rect(a, x, y, x + 2, y + 2, M.hexf("#4a463e"))
        M.noise(a, 0.12, seed)
    return M.image("concrete%d" % seed, 256, 256, p)


def dust_tex():
    import numpy as np
    def p(a):
        h, w = a.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]
        al = np.zeros((h, w), np.float32); rng = np.random.default_rng(3)
        for k in range(18):
            cx, cy, r = rng.uniform(0.3, 0.7) * w, rng.uniform(0.3, 0.7) * h, rng.uniform(0.15, 0.3) * w
            al = np.maximum(al, np.clip(1 - np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / r, 0, 1) ** 1.6)
        a[..., :3] = 1.0; a[..., 3] = al * 0.9
    return M.image("dust", 256, 256, p)


def billboard_mat(name, img, col="#d8ccb8", emit=0.0):
    """soft camera-facing card: Mix(Transparent, lit or glowing colour) by the image alpha x a per-card factor"""
    if name in M._M: return M._M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    for nd in list(nt.nodes): nt.nodes.remove(nd)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    tx = nt.nodes.new("ShaderNodeTexImage"); tx.image = img
    mul = nt.nodes.new("ShaderNodeMath"); mul.operation = "MULTIPLY"; mul.inputs[1].default_value = 1.0
    nt.links.new(tx.outputs["Alpha"], mul.inputs[0])
    if emit:
        sh = nt.nodes.new("ShaderNodeEmission"); sh.inputs["Color"].default_value = M.srgb(col); sh.inputs["Strength"].default_value = emit
    else:
        sh = nt.nodes.new("ShaderNodeBsdfDiffuse"); sh.inputs["Color"].default_value = M.srgb(col)
    tr = nt.nodes.new("ShaderNodeBsdfTransparent"); mx = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(mul.outputs[0], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(sh.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs["Surface"])
    try: m.surface_render_method = "DITHERED"
    except Exception: pass
    m.use_backface_culling = False
    M._M[name] = m; m["mul"] = mul.name
    return m


# ======================= the town =======================
def town(origin):
    root, before = _root("TOWN", origin)
    W = {"blocks": []}
    road_img = M.image("road", 256, 512, _road)
    road = M.box("road", (-3.5, -20, -0.05), (3.5, 160, 0.0), M.mat("road", "#ffffff", rough=0.85, img=road_img)); P.uv_box(road, 0.14)
    walk = P.tiles_tex("walk", "#b8b2a6", "#8a867c", n=8, seed=8)
    for sx in (-1, 1):
        sw = M.box("walk", (sx * 3.5, -20, 0.0), (sx * 7.0, 160, 0.14), P.tex_mat("walk", walk, rough=0.9)); P.uv_box(sw, 0.5)
        M.box("curb", (sx * 3.5 - 0.1, -20, 0.0), (sx * 3.5 + 0.1, 160, 0.16), M.mat("curb", "#d8d4cc"), ink=0.01)
    rnd = random.Random(5)
    for k in range(9):
        for sx in (-1, 1):
            y = 4 + k * 9.5
            fl = 4 + (k * 3 + (sx > 0)) % 4
            b = P.apartment_block((sx * 11.0, y, 0), w=8.5, d=7.5, floors=fl, seed=k * 2 + (sx > 0), rot=-sx * math.pi / 2)
            W["blocks"].append({"ob": b, "base": b.location.copy(), "fall": (k * 7 + (sx > 0) * 3) % 5 < 3 and k < 7, "dir": sx, "k": k})
        # poles + wires + lanterns + trees + bikes along the street
        y = 2 + k * 9.5
        for sx in (-1, 1):
            M.cyl("pole", 0.09, 7.5, (sx * 4.0, y, 3.75), M.mat("pole", "#8a8478", rough=0.8), seg=10, ink=0.02)
            M.box("arm", (sx * 4.0 - 0.6, y - 0.05, 7.0), (sx * 4.0 + 0.6, y + 0.05, 7.1), M.mat("pole", "#8a8478"))
            tr = P.plant((sx * 5.6, y + 4.5, 0.14), h=1.0, seed=k + (sx > 0) * 10); tr.scale = (2.6, 2.6, 3.2)
            if rnd.random() < 0.5: _bike((sx * 6.2, y + 2.0, 0.14), rnd)
        M.tube("wire%d" % k, [(-4.0, y, 7.0), (0, y, 6.4), (4.0, y, 7.0)], 0.012, M.mat("wire", "#1a1a1a"))
        for j in range(5):
            x = -3 + j * 1.5
            P.chinese_knot((x, y, 6.25 + 0.0006 * x * x * 30), scale=2.2) if j % 2 == 0 else _lantern((x, y, 6.4 - 0.03 * (4 - x * x)))
    for k, (x, y, c) in enumerate(((-1.8, 18, "#e8443a"), (1.8, 34, "#3a8ad8"), (-1.8, 52, "#f4f4f4"), (1.8, 70, "#2a8a4a"))):
        _car((x, y, 0), c, rot=0 if x < 0 else math.pi)
    P.mountains((0, 40), n=16, rmin=120, rmax=330, seed=11)
    _adopt(before, root); root.location = origin
    return root, W


def _road(a):
    a[..., :3] = M.hexf("#55555a"); M.noise(a, 0.18, 4)
    for y in range(0, 512, 128): M.rect(a, 122, y, 134, y + 64, M.hexf("#ece4cc"))


def _lantern(loc):
    red = M.mat("lantern", "#e01e1e", rough=0.5, emit=0.5, sss=0.3)
    o = M.ellipsoid("lantern", (0.28, 0.28, 0.22), loc, red, ink=0.012)
    M.cyl("lant_cap", 0.12, 0.05, (loc[0], loc[1], loc[2] + 0.23), M.mat("knotgold", "#f2c230", rough=0.4, metal=0.5), seg=12)
    M.cyl("lant_cap2", 0.12, 0.05, (loc[0], loc[1], loc[2] - 0.23), M.mat("knotgold", "#f2c230", rough=0.4, metal=0.5), seg=12)
    for k in range(7): M.tube("lant_tas", [(loc[0] + (k - 3) * 0.015, loc[1], loc[2] - 0.26), (loc[0] + (k - 3) * 0.02, loc[1], loc[2] - 0.55)], 0.006, red, poly=True)
    return o


def _bike(loc, rnd):
    g = bpy.data.objects.new("bike", None); M.link(g); g.location = loc; g.rotation_euler = (0, 0, rnd.uniform(-0.3, 0.3))
    c = rnd.choice(["#2a2a30", "#c8261e", "#1e5ab0"])
    fm = M.mat("bike_" + c, c, rough=0.4, spec=0.5); tm = M.mat("tyre", "#1a1a1a", rough=0.8)
    for y in (-0.5, 0.5): M.torus("wheel", 0.3, 0.025, (0, y, 0.33), tm, g, rot=(0, math.pi / 2, 0), ink=0.004)
    M.tube("frame", [(0, -0.5, 0.33), (0, -0.05, 0.75), (0, 0.5, 0.33)], 0.02, fm, g, poly=True)
    M.tube("frame2", [(0, -0.05, 0.75), (0, 0.15, 0.33), (0, 0.5, 0.33)], 0.02, fm, g, poly=True)
    M.tube("bars", [(0, 0.42, 0.75), (0, 0.45, 0.95), (0.22, 0.45, 0.98)], 0.015, fm, g)
    M.box("seat", (-0.06, -0.15, 0.78), (0.06, 0.05, 0.82), tm, g, bevel=0.01)
    M.box("basket", (-0.15, 0.48, 0.75), (0.15, 0.75, 0.95), M.mat("basket", "#c8a060", rough=0.9), g, bevel=0.01, ink=0.004)
    return g


def _car(loc, col, rot=0.0):
    g = bpy.data.objects.new("car", None); M.link(g); g.location = loc; g.rotation_euler = (0, 0, rot)
    m = M.mat("car_" + col, col, rough=0.25, spec=0.7)
    M.box("car_body", (-0.85, -2.0, 0.3), (0.85, 2.0, 1.0), m, g, bevel=0.12, ink=0.015)
    M.box("car_cab", (-0.75, -1.0, 0.95), (0.75, 0.9, 1.55), m, g, bevel=0.15, ink=0.015)
    gl = M.mat("glass", "#4a6a8a", rough=0.15, spec=0.8)
    M.box("car_ws", (-0.7, -1.02, 1.0), (0.7, -0.98, 1.5), gl, g); M.box("car_rw", (-0.7, 0.88, 1.0), (0.7, 0.92, 1.5), gl, g)
    for sx in (-1, 1):
        M.box("car_sw", (sx * 0.76 - 0.01, -0.9, 1.02), (sx * 0.76 + 0.01, 0.8, 1.48), gl, g)
        for y in (-1.3, 1.3): M.cyl("tyre", 0.32, 0.22, (sx * 0.8, y, 0.32), M.mat("tyre", "#1a1a1a", rough=0.8), g, rot=(0, math.pi / 2, 0), seg=20, ink=0.008)
    for sx in (-0.55, 0.55): M.ellipsoid("headl", (0.14, 0.03, 0.09), (sx, -2.0, 0.7), M.emission("headlight", "#fff6dc", 1.5), g, seg=12, ring=8)
    return g


# ======================= the apartment =======================
def room(origin):
    root, before = _root("ROOM", origin)
    W = {}
    X0, X1, Y0, Y1, H = -2.2, 2.0, -3.2, 1.9, 2.75
    floor = M.box("floor", (X0, Y0, -0.05), (X1, Y1, 0.0), P.tex_mat("floor", P.planks_tex(), rough=0.45, spec=0.35)); P.uv_box(floor, 0.9)
    upper = M.mat("wall_up", "#f4ead8", rough=0.9, spec=0.1); lower = M.mat("wall_low", "#9cc4a8", rough=0.8, spec=0.15)
    rail = M.mat("rail", "#7a4e2e", rough=0.5, spec=0.3)
    wx0, wx1, wz0, wz1 = -0.5, 0.85, 0.88, 2.08
    for (a, b, z0, z1) in ((X0, wx0, 0, 0.95), (wx1, X1, 0, 0.95), (wx0, wx1, 0, wz0), (X0, wx0, 0.95, H), (wx1, X1, 0.95, H), (wx0, wx1, wz1, H)):
        M.box("bw", (a, Y1, z0), (b, Y1 + 0.12, z1), lower if z1 <= 0.95 else upper)
    M.box("lw_low", (X0 - 0.12, Y0, 0), (X0, Y1, 0.95), lower); M.box("lw_up", (X0 - 0.12, Y0, 0.95), (X0, Y1, H), upper)
    M.box("rw_low", (X1, Y0, 0), (X1 + 0.12, Y1, 0.95), lower); M.box("rw_up", (X1, Y0, 0.95), (X1 + 0.12, Y1, H), upper)
    M.box("fw", (X0, Y0 - 0.12, 0), (X1, Y0, H), upper)
    M.box("ceil", (X0, Y0, H), (X1, Y1, H + 0.1), M.mat("ceil", "#fbf6ec", rough=0.95))
    for (a, b) in ((X0, wx0), (wx1, X1)): M.box("rail_b", (a, Y1 - 0.02, 0.93), (b, Y1, 0.97), rail, ink=0.004)
    M.box("rail_l", (X0, Y0, 0.93), (X0 + 0.02, Y1, 0.97), rail, ink=0.004); M.box("rail_r", (X1 - 0.02, Y0, 0.93), (X1, Y1, 0.97), rail, ink=0.004)
    M.box("skirt_b", (X0, Y1 - 0.02, 0), (X1, Y1, 0.1), rail); M.box("skirt_l", (X0, Y0, 0), (X0 + 0.02, Y1, 0.1), rail)
    white = M.mat("wframe", "#f6f4ee", rough=0.4, spec=0.4)
    M.box("sill", (wx0 - 0.1, Y1 - 0.12, wz0 - 0.05), (wx1 + 0.1, Y1 + 0.12, wz0), white, bevel=0.01, ink=0.005)
    for x in (wx0, (wx0 + wx1) / 2, wx1): M.box("mull", (x - 0.03, Y1, wz0), (x + 0.03, Y1 + 0.06, wz1), white, ink=0.004)
    for z in (wz0, wz1, wz0 + 0.8): M.box("tran", (wx0, Y1, z - 0.03), (wx1, Y1 + 0.06, z + 0.03), white, ink=0.004)
    P.curtains(wx0 - 0.15, wx1 + 0.15, wz1 + 0.2, Y1, "#e88aa0", h=1.75)
    P.plant((wx1 - 0.2, Y1 - 0.02, wz0), h=0.45, seed=7).scale = (0.6, 0.6, 0.6)
    M.cyl("jar", 0.05, 0.14, (wx0 + 0.15, Y1 - 0.02, wz0 + 0.07), M.mat("jar", "#cfe8e0", rough=0.1, spec=0.7), seg=16, ink=0.004)
    _, W["clock"] = P.wall_clock((-1.25, Y1 - 0.03, 2.15), 2, 27)
    P.chinese_knot((1.25, Y1 - 0.03, 1.55), scale=1.4)
    P.fu_sign((-1.25, Y1 - 0.01, 1.45), size=0.34)
    from scenes.quake_test import _calendar, _photo, _wedding, _rug, _uv01
    P.picture((X0 + 0.02, 0.6, 1.55), 0.42, 0.58, img=M.image("calendar", 256, 352, _calendar), frame="#c8261e", rot=(math.pi / 2, 0, math.pi / 2))
    P.picture((X0 + 0.02, -0.4, 1.7), 0.5, 0.36, img=M.image("photo", 256, 192, _photo), rot=(math.pi / 2, 0, math.pi / 2))
    P.picture((1.6, Y1 - 0.01, 2.05), 0.3, 0.4, img=M.image("wedding", 192, 256, _wedding), frame="#d8a830")
    P.sofa((X0 + 0.45, -0.1, 0), rot=math.pi / 2, col="#5e86a8", w=1.8)
    P.table((-0.95, -0.2, 0), w=0.95, d=0.55, rot=math.pi / 2)
    P.thermos((-0.95, 0.05, 0.42))
    W["cups"] = [P.cup((-1.05, -0.25, 0.42), "#f4f4f4", name="cupA"), P.cup((-0.85, -0.38, 0.42), "#e8443a", name="cupB")]
    P.bowl_fruit((-0.95, -0.5, 0.42))
    P.cabinet((-1.35, Y1 - 0.25, 0), w=1.3); P.crt_tv((-1.35, Y1 - 0.25, 0.55))
    P.crib((1.35, 1.15, 0))
    P.plant((-0.75, Y1 - 0.3, 0), h=1.1, seed=3)
    P.bookshelf((X1 - 0.18, -0.6, 0), rot=math.pi / 2, h=1.7)
    W["lamp"] = P.ceiling_lamp((0.2, 0.2, H))
    rug = M.box("rug", (-0.9, -1.2, 0.0), (1.0, 1.0, 0.012), M.mat("rug", "#ffffff", rough=0.95, sheen=0.6, img=M.image("rug", 256, 256, _rug)), bevel=0.006); _uv01(rug)
    M.box("radiator", (wx0 + 0.1, Y1 - 0.12, 0.15), (wx1 - 0.1, Y1 - 0.02, 0.7), M.mat("radiator", "#e8e4dc", rough=0.4, spec=0.4), bevel=0.02, ink=0.005)
    for k, x in enumerate((0.9, 1.05)):
        M.ellipsoid("slipper%d" % k, (0.05, 0.12, 0.025), (x, -1.0, 0.025), M.mat("slipper", "#e85a8a", rough=0.8), ink=0.004).rotation_euler = (0, 0, 0.3)
    # crack decals (shown during the quake) and a pool of falling chunks
    W["cracks"] = [_crack((x, Y1 - 0.005, z), s, rot=(math.pi / 2, 0, 0)) for x, z, s in ((-0.9, 2.2, 1.2), (1.5, 1.4, 0.9), (0.2, 2.45, 1.0))]
    W["cracks"] += [_crack((X0 + 0.005, y, 2.0), 1.1, rot=(math.pi / 2, 0, math.pi / 2)) for y in (-1.2, 1.0)]
    conc = M.mat("chunk", "#c8c0b0", rough=0.9)
    W["chunks"] = [M.ellipsoid("chunk%d" % k, (0.05 + 0.05 * (k % 3), 0.05 + 0.04 * (k % 2), 0.04 + 0.03 * (k % 4)), (0, 0, -5), conc, seg=6, ring=4, ink=0.006) for k in range(26)]
    # outside the window: the neighbouring blocks below and the peaks
    for k, (x, y) in enumerate(((-16, 40), (-5, 52), (8, 44), (20, 56), (-28, 60))):
        P.apartment_block((x, y, -12.0), w=8, d=6, floors=3 + k % 2, seed=k + 2)
    M.box("ground_out", (-80, 8, -12.2), (80, 140, -12.0), M.mat("ground_out", "#7a9a5a", rough=1.0))
    P.mountains((0, Y1), n=13, rmin=130, rmax=320, seed=4)
    # room lights
    W["key"] = P.area((-1.3, -1.4, 2.3), (0.05, 0.3, 1.3), "#ffd8b8", energy=140, size=1.4, name="Key")
    W["fill"] = P.area((1.5, -1.2, 1.4), (0.0, 0.3, 1.1), "#9ab8ff", energy=45, size=1.6, name="Fill", shadow=False)
    W["bulb"] = P.point((0.2, 0.2, 2.15), "#ffd8a0", energy=30, radius=0.1)
    _adopt(before, root); root.location = origin
    W["root"] = root
    return root, W


def _crack(loc, s, rot):
    import numpy as np
    def p(a):
        a[..., :3] = M.hexf("#2a2018"); a[..., 3] = 0
        rnd = random.Random(int(loc[0] * 10 + loc[2] * 7))
        def br(x, y, ang, n, w):
            for i in range(n):
                ang += rnd.uniform(-0.5, 0.5); x2, y2 = x + math.cos(ang) * 9, y + math.sin(ang) * 9
                for t in range(10):
                    xx, yy = int(x + (x2 - x) * t / 10), int(y + (y2 - y) * t / 10)
                    a[max(0, yy - w):yy + w + 1, max(0, xx - w):xx + w + 1, 3] = 1
                x, y = x2, y2
                if rnd.random() < 0.12 and w > 0: br(x, y, ang + rnd.choice([-1, 1]) * 0.9, n // 2, w - 1)
        br(128, 0, math.pi / 2, 30, 2)
    img = M.image("crack%d" % int(abs(loc[0] * 100 + loc[2] * 10)), 256, 256, p)
    m = billboard_mat("crack_" + img.name, img, "#2a2018")
    ob = M.mesh_from("crack", [(-s / 2, -s / 2, 0), (s / 2, -s / 2, 0), (s / 2, s / 2, 0), (-s / 2, s / 2, 0)], [(0, 1, 2, 3)], m, smooth_=False)
    ob.data.uv_layers.new(); uv = ob.data.uv_layers.active.data
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uv[i].uv = c
    ob.location = loc; ob.rotation_euler = rot
    ob.hide_render = True
    return ob


# ======================= the rubble =======================
def rubble(origin):
    root, before = _root("RUB", origin)
    W = {}
    rnd = random.Random(7)
    ct = concrete_tex(2)
    conc = M.mat("concrete", "#ffffff", rough=0.9, img=ct)
    dirt = M.mat("dirt", "#b0a490", rough=1.0)
    g = M.box("rub_ground", (-40, -30, -0.05), (40, 60, 0.0), dirt)
    rebar = M.mat("rebar", "#6a4a32", rough=0.6, metal=0.4)
    # the pile: broken floor slabs, tilted, behind and around the kneeling spot (kept clear in front for the people)
    for k in range(70):
        a = rnd.uniform(0, 2 * math.pi); d = rnd.uniform(2.2, 11)
        x, y = math.cos(a) * d, 3.0 + math.sin(a) * d * 0.8
        if y < 1.2 and abs(x) < 4.5: continue
        w, l = rnd.uniform(1.0, 3.4), rnd.uniform(0.8, 2.6)
        s = M.box("slab%d" % k, (-w / 2, -l / 2, -0.11), (w / 2, l / 2, 0.11), conc, bevel=0.02, ink=0.012)
        P.uv_box(s, 0.6)
        s.location = (x, y, rnd.uniform(0.1, 1.6) * (1 if d > 3 else 0.5)); s.rotation_euler = (rnd.uniform(-0.6, 0.6), rnd.uniform(-0.5, 0.5), rnd.uniform(0, 3))
        if k % 3 == 0:
            for n in range(4):
                M.tube("rebar", [Vector(s.location) + Vector(((n - 1.5) * 0.15, 0, 0.1)), Vector(s.location) + Vector(((n - 1.5) * 0.2 + rnd.uniform(-0.2, 0.2), rnd.uniform(-0.3, 0.3), 0.7 + rnd.uniform(0, 0.6)))], 0.012, rebar, poly=True)
    for k in range(120):
        x, y = rnd.uniform(-9, 9), rnd.uniform(-4, 12)
        if y < 0.9 and abs(x) < 2.6: continue
        M.ellipsoid("rock%d" % k, (rnd.uniform(0.06, 0.25),) * 3, (x, y, 0.05), conc, seg=6, ring=4, ink=0.006).rotation_euler = (rnd.random(), rnd.random(), rnd.random())
    # standing broken walls with exposed floors (the rest of the building)
    for k, (x, y, w, h, rz) in enumerate(((-4.5, 9, 6, 9, 0.05), (4.0, 11, 5, 12, -0.08), (-11, 14, 7, 7, 0.2), (11, 16, 7, 10, -0.25))):
        wb = bpy.data.objects.new("wallbit", None); M.link(wb); wb.location = (x, y, 0); wb.rotation_euler = (0, 0, rz)
        M.box("wall", (-w / 2, -0.15, 0), (w / 2, 0.15, h), conc, wb, ink=0.02)
        for f in range(1, int(h // 3) + 1):
            M.box("floorstub", (-w / 2, -1.2, f * 3 - 0.15), (w / 2 * rnd.uniform(0.3, 0.9), 0.0, f * 3 + 0.05), conc, wb, ink=0.012)
            for n in range(5): M.tube("wr", [(-w / 2 + n * 0.7 + 0.3, -1.2, f * 3), (-w / 2 + n * 0.7 + 0.4, -1.6 - rnd.random() * 0.4, f * 3 - 0.2 - rnd.random() * 0.4)], 0.015, rebar, wb, poly=True)
            win = M.box("hole", (-0.6, -0.17, f * 3 - 2.0), (0.6, 0.17, f * 3 - 0.8), M.mat("hole", "#2a2622", rough=1.0), wb)
            win.location.x = rnd.uniform(-w / 3, w / 3)
    # the slab she held up (shown only while she is still there)
    W["slab"] = M.box("herslab", (-1.3, -0.8, -0.1), (1.3, 0.8, 0.1), conc, bevel=0.02, ink=0.012)
    P.uv_box(W["slab"], 0.6); W["slab"].location = (0.0, 1.2, 1.28); W["slab"].rotation_euler = (0.08, 0.12, 0.0)
    W["slab_props"] = [M.box("prop1", (-1.35, 0.7, 0), (-0.95, 1.7, 1.18), conc, bevel=0.02, ink=0.01), M.box("prop2", (0.95, 0.6, 0), (1.35, 1.6, 1.38), conc, bevel=0.02, ink=0.01)]
    # rescue camp
    _tent((-6.5, -1.5, 0), rot=0.4)
    for x, y in ((-4.2, 5.5), (5.0, 4.5)): _floodlight((x, y, 0))
    _excavator((6.5, 3.5, 0), rot=-0.7)
    _ambulance((-8.5, -5.5, 0), rot=0.9)
    M.cyl("thermos_lost", 0.055, 0.28, (1.6, 0.4, 0.05), M.mat("th_#d8342a", "#d8342a", rough=0.35, spec=0.6), seg=24, rot=(math.pi / 2, 0, 0.7), ink=0.005)
    M.ellipsoid("lost_shoe", (0.05, 0.12, 0.04), (-1.8, 0.2, 0.04), M.mat("slipper", "#e85a8a", rough=0.8), ink=0.004).rotation_euler = (0, 0, 1.0)
    P.mountains((0, 10), n=14, rmin=110, rmax=320, seed=12, col="#5a8a5a", far="#9ab4ac")
    _adopt(before, root); root.location = origin
    W["root"] = root
    return root, W


def _tent(loc, rot=0.0):
    g = bpy.data.objects.new("tent", None); M.link(g); g.location = loc; g.rotation_euler = (0, 0, rot)
    blue = M.mat("tent", "#2a6ad0", rough=0.7, sheen=0.3)
    M.mesh_from("tent_roof", [(-2, -1.5, 2.0), (2, -1.5, 2.0), (2, 1.5, 2.0), (-2, 1.5, 2.0), (0, 0, 2.8)], [(0, 1, 4), (1, 2, 4), (2, 3, 4), (3, 0, 4)], blue, g, smooth_=False, ink=0.02)
    for sx in (-2, 2):
        for sy in (-1.5, 1.5): M.cyl("tpole", 0.04, 2.0, (sx, sy, 1.0), M.mat("chrome", "#d8d8dc", rough=0.2, metal=0.9), g, seg=8)
    M.box("tent_back", (-2, 1.48, 0), (2, 1.52, 2.0), blue, g, ink=0.01)
    M.box("redcross_bg", (-0.45, -1.55, 2.05), (0.45, -1.53, 2.6), M.mat("white", "#f6f6f6"), g)
    M.box("rc1", (-0.3, -1.57, 2.25), (0.3, -1.55, 2.4), M.mat("red", "#d81e1e"), g); M.box("rc2", (-0.075, -1.57, 2.1), (0.075, -1.55, 2.55), M.mat("red", "#d81e1e"), g)
    M.text("tent_txt", "救援", 0.28, (1.1, -1.56, 1.75), M.emission("tenttxt", "#ffffff", 1.0), g)
    for k in range(3): M.box("crate", (-1.6 + k * 0.6, 0.4, 0), (-1.1 + k * 0.6, 0.9, 0.45), M.mat("crate", "#c8a060", rough=0.9), g, bevel=0.02, ink=0.006)
    return g


def _floodlight(loc):
    g = bpy.data.objects.new("flood", None); M.link(g); g.location = loc
    m = M.mat("floodpole", "#e8c020", rough=0.5)
    for a in range(3): M.tube("leg", [(math.cos(a * 2.1) * 0.6, math.sin(a * 2.1) * 0.6, 0), (0, 0, 3.5)], 0.03, m, g, poly=True)
    M.box("lamp", (-0.45, -0.1, 3.5), (0.45, 0.15, 3.9), M.mat("floodbox", "#2a2a2a"), g, bevel=0.03, ink=0.01)
    M.box("lampface", (-0.4, -0.12, 3.55), (0.4, -0.1, 3.85), M.emission("floodface", "#fff6dc", 4.0), g)
    return g


def _excavator(loc, rot=0.0):
    g = bpy.data.objects.new("exc", None); M.link(g); g.location = loc; g.rotation_euler = (0, 0, rot)
    y = M.mat("excy", "#f2b81e", rough=0.45, spec=0.4); dk = M.mat("excdk", "#2a2a2a", rough=0.7)
    for sx in (-1, 1): M.box("track", (sx * 1.1 - 0.35, -1.6, 0), (sx * 1.1 + 0.35, 1.6, 0.7), dk, g, bevel=0.25, ink=0.015)
    M.box("deck", (-1.3, -1.4, 0.7), (1.3, 1.4, 1.2), y, g, bevel=0.06, ink=0.015)
    M.box("cab", (0.1, -1.2, 1.2), (1.2, 0.1, 2.6), y, g, bevel=0.08, ink=0.015)
    M.box("cabglass", (0.15, -1.22, 1.6), (1.15, -1.2, 2.45), M.mat("glass", "#4a6a8a", rough=0.15, spec=0.8), g)
    M.box("engine", (-1.3, 0.4, 1.2), (0.0, 1.4, 2.0), y, g, bevel=0.06, ink=0.015)
    boom = M.tube("boom", [(-0.5, -1.0, 1.5), (-0.5, -2.8, 4.0), (-0.5, -4.6, 2.2)], 0.22, y, g, poly=True, ink=0.015)
    M.box("bucket", (-0.9, -5.2, 0.6), (-0.1, -4.4, 1.6), dk, g, bevel=0.1, ink=0.012)
    return g


def _ambulance(loc, rot=0.0):
    g = bpy.data.objects.new("amb", None); M.link(g); g.location = loc; g.rotation_euler = (0, 0, rot)
    w = M.mat("ambw", "#f6f6f2", rough=0.35, spec=0.5)
    M.box("amb_body", (-1.0, -2.6, 0.35), (1.0, 2.0, 2.4), w, g, bevel=0.1, ink=0.02)
    M.box("amb_cab", (-1.0, -3.6, 0.35), (1.0, -2.5, 1.7), w, g, bevel=0.15, ink=0.02)
    M.box("amb_stripe", (-1.02, -3.6, 1.0), (1.02, 2.0, 1.2), M.mat("red", "#d81e1e"), g)
    M.box("amb_light", (-0.5, -2.7, 2.4), (0.5, -2.4, 2.55), M.emission("amblight", "#ff3a3a", 3.0), g)
    for sx in (-1, 1):
        for yy in (-2.8, 1.2): M.cyl("tyre", 0.36, 0.25, (sx * 0.95, yy, 0.36), M.mat("tyre", "#1a1a1a", rough=0.8), g, rot=(0, math.pi / 2, 0), seg=20, ink=0.008)
    return g


# ======================= the phone =======================
MSG_EN = ["Dear", "baby,", "if", "you", "survive,", "please", "remember", "that", "I", "love", "you."]
ASSETS = __import__("os").path.join(__import__("os").path.dirname(__import__("os").path.abspath(__file__)), "..", "assets", "phone")


def phone(parent=None):
    """an old candy-bar phone; the screen shows a pre-drawn image: screens[(n_words, cursor)]"""
    import os
    g = bpy.data.objects.new("phone", None); M.link(g, parent)
    M.box("ph_body", (-0.032, -0.006, -0.068), (0.032, 0.006, 0.068), M.mat("phbody", "#2a2c32", rough=0.3, spec=0.6), g, bevel=0.006, ink=0.0015)
    M.box("ph_bezel", (-0.029, -0.0063, -0.016), (0.029, -0.006, 0.058), M.mat("phbezel", "#121316", rough=0.2, spec=0.7), g)
    screens = {}
    for n in range(len(MSG_EN) + 1):
        for c in (0, 1):
            img = bpy.data.images.load(os.path.join(ASSETS, f"scr_{n}_{c}.png")); img.colorspace_settings.name = "sRGB"
            screens[(n, c)] = img
    m = bpy.data.materials.new("phscreen"); m.use_nodes = True; nt = m.node_tree
    for nd in list(nt.nodes): nt.nodes.remove(nd)
    out = nt.nodes.new("ShaderNodeOutputMaterial"); em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = 1.15
    tx = nt.nodes.new("ShaderNodeTexImage"); tx.image = screens[(0, 1)]; tx.name = "scr"
    nt.links.new(tx.outputs["Color"], em.inputs["Color"]); nt.links.new(em.outputs[0], out.inputs["Surface"])
    w, h = 0.054, 0.067
    scr = M.mesh_from("ph_scr", [(-w / 2, -0.0066, 0.021 - h / 2), (w / 2, -0.0066, 0.021 - h / 2), (w / 2, -0.0066, 0.021 + h / 2), (-w / 2, -0.0066, 0.021 + h / 2)], [(0, 3, 2, 1)], m, g, smooth_=False)
    scr.data.uv_layers.new(); uv = scr.data.uv_layers.active.data
    for i, c in enumerate([(0, 0), (0, 1), (1, 1), (1, 0)]): uv[i].uv = c
    for r in range(4):
        for c in range(3): M.box("key", (-0.022 + c * 0.016 - 0.006, -0.0068, -0.063 + r * 0.011), (-0.022 + c * 0.016 + 0.006, -0.0062, -0.057 + r * 0.011), M.mat("phkey", "#4a4c54", rough=0.4), g, bevel=0.0015)
    return g, screens, tx
