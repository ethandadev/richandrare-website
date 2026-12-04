"""
Adds the Tmall pieces (经典款 and 珠串) to the catalogue spreadsheet and prepares their photos.

Usage:
  python3 build.py <tmall-main-images dir> <catalogue.xlsx in> <catalogue.xlsx out> <photos out dir>

<tmall-main-images dir> holds 经典款/<code>/主图 and 珠串/<code>/主图 as copied from the Tmall export.
Photos are written as <photos out>/<web handle>/1.webp, 2.webp ... and the sheet's Photo folder is the
web handle, so the import is run with photos=<photos out> and only=<the new handles>.

Prices: the Tmall sheet is in RMB, the website sells in HKD. RMB is converted at RMB_TO_HKD and
rounded (nearest 10 under HK$10,000, nearest 100 above). The RMB figure stays in the Notes column.
"""
import os, sys, json, re
from PIL import Image
import openpyxl
from opencc import OpenCC

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pieces import PIECES, ZODIAC, LITE

RMB_TO_HKD = 1.09
_t = OpenCC("s2hk")


class _HK:
    def convert(self, s):
        return _t.convert(s).replace("鍊", "鏈")


t = _HK()


def hkd(rmb):
    v = rmb * RMB_TO_HKD
    step = 10 if v < 10000 else 100
    return int(round(v / step) * step)


src, xin, xout, photos = sys.argv[1:5]


def flat(path):
    im = Image.open(path).convert("RGBA")
    bg = Image.new("RGBA", im.size, "white")
    bg.alpha_composite(im)
    return bg.convert("RGB")


def listing(folder_dir):
    return sorted(os.listdir(folder_dir))


def pick(coll, code):
    d = os.path.join(src, coll, code, "主图")
    fs = listing(d)
    out = []
    sq = [f for f in fs if f.startswith("800-800") and "拷贝" not in f]
    if sq:
        out.append(sq[0])  # image 1 is the clean product shot; 2, 3 and 4 carry Chinese marketing text
        if code == "45715":
            out.append("800-800 4.jpg")  # back view, no text
        out += [f for f in fs if f.startswith("透明")]
        return d, out
    clean = {
        "44037": ["1.png", "5.jpg"], "44867": ["1.jpg", "5.jpg"], "48525": ["1.jpg", "5.jpg"],
        "49327": ["1.jpg", "5.jpg"], "49268": ["1.jpg", "5.jpg", "9.png"],
    }
    if code in clean:
        return d, clean[code]
    key = lambda f: [int(x) for x in re.findall(r"\d+", f)]
    return d, sorted([f for f in fs if not f.endswith(".db")], key=key)


def save(img, outdir, n):
    os.makedirs(outdir, exist_ok=True)
    img.save(os.path.join(outdir, f"{n}.webp"), "WEBP", quality=88, method=6)


rows = []

for (folder, handle, item, coll, cat, kind, en, zh, men, mzh, sen, szh, den, dzh, rmb, antique) in PIECES:
    d, files = pick("经典款", folder)
    for i, f in enumerate(files, 1):
        save(flat(os.path.join(d, f)), os.path.join(photos, handle), i)
    rows.append(dict(handle=handle, item=item, coll=coll, cat=cat, kind=kind, en=en, zh=zh, men=men, mzh=mzh, sen=sen, szh=szh, den=den, dzh=dzh, rmb=rmb, antique=antique, n=len(files)))

for (key, zhc, enc, tile, code, rmb) in ZODIAC:
    handle = f"classic-{code}"
    im = Image.open(os.path.join(src, "经典款", "十二生肖", "主图", f"750-1000 {tile}.jpg")).convert("RGB")
    w, h = im.size
    save(im.crop((0, 0, w, int(h * 0.88))), os.path.join(photos, handle), 1)  # cuts the caption line at the foot
    rows.append(dict(handle=handle, item=code, coll=None, cat="others", kind="pendant", en=f"{enc} zodiac pendant", zh=f"生肖{zhc}吊坠", men="Pure gold", mzh="足金", sen="Diamond", szh="钻石",
                     den=f"A pure gold pendant of the {enc.lower()}, a sign of the Chinese zodiac, set with diamonds.", dzh=f"足金配钻石生肖{zhc}吊坠。", rmb=rmb, antique=False, n=1))

for (code, en, zh, sen, szh, men, mzh, rmb) in LITE:
    handle = f"lite-{code}"
    d, files = pick("珠串", code)
    for i, f in enumerate(files, 1):
        save(flat(os.path.join(d, f)), os.path.join(photos, handle), i)
    rows.append(dict(handle=handle, item=code, coll=None, cat="necklace", kind="necklace", en=en, zh=f"Lite系列{zh}", men=men, mzh=mzh, sen=sen, szh=szh,
                     den=f"A Lite series beaded necklace of {sen.lower()}, in {men}.", dzh=f"Lite系列{szh}串珠项链，{mzh}。", rmb=rmb, antique=False, n=len(files)))

wb = openpyxl.load_workbook(xin)
ws = wb["Products"]
heads = {c.value: c.column for c in ws[1] if c.value}
first_free = ws.max_row + 1
existing = {ws.cell(r, heads["Web handle"]).value for r in range(3, ws.max_row + 1)}
r = first_free
for p in rows:
    assert p["handle"] not in existing, p["handle"]
    vals = {
        "Web handle": p["handle"], "Item no.": p["item"], "Status": "published", "Facts checked": "no",
        "Collection": p["coll"], "Categories": p["cat"],
        "Name (EN)": p["en"], "Name (繁)": t.convert(p["zh"]), "Name (简)": p["zh"],
        "Description (EN)": p["den"], "Description (繁)": t.convert(p["dzh"]), "Description (简)": p["dzh"],
        "Metal (EN)": p["men"], "Metal (繁)": t.convert(p["mzh"]), "Metal (简)": p["mzh"],
        "Stones (EN)": p["sen"] or None, "Stones (繁)": t.convert(p["szh"]) or None, "Stones (简)": p["szh"] or None,
        "Price (HKD)": hkd(p["rmb"]), "Antique coin": "yes" if p["antique"] else None,
        "Photo folder": p["handle"], "Final photos": "yes",
        "Notes": f"From the Tmall sheet. Tmall price RMB {p['rmb']:,}, converted at {RMB_TO_HKD}. Names and descriptions are drafts from the Tmall titles.",
    }
    for k, v in vals.items():
        if v is not None and k in heads:
            ws.cell(r, heads[k], v)
    r += 1
wb.save(xout)
json.dump([p["handle"] for p in rows], open(os.path.join(photos, "handles.json"), "w"))
print(len(rows), "rows added;", sum(p["n"] for p in rows), "photos")
