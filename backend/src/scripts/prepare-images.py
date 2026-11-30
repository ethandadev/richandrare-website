"""
Copy the web-converted photos from Ethan's folder export into backend/static
with plain ASCII paths, and write catalog.json for the seed script.

Usage: python3 prepare-images.py <export dir> <product-inventory.csv> <backend/static>
"""
import csv, json, os, re, shutil, sys

src, csv_path, static = sys.argv[1], sys.argv[2], sys.argv[3]
rows = list(csv.DictReader(open(csv_path, encoding="utf-8-sig")))

COLLECTION = {
    "ALPHABET系列": "alphabet", "ANCIENT系列": "ancient", "ARTISAN系列": "artisan",
    "ATTITUDE系列": "attitude", "BLACK": "black", "COLLECTOR系列": "collector",
    "FESTIVAL系列": "festival", "MAGIC PUZZLE系列": "magic-puzzle",
    "珠宝盒": None, "SPECIAL": None,
}
RARE = {"collector", "artisan", "black"}

def type_category(t):
    t = t.lower()
    if t.startswith("ring"): return "rings"
    if t.startswith("earring"): return "earrings"
    if t.startswith("necklace"): return "necklace"
    if t.startswith("bracelet") or t.startswith("bangle"): return "bracelets"
    if t.startswith("brooch"): return "brooch"
    return "others"

NAV = {"High Jewellery": "high-jewellery", "Others": "others", "Necklace": "necklace",
       "Earrings": "earrings", "Bracelets": "bracelets", "Rings": "rings", "Brooch": "brooch"}

NOUN = {"rings": "ring", "earrings": "earrings", "necklace": "necklace", "bracelets": "bracelet", "brooch": "brooch"}

def noun_for(t):
    t = t.lower()
    for k in ["charm", "pendant", "bangle", "pouch"]:
        if t.startswith(k): return k
    if "box" in t: return "jewellery box"
    c = type_category(t)
    return NOUN.get(c, "piece")

def sort_key(name):
    m = re.findall(r"\d+", name)
    return [int(x) for x in m[-1:]] or [0]

out = []
seen = set()
for r in rows:
    coll_dir = r["collection"]
    folder = r["folder"]
    base = os.path.join(src, "官网图1") if coll_dir == "SPECIAL" else os.path.join(src, "官网图1", coll_dir)
    d = os.path.join(base, folder)
    if not os.path.isdir(d):
        print("missing folder", d); continue
    imgs = sorted([f for f in os.listdir(d) if f.endswith(".webp")], key=sort_key)
    item = (re.findall(r"\d{3,6}", folder) or [folder])[0]
    handle_base = item
    slug = re.sub(r"[^a-z0-9]+", "-", (folder.encode("ascii", "ignore").decode().lower())).strip("-") or item
    while slug in seen: slug += "-b"
    seen.add(slug)
    collection = COLLECTION.get(coll_dir)
    tcat = type_category(r["piece_type"])
    cats = {tcat}
    nav = NAV.get(r["nav_bucket"], "others")
    cats.add(nav)
    if collection in RARE: cats.add("high-jewellery")
    paths = []
    for i, f in enumerate(imgs):
        rel = f"products/{slug}/{i+1}.webp"
        os.makedirs(os.path.join(static, f"products/{slug}"), exist_ok=True)
        shutil.copyfile(os.path.join(d, f), os.path.join(static, rel))
        paths.append(rel)
    zh = re.sub(r"[\d\s\.]+", " ", folder).strip()
    zh = zh if re.search(r"[一-鿿]", zh) else None
    out.append({
        "slug": slug,
        "item_number": item,
        "folder": f"{coll_dir}/{folder}",
        "collection": collection,
        "family": "rare" if collection in RARE else "rich",
        "categories": sorted(cats),
        "noun": noun_for(r["piece_type"]),
        "description_draft": r["description_en"],
        "metal_draft": r["metals"] if r["metals"] not in ("none visible",) else None,
        "stones_draft": r["stones"] if r["stones"] not in ("none visible", "none", "") else None,
        "chinese_folder_name": zh,
        "images": paths,
        "watermarked": "no watermark" not in r["issues"].lower(),
    })

# Site images: hero, collection banners and thumbnails, press, logo
site = {
    "hero_desktop": "官网图1/Banner/3.webp",
    "hero_mobile": "官网图1/Banner/4.webp",
    "logo": "rr_logo.webp",
    "banner_alphabet": "RICH横幅/cat_alphabet_sc.webp",
    "banner_ancient": "RICH横幅/cat_ancient_sc.webp",
    "banner_attitude": "RICH横幅/cat_attitude_sc.webp",
    "banner_festival": "RICH横幅/cat_festival_sc.webp",
    "banner_magic-puzzle": "RICH横幅/cat_magicpuzzle_sc.webp",
    "banner_collector": "RARE横幅/cat_collector_sc.webp",
    "banner_artisan": "首页/04.webp",
    "banner_black": "首页/01.webp",
    "thumb_alphabet": "RICH横幅/cat_alphabet-1500x1500 (1).webp",
    "thumb_ancient": "RICH横幅/cat_ancient-1500x1500 (1).webp",
    "thumb_attitude": "RICH横幅/cat_attitude-1500x1500 (1).webp",
    "thumb_festival": "RICH横幅/cat_festival-1500x1500 (1).webp",
    "thumb_magic-puzzle": "RICH横幅/cat_magicpuzzle-1500x1500 (1).webp",
    "thumb_collector": "RARE横幅/1.webp",
    "thumb_artisan": "RARE横幅/artisan_small-1500x1500.webp",
    "thumb_black": "RARE横幅/black_small-1500x1500.webp",
    "florence": "首页/03.webp",
    "craft": "首页/08.webp",
    "press_founder": "首页/官网首页.webp",
    "press_1": "首页/首页2.webp",
    "press_2": "首页/首页3.webp",
    "press_3": "首页/首页5.webp",
    "press_4": "首页/首页6.webp",
    "press_5": "首页/首页7.webp",
    "press_6": "首页/首页8.webp",
}
site_out = {}
os.makedirs(os.path.join(static, "site"), exist_ok=True)
for k, p in site.items():
    rel = f"site/{k}.webp"
    shutil.copyfile(os.path.join(src, p), os.path.join(static, rel))
    site_out[k] = rel

json.dump({"products": out, "site": site_out}, open(os.path.join(os.path.dirname(__file__), "data", "catalog.json"), "w"), ensure_ascii=False, indent=1)
print(len(out), "products,", sum(len(p["images"]) for p in out), "photos")
