"""Render a loss surface with a gradient descent path, in the style of the 3Blue1Brown lessons.

The image is original: it uses only matplotlib and numpy, and copies no frame from a video.

Usage: python3 scripts/make-loss-surface.py public/media/skills/machine-learning.jpg
"""
import os
import sys

import matplotlib

matplotlib.use("Agg")
import matplotlib.pyplot as plt
import numpy as np
from matplotlib.colors import LightSource
from PIL import Image

W, H, DPI = 640, 1000, 160
RED, YELLOW = "#d9473f", "#ffd23f"


def loss(x, y):
    """A bowl with a few hills and valleys, so the path has to curve."""
    return (
        0.12 * (x**2 + y**2)
        - 1.3 * np.exp(-((x - 0.9) ** 2 + (y + 0.6) ** 2) / 0.9)
        + 0.9 * np.exp(-((x + 1.1) ** 2 + (y - 1.0) ** 2) / 0.6)
        + 0.6 * np.exp(-((x - 0.2) ** 2 + (y - 1.6) ** 2) / 0.5)
        + 0.18 * np.sin(1.7 * x) * np.cos(1.5 * y)
    )


def grad(x, y, h=1e-4):
    return np.array(
        [
            (loss(x + h, y) - loss(x - h, y)) / (2 * h),
            (loss(x, y + h) - loss(x, y - h)) / (2 * h),
        ]
    )


def descent(start, lr=0.18, steps=80):
    p = np.array(start, dtype=float)
    path = [p.copy()]
    for _ in range(steps):
        p = p - lr * grad(*p)
        path.append(p.copy())
    return np.array(path)


def main(out):
    n = 90
    xs = np.linspace(-2.6, 2.6, n)
    X, Y = np.meshgrid(xs, xs)
    Z = loss(X, Y)

    fig = plt.figure(figsize=(W / DPI, H / DPI), dpi=DPI, facecolor="black")
    ax = fig.add_axes([0, 0, 1, 1], projection="3d", facecolor="black")
    ax.set_axis_off()
    # Draw in the order of the calls below, so the path and the ball stay on top of the surface.
    ax.computed_zorder = False
    ax.view_init(elev=30, azim=-58)

    # Red surface, lit from the upper left, with a thin white mesh.
    shade = LightSource(azdeg=315, altdeg=45).shade(
        Z, cmap=matplotlib.colors.LinearSegmentedColormap.from_list("r", ["#8f1f1a", RED, "#f07a6b"]),
        blend_mode="soft", vert_exag=0.6,
    )
    # antialiased=False removes the thin dark seams between the surface tiles.
    ax.plot_surface(X, Y, Z, facecolors=shade, rstride=1, cstride=1, linewidth=0, antialiased=False, shade=False, zorder=2)
    ax.plot_wireframe(X, Y, Z, rstride=6, cstride=6, color=(1, 1, 1, 0.55), linewidth=0.35, zorder=3)

    # The grid floor below the surface.
    floor = Z.min() - 1.4
    g = np.linspace(-2.6, 2.6, 11)
    GX, GY = np.meshgrid(g, g)
    ax.plot_wireframe(GX, GY, np.full_like(GX, floor), color=(1, 1, 1, 0.75), linewidth=0.6, zorder=1)

    # The gradient descent path: a dashed yellow line on the surface, and the ball at its end.
    # This start is on a hill. Its path curves down to the lowest valley.
    path = descent((-1.6, 1.2))
    pz = loss(path[:, 0], path[:, 1]) + 0.04
    ax.plot(path[:, 0], path[:, 1], pz, color=YELLOW, linewidth=1.6, linestyle=(0, (3, 2.2)), zorder=4)
    ax.scatter(*path[-1], pz[-1] + 0.05, s=70, color=YELLOW, edgecolors="#fff3b0", linewidths=0.8, depthshade=False, zorder=5)

    ax.set_xlim(-2.6, 2.6)
    ax.set_ylim(-2.6, 2.6)
    ax.set_zlim(floor, Z.max() + 0.6)
    ax.set_box_aspect((1, 1, 0.75), zoom=1.25)

    tmp = out + ".png"
    fig.savefig(tmp, facecolor="black", dpi=DPI)
    Image.open(tmp).convert("RGB").resize((W, H), Image.LANCZOS).save(out, quality=82, optimize=True, progressive=True)
    os.remove(tmp)


if __name__ == "__main__":
    main(sys.argv[1])
