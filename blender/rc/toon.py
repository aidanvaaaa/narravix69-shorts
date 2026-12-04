# 3D bean-head characters: a round soft-shaded head (wider than tall), dot eyes, thick brows and a line mouth that sit
# on the head's surface, a bean torso (or dress), rubber-hose arms and stick legs as bendy tubes, mitten hands, shoes,
# hair / caps, buttons and collars; everything carries an ink outline.  Faces change with set_expr(), arms with
# set_arms(), and the whole character breathes / tilts / blinks through pose().
import bpy, math
from mathutils import Vector, Quaternion, Euler
from . import mat as M

HEAD = (0.27, 0.235, 0.255)     # half width / depth / height (wider than tall)
INKT = 0.014


class Outfit:
    def __init__(self, top="#e87a8a", legs="#2a3a5a", shoes="#f4f4f4", skin="#fbf1e6", hair=None, hair_style="bob",
                 cap=None, dress=False, buttons="#ffffff", collar=None, apron=None, build=1.0, height=1.0, sleeve=None,
                 helmet=None, coat=False, stripes=None, stetho=False):
        self.__dict__.update(locals()); del self.__dict__["self"]


EXPR = {
    # eyes: dot | arc (happy closed) | line (closed) | squeeze (> <) | big;  brows (inner, outer) heights;  mouth curve
    "neutral":      dict(eyes="dot",     brow=(0.00, 0.00), mouth=0.0,  mw=0.05),
    "smile":        dict(eyes="dot",     brow=(0.02, 0.01), mouth=0.6,  mw=0.07),
    "smile_closed": dict(eyes="arc",     brow=(0.02, 0.01), mouth=0.7,  mw=0.07),
    "grin":         dict(eyes="arc",     brow=(0.03, 0.02), mouth=1.0,  mw=0.09, open=True),
    "sad":          dict(eyes="dot",     brow=(0.035, -0.02), mouth=-0.6, mw=0.06),
    "cry":          dict(eyes="squeeze", brow=(0.04, -0.025), mouth=-0.8, mw=0.07, open=True),
    "shock":        dict(eyes="big",     brow=(0.05, 0.05), mouth=0.0,  mw=0.04, o=True),
    "deadpan":      dict(eyes="dot",     brow=(-0.012, -0.012), mouth=0.0, mw=0.05, lid=True),
    "worried":      dict(eyes="dot",     brow=(0.03, -0.01), mouth=-0.3, mw=0.05),
    "sleep":        dict(eyes="line",    brow=(0.0, 0.0),  mouth=0.3,  mw=0.04),
    "peace":        dict(eyes="line",    brow=(0.01, -0.005), mouth=0.15, mw=0.045),
}


def surf(x, z, a=HEAD[0], b=HEAD[1], c=HEAD[2], out=0.004):
    """point on the front (-y) of the head ellipsoid at local x, z (head centre = origin), pushed out a little"""
    k = 1 - (x / a) ** 2 - (z / c) ** 2
    y = -b * math.sqrt(max(0.0, k))
    n = Vector((x / a ** 2, y / b ** 2, z / c ** 2)).normalized()
    return Vector((x, y, z)) + n * out, n


