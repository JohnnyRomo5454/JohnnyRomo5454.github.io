"""The machine of the first screen, in layers: what stays on the floor, and each piece apart, at rest and lit."""
from studio import *
from shapes import mesh, bubble, bar, ring
import json
import bmesh
from bpy_extras.object_utils import world_to_camera_view
tall = args.get("layout") == "tall"; W = int(num("w", 2000)); spp = int(num("spp", 72)); outdir = args.get("out", "out/wide")
AZ, EL, ORTHO, RATIO, LOOK = (-17, 42, 9.7, 1.0, (0.05, -.12, .3)) if tall else (-30, 38, 15.6, .60, (0.1, 0, .35))
AZ, EL, ORTHO, RATIO = num("az", AZ), num("el", EL), num("ortho", ORTHO), num("ratio", RATIO)
S = start(W, int(W * RATIO), spp)
metal = material("m", COBALT, 0.3, 0.5, metal=0.7); deep = material("d", (0.008, 0.026, 0.36), 0.36, 0.45, metal=0.4); navy = material("n", (0.004, 0.012, 0.16), 0.3, 0.6, metal=0.3)
white = material("w", (0.93, 0.95, 1), 0.3, 0.5, 0.12); ice = material("i", (0.40, 0.53, 1), 0.3, 0.5, 0.2)
cable = material("c", (0.06, 0.16, 0.95), 0.35, 0.4, 0.55, glow=(0.09, 0.22, 1))
def accent(): return material("a", (0.62, 0.72, 1), 0.35, 0.4, 0.25, glow=(0.8, 0.88, 1))
groups = {}; lamps = {}; current = [None]
def keep(o):
    if o and current[0]: groups.setdefault(current[0], []).append(o)
    return o
_box, _solid = box, solid
def box(*a, **k): return keep(_box(*a, **k))
def cap(*a, **k): return keep(capsule(*a, **k))
def shape(s, mat, loc, k, turn=0.0, tilt=0.0):
    v, f, n = s; v = v.copy() * k; v[:, 1] *= -1; f = f[:, ::-1]
    o = _solid("s", v, f, mat); o.location = loc; o.rotation_euler = (math.radians(tilt), 0, math.radians(turn))
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free(); return keep(o)
center = lambda s: (s[0] - np.array([240, 176, 0]), s[1], s[2])
def poly(name, v, f, mat, loc, scale=1):
    o = _solid(name, v, f, mat, smooth=False); o.location = loc; o.scale = (scale,) * 3; return keep(o)
def path(points, r, mat):
    c = bpy.data.curves.new("p", "CURVE"); c.dimensions = "3D"; c.bevel_depth = r; c.bevel_resolution = 6; c.resolution_u = 24; s = c.splines.new("BEZIER"); s.bezier_points.add(len(points) - 1)
    for p, q in zip(s.bezier_points, points): p.co = q; p.handle_left_type = p.handle_right_type = "AUTO"
    c.materials.append(mat); o = bpy.data.objects.new("p", c); S.collection.objects.link(o); return o

names_in, names_out = ("phone", "chat", "page"), ("date", "note", "table")
if tall: names_in, names_out = names_in[:2], names_out[:2]
spot = {n: ((-1.62 + 3.24 * i, 4.55) if tall else (-5.2, 3.15 - 3.15 * i)) for i, n in enumerate(names_in)}
spot |= {n: ((-1.62 + 3.24 * i, -4.55) if tall else (5.2, 3.15 - 3.15 * i)) for i, n in enumerate(names_out)}
top = 0.44
def tile(n):
    current[0] = n; x, y = spot[n]; _ = box("t", (2.36, 2.36, 0.36), (x, y, 0.18), deep, 0.17); box("t2", (2.02, 2.02, 0.1), (x, y, 0.39), metal, 0.05); return x, y, accent()

x, y, a = tile("phone"); lamps["phone"] = a
for o in (box("ph", (1.06, 1.98, 0.17), (0, 0, 0), white, 0.085, 8), box("sc", (0.92, 1.82, 0.03), (0, 0, .09), navy, 0.012)):
    pass
import mathutils
def turned(objs, loc, deg):
    for o in objs: o.location = mathutils.Matrix.Rotation(math.radians(deg), 4, "Z") @ o.location + Vector(loc); o.rotation_euler.z += math.radians(deg)
