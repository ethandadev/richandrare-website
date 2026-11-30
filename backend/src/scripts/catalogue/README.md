# Catalogue spreadsheet

Staff keep the product facts in one spreadsheet, `richandrare-catalogue.xlsx`, and the import script loads it into Medusa. Run the import as often as you like: it only changes what is different.

## The spreadsheet

One row per piece. Row 1 has the English column names (the import reads these), row 2 the Chinese ones.

- Empty cell: the website keeps what it has.
- `-` in a cell: clears that value.
- Orange cells: still needed before launch (name in three scripts, English description, price).
- Grey columns (photo notes, notes) are reference only and are never imported.

| Column | What goes in it |
| --- | --- |
| Web handle | Required. The piece's address on the site. Do not change it once live. |
| Status | `published` or `draft` |
| Facts checked | `yes` once the store team has confirmed name, description, metal and stones |
| Collection, Categories | Handles from the Lists sheet. Categories are comma separated. |
| Price (HKD) | A number, or `on request` |
| Sizes | `48, 50, 52`, or `one size` |
| Stock | A number for one-size pieces, or `48:1, 50:0, 52:2` per size |
| Lead time | Whole weeks, shown when stock is 0 |
| Photo folder | Path inside `官网图1`, e.g. `ALPHABET系列/12239` |
| Clean photos | `yes` once the folder holds the unwatermarked originals |

## Import

From `backend/`:

```bash
# Check first: lists what would change, writes nothing
npm run catalogue:import -- ~/Downloads/richandrare-catalogue.xlsx dry-run

# Import, including photos
npm run catalogue:import -- ~/Downloads/richandrare-catalogue.xlsx "photos=/Users/ethanwang/Downloads/2026保存 官网图/官网图1"

# Only some pieces
npm run catalogue:import -- catalogue.xlsx only=alphabet-12239,collector-25423
```

`medusa exec` refuses `--flags`, so the options are plain words: `dry-run`, `photos=<folder>`, `only=<handles>`.

What it does:

- Any problem in the sheet (unknown collection, bad price, duplicate handle, missing photo folder) stops the run before anything is written, with the row and column of each problem.
- Pieces are matched by web handle. A new handle creates a piece, which needs at least a Name (EN).
- Photos are hashed. A file is uploaded only when it is new or changed, so swapping in the clean originals later re-uploads just those. Uploads go through Medusa's file module: local `static/` in development, R2 when `S3_BUCKET` is set.
- Changing Sizes adds and removes variants. The price carries over to new sizes.
- Each run that changes something writes one entry to the staff change log and asks the storefront to refresh.

## Rebuilding the template

`build-template.py` wrote the first version of the sheet from `src/scripts/data/catalog.json` and the photo inventory. Only rebuild it for a fresh start, since it overwrites what staff have typed:

```bash
python3 src/scripts/catalogue/build-template.py src/scripts/data/catalog.json product-inventory.csv src/scripts/data/site-content.ts richandrare-catalogue.xlsx
```

Needs `openpyxl` (`pip install openpyxl`). Both scripts read the columns from `columns.json`.
