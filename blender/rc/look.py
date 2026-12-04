# Render settings and the colour grade: AgX punchy, warm peach lights / blue-violet shadows, soft bloom, vignette.
import bpy


def reset():
    for ob in list(bpy.data.objects): bpy.data.objects.remove(ob, do_unlink=True)
    for coll in (bpy.data.meshes, bpy.data.curves, bpy.data.materials, bpy.data.lights, bpy.data.cameras, bpy.data.images):
        for d in list(coll):
            try: coll.remove(d)
            except Exception: pass


def _try(obj, attr, val):
    try: setattr(obj, attr, val)
    except Exception as e: print(f"[look] skip {attr}: {e}")


def engine(sc, name="eevee", extra=None):
    extra = extra or {}
    r = sc.render
    r.resolution_x, r.resolution_y = 1080, 1920
    r.resolution_percentage = int(extra.get("res", 75))
    r.fps = 30
    r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGB"; r.image_settings.color_depth = "8"
    r.film_transparent = False
    if name == "cycles":
        r.engine = "CYCLES"
        c = sc.cycles
        _try(c, "device", "CPU"); _try(c, "samples", int(extra.get("samples", 40))); _try(c, "use_adaptive_sampling", True)
        _try(c, "adaptive_threshold", 0.03); _try(c, "use_denoising", True); _try(c, "denoiser", "OPENIMAGEDENOISE")
        _try(c, "max_bounces", 4); _try(c, "diffuse_bounces", 2); _try(c, "glossy_bounces", 1); _try(c, "transmission_bounces", 2)
        _try(c, "volume_bounces", 0); _try(c, "transparent_max_bounces", 8); _try(c, "caustics_reflective", False); _try(c, "caustics_refractive", False)
        _try(c, "use_fast_gi", False); _try(c, "volume_step_rate", 4.0)
        _try(r, "threads_mode", "AUTO")
    else:
        r.engine = "BLENDER_EEVEE_NEXT"
        e = sc.eevee
        _try(e, "taa_render_samples", int(extra.get("samples", 16)))
        _try(e, "use_shadows", True); _try(e, "shadow_ray_count", 1); _try(e, "shadow_step_count", 4)
        _try(e, "use_raytracing", extra.get("rt", "0") == "1")
        _try(e, "ray_tracing_method", "SCREEN")
        _try(e, "use_fast_gi", True)
        _try(e, "fast_gi_method", "GLOBAL_ILLUMINATION")
        _try(e, "fast_gi_distance", 2.0)
        _try(e, "volumetric_tile_size", "8"); _try(e, "volumetric_samples", 48); _try(e, "use_volumetric_shadows", True)
        _try(e, "volumetric_end", 40.0)
        _try(e, "use_bokeh_jittered", False)
        _try(e, "bokeh_max_size", 60.0)
    from . import mat as M
    vs = sc.view_settings
    if M.TOON:   # flat colours exactly as painted
        _try(vs, "view_transform", "Standard"); _try(vs, "look", "None")
        freestyle(sc, float(extra.get("line", 2.2)))
    else:
        _try(vs, "view_transform", "AgX"); _try(vs, "look", "AgX - Punchy")
    _try(vs, "exposure", float(extra.get("exposure", 0.0)))
    grade(sc, extra)


def freestyle(sc, px=2.2):
    """black ink lines on silhouettes, creases and borders of the world (the characters also carry hull ink)"""
    r = sc.render
    r.use_freestyle = True; r.line_thickness_mode = "ABSOLUTE"; r.line_thickness = px * r.resolution_percentage / 100
    vl = sc.view_layers[0]; vl.use_freestyle = True
    fs = vl.freestyle_settings
    _try(fs, "crease_angle", 2.2)   # ~126 degrees
    ls = fs.linesets[0] if len(fs.linesets) else fs.linesets.new("ink")
    ls.select_by_visibility = True; ls.visibility = "VISIBLE"
    ls.select_by_edge_types = True
    for k in ("select_silhouette", "select_border", "select_crease", "select_external_contour"):
        _try(ls, k, True)
    for k in ("select_contour", "select_suggestive_contour", "select_ridge_valley", "select_material_boundary", "select_edge_mark"):
        _try(ls, k, False)
    st = ls.linestyle
    st.color = (0.04, 0.03, 0.05); st.thickness = 1.0; st.alpha = 1.0
    _try(st, "caps", "ROUND")


