"""The bubble of IONI and its letters, as solid shapes with round edges."""
import math
import numpy as np
from skimage.measure import marching_cubes

def outline(n=64):
    """The path of the logo (x to the right, y down, 480 x 390)."""
    pts = []
    arc = lambda cx, cy, r, a, b, k: [(cx + r * math.cos(math.radians(a + (b - a) * i / k)), cy + r * math.sin(math.radians(a + (b - a) * i / k))) for i in range(k)]
    def bezier(p0, p1, p2, p3, k):
        out = []
        for i in range(k):
            t = i / k; u = 1 - t
            out.append(tuple(u**3 * a + 3 * u * u * t * b + 3 * u * t * t * c + t**3 * d for a, b, c, d in zip(p0, p1, p2, p3)))
        return out
    pts += arc(320, 160, 160, -90, 90, n * 2)
    pts += [(320, 320), (196, 320)]
    pts += bezier((196, 320), (168, 352), (128, 378), (84, 388), n)[1:]
    pts += bezier((84, 388), (74, 390), (68, 380), (74, 372), n // 4)
    pts += bezier((74, 372), (90, 350), (98, 326), (98, 307), n // 2)
    start = math.degrees(math.atan2(307 - 160, 98 - 160))
    pts += arc(160, 160, 160, start, 270, n * 2)
    return np.array(pts)

def polygon_sdf(px, py, poly):
    """Distance to the outline: negative inside."""
    d = np.full(px.shape, 1e9); inside = np.zeros(px.shape, bool)
    a = poly; b = np.roll(poly, -1, axis=0)
    for (ax, ay), (bx, by) in zip(a, b):
        ex, ey = bx - ax, by - ay
        wx, wy = px - ax, py - ay
        t = np.clip((wx * ex + wy * ey) / max(ex * ex + ey * ey, 1e-9), 0, 1)
        d = np.minimum(d, (wx - ex * t) ** 2 + (wy - ey * t) ** 2)
        cross = ((ay > py) != (by > py)) & (px < (bx - ax) * (py - ay) / (by - ay + 1e-12) + ax)
        inside ^= cross
    d = np.sqrt(d)
    return np.where(inside, -d, d)

def solid(d2, zs, depth, r, p=2.5):
    """A flat shape made thick. Its edges turn little by little, so that the light has no seam."""
    wx = d2[:, :, None] + r; wz = np.abs(zs)[None, None, :] - (depth / 2 - r)
    ax, az = np.maximum(wx, 0), np.maximum(wz, 0)
    return np.minimum(np.maximum(wx, wz), 0) + (ax ** p + az ** p) ** (1 / p) - r

def mesh(sdf2, box, depth, r, step, p=2.5):
    x0, x1, y0, y1 = box
    xs = np.arange(x0 - 3 * step, x1 + 3 * step, step) + 0.0137; ys = np.arange(y0 - 3 * step, y1 + 3 * step, step) + 0.0171
    zs = np.arange(-depth / 2 - 3 * step, depth / 2 + 3 * step, step)
    px, py = np.meshgrid(xs, ys, indexing="ij")
    v, f, n, _ = marching_cubes(solid(sdf2(px, py), zs, depth, r, p), 0, spacing=(step, step, step))
    v += np.array([xs[0], ys[0], zs[0]])
    # The normals of the shape itself, and not of its triangles.
    h = step * 0.75
    def value(q):
        d2 = sdf2(q[:, 0], q[:, 1]); wx = d2 + r; wz = np.abs(q[:, 2]) - (depth / 2 - r)
        return np.minimum(np.maximum(wx, wz), 0) + (np.maximum(wx, 0) ** p + np.maximum(wz, 0) ** p) ** (1 / p) - r
    g = np.stack([value(v + np.eye(3)[k] * h) - value(v - np.eye(3)[k] * h) for k in range(3)], 1)
    return v, f, g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)

poly = outline()
bubble = lambda px, py: polygon_sdf(px, py, poly)
def bar(cx, cy, w, h, r):
    def f(px, py):
        qx = np.abs(px - cx) - w / 2 + r; qy = np.abs(py - cy) - h / 2 + r
        return np.minimum(np.maximum(qx, qy), 0) + np.sqrt(np.maximum(qx, 0) ** 2 + np.maximum(qy, 0) ** 2) - r
    return f
ring = lambda cx, cy, r, w: (lambda px, py: np.abs(np.sqrt((px - cx) ** 2 + (py - cy) ** 2) - r) - w / 2)
