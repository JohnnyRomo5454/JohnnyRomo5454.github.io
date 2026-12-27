"""The telephone, turned little by little. Its screen is left empty, with the light of its glass: the page puts what it shows under it."""
from studio import *
from shapes import mesh
H = int(num("h", 900)); FW, FH, DIST = 8.6, 16.8, 52.0; spp = int(num("spp", 40)); out = args.get("out", "out/phone")
S = start(int(round(H * FW / FH)), H, spp)
metal = material("m", (0.55, 0.65, 1.0), 0.22, 0.3, metal=0.95); black = material("b", (0.002, 0.004, 0.016), 0.06, 0.0, spec=0.7); edge = material("e", (0.002, 0.004, 0.02), 0.25, 0.4)
def plate(w, h, r, p=2.6):
    def f(px, py):
        qx = np.maximum(np.abs(px) - w / 2 + r, 0); qy = np.maximum(np.abs(py) - h / 2 + r, 0)
        return np.minimum(np.maximum(np.abs(px) - w / 2 + r, np.abs(py) - h / 2 + r), 0) + (qx ** p + qy ** p) ** (1 / p) - r
    return f
root = bpy.data.objects.new("root", None); S.collection.objects.link(root)
def slab(name, w, h, r, depth, round_, mat, front, step):
    v, f, n = mesh(plate(w, h, r), (-w / 2, w / 2, -h / 2, h / 2), depth, round_, step)
    q = np.stack([v[:, 0], -(v[:, 2] + front - depth / 2), v[:, 1]], 1); m = np.stack([n[:, 0], -n[:, 2], n[:, 1]], 1)
    o = solid(name, q, f, mat)
    import bmesh
    b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
    o.data.normals_split_custom_set_from_vertices(m.tolist()); o.parent = root; return o
PW, PH, PD = 7.15, 14.9, 0.86
slab("body", PW, PH, 1.2, PD, 0.36, metal, PD / 2, 0.05)
slab("glass", PW - .2, PH - .2, 1.1, .1, .04, edge, PD / 2 + .045, 0.05)
def sheet(name, w, h, r, z, mat, n=24, p=2.6):
    pts = []
    for sx, sy, a0 in ((1, 1, 0), (-1, 1, 1), (-1, -1, 2), (1, -1, 3)):
        for i in range(n + 1):
            t = math.pi / 2 * i / n; c, s = abs(math.cos(t)) ** (2 / p), abs(math.sin(t)) ** (2 / p); c, s = (c, s) if a0 in (0, 2) else (s, c)
            pts.append((sx * (w / 2 - r + r * c), -z, sy * (h / 2 - r + r * s)))
    o = solid(name, pts, [tuple(range(len(pts)))], mat, smooth=False); o.parent = root; return o
screen = sheet("screen", PW - .5, PH - .5, .95, PD / 2 + .049, black)
for z, h in ((2.9, 1.5), (4.9, .62)): b = box("k", (.12, .3, h), (PW / 2 + .02, 0, z), metal, .05); b.parent = root
for z in (3.6, 1.9): b = box("k", (.12, .3, 1.2), (-PW / 2 - .02, 0, z), metal, .05); b.parent = root
light((-16, -26, 20), 15, 7000, (1, 1, 1)); light((-34, -36, 9), 9, 2600, (.8, .87, 1), size_y=22); light((34, -36, 5), 7, 2000, (.7, .8, 1), size_y=26); light((-24, -4, 2), 5, 7000, (.72, .82, 1), size_y=26); light((24, -2, 2), 5, 8500, (.55, .68, 1), size_y=26); light((4, -20, -22), 14, 1800, (.25, .4, 1)); light((0, 12, 22), 16, 3500, (.7, .8, 1))
world((0.02, 0.045, 0.3), .9)
c = camera((0, -DIST, 0), (0, 0, 0)); c.data.sensor_fit = "VERTICAL"; c.data.sensor_height = 24; c.data.lens = 24 * DIST / FH
white = material("on", (1, 1, 1), 1, emit=1)
os.makedirs(out, exist_ok=True)
yaws = [float(x) for x in args["yaws"].split(",")] if "yaws" in args else list(range(-32, 33, 2))
objs = [o for o in S.collection.objects if o.type == "MESH"]
for y in yaws:
    root.rotation_euler = (0, 0, math.radians(y)); name = f"{out}/{int(y) + 100:03d}"
    if os.path.exists(name + "m.png") and not args.get("force"): continue
    S.cycles.samples = spp; S.cycles.use_denoising = True; S.view_settings.view_transform = "Khronos PBR Neutral"; screen.data.materials[0] = black
    for o in objs: o.is_holdout = False
    render(name + "b.png")
    S.cycles.samples = 12; S.cycles.use_denoising = False; S.view_settings.view_transform = "Raw"; screen.data.materials[0] = white
    for o in objs: o.is_holdout = o is not screen
    render(name + "m.png")
