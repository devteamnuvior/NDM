"""Build the category guides (user, 2026-12-18): injectables.html, skin.html, body.html, veins.html, hair-loss.html. One long page per
Procedures menu category, every treatment of the category with its own section (its id is the menu slug, so the menu opens it).
Words: src/guides/<id>.json. Page: src/guide-ui.jsx, ending with the shared PageEnd (src/page-end-ui.jsx). Photos, which price-list
line gives each "from" price, and treatments with a page of their own are set here (GUIDES). Built from promotion.html with the
title, description, canonical address and structured data (MedicalWebPage, ItemList, FAQPage, BreadcrumbList) in the head.
usage: python3 src/build_guides.py <NDM dir> <src dir> [id ...]"""
import json
import re
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
from shellpage import make_page

root, src = Path(sys.argv[1]), Path(sys.argv[2])
only = sys.argv[3:]
SITE = 'https://newdermamedlaserclinic.com/'
UPDATED = 'December 18, 2026'
M = 'assets/home/menu/'

# per guide: file, menu label, header photo, and per treatment (menu slug) its photo [src, focus], price-list line [category, treatment]
# and its own page when it has one
GUIDES = {
    'injectables': {
        'file': 'injectables.html', 'label': 'Injectables', 'hero': M + 'skin-boosters.jpg', 'heroPos': '50% 35%',
        'heroAlt': 'A provider giving a skin booster treatment at NewDermaMed', 'faq': ['Injectables,', 'your questions answered'],
        'img': {'botox': ['assets/botox/hero.jpg', '50% 30%'], 'dysport': ['assets/botox/benefits.webp', '55% 35%'],
                'juvederm': [M + 'dermal-fillers.jpg', '50% 40%'], 'dermal-fillers': ['assets/treatments/lip-filler.jpg', '50% 50%'],
                'lip-augmentation': [M + 'lip-fillers.jpg', '50% 50%'], 'tear-trough-correction': [M + 'under-eye-filler.jpg', '50% 40%'],
                'radiesse': [M + 'radiesse.jpg', '50% 40%'], 'sculptra': [M + 'sculptra.jpg', '50% 40%'],
                'mesotherapy-skin-boosters': ['assets/treatments/skin-booster.jpg', '50% 40%']},
        'price': {'botox': ['botox-dysport', 'Botox Cosmetic'], 'dysport': ['botox-dysport', 'Dysport'], 'juvederm': ['dermal-fillers'],
                  'dermal-fillers': ['dermal-fillers'], 'lip-augmentation': ['dermal-fillers', 'Lip Enhancement'],
                  'radiesse': ['skin-booster-and-bio-stimulators', 'Bio-Stimulator – Radiesse'], 'hand-rejuvenation': ['skin-booster-and-bio-stimulators', 'Hand Rejuvenation'],
                  'sculptra': ['skin-booster-and-bio-stimulators', 'Sculptra'], 'mesotherapy-skin-boosters': ['skin-booster-and-bio-stimulators', 'Skin Booster']},
        'page': {'botox': 'botox.html'},
    },
    'skin': {
        'file': 'skin.html', 'label': 'Skin', 'hero': 'assets/home/v3/skinx-1366.webp', 'heroPos': '50% 10%',
        'heroAlt': 'Close view of clear, even skin', 'faq': ['Skin treatments,', 'your questions answered'],
        'img': {'visia-skin-analysis': [M + 'visia-skin-analysis.jpg', '50% 40%'], 'microneedling': [M + 'microneedling.jpg', '50% 40%'],
                'microneedling-with-prp': ['assets/treatments/microneedling.jpg', '50% 40%'], 'age-element-facial': ['assets/treatments/age-element-facial.jpg', '50% 40%'],
                'glass-glow-facial': [M + 'medical-facials.jpg', '50% 40%'], 'chemical-peels': [M + 'chemical-peels.jpg', '50% 40%'],
                'cosmelan': [M + 'cosmelan-dermamelan.jpg', '50% 40%'], 'micro-laser-peel': ['assets/treatments/laser-resurfacing.jpg', '50% 40%'],
                'laser-skin-resurfacing': [M + 'laser-skin-resurfacing.jpg', '50% 40%'], 'photo-rejuvenation': [M + 'photo-rejuvenation.jpg', '50% 40%'],
                '4d-rejuvalift': [M + 'laser-rejuvenation.jpg', '50% 40%'], 'skin-tightening': [M + 'laser-skin-tightening.jpg', '50% 40%'],
                'laser-acne-treatment': [M + 'laser-acne-treatment.jpg', '50% 40%']},
        'price': {'microneedling': ['microneedling', 'Microneedling-Face'], 'microneedling-with-prp': ['microneedling', 'Microneedling with PRP'],
                  'microneedling-with-pdrn': ['microneedling', 'Microneedling with PDRN'], 'exosome-skin-therapy': ['microneedling', 'Microneedling with Exosomes'],
                  'age-element-facial': ['facial', 'Age Element'], 'purifying-acne-relief-facial': ['facial', 'Purifying Acne Relief'], 'glass-glow-facial': ['facial', 'Glass Glow'],
                  'chemical-peels': ['chemical-peel'], 'acnelan': ['chemical-peel', 'Acnelan'], 'cosmelan': ['depigmenting-treatment', 'Cosmelan'],
                  'dermamelan': ['depigmenting-treatment', 'Dermamelan'], 'micro-laser-peel': ['laser-skin-resurfacing', 'Micro Laser Peel'],
                  'laser-skin-resurfacing': ['laser-skin-resurfacing'], 'photo-rejuvenation': ['photo-rejuvenation'], '4d-rejuvalift': ['4d-rejuvalift'],
                  'laser-rejuvenation': ['2d-3d-laser-rejuvenation'], 'skin-tightening': ['2d-3d-laser-skin-tightening'], 'latisse': ['latisse'],
                  'laser-acne-treatment': ['laser-acne-treatment']},
        'page': {'wrinkle-treatments': 'wrinkles-fine-lines.html'},
    },
    'body': {
        'file': 'body.html', 'label': 'Body', 'hero': M + 'coolsculpting.jpg', 'heroPos': '50% 45%',
        'heroAlt': 'A CoolSculpting body contouring treatment', 'faq': ['Body treatments,', 'your questions answered'],
        'img': {'coolsculpting': [M + 'coolsculpting.jpg', '50% 45%'], 'tightsculpting': [M + 'tightsculpting.jpg', '50% 45%'],
                'non-surgical-bbl': [M + 'non-surgical-bbl.jpg', '50% 45%']},
        'price': {'coolsculpting': ['coolsculpting-tight-sculpting', 'Coolsculpting'], 'tightsculpting': ['coolsculpting-tight-sculpting', 'Tight Sculpting'],
                  'non-surgical-bbl': ['non-surgical-butt-lift', 'Non-Surgical Butt Lift'], 'hip-dip-contouring': ['non-surgical-butt-lift', 'Hip Dip'],
                  'hyperhidrosis': ['botox-dysport', 'Hyperhidrosis'], 'vaginal-tightening': ['laser-vaginal-tightening'],
                  'nail-fungus-treatment': ['toenail-fungus-removal'], 'snoring-treatment': ['snoring-treatment']},
        'page': {},
    },
    'veins': {
        'file': 'veins.html', 'label': 'Veins', 'hero': M + 'laser-vein-removal.jpg', 'heroPos': '50% 45%',
        'heroAlt': 'A laser vein treatment on the legs', 'faq': ['Vein treatment,', 'your questions answered'],
        'img': {'spider-vein-removal': [M + 'laser-vein-removal.jpg', '50% 45%'], 'sclerotherapy': [M + 'sclerotherapy.jpg', '50% 45%'],
                'venaseal': [M + 'venaseal.jpg', '50% 45%']},
        'price': {'spider-vein-removal': ['laser-vein']},
        'page': {},
    },
    'hair-loss': {
        'file': 'hair-loss.html', 'label': 'Hair Loss', 'hero': M + 'prp-hair-restoration.jpg', 'heroPos': '50% 40%',
        'heroAlt': 'A PRP hair restoration treatment on the scalp', 'faq': ['Hair loss,', 'your questions answered'],
        'img': {'prp-hair-restoration': [M + 'prp-hair-restoration.jpg', '50% 40%'], 'laser-hair-rejuvenation': [M + 'laser-hair-rejuvenation.jpg', '50% 40%']},
        'price': {'prp-hair-restoration': ['hair-loss', 'PRP Scalp'], 'laser-hair-rejuvenation': ['hair-loss', 'Laser Hair Rejuvenation'], 'hair-loss-treatments': ['hair-loss']},
        'page': {},
    },
}

