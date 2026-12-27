"""One bar of the voice, at rest and lit. The page stretches its middle to make every height."""
from studio import *
w, h = 72, 864; S = start(w, h, int(num("spp", 160)))
r = .1; H = 2 * r * h / w * .94
metal = material("m", COBALT, 0.26, 0.6, metal=0.7)
lit = material("lit", (0.8, 0.87, 1), 0.3, 0.6, emit=1); t = lit.node_tree; p = t.nodes.get("Principled BSDF")
g = t.nodes.new("ShaderNodeNewGeometry"); s = t.nodes.new("ShaderNodeSeparateXYZ"); m = t.nodes.new("ShaderNodeMapRange"); m.inputs["From Max"].default_value = H
x = t.nodes.new("ShaderNodeMix"); x.data_type = "RGBA"; A = [i for i in x.inputs if i.type == "RGBA"]
A[0].default_value = (0.16, 0.30, 1, 1); A[1].default_value = (0.86, 0.92, 1, 1)
t.links.new(g.outputs["Position"], s.inputs[0]); t.links.new(s.outputs[2], m.inputs["Value"]); t.links.new(m.outputs[0], x.inputs["Factor"]); t.links.new([o for o in x.outputs if o.type == "RGBA"][0], p.inputs["Emission Color"]); p.inputs["Emission Strength"].default_value = .8
o = capsule("c", 0, 0, 0, H, r * .94, metal, n=64, k=16)
light((0, -9, 11), 9, 1500, (0.92, 0.95, 1), (0, 0, H / 2)); light((0, 12, 6), 18, 2600, (0.16, 0.28, 1), (0, 0, .6), size_y=3)
for side in (-1, 1): light((10 * side, 0, H / 2), 3, 1500, (0.6, 0.72, 1), (0, 0, H / 2), size_y=9)
world((0.02, 0.05, 0.4), 1.0)
camera((0, -12, H / 2), (0, 0, H / 2), ortho=2 * r * h / w)
os.makedirs("out/bars", exist_ok=True); render("out/bars/rest.png"); o.data.materials[0] = lit; render("out/bars/lit.png")
