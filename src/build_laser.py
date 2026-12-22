"""Build laser-hair-removal.html (user, 2026-12-22): the live page's words in the Botox page's sections, with the body map and the
price list it opens (src/laser-ui.jsx). Built from promotion.html with the Botox page's look (css and SPACING of build_procedure.py).
Run tools/prerender.py after it (rebuild_all.sh pre does).
usage: python3 src/build_laser.py <NDM dir> <src dir>"""
import json
import re
import sys
from pathlib import Path

root, src = Path(sys.argv[1]), Path(sys.argv[2])
s = (root / 'promotion.html').read_text(encoding='utf-8')
s = re.sub(r'\n<script type="application/ld\+json" id="ld-crumbs">.*?</script>', '', s, count=1)
ui = '\n'.join((src / f).read_text(encoding='utf-8') for f in ['procedure-ui.jsx', 'journey-ui.jsx', 'treatment-ui.jsx', 'media-ui.jsx', 'laser-ui.jsx'])
proc = (src / 'build_procedure.py').read_text(encoding='utf-8')
CSS = re.search(r"\ncss = '''(.*?)'''", proc, re.S).group(1) + re.search(r'const MEDIA_CSS = `(.*?)`;', ui, re.S).group(1) + re.search(r"\nSPACING = '''(.*?)'''", proc, re.S).group(1)
CSS += re.search(r'const LHR_CSS = `(.*?)`;', ui, re.S).group(1)
OUT = 'laser-hair-removal.html'

# every line of the price list belongs to exactly one body part of the page
zones = re.search(r'const LHR_ZONES = \[(.*?)\n\];', ui, re.S).group(1)
zoned = [x for m in re.findall(r'items: \[(.*?)\] \}', zones) for x in re.findall(r"'([^']+)'", m)]
data = (src / 'pricing-data.jsx').read_text(encoding='utf-8')
cat = data[data.index("id: 'laser-hair-removal'"):]
listed = re.findall(r"^    \['([^']+)', '", cat[:cat.index('\n  ] }')], re.M)
assert sorted(zoned) == sorted(listed), set(zoned) ^ set(listed)

SITE = 'https://newdermamedlaserclinic.com/'
URL = SITE + 'laser/laser-hair-removal'
TITLE = 'Laser Hair Removal Toronto, Free Consultation | NewDermaMed'
DESC = 'Laser hair removal in Toronto for the face and body, with prices for 37 areas. Free consultation at our Uptown (Yonge & Sheppard) and Downtown (Bay & College) clinics.'
faqs = re.findall(r"\['(.+?)', '(.+?)'\],?", re.search(r'\n  faqs: \[\n(.*?)\n  \],\n\};', (src / 'laser-ui.jsx').read_text(encoding='utf-8'), re.S).group(1))
assert len(faqs) == 5, len(faqs)
H = lambda x: x.replace('&', '&amp;').replace('"', '&quot;').replace('<', '&lt;')
ld = {'@context': 'https://schema.org', '@graph': [
    {'@type': 'MedicalWebPage', '@id': URL + '#webpage', 'url': URL, 'name': TITLE, 'description': DESC, 'inLanguage': 'en-CA', 'breadcrumb': {'@id': URL + '#breadcrumb'}},
    {'@type': 'MedicalProcedure', 'name': 'Laser hair removal', 'procedureType': 'https://schema.org/NoninvasiveProcedure', 'bodyLocation': 'Face and body'},
    {'@type': 'BreadcrumbList', '@id': URL + '#breadcrumb', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE},
        {'@type': 'ListItem', 'position': 2, 'name': 'Procedures', 'item': SITE + 'procedures'},
        {'@type': 'ListItem', 'position': 3, 'name': 'Laser Hair Removal', 'item': URL}]},
    {'@type': 'FAQPage', 'mainEntity': [{'@type': 'Question', 'name': q, 'acceptedAnswer': {'@type': 'Answer', 'text': a}} for q, a in faqs]}]}
HEAD = (f'<link rel="canonical" href="{URL}">\n<meta property="og:title" content="{H(TITLE)}">\n<meta property="og:description" content="{H(DESC)}">\n'
        f'<meta property="og:url" content="{URL}">\n<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>')
s = s.replace('<title>Promotions, NewDermaMed Toronto</title>', f'<title>{H(TITLE)}</title>', 1)
m = re.search(r'<meta name="description" content="[^"]*">', s)
s = s.replace(m.group(0), f'<meta name="description" content="{H(DESC)}">\n{HEAD}', 1)
i = s.rindex('</style>', 0, s.index('<script src="https://unpkg.com/react@18.3.1/umd/react.production.min.js" crossorigin></script>'))
s = s[:i] + CSS + s[i:]

# the Botox page's App, with this page's data and sections
app = re.search(r"\napp = r'''(.*?)'''", proc, re.S).group(1)
a, b = app.index('        <TxNav p={PROC} />'), app.index('      </main>')
app = (app[:a] + '''        <TxNav p={LHR} />
        <LaserMap p={LHR} />
        <TxIntro p={LHR} />
        <ProcOverview p={LHR} />
        <ProcChoose p={LHR} />
        <LaserPrices p={LHR} />
        <TxWhy p={LHR} />
        <TxFilm p={LHR} />
        <Team />
        <PromoReviews />
        <TxVisit p={LHR} />
        <ProcAnalysis />
        <Faq items={LHR.faqs} lead={<>{LHR.faq.lead}<br /></>} strong={LHR.faq.strong} intro={LHR.faq.sub} />
''' + app[b:]).replace('PROC', 'LHR')
a = s.index('\nfunction App() {')
s = s[:a] + '\n' + ui + '\n' + app + s[s.index('ReactDOM.createRoot', a):]
(root / OUT).write_text(s, encoding='utf-8')
print('wrote', OUT, len(s), len(listed), 'areas')
