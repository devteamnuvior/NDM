"""Build boxing-day-ali-v2.html (user, 2026-12-24): a copy of Ali's Boxing Day page with the user's changes on it. Ali's page
(web/src/app/boxing-day) and its plain copy (boxing-day-ali.html, this page's base) stay as they are.
  * header: "Boxing Day, $512 free gift with selected packages", what the gift is, "+ up to 70% off selected treatments", the film (VIDEO below);
  * the words: grammar, treatment names, "UP TO" on badges whose packages differ, the small print (NAMES and around it; prices are checked unchanged);
  * look: velvet green and gold in place of the site's blue (velvet() below, then the last part of the styles);
  * new section between the header and "New here?": the gift in two panels, "Clinic treatment" and "Home care";
  * price list: a one-line gift tag that names the clinic part; the pop-up shows the three gifts as slides; the gift bar is always on.
Styles: src/boxing-day-2.css. Every replaced piece is counted, so the build stops when Ali's page has changed.
usage: python3 src/build_boxing_day_2.py <NDM dir> <src dir>"""
import base64
import colorsys
import re
import sys
from pathlib import Path

ROOT, SRC = Path(sys.argv[1]), Path(sys.argv[2])
# the header's film, a light copy (1280 x 720, 13 MB) of the user's NDM-boxing-day-explainer-1080.mp4 (50 MB, not in git); empty: the empty box
VIDEO = 'assets/boxing/boxing-day-explainer.mp4'
VIDEO_POSTER = 'assets/boxing/boxing-day-explainer.webp'   # its cover, inside the page
VIDEO_LENGTH = '1:15'

s = (ROOT / 'boxing-day-ali.html').read_text()


def swap(old, new, times=1):
    global s
    n = s.count(old)
    assert n == times, f'{n} times instead of {times}: {old[:90]}'
    s = s.replace(old, new)


def svg(d, w=1.8):
    return (f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="{w}" stroke-linecap="round" '
            f'stroke-linejoin="round" aria-hidden="true">{d}</svg>')


CLINIC = svg('<path d="M4 21V6.5L12 3l8 3.5V21"/><path d="M2.5 21h19M9.5 21v-4.5h5V21M12 7.5v5M9.5 10h5"/>')
HOME = svg('<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5M10 20v-5.5h4V20"/>')
GIFT = svg('<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>')
NEXT = svg('<path d="M9 6l6 6-6 6"/>', 2.6)
PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a.8.8 0 0 0 1.2.7l11-6.8a.8.8 0 0 0 0-1.4l-11-6.8A.8.8 0 0 0 8 5.2z"/></svg>'

# ---- header
# the gift is the big figure, the percentage comes after it (user, 2026-12-24)
i = s.index('<small class="font-inter text-[12px]', s.index('id="v2-title"')); j = s.index('</h1>', i) + 5
assert '--to:70' in s[i:j] and s[i:j].endswith('<span class="bx-plus">+ $512 free Exosome treatment + 2 gifts</span></span></h1>'), s[i:j][-200:]
s = (s[:i] + '<b class="v2-gold g5-big">$512</b><span class="tt-strong g5-free text-[clamp(40px,4.6vw,62px)] text-white">free</span></span></h1>'
     '<p class="g5-with">gift with selected packages</p>'
     '<p class="g5-sub"><span>1 Exosome <b>clinic treatment</b></span> <span>+ 2 <b>home care gifts</b></span></p>'
     '<p class="g5-off">+ up to <b>70% off</b> <span>selected treatments</span></p>' + s[j:])
s, n = re.subn(r'<button type="button" aria-haspopup="dialog" class="bx-ghost max-sm:w-full">What is in the gift</button>',
               '<a href="#gift" class="bx-ghost g5-ghost max-sm:w-full">See your free gift</a>', s)
assert n == 1
if VIDEO:
    cover = 'data:image/webp;base64,' + base64.b64encode((ROOT / VIDEO_POSTER).read_bytes()).decode()
    box = (f'<div class="g5-video"><video src="{VIDEO}" poster="{cover}" playsinline preload="none" aria-label="The Boxing Day offer explained"></video>'
           f'<button type="button" class="g5-play"><span>{PLAY}Watch the offer <small>{VIDEO_LENGTH}</small></span></button></div>')
else:
    box = f'<div class="g5-video is-empty"><span class="pl">{PLAY}</span><span class="cs">Video coming soon</span></div>'
