#!/usr/bin/env python3
"""Remove the RICH & RARE JEWELLERY logo that the Tmall packshots carry at the top.

Only the logo's own rectangle is painted white (the backdrop is white there), and only when the logo is
separated from the piece by blank rows. A photo where the piece touches the logo is copied unchanged and
listed, so someone looks at it. The jewellery pixels are never touched.

Usage: python3 remove-photo-logo.py SRC_DIR OUT_DIR
SRC_DIR holds one folder per piece (lite-52010/1.webp ...). OUT_DIR gets the same layout.
Run scripts/retouch-product-photos.py on OUT_DIR afterwards to centre and scale the pieces.
"""
import json
import os
import sys

import numpy as np
from PIL import Image

INK = 215          # a pixel darker than this (any channel) is ink
MAX_GAP = 0.016    # blank rows allowed between the logo's two lines, as a share of the height
TOP = 0.30         # the logo lives in the top 30%
MIN_CLEAR = 0.008  # blank rows needed under the logo before the piece starts


def find_logo(a):
    h, w, _ = a.shape
    ink = a.min(axis=2) < INK
    rows = ink[: int(h * TOP)]
    count = rows[:, int(w * 0.2): int(w * 0.8)].sum(axis=1)
    ys = np.where(count >= 2)[0]
    if len(ys) == 0:
        return None
    y0 = ys[0]
    if y0 > h * 0.30:
        return None  # no logo where it should be
    gap = int(h * MAX_GAP)
    y1 = y0
    for y in ys:
        if y - y1 <= gap:
            y1 = y
        else:
            break
    # blank rows below the logo, across the whole width
    clear = int(h * MIN_CLEAR)
    below = ink[y1 + 1: y1 + 1 + clear]
    if below.shape[0] < clear or below.any():
        return "touching"
    cols = np.where(ink[y0: y1 + 1].any(axis=0))[0]
    x0, x1 = cols[0], cols[-1]
    if (x1 - x0) > w * 0.42 or (x1 - x0) < w * 0.15 or (y1 - y0) > h * 0.13 or x0 < w * 0.2 or x1 > w * 0.8:
        return "odd"
    return x0, y0, x1, y1


def main():
    src, out = sys.argv[1], sys.argv[2]
    report = {}
    for item in sorted(os.listdir(src)):
        d = os.path.join(src, item)
        if not os.path.isdir(d):
            continue
        os.makedirs(os.path.join(out, item), exist_ok=True)
        for f in sorted(os.listdir(d)):
            if not f.endswith(".webp"):
                continue
            im = Image.open(os.path.join(d, f)).convert("RGB")
            a = np.array(im)
            r = find_logo(a)
            if isinstance(r, tuple):
                x0, y0, x1, y1 = r
                pad = 6
                a[max(0, y0 - pad): y1 + pad + 1, max(0, x0 - pad): x1 + pad + 1] = 255
                report[f"{item}/{f}"] = {"logo": [int(x0), int(y0), int(x1), int(y1)]}
            else:
                report[f"{item}/{f}"] = {"logo": None, "why": r or "none found"}
            Image.fromarray(a).save(os.path.join(out, item, f), "WEBP", quality=92, method=6)
    json.dump(report, open(os.path.join(out, "logo-report.json"), "w"), indent=1)
    bad = {k: v for k, v in report.items() if v["logo"] is None}
    print(f"{len(report) - len(bad)} logos removed, {len(bad)} left for a look: {sorted(bad)}", file=sys.stderr)


if __name__ == "__main__":
    main()
