# Test shot for the Blender look: "a young mother at home with her baby boy" (The Mother's Last Text, shot 3).
# A third-floor Sichuan apartment in May 2008: two-tone walls, wood floor, window on the green peaks and the
# neighbouring blocks, curtains, the crib, sofa with a lace runner, low table with a thermos and tea, CRT TV,
# wall clock at 2:27, 2008 calendar, the red good-luck knot, 福 sign, plant, bookshelf, ceiling lamp.
# Frames 1-90: the mother breathes, blinks and smiles while the camera creeps in.  Frame 1000+: a wide view.
import bpy, math
from mathutils import Vector
from rc import mat as M, props as P, toon as T, look


def build(extra):
    sc = bpy.context.scene
    sc.frame_start, sc.frame_end = 1, 90
    W = {}
    # ---------------- room ----------------
    X0, X1, Y0, Y1, H = -2.2, 2.0, -3.2, 1.9, 2.75
    floor = M.box("floor", (X0, Y0, -0.05), (X1, Y1, 0.0), P.tex_mat("floor", P.planks_tex(), rough=0.45, spec=0.35))
    P.uv_box(floor, 0.9)
    upper = M.mat("wall_up", "#f4ead8", rough=0.9, spec=0.1)
    lower = M.mat("wall_low", "#9cc4a8", rough=0.8, spec=0.15)   # the pale green lower wall paint of the era
    rail = M.mat("rail", "#7a4e2e", rough=0.5, spec=0.3)
    wx0, wx1, wz0, wz1 = -0.5, 0.85, 0.88, 2.08
    def back_wall(a, b, z0, z1):
        M.box("bw", (a, Y1, z0), (b, Y1 + 0.12, z1), lower if z1 <= 0.95 else upper)
    for (a, b, z0, z1) in ((X0, wx0, 0, 0.95), (wx1, X1, 0, 0.95), (wx0, wx1, 0, wz0), (X0, wx0, 0.95, H), (wx1, X1, 0.95, H), (wx0, wx1, wz1, H)):
        back_wall(a, b, z0, z1)
    M.box("lw_low", (X0 - 0.12, Y0, 0), (X0, Y1, 0.95), lower); M.box("lw_up", (X0 - 0.12, Y0, 0.95), (X0, Y1, H), upper)
    M.box("rw_low", (X1, Y0, 0), (X1 + 0.12, Y1, 0.95), lower); M.box("rw_up", (X1, Y0, 0.95), (X1 + 0.12, Y1, H), upper)
    M.box("ceil", (X0, Y0, H), (X1, Y1, H + 0.1), M.mat("ceil", "#fbf6ec", rough=0.95))
    for (a, b) in ((X0, wx0), (wx1, X1)): M.box("rail_b", (a, Y1 - 0.02, 0.93), (b, Y1, 0.97), rail, ink=0.004)
    M.box("rail_l", (X0, Y0, 0.93), (X0 + 0.02, Y1, 0.97), rail, ink=0.004)
    M.box("rail_r", (X1 - 0.02, Y0, 0.93), (X1, Y1, 0.97), rail, ink=0.004)
    M.box("skirt_b", (X0, Y1 - 0.02, 0), (X1, Y1, 0.1), rail); M.box("skirt_l", (X0, Y0, 0), (X0 + 0.02, Y1, 0.1), rail)
    # window: white frame, mullions, sill, glass
    white = M.mat("wframe", "#f6f4ee", rough=0.4, spec=0.4)
    M.box("sill", (wx0 - 0.1, Y1 - 0.12, wz0 - 0.05), (wx1 + 0.1, Y1 + 0.12, wz0), white, bevel=0.01, ink=0.005)
    for x in (wx0, (wx0 + wx1) / 2, wx1):
        M.box("mull", (x - 0.03, Y1, wz0), (x + 0.03, Y1 + 0.06, wz1), white, ink=0.004)
    for z in (wz0, wz1, wz0 + 0.8):
        M.box("tran", (wx0, Y1, z - 0.03), (wx1, Y1 + 0.06, z + 0.03), white, ink=0.004)
    P.curtains(wx0 - 0.15, wx1 + 0.15, wz1 + 0.2, Y1, "#e88aa0", h=1.75)
    # things on the sill and walls
    P.plant((wx1 - 0.2, Y1 - 0.02, wz0), h=0.45, seed=7).scale = (0.6, 0.6, 0.6)
    M.cyl("jar", 0.05, 0.14, (wx0 + 0.15, Y1 - 0.02, wz0 + 0.07), M.mat("jar", "#cfe8e0", rough=0.1, spec=0.7, alpha=0.6), seg=16, ink=0.004)
    clock, W["clock"] = P.wall_clock((-1.25, Y1 - 0.03, 2.15), 2, 27)
    P.chinese_knot((1.25, Y1 - 0.03, 1.55), scale=1.4)
    P.fu_sign((-1.25, Y1 - 0.01, 1.45), size=0.34)
    cal_img = M.image("calendar", 256, 352, _calendar)
    P.picture((X0 + 0.02, 0.6, 1.55), 0.42, 0.58, img=cal_img, frame="#c8261e", rot=(math.pi / 2, 0, -math.pi / 2))
    photo = M.image("photo", 256, 192, _photo)
    P.picture((X0 + 0.02, -0.4, 1.7), 0.5, 0.36, img=photo, rot=(math.pi / 2, 0, -math.pi / 2))
    P.picture((1.6, Y1 - 0.01, 2.05), 0.3, 0.4, img=M.image("wedding", 192, 256, _wedding), frame="#d8a830")
    # furniture
    P.sofa((X0 + 0.45, -0.1, 0), rot=-math.pi / 2, col="#5e86a8", w=1.8)
    tb = P.table((-0.95, -0.2, 0), w=0.95, d=0.55, rot=math.pi / 2)
    P.thermos((-0.95, 0.05, 0.42)); P.cup((-1.05, -0.25, 0.42), "#f4f4f4", name="cupA"); P.cup((-0.85, -0.38, 0.42), "#e8443a", name="cupB")
    P.bowl_fruit((-0.95, -0.5, 0.42))
    P.cabinet((-1.35, Y1 - 0.25, 0), w=1.3)
    P.crt_tv((-1.35, Y1 - 0.25, 0.55))
    P.crib((1.35, 1.15, 0), rot=0.0)
    P.plant((-0.75, Y1 - 0.3, 0), h=1.1, seed=3)
    P.bookshelf((X1 - 0.18, -0.6, 0), rot=math.pi / 2, h=1.7)
    P.ceiling_lamp((0.2, 0.2, H))
    rug_img = M.image("rug", 256, 256, _rug)
    rug = M.box("rug", (-0.9, -1.2, 0.0), (1.0, 1.0, 0.012), M.mat("rug", "#ffffff", rough=0.95, sheen=0.6, img=rug_img), bevel=0.006)
    _uv01(rug)
    M.box("radiator", (wx0 + 0.1, Y1 - 0.12, 0.15), (wx1 - 0.1, Y1 - 0.02, 0.7), M.mat("radiator", "#e8e4dc", rough=0.4, spec=0.4), bevel=0.02, ink=0.005)
    # slippers by the door side
    for k, x in enumerate((0.9, 1.05)):
        M.ellipsoid("slipper%d" % k, (0.05, 0.12, 0.025), (x, -1.0, 0.025), M.mat("slipper", "#e85a8a", rough=0.8), ink=0.004).rotation_euler = (0, 0, 0.3)
    # ---------------- outside ----------------
    P.world_sky("#5f8fd0", "#f6dcc0", strength=float(extra.get("sky", 0.9)))
    P.mountains((0, Y1), n=11, rmin=55, rmax=170, seed=4)
    for k, (x, y) in enumerate(((-14, 22), (-3, 30), (9, 24), (20, 34), (-24, 36))):
        P.apartment_block((x, y, -9.0), w=8, d=6, floors=5 + k % 3, seed=k + 2)
    M.box("ground_out", (-80, 8, -9.2), (80, 140, -9.0), M.mat("ground_out", "#7a9a5a", rough=1.0))
    M.box("street_out", (-80, 12, -8.99), (80, 18, -8.98), M.mat("road", "#5a5a5e", rough=0.9))
    # ---------------- people ----------------
    mom_o = T.Outfit(top="#e87a8a", legs="#2a3a5a", shoes="#f4f4f4", skin="#f6d0ac", hair="#1c1410", hair_style="bob", dress=True, buttons="#ffffff", collar="#ffffff")
    mom = T.Toon("mom", mom_o, (0.05, 0.35, 0), rot_z=math.radians(-6))
    mom.set_arms((0.0, 1.0), (0.0, 1.0))
    baby = T.baby_bundle("baby", (0.0, -0.21, 0.93), mom.body, awake=True)
    baby.rotation_euler = (0.25, 0, 0.1)
    W["mom"], W["baby"] = mom, baby
    # ---------------- light ----------------
    P.sun((-0.35, -1.0, -0.55), "#ffcf9a", energy=float(extra.get("sun", 5.0)), angle=1.5)
    P.area((-1.3, -1.4, 2.3), (0.05, 0.3, 1.3), "#ffd8b8", energy=float(extra.get("key", 140)), size=1.4, name="Key")
    P.area((1.5, -1.2, 1.4), (0.0, 0.3, 1.1), "#9ab8ff", energy=float(extra.get("fill", 45)), size=1.6, name="Fill", shadow=False)
    P.point((0.2, 0.2, 2.15), "#ffd8a0", energy=30, radius=0.1)
    if extra.get("haze", "1") == "1": P.haze((0, -0.6, 1.4), (4.4, 5.4, 2.9), density=float(extra.get("hz", 0.012)))
    # ---------------- camera ----------------
    W["cam"] = look.camera((-0.3, -2.4, 1.28), (0.05, 0.35, 1.12), lens=32, fstop=float(extra.get("fstop", 2.2)), focus=(0.05, 0.1, 1.2))

    def update(f):
        t = f / 30
        if f >= 1000:   # wide establishing view
            look.aim(W["cam"], (1.65, -2.6, 1.7), (-0.7, 0.9, 0.85)); W["cam"].data.lens = 22
            W["cam"].data.dof.focus_distance = 3.2
        else:
            u = (f - 1) / 89
            look.aim(W["cam"], (-0.3 + 0.08 * u, -2.4 + 0.25 * u, 1.28 - 0.02 * u), (0.05, 0.35, 1.12))
            W["cam"].data.dof.focus_distance = (Vector((0.05, 0.12, 1.2)) - W["cam"].location).length
        blink = (t % 2.6) < 0.1
        mom.set_expr("smile", blink=blink)
        mom.pose(t, breathe=1.0, tilt=-0.08)
        baby.rotation_euler = (0.25 + math.sin(t * 2) * 0.03, 0, 0.1)
    return {"start": 1, "end": 90, "update": update}