swap('<div aria-hidden="true" class="hidden lg:block"></div></div><div class="bx-facts">', box + '</div><div class="bx-facts">')

# ---- the gift: two panels, the clinic's and the home's, right after the header
def uri(f):
    return f'data:image/{"jpeg" if f.endswith("jpg") else "webp"};base64,' + base64.b64encode((ROOT / f).read_bytes()).decode()


# each photo is in the file once (data-pic); the script lends it to the other places that show it (data-gift).
# The treatment, and the two home gifts in use, on the page and in the pop-up (user, 2026-12-24)
PHOTOS = {'clinic': 'assets/home/v3/facial-1000.webp', 'mask-on': 'assets/boxing/gift-mask-on-face.jpg', 'oxy-on': 'assets/boxing/gift-oxybiome-model.webp'}


def pic(k, first, alt=''):
    return f'<img src="{uri(PHOTOS[k])}" data-pic="{k}" alt="{alt}">' if first else f'<img data-gift="{k}" alt="{alt}">'


def pair(first=True):
    """The two panels on the page, where the photos live."""
    h = 'h3'
    price = '<span class="g6-pr"><s>{}</s><em>Free</em></span>'
    return (f'<div class="g6-pair"><div class="g6-p is-clinic"><span class="ph">{pic("clinic", first, "A facial treatment at a clinic" if first else "")}</span>'
            f'<div class="tx"><{h}>{CLINIC}Clinic treatment</{h}><p class="nm">Exosome + 360° Retinol treatment</p>'
            f'<p class="d">A professional skin treatment, similar to a chemical peel.</p>{price.format("$399")}</div></div>'
            f'<div class="g6-p is-home"><{h}>{HOME}Home care</{h}><ul role="list">'
            f'<li><span class="ph">{pic("mask-on", first, "A sheet mask on the face")}</span><span class="tx"><b>1 Crystal Fiber Mask</b>{price.format("$65")}</span></li>'
            f'<li><span class="ph is-oxy">{pic("oxy-on", first, "Removing makeup with Oxybiome micellar water")}</span><span class="tx"><b>2 Oxybiome makeup removers</b>{price.format("$48")}</span></li>'
            '</ul></div></div>')


# no terms line here or in the pop-up (user, 2026-12-24): the page's own small print at the end has them
section = (f'<section id="gift" aria-labelledby="g6-title" class="g6"><div class="g6-in"><h2 id="g6-title">What’s inside <span>your free $512 gift?</span></h2>'
           f'{pair()}<div class="g6-foot"><a href="#vip-list" class="g6-cta">See packages with the gift</a></div></div></section>')
swap('</section><section id="clinic"', '</section>' + section + '<section id="clinic"')

# ---- the gift in the price list: a second badge beside the offer's, one button that opens the pop-up (user, 2026-12-24; it replaces the
# wide "+ Free $512 gift with this package" tag). On a package it names the package; on a heading it speaks of selected packages.
CURSOR = ('<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'
          '<g class="r"><path d="M14 4.1 12 6M5.1 8l-2.9-.8M6 12l-1.9 2M7.2 2.2 8 5.1"/></g>'
          '<path class="p" fill="currentColor" d="M9.04 9.69a.5.5 0 0 1 .65-.65l11 4.5a.5.5 0 0 1-.07.95l-4.35 1.04a1 1 0 0 0-.74.74l-1.04 4.35a.5.5 0 0 1-.95.07z"/></svg>')


def gift(where, label=''):
    return (f'<button type="button" aria-haspopup="dialog" aria-label="$512 free gift with {where}: an Exosome treatment in clinic and 2 home care gifts. See the gift" '
            f'class="bx-gs g6-tag"{label}><span class="a">+ $512 FREE</span><span class="b">See gift{CURSOR}</span></button>')


s, n = re.subn(r'<button type="button" aria-haspopup="dialog" aria-label="[^"]*" class="bx-gs is-narrow" data-label="[^"]*">.*?</button>', '', s)
s, tags = re.subn(r'<button type="button" aria-haspopup="dialog" aria-label="[^"]*" class="bx-gs is-wide" data-label="([^"]*)">.*?</button>',
                  lambda m: gift('this package', f' data-label="{m[1]}"'), s)
