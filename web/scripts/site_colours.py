"""Writes the site's blue and gold as the variables of src/styles/base.css in place of typed colours.

The values themselves stand once, in `:root` of base.css (--site-blue, --site-dark, --site-mid, --site-sky, --site-gold),
so the colours of every button, tag and link change there. Run from web/: python3 scripts/site_colours.py
It can be run again at any time: it only finds colours typed by hand. Pages of ended sales keep their own colours.
"""
import pathlib
import re

NAMES = {
    "0f80c3": "blue", "0a4f7a": "dark", "209ed9": "mid", "26b1e7": "sky", "ffa617": "gold",
    # the New Year blues, where a file of the running sale typed them
    "116798": "blue", "0b4f75": "dark",
}
RGB = {(15, 128, 195): "blue", (10, 79, 122): "dark", (32, 158, 217): "mid", (38, 177, 231): "sky", (255, 166, 23): "gold"}
OWN = re.compile(r"page-(bf-sale|vip-sale|vip-sale-v2|black-friday-v2|holiday-sale|boxing-day-look|new-year-look)\.css|/(holiday-sale|boxing-day|new-year-sale|base)\.css|components/(sale|bf-sale|vip-sale|holiday)|app/(black-friday|holiday-sale|vip-sale|global-error)")

def rgba(m: re.Match) -> str:
    name = RGB.get(tuple(int(n) for n in m.group(1, 2, 3)))
    return f"rgb(var(--site-{name}-rgb)/{m.group(4)})" if name else m.group(0)

for p in sorted(pathlib.Path("src").rglob("*")):
    if p.suffix not in (".css", ".tsx") or OWN.search(str(p)):
        continue
    old = p.read_text()
    new = re.sub(r"rgba\((\d+), ?(\d+), ?(\d+), ?([\d.]+)\)", rgba, old)
    new = re.sub(r"#([0-9a-fA-F]{6})\b", lambda m: f"var(--site-{NAMES[m.group(1).lower()]})" if m.group(1).lower() in NAMES else m.group(0), new)
    if new != old:
        p.write_text(new)
        print(p)