bars = [box("b", (0.075, h, 0.06), (-.3 + i * .12, .1, .11), a, 0.03) for i, h in enumerate((.2, .46, .8, .5, .3, .16))]
bars += [_b for _b in (box("k", (.26, .26, .05), (0, -.6, .11), a, .02),)]
turned([o for o in groups["phone"] if o.name.startswith(("ph", "sc", "b", "k"))], (x, y, top + .14), -14)
x, y, a = tile("chat"); talk = material("talk", COBALT, 0.3, 0.5, emit=.001, metal=.4, glow=(.75, .84, 1)); lamps["chat"] = talk
shape(center(mesh(bubble, (0, 480, 0, 390), 110, 34, 3)), white, (x, y, top + .22), 0.0036)
for i in range(3): cap("dot", x - .37 + i * .36, y + .07, top + .2, top + .56, .1, talk)
if not tall:
    x, y, a = tile("page"); lamps["page"] = a
    box("w", (1.78, 1.36, 0.13), (x, y, top + .08), white, 0.06); box("wb", (1.78, .28, 0.15), (x, y + .54, top + .09), ice, .06)
    for i, w in enumerate((1.26, .94)): box("l", (w, .11, .06), (x - (1.4 - w) / 2, y + .16 - i * .25, top + .16), metal, .025)
    box("bt", (.62, .24, .1), (x - .39, y - .42, top + .17), a, .045)
x, y, a = tile("date"); lamps["date"] = a
box("cal", (1.74, 1.6, .15), (x, y, top + .09), white, .07); box("cb", (1.74, .32, .17), (x, y + .64, top + .1), ice, .07)
for r in range(3):
    for c in range(4): on = (r, c) == (1, 2); box("d", (.3, .26, .1 if not on else .26), (x - .57 + c * .38, y + .22 - r * .36, top + (.19 if not on else .27)), a if on else metal, .04)
x, y, a = tile("note"); lamps["note"] = a
# a paper plane: a point, two wings, and the fold between them, which is lower
P = np.array([(1.08, .92, .52), (-1.08, .3, .62), (-.3, -.2, .2), (.2, -1.08, .62), (-.02, -.02, .1), (-.42, -.5, .12)])
wing = lambda n, a_, b_, c_, m: poly(n, np.array([P[a_], P[b_], P[c_], P[a_] - [0, 0, .03], P[b_] - [0, 0, .03], P[c_] - [0, 0, .03]]), [(0, 1, 2), (5, 4, 3), (0, 3, 4, 1), (1, 4, 5, 2), (2, 5, 3, 0)], m, (x, y, top + .1))
wing("p1", 0, 1, 2, white); wing("p2", 0, 2, 3, a); wing("p3", 0, 2, 5, ice)
if not tall:
    x, y, a = tile("table"); lamps["table"] = a
    box("tb", (1.8, 1.42, .12), (x, y, top + .08), white, .055)
    for r in range(4):
        for c, (dx, w) in enumerate(((-.58, .4), (-.02, .58), (.58, .44))): box("ce", (w, .2, .07 if r != 2 else .13), (x + dx, y + .49 - r * .32, top + (.15 if r != 2 else .18)), ice if r == 0 else a if r == 2 else metal, .03)
# the heart: the bubble floats, with its light under it
current[0] = "heart"; a = accent(); lamps["heart"] = a
box("h", (3.7, 3.7, 0.54), (0, 0, 0.27), deep, 0.25, 8); box("h2", (3.28, 3.28, 0.12), (0, 0, 0.58), metal, 0.06); box("h3", (2.7, 2.7, .05), (0, 0, .64), navy, .024)
current[0] = "bubble"; K = 0.0063; lift = 1.32
shape(center(mesh(bubble, (0, 480, 0, 390), 112, 34, 2.6)), metal, (0, 0, lift), K)
for l in (mesh(bar(133, 160, 60, 200, 14), (103, 163, 60, 260), 34, 10, 1.8), mesh(ring(320, 160, 71, 60), (219, 421, 59, 261), 34, 10, 1.8)): shape(center(l), a, (0, 0, lift + 56 * K + .03), K)
under = light((0, 0, .72), 1.9, 0.001, (.55, .68, 1), (0, 0, 3))
current[0] = None
# the cables
cables, plugs = {}, []
def run(n, a_, b_):
    ax, ay = a_; bx, by = b_; k = min(.42, abs(bx - ax) * .42 + .001, abs(by - ay) * .3 + .001) if abs(bx - ax) > .1 and abs(by - ay) > .1 else .42
    if tall: my = ay + (by - ay) * .5; s = 1 if bx > ax else -1; d = 1 if by > ay else -1; pts = [(ax, ay, .07), (ax, my - d * k, .07), (ax + s * k, my, .07), (bx - s * k, my, .07), (bx, my + d * k, .07), (bx, by, .07)] if abs(bx - ax) > .1 else [(ax, ay, .07), (bx, by, .07)]
    else: mx = ax + (bx - ax) * .5; s = 1 if by > ay else -1; d = 1 if bx > ax else -1; pts = [(ax, ay, .07), (mx - d * k, ay, .07), (mx, ay + s * k, .07), (mx, by - s * k, .07), (mx + d * k, by, .07), (bx, by, .07)] if abs(by - ay) > .1 else [(ax, ay, .07), (bx, by, .07)]
    path(pts, .052, cable); cables[n] = pts
    for (px, py) in (a_, b_): _box("plug", (.3, .24, .2) if not tall else (.24, .3, .2), (px, py, .1), navy, .05)
