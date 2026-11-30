"""
Build the catalogue spreadsheet staff fill in, pre-filled with what the photo
folders tell us. Names, descriptions, prices and other facts stay blank: they
come from the store team, never from guesses.

Usage:
  python3 build-template.py <catalog.json> <product-inventory.csv> <site-content.ts> <out.xlsx>
"""
import csv, json, os, re, sys

from openpyxl import Workbook
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

catalog_path, csv_path, site_path, out_path = sys.argv[1:5]
here = os.path.dirname(os.path.abspath(__file__))
spec = json.load(open(os.path.join(here, "columns.json"), encoding="utf-8"))
cols = spec["columns"]
col_index = {c["key"]: i + 1 for i, c in enumerate(cols)}

catalog = json.load(open(catalog_path, encoding="utf-8"))["products"]
inventory = {
    f"{r['collection']}/{r['folder']}": r
    for r in csv.DictReader(open(csv_path, encoding="utf-8-sig"))
}

site = open(site_path, encoding="utf-8").read()


def handles(const):
    block = re.search(rf"export const {const}[^=]*=\s*\[(.*?)\n\]", site, re.S).group(1)
    out = []
    for line in block.splitlines():
        h = re.search(r'handle: "([^"]+)"', line)
        n = re.search(r'(?:name|title): "([^"]+)"', line)
        zh = re.search(r'"zh-CN": "([^"]+)"', line)
        if h:
            out.append((h.group(1), n.group(1) if n else "", zh.group(1) if zh else ""))
    return out


collections = handles("COLLECTIONS")
categories = handles("CATEGORIES")

wb = Workbook()
ws = wb.active
ws.title = spec["sheet"]

head_font = Font(bold=True)
head_fill = PatternFill("solid", fgColor="EDE8DF")
zh_fill = PatternFill("solid", fgColor="F6F3EE")
ref_fill = PatternFill("solid", fgColor="F2F2F2")
need_fill = PatternFill("solid", fgColor="FCE9C8")

for i, c in enumerate(cols, start=1):
    h = ws.cell(row=1, column=i, value=c["label"])
    h.font = head_font
    h.fill = head_fill
    h.alignment = Alignment(wrap_text=True, vertical="top")
    z = ws.cell(row=2, column=i, value=c["zh"])
    z.fill = zh_fill
    z.alignment = Alignment(wrap_text=True, vertical="top")
    ws.column_dimensions[get_column_letter(i)].width = c["width"]
ws.row_dimensions[1].height = 32
ws.freeze_panes = "C3"

rows = []
for p in catalog:
    folder = p["folder"]
    inv = inventory.get(folder, {})
    photo_folder = folder[len("SPECIAL/"):] if folder.startswith("SPECIAL/") else folder
    notes = [p.get("description_draft") or ""]
    if p.get("metal_draft"):
        notes.append(f"Metal: {p['metal_draft']}")
    if p.get("stones_draft"):
        notes.append(f"Stones: {p['stones_draft']}")
    if p.get("chinese_folder_name"):
        notes.append(f"Folder name: {p['chinese_folder_name']}")
    numbers = re.findall(r"\d{3,6}", photo_folder.split("/")[-1])
    staff = []
    if len(numbers) > 1:
        staff.append(f"Folder has more than one item no.: {', '.join(numbers)}")
    if inv.get("issues"):
        staff.append(inv["issues"])
    rows.append({
        "handle": f"{p['collection'] or 'rr'}-{p['slug']}",
        "item_number": p["item_number"],
        "status": "published",
        "facts_checked": "no",
        "collection": p["collection"] or "",
        "categories": ", ".join(p["categories"]),
        "photo_folder": photo_folder,
        "photos_clean": "no" if p.get("watermarked") else "yes",
        "photo_notes": ". ".join(n.rstrip(".") for n in notes if n) + ".",
        "staff_notes": ". ".join(staff),
    })

for r, row in enumerate(rows, start=spec["first_data_row"]):
    for key, value in row.items():
        cell = ws.cell(row=r, column=col_index[key], value=value)
        if key in ("photo_notes", "staff_notes"):
            cell.alignment = Alignment(wrap_text=False)
last_row = spec["first_data_row"] + len(rows) - 1 + 200  # room for new pieces

for c in cols:
    letter = get_column_letter(col_index[c["key"]])
    rng = f"{letter}{spec['first_data_row']}:{letter}{last_row}"
    if c.get("ignored"):
        for r in range(spec["first_data_row"], spec["first_data_row"] + len(rows)):
            ws[f"{letter}{r}"].fill = ref_fill
    if c.get("needed"):
        first = f"{letter}{spec['first_data_row']}"
        ws.conditional_formatting.add(
            rng, FormulaRule(formula=[f'AND($A{spec["first_data_row"]}<>"",LEN(TRIM({first}))=0)'], fill=need_fill)
        )
    options = c.get("list")
    if c.get("list_ref") == "collections":
        options = None
        dv = DataValidation(type="list", formula1=f"=Lists!$A$2:$A${len(collections) + 1}", allow_blank=True)
        ws.add_data_validation(dv)
        dv.add(rng)
    if options:
        dv = DataValidation(type="list", formula1='"' + ",".join(options) + '"', allow_blank=True)
        ws.add_data_validation(dv)
        dv.add(rng)
    if c.get("number"):
        dv = DataValidation(type="decimal", operator="between", formula1="0", formula2="5000", allow_blank=True)
        ws.add_data_validation(dv)
        dv.add(rng)

lists = wb.create_sheet("Lists")
lists.append(["Collection", "Name", "名称", "", "Category", "Name", "名称"])
for c in lists[1]:
    c.font = head_font
for i in range(max(len(collections), len(categories))):
    a = collections[i] if i < len(collections) else ("", "", "")
    b = categories[i] if i < len(categories) else ("", "", "")
    lists.append([*a, "", *b])
for letter, w in zip("ABCDEFG", [16, 16, 14, 3, 18, 18, 14]):
    lists.column_dimensions[letter].width = w

guide = wb.create_sheet("How to fill")
guide.column_dimensions["A"].width = 100
for line in [
    "One row per piece. Row 2 holds the Chinese column names.",
    "Empty cell: the website keeps what it has. Type - to clear a value.",
    "Orange cells: still needed before launch (name, description, price).",
    "Price: a number in HKD, or 'on request'.",
    "Sizes: e.g. 48, 50, 52. Stock per size: 48:1, 50:0, 52:2",
    "New piece: add a row with a new web handle (lowercase letters, numbers, dashes).",
    "Grey columns are for reference and are not imported.",
    "",
    *[f"{c['label']}: {c['note']}" for c in cols if c.get("note")],
    "",
    "每行一件。第 2 行是中文栏目名。",
    "空白: 网站保留原有内容。输入 - 清除。",
    "橙色: 上线前必须填写 (名称、描述、价格)。",
    "价格: 港币数字, 或 'on request'。",
    "尺码: 例如 48, 50, 52。各尺码库存: 48:1, 50:0, 52:2",
    "新货品: 新增一行, 填写新的网址代号 (小写字母、数字、横线)。",
    "灰色栏目仅供参考, 不会导入。",
]:
    guide.append([line])

wb.move_sheet("How to fill", offset=-2)
wb.active = 1
wb.save(out_path)
print(f"{len(rows)} pieces written to {out_path}")
