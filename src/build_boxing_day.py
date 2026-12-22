"""Build boxing-day.html (user, 2026-12-22): the Holiday Sale page's layout and words, dressed as a Boxing Day celebration (emerald
and ivory, the user's white gift boxes with gold ribbons, falling gold confetti). holiday-sale.html stays as it is and is this page's base.
  * look: src/boxing-day.css under html.vbox, on top of the VIP page's colours mapped by web/scripts/make_bf_look.py (palette `box`);
  * price list: every line of src/pricing-data.jsx that has a discount (the holiday page showed the campaign's lines only);
  * before and after: cases of the gallery (no prescription-drug cases);
  * src/boxing-day.js: filters, pickers, my list (Check out fills the prototype's cart), countdown, compare photos, film, chat.
Dates are START / END below: Dec 26 to 31 (user, 2026-12-22).
usage: python3 src/build_boxing_day.py <NDM dir> <src dir>"""
import base64
import colorsys
import importlib.util
import json
import re
import subprocess
import sys
from pathlib import Path

root, src = Path(sys.argv[1]), Path(sys.argv[2])
START, END, FIRST, LAST = '2026-12-26T00:00:00-05:00', '2026-12-31T23:59:00-05:00', 'Sat, Dec 26', 'Thu, Dec 31'
s = (root / 'holiday-sale.html').read_text(encoding='utf-8')


def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (s.count(a), a[:90])
    s = s.replace(a, b)


def cut(a, b, new=''):
    """Replace from the text a up to (not including) the text b."""
    global s
    i = s.index(a)
    s = s[:i] + new + s[s.index(b, i):]


# ---- the look: the VIP page's colours in emerald, then this page's own pieces
spec = importlib.util.spec_from_file_location('look', root / 'web/scripts/make_bf_look.py')
look = importlib.util.module_from_spec(spec)
spec.loader.exec_module(look)


def box(r, g, b):
    h, l, st = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    deg = h * 360
    if not 185 <= deg <= 230:
        return r, g, b
    if st > .55 and .2 < l < .62: nh, ns, nl = 160 / 360, .62, l * .72     # the blue accent: emerald
    elif l < .3: nh, ns, nl = 162 / 360, .56, l * 1.15                      # navy: deep pine
    elif l > .6: nh, ns, nl = 96 / 360, min(.2, st * .5 + .05), l           # pale blue-greys: warm sage
    else: nh, ns, nl = 140 / 360, .09, l                                    # mid ones: soft grey-green
    return tuple(round(x * 255) for x in colorsys.hls_to_rgb(nh, nl, ns))


look.MAP, look.CLS = box, 'vbox'
css_all = ''.join(p.read_text(encoding='utf-8') for p in look.SOURCES)
frames = {pre.split()[1]: pre.split()[1] + 'Box' for pre, body in look.blocks(css_all) if pre.startswith('@keyframes') and look.has_colour(body)}
tokens = sorted(set(re.findall(r'var\(--v-([0-9A-F]{6})\)', look.TSX.read_text(encoding='utf-8'))))
css = 'html.vbox{' + ';'.join(f'--v-{t}:{look.hex_of(box(*look.parse_hex(t)))}' for t in tokens) + '}\n' + '\n'.join(look.convert(css_all, frames))
css += '\n' + (src / 'boxing-day.css').read_text(encoding='utf-8')
rep(' vip vhol lenis"', ' vip vbox"')
s = s.replace('</head>', '<style>' + css + '</style>\n</head>', 1)

# ---- words: the Holiday Sale's, with the new name and days
head, body = s[:s.index('<body')], s[s.index('<body'):]
s = body
rep('Holiday Sale until Thu, Dec 24', 'Boxing Day Sale, Dec 26 to 31')
rep('Ends <!-- -->Thu, Dec 24 · 16 days 6 hrs left', f'<span data-bx="pill">{FIRST} to {LAST}</span>')
rep('16 days 6 hrs left at these prices', f'<span data-bx="foot">{FIRST} to {LAST}</span>')
rep('16 days 6 hrs left</p>', f'<span data-bx="final">{FIRST} to {LAST}</span></p>')
rep('Sale prices shown. No code needed. Until Thu, Dec 24.', f'Every treatment with a discount on our price list. Sale prices shown, no code needed. {FIRST} to {LAST}.')
rep('Single sessions and a short list of treatments are not part of the sale. The full list is at the foot of the page.', 'Most single sessions and a short list of treatments are not part of the sale. The full list is at the foot of the page.')
cut('Selected packages only; single sessions at regular price.', '</p></div></div></footer>',
    'Selected packages only. Single sessions at regular price, except depigmenting treatments. Injectables and Aptos at fixed sale prices. Not included: non-surgical butt lift, hip dip, Latisse, laser hair rejuvenation, small-area photo-rejuvenation, filler single syringes, Belkyra. Consultation required. Individual results may vary.')
