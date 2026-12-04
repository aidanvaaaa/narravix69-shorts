# Reusable set pieces: wood floors, two-tone walls, windows with a view, furniture, kitchenware, plants, books,
# lamps, mountains and sky.  Everything is built from primitives with bevels and ink so it reads as one cartoon world.
import bpy, math, random
from mathutils import Vector
from . import mat as M


def world_sky(top="#5f8fd0", hor="#f3dcc4", strength=1.0, sun_dir=None):
    w = bpy.context.scene.world or bpy.data.worlds.new("W"); bpy.context.scene.world = w
    w.use_nodes = True; nt = w.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputWorld"); bg = nt.nodes.new("ShaderNodeBackground")
    tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ"); ramp = nt.nodes.new("ShaderNodeValToRGB")
    nt.links.new(tc.outputs["Generated"], sep.inputs[0])
    norm = nt.nodes.new("ShaderNodeVectorMath"); norm.operation = "NORMALIZE"
    nt.links.new(tc.outputs["Generated"], norm.inputs[0])
    # use the view direction: Generated on the world is the direction vector
    nt.links.new(norm.outputs[0], sep.inputs[0])
    ramp.color_ramp.elements[0].position = 0.0; ramp.color_ramp.elements[0].color = M.srgb(hor)
    ramp.color_ramp.elements[1].position = 0.45; ramp.color_ramp.elements[1].color = M.srgb(top)
    nt.links.new(sep.outputs["Z"], ramp.inputs[0]); nt.links.new(ramp.outputs[0], bg.inputs["Color"])
    bg.inputs["Strength"].default_value = strength
    # the sky shows at full brightness to the camera but lights the world only a little, so shadows stay in the
    # blue shadow tone of the toon shading
    amb = nt.nodes.new("ShaderNodeBackground"); amb.name = "ambient"; amb.inputs["Strength"].default_value = 0.12
    nt.links.new(ramp.outputs[0], amb.inputs["Color"])
    lp = nt.nodes.new("ShaderNodeLightPath"); mx = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lp.outputs["Is Camera Ray"], mx.inputs[0]); nt.links.new(amb.outputs[0], mx.inputs[1]); nt.links.new(bg.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], out.inputs["Surface"])
    return w


def sun(direction, col="#ffd9b0", energy=4.0, angle=2.0, name="Sun"):
    ld = bpy.data.lights.new(name, "SUN"); ld.energy = energy; ld.color = M.srgb(col)[:3]; ld.angle = math.radians(angle)
    ob = bpy.data.objects.new(name, ld); M.link(ob)
    d = Vector(direction).normalized()
    ob.rotation_mode = "QUATERNION"; ob.rotation_quaternion = (-d).to_track_quat("-Z", "Y")
    return ob


def area(loc, look, col="#ffffff", energy=100.0, size=1.0, name="Area", shadow=True):
    ld = bpy.data.lights.new(name, "AREA"); ld.energy = energy; ld.color = M.srgb(col)[:3]; ld.size = size
    try: ld.use_shadow = shadow
    except Exception: pass
    ob = bpy.data.objects.new(name, ld); M.link(ob); ob.location = loc
    d = Vector(look) - Vector(loc); ob.rotation_mode = "QUATERNION"; ob.rotation_quaternion = d.to_track_quat("-Z", "Y")
    return ob


def point(loc, col="#ffd8a0", energy=60.0, radius=0.1, name="Pt"):
    ld = bpy.data.lights.new(name, "POINT"); ld.energy = energy; ld.color = M.srgb(col)[:3]; ld.shadow_soft_size = radius
    ob = bpy.data.objects.new(name, ld); M.link(ob); ob.location = loc
    return ob


