"""The small pieces in 3D: flat drawings made thick, one layer in front of the other, all with the same light."""
from studio import *
from shapes import mesh, bubble, polygon_sdf
N = int(num("w", 360)); outdir = args.get("out", "out/icons"); S = start(N, N, int(num("spp", 64)))
cobalt = material("m", (0.045, 0.19, 1.0), 0.26, 0.6, metal=0.4); deep = material("d", (0.008, 0.03, 0.42), 0.34, 0.45, metal=0.4); navy = material("n", (0.004, 0.012, 0.16), 0.3, 0.6, metal=0.3)
white = material("w", (0.93, 0.95, 1), 0.3, 0.5, 0.10); ice = material("i", (0.40, 0.53, 1), 0.3, 0.5, 0.2); lit = material("a", (0.70, 0.79, 1), 0.35, 0.4, 0.9, glow=(0.8, 0.88, 1))
def rr(cx, cy, w, h, r, turn=0):
    c, s = math.cos(math.radians(turn)), math.sin(math.radians(turn))
    def f(x, y):
        dx, dy = x - cx, y - cy; u, v = dx * c + dy * s, -dx * s + dy * c
        qx, qy = np.abs(u) - w / 2 + r, np.abs(v) - h / 2 + r
        return np.minimum(np.maximum(qx, qy), 0) + np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) - r
    return f
