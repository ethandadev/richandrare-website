#!/usr/bin/env python3
"""Retouch product packshots so every piece sits the same way in the shop grid.

Retouch only: the jewellery pixels are never painted, recoloured or generated.
For each white-background packshot it
  1. flattens transparency onto white,
  2. drops scan/crop lines along the edges (thin dark or grey frame lines),
  3. lifts the near-white backdrop to pure white (so the card plate shows
     evenly through mix-blend-mode: multiply), leaving the piece and its soft
     shadow untouched,
  4. finds the piece (ignoring specks and hairlines) and re-centres it,
  5. scales it so its longest side fills the same share of the square frame.
Photos on a coloured or lifestyle backdrop are only made square (padded with
their own edge colour), never re-composed.

Usage: python3 retouch-product-photos.py SRC_DIR OUT_DIR [--fill 0.72] [--size 1500]
SRC_DIR holds one folder per piece (products/<item>/<n>.webp).
"""
import argparse
import json
import os
import sys

import cv2
import numpy as np
from PIL import Image

WHITE_T = 247          # backdrop pixels at or above this (all channels) become 255
INK_T = 14             # difference from white that counts as "something there"
MAX_UPSCALE = 1.6      # never enlarge more than this, to keep stones sharp


def load_rgb(path):
    im = Image.open(path)
    if im.mode in ("RGBA", "LA") or (im.mode == "P" and "transparency" in im.info):
        im = im.convert("RGBA")
        bg = Image.new("RGBA", im.size, (255, 255, 255, 255))
        bg.alpha_composite(im)
        im = bg
    return np.array(im.convert("RGB"))


def is_white_backdrop(a):
    h, w, _ = a.shape
    b = max(4, min(h, w) // 50)
    edges = np.concatenate([a[:b].reshape(-1, 3), a[-b:].reshape(-1, 3), a[:, :b].reshape(-1, 3), a[:, -b:].reshape(-1, 3)])
    light = (edges.min(axis=1) >= 235).mean()
    return light > 0.85


def clear_edge_lines(a):
    """Whiten thin lines that run along an edge (crop marks, frame borders)."""
    h, w, _ = a.shape
    gray = a.min(axis=2)
    band = min(h, w) // 12
    out = a.copy()
    # rows near top/bottom whose dark pixels form a long straight run
    for y in list(range(band)) + list(range(h - band, h)):
        dark = gray[y] < 200
        if dark.mean() > 0.35:
            out[y] = 255
    for x in list(range(band)) + list(range(w - band, w)):
        dark = gray[:, x] < 200
        if dark.mean() > 0.35:
            out[:, x] = 255
    return out


def piece_box(a):
    diff = 255 - a.min(axis=2)
    mask = (diff > INK_T).astype(np.uint8)
    mask = cv2.morphologyEx(mask, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    n, labels, stats, _ = cv2.connectedComponentsWithStats(mask, 8)
    if n <= 1:
        return None
    areas = stats[1:, cv2.CC_STAT_AREA]
    keep = [i + 1 for i, ar in enumerate(areas) if ar >= max(40, areas.max() * 0.002)]
    xs, ys, xe, ye = [], [], [], []
    for i in keep:
        x, y, bw, bh, _ = stats[i]
        xs.append(x); ys.append(y); xe.append(x + bw); ye.append(y + bh)
    return min(xs), min(ys), max(xe), max(ye)


def whiten_backdrop(a):
    """Lift only the near-white backdrop that connects to the frame edge, so
    highlights inside the piece (diamonds, polished metal) stay as shot."""
    out = a.copy()
    near = (a.min(axis=2) >= WHITE_T).astype(np.uint8)
    n, labels = cv2.connectedComponents(near, connectivity=4)
    border = np.unique(np.concatenate([labels[0], labels[-1], labels[:, 0], labels[:, -1]]))
    border = border[border != 0]
    out[np.isin(labels, border)] = 255
    return out


def square_pad(a, size):
    h, w, _ = a.shape
    s = max(h, w)
    edge = np.median(np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]), axis=0).astype(np.uint8)
    canvas = np.empty((s, s, 3), np.uint8); canvas[:] = edge
    canvas[(s - h) // 2:(s - h) // 2 + h, (s - w) // 2:(s - w) // 2 + w] = a
    return cv2.resize(canvas, (size, size), interpolation=cv2.INTER_AREA)


def retouch(a, size, fill):
    if not is_white_backdrop(a):
        return square_pad(a, size), {"kind": "scene"}
    a = clear_edge_lines(a)
    box = piece_box(a)
    if box is None:
        return square_pad(a, size), {"kind": "empty"}
    x0, y0, x1, y1 = box
    a = whiten_backdrop(a)
    bw, bh = x1 - x0, y1 - y0
    scale = min(fill * size / max(bw, bh), MAX_UPSCALE * size / max(a.shape[:2]))
    # move the whole frame (no hard crop edge) so the box centre lands mid-canvas
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    h, w = a.shape[:2]
    nw, nh = max(1, round(w * scale)), max(1, round(h * scale))
    scaled = cv2.resize(a, (nw, nh), interpolation=cv2.INTER_AREA if scale < 1 else cv2.INTER_LANCZOS4)
    sx, sy = nw / w, nh / h
    m = np.float32([[1, 0, size / 2 - cx * sx], [0, 1, size / 2 - cy * sy]])
    canvas = cv2.warpAffine(scaled, m, (size, size), flags=cv2.INTER_NEAREST, borderMode=cv2.BORDER_CONSTANT, borderValue=(255, 255, 255))
    return canvas, {"kind": "packshot", "scale": round(scale, 3), "fill_before": round(max(bw, bh) / max(a.shape[:2]), 3)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("src"); ap.add_argument("out")
    ap.add_argument("--fill", type=float, default=0.72)
    ap.add_argument("--size", type=int, default=1500)
    ap.add_argument("--only", nargs="*", help="item folders to process")
    args = ap.parse_args()
    report = {}
    items = args.only or sorted(os.listdir(args.src))
    for item in items:
        d = os.path.join(args.src, item)
        if not os.path.isdir(d):
            continue
        os.makedirs(os.path.join(args.out, item), exist_ok=True)
        for f in sorted(os.listdir(d)):
            if not f.endswith(".webp"):
                continue
            a = load_rgb(os.path.join(d, f))
            res, info = retouch(a, args.size, args.fill)
            Image.fromarray(res).save(os.path.join(args.out, item, f), "WEBP", quality=90, method=6)
            report[f"{item}/{f}"] = info
    json.dump(report, open(os.path.join(args.out, "retouch-report.json"), "w"), indent=1)
    kinds = {}
    for v in report.values():
        kinds[v["kind"]] = kinds.get(v["kind"], 0) + 1
    print(kinds, file=sys.stderr)


if __name__ == "__main__":
    main()