assert tags and n == tags, (n, tags)
s, heads = re.subn(r'(<div class="bx-mt">)(<span class="bx-wb(?: is-long)?">(?:(?!</div>).)*?<span class="b gf">.*?<span class="sr-only">with the free gift</span></span></span>)(?=<span class="bx-wp">)',
                   lambda m: f'{m[1]}<span class="g8-two">{m[2]}{gift("selected packages")}</span>', s, flags=re.S)
swap("all('.bx-gs').forEach((s) => s.addEventListener('click', () => show(s.dataset.label)));",
     "all('.bx-gs').forEach((s) => s.addEventListener('click', (e) => { e.stopPropagation(); show(s.dataset.label); }));")   # a badge on a heading never folds it

# ---- the pop-up: three slides, first to last, no loop (the page's script fills in the package's name and the button's words)
SLIDES = [('is-clinic', CLINIC, 'Clinic treatment', 'clinic', '1 Exosome + 360° Retinol treatment', 'A professional skin treatment, similar to a chemical peel. It may help skin look smoother and brighter.', '$399'),
          ('is-home', HOME, 'Home care', 'mask-on', '1 Crystal Fiber Mask', 'A hydrating sheet mask for a facial at home.', '$65'),
          ('is-home', HOME, 'Home care', 'oxy-on', '2 Oxybiome makeup removers', 'Micellar water that removes makeup and cleanses the skin in one step.', '$48')]
slides = ''.join(f'<li class="g7-s {cls}" aria-label="{k} of {len(SLIDES)}"><span class="ph is-{photo}">{pic(photo, False)}</span><div class="tx"><p class="wh">{icon}{where}</p>'
                 f'<h3>{name}</h3><p class="d">{text}</p><span class="g6-pr"><s>{value}</s><em>Free</em></span></div></li>'
                 for k, (cls, icon, where, photo, name, text, value) in enumerate(SLIDES, 1))
dots = ''.join(f'<button type="button" aria-label="Gift {k} of {len(SLIDES)}"></button>' for k in range(1, len(SLIDES) + 1))
i = s.index('<div class="bx-pop-in">'); j = s.index('<button type="button" aria-label="Close" class="bx-pop-x">')
s = (s[:i] + f'<div class="g7"><h2 id="bx-pop-title">Your free gift <span>$512 value</span></h2><ul role="list" class="g7-track" tabindex="0" aria-label="The three parts of the gift">{slides}</ul>'
     f'<div class="g7-nav"><span class="n" aria-live="polite">1 of {len(SLIDES)}</span><div class="dots">{dots}</div>'
     f'<button type="button" class="ar is-prev" aria-label="Previous gift">{NEXT}</button><button type="button" class="ar is-next" aria-label="Next gift">{NEXT}</button></div>'
     '<div class="g7-f"><div><span class="bx-pop-l" hidden></span><p class="bx-pop-with">Free with<b>selected Boxing Day packages</b></p></div>'
     f'<button type="button" class="bx-pop-cta">See the packages<span></span></button></div></div>' + s[j:])
SLIDER = """<script>(() => {
  const box = document.querySelector('.g7'), track = box.querySelector('.g7-track'), cards = [...track.children];
  const dots = [...box.querySelectorAll('.dots button')], prev = box.querySelector('.is-prev'), next = box.querySelector('.is-next');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let at = 0;
  const mark = (k) => {
    at = k;
    dots.forEach((d, i) => d.setAttribute('aria-current', String(i === k)));
    box.querySelector('.n').textContent = `${k + 1} of ${cards.length}`;
    prev.disabled = k === 0; next.disabled = k === cards.length - 1;
    cards.forEach((c, i) => { c.inert = i !== k; });
  };
  const go = (k, jump) => {
    k = Math.max(0, Math.min(cards.length - 1, k));
    track.scrollTo({ left: cards[k].offsetLeft - cards[0].offsetLeft, behavior: jump || calm.matches ? 'instant' : 'smooth' });
    if (jump) mark(k);
  };
  track.addEventListener('scroll', () => { const step = cards[1].offsetLeft - cards[0].offsetLeft; if (step) { const k = Math.round(track.scrollLeft / step); if (k !== at) mark(k); } }, { passive: true });
  prev.addEventListener('click', () => go(at - 1)); next.addEventListener('click', () => go(at + 1));
  dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
  document.addEventListener('keydown', (e) => { if (box.closest('[hidden]')) return; if (e.key === 'ArrowRight') { e.preventDefault(); go(at + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(at - 1); } });
  document.querySelector('.bx-ovl').addEventListener('gift-open', () => go(0, true));
  mark(0);
})();</script>"""
FILM = """<script>(() => {
  const box = document.querySelector('.g5-video'), film = box.querySelector('video'), play = box.querySelector('.g5-play');
  if (!film) return;
  play.addEventListener('click', () => { play.hidden = true; film.controls = true; film.focus(); film.play().catch(() => {}); });
  film.addEventListener('ended', () => { if (document.fullscreenElement) document.exitFullscreen(); film.controls = false; film.load(); play.hidden = false; });
})();</script>"""   # loads on the click only, with sound; back to its cover at the end
k = s.rindex('</body>')
s = s[:k] + SLIDER + FILM + s[k:]