s = s.replace('Thu, Dec 24', LAST).replace('Holiday', 'Boxing Day')
rep('width: 53.5%;', 'width: 0%;')

# ---- decorations: gift boxes in place of ornaments, bow, snow and wreath
gift = lambda cls, dye='gold': f'<img src="assets/boxing/gift-{dye}.webp" width="720" height="729" alt="" decoding="async" class="bx-gift {cls}">'
cut('<div aria-hidden="true" class="hol-hang">', '<div class="vip-hero-in', '<div aria-hidden="true" class="bx-gifts">' + gift('bx-float bx-g2', 'red') + gift('bx-float bx-g1') + gift('bx-float bx-g3', 'red') + '</div>')
cut('<div aria-hidden="true" class="hol-corner">', '<div class="mx-auto max-w-[1180px]"><p class="flex items-center gap-2.5 font-inter text-[11.5px] font-semibold uppercase tracking-[.17em] text-[color:var(--v-7A5A16)]"><i aria-hidden="true" class="size-[7px] rounded-full bg-[color:var(--v-C9A24E)]"></i>Good to know', '<div aria-hidden="true" class="bx-corner">' + gift('bx-c1') + gift('bx-float bx-c2', 'red') + '</div>')
s = re.sub(r'<img [^>]*class="hol-(?:cap|bow|corner-snow)[^"]*"[^>]*>', '', s)
s, n = re.subn(r'<img [^>]*class="hol-wreath"[^>]*>', '<span aria-hidden="true" class="bx-final">' + gift('bx-f2', 'red') + gift('bx-f3', 'green') + gift('bx-f1') + '</span>', s)
assert n == 1
s = re.sub(r'<div aria-hidden="true" class="hol-snow">.*?</div>', '', s, count=1)
# the big gift stands on the price card
i = s.index('>', s.index('<div class="vip-cd ')) + 1
s = s[:i] + gift('bx-stand').replace('<img ', '<img aria-hidden="true" ') + s[i:]

# the logo in emerald and gold
logo = (root / 'web/public/assets/icons/logo-holiday.svg').read_text(encoding='utf-8').replace('#5A0A12', '#0B3B2C')
s, n = re.subn(r'<img src="data:image/svg\+xml[^"]*" alt="NewDermaMed"', '<img src="data:image/svg+xml;base64,' + base64.b64encode(logo.encode()).decode() + '" alt="NewDermaMed"', s)
assert n == 2, n

# ---- the price list: every discounted line, one row per category
js = (src / 'pricing-data.jsx').read_text(encoding='utf-8')
cats = json.loads(subprocess.run(['node', '-e', 'const C=eval(require("fs").readFileSync(0,"utf8").match(/const PRICE_CATS = (\\[[\\s\\S]*?\\n\\]);/)[1]);console.log(JSON.stringify(C))'], input=js, capture_output=True, text=True, check=True).stdout)
ROWS = [('microneedling', 'Skin'), ('hair-loss', 'Hair'), ('laser-hair-removal', 'Laser'), ('aptos-thread-method', 'Thread lift'), ('botox-dysport:Botox Cosmetic|Hyperhidrosis', 'Injectables'),
        ('botox-dysport:Dysport', 'Injectables'), ('dermal-fillers', 'Injectables'), ('skin-booster-and-bio-stimulators', 'Injectables'), ('laser-acne-treatment', 'Laser'),
        ('laser-skin-resurfacing', 'Laser'), ('photo-rejuvenation', 'Laser'), ('4d-rejuvalift', 'Laser'), ('2d-3d-laser-skin-tightening', 'Laser'), ('2d-3d-laser-rejuvenation', 'Laser'),
        ('laser-vein', 'Laser'), ('chemical-peel', 'Skin'), ('facial', 'Skin'), ('depigmenting-treatment', 'Skin'), ('laser-vaginal-tightening', 'Wellness'),
        ('coolsculpting-tight-sculpting', 'Body'), ('snoring-treatment', 'Wellness'), ('toenail-fungus-removal', 'Wellness')]
