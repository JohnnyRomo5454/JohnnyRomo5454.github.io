"""The four steps, with their numbers standing on them. The last one is lit."""
from studio import *
W, Hh = int(num("w", 2400)), int(num("h", 1240)); S = start(W, Hh, int(num("spp", 64)))
tones = [((0.006, 0.02, 0.28), .4), ((0.008, 0.035, 0.46), .5), ((0.014, 0.07, 0.75), .6)]
mats = [material(f"s{i}", c, 0.34, 0.5, metal=m) for i, (c, m) in enumerate(tones)] + [material("s3", (0.72, 0.80, 1), 0.32, 0.4, .28, glow=(.62, .74, 1))]
white = material("w", (0.90, 0.93, 1), 0.28, 0.6, 0.12); last = material("l", COBALT, 0.26, 0.6, metal=.7)
wide = 4.0; heights = [float(v) for v in args.get("heights", "2.1,3.2,4.3,5.4").split(",")]; font = bpy.data.fonts.load(os.path.abspath("numbers.ttf"))
for i, h in enumerate(heights):
    x = (i - 1.5) * (wide + .06); box("s", (wide, 3.4, h), (x, 0, h / 2), mats[i], 0.13, 8)
    c = bpy.data.curves.new("n", "FONT"); c.font = font; c.body = str(i + 1); c.size = num("size", 3.1); c.extrude = .34; c.bevel_depth = .055; c.bevel_resolution = 6; c.align_x = "CENTER"; c.materials.append(last if i == 3 else white)
    o = bpy.data.objects.new("n", c); S.collection.objects.link(o); o.rotation_euler = (math.radians(90), 0, 0); o.location = (x + num("dx", 0), -.1, h + .07)
light((-10, -14, 16), 8, 3200, (1, 1, 1), (0, 0, 3)); light((14, -6, 8), 5, 1700, (.5, .63, 1), (0, 0, 3), size_y=10); light((0, 12, 12), 16, 2600, (.25, .4, 1), (0, 0, 3), size_y=4); light((0, -16, 2), 14, 500, (.4, .55, 1), (0, 0, 3), size_y=4)
world((0.02, 0.045, 0.34), 1.0)
P4 = lambda z: [(-60, -60, z), (60, -60, z), (60, 60, z), (-60, 60, z)]
g = solid("floor", P4(-.004), [(0, 1, 2, 3)], material("floor", (0.008, 0.03, 0.4), .5, 0, spec=.3), False); g.visible_camera = False
c = solid("catch", P4(0), [(0, 1, 2, 3)], material("catch", (.5, .5, .5), 1), False); c.is_shadow_catcher = True
el = math.radians(num("el", 15)); d = 40; o = num("ortho", 17.4); look = (0, 0, num("lz", 3.7))
camera((0, -d * math.cos(el), d * math.sin(el) + look[2]), look, ortho=o)
bpy.context.view_layer.update()
from bpy_extras.object_utils import world_to_camera_view as proj
import json
faces = []
for i, h in enumerate(heights):
    x = (i - 1.5) * (wide + .06); a = proj(S, S.camera, Vector((x - wide / 2, -1.7, h))); b = proj(S, S.camera, Vector((x + wide / 2, -1.7, 0))); faces.append([round(100 * v, 2) for v in (a.x, 1 - a.y, b.x, 1 - b.y)])
os.makedirs("out/stairs", exist_ok=True); json.dump(faces, open("out/stairs/faces.json", "w")); print(faces)
render(args.get("out", "out/stairs/stairs.png"))