# ---- the same words in the top line and the gift bar
swap('Free Exosome treatment + 2 gifts with selected packages', 'Free $512 gift with selected packages: Exosome clinic treatment + 2 home care gifts')
swap('<span class="bx-gx-more"> + 2 gifts</span>', '<span class="bx-gx-more"> + 2 home care gifts</span>')
s, n = re.subn(r'<small>\+ 2 gifts on packages with<svg.*?</svg></small>', '<small>+ 2 gifts with selected packages</small>', s, flags=re.S)
assert n == 1, n

# ---- the words (user, 2026-12-24: correct the grammar and the content freely). Names and wording only: never a price
swap('Selected packages come with a free Exosome treatment and two home care gifts.', 'Selected packages include a free $512 gift: an Exosome treatment and two home care gifts.')
swap('Packages marked with the gift come with a free Exosome treatment and two home care gifts.',
     'Packages marked “+ $512 free” include a free gift: an Exosome treatment in clinic and two home care gifts.')
swap('>See the clinic<br>', '>See our clinics<br>')
swap('4800 Yonge or 25 Sheppard Ave W', '4800 Yonge St or 25 Sheppard Ave W')
i = s.index('Boxing Day sale, Dec 26 to 31, at both clinics.'); j = s.index('</p>', i)
assert s[i:j].endswith('Individual results may vary.') and 'one gift per client, while quantities last' in s[i:j]
s = (s[:i] + 'Boxing Day sale, Dec 26 to 31, 2026, at both clinics. Discounts vary by treatment and package. The free $512 gift (one Exosome + 360° Retinol treatment in clinic, '
     'one Crystal Fiber Mask and two Oxybiome makeup removers) comes only with the packages marked “+ $512 free” on the price list; the 70% off PRP packages do not include it. '
     'The “+ $512” beside a saving is the regular value of this gift. One gift per client, while quantities last, collected in clinic once your clinician confirms the treatment suits your skin. Prices in CAD, before tax. '
     'Individual results may vary.' + s[j:])