class Toon:
    def __init__(self, name, o: Outfit, loc=(0, 0, 0), rot_z=0.0, scale=1.0, kid=False, baby=False):
        self.name, self.o = name, o
        s = scale * (0.62 if kid else 1.0)
        self.root = bpy.data.objects.new(name, None); M.link(self.root)
        self.root.location = loc; self.root.rotation_euler = (0, 0, rot_z); self.root.scale = (s, s, s)
        self.kid = kid
        ht = o.height
        self.hip = 0.56 * ht; self.chest = 1.12 * ht if not kid else 1.0
        self.body = bpy.data.objects.new(name + "_body", None); M.link(self.body, self.root)
        self._torso()
        self.head = bpy.data.objects.new(name + "_head", None); M.link(self.head, self.body)
        self.head.location = (0, 0.0, self.chest + HEAD[2] * 0.82)
        self.skin = M.mat("skin_" + o.skin, o.skin, rough=0.7, spec=0.1)
        self.headmesh = M.ellipsoid(name + "_skull", HEAD, (0, 0, 0), self.skin, self.head, ink=INKT)
        self._hair()
        self.face = []; self.expr = None; self.blink = False
        self.inkm = M.mat("faceink", "#120c14", rough=0.4, spec=0.4)
        self._legs(); self._arms_build()
        self.mode = "stand"; self.body_z = 0.0
        self.set_expr("neutral")

    # ---------- body ----------
    def _torso(self):
        o, n = self.o, self.name
        w = 0.19 * o.build
        top = M.mat("cloth_" + o.top, o.top, rough=0.85, spec=0.15, sheen=0.3)
        self.topm = top
        zc = (self.hip + self.chest) / 2 + 0.02
        hz = (self.chest - self.hip) / 2 + 0.07
        self.torso = M.ellipsoid(n + "_torso", (w, 0.145 * o.build, hz), (0, 0, zc), top, self.body, ink=INKT)
        if o.dress:
            sk = M.cyl(n + "_skirt", 0.17 * o.build, 0.34, (0, 0, self.hip - 0.02), top, self.body, seg=32, r2=0.255 * o.build, ink=INKT)
            sk.rotation_euler = (math.pi, 0, 0)
        if o.coat:
            M.cyl(n + "_coat", 0.185 * o.build, 0.3, (0, 0, self.hip + 0.02), top, self.body, seg=32, r2=0.21 * o.build, ink=INKT).rotation_euler = (math.pi, 0, 0)
        if o.apron:
            am = M.mat("apron_" + o.apron, o.apron, rough=0.9)
            M.ellipsoid(n + "_apron", (w * 0.72, 0.03, hz * 0.85), (0, -0.125 * o.build, zc - 0.02), am, self.body, ink=0.006)
        if o.collar:
            cm = M.mat("collar_" + o.collar, o.collar, rough=0.8)
            for sx in (-1, 1):
                c = M.mesh_from(n + "_col%d" % sx, [(0, 0, 0), (sx * 0.085, -0.02, -0.02), (sx * 0.03, -0.01, -0.11)], [(0, 1, 2)], cm, self.body, smooth_=False)
                c.location = (sx * 0.012, -0.13 * o.build, self.chest - 0.0)
                sol = c.modifiers.new("s", "SOLIDIFY"); sol.thickness = 0.012
                M.outline(c, 0.006)
        if o.stripes:   # reflective bands on a rescue suit
            stm = M.mat("stripe_" + o.stripes, o.stripes, rough=0.3, spec=0.6, emit=0.15)
            for z in (zc - 0.08, zc + 0.12):
                k = math.sqrt(max(0.05, 1 - ((z - zc) / hz) ** 2))
                b = M.cyl(n + "_band%.2f" % z, w * k * 1.03, 0.035, (0, 0, z), stm, self.body, seg=32, r2=w * k * 1.03, cap=False)
                b.scale = (1, 0.145 * o.build / w, 1)
        if o.stetho:
            sm = M.mat("stetho", "#2a2a30", rough=0.4)
            M.tube(n + "_stetho", [(-0.09, -0.11, self.chest + 0.02), (-0.07, -0.15, self.chest - 0.16), (0.0, -0.165, self.chest - 0.26), (0.07, -0.15, self.chest - 0.16), (0.09, -0.11, self.chest + 0.02)], 0.008, sm, self.body)
            M.cyl(n + "_stetho_bell", 0.025, 0.012, (0.0, -0.17, self.chest - 0.27), M.mat("chrome", "#d8d8dc", rough=0.2, metal=0.9), self.body, rot=(math.pi / 2, 0, 0), seg=16)
        if o.buttons:
            bm = M.mat("btn_" + o.buttons, o.buttons, rough=0.4, spec=0.5)
            for k in range(3):
                z = self.chest - 0.12 - k * 0.12
                p = Vector((0, -0.145 * o.build * math.sqrt(max(0.05, 1 - ((z - zc) / hz) ** 2)) - 0.004, z))
                M.ellipsoid(n + "_btn%d" % k, (0.016, 0.008, 0.016), p, bm, self.body, seg=12, ring=8, ink=0.004)

    def _legs(self):
        o, n = self.o, self.name
        lm = M.mat("legs_" + o.legs, o.legs, rough=0.8)
        sm = M.mat("shoe_" + o.shoes, o.shoes, rough=0.45, spec=0.4)
        self.legs = []
        for sx in (-1, 1):
            t = M.tube(n + "_leg%d" % sx, [(sx * 0.07, 0, self.hip + 0.05), (sx * 0.075, 0, self.hip * 0.5), (sx * 0.08, 0, 0.05)], 0.017, lm, self.body, ink=0.007)
            sh = M.ellipsoid(n + "_shoe%d" % sx, (0.05, 0.075, 0.035), (sx * 0.085, -0.03, 0.035), sm, self.body, seg=20, ring=12, ink=0.008)
            self.legs.append((t, sh))

    def _arms_build(self):
        o, n = self.o, self.name
        am = M.mat("sleeve_" + (o.sleeve or o.top), o.sleeve or o.top, rough=0.85, sheen=0.3)
        self.arms = {}
        for sx in (-1, 1):
            pts = self._arm_pts(sx, (0.0, 0.0))
            t = M.tube(n + "_arm%d" % sx, pts, 0.036, am, self.body, ink=0.008)
            h = M.ellipsoid(n + "_hand%d" % sx, (0.048, 0.042, 0.05), pts[-1], self.skin, self.body, seg=16, ring=10, ink=0.007)
            self.arms[sx] = (t, h)

    def _arm_pts(self, sx, pose):
        """pose = (raise, forward): raise -0.3 (down) .. 1 (up); forward 0..1 (hands in front of the chest)"""
        rz, fw = pose
        sh = Vector((sx * 0.165 * self.o.build, 0, self.chest - 0.06))
        if fw > 0:   # holding something in front of the chest
            el = Vector((sx * (0.22 - 0.04 * fw), -0.06 - 0.06 * fw, self.chest - 0.24 + rz * 0.1))
            ha = Vector((sx * (0.2 - 0.13 * fw), -0.16 - 0.08 * fw, self.chest - 0.24 + rz * 0.12 + 0.04 * fw))
        else:
            a = -1.25 + rz * 2.2
            el = sh + Vector((sx * 0.07, 0.0, 0)) + Vector((sx * math.cos(a) * 0.18 * 0.4, 0, math.sin(a) * 0.2))
            ha = sh + Vector((sx * (0.06 + math.cos(a) * 0.12), -0.02, math.sin(a) * 0.4))
        return [sh, el, ha]

    def set_arms(self, left=(0.0, 0.0), right=None):
        """each arm: (raise, forward) or an explicit [shoulder, elbow, hand] list in body space"""
        right = right if right is not None else left
        for sx, pose in ((-1, left), (1, right)):
            pts = [Vector(p) for p in pose] if len(pose) == 3 else self._arm_pts(sx, pose)
            t, h = self.arms[sx]
            M.set_tube(t, pts); h.location = pts[-1]

    # ---------- hair / hats ----------
    def _hair(self):
        o, n = self.o, self.name
        if o.helmet:
            hm = M.mat("helmet_" + o.helmet, o.helmet, rough=0.35, spec=0.6)
            dome = M.ellipsoid(n + "_helmet", (HEAD[0] * 1.08, HEAD[1] * 1.1, HEAD[2] * 0.75), (0, 0, HEAD[2] * 0.32), hm, self.head, ink=0.0)
            self._cut(dome, lambda v: v.z < -0.05)
            M.outline(dome, 0.012)
            brim = M.cyl(n + "_brim", HEAD[0] * 1.2, 0.02, (0, -0.03, HEAD[2] * 0.3), hm, self.head, seg=32, ink=0.008)
            brim.scale = (1, 1.15, 1)
            return
        if o.cap:
            cm = M.mat("cap_" + o.cap, o.cap, rough=0.8)
            dome = M.ellipsoid(n + "_cap", (HEAD[0] * 1.05, HEAD[1] * 1.07, HEAD[2] * 0.7), (0, 0, HEAD[2] * 0.36), cm, self.head)
            self._cut(dome, lambda v: v.z < -0.1); M.outline(dome, 0.012)
            M.ellipsoid(n + "_visor", (0.16, 0.12, 0.018), (0, -HEAD[1] * 0.95, HEAD[2] * 0.45), cm, self.head, ink=0.007).rotation_euler = (0.25, 0, 0)
            return
        if not o.hair: return
        hm = M.mat("hair_" + o.hair, o.hair, rough=0.5, spec=0.35)
        if o.hair_style == "bob":
            sh = M.ellipsoid(n + "_hair", (HEAD[0] * 1.07, HEAD[1] * 1.08, HEAD[2] * 1.06), (0, 0.006, 0.01), hm, self.head)
            # open the face below a fringe line, and cut the bob off at the jaw
            self._cut(sh, lambda v: (v.y < -0.25 and v.z < 0.64 + 0.12 * abs(v.x)) or v.z < -0.42 or (v.y < 0.1 and v.z < -0.1 and abs(v.x) < 0.75))
            M.outline(sh, 0.012)
        elif o.hair_style == "short":
            sh = M.ellipsoid(n + "_hair", (HEAD[0] * 1.04, HEAD[1] * 1.05, HEAD[2] * 1.04), (0, 0.008, 0.012), hm, self.head)
            self._cut(sh, lambda v: (v.y < -0.2 and v.z < 0.5) or v.z < -0.05 or (v.y < 0.3 and v.z < 0.3 and abs(v.x) < 0.95))
            M.outline(sh, 0.012)
        elif o.hair_style == "bun":
            sh = M.ellipsoid(n + "_hair", (HEAD[0] * 1.05, HEAD[1] * 1.06, HEAD[2] * 1.05), (0, 0.008, 0.01), hm, self.head)
            self._cut(sh, lambda v: (v.y < -0.2 and v.z < 0.45) or v.z < -0.1 or (v.y < 0.2 and v.z < 0.2 and abs(v.x) < 0.95))
            M.outline(sh, 0.012)
            M.ellipsoid(n + "_bun", (0.09, 0.09, 0.08), (0, 0.12, HEAD[2] * 0.95), hm, self.head, ink=0.01)

    @staticmethod
    def _cut(ob, kill):
        """delete faces of a unit-sphere mesh whose vertices (in unit coords) satisfy kill(v)"""
        import bmesh
        bm = bmesh.new(); bm.from_mesh(ob.data)
        dead = [f for f in bm.faces if all(kill(v.co) for v in f.verts) or sum(kill(v.co) for v in f.verts) >= 3]
        bmesh.ops.delete(bm, geom=dead, context="FACES"); bm.to_mesh(ob.data); bm.free()
        sol = ob.modifiers.new("thick", "SOLIDIFY"); sol.thickness = 0.03; sol.offset = 1.0
        for p in ob.data.polygons: p.use_smooth = True

    # ---------- face ----------
    def set_expr(self, name, blink=False):
        if name == self.expr and blink == self.blink: return
        self.expr, self.blink = name, blink
        for ob in self.face:
            for c in list(ob.children): bpy.data.objects.remove(c, do_unlink=True)
            bpy.data.objects.remove(ob, do_unlink=True)
        self.face = []
        e = EXPR[name]; n = self.name + "_f"; ink = self.inkm; F = self.face
        eyes = "line" if blink and e["eyes"] in ("dot", "big") else e["eyes"]
        ex, ez = 0.085, 0.03
        for sx in (-1, 1):
            if eyes in ("dot", "big"):
                p, nn = surf(sx * ex, ez)
                big = eyes == "big"
                ob = M.ellipsoid(n + "eye%d" % sx, (0.026 if not big else 0.04, 0.012, 0.042 if not big else 0.05), p, ink, self.head, seg=16, ring=10)
                ob.rotation_mode = "QUATERNION"; ob.rotation_quaternion = Vector((0, -1, 0)).rotation_difference(nn)
                F.append(ob)
                if big:   # white rim makes it read as wide-open
                    wm = M.mat("eyewhite", "#ffffff", rough=0.3)
                    w = M.ellipsoid(n + "eyew%d" % sx, (0.062, 0.01, 0.07), surf(sx * ex, ez, out=0.001)[0], wm, self.head, seg=16, ring=10, ink=0.004)
                    w.rotation_mode = "QUATERNION"; w.rotation_quaternion = ob.rotation_quaternion; F.append(w)
                if e.get("lid"):   # deadpan: a heavy flat lid line across the top of the eye
                    a, _ = surf(sx * ex - 0.04, ez + 0.022, out=0.008); b, _ = surf(sx * ex + 0.04, ez + 0.022, out=0.008)
                    F.append(M.tube(n + "lid%d" % sx, [a, (a + b) / 2, b], 0.008, ink, self.head))
            elif eyes == "arc":
                pts = [surf(sx * ex + dx, ez + 0.022 - 30 * dx * dx)[0] for dx in (-0.032, -0.016, 0.0, 0.016, 0.032)]
                F.append(M.tube(n + "eye%d" % sx, pts, 0.008, ink, self.head))
            elif eyes == "line":
                pts = [surf(sx * ex + dx, ez - 0.01 - 12 * dx * dx)[0] for dx in (-0.03, 0.0, 0.03)]
                F.append(M.tube(n + "eye%d" % sx, pts, 0.007, ink, self.head))
            elif eyes == "squeeze":   # > <
                pts = [surf(sx * ex + sx * dx, ez + dz)[0] for dx, dz in ((-0.03, 0.026), (0.025, 0.0), (-0.03, -0.026))]
                F.append(M.tube(n + "eye%d" % sx, pts, 0.008, ink, self.head, poly=True))
            # brows: inner end near the nose, outer end at the side
            bi, bo = e["brow"]
            pts = [surf(sx * 0.045, ez + 0.085 + bi)[0], surf(sx * 0.085, ez + 0.092 + (bi + bo) / 2)[0], surf(sx * 0.125, ez + 0.085 + bo)[0]]
            F.append(M.tube(n + "brow%d" % sx, pts, 0.012, ink, self.head))
        mz, mc, mw = -0.075, e["mouth"], e["mw"]
        if e.get("o"):
            p, nn = surf(0, mz - 0.01)
            ob = M.ellipsoid(n + "mouth", (0.025, 0.01, 0.034), p, M.mat("mouthin", "#3a0e14", rough=0.5), self.head, seg=16, ring=10, ink=0.006)
            ob.rotation_mode = "QUATERNION"; ob.rotation_quaternion = Vector((0, -1, 0)).rotation_difference(nn); F.append(ob)
        elif e.get("open"):
            # open mouth: a filled half-moon (smile) or upside-down (cry)
            k = 1 if mc > 0 else -1
            ring = [surf(mw * math.cos(t), mz - k * 0.035 * math.sin(t) + k * 0.01, out=0.003)[0] for t in [i / 10 * math.pi for i in range(11)]]
            ctr = surf(0, mz + k * 0.01, out=0.003)[0]
            verts = [tuple(ctr)] + [tuple(v) for v in ring]
            faces = [(0, i, i + 1) for i in range(1, len(ring))]
            ob = M.mesh_from(n + "mouth", verts, faces, M.mat("mouthin", "#3a0e14", rough=0.5), self.head, smooth_=False)
            F.append(ob)
            F.append(M.tube(n + "mline", [surf(mw * math.cos(t), mz - k * 0.035 * math.sin(t) + k * 0.01, out=0.005)[0] for t in [i / 6 * math.pi for i in range(7)]] , 0.006, ink, self.head))
            F.append(M.tube(n + "mtop", [surf(-mw, mz + k * 0.01, out=0.005)[0], surf(0, mz + k * 0.01, out=0.005)[0], surf(mw, mz + k * 0.01, out=0.005)[0]], 0.006, ink, self.head))
        else:
            pts = [surf(mw * u, mz + mc * 0.03 * (u * u - 0.3), out=0.005)[0] for u in (-1, -0.5, 0, 0.5, 1)]
            F.append(M.tube(n + "mouth", pts, 0.0075, ink, self.head))

    def shoulder(self, sx):
        return Vector((sx * 0.165 * self.o.build, 0, self.chest - 0.06))

    # ---------- body modes ----------
    def set_mode(self, mode="stand", k=1.0):
        """stand | sit (on a seat ~0.45 high) | kneel (on both knees);  k blends from standing"""
        self.mode = mode
        drop = {"stand": 0.0, "sit": 0.14, "kneel": 0.3}[mode] * k
        self.drop = drop
        hipz = self.hip + 0.05
        for (t, sh), sx in zip(self.legs, (-1, 1)):
            if mode == "sit":
                pts = [(sx * 0.07, 0, hipz), (sx * 0.08, -0.36 * k, hipz - 0.02 * k + (1 - k) * -0.25), (sx * 0.09, -0.4 * k, 0.05 + drop)]
                sh.location = (sx * 0.09, -0.43 * k - 0.03, 0.035 + drop)
            elif mode == "kneel":
                pts = [(sx * 0.07, 0, hipz), (sx * 0.08, -0.16 * k, 0.07 + drop * (1 - k) + drop), (sx * 0.08, 0.2 * k, 0.05 + drop)]
                sh.location = (sx * 0.085, 0.26 * k - 0.03 * (1 - k), 0.035 + drop)
            else:
                pts = [(sx * 0.07, 0, self.hip + 0.05), (sx * 0.075, 0, self.hip * 0.5), (sx * 0.08, 0, 0.05)]
                sh.location = (sx * 0.085, -0.03, 0.035)
            M.set_tube(t, [Vector(p) for p in pts])
        self.body_z = -drop

    def walk(self, phase, stride=1.0, run=False):
        """leg + arm swing; phase in cycles (1.0 = two steps)"""
        a = phase * 2 * math.pi; amp = (0.2 if run else 0.13) * stride
        for (t, sh), sx in zip(self.legs, (-1, 1)):
            sw = math.sin(a + (0 if sx < 0 else math.pi)); lift = max(0.0, math.cos(a + (0 if sx < 0 else math.pi))) * (0.12 if run else 0.06) * stride
            foot = Vector((sx * 0.08, -sw * amp, 0.05 + lift))
            knee = Vector((sx * 0.075, -sw * amp * 0.5 - 0.03 - lift * 0.5, self.hip * 0.5 + lift * 0.5))
            M.set_tube(t, [Vector((sx * 0.07, 0, self.hip + 0.05)), knee, foot])
            sh.location = foot + Vector((0.005 * sx, -0.03, -0.015))
        r = 0.35 if run else 0.18
        self.set_arms((-0.15 + (0.3 if run else 0.0), 0.0), (-0.15 + (0.3 if run else 0.0), 0.0))
        for sx in (-1, 1):
            t, h = self.arms[sx]
            sh0 = self.shoulder(sx); sw = math.sin(a + (math.pi if sx < 0 else 0)) * r
            pts = [sh0, sh0 + Vector((sx * 0.06, -sw * 0.15, -0.17)), sh0 + Vector((sx * 0.09, -sw * 0.3, -0.34 + abs(sw) * 0.08))]
            M.set_tube(t, pts); h.location = pts[-1]
        self.body_z = abs(math.sin(a)) * (0.03 if run else 0.012)

    def tears(self, t, on=True):
        """two drops running down the cheeks (cycle 0.9 s)"""
        if not hasattr(self, "_tears"):
            tm = M.mat("tear", "#8fd0ff", rough=0.05, spec=0.9, emit=0.3)
            self._tears = [M.ellipsoid(self.name + "_tear%d" % sx, (0.014, 0.01, 0.02), (0, 0, 0), tm, self.head, seg=12, ring=8, ink=0.003) for sx in (-1, 1)]
        for k, (ob, sx) in enumerate(zip(self._tears, (-1, 1))):
            u = ((t + k * 0.45) % 0.9) / 0.9
            p, _ = surf(sx * 0.1, -0.005 - u * 0.12, out=0.01)
            ob.location = p; k3 = 1 - u * 0.3; ob.scale = (0.014 * k3, 0.01 * k3, 0.02 * k3)
            ob.hide_render = not on
            for c in ob.children: c.hide_render = not on

    def show(self, flag=True):
        for ob in [self.root] + list(self.root.children_recursive):
            ob.hide_render = not flag
        if flag and hasattr(self, "_tears"):
            for ob in self._tears:
                ob.hide_render = True
                for c in ob.children: c.hide_render = True

    def spirit(self, alpha):
        """turn every material of this character into a warm glowing see-through version"""
        if not hasattr(self, "_spm"):
            m = bpy.data.materials.new(self.name + "_spirit"); m.use_nodes = True; nt = m.node_tree
            for nd in list(nt.nodes): nt.nodes.remove(nd)
            o = nt.nodes.new("ShaderNodeOutputMaterial"); e = nt.nodes.new("ShaderNodeEmission"); e.inputs["Color"].default_value = (1.0, 0.86, 0.68, 1); e.inputs["Strength"].default_value = 1.6
            tr = nt.nodes.new("ShaderNodeBsdfTransparent"); mx = nt.nodes.new("ShaderNodeMixShader")
            nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(e.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], o.inputs["Surface"])
            try: m.surface_render_method = "BLENDED"
            except Exception: pass
            fm = m.copy(); fm.node_tree.nodes["Emission"].inputs["Color"].default_value = (0.32, 0.18, 0.14, 1); fm.node_tree.nodes["Emission"].inputs["Strength"].default_value = 1.0
            self._spm = m; self._spmix = [mx, fm.node_tree.nodes["Mix Shader"]]
            for ob in list(self.root.children_recursive):
                if ob.name.endswith("_ink"): bpy.data.objects.remove(ob, do_unlink=True)
            for ob in [self.root] + list(self.root.children_recursive):
                if ob.type in ("MESH", "CURVE"):
                    if len(ob.material_slots) == 0: continue
                    face = "_f" in ob.name[len(self.name):len(self.name) + 2]
                    for sl in ob.material_slots: sl.link = "OBJECT"; sl.material = fm if face else m
                    try: ob.visible_shadow = False
                    except Exception: pass
        for mx in self._spmix: mx.inputs[0].default_value = max(0.0, min(1.0, alpha))

    # ---------- per-frame pose ----------
    def pose(self, t, breathe=1.0, tilt=0.0, nod=0.0, turn=0.0, lean=0.0, sway=0.0, shake=0.0):
        b = math.sin(t * 2.2) * 0.012 * breathe
        self.body.location.z = b * 0.4 + getattr(self, "body_z", 0.0)
        self.body.location.x = math.sin(t * 37) * shake
        self.head.rotation_euler = (nod + math.sin(t * 1.3) * 0.02 * breathe, tilt + math.sin(t * 0.9) * 0.025 * breathe, turn)
        self.body.rotation_euler = (lean, sway + math.sin(t * 0.7) * 0.01 * breathe, 0)


