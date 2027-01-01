#!/usr/bin/env python3
"""The New Year sale's colours (user, 2027-01-01): the Boxing Day look with its velvet green turned to the January Edit's
blues (deep #0B4F75, brand #116798; the table JANUARY below), the gold kept.

Run in web/:  python3 scripts/make_new_year_look.py

It writes src/styles/page-new-year-look.css, never edited by hand: the colour declarations of the Boxing Day page's two
stylesheets (page-boxing-day-look.css, boxing-day.css), in their order, the greens mapped to navy and each selector tied
to html.vny with :where(), so its weight does not change (the New Year Sale page carries "vip vbx vny" on <html>: it
keeps the Boxing Day page's layout and takes these colours on top). Rerun it after a colour change in either of those files.

`--in-place <file> <first line> <last line>` maps the greens of a range of lines of another stylesheet to navy where they
stand: used once, on 2027-01-01, for the sale pieces the whole site shares (the Pricing page's sale card, gift tags and pills,
the sale tab and form badge, the offer cards), which have one look at a time.
"""
from __future__ import annotations

import colorsys
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SOURCES = [ROOT / "src/styles/page-boxing-day-look.css", ROOT / "src/styles/boxing-day.css"]
OUT = ROOT / "src/styles/page-new-year-look.css"

HEX = re.compile(r"#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b")
RGB = re.compile(r"rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(,\s*[\d.]+\s*)?\)")

NAVY_HUE = 207 / 360

# Each Boxing Day colour and the January Edit's own (user, 2027-01-01). Besides the greens: the ivories that stood on
# green, which are pale blues here.
JANUARY = {
    "#081D15": "#041828", "#091F17": "#051A2B", "#0A2219": "#051D30", "#0B291E": "#0B4F75", "#164A37": "#116798",
    "#35B284": "#CBE3F2", "#37B788": "#D4E8F4", "#19543E": "#116798", "#113D2D": "#116798", "#0F3326": "#0B4F75",
    "#0E3225": "#082945", "#091E16": "#051829", "#071812": "#041320", "#133F2F": "#0B4F75", "#0F4232": "#0B4F75",
    "#1C5D45": "#0F6AA7", "#134030": "#0B4F75", "#1D6148": "#0F80C3", "#0D3D2D": "#0B4F7C", "#103829": "#082D4B",
    "#041811": "#03121D", "#0B2A20": "#072B40", "#103527": "#0B4F75", "#267052": "#1283CF", "#0A2E22": "#072B40",
    "#06201A": "#041828", "#26705A": "#116798", "#14513B": "#116798", "#0B3527": "#0B4F75", "#0A241A": "#051D30",
    "#062018": "#041828", "#34AF82": "#A2C9E2", "#17553F": "#116798", "#EEF3EF": "#E8F2F9",
    "#F5F1E6": "#E6EDF5", "#F7F5ED": "#F7F4EB", "#E3E3E0": "#D1E4F2", "#F0EBDC": "#D8E8F4", "#F4F0E5": "#E2EEF7",
    "#EDEDEA": "#E1EDF6", "#ECECE8": "#DEECF6", "#F4EBD5": "#D6E6F3", "#F2EDDE": "#DBEAF5", "#F4EFE3": "#E1EDF6",
    "#F7F4EB": "#E9F2F9",
    # a green that means "done", green in both looks
    "#2C8A57": "#2C8A57",
}


def is_green(r: int, g: int, b: int) -> bool:
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    return 95 / 360 <= h <= 185 / 360 and s >= 0.1


def navy(r: int, g: int, b: int) -> tuple[int, int, int]:
    """A green in navy: the same depth, a little more colour, the hue of the site's deep blue."""
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    # dark velvet greens read blacker once blue, so they are lifted a little; pale tints keep their lightness
    l2 = min(1.0, l * 1.18) if l < 0.45 else l
    s2 = min(1.0, s * 1.15)
    rr, gg, bb = colorsys.hls_to_rgb(NAVY_HUE, l2, s2)
    return round(rr * 255), round(gg * 255), round(bb * 255)


def parse_hex(h: str) -> tuple[int, int, int]:
    if len(h) == 3:
        h = "".join(c * 2 for c in h)
    return int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16)


def has_green(text: str) -> bool:
    return any(is_green(*parse_hex(m.group(1))) for m in HEX.finditer(text)) or any(is_green(int(m.group(1)), int(m.group(2)), int(m.group(3))) for m in RGB.finditer(text))


def january(r: int, g: int, b: int) -> tuple[int, int, int]:
    """A Boxing Day colour in the January Edit's; a green the table does not know yet stops the script."""
    found = JANUARY.get("#%02X%02X%02X" % (r, g, b))
    if found:
        return parse_hex(found[1:])
    if is_green(r, g, b):
        raise SystemExit(f"#{r:02X}{g:02X}{b:02X} has no January colour: add it to JANUARY")
    return r, g, b


