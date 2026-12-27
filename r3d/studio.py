"""What every picture shares: the engine, the materials, the lights and the camera."""
import sys, math, os
import bpy, numpy as np
from mathutils import Vector
args = dict(a.split("=", 1) for a in sys.argv[1:])
num = lambda k, d: float(args.get(k, d))
def start(w, h, samples, transparent=True):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    S = bpy.context.scene; S.render.engine = "CYCLES"; S.cycles.samples = samples; S.cycles.use_denoising = True; S.cycles.denoiser = "OPENIMAGEDENOISE"
    S.cycles.max_bounces = 6; S.cycles.use_adaptive_sampling = True; S.cycles.adaptive_threshold = 0.02
    S.render.resolution_x = w; S.render.resolution_y = h; S.render.film_transparent = transparent
    S.render.image_settings.file_format = "PNG"; S.render.image_settings.color_mode = "RGBA" if transparent else "RGB"
    S.view_settings.view_transform = args.get("view", "Khronos PBR Neutral"); S.view_settings.exposure = num("exp", 0); S.render.use_persistent_data = True
    return S
def material(name, color, rough, coat=0.0, emit=0.0, spec=0.5, metal=0.0, glow=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; p = m.node_tree.nodes.get("Principled BSDF")
    p.inputs["Base Color"].default_value = (*color, 1); p.inputs["Roughness"].default_value = rough
    p.inputs["Coat Weight"].default_value = coat; p.inputs["Coat Roughness"].default_value = 0.03; p.inputs["Metallic"].default_value = metal
    p.inputs["Specular IOR Level"].default_value = spec
    if emit: p.inputs["Emission Color"].default_value = (*(glow or color), 1); p.inputs["Emission Strength"].default_value = emit
    return m
def light(loc, size, power, color, target=(0, 0, 0), size_y=None):
    L = bpy.data.lights.new("l", "AREA"); L.shape = "RECTANGLE"; L.size = size; L.size_y = size_y or size; L.energy = power; L.color = color
    o = bpy.data.objects.new("l", L); bpy.context.scene.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler(); return o
def world(color, strength=1.0):
    W = bpy.data.worlds.new("w"); bpy.context.scene.world = W; W.use_nodes = True
    b = W.node_tree.nodes["Background"]; b.inputs[0].default_value = (*color, 1); b.inputs[1].default_value = strength
def sky(low, high, strength=1.0, middle=0.52, soft=0.25):
    """From the horizon to above. What is under the horizon has its color too."""
    W = bpy.data.worlds.new("w"); bpy.context.scene.world = W; W.use_nodes = True; t = W.node_tree; b = t.nodes["Background"]; b.inputs[1].default_value = strength
    c = t.nodes.new("ShaderNodeTexCoord"); x = t.nodes.new("ShaderNodeSeparateXYZ"); r = t.nodes.new("ShaderNodeMapRange"); m = t.nodes.new("ShaderNodeMix"); m.data_type = "RGBA"
    r.interpolation_type = "SMOOTHERSTEP"; r.inputs["From Min"].default_value = 0.0; r.inputs["From Max"].default_value = soft
    t.links.new(c.outputs["Generated"], x.inputs[0]); t.links.new(x.outputs[2], r.inputs["Value"]); t.links.new(r.outputs[0], m.inputs["Factor"])
    a = [i for i in m.inputs if i.name == "A" and i.type == "RGBA"][0]; z = [i for i in m.inputs if i.name == "B" and i.type == "RGBA"][0]
    a.default_value = (*low, 1); z.default_value = (*high, 1); t.links.new([o for o in m.outputs if o.type == "RGBA"][0], b.inputs[0])
def camera(loc, target, lens=50, ortho=None, focus=None, fstop=2.8):
    C = bpy.data.cameras.new("c"); C.lens = lens; o = bpy.data.objects.new("c", C); S = bpy.context.scene; S.collection.objects.link(o); S.camera = o
    o.location = loc; o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    if ortho: C.type = "ORTHO"; C.ortho_scale = ortho
    if focus is not None: C.dof.use_dof = True; C.dof.focus_distance = focus; C.dof.aperture_fstop = fstop
    return o
def solid(name, v, f, mat, smooth=True, normals=None):
    me = bpy.data.meshes.new(name); me.from_pydata([tuple(p) for p in v], [], [tuple(t) for t in f]); me.update()
    me.polygons.foreach_set("use_smooth", [smooth] * len(me.polygons)); me.materials.append(mat)
    o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    if normals is not None: me.normals_split_custom_set_from_vertices(np.asarray(normals).tolist())
    return o
def box(name, size, loc, mat, radius=0.05, segments=6):
    x, y, z = (s / 2 for s in size)
    v = [(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]
    f = [(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    o = solid(name, v, f, mat); o.location = loc
    b = o.modifiers.new("b", "BEVEL"); b.width = radius; b.segments = segments; b.limit_method = "NONE"; b.harden_normals = True
    return o
def capsule(name, x, y, z0, z1, r, mat, n=28, k=8):
    v = [(x, y, z0)]; rows = []
    prof = [(r * math.sin(a), z0 + r - r * math.cos(a)) for a in np.linspace(0, math.pi / 2, k + 1)[1:]] + [(r * math.cos(a), z1 - r + r * math.sin(a)) for a in np.linspace(0, math.pi / 2, k + 1)[:-1]]
    for pr, pz in prof:
        rows.append(len(v)); v += [(x + pr * math.cos(2 * math.pi * i / n), y + pr * math.sin(2 * math.pi * i / n), pz) for i in range(n)]
    v.append((x, y, z1)); f = [(0, rows[0] + (i + 1) % n, rows[0] + i) for i in range(n)]
    for a, b in zip(rows, rows[1:]): f += [(a + i, a + (i + 1) % n, b + (i + 1) % n, b + i) for i in range(n)]
    f += [(rows[-1] + i, rows[-1] + (i + 1) % n, len(v) - 1) for i in range(n)]
    return solid(name, v, f, mat)
def render(path):
    bpy.context.scene.render.filepath = path; bpy.ops.render.render(write_still=True)
COBALT = (0.018, 0.105, 0.95)