def baby_bundle(name, loc, parent=None, awake=False, scale=1.0):
    """the baby asleep in a red quilt with yellow dots and a yellow trim"""
    root = bpy.data.objects.new(name, None); M.link(root, parent); root.location = loc; root.scale = (scale,) * 3
    img = M.image("quilt", 256, 256, lambda a: _quilt(a))
    qm = M.mat("quilt", "#d8342a", rough=0.85, sheen=0.5, img=img)
    q = M.ellipsoid(name + "_quilt", (0.15, 0.1, 0.12), (0, 0, 0), qm, root, ink=0.009)
    # simple spherical UVs so the dots show
    _sphere_uv(q)
    trim = M.mat("quilt_trim", "#f2c230", rough=0.8, sheen=0.4)
    M.torus(name + "_trim", 0.085, 0.022, (0, -0.045, 0.07), trim, root, rot=(1.25, 0, 0), ink=0.006)
    skin = M.mat("babyskin", "#fdf3ea", rough=0.65, spec=0.1)
    h = bpy.data.objects.new(name + "_head", None); M.link(h, root); h.location = (0, -0.05, 0.085)
    M.ellipsoid(name + "_skull", (0.075, 0.065, 0.07), (0, 0, 0), skin, h, ink=0.007)
    ink = M.mat("faceink", "#120c14")
    def sp(x, z, out=0.003): return surf(x, z, 0.075, 0.065, 0.07, out)[0]
    for sx in (-1, 1):
        if awake:
            p = sp(sx * 0.025, 0.008); M.ellipsoid(name + "_eye%d" % sx, (0.009, 0.005, 0.013), p, ink, h, seg=10, ring=8)
        else:
            M.tube(name + "_eye%d" % sx, [sp(sx * 0.025 + dx, 0.004 - 40 * dx * dx) for dx in (-0.012, 0, 0.012)], 0.0035, ink, h)
    M.tube(name + "_mouth", [sp(dx, -0.025 + 30 * dx * dx) for dx in (-0.012, 0, 0.012)], 0.003, ink, h)
    blush = M.mat("blush", "#f4a0a0", rough=0.6)
    return root


def _quilt(a):
    a[..., :3] = M.hexf("#d8342a")
    for i in range(6):
        for j in range(6):
            M.disc(a, 20 + i * 44 + (j % 2) * 22, 20 + j * 44, 9, M.hexf("#f2c230"))
    M.noise(a, 0.08)


def _sphere_uv(ob):
    me = ob.data
    if not me.uv_layers: me.uv_layers.new()
    uv = me.uv_layers.active.data
    for poly in me.polygons:
        for li in poly.loop_indices:
            v = me.vertices[me.loops[li].vertex_index].co
            uv[li].uv = (0.5 + math.atan2(v.y, v.x) / (2 * math.pi), 0.5 + math.asin(max(-1, min(1, v.z))) / math.pi)