# before and after cases per guide, from the gallery (user, 2026-12-22); none for veins (the gallery has none) and none of a
# prescription drug
GALLERY = {c['src'].split('/')[-1]: c for c in json.loads((src / 'before-after-data.json').read_text(encoding='utf-8'))['cases']}
CASES = {
    'injectables': [('Lip fillers', 'Lip-fillers-1-'), ('Lip fillers', 'Lip-fillers-16292-'), ('Lip fillers', 'Lip-fillers-21967-'),
                    ('Tear trough', 'Tear-Troughs-16681-1-'), ('Tear trough', 'Tear-Troughs-17133-'), ('Tear trough', 'Tear-Troughs-17407-')],
    'skin': [('Microneedling', 'Microneedling-2-'), ('Laser acne', 'Laser-Acne-2-'), ('Fractional resurfacing', 'Fractional-skin-resurfacing-2-'),
             ('Dermamelan®', 'Dermamelan-2-'), ('Chemical peel', 'Chemical-peel-1-'), ('Mole removal', 'Mole-removal-41946-')],
    'body': [('Stretch marks', 'Stretch-Marks-2-'), ('Stretch marks', 'Stretch-Marks-3-'), ('Stretch marks', 'Stretch-Marks-4-')],
    'hair-loss': [('PRP hair', 'PPR-Hair-6543-2-'), ('PRP hair', 'PPR-Hair-6543-e'), ('PRP hair', 'PPR-Hair-24715-')],
}


