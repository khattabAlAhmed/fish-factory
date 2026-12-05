"""Subset + instance the brand fonts to exactly what the site uses.

Usage: python3 scripts/fonts.py <dir-with-source-ttfs>
Sources (OFL, github.com/google/fonts): Fraunces[SOFT,WONK,opsz,wght].ttf,
Fraunces-Italic[...].ttf, ReadexPro[HEXP,wght].ttf, ElMessiri[wght].ttf
"""
import io, pathlib, sys
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools import subset

SRC = pathlib.Path(sys.argv[1])
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public/fonts"
OUT.mkdir(parents=True, exist_ok=True)

text = "".join((ROOT / "src/content" / f).read_text("utf8") for f in ("dict.ts", "menu.ts", "site.ts"))
used = set(text)
ascii_ = {chr(c) for c in range(0x20, 0x7F)}
punct = set("–—‘’“”«»…·•★✦×°،؛؟٪")
arabic_letters = {chr(c) for c in list(range(0x0621, 0x063B)) + list(range(0x0640, 0x0653)) + list(range(0x0660, 0x066A))} | {"ٰ", "پ", "چ", "ڤ", "گ", "ی"}
latin_ext = {c for c in used if 0x00A0 <= ord(c) <= 0x024F}

latin = ascii_ | punct | latin_ext
latin1 = latin | {chr(c) for c in range(0xA0, 0x100)}  # Latin-1 for body text: accented letters typed into the CMS
arabic = arabic_letters | {c for c in used if 0x0600 <= ord(c) <= 0x06FF or 0xFB50 <= ord(c) <= 0xFEFF} | set("0123456789 .,:;!?()-–/+%،؛؟«»…·")

def build(src, out, chars, axes, features_extra=()):
    font = TTFont(SRC / src)
    if axes:
        font = instancer.instantiateVariableFont(font, axes, updateFontNames=False)
        buf = io.BytesIO(); font.save(buf); buf.seek(0); font = TTFont(buf)
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    opts.hinting = False
    opts.desubroutinize = True
    s = subset.Subsetter(opts)
    s.populate(unicodes=[ord(c) for c in chars])
    s.subset(font)
    path = OUT / out
    font.flavor = "woff2"
    font.save(path)
    print(f"{out:28s} {path.stat().st_size/1024:6.1f} KiB  {len(chars)} chars")

build("Fraunces.ttf", "fraunces.woff2", latin, {"SOFT": 0, "WONK": 0, "opsz": (72, 144), "wght": (400, 700)})
italic_text = "& more. Factory"
build("Fraunces-Italic.ttf", "fraunces-italic.woff2", set(italic_text) | set("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ&.!"), {"SOFT": 0, "WONK": 0, "opsz": 144, "wght": (400, 500)})
build("ReadexPro.ttf", "readex-latin.woff2", latin1, {"HEXP": 0, "wght": (400, 700)})
build("ReadexPro.ttf", "readex-arabic.woff2", arabic, {"HEXP": 0, "wght": (400, 700)})
build("ElMessiri.ttf", "messiri-arabic.woff2", arabic, {"wght": (500, 700)})
