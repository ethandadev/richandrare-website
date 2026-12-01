"""
Makes the Bodoni Moda files in src/fonts from the Latin files Google Fonts serves.

The site sets Bodoni Moda at weight 400 only, so the weight axis is fixed at 400 and
dropped, which almost halves each file. The optical size axis stays: headings pin
"opsz" 20 and small titles "opsz" 11 (see globals.css).

    pip install fonttools brotli
    python scripts/make-fonts.py <upright-latin.woff2> <italic-latin.woff2>

Get the two inputs from a build that loads Bodoni_Moda from next/font/google with
subsets: ["latin"], axes: ["opsz"] (the files under .next/static/media whose
@font-face has the Latin unicode-range). License: SIL OFL 1.1, src/fonts/OFL.txt.
"""
import sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

for src, out in zip(sys.argv[1:3], ["src/fonts/bodoni-moda-latin.woff2", "src/fonts/bodoni-moda-italic-latin.woff2"]):
    font = instancer.instantiateVariableFont(TTFont(src), {"wght": 400})
    font.flavor = "woff2"
    font.save(out)
    print(out)
