# Materials, ink outlines (inverted hull that only shows back faces, so it works in EEVEE and Cycles), mesh/curve
# helpers and numpy-painted image textures.
import bpy, math
import numpy as np
from mathutils import Vector

_M = {}
INK = (0.03, 0.02, 0.035)


COLL = None


def collection(name):
    """make (or reuse) a child collection of the scene; new objects without a parent go there"""
    global COLL
    c = bpy.data.collections.get(name)
    if c is None:
        c = bpy.data.collections.new(name); bpy.context.scene.collection.children.link(c)
    COLL = c
    return c


def link(ob, parent=None):
    coll = parent.users_collection[0] if (parent is not None and parent.users_collection) else None
    (coll or COLL or bpy.context.scene.collection).objects.link(ob)
    if parent is not None: ob.parent = parent
    return ob


def srgb(h):
    """'#rrggbb' -> linear rgba"""
    if not isinstance(h, str): return tuple(h) + ((1.0,) if len(h) == 3 else ())
    h = h.lstrip("#"); c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple((x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4) for x in c) + (1.0,)


TOON = True                       # flat two-tone cartoon shading (EEVEE): peach lit side, blue-violet shadow side
LIT = (1.0, 0.94, 0.86)
SHADE = (0.46, 0.47, 0.82)
BAND = 0.32                       # light level where shadow turns to lit


def _toon_tree(m, col, img=None, emit=0.0):
    """Diffuse(white) -> Shader to RGB -> grey -> ramp -> mix(base*SHADE, base*LIT) -> Emission.  Returns (nt, colour socket, emission node)."""
    nt = m.node_tree
    for nd in list(nt.nodes): nt.nodes.remove(nd)
    out = nt.nodes.new("ShaderNodeOutputMaterial"); em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = 1.0 + emit * 0.3
    dif = nt.nodes.new("ShaderNodeBsdfDiffuse"); dif.inputs["Color"].default_value = (1, 1, 1, 1)
    s2r = nt.nodes.new("ShaderNodeShaderToRGB"); bw = nt.nodes.new("ShaderNodeRGBToBW"); rp = nt.nodes.new("ShaderNodeValToRGB")
    rp.color_ramp.interpolation = "EASE"
    rp.color_ramp.elements[0].position = BAND - 0.04; rp.color_ramp.elements[0].color = (0, 0, 0, 1)
    rp.color_ramp.elements[1].position = BAND + 0.04; rp.color_ramp.elements[1].color = (1, 1, 1, 1)
    nt.links.new(dif.outputs[0], s2r.inputs[0]); nt.links.new(s2r.outputs["Color"], bw.inputs[0]); nt.links.new(bw.outputs[0], rp.inputs[0])
    if img is not None:
        tx = nt.nodes.new("ShaderNodeTexImage"); tx.image = img; base = tx.outputs["Color"]
    else:
        rgb = nt.nodes.new("ShaderNodeRGB"); rgb.outputs[0].default_value = srgb(col); base = rgb.outputs[0]
    def mul(a, tint):
        mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.blend_type = "MULTIPLY"; mx.inputs[0].default_value = 1.0
        nt.links.new(a, mx.inputs[6]); mx.inputs[7].default_value = tuple(tint) + (1.0,)
        return mx.outputs[2]
    lit, sh = mul(base, LIT), mul(base, SHADE)
    fin = nt.nodes.new("ShaderNodeMix"); fin.data_type = "RGBA"
    nt.links.new(rp.outputs["Color"], fin.inputs[0]); nt.links.new(sh, fin.inputs[6]); nt.links.new(lit, fin.inputs[7])
    nt.links.new(fin.outputs[2], em.inputs["Color"]); nt.links.new(em.outputs[0], out.inputs["Surface"])
    return nt, fin.outputs[2], em


