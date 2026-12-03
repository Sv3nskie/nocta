"""
Procedural placeholder for the scroll-scrubbed hero.
Raymarches a chrome ring + orb in a dark studio while the camera dollies in
and the key light sweeps warm -> cool. Swap the output for AI/Blender frames later.

usage: python -I scripts/render-frames.py <out_dir> [frames=96] [width=1280] [height=720]
"""
import sys, os, math
import numpy as np
from PIL import Image

out = sys.argv[1]
N = int(sys.argv[2]) if len(sys.argv) > 2 else 96
W = int(sys.argv[3]) if len(sys.argv) > 3 else 1280
H = int(sys.argv[4]) if len(sys.argv) > 4 else 720
os.makedirs(out, exist_ok=True)

def norm(v):
    return v / np.linalg.norm(v, axis=-1, keepdims=True)

def rot_y(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])

def rot_x(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])

def scene(p, t):
    # ring (torus) tilted & spinning
    R = rot_x(0.9 + 0.25 * math.sin(t * 2 * math.pi)) @ rot_y(t * 2.2 * math.pi)
    q = (p - np.array([0, 0.15, 0])) @ R.T
    xz = np.sqrt(q[..., 0] ** 2 + q[..., 2] ** 2) - 1.15
    ring = np.sqrt(xz ** 2 + q[..., 1] ** 2) - 0.22
    # orb floating through the ring
    oy = 0.15 + 0.12 * math.sin(t * 4 * math.pi)
    orb = np.linalg.norm(p - np.array([0, oy, 0]), axis=-1) - 0.48
    # floor
    floor = p[..., 1] + 1.25
    d = np.minimum(np.minimum(ring, orb), floor)
    mat = np.where(d == ring, 1, np.where(d == orb, 2, 0))
    return d, mat

def normal(p, t):
    e = 0.002
    ex = np.array([e, 0, 0]); ey = np.array([0, e, 0]); ez = np.array([0, 0, e])
    n = np.stack([
        scene(p + ex, t)[0] - scene(p - ex, t)[0],
        scene(p + ey, t)[0] - scene(p - ey, t)[0],
        scene(p + ez, t)[0] - scene(p - ez, t)[0],
    ], axis=-1)
    return norm(n)

def env(d, warm):
    # studio env: dark gradient + two soft boxes; warm->cool tint
    y = d[..., 1:2]
    base = np.clip(0.02 + 0.06 * (y + 0.2), 0, 1) * np.ones(3)
    key_col = np.array([1.0, 0.72, 0.42]) * warm + np.array([0.45, 0.62, 1.0]) * (1 - warm)
    k1 = np.exp(-((d[..., 0:1] - 0.7) ** 2 + (y - 0.55) ** 2) * 9) * key_col * 2.4
    rim = np.array([0.55, 0.35, 1.0])
    k2 = np.exp(-((d[..., 0:1] + 0.8) ** 2 + (y - 0.1) ** 2) * 14) * rim * 1.2
    return base + k1 + k2

def render(i):
    t = i / max(N - 1, 1)
    e = t * t * (3 - 2 * t)  # smoothstep for camera
    cam = np.array([math.sin(e * 1.1) * 4.6 * (1 - 0.35 * e), 0.9 - 0.6 * e, math.cos(e * 1.1) * 4.6 * (1 - 0.35 * e)])
    target = np.array([0, 0.05, 0])
    fw = norm(target - cam); rt = norm(np.cross(fw, [0, 1, 0])); up = np.cross(rt, fw)
    xs = (np.arange(W) + 0.5) / W * 2 - 1
    ys = 1 - (np.arange(H) + 0.5) / H * 2
    X, Y = np.meshgrid(xs * W / H, ys)
    fov = 1.35 + 0.35 * e
    rd = norm(X[..., None] * rt + Y[..., None] * up + fov * fw)
    ro = np.broadcast_to(cam, rd.shape).copy()

    dist = np.zeros((H, W)); hit = np.zeros((H, W), bool); alive = np.ones((H, W), bool)
    for _ in range(90):
        idx = alive
        if not idx.any(): break
        p = ro[idx] + rd[idx] * dist[idx][:, None]
        d, _m = scene(p, t)
        dist[idx] += d * 0.9
        h = d < 0.0015
        far = dist[idx] > 18
        sub_hit = np.zeros_like(alive); sub_hit[idx] = h
        hit |= sub_hit
        sub_dead = np.zeros_like(alive); sub_dead[idx] = h | far
        alive &= ~sub_dead

    warm = 1 - t
    col = env(rd, warm) * 0.35
    P = ro[hit] + rd[hit] * dist[hit][:, None]
    _, mat = scene(P, t)
    n = normal(P, t)
    v = rd[hit]
    r = v - 2 * np.sum(v * n, -1, keepdims=True) * n
    fres = (1 - np.clip(-np.sum(v * n, -1, keepdims=True), 0, 1)) ** 4
    refl = env(r, warm)
    # chrome ring
    c_ring = refl * 1.1 + fres * 0.4
    # iridescent orb: thin-film-ish hue shift from fresnel
    hue = (np.sum(n * np.array([0.3, 0.8, 0.5]), -1, keepdims=True) * 2.2 + t * 2.0)
    irid = 0.5 + 0.5 * np.cos(6.2831 * (hue + np.array([0.0, 0.33, 0.67])))
    c_orb = refl * 0.55 + irid * (0.25 + 0.75 * fres) * 0.9
    # floor: dark glossy with key-light pool
    pool = np.exp(-((P[:, 0:1] - 0.4) ** 2 + (P[:, 2:3]) ** 2) * 0.5) * 0.08
    c_floor = refl * 0.18 * (0.3 + fres) + pool * env(np.array([[0.7, 0.55, 0]]), warm)
    m = mat[:, None]
    shade = np.where(m == 1, c_ring, np.where(m == 2, c_orb, c_floor))
    # fog
    fog = np.exp(-dist[hit][:, None] * 0.07)
    col[hit] = shade * fog + (1 - fog) * 0.02
    # vignette + grade + gamma
    vig = 1 - 0.55 * (X ** 2 * 0.35 + Y ** 2 * 0.6)
    col = col * vig[..., None]
    col = col / (1 + col)  # reinhard
    col = np.clip(col, 0, 1) ** (1 / 2.2)
    img = Image.fromarray((col * 255).astype(np.uint8))
    img.save(os.path.join(out, f"frame_{i + 1:04d}.webp"), quality=82, method=4)

for i in range(N):
    render(i)
    print(f"{i + 1}/{N}", flush=True)

import json
with open(os.path.join(out, "manifest.json"), "w") as f:
    json.dump({"count": N, "width": W, "height": H, "fps": 24, "ext": "webp", "pad": 4}, f, indent=2)