i = s.index('id="vip-list"'); j = s.index('</section>', i)
L = s[i:j]
NAMES = {   # as on Ali's page: as it reads here
    'Nose lift/correction': 'Nose lift / correction', 'Fox eyebrow / eyebrow lift': 'Fox eye / eyebrow lift', 'Mid face': 'Midface',
    'Lower face or submental': 'Lower face or under the chin', 'Face - Mid &amp; Lower': 'Mid &amp; lower face', 'Face + neck': 'Face &amp; neck',
    'Aptos Model Call Assessment': 'Aptos model call assessment',
    'Skin Booster &amp; Bio-stimulators': 'Skin Boosters &amp; Bio-stimulators', 'Skin Booster - HA (Hyaluronic Acid)': 'Hyaluronic Acid (HA) Skin Booster',
    'Bio-Stimulator - Radiesse': 'Radiesse Bio-stimulator', 'Bio-Stimulator - Sculptra': 'Sculptra Bio-stimulator',
    'Bio-Stimulator - Hand Rejuvenation with Radiesse': 'Hand Rejuvenation with Radiesse',
    'Laser Vein Removal One Small Area': 'Laser Vein Removal (One Small Area)', 'Laser Vein Removal One Large Area': 'Laser Vein Removal (One Large Area)',
    'Microneedling-Face': 'Microneedling (Face)', 'Microneedling - Neck': 'Microneedling (Neck)', 'Microneedling with PRP - Face': 'Microneedling with PRP (Face)',
    'Microneedling with PDRN (Salmon DNA) - Face': 'Microneedling with PDRN, Salmon DNA (Face)', 'Microneedling with Exosomes - Face': 'Microneedling with Exosomes (Face)',
    'Laser Acne Full Face': 'Laser Acne Treatment (Full Face)', 'Laser Acne Upper Back': 'Laser Acne Treatment (Upper Back)',
    'Micro Laser Peel Face + Neck': 'Micro Laser Peel Face &amp; Neck', 'Micro Laser Peel Extra Small': 'Micro Laser Peel Extra Small Area',
    'Micro Laser Peel Small': 'Micro Laser Peel Small Area', 'Micro Laser Peel Medium': 'Micro Laser Peel Medium Area', 'Micro Laser Peel Large': 'Micro Laser Peel Large Area',
    '4D Rejuvalift Large': '4D Rejuvalift Large Area', 'Facial': 'Facials', 'Chemical Peel': 'Chemical Peels',
    'PURIFYING Light Peel': 'Purifying Light Peel', 'BRIGHTENING Medium Peel': 'Brightening Medium Peel', 'PRO Deep Peel': 'Pro Deep Peel',
    'Depigmenting Treatment': 'Depigmenting Treatments', 'PRP Scalp': 'PRP Scalp Treatment', 'Full face': 'Full Face',
    'Coolsculpting &amp; Tight Sculpting': 'CoolSculpting &amp; Tight Sculpting', 'Regular Treatment Zone': 'CoolSculpting Regular', 'Coolsculpting Mini': 'CoolSculpting Mini',
    'Coolsculpting Smooth': 'CoolSculpting Smooth', 'Coolsculpting Double': 'CoolSculpting Double',
    'Tight Sculpting - Small Area': 'Tight Sculpting (Small Area)', 'Tight Sculpting - Medium Area': 'Tight Sculpting (Medium Area)',
    'Toenail Fungus Removal': 'Toenail Fungus Treatment', '1 syringe': '1 Syringe', 'Single Session': 'Single session', '4 zones and more': '4 zones',
    'definition, volume, hydration': 'Definition, volume and hydration',
    'Cheeks (mid-face / cheek enhancement), Smile Lines (Nasolabial folds), Marionette Lines, Pre-jowl sulcus, Temples':
        'Cheeks (midface), smile lines (nasolabial folds), marionette lines, pre-jowl sulcus, temples',
    'Under-Eye Filler (Tear Trough), Chin Enhancement, Jawline Contouring': 'Under-eye (tear trough), chin, jawline',
    'SAVE $1,000': 'SAVE $1000', 'GET 50% OFF 2ND': 'GET 2ND 50% OFF'}
NAMES.update({m: m.removeprefix('LHR - ') for m in re.findall(r'<h4 class="bx-nm">(LHR - [^<]*)</h4>', L)})   # already under "Laser Hair Removal"
prices = re.findall(r'\$[\d,.]+', re.sub(r'<[^>]*>', ' ', L))
for old, new in NAMES.items():
    word = re.compile(r'(?<=[>"])' + re.escape(old) + r'(?=[<"])|(?<=Show or hide )' + re.escape(old.replace('Booster &amp;', 'Booster and')) + r'(?=")'
                      r'|(?<=data-label=")' + re.escape(old) + r'(?=, )|(?<=, )' + re.escape(old) + r'(?= · \$)')
    L, n = word.subn(new, L)
    assert n, old


def upto(m):
    """A heading's badge is its best offer: "UP TO" when the packages under it differ (Microneedling: 50% and 70%)."""
    under = {int(x) for x in re.findall(r'<div class="bx-cb"><span class="bx-wb[^"]*"><span class="a">(\d+)% OFF', m[0])}
    return re.sub(r'<span class="a">(\d+)% OFF', r'<span class="a">UP TO \1% OFF', m[0], count=1) if len(under) > 1 else m[0]


L = re.sub(r'<div id="t-[^"]*" class="bx-wi">.*?</ul></div>', upto, L, flags=re.S)      # each treatment, then each category
L = re.sub(r'<li id="c-[^"]*" class="bx-wg">.*?(?=<li id="c-|$)', upto, L, flags=re.S)
assert [x.replace(',', '') for x in prices] == re.findall(r'\$[\d.]+', re.sub(r'<[^>]*>', ' ', L)), 'a price changed'