def mat(name, col, rough=0.7, spec=0.25, emit=0.0, sheen=0.0, sss=0.0, img=None, metal=0.0, alpha=1.0):
    key = name
    if key in _M: return _M[key]
    if TOON:
        m = bpy.data.materials.new(name); m.use_nodes = True
        _toon_tree(m, col, img, emit)
        m.diffuse_color = srgb(col); _M[key] = m
        return m
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; p = nt.nodes["Principled BSDF"]
    c = srgb(col)
    p.inputs["Base Color"].default_value = c
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metal
    for k in ("Specular IOR Level", "Specular"):
        if k in p.inputs: p.inputs[k].default_value = spec; break
    if sheen and "Sheen Weight" in p.inputs: p.inputs["Sheen Weight"].default_value = sheen
    if sss and "Subsurface Weight" in p.inputs:
        p.inputs["Subsurface Weight"].default_value = sss
        if "Subsurface Radius" in p.inputs: p.inputs["Subsurface Radius"].default_value = (0.3, 0.12, 0.08)
        if "Subsurface Scale" in p.inputs: p.inputs["Subsurface Scale"].default_value = 0.02
    if emit:
        p.inputs["Emission Color"].default_value = c; p.inputs["Emission Strength"].default_value = emit
    if img is not None:
        tx = nt.nodes.new("ShaderNodeTexImage"); tx.image = img; tx.interpolation = "Linear"
        nt.links.new(tx.outputs["Color"], p.inputs["Base Color"])
        if emit: nt.links.new(tx.outputs["Color"], p.inputs["Emission Color"])
    if alpha < 1: p.inputs["Alpha"].default_value = alpha
    m.diffuse_color = c
    _M[key] = m
    return m


def fog_mat(name, col, haze="#c8d8e4", d0=60.0, d1=500.0, k=0.85, rough=0.95):
    """a material that fades toward the haze colour with distance from the camera (aerial perspective)"""
    if name in _M: return _M[name]
    if TOON:
        m = bpy.data.materials.new(name); m.use_nodes = True
        nt, c, em = _toon_tree(m, col)
        cd = nt.nodes.new("ShaderNodeCameraData"); mr = nt.nodes.new("ShaderNodeMapRange")
        mr.inputs["From Min"].default_value = d0; mr.inputs["From Max"].default_value = d1; mr.inputs["To Max"].default_value = k
        mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"; mx.inputs[7].default_value = srgb(haze)
        nt.links.new(cd.outputs["View Distance"], mr.inputs["Value"]); nt.links.new(mr.outputs["Result"], mx.inputs[0])
        nt.links.new(c, mx.inputs[6]); nt.links.new(mx.outputs[2], em.inputs["Color"])
        _M[name] = m; return m
    m = mat(name, col, rough=rough, spec=0.05); nt = m.node_tree; p = nt.nodes["Principled BSDF"]
    cd = nt.nodes.new("ShaderNodeCameraData"); mr = nt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = d0; mr.inputs["From Max"].default_value = d1; mr.inputs["To Max"].default_value = k
    mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = "RGBA"
    mx.inputs[6].default_value = srgb(col); mx.inputs[7].default_value = srgb(haze)
    nt.links.new(cd.outputs["View Distance"], mr.inputs["Value"]); nt.links.new(mr.outputs["Result"], mx.inputs["Factor"])
    nt.links.new(mx.outputs[2], p.inputs["Base Color"])
    p.inputs["Emission Color"].default_value = srgb(haze); nt.links.new(mx.outputs[2], p.inputs["Emission Color"])
    nt.links.new(mr.outputs["Result"], p.inputs["Emission Strength"])
    _M[name] = m; return m


def emission(name, col, strength=1.0, img=None):
    if name in _M: return _M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    o = nt.nodes.new("ShaderNodeOutputMaterial"); e = nt.nodes.new("ShaderNodeEmission")
    e.inputs["Color"].default_value = srgb(col); e.inputs["Strength"].default_value = strength
    if img is not None:
        tx = nt.nodes.new("ShaderNodeTexImage"); tx.image = img; nt.links.new(tx.outputs["Color"], e.inputs["Color"])
    nt.links.new(e.outputs[0], o.inputs["Surface"])
    _M[name] = m; return m