for n in names_in + names_out:
    x, y = spot[n]; out = n in names_out
    if tall: near, far = (x * .42, 1.85 * (-1 if out else 1)), (x, y - 1.18 * (-1 if out else 1))
    else: near, far = (1.85 * (1 if out else -1), y * .34), (x - 1.18 * (1 if out else -1), y)
    run(n, near if out else far, far if out else near)

light((-9, -9, 14), 7, 2700, (1, 1, 1)); light((12, 6, 9), 4, 1900, (.5, .63, 1), size_y=9); light((-3, 13, 8), 12, 1800, (.25, .4, 1), size_y=4)
world((0.02, 0.045, 0.34), 1.0)
P4 = lambda z: [(-60, -60, z), (60, -60, z), (60, 60, z), (-60, 60, z)]
ground = _solid("floor", P4(-.004), [(0, 1, 2, 3)], material("floor", (0.008, 0.03, 0.4), .5, 0, spec=.3), False); ground.visible_camera = False
catch = _solid("catch", P4(0), [(0, 1, 2, 3)], material("catch", (.5, .5, .5), 1), False); catch.is_shadow_catcher = True
d = 30; el = math.radians(EL); az = math.radians(AZ)
cam = camera(tuple(Vector((d * math.cos(el) * math.sin(az), -d * math.cos(el) * math.cos(az), d * math.sin(el))) + Vector(LOOK)), LOOK, ortho=ORTHO)
bpy.context.view_layer.update()
flat = lambda p: (lambda q: (q.x, 1 - q.y))(world_to_camera_view(S, cam, Vector(p)))
def frame(objs, pad):
    dep = bpy.context.evaluated_depsgraph_get(); pts = []
    for o in objs:
        m = o.evaluated_get(dep).to_mesh(); pts += [flat(o.matrix_world @ v.co) for v in m.vertices]
    q = np.array(pts); return max(q[:, 0].min() - pad, 0), max(q[:, 1].min() - pad / RATIO, 0), min(q[:, 0].max() + pad, 1), min(q[:, 1].max() + pad / RATIO, 1)
def sample(pts, n=40):
    c = path(pts, 0, cable); dep = bpy.context.evaluated_depsgraph_get(); m = c.evaluated_get(dep).to_mesh(); q = [flat(c.matrix_world @ v.co) for v in m.vertices]; bpy.data.objects.remove(c); return q
info = dict(ratio=RATIO, tiles={}, cables={n: [[round(100 * x, 2), round(100 * RATIO * y, 2)] for x, y in sample(p)] for n, p in cables.items()}, tops={})
for n in groups:
    x, y = spot.get(n, (0, 0)); info["tops"][n] = [round(v * 100, 2) for v in flat((x, y, 1.0 if n not in ("heart", "bubble") else 1.8))]; info["tiles"][n] = [round(v * 100, 3) for v in frame(groups[n], .006)]
k = [flat(p) for p in ((-1.85, -1.85, 0), (1.85, -1.85, 0), (1.85, 1.85, 0), (-1.85, 1.85, 0))]; info["square"] = [[round(100 * a, 2), round(100 * RATIO * b, 2)] for a, b in k]
os.makedirs(outdir, exist_ok=True); json.dump(info, open(f"{outdir}/info.json", "w"))
only = args.get("only", "").split(",") if args.get("only") else None
def glow(n, on):
    p = lamps[n].node_tree.nodes.get("Principled BSDF"); p.inputs["Emission Strength"].default_value = {"heart": 1.5, "chat": 2.4}.get(n, 3.0) if on else 0 if n == "chat" else .22
    if n == "heart": under.data.energy = 260 if on else 18
everything = [o for o in S.collection.objects if o.type in ("MESH", "CURVE")]
if args.get("whole"):
    for n in lamps: glow(n, n == "heart")
    render(f"{outdir}/whole.png"); sys.exit()
if only is None or "base" in only:
    for o in everything: o.visible_camera = o is not ground and not any(o in g for g in groups.values())
    render(f"{outdir}/base.png")
S.render.use_border = S.render.use_crop_to_border = True; catch.hide_render = True; ground.visible_camera = False
for n, g in groups.items():
    if only and n not in only: continue
    for o in everything: o.visible_camera = o in g
    x0, y0, x1, y1 = (v / 100 for v in info["tiles"][n]); S.render.border_min_x, S.render.border_max_x, S.render.border_min_y, S.render.border_max_y = x0, x1, 1 - y1, 1 - y0
    for on in (False, True): glow({"bubble": "heart"}.get(n, n), on); render(f"{outdir}/{n}{'-on' if on else ''}.png"); glow({"bubble": "heart"}.get(n, n), False)