def haze(center, size, density=0.02, col="#fff2e0"):
    """a box of volume scatter so sun beams show"""
    ob = M.box("haze", tuple(center[i] - size[i] / 2 for i in range(3)), tuple(center[i] + size[i] / 2 for i in range(3)))
    m = bpy.data.materials.new("haze"); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    o = nt.nodes.new("ShaderNodeOutputMaterial"); v = nt.nodes.new("ShaderNodeVolumePrincipled")
    v.inputs["Density"].default_value = density; v.inputs["Color"].default_value = M.srgb(col)
    try: v.inputs["Anisotropy"].default_value = 0.4
    except Exception: pass
    nt.links.new(v.outputs[0], o.inputs["Volume"])
    ob.data.materials.append(m)
    ob.visible_shadow = False
    return ob


# ---------------- textures ----------------
def planks_tex(name="planks", base="#a8703e", w=512, h=512, rows=8, seed=3):
    rnd = random.Random(seed)
    def p(a):
        rh = h // rows
        for r in range(rows):
            x = -rnd.randint(0, 200)
            while x < w:
                L = rnd.randint(140, 300)
                c = M.hexf(base) * (0.82 + rnd.random() * 0.3)
                M.rect(a, x, r * rh, x + L, (r + 1) * rh, c)
                for k in range(6):   # grain
                    yy = r * rh + rnd.randint(2, rh - 3)
                    M.rect(a, x + rnd.randint(0, L // 2), yy, x + rnd.randint(L // 2, L), yy + 1, c * 0.86)
                M.rect(a, x, r * rh, x + 3, (r + 1) * rh, M.hexf("#3a2414"))
                x += L
            M.rect(a, 0, (r + 1) * rh - 3, w, (r + 1) * rh, M.hexf("#3a2414"))
        M.noise(a, 0.05, seed)
    return M.image(name, w, h, p)


def tiles_tex(name, base="#e8e4da", grout="#b8b2a6", n=8, w=512, seed=5):
    rnd = random.Random(seed)
    def p(a):
        s = w // n
        a[..., :3] = M.hexf(grout)
        for i in range(n):
            for j in range(n):
                M.rect(a, i * s + 3, j * s + 3, (i + 1) * s - 3, (j + 1) * s - 3, M.hexf(base) * (0.94 + rnd.random() * 0.08))
        M.noise(a, 0.04, seed)
    return M.image(name, w, w, p)


def uv_box(ob, scale=1.0):
    """cube-projected UVs in world units (so textures tile at a fixed size)"""
    import bmesh
    me = ob.data
    bm = bmesh.new(); bm.from_mesh(me)
    uv = bm.loops.layers.uv.verify()
    sx, sy, sz = ob.scale
    for f in bm.faces:
        n = f.normal; ax = max(range(3), key=lambda i: abs(n[i]))
        for l in f.loops:
            v = l.vert.co; v = Vector((v.x * sx, v.y * sy, v.z * sz))
            u = (v.y, v.z) if ax == 0 else (v.x, v.z) if ax == 1 else (v.x, v.y)
            l[uv].uv = (u[0] * scale, u[1] * scale)
    bm.to_mesh(me); bm.free()


def tex_mat(name, img, rough=0.75, spec=0.2):
    return M.mat(name, "#ffffff", rough=rough, spec=spec, img=img)


# ---------------- furniture ----------------
def sofa(loc, rot=0.0, col="#5e86a8", w=1.7, parent=None):
    g = bpy.data.objects.new("sofa", None); M.link(g, parent); g.location = loc; g.rotation_euler = (0, 0, rot)
    m = M.mat("sofa_" + col, col, rough=0.9, sheen=0.6)
    M.box("sofa_base", (-w / 2, -0.4, 0.08), (w / 2, 0.42, 0.42), m, g, bevel=0.05, ink=0.008)
    M.box("sofa_back", (-w / 2, 0.22, 0.3), (w / 2, 0.42, 0.88), m, g, bevel=0.07, ink=0.008)
    for sx in (-1, 1): M.box("sofa_arm", (sx * w / 2 - 0.13, -0.4, 0.3), (sx * w / 2 + 0.03, 0.42, 0.65), m, g, bevel=0.06, ink=0.008)
    for k, c in enumerate(["#f2c230", "#e8443a"]):
        cu = M.box("cushion%d" % k, (-0.2, -0.08, 0.0), (0.2, 0.08, 0.36), M.mat("cush_" + c, c, rough=0.9, sheen=0.6), g, bevel=0.06, ink=0.007)
        cu.location = ((-0.45 + k * 0.85), 0.16, 0.62); cu.rotation_euler = (-0.25, 0, 0.15 - k * 0.3)
    for sx in (-1, 1):
        for sy in (-1, 1): M.cyl("sofa_leg", 0.025, 0.08, (sx * (w / 2 - 0.08), sy * 0.33, 0.04), M.mat("darkwood", "#3a2414"), g, seg=10)
    # a crocheted lace runner on the backrest (a very common touch)
    M.box("lace", (-0.35, 0.18, 0.86), (0.35, 0.44, 0.895), M.mat("lace", "#fbf7ee", rough=0.9), g, bevel=0.01)
    return g


def table(loc, w=1.0, d=0.6, h=0.42, col="#8a5a36", parent=None, rot=0.0):
    g = bpy.data.objects.new("table", None); M.link(g, parent); g.location = loc; g.rotation_euler = (0, 0, rot)
    m = M.mat("wood_" + col, col, rough=0.5, spec=0.35)
    M.box("top", (-w / 2, -d / 2, h - 0.04), (w / 2, d / 2, h), m, g, bevel=0.012, ink=0.006)
    for sx in (-1, 1):
        for sy in (-1, 1): M.box("leg", (sx * (w / 2 - 0.06) - 0.025, sy * (d / 2 - 0.06) - 0.025, 0), (sx * (w / 2 - 0.06) + 0.025, sy * (d / 2 - 0.06) + 0.025, h - 0.04), m, g, bevel=0.005, ink=0.005)
    return g


def thermos(loc, col="#d8342a", parent=None):
    g = bpy.data.objects.new("thermos", None); M.link(g, parent); g.location = loc
    M.cyl("th_body", 0.055, 0.28, (0, 0, 0.14), M.mat("th_" + col, col, rough=0.35, spec=0.6), g, seg=24, ink=0.005)
    M.cyl("th_cap", 0.045, 0.06, (0, 0, 0.31), M.mat("chrome", "#d8d8dc", rough=0.2, metal=0.9), g, seg=20, ink=0.004)
    M.cyl("th_band", 0.057, 0.04, (0, 0, 0.2), M.mat("th_gold", "#f2c230", rough=0.35, metal=0.4), g, seg=24)
    return g


def cup(loc, col="#f4f4f4", parent=None, name="cup"):
    c = M.cyl(name, 0.04, 0.085, (loc[0], loc[1], loc[2] + 0.0425), M.mat("cup_" + col, col, rough=0.3, spec=0.5), parent, seg=20, r2=0.045, ink=0.004)
    M.cyl(name + "_tea", 0.039, 0.002, (0, 0, 0.03), M.mat("tea", "#8a5a1e", rough=0.1, spec=0.6), c, seg=16)
    return c


def bowl_fruit(loc, parent=None):
    g = bpy.data.objects.new("fruit", None); M.link(g, parent); g.location = loc
    M.cyl("bowl", 0.11, 0.06, (0, 0, 0.03), M.mat("bowl", "#f4f0e6", rough=0.3, spec=0.5), g, seg=24, r2=0.15, ink=0.004)
    om = M.mat("orange", "#f08a1e", rough=0.5, spec=0.3)
    for k, (x, y, z) in enumerate([(-0.05, 0, 0.09), (0.05, 0.02, 0.09), (0, -0.05, 0.09), (0.0, 0.01, 0.15)]):
        M.ellipsoid("orange%d" % k, 0.045, (x, y, z), om, g, seg=16, ring=10, ink=0.004)
    return g


def plant(loc, h=0.9, parent=None, seed=1):
    rnd = random.Random(seed)
    g = bpy.data.objects.new("plant", None); M.link(g, parent); g.location = loc
    M.cyl("pot", 0.12, 0.24, (0, 0, 0.12), M.mat("pot", "#b85a3a", rough=0.8), g, seg=24, r2=0.15, ink=0.006)
    lm = M.mat("leaf", "#3f8f4a", rough=0.6, spec=0.3, sss=0.1)
    stem = M.mat("stem", "#4a6a2a")
    for k in range(9):
        a = rnd.random() * 6.28; r = 0.05 + rnd.random() * 0.12; top = 0.35 + rnd.random() * (h - 0.35)
        tip = (math.cos(a) * r * 1.8, math.sin(a) * r * 1.8, top)
        M.tube("stem%d" % k, [(0, 0, 0.22), (math.cos(a) * r * 0.6, math.sin(a) * r * 0.6, top * 0.7), tip], 0.006, stem, g)
        lf = M.ellipsoid("leaf%d" % k, (0.06, 0.012, 0.11), tip, lm, g, seg=12, ring=8, ink=0.004)
        lf.rotation_euler = (rnd.uniform(-0.6, 0.6), rnd.uniform(-0.6, 0.6), a)
    return g


def bookshelf(loc, w=0.8, h=1.6, parent=None, rot=0.0, seed=2):
    rnd = random.Random(seed)
    g = bpy.data.objects.new("shelf", None); M.link(g, parent); g.location = loc; g.rotation_euler = (0, 0, rot)
    wm = M.mat("shelfwood", "#7a4e2e", rough=0.6, spec=0.3)
    M.box("sh_back", (-w / 2, 0.14, 0), (w / 2, 0.16, h), wm, g)
    for sx in (-1, 1): M.box("sh_side", (sx * w / 2 - 0.02, -0.14, 0), (sx * w / 2 + 0.02, 0.16, h), wm, g, bevel=0.005, ink=0.005)
    n = 4
    for k in range(n + 1):
        z = k * (h - 0.04) / n
        M.box("sh_board%d" % k, (-w / 2, -0.14, z), (w / 2, 0.16, z + 0.03), wm, g, bevel=0.004, ink=0.005)
        if k == n: break
        x = -w / 2 + 0.03
        cols = ["#c8261e", "#1e5ab0", "#2a8a4a", "#e8a020", "#f4f0e6", "#6a4a7a", "#3a3a40"]
        while x < w / 2 - 0.06:
            bw = rnd.uniform(0.025, 0.05); bh = rnd.uniform(0.18, 0.3) * ((h - 0.04) / n / 0.38)
            if rnd.random() < 0.12: x += 0.06; continue
            c = rnd.choice(cols)
            M.box("book", (x, -0.1, z + 0.03), (x + bw, 0.12, z + 0.03 + min(bh, (h - 0.04) / n - 0.05)), M.mat("book_" + c, c, rough=0.7), g, bevel=0.003)
            x += bw + 0.004
    return g


def crt_tv(loc, parent=None, rot=0.0):
    g = bpy.data.objects.new("tv", None); M.link(g, parent); g.location = loc; g.rotation_euler = (0, 0, rot)
    M.box("tv_body", (-0.3, -0.22, 0), (0.3, 0.25, 0.46), M.mat("tvgrey", "#3a3a40", rough=0.5, spec=0.4), g, bevel=0.03, ink=0.007)
    scr = M.box("tv_screen", (-0.24, -0.225, 0.06), (0.24, -0.2, 0.4), M.emission("tvscreen", "#3a4a5a", 0.6), g, bevel=0.02)
    M.box("tv_cloth", (-0.32, -0.24, 0.46), (0.32, 0.27, 0.47), M.mat("lace", "#fbf7ee", rough=0.9), g)
    for k in range(2): M.tube("ant%d" % k, [(0, 0.05, 0.47), ((k * 2 - 1) * 0.18, 0.12, 0.85)], 0.004, M.mat("chrome", "#d8d8dc", rough=0.2, metal=0.9), g, poly=True)
    return g


def cabinet(loc, w=1.4, d=0.45, h=0.55, parent=None, col="#7a4e2e", rot=0.0):
    g = bpy.data.objects.new("cab", None); M.link(g, parent); g.location = loc; g.rotation_euler = (0, 0, rot)
    m = M.mat("wood_" + col, col, rough=0.5, spec=0.35)
    M.box("cab", (-w / 2, -d / 2, 0), (w / 2, d / 2, h), m, g, bevel=0.01, ink=0.007)
    for k in range(3):
        x = -w / 2 + w / 3 * (k + 0.5)
        M.box("door%d" % k, (x - w / 6 + 0.02, -d / 2 - 0.012, 0.04), (x + w / 6 - 0.02, -d / 2, h - 0.04), M.mat("wood_lt", "#9a6a40", rough=0.5), g, bevel=0.005)
        M.ellipsoid("knob%d" % k, 0.012, (x + w / 6 - 0.06, -d / 2 - 0.02, h / 2), M.mat("brass", "#d8a830", rough=0.3, metal=0.8), g, seg=10, ring=6)
    return g


def crib(loc, parent=None, rot=0.0):
    g = bpy.data.objects.new("crib", None); M.link(g, parent); g.location = loc; g.rotation_euler = (0, 0, rot)
    m = M.mat("cribwood", "#f0d8b0", rough=0.55)
    M.box("crib_bed", (-0.5, -0.3, 0.35), (0.5, 0.3, 0.42), m, g, ink=0.005)
    M.box("crib_mat", (-0.48, -0.28, 0.42), (0.48, 0.28, 0.5), M.mat("cribmat", "#f8e0ea", rough=0.9), g, bevel=0.02)
    for sy in (-0.3, 0.3):
        M.box("rail", (-0.5, sy - 0.015, 0.92), (0.5, sy + 0.015, 0.96), m, g, bevel=0.008, ink=0.004)
        for k in range(11): M.cyl("slat", 0.009, 0.5, (-0.5 + k * 0.1, sy, 0.67), m, g, seg=8)
    for sx in (-0.5, 0.5):
        for sy in (-0.3, 0.3): M.box("post", (sx - 0.025, sy - 0.025, 0), (sx + 0.025, sy + 0.025, 1.0), m, g, bevel=0.008, ink=0.004)
        M.box("end", (sx - 0.015, -0.3, 0.42), (sx + 0.015, 0.3, 0.96), m, g, bevel=0.01, ink=0.004)
    # a little mobile with stars
    M.tube("mob_arm", [(0.45, 0.0, 1.0), (0.45, 0.0, 1.35), (0.15, 0.0, 1.38)], 0.006, m, g)
    for k, c in enumerate(["#f2c230", "#5aaae8", "#e87ab0"]):
        a = k * 2.1
        M.tube("mob_str%d" % k, [(0.15 + math.cos(a) * 0.12, math.sin(a) * 0.12, 1.36), (0.15 + math.cos(a) * 0.12, math.sin(a) * 0.12, 1.2)], 0.0015, M.mat("str", "#f4f4f4"), g, poly=True)
        M.ellipsoid("mob_ball%d" % k, 0.03, (0.15 + math.cos(a) * 0.12, math.sin(a) * 0.12, 1.18), M.mat("mob_" + c, c, rough=0.5), g, seg=12, ring=8, ink=0.004)
    return g


def wall_clock(loc, h=2, m=27, parent=None, rot=(math.pi / 2, 0, 0)):
    g = bpy.data.objects.new("clock", None); M.link(g, parent); g.location = loc; g.rotation_euler = rot
    M.cyl("clk_rim", 0.18, 0.04, (0, 0, 0), M.mat("clk_rim", "#c8261e", rough=0.4, spec=0.4), g, seg=40, ink=0.006)
    M.cyl("clk_face", 0.16, 0.002, (0, 0, 0.021), M.mat("clk_face", "#fbf7ee", rough=0.6), g, seg=40)
    dm = M.mat("clk_ink", "#1c1c22")
    for k in range(12):
        a = k * math.pi / 6; M.box("tick", (math.sin(a) * 0.13 - 0.006, math.cos(a) * 0.13 - 0.006, 0.022), (math.sin(a) * 0.13 + 0.006, math.cos(a) * 0.13 + 0.006, 0.026), dm, g)
    hands = {}
    for nm, ln, wd in (("hour", 0.08, 0.012), ("min", 0.12, 0.007)):
        p = bpy.data.objects.new("clk_" + nm, None); M.link(p, g); p.location = (0, 0, 0.028)
        M.box("clk_" + nm + "_bar", (-wd / 2, 0, 0), (wd / 2, ln, 0.004), dm, p)
        hands[nm] = p
    set_clock(hands, h, m)
    return g, hands


def set_clock(hands, h, m):
    hands["hour"].rotation_euler = (0, 0, -((h % 12) + m / 60) / 12 * 2 * math.pi)
    hands["min"].rotation_euler = (0, 0, -m / 60 * 2 * math.pi)


def picture(loc, w, h, img=None, col="#d8c8a8", frame="#5a3a24", parent=None, rot=(math.pi / 2, 0, 0)):
    g = bpy.data.objects.new("pic", None); M.link(g, parent); g.location = loc; g.rotation_euler = rot
    M.box("pic_frame", (-w / 2 - 0.03, -h / 2 - 0.03, -0.015), (w / 2 + 0.03, h / 2 + 0.03, 0.0), M.mat("frame_" + frame, frame, rough=0.5, spec=0.4), g, bevel=0.006, ink=0.004)
    pm = M.mat("pic_%s" % (img.name if img else col), col, rough=0.5, img=img) if img else M.mat("pic_" + col, col)
    p = M.mesh_from("pic_img", [(-w / 2, -h / 2, 0.002), (w / 2, -h / 2, 0.002), (w / 2, h / 2, 0.002), (-w / 2, h / 2, 0.002)], [(0, 1, 2, 3)], pm, g, smooth_=False)
    p.data.uv_layers.new(); uv = p.data.uv_layers.active.data
    for i, c in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uv[i].uv = c
    return g


def ceiling_lamp(loc, parent=None):
    g = bpy.data.objects.new("lamp", None); M.link(g, parent); g.location = loc
    M.cyl("lamp_cord", 0.005, 0.45, (0, 0, -0.225), M.mat("cord", "#2a2a2a"), g, seg=6)
    M.cyl("lamp_shade", 0.24, 0.18, (0, 0, -0.5), M.mat("lampshade", "#f6e4b8", rough=0.6, emit=0.6, sss=0.3), g, seg=32, r2=0.06, cap=False, ink=0.006)
    M.ellipsoid("bulb", 0.05, (0, 0, -0.56), M.emission("bulb", "#fff0c8", 6.0), g, seg=12, ring=8)
    return g


def chinese_knot(loc, parent=None, scale=1.0):
    """the red good-luck knot with a tassel"""
    g = bpy.data.objects.new("knot", None); M.link(g, parent); g.location = loc; g.scale = (scale,) * 3
    red = M.mat("knotred", "#d01e1e", rough=0.6, sheen=0.5)
    gold = M.mat("knotgold", "#f2c230", rough=0.4, metal=0.5)
    M.tube("knot_cord", [(0, 0, 0.3), (0, 0, 0.12)], 0.004, red, g, poly=True)
    for k in range(4):
        a = k * math.pi / 2 + math.pi / 4
        M.torus("knot_loop%d" % k, 0.045, 0.01, (math.cos(a) * 0.06, 0, math.sin(a) * 0.06), red, g, rot=(math.pi / 2, 0, 0), ink=0.003)
    M.box("knot_core", (-0.04, -0.012, -0.04), (0.04, 0.012, 0.04), red, g, bevel=0.01, ink=0.003).rotation_euler = (0, math.pi / 4, 0)
    M.cyl("knot_bead", 0.018, 0.03, (0, 0, -0.1), gold, g, seg=12)
    for k in range(9): M.tube("tassel%d" % k, [((k - 4) * 0.004, 0, -0.11), ((k - 4) * 0.007, 0, -0.32)], 0.0035, red, g, poly=True)
    return g


def fu_sign(loc, size=0.4, parent=None, rot=(math.pi / 2, 0, math.pi / 4)):
    """the 福 (good fortune) diamond, red with a gold character"""
    g = bpy.data.objects.new("fu", None); M.link(g, parent); g.location = loc
    sq = M.box("fu_sq", (-size / 2, -size / 2, -0.004), (size / 2, size / 2, 0), M.mat("fured", "#d01e1e", rough=0.6), g)
    g.rotation_euler = (math.pi / 2, math.pi / 4, 0)
    t = M.text("fu_txt", "福", size * 0.62, (0, 0, 0.003), M.mat("fugold", "#f6c84a", rough=0.35, metal=0.5), g, rot=(0, 0, -math.pi / 4))
    return g


def curtains(x0, x1, ztop, y, col="#e88aa0", parent=None, h=1.5, seed=1):
    """gathered curtain panels either side of a window"""
    m = M.mat("curtain_" + col, col, rough=0.9, sheen=0.7, sss=0.2)
    out = []
    for side, xa in ((0, x0), (1, x1)):
        w = 0.4; n = 24; verts, faces = [], []
        for i in range(n + 1):
            u = i / n
            for j in range(2):
                z = ztop - j * h
                x = xa + (u - 0.5) * w * (1 if side == 0 else 1)
                yy = y - 0.04 - 0.035 * math.sin(u * math.pi * 6) * (1 - 0.3 * j)
                verts.append((x, yy, z))
        for i in range(n): faces.append((i * 2, i * 2 + 2, i * 2 + 3, i * 2 + 1))
        c = M.mesh_from("curtain%d" % side, verts, faces, m, parent)
        sol = c.modifiers.new("s", "SOLIDIFY"); sol.thickness = 0.01
        M.outline(c, 0.005)
        out.append(c)
    M.cyl("rod", 0.012, (x1 - x0) + 0.7, ((x0 + x1) / 2, y - 0.05, ztop + 0.03), M.mat("chrome", "#d8d8dc", rough=0.2, metal=0.9), parent, rot=(0, math.pi / 2, 0), seg=10)
    return out


def mountains(center, n=9, rmin=60, rmax=160, seed=4, col="#4f8a52", far="#8ab0a8", parent=None, haze="#d8e4ec"):
    """steep green karst peaks (cones with noise), lighter with distance"""
    rnd = random.Random(seed)
    import bmesh
    out = []
    for k in range(n):
        a = math.radians(rnd.uniform(-60, 60)); r = rnd.uniform(rmin, rmax)
        x, y = center[0] + math.sin(a) * r, center[1] + math.cos(a) * r
        h = rnd.uniform(28, 60) * (r / rmin) ** 0.7; rad = h * rnd.uniform(0.35, 0.55)
        me = bpy.data.meshes.new("peak"); bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=False, segments=24, radius1=rad, radius2=rad * 0.12, depth=h)
        bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=3, use_grid_fill=True)
        for v in bm.verts:
            f = 1 + 0.18 * math.sin(v.co.x * 0.3 + k) * math.cos(v.co.y * 0.27 + k * 2) + 0.08 * math.sin(v.co.z * 0.5 + k)
            v.co.x *= f; v.co.y *= f
        bm.to_mesh(me); bm.free()
        ob = bpy.data.objects.new("peak%d" % k, me); ob.location = (x, y, h / 2 - 2); M.link(ob, parent)
        t = (r - rmin) / max(1, rmax - rmin)
        c = M.hexf(col) * (1 - t) + M.hexf(far) * t
        me.materials.append(M.fog_mat("peak_%d_%d" % (seed, k), "#%02x%02x%02x" % tuple(int(v * 255) for v in c), haze, d0=rmin * 0.5, d1=rmax * 1.6, k=0.8))
        for p in me.polygons: p.use_smooth = True
        ob.visible_shadow = False   # far peaks must not shade the set
        out.append(ob)
    return out