def ink_mat(col=INK):
    name = "ink_%.2f_%.2f_%.2f" % tuple(col[:3])
    if name in _M: return _M[name]
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree
    for n in list(nt.nodes): nt.nodes.remove(n)
    o = nt.nodes.new("ShaderNodeOutputMaterial"); g = nt.nodes.new("ShaderNodeNewGeometry")
    e = nt.nodes.new("ShaderNodeEmission"); e.inputs["Color"].default_value = tuple(col[:3]) + (1.0,); e.inputs["Strength"].default_value = 1.0
    tr = nt.nodes.new("ShaderNodeBsdfTransparent"); mx = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(g.outputs["Backfacing"], mx.inputs[0]); nt.links.new(tr.outputs[0], mx.inputs[1]); nt.links.new(e.outputs[0], mx.inputs[2])
    nt.links.new(mx.outputs[0], o.inputs["Surface"])
    try: m.surface_render_method = "DITHERED"
    except Exception: pass
    m.use_backface_culling = False
    m.diffuse_color = tuple(col[:3]) + (1.0,)
    try: m.shadow_method = "NONE"
    except Exception: pass
    _M[name] = m; return m


def outline(ob, t=0.012, col=INK):
    """inverted-hull ink: a copy of the object pushed out along its normals that only renders back faces"""
    if ob.type == "CURVE":
        o = ob.copy(); o.data = ob.data.copy(); o.data.bevel_depth = ob.data.bevel_depth + t
        o.data.materials.clear(); o.data.materials.append(ink_mat(col))
    else:
        o = ob.copy()
        d = o.modifiers.new("ink", "DISPLACE"); d.strength = t; d.mid_level = 0.0; d.direction = "NORMAL"
        n = max(1, len(ob.material_slots))
        if len(o.material_slots) == 0: o.data.materials.append(None)
        for s in o.material_slots: s.link = "OBJECT"; s.material = ink_mat(col)
    o.name = ob.name + "_ink"
    o.parent = ob; o.matrix_parent_inverse.identity(); o.location = (0, 0, 0); o.rotation_euler = (0, 0, 0); o.rotation_mode = "XYZ"; o.scale = (1, 1, 1)
    try: o.visible_shadow = False
    except Exception: pass
    (ob.users_collection[0] if ob.users_collection else bpy.context.scene.collection).objects.link(o)
    return o


def smooth(ob):
    for p in ob.data.polygons: p.use_smooth = True
    return ob


def ellipsoid(name, r, loc=(0, 0, 0), m=None, parent=None, seg=40, ring=24, ink=0.0):
    me = bpy.data.meshes.new(name)
    import bmesh
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=ring, radius=1.0); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); ob.scale = r if isinstance(r, (tuple, list)) else (r, r, r); ob.location = loc
    smooth(ob); link(ob, parent)
    if m: me.materials.append(m)
    if ink: outline(ob, ink / max(ob.scale))
    return ob


def box(name, a, b, m=None, parent=None, bevel=0.0, ink=0.0, segs=2):
    """axis box from corner a to corner b"""
    import bmesh
    me = bpy.data.meshes.new(name); bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1.0); bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me)
    ob.location = tuple((a[i] + b[i]) / 2 for i in range(3)); ob.scale = tuple(abs(b[i] - a[i]) for i in range(3))
    link(ob, parent)
    if m: me.materials.append(m)
    if bevel:
        bv = ob.modifiers.new("bv", "BEVEL"); bv.width = bevel; bv.segments = segs; bv.limit_method = "NONE"; bv.affect = "EDGES"
        try: bv.use_clamp_overlap = True
        except Exception: pass
        # bevel works in object space before scale: apply scale so widths are in metres
        me.transform(__import__("mathutils").Matrix.Diagonal(tuple(ob.scale) + (1.0,))); ob.scale = (1, 1, 1)
    if ink: outline(ob, ink)
    return ob


def cyl(name, r, h, loc=(0, 0, 0), m=None, parent=None, seg=24, r2=None, ink=0.0, rot=(0, 0, 0), cap=True):
    import bmesh
    me = bpy.data.meshes.new(name); bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=cap, cap_tris=False, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    bm.to_mesh(me); bm.free()
    ob = bpy.data.objects.new(name, me); ob.location = loc; ob.rotation_euler = rot; link(ob, parent)
    for p in me.polygons: p.use_smooth = len(p.vertices) == 4
    if m: me.materials.append(m)
    if ink: outline(ob, ink)
    return ob


