# Tmall pieces (经典款 and 珠串)

75 pieces from the Tmall product sheet: 49 classic pieces, the 12 zodiac pendants and 14 Lite bead necklaces. `pieces.py` holds the cleaned names, descriptions, metals, stones and the original RMB prices. `build.py` adds them to the catalogue spreadsheet and writes the web photos.

```bash
pip install openpyxl pillow opencc-python-reimplemented
python3 build.py <Tmall main-image folders> richandrare-catalogue.xlsx richandrare-catalogue-with-tmall.xlsx <photos out>
# then, from backend/, import only the new pieces
npm run catalogue:import -- richandrare-catalogue-with-tmall.xlsx dry-run photos=<photos out> only=$(cat <photos out>/handles.json | python3 -c "import json,sys;print(','.join(json.load(sys.stdin)))")
```

- **Photos:** only the clean main images are used (shot 1, the transparent cut-out, and a few extra clean views). The Tmall shots with Chinese captions and the lifestyle shots with text overlays are left out. Detail-page images are not used.
- **Prices:** Tmall prices are RMB. They are converted at 1.09 HKD per RMB (`RMB_TO_HKD` in `build.py`) and rounded, and the RMB figure is kept in the Notes column.
- **Collections:** artisan, ancient and attitude pieces go into those collections. Pure gold, Infinity and Lite pieces have no collection yet, because the site has no collection for them.
- **Already on the site:** five codes were already in the catalogue under other handles (24936, 16944, 38783, 21921, 39454) and are skipped, as are 17 others the first folder check found.
- **Drafts:** names such as "Little perfection" (小圆满) and "Face touch" (抚颜) are literal guesses. Staff should check them.