NAMES = {'hair-loss': 'Hair Loss, PRP Scalp', 'facial': 'Medical Facials', 'botox-dysport:Dysport': 'Dysport', 'botox-dysport:Botox Cosmetic|Hyperhidrosis': 'Botox Cosmetic & Hyperhidrosis'}


def short(item, cat):
    x = re.sub(r'^(LHR|Bio-Stimulator)\s*[-–]\s*', '', item)
    y = re.sub('^' + re.escape(cat) + r'(?: Removal)?\s*[-–]?\s*', '', x, flags=re.I).strip()
    y = y or x
    return y[0].upper() + y[1:]


rows, seen = [], set()
for key, group in ROWS:
    cid, _, only = key.partition(':')
    c = next(x for x in cats if x['id'] == cid)
    rx = cid == 'botox-dysport'   # a prescription drug shows its name, units and price only, never a percentage or a saving
    items = []
    for it in c['items']:
        if only and it[0] not in only.split('|'):
            continue
        opts = []
        for o in it[2]:
            label, price, was, code = o[0], o[1], o[2], (o[4] if len(o) > 4 else 0)
            pay = code if code and code < price else price
            if rx:
                if label != 'Regular': opts.append([label, pay, 0, 1])
            elif was > pay:
                m = re.search(r'package of (\d+)', label, re.I)
                opts.append([label, pay, was, int(m.group(1)) if m else 1])
        if opts:
            items.append([short(it[0], c['name']), opts, it[0]])
            seen.add((cid, it[0]))
    assert items, key
    rows.append({'cat': NAMES.get(key, c['name']), 'line': c['name'], 'group': group, 'rx': rx, 'items': items})
# nothing on the price list with a discount is missing
missing = [(c['id'], it[0]) for c in cats for it in c['items'] if any(o[2] > (o[4] if len(o) > 4 and o[4] else o[1]) for o in it[2]) and (c['id'], it[0]) not in seen]
assert not missing, missing
best = max(round((1 - o[1] / o[2]) * 100) for r in rows if not r['rx'] for i in r['items'] for o in i[1])
assert best == 70, best
lines = sum(len(i[1]) for r in rows for i in r['items'])

chev = re.search(r'class="v2-dd-btn"><span class="truncate">.*?</span>(<svg.*?</svg>)', s, re.S).group(1)
s = re.sub(r'16(?:<!-- -->)? treatments on sale', f'{len(rows)} treatments, {lines} packages on sale', s, count=1)
i = s.index('<ul role="list">', s.index('class="v2-panel'))
s = s[:i] + '<ul role="list" id="bx-rows" class="v2-rows-in"></ul>' + s[s.index('</ul>', i) + 5:]

# ---- before and after: gallery cases of treatments on this page, no prescription-drug cases
G = 'assets/before-after/'
CASES = [('Microneedling', 'Microneedling-2-e1762378165402.webp', 'x'), ('Laser acne', 'Laser-Acne-2-e1762378043163.webp', 'x'), ('Lip fillers', 'Lip-fillers-16292-e1762378105455.webp', 'x'),
         ('Fractional skin resurfacing', 'Fractional-skin-resurfacing-2-e1762377900809.webp', 'x'), ('PRP hair', 'PPR-Hair-6543-2-e1762378339135.webp', 'x'), ('Dermamelan', 'Dermamelan-2-e1762377844744.webp', 'x'),
         ('Aptos thread lift', 'aptos-sample-3.webp', 'one'), ('Chemical peel', 'Chemical-peel-1-e1762377797976.webp', 'x')]
for _, f, _ in CASES:
    assert (root / G / f).exists(), f
cards = ''
for i, (t, f, d) in enumerate(CASES, 1):
    pic = (f'<img src="{G}{f}" alt="{t}, before on top and after below" loading="lazy" draggable="false" class="bx-one"><b class="bx-lab" style="left:10px;top:10px">Before</b><b class="bx-lab" style="left:10px;top:calc(50% + 10px)">After</b>' if d == 'one' else
           f'<span class="bx-half"><img src="{G}{f}" alt="{t}, after" loading="lazy" draggable="false" style="left:-110.5%"></span><span class="bx-half bx-front"><img src="{G}{f}" alt="{t}, before" loading="lazy" draggable="false" style="left:-3.5%"></span>'
           f'<b class="bx-lab" style="left:10px;top:10px">Before</b><b class="bx-lab" style="right:10px;top:10px">After</b><i class="bx-line"></i><i class="bx-grip"></i><input type="range" min="0" max="100" value="50" aria-label="Compare before and after, {t}">')
    cards += f'<li class="bx-case"><div class="bx-frame">{pic}</div><p class="mt-3 flex items-baseline justify-between gap-3"><span class="font-aeonik text-[19px] leading-[1.2] text-ndm-ink">{t}</span><span class="shrink-0 whitespace-nowrap font-inter text-[13px] text-ndm-muted">Case {i:02d}</span></p></li>'
