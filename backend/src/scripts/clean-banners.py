"""Removes the old site's baked-in Chinese captions from banner photos.
Each box is where a caption sat; only pixels that stand out from the local
background inside the box are repainted, so the photo around them is kept."""
import sys, cv2, numpy as np
from pathlib import Path

BOXES = {
    "banner_collector": [(280, 420, 560, 540)],
    "banner_artisan": [(1290, 420, 1560, 780)],
    "banner_black": [(340, 420, 740, 730)],
    "banner_ancient": [(830, 210, 1070, 320)],
    "banner_alphabet": [(850, 150, 1070, 260)],
    "banner_attitude": [(1310, 450, 1530, 570)],
    "banner_festival": [(810, 580, 1090, 690)],
    "banner_magic-puzzle": [(1330, 425, 1610, 535)],
    "craft": [(1210, 440, 1630, 630)],
    "florence": [(1130, 430, 1490, 740)],
    "ring_pink": [(230, 440, 820, 710)],
}

src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
for name, boxes in BOXES.items():
    img = cv2.imread(str(src / f"{name}.webp"))
    if img is None:
        print("missing", name); continue
    mask = np.zeros(img.shape[:2], np.uint8)
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    bg = cv2.medianBlur(gray, 31)
    diff = cv2.absdiff(gray, bg)
    for (x0, y0, x1, y1) in boxes:
        m = (diff[y0:y1, x0:x1] > 12).astype(np.uint8) * 255
        mask[y0:y1, x0:x1] = m
    mask = cv2.dilate(mask, np.ones((5, 5), np.uint8), iterations=2)
    res = cv2.inpaint(img, mask, 9, cv2.INPAINT_TELEA)
    cv2.imwrite(str(out / f"{name}.webp"), res, [cv2.IMWRITE_WEBP_QUALITY, 88])
    print("cleaned", name, int(mask.sum() / 255), "px")

# Founder portrait for the Awards and media page, cut from the press banner (left of its caption).
founder = cv2.imread(str(src / "press_founder.webp"))
if founder is not None:
    cv2.imwrite(str(out / "press_portrait.webp"), founder[0:955, 250:870], [cv2.IMWRITE_WEBP_QUALITY, 90])
    print("cut press_portrait")
