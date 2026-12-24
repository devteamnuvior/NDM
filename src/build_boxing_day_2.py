"""Build boxing-day-ali-v2.html (user, 2026-12-24): a copy of Ali's Boxing Day page with the user's changes on it. Ali's page
(web/src/app/boxing-day) and its plain copy (boxing-day-ali.html, this page's base) stay as they are.
  * header: "Boxing Day, up to 70% off, + $512 free", what the $512 is, and an empty video box on the right (VIDEO below);
  * new section between the header and "New here?": the gift in two panels, "Done in our clinic" and "Yours to take home";
  * price list: a one-line gift tag that names the clinic part; the pop-up shows the three gifts as slides; the gift bar is always on.
Styles: src/boxing-day-2.css. Every replaced piece is counted, so the build stops when Ali's page has changed.
usage: python3 src/build_boxing_day_2.py <NDM dir> <src dir>"""
import base64
import re
import sys
from pathlib import Path

ROOT, SRC = Path(sys.argv[1]), Path(sys.argv[2])
VIDEO = ''          # the header's film, for example 'assets/boxing/header.mp4'; empty: the empty box
VIDEO_POSTER = ''   # its first picture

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
swap('<span class="bx-plus">+ $512 free Exosome treatment + 2 gifts</span></span></h1>',
     '<span class="g5-plus">+ $512 free</span></span></h1>'
     '<p class="g5-sub"><span>1 Exosome <b>clinic treatment</b></span> <span>+ 2 free <b>home care gifts</b></span></p>')
s, n = re.subn(r'<button type="button" aria-haspopup="dialog" class="bx-ghost max-sm:w-full">What is in the gift</button>',
               '<a href="#gift" class="bx-ghost g5-ghost max-sm:w-full">See your free gifts</a>', s)
assert n == 1
if VIDEO:
    box = f'<div class="g5-video"><video src="{VIDEO}" poster="{VIDEO_POSTER}" controls playsinline preload="metadata"></video></div>'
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
            f'<div class="tx"><{h}>{CLINIC}Done in our clinic</{h}><p class="nm">Exosome + 360° Retinol treatment</p>'
            f'<p class="d">A treatment visit, like a chemical peel.</p>{price.format("$399")}</div></div>'
            f'<div class="g6-p is-home"><{h}>{HOME}Yours to take home</{h}><ul role="list">'
            f'<li><span class="ph">{pic("mask-on", first, "A sheet mask on the face")}</span><span class="tx"><b>1 Crystal Fiber Mask</b>{price.format("$65")}</span></li>'
            f'<li><span class="ph is-oxy">{pic("oxy-on", first, "Removing makeup with Oxybiome micellar water")}</span><span class="tx"><b>2 Oxybiome makeup removers</b>{price.format("$48")}</span></li>'
            '</ul></div></div>')


TERMS = 'On selected packages. One gift per client, while quantities last. Individual results may vary.'
section = (f'<section id="gift" aria-labelledby="g6-title" class="g6"><div class="g6-in"><h2 id="g6-title">$512 free <span>with selected packages</span></h2>'
           f'{pair()}<div class="g6-foot"><a href="#vip-list" class="g6-cta">See packages with the gift</a><p>{TERMS}</p></div></div></section>')
swap('</section><section id="clinic"', '</section>' + section + '<section id="clinic"')

# ---- the gift in a price row: an extra that comes with the package, with a button that opens the pop-up
ARIA = '$512 free gift with this package: Exosome treatment in clinic and 2 home care gifts. See the gift'
inner = f'{GIFT}<span class="t"><b>+ $512 free gift</b> <span>with this package</span></span><span class="see">See gift</span>'
s, n = re.subn(r'<button type="button" aria-haspopup="dialog" aria-label="[^"]*" class="bx-gs (is-wide|is-narrow)" data-label="([^"]*)">.*?</button>',
               lambda m: f'<button type="button" aria-haspopup="dialog" aria-label="{ARIA}" class="bx-gs g6-tag {m[1]}" data-label="{m[2]}">{inner}</button>', s)
assert n and n % 2 == 0, n
tags = n // 2