results = ('<section id="results" aria-labelledby="bx-res" class="scroll-mt-[64px] py-[clamp(68px,8.6vw,120px)]"><div class="px-[var(--gx)]"><div class="mx-auto flex max-w-[1180px] flex-wrap items-end justify-between gap-x-10 gap-y-5"><div>'
           '<p class="flex items-center gap-2.5 font-inter text-[11.5px] font-semibold uppercase tracking-[.17em] text-[color:var(--v-7A5A16)]"><i aria-hidden="true" class="size-[7px] rounded-full bg-[color:var(--v-C9A24E)]"></i>Before and after</p>'
           '<h2 id="bx-res" class="mt-3 font-aeonik text-[clamp(31px,3.6vw,50px)] font-normal leading-[1.06] tracking-[-0.03em] text-ndm-ink">Real results,<br><span class="tt-strong text-[color:var(--v-0C72AE)]">case by case</span></h2>'
           '<p class="mt-2.5 max-w-[52ch] font-inter text-[16px] leading-[1.6] text-ndm-muted">Treatments on this page, photographed at our clinics. Drag a photo to compare.</p></div>'
           '<a href="before-after.html" class="v2-add inline-flex items-center">See all before and after</a></div></div>'
           f'<ul role="list" class="bx-cases no-scrollbar">{cards}</ul>'
           '<p class="mt-5 font-inter text-[13.5px] text-ndm-muted" style="padding-inline:max(var(--gx),calc((100% - 1180px)/2))">Photos show individual cases. Individual results may vary.</p></section>')
s = s.replace('<section aria-labelledby="v2-faq-title"', results + '<section aria-labelledby="v2-faq-title"', 1)
s = s.replace('<span aria-hidden="true">The Clinics</span></span></a>', '<span aria-hidden="true">The Clinics</span></span></a><a href="#results" class="v2-nav"><span class="v2-roll"><span>Results</span><span aria-hidden="true">Results</span></span></a>', 1)

# ---- links to this folder's pages, the empty booking pop-up out, the script in
for a, b in {'before-after': 'before-after.html', 'about': 'about.html', 'privacy': 'privacy.html', 'terms': 'terms.html', '': 'index.html'}.items():
    s = s.replace(f'"http://localhost:3005/{a}"', f'"{b}"')
s = s.replace('href="#/book"', 'href="index.html#book"')
i = s.index('<div class="book-pop')
s = s[:i] + '</body></html>'
data = json.dumps({'start': START, 'end': END, 'first': FIRST, 'last': LAST, 'chev': chev, 'rows': rows}, ensure_ascii=False).replace('</', '<\\/')
s = s.replace('</body></html>', f'<script>const BX = {data};\n{(src / "boxing-day.js").read_text(encoding="utf-8")}</script>\n</body></html>')

head = re.sub(r'<!-- Static copy of .*? -->', '<!-- Boxing Day Sale (2026-12-22), built by src/build_boxing_day.py from holiday-sale.html -->', head, count=1, flags=re.S)
head = re.sub(r'<link[^>]*(?:rel="(?:icon|apple-touch-icon)"|localhost:3005/holiday-sale)[^>]*>', '', head)
head = re.sub(r'<meta property="og:url"[^>]*>', '', head)
head = head.replace('until Thu, Dec 24', f'{FIRST} to {LAST}').replace('Holiday Sale', 'Boxing Day Sale').replace('http://localhost:3005/assets/', 'assets/')
head = head.replace('</head>', '<meta name="robots" content="noindex, nofollow"><link rel="icon" href="assets/icons/logo-mark.svg"></head>', 1)
out = head + s
left = sorted(set(re.findall(r'(?:href|src)="http://localhost[^"]*', out)))
assert not left, left
assert 'Holiday' not in re.sub(r'<style.*?</style>', '', out, flags=re.S), 'Holiday left'
(root / 'boxing-day.html').write_text(out, encoding='utf-8')
print('wrote boxing-day.html', len(out), len(rows), 'treatments', lines, 'packages')