def map_colours(text: str, to=january) -> str:
    def hx(m: re.Match[str]) -> str:
        rgb = parse_hex(m.group(1))
        return "#%02X%02X%02X" % to(*rgb) if to(*rgb) != rgb else m.group(0)

    def fn(m: re.Match[str]) -> str:
        rgb = (int(m.group(1)), int(m.group(2)), int(m.group(3)))
        if to(*rgb) == rgb:
            return m.group(0)
        r, g, b = to(*rgb)
        return f"rgba({r},{g},{b}{m.group(4).replace(' ', '')})" if m.group(4) else f"rgb({r},{g},{b})"

    return RGB.sub(fn, HEX.sub(hx, text))


def strip_comments(css: str) -> str:
    return re.sub(r"/\*.*?\*/", "", css, flags=re.S)


def blocks(css: str):
    """(prelude, body) of each top-level block."""
    i, n = 0, len(css)
    while i < n:
        j = css.find("{", i)
        if j < 0:
            return
        depth, k = 1, j + 1
        while k < n and depth:
            depth += css[k] == "{"
            depth -= css[k] == "}"
            k += 1
        yield css[i:j].strip(), css[j + 1 : k - 1]
        i = k


def split_top(text: str, sep: str) -> list[str]:
    out, depth, cur = [], 0, ""
    for ch in text:
        depth += ch in "(["
        depth -= ch in ")]"
        if ch == sep and depth == 0:
            out.append(cur)
            cur = ""
        else:
            cur += ch
    if cur.strip():
        out.append(cur)
    return out


def scope(selectors: str) -> str:
    """The selector tied to html.vny without a change in its weight, so the copy falls in the cascade exactly where
    the rule it copies does (the copies come later in the stylesheet, so each one wins over its own original)."""
    out = []
    for s in split_top(selectors, ","):
        s = s.strip()
        if s.startswith(":root"):
            continue
        if re.match(r"html\b", s):
            out.append(re.sub(r"^html((?:\.[\w-]+)*)", lambda m: "html" + m.group(1) + ":where(.vny)", s, count=1))
        else:
            out.append(":where(html.vny) " + s)
    return ",".join(out)


def family(prop: str) -> str:
    """The group of properties that can override one another: background-image belongs with background."""
    for f in ("background", "border", "outline"):
        if prop.startswith(f):
            return f
    return prop


def prop_of(decl: str) -> str:
    return decl.split(":", 1)[0].strip().lower()


def green_families(css: str) -> set[str]:
    found: set[str] = set()
    for prelude, body in blocks(css):
        if prelude.startswith("@media") or prelude.startswith("@supports"):
            found |= green_families(body)
        elif prelude.startswith("@"):
            if has_green(body):
                raise SystemExit(f"a green inside {prelude}: handle it by hand")
        else:
            found |= {family(prop_of(d)) for d in split_top(body, ";") if d.strip() and has_green(d)}
    return found


def convert(css: str, families: set[str]) -> list[str]:
    """Every rule's declarations of the properties that carry a green somewhere, greens mapped. Rules without a green
    are copied too: leaving them out would let a copied rule win over a later rule it used to lose to."""
    rules = []
    for prelude, body in blocks(css):
        if prelude.startswith("@media") or prelude.startswith("@supports"):
            inner = convert(body, families)
            if inner:
                rules.append(prelude + "{" + "".join(inner) + "}")
        elif prelude.startswith("@"):
            continue
        else:
            kept = [map_colours(d.strip()) for d in split_top(body, ";") if d.strip() and family(prop_of(d)) in families]
            sel = scope(prelude)
            if kept and sel:
                rules.append(sel + "{" + ";".join(kept) + "}")
    return rules


def in_place(path: Path, first: int, last: int) -> None:
    lines = path.read_text().split("\n")
    changed = 0
    for i in range(first - 1, last):
        new = map_colours(lines[i], lambda *c: navy(*c) if is_green(*c) else c)
        changed += new != lines[i]
        lines[i] = new
    path.write_text("\n".join(lines))
    print(f"{path.name}: {changed} lines changed in {first}..{last}")


def main() -> None:
    if "--in-place" in sys.argv:
        k = sys.argv.index("--in-place")
        in_place(Path(sys.argv[k + 1]), int(sys.argv[k + 2]), int(sys.argv[k + 3]))
        return
    sheets = [strip_comments(src.read_text()) for src in SOURCES]
    families: set[str] = set()
    for css in sheets:
        families |= green_families(css)
    rules: list[str] = []
    for css in sheets:
        rules += convert(css, families)
    head = "/* Generated by scripts/make_new_year_look.py from the Boxing Day page's colours: never edit by hand.\n   The New Year Sale look (html.vny, on top of html.vbx): the velvet green in the January blues, the gold kept. */\n"
    OUT.write_text(head + "\n".join(rules) + "\n")
    print(f"{OUT.name}: {len(rules)} rules")


if __name__ == "__main__":
    main()