disc = lambda cx, cy, r: lambda x, y: np.hypot(x - cx, y - cy) - r
hoop = lambda cx, cy, r, w: lambda x, y: np.abs(np.hypot(x - cx, y - cy) - r) - w / 2
def pg(*p, r=0): return lambda x, y, q=np.array(p, float): polygon_sdf(x, y, q) - r
def u(*fs): return lambda x, y: np.minimum.reduce([f(x, y) for f in fs])
def cut(a, *bs): return lambda x, y: np.maximum.reduce([a(x, y)] + [-b(x, y) for b in bs])
over = lambda y0: lambda x, y: y - y0      # what is above y0
both = lambda *fs: lambda x, y: np.maximum.reduce([f(x, y) for f in fs])
def gear(cx, cy, r, d, n): return lambda x, y: (np.hypot(x - cx, y - cy) - (r + d * np.clip(np.cos(n * np.arctan2(y - cy, x - cx)) * 2.4, -1, 1))) * .8
sb = lambda k, ox, oy: lambda x, y: bubble((x - ox) / k, (y - oy) / k) * k
# (shape, thickness, how far in front, material, roundness)
I = dict(
  number=[(rr(100, 100, 108, 188, 26), 30, 0, cobalt, 12), (rr(100, 100, 90, 168, 16), 6, 15, navy, 2)] + [(rr(66 + i * 17, 92, 9, h, 4.5), 7, 20, lit, 3) for i, h in enumerate((26, 58, 88, 50, 30))] + [(rr(100, 162, 30, 8, 4), 6, 19, ice, 2)],
  plane=[(pg((184, 24), (18, 90), (84, 118), r=4), 16, 0, white, 6), (pg((184, 24), (84, 118), (110, 182), r=4), 16, -10, ice, 6), (pg((184, 24), (84, 118), (80, 168), r=2), 12, -20, cobalt, 5)],
  chat=[(sb(.40, 4, 26), 42, 0, white, 16)] + [(disc(56 + i * 42, 90, 11), 14, 24, cobalt, 6) for i in range(3)],
  mail=[(rr(100, 104, 180, 128, 24), 30, 0, white, 12), (pg((26, 56), (174, 56), (100, 116), r=9), 12, 17, cobalt, 5), (disc(166, 44, 21), 16, 24, lit, 7)],
  calendar=[(rr(100, 108, 168, 156, 26), 30, 0, white, 12), (cut(rr(100, 108, 168, 156, 26), lambda x, y: 74 - y), 32, 1, cobalt, 10), (rr(62, 28, 14, 34, 7), 18, 6, ice, 6), (rr(138, 28, 14, 34, 7), 18, 6, ice, 6)] + [(rr(54 + c * 31, 100 + r * 32, 22, 22, 6), 8 if (r, c) != (1, 2) else 18, 17, cobalt if (r, c) == (1, 2) else ice, 3) for r in range(3) for c in range(4)],
  table=[(rr(100, 102, 176, 150, 22), 28, 0, white, 12), (cut(rr(100, 102, 176, 150, 22), lambda x, y: 62 - y), 30, 1, cobalt, 10)] + [(rr(x, 84 + r * 30, w, 17, 5), 8 if r != 1 else 16, 16, cobalt if r == 1 else ice, 3) for r in range(3) for x, w in ((44, 38), (98, 54), (154, 40))],
  crm=[(rr(100, 104, 184, 136, 24), 28, 0, cobalt, 12), (disc(62, 84, 19), 14, 17, white, 6), (both(disc(62, 142, 33), lambda x, y: y - 140), 14, 17, white, 6), (rr(136, 80, 58, 13, 6), 8, 16, lit, 3), (rr(130, 106, 46, 11, 5), 8, 16, ice, 3), (rr(136, 130, 58, 11, 5), 8, 16, ice, 3)],
  office=[(cut(rr(100, 58, 86, 60, 22), rr(100, 64, 58, 44, 11)), 20, 0, white, 7), (rr(100, 118, 184, 124, 26), 46, 0, cobalt, 16), (rr(100, 112, 184, 9, 4), 50, 0, ice, 3), (rr(100, 114, 34, 32, 8), 16, 24, white, 5)],
  house=[(rr(100, 134, 128, 104, 12), 56, 0, white, 8), (pg((100, 26), (182, 96), (18, 96), r=11), 74, 0, cobalt, 12), (rr(100, 156, 36, 62, 8), 14, 26, cobalt, 4), (rr(62, 130, 24, 24, 5), 8, 27, ice, 3), (rr(138, 130, 24, 24, 5), 8, 27, lit, 3)],
  food=[(both(disc(100, 134, 82), over(134)), 96, 0, cobalt, 44), (rr(100, 146, 192, 20, 10), 110, 0, white, 9), (disc(100, 42, 13), 24, 0, white, 11)],
  hotel=[(rr(100, 104, 124, 176, 14), 62, 0, cobalt, 10), (rr(100, 22, 90, 16, 6), 40, 0, white, 5)] + [(rr(66 + c * 34, 56 + r * 32, 19, 19, 4), 8, 31, lit if (r + c) % 2 == 0 else ice, 3) for r in range(3) for c in range(3)] + [(rr(100, 172, 38, 40, 6), 10, 31, white, 3)],
  repair=[(cut(gear(100, 100, 74, 13, 8), disc(100, 100, 34)), 44, 0, cobalt, 12), (hoop(100, 100, 43, 13), 54, 0, white, 6)],
  shop=[(both(hoop(100, 66, 36, 13), over(76)), 14, 0, white, 6), (pg((40, 74), (160, 74), (172, 170), (28, 170), r=14), 58, 0, cobalt, 16), (both(hoop(100, 100, 32, 11), lambda x, y: 104 - y), 14, 30, white, 5)],
  school=[(rr(100, 122, 104, 66, 24), 60, 0, deep, 16), (pg((100, 34), (192, 80), (100, 126), (8, 80), r=5), 26, 12, cobalt, 9), (rr(166, 122, 9, 70, 4), 9, 28, white, 4), (disc(166, 164, 12), 20, 28, lit, 9)],
  support=[(both(hoop(100, 106, 72, 18), over(112)), 22, 0, cobalt, 9), (rr(30, 126, 38, 68, 17), 42, 0, white, 14), (rr(170, 126, 38, 68, 17), 42, 0, white, 14), (both(hoop(122, 134, 48, 10), lambda x, y: 152 - y, lambda x, y: 118 - x), 12, 4, ice, 5), (rr(112, 182, 38, 20, 10), 22, 4, lit, 8)],
  bars=[(rr(100, 176, 190, 16, 8), 50, 0, deep, 7)] + [(rr(34 + i * 33, 168 - h / 2, 24, h, 9), 26, 0, m, 9) for i, (h, m) in enumerate(((52, cobalt), (92, cobalt), (72, cobalt), (142, lit), (108, white)))],
  bell=[(u(both(disc(100, 86, 54), over(92)), pg((50, 88), (150, 88), (164, 142), (36, 142), r=5)), 70, 0, cobalt, 30), (rr(100, 152, 156, 18, 9), 60, 0, white, 8), (disc(100, 174, 15), 30, 0, lit, 13), (disc(100, 26, 11), 20, 0, white, 9)],
  lock=[(cut(u(both(hoop(100, 70, 42, 18), over(72)), rr(58, 92, 18, 60, 4), rr(142, 92, 18, 60, 4))), 20, 0, white, 8), (rr(100, 134, 146, 106, 26), 46, 0, cobalt, 17), (u(disc(100, 126, 14), rr(100, 146, 11, 34, 5)), 12, 24, white, 4)],
  tag=[(cut(pg((22, 100), (82, 40), (172, 40), (172, 160), (82, 160), r=12), disc(66, 100, 13)), 32, 0, cobalt, 12), (rr(128, 84, 58, 13, 6), 8, 18, lit, 3), (rr(122, 112, 46, 11, 5), 8, 18, ice, 3)],
  gauge=[(both(hoop(100, 118, 74, 24), over(130)), 34, 0, cobalt, 11), (both(hoop(100, 118, 74, 24), over(130), lambda x, y: x - 118), 38, 0, lit, 11), (rr(120, 92, 12, 74, 6, 38), 14, 10, white, 6), (disc(100, 118, 17), 26, 8, white, 9)],
)
light((-7, -8, 9), 6, 1600, (1, 1, 1)); light((8, -3, 5), 3, 620, (.5, .63, 1), size_y=7); light((0, 7, 7), 9, 900, (.3, .45, 1), size_y=4); world((0.03, 0.06, 0.42), 1.0)
turn, lift = math.radians(-24), math.radians(20)
camera((20 * math.sin(turn) * math.cos(lift), -20 * math.cos(turn) * math.cos(lift), 20 * math.sin(lift)), (0, 0, 0), ortho=num("ortho", 2.62))
os.makedirs(outdir, exist_ok=True)
for name in args.get("only", ",".join(I)).split(","):
    made = []
    for f, thick, front, mat, r in I[name]:
        v, t, n = mesh(f, (0, 200, 0, 200), thick, min(r, thick / 2 - .5), 1.6)
        v = (v - np.array([100, 100, -front])) / 100
        o = solid("s", np.stack([v[:, 0], -v[:, 2], -v[:, 1]], 1), t[:, ::-1], mat); made.append(o)
        import bmesh; b = bmesh.new(); b.from_mesh(o.data); bmesh.ops.recalc_face_normals(b, faces=b.faces); b.to_mesh(o.data); b.free()
    render(f"{outdir}/{name}.png")
    for o in made: bpy.data.objects.remove(o)
