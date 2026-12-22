"""Both shells (user, 2026-12-18): the Procedures menu lists every treatment on the price list that had no menu entry, each in its
category, and the category pages (injectables.html, skin.html, body.html, veins.html, hair-loss.html) are linked from the menu panel
titles. A menu treatment without a page of its own opens its section on its category page. Already applied; do not run again.
usage: python3 src/patches-applied/r_menu_guides.py <NDM dir>"""
import sys
from pathlib import Path


def rep(s, old, new, n=1):
    assert s.count(old) == n, (s.count(old), old[:90])
    return s.replace(old, new)


def patch(s):
    # treatments on the price list that the menu did not name, placed next to their closest relatives
    s = rep(s, "items: ['Botox®', 'Juvederm®',", "items: ['Botox®', 'Dysport®', 'Juvederm®',")
    s = rep(s, "'Radiesse®', 'Sculptra®', 'Mesotherapy & Skin Boosters'", "'Radiesse®', 'Hand Rejuvenation', 'Sculptra®', 'Mesotherapy & Skin Boosters'")
    s = rep(s, "items: ['VISIA® Skin Analysis', 'Microneedling', 'Age Element® Facial', 'Acnelan®', 'Dermamelan®', 'Exosome Skin Therapy', 'Wrinkle Treatments', 'Dark Circles', 'Scar Removal', 'Acne Scar', 'Photo Rejuvenation', 'Microdermabrasion', 'Chemical Peels', 'Micro Laser Peel', 'Laser Skin Resurfacing', 'Skin Tightening']",
           "items: ['VISIA® Skin Analysis', 'Microneedling', 'Microneedling with PRP', 'Microneedling with PDRN', 'Age Element® Facial', 'Purifying Acne Relief Facial', 'Glass Glow Facial', 'Acnelan®', 'Cosmelan®', 'Dermamelan®', 'Exosome Skin Therapy', 'Wrinkle Treatments', 'Dark Circles', 'Scar Removal', 'Acne Scar', 'Photo Rejuvenation', '4D Rejuvalift', 'Laser Rejuvenation', 'Microdermabrasion', 'Chemical Peels', 'Micro Laser Peel', 'Laser Skin Resurfacing', 'Skin Tightening']")
    s = rep(s, "'Hyperpigmentation', 'Acne Treatments'] }", "'Hyperpigmentation', 'Acne Treatments', 'Laser Acne Treatment', 'Latisse®'] }")
    s = rep(s, "'CoolSculpting®', 'Non-Surgical BBL', 'Cellulite", "'CoolSculpting®', 'Non-Surgical BBL', 'Hip Dip Contouring', 'Cellulite")
    s = rep(s, "items: ['Hair Loss Treatments', 'Exosome Therapy for Hair'", "items: ['Hair Loss Treatments', 'PRP Hair Restoration', 'Exosome Therapy for Hair'")

    # the category pages, and a treatment without a page of its own opens its section there
    s = rep(s, "botox: 'botox.html', 'uptown-clinic'",
           "botox: 'botox.html', injectables: 'injectables.html', skin: 'skin.html', body: 'body.html', veins: 'veins.html', 'hair-loss': 'hair-loss.html', 'uptown-clinic'")
    s = rep(s, "return PAGE_LINKS[k] || '#/' + k; };",
           "return PAGE_LINKS[k] || (GUIDE_OF && GUIDE_OF[k]) || '#/' + k; };\n"
           "/* a menu treatment without a page of its own: its section on its category page (filled in after PROCEDURES) */\n"
           "var GUIDE_OF = null;")
    s = rep(s, "const CONCERNS = [\n",
           "/* category pages (user, 2026-12-18): one long guide per menu category, a section per treatment */\n"
           "const GUIDE_PAGES = { injectables: 'injectables.html', skin: 'skin.html', body: 'body.html', veins: 'veins.html', hair: 'hair-loss.html' };\n"
           "GUIDE_OF = (() => {\n"
           "  const m = {};\n"
           "  PROCEDURES.forEach((c) => { const f = GUIDE_PAGES[c.id]; if (f) c.groups.forEach((g) => g.items.forEach((it) => {\n"
           "    const k = it.toLowerCase().replace(/[®™]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');\n"
           "    if (!PAGE_LINKS[k]) m[k] = `${f}#${k}`;\n"
           "  })); });\n"
           "  return m;\n"
           "})();\n"
           "const CONCERNS = [\n")
    s = rep(s, "'botox.html': 'procedures', 'aptos-thread-lift.html': 'procedures',",
           "'botox.html': 'procedures', 'aptos-thread-lift.html': 'procedures', 'procedures.html': 'procedures', 'injectables.html': 'procedures', 'skin.html': 'procedures', 'body.html': 'procedures', 'veins.html': 'procedures', 'hair-loss.html': 'procedures',")
    s = rep(s, "const HERE_CAT = (PROCEDURES.find((c) => c.groups.some((g) => g.items.some((it) => isHere(slug(it))))) || {}).id;",
           "const HERE_CAT = (PROCEDURES.find((c) => GUIDE_PAGES[c.id] === HERE || c.groups.some((g) => g.items.some((it) => isHere(slug(it))))) || {}).id;")
    return s


root = Path(sys.argv[1])
for name in ('index.html', 'promotion.html'):
    p = root / name
    p.write_text(patch(p.read_text(encoding='utf-8')), encoding='utf-8')
    print('patched', name)