def apartment_block(loc, w=8, d=6, floors=6, seed=1, parent=None, rot=0.0):
    """a tiled 1990s Chinese apartment block: windows, balconies with laundry, a shop sign on the ground floor"""
    rnd = random.Random(seed)
    g = bpy.data.objects.new("block", None); M.link(g, parent); g.location = loc; g.rotation_euler = (0, 0, rot)
    tile = ["#ece4d6", "#dcdcd4", "#e8dccc", "#d8e0e0"][seed % 4]
    tm = M.mat("tile_" + tile, tile, rough=0.7)
    H = floors * 2.9 + 3
    M.box("blk", (-w / 2, -d / 2, 0), (w / 2, d / 2, H), tm, g, ink=0.03)
    glass = M.mat("glass", "#4a6a8a", rough=0.15, spec=0.8)
    lit = M.emission("winlit", "#ffe0a0", 1.5)
    slab = M.mat("balc", "#b8b2a6", rough=0.8)
    for f in range(floors):
        z = 3 + f * 2.9
        for k in range(int(w // 2)):
            x = -w / 2 + 1 + k * 2
            M.box("win", (x - 0.55, -d / 2 - 0.02, z + 0.7), (x + 0.55, -d / 2, z + 2.1), lit if rnd.random() < 0.15 else glass, g)
            M.box("bal", (x - 0.75, -d / 2 - 0.6, z + 0.6), (x + 0.75, -d / 2, z + 0.7), slab, g, ink=0.015)
            M.box("balw", (x - 0.75, -d / 2 - 0.62, z + 0.7), (x + 0.75, -d / 2 - 0.56, z + 1.3), slab, g)
            if rnd.random() < 0.45:
                for n in range(3):
                    c = rnd.choice(["#e8443a", "#3a8ad8", "#f2c230", "#ffffff", "#3fae6a"])
                    M.box("laundry", (x - 0.5 + n * 0.35, -d / 2 - 0.4, z + 1.55), (x - 0.25 + n * 0.35, -d / 2 - 0.38, z + 2.05), M.mat("cl_" + c, c, rough=0.9), g)
    sc = ["#c8261e", "#1e5ab0", "#2a8a4a", "#e8a020"][seed % 4]
    M.box("shopsign", (-w / 2 + 0.4, -d / 2 - 0.12, 2.3), (w / 2 - 0.4, -d / 2 - 0.02, 2.9), M.mat("sign_" + sc, sc, rough=0.5), g, ink=0.012)
    M.text("shoptxt", ["超市", "饭店", "手机", "药店", "理发", "茶馆"][seed % 6], 0.42, (0, -d / 2 - 0.13, 2.6), M.emission("signtxt", "#ffffff", 1.2), g)
    M.box("shopglass", (-w / 2 + 0.4, -d / 2 - 0.02, 0.1), (w / 2 - 0.4, -d / 2, 2.2), M.mat("shopglass", "#5a6a7a", rough=0.15, spec=0.8), g)
    return g