def cases(gid):
    out = []
    for treat, start in CASES.get(gid, []):
        f = [k for k in GALLERY if k.startswith(start)]
        assert len(f) == 1, (start, f)
        out.append([treat, 'assets/before-after/' + f[0], GALLERY[f[0]].get('dir', 'x')])
    return out


GUIDE_CSS = '''
  /* category guides (user, 2026-12-18) */
  main{--tx:max(var(--gx),calc((100% - 1180px) / 2))}
  [data-page="guide"] .g-glass{background:rgba(255,255,255,.78);-webkit-backdrop-filter:blur(16px) saturate(140%);backdrop-filter:blur(16px) saturate(140%);box-shadow:0 24px 50px -30px rgba(27,36,43,.45),inset 0 0 0 1px rgba(255,255,255,.6)}
  [data-page="guide"] .g-answer{background:linear-gradient(135deg,rgba(38,177,231,.10),rgba(15,128,195,.05));box-shadow:inset 3px 0 0 #0F80C3}
  [data-page="guide"] .g-item:first-child{border-top:0}
  [data-page="guide"] .g-table thead th:first-child{z-index:1}
  [data-page="guide"] .g-table tbody tr:hover th,[data-page="guide"] .g-table tbody tr:hover td{background:#F7FAFC}
'''

H = lambda x: x.replace('&', '&amp;').replace('"', '&quot;').replace('<', '&lt;')
slug = lambda s: re.sub(r'(^-|-$)', '', re.sub(r'[^a-z0-9]+', '-', re.sub(r'[®™]', '', s.lower())))
shared = '\n'.join((src / f).read_text(encoding='utf-8') for f in ['procedure-ui.jsx', 'treatment-ui.jsx', 'page-end-ui.jsx', 'subnav-ui.jsx', 'guide-ui.jsx'])

for gid, cfg in GUIDES.items():
    if only and gid not in only:
        continue
    f = src / 'guides' / f'{gid}.json'
    if not f.exists():
        print('skipped', gid, '(no words yet)')
        continue
    g = json.loads(f.read_text(encoding='utf-8'))
    items = [t for grp in g['groups'] for t in grp['items']]
    meta = {'img': cfg['img'], 'price': cfg['price'], 'page': cfg['page'], 'hero': cfg['hero'], 'heroPos': cfg['heroPos'], 'heroAlt': cfg['heroAlt'],
            'cases': cases(gid), 'updated': UPDATED, 'faqLead': cfg['faq'][0], 'faqStrong': cfg['faq'][1]}
    ui = shared + '\nconst G = ' + json.dumps(g, ensure_ascii=False) + ';\nconst GUIDE_META = ' + json.dumps(meta, ensure_ascii=False) + ';\n'
    out = cfg['file']
    make_page(root, out, g['seoTitle'], g['seoDescription'], ui, GUIDE_CSS, 'GuidePage', f"[['Procedures', 'procedures.html'], '{cfg['label']}']", noindex=False)

    # canonical address, social tags and structured data in the head
    url = SITE + out
    ld = {'@context': 'https://schema.org', '@graph': [
        {'@type': 'MedicalWebPage', '@id': url + '#webpage', 'url': url, 'name': g['seoTitle'], 'description': g['seoDescription'], 'inLanguage': 'en-CA',
         'lastReviewed': '2026-12-18', 'breadcrumb': {'@id': url + '#breadcrumb'},
         'publisher': {'@type': 'MedicalClinic', 'name': 'NewDermaMed', 'url': SITE}},
        {'@type': 'ItemList', 'name': f"{cfg['label']} treatments at NewDermaMed", 'itemListElement': [
            {'@type': 'ListItem', 'position': i + 1, 'name': re.sub(r'[®™]', '', t['name']), 'url': f"{url}#{slug(t['menu'])}"} for i, t in enumerate(items)]},
        {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in g['quick'] + g['faqs']]},
        {'@type': 'BreadcrumbList', '@id': url + '#breadcrumb', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE},
            {'@type': 'ListItem', 'position': 2, 'name': 'Procedures', 'item': SITE + 'procedures.html'},
            {'@type': 'ListItem', 'position': 3, 'name': cfg['label'], 'item': url}]},
    ]}
    p = root / out
    s = p.read_text(encoding='utf-8')
    head = (f'<link rel="canonical" href="{url}">\n<meta property="og:type" content="article">\n<meta property="og:title" content="{H(g["seoTitle"])}">\n'
            f'<meta property="og:description" content="{H(g["seoDescription"])}">\n<meta property="og:url" content="{url}">\n'
            f'<meta property="og:image" content="{SITE + cfg["hero"]}">\n<meta name="twitter:card" content="summary_large_image">\n'
            f'<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>\n')
    m = re.search(r'<meta name="description" content="[^"]*">\n', s)
    s = s[:m.end()] + head + s[m.end():]
    p.write_text(s, encoding='utf-8')
    print(' ', out, len(items), 'treatments')