def _uv01(ob):
    me = ob.data
    if not me.uv_layers: me.uv_layers.new()
    uv = me.uv_layers.active.data
    xs = [v.co.x for v in me.vertices]; ys = [v.co.y for v in me.vertices]
    for poly in me.polygons:
        for li in poly.loop_indices:
            v = me.vertices[me.loops[li].vertex_index].co
            uv[li].uv = ((v.x - min(xs)) / (max(xs) - min(xs) + 1e-6), (v.y - min(ys)) / (max(ys) - min(ys) + 1e-6))


def _rug(a):
    a[..., :3] = M.hexf("#b8323a")
    M.rect(a, 16, 16, 240, 240, M.hexf("#f2c26a")); M.rect(a, 26, 26, 230, 230, M.hexf("#b8323a"))
    M.rect(a, 60, 60, 196, 196, M.hexf("#1e4a7a")); M.disc(a, 128, 128, 44, M.hexf("#f2c26a")); M.disc(a, 128, 128, 30, M.hexf("#b8323a"))
    for k in range(8):
        M.disc(a, 40 + k * 25, 42, 5, M.hexf("#f2c26a")); M.disc(a, 40 + k * 25, 214, 5, M.hexf("#f2c26a"))
    M.noise(a, 0.12, 9)


def _calendar(a):
    a[..., :3] = M.hexf("#fbf7ee")
    M.rect(a, 0, 0, 256, 70, M.hexf("#c8261e"))
    # "2008" in blocky digits and a grid of days; the 12th circled
    for i, ch in enumerate("2008"):
        x = 52 + i * 40
        M.rect(a, x, 16, x + 28, 22, M.hexf("#ffffff")); M.rect(a, x, 48, x + 28, 54, M.hexf("#ffffff"))
        if ch in "02": M.rect(a, x, 16, x + 6, 54, M.hexf("#ffffff")) if ch == "0" else M.rect(a, x, 32, x + 28, 38, M.hexf("#ffffff"))
        if ch in "08": M.rect(a, x + 22, 16, x + 28, 54, M.hexf("#ffffff"))
        if ch == "8": M.rect(a, x, 16, x + 6, 54, M.hexf("#ffffff")); M.rect(a, x, 32, x + 28, 38, M.hexf("#ffffff"))
        if ch == "2": M.rect(a, x + 22, 16, x + 28, 35, M.hexf("#ffffff")); M.rect(a, x, 35, x + 6, 54, M.hexf("#ffffff"))
    M.disc(a, 128, 110, 22, M.hexf("#c8261e")); M.disc(a, 128, 110, 16, M.hexf("#fbf7ee")); M.rect(a, 124, 98, 132, 122, M.hexf("#c8261e"))
    for k in range(31):
        x, y = 30 + (k % 7) * 30, 150 + (k // 7) * 38
        if k == 11: M.disc(a, x + 6, y + 6, 15, M.hexf("#c8261e"))
        M.rect(a, x, y, x + 13, y + 13, M.hexf("#2a2a30") if k % 7 not in (5, 6) else M.hexf("#c8261e"))


def _photo(a):
    a[..., :3] = M.hexf("#8ac0e8"); M.rect(a, 0, 120, 256, 192, M.hexf("#5a9a4a"))
    M.disc(a, 100, 92, 26, M.hexf("#f6d0ac")); M.disc(a, 160, 96, 24, M.hexf("#f6d0ac"))
    M.rect(a, 78, 116, 122, 192, M.hexf("#e87a8a")); M.rect(a, 140, 118, 182, 192, M.hexf("#3a5a8a"))
    M.rect(a, 76, 62, 124, 80, M.hexf("#1c1410")); M.rect(a, 138, 70, 182, 84, M.hexf("#1c1410"))
    M.noise(a, 0.06, 3)


def _wedding(a):
    a[..., :3] = M.hexf("#c8261e"); M.rect(a, 12, 12, 180, 244, M.hexf("#f4e6cc"))
    M.disc(a, 70, 100, 30, M.hexf("#f6d0ac")); M.disc(a, 124, 100, 30, M.hexf("#f6d0ac"))
    M.rect(a, 42, 132, 98, 244, M.hexf("#c8261e")); M.rect(a, 96, 132, 152, 244, M.hexf("#2a2a40"))
    M.rect(a, 40, 66, 100, 84, M.hexf("#1c1410")); M.rect(a, 94, 70, 154, 86, M.hexf("#1c1410"))