# ---- the pop-up: three slides, first to last, no loop (the page's script fills in the package's name and the button's words)
SLIDES = [('is-clinic', CLINIC, 'Done in our clinic', 'clinic', '1 Exosome + 360° Retinol treatment', 'A treatment visit at our clinic, like a chemical peel. It may help skin look smoother and brighter.', '$399'),
          ('is-home', HOME, 'Yours to take home', 'mask-on', '1 Crystal Fiber Mask', 'A hydrating sheet mask to use at home.', '$65'),
          ('is-home', HOME, 'Yours to take home', 'oxy-on', '2 Oxybiome makeup removers', 'Micellar water that removes makeup and cleanses in one step.', '$48')]
slides = ''.join(f'<li class="g7-s {cls}" aria-label="{k} of {len(SLIDES)}"><span class="ph is-{photo}">{pic(photo, False)}</span><div class="tx"><p class="wh">{icon}{where}</p>'
                 f'<h3>{name}</h3><p class="d">{text}</p><span class="g6-pr"><s>{value}</s><em>Free</em></span></div></li>'
                 for k, (cls, icon, where, photo, name, text, value) in enumerate(SLIDES, 1))
dots = ''.join(f'<button type="button" aria-label="Gift {k} of {len(SLIDES)}"></button>' for k in range(1, len(SLIDES) + 1))
i = s.index('<div class="bx-pop-in">'); j = s.index('<button type="button" aria-label="Close" class="bx-pop-x">')
s = (s[:i] + f'<div class="g7"><h2 id="bx-pop-title">Your free gift <span>$512 value</span></h2><ul role="list" class="g7-track" tabindex="0" aria-label="The three parts of the gift">{slides}</ul>'
     f'<div class="g7-nav"><span class="n" aria-live="polite">1 of {len(SLIDES)}</span><div class="dots">{dots}</div>'
     f'<button type="button" class="ar is-prev" aria-label="Previous gift">{NEXT}</button><button type="button" class="ar is-next" aria-label="Next gift">{NEXT}</button></div>'
     '<div class="g7-f"><div><span class="bx-pop-l" hidden></span><p class="bx-pop-with">Free with<b>selected Boxing Day packages</b></p></div>'
     f'<button type="button" class="bx-pop-cta">See the packages<span></span></button></div><p class="g7-t">{TERMS}</p></div>' + s[j:])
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
k = s.rindex('</body>')
s = s[:k] + SLIDER + s[k:]

# ---- the same words in the top line and the gift bar
swap('Free Exosome treatment + 2 gifts with selected packages', '$512 free with selected packages: Exosome clinic treatment + 2 home care gifts')
swap('<span class="bx-gx-more"> + 2 gifts</span>', '<span class="bx-gx-more"> + 2 home gifts</span>')
swap('<small>+ 2 gifts on packages with', '<small>+ 2 home gifts on packages with')

# ---- the copy's script: the second button goes to the new section, the gift bar is always on, the pop-up opens on its first slide
swap("one('.bx-ghost').addEventListener('click', () => show());", '')
swap("const sync = () => { const on = ovl.hidden && cta.getBoundingClientRect().bottom < 0;", "const sync = () => { const on = true;")
swap("ovl.hidden = false; sync();", "ovl.hidden = false; ovl.dispatchEvent(new Event('gift-open')); sync();")
swap('class="bx-gx" tabindex="-1"', 'class="bx-gx is-on"')
swap("const pics = all('.bx-pop-it > img', ovl).map((i) => i.src);", "const pics = Object.fromEntries(all('img[data-pic]').map((i) => [i.dataset.pic, i.src]));")
swap("""all('a[href="#vip-list"], a[href="#clinic"]')""", """all('a[href="#vip-list"], a[href="#clinic"], a[href="#gift"]')""")
i = s.index('</head>')
s = s[:i] + '<style>\n' + (SRC / 'boxing-day-2.css').read_text() + '</style>' + s[i:]
s = re.sub(r'<!-- Static copy of .*?-->', '<!-- Generated by src/build_boxing_day_2.py from boxing-day-ali.html: Ali\'s Boxing Day page with the user\'s changes. Never edit by hand. -->', s, count=1, flags=re.S)
(ROOT / 'boxing-day-ali-v2.html').write_text(s)
print(f'boxing-day-ali-v2.html {len(s) // 1024} KB, {tags} packages with the gift tag, video {"on" if VIDEO else "box empty"}')