def plus(m):
    """A package with a saving and the gift: "You save $1000 + $512" (user). Never on a package without the gift."""
    return re.sub(r'<small>(You save \$[\d.]+)</small>', r'<small class="g6-save">\1 <span>+ $512</span></small>', m[0]) if 'g6-tag' in m[0] else m[0]


L = re.sub(r'<li class="bx-wc[^"]*">.*?</li>', plus, L, flags=re.S)
assert L.count('class="g6-save"') == 51, L.count('class="g6-save"')
s = s[:i] + L + s[j:]

# ---- the copy's script: the second button goes to the new section, the gift bar is always on, the pop-up opens on its first slide
swap("one('.bx-ghost').addEventListener('click', () => show());", '')
swap("const sync = () => { const on = ovl.hidden && cta.getBoundingClientRect().bottom < 0;", "const sync = () => { const on = true;")
swap("ovl.hidden = false; sync();", "ovl.hidden = false; ovl.dispatchEvent(new Event('gift-open')); sync();")
swap('class="bx-gx" tabindex="-1"', 'class="bx-gx is-on"')
swap("const pics = all('.bx-pop-it > img', ovl).map((i) => i.src);", "const pics = Object.fromEntries(all('img[data-pic]').map((i) => [i.dataset.pic, i.src]));")
swap("""all('a[href="#vip-list"], a[href="#clinic"]')""", """all('a[href="#vip-list"], a[href="#clinic"], a[href="#gift"]')""")

# ---- velvet green and gold in place of the blue (user, 2026-12-24): every blue of the page's styles, never the photos
def velvet(r, g, b):
    h, l, st = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    if not 185 <= h * 360 <= 235 or st < .28: return r, g, b
    if l >= .9: nh, ns, nl = 44, .42, l                     # pale blue: ivory
    elif l >= .5 and st > .4: nh, ns, nl = 42, .6, l        # sky blue: gold
    elif l >= .17: nh, ns, nl = 158, .54, l * .52           # the blue accent: velvet green
    else: nh, ns, nl = 158, .56, l                          # navy: deep green
    return tuple(round(x * 255) for x in colorsys.hls_to_rgb(nh / 360, nl, ns))


def recolour(t):
    def hexa(m):
        d = m[1] if len(m[1]) > 4 else ''.join(c * 2 for c in m[1])
        v = velvet(*(int(d[k:k + 2], 16) for k in (0, 2, 4)))
        return m[0] if v == tuple(int(d[k:k + 2], 16) for k in (0, 2, 4)) else '#%02X%02X%02X' % v + d[6:]
    t = re.sub(r'(?<![&\w])#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b', hexa, t)
    return re.sub(r'(rgba?\()(\d+)([ ,]+)(\d+)([ ,]+)(\d+)', lambda m: '%s%d%s%d%s%d' % (m[1], (v := velvet(int(m[2]), int(m[4]), int(m[6])))[0], m[3], v[1], m[5], v[2]), t)


def logo(m):   # the clinic's logo, as on the other sale pages: its two blues in the page's colours
    t = base64.b64decode(m[1]).decode()
    if '#0a81c4' not in t.lower(): return m[0]
    for old, new in (('#00b2e8', '#C9A24E'), ('#00a9e6', '#C9A24E'), ('#0a81c4', '#1A5A41')): t = re.sub(old, new, t, flags=re.I)
    return 'data:image/svg+xml;base64,' + base64.b64encode(t.encode()).decode()


i = s.index('</head>')
s = s[:i] + '<style>\n' + (SRC / 'boxing-day-2.css').read_text() + '</style>' + s[i:]
s = ''.join(part if k % 2 else recolour(part) for k, part in enumerate(re.split(r'(data:[a-z]+/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+)', s)))
s, n = re.subn(r'data:image/svg\+xml;base64,([A-Za-z0-9+/=]+)', logo, s)
assert n >= 2, n
s = re.sub(r'<!-- Static copy of .*?-->', '<!-- Generated by src/build_boxing_day_2.py from boxing-day-ali.html: Ali\'s Boxing Day page with the user\'s changes. Never edit by hand. -->', s, count=1, flags=re.S)
(ROOT / 'boxing-day-ali-v2.html').write_text(s)
print(f'boxing-day-ali-v2.html {len(s) // 1024} KB, {tags} packages and {heads} headings with the gift badge, video {"on" if VIDEO else "box empty"}')