def torus(name, R, r, loc=(0, 0, 0), m=None, parent=None, rot=(0, 0, 0), ink=0.0):
    import bmesh
    me = bpy.data.meshes.new(name)
    vs, fs = [], []; U, V = 32, 12
    for i in range(U):
        a = i / U * 2 * math.pi
        for j in range(V):
            b = j / V * 2 * math.pi
            vs.append(((R + r * math.cos(b)) * math.cos(a), (R + r * math.cos(b)) * math.sin(a), r * math.sin(b)))
    for i in range(U):
        for j in range(V):
            fs.append((i * V + j, ((i + 1) % U) * V + j, ((i + 1) % U) * V + (j + 1) % V, i * V + (j + 1) % V))
    me.from_pydata(vs, [], fs); me.update()
    ob = bpy.data.objects.new(name, me); ob.location = loc; ob.rotation_euler = rot; smooth(ob); link(ob, parent)
    if m: me.materials.append(m)
    if ink: outline(ob, ink)
    return ob


def tube(name, pts, r, m=None, parent=None, ink=0.0, res=10, taper=None, poly=False):
    cu = bpy.data.curves.new(name, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 3
    cu.use_fill_caps = True; cu.resolution_u = res
    if poly:
        sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1)
        for p, c in zip(sp.points, pts): p.co = tuple(c) + (1.0,)
    else:
        sp = cu.splines.new("BEZIER"); sp.bezier_points.add(len(pts) - 1)
        for bp, c in zip(sp.bezier_points, pts):
            bp.co = c; bp.handle_left_type = bp.handle_right_type = "AUTO"
    ob = bpy.data.objects.new(name, cu); link(ob, parent)
    if m: cu.materials.append(m)
    if ink: outline(ob, ink)
    return ob


def set_tube(ob, pts):
    """move an existing tube's points (and its ink copy)"""
    for o in [ob] + [c for c in ob.children if c.name.endswith("_ink")]:
        sp = o.data.splines[0]
        if sp.type == "BEZIER":
            for bp, c in zip(sp.bezier_points, pts): bp.co = c; bp.handle_left_type = bp.handle_right_type = "AUTO"
        else:
            for p, c in zip(sp.points, pts): p.co = tuple(c) + (1.0,)


def mesh_from(name, verts, faces, m=None, parent=None, smooth_=True, ink=0.0):
    me = bpy.data.meshes.new(name); me.from_pydata(verts, [], faces); me.update()
    ob = bpy.data.objects.new(name, me); link(ob, parent)
    if smooth_: smooth(ob)
    if m: me.materials.append(m)
    if ink: outline(ob, ink)
    return ob


# ---------------- numpy textures ----------------
def image(name, w, h, paint):
    """paint(arr) gets an (h, w, 4) float array in sRGB 0..1, top row first"""
    a = np.ones((h, w, 4), np.float32)
    paint(a)
    img = bpy.data.images.new(name, w, h, alpha=True)
    img.pixels.foreach_set(np.flipud(a).ravel())
    img.pack()
    return img


def hexf(h):
    h = h.lstrip("#"); return np.array([int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)], np.float32)


def disc(a, cx, cy, r, col):
    h, w = a.shape[:2]; yy, xx = np.mgrid[0:h, 0:w]
    m = (xx - cx) ** 2 + (yy - cy) ** 2 <= r * r
    a[m, :3] = col


def rect(a, x0, y0, x1, y1, col):
    a[max(0, int(y0)):int(y1), max(0, int(x0)):int(x1), :3] = col


def noise(a, amt=0.06, seed=1):
    rng = np.random.default_rng(seed)
    a[..., :3] = np.clip(a[..., :3] * (1 + (rng.random(a.shape[:2])[..., None] - 0.5) * amt), 0, 1)


# ---------------- text ----------------
FONT_CJK = "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc"
_F = {}


def font(path=FONT_CJK):
    if path not in _F:
        try: _F[path] = bpy.data.fonts.load(path)
        except Exception as e: print("[font]", e); _F[path] = None
    return _F[path]


def text(name, body, size, loc, m, parent=None, rot=(math.pi / 2, 0, 0), align="CENTER", extrude=0.0, fnt=None):
    cu = bpy.data.curves.new(name, "FONT"); cu.body = body; cu.size = size; cu.align_x = align; cu.align_y = "CENTER"
    cu.extrude = extrude
    f = font(fnt or FONT_CJK)
    if f: cu.font = f
    ob = bpy.data.objects.new(name, cu); ob.location = loc; ob.rotation_euler = rot; link(ob, parent)
    cu.materials.append(m)
    return ob