def grade(sc, extra=None):
    """compositor: lift shadows to blue-violet, warm the highlights, soft bloom, vignette"""
    extra = extra or {}
    sc.use_nodes = True
    t = sc.node_tree
    for n in list(t.nodes): t.nodes.remove(n)
    rl = t.nodes.new("CompositorNodeRLayers")
    cb = t.nodes.new("CompositorNodeColorBalance"); cb.correction_method = "LIFT_GAMMA_GAIN"
    def setc(sock, v):
        try: setattr(cb, sock, v)
        except Exception:
            try: setattr(cb, sock, v + (1.0,))
            except Exception as e: print("[grade]", sock, e)
    k = float(extra.get("grade", 0.5))
    setc("lift", (1.0 - 0.05 * k, 0.98 - 0.02 * k, 1.0 + 0.08 * k))
    setc("gamma", (1.0 + 0.02 * k, 1.0, 1.0 - 0.03 * k))
    setc("gain", (1.0 + 0.08 * k, 1.0 + 0.01 * k, 1.0 - 0.07 * k))
    sat = t.nodes.new("CompositorNodeHueSat")
    try: sat.inputs["Saturation"].default_value = 1.0 + 0.12 * k
    except Exception as e: print("[grade] sat", e)
    gl = t.nodes.new("CompositorNodeGlare"); gl.glare_type = "FOG_GLOW"; gl.quality = "MEDIUM"
    _try(gl, "threshold", 1.1); _try(gl, "mix", -0.88); _try(gl, "size", 8)
    # vignette
    em = t.nodes.new("CompositorNodeEllipseMask"); em.width, em.height = 1.05, 1.0; em.mask_type = "ADD"
    zero = t.nodes.new("CompositorNodeMath"); zero.operation = "MULTIPLY"; zero.inputs[1].default_value = 0.0
    bl = t.nodes.new("CompositorNodeBlur"); bl.use_relative = True; bl.factor_x = bl.factor_y = 0.35; bl.filter_type = "GAUSS"
    mr = t.nodes.new("CompositorNodeMapRange"); mr.inputs[1].default_value = 0.0; mr.inputs[2].default_value = 1.0; mr.inputs[3].default_value = 0.72; mr.inputs[4].default_value = 1.0
    mix = t.nodes.new("CompositorNodeMixRGB"); mix.blend_type = "MULTIPLY"; mix.inputs[0].default_value = 1.0
    comp = t.nodes.new("CompositorNodeComposite")
    L = t.links.new
    L(rl.outputs["Image"], cb.inputs["Image"]); L(cb.outputs["Image"], sat.inputs["Image"]); L(sat.outputs["Image"], gl.inputs["Image"])
    L(rl.outputs["Image"], zero.inputs[0]); L(zero.outputs[0], em.inputs["Mask"])   # gives the mask the render's size
    L(em.outputs["Mask"], bl.inputs["Image"]); L(bl.outputs["Image"], mr.inputs[0])
    # (the ellipse-mask vignette came out as a small bright oval in the middle of the frame, so it is not used)
    L(gl.outputs["Image"], comp.inputs["Image"])


def camera(loc, look_at, lens=35.0, fstop=2.8, focus=None, name="Cam"):
    from mathutils import Vector
    cd = bpy.data.cameras.new(name); cd.lens = lens; cd.sensor_fit = "VERTICAL"; cd.sensor_height = 24.0
    cd.clip_start = 0.02; cd.clip_end = 600
    ob = bpy.data.objects.new(name, cd); bpy.context.scene.collection.objects.link(ob)
    aim(ob, loc, look_at)
    cd.dof.use_dof = fstop > 0; cd.dof.aperture_fstop = max(fstop, 0.5)
    cd.dof.focus_distance = (Vector(focus or look_at) - Vector(loc)).length
    bpy.context.scene.camera = ob
    return ob


def aim(ob, loc, look_at, roll=0.0):
    from mathutils import Vector
    ob.location = loc
    d = Vector(look_at) - Vector(loc)
    q = d.to_track_quat("-Z", "Y")
    ob.rotation_mode = "QUATERNION"; ob.rotation_quaternion = q
    if roll:
        from mathutils import Quaternion
        ob.rotation_quaternion = q @ Quaternion((0, 0, 1), roll)
