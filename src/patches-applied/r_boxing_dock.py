"""Both shells (user, 2026-12-22): the bottom sale tab and its panel are Boxing Day (Dec 26 to 31, boxing-day.html) in that page's
look: emerald in place of the red velvet, the gift box in place of the bow, small gold coins falling behind the words in place of the
snow. The constant keeps its name, HOL_SALE: the booking form's badge (BfFormBadge) reads it too. Already applied; do not run again.
usage: python3 src/patches-applied/r_boxing_dock.py <NDM dir>"""
import colorsys
import re
import sys
from pathlib import Path


def green(r, g, b):
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    if s < .25 or 18 < h * 360 < 335:
        return r, g, b
    return tuple(round(x * 255) for x in colorsys.hls_to_rgb(162 / 360, l * .7, min(.68, s * .85)))


def emerald(css):
    css = re.sub(r'(?<![\w%])#([0-9A-Fa-f]{6})\b', lambda m: '#%02X%02X%02X' % green(*(int(m.group(1)[i:i + 2], 16) for i in (0, 2, 4))), css)
    return re.sub(r'rgba\((\d+),(\d+),(\d+),', lambda m: 'rgba(%d,%d,%d,' % green(*(int(x) for x in m.groups())), css)


def rep(s, a, b, n=1):
    assert s.count(a) == n, (s.count(a), a[:90])
    return s.replace(a, b)


def patch(s):
    m = re.search(r"const HOL_SALE = \{.*?\};", s)
    s = s.replace(m.group(0), "const HOL_SALE = { href: 'boxing-day.html', name: 'Boxing Day', start: '2026-12-26T00:00:00-05:00', end: '2026-12-31T23:59:00-05:00', when: 'Dec 26 to 31', ends: 'Dec 31, 11:59 pm', starts: 'Dec 26, 12:00 am', badge: 'Up to 70% off' };")
    # the velvet rules (from the tab's second background to the last .bfd-card rule) in emerald
    a = s.index('  .bfd-tab{background:linear-gradient(172deg,#8A0F1B,#5A0A12)')
    e = '  @media (max-width:639px){.bfd-card{padding:18px 14px 16px}}\n'
    b = s.index(e, a) + len(e)
    css = '\n'.join(l for l in emerald(s[a:b]).split('\n') if not l.startswith(('  .bfd-drift', '  .bfd-cap', '  .bfd-card-snow', '  .bfd-card-bow')))
    css = rep(css, '.bfd-card-bow{left:-14px;top:-28px;width:58px}', '.bfd-card-gift{left:-6px;top:-46px;width:70px}')
    css = rep(css, '.bfd-card>p:first-of-type{padding-left:42px}', '.bfd-card>p:first-of-type{padding-left:62px}')
    css = rep(css, '.bfd-card>p:first-of-type{padding-left:34px}', '.bfd-card>p:first-of-type{padding-left:54px}')
    css += """  .bfd-card-gift{position:absolute;left:-34px;top:-62px;z-index:2;width:104px;height:auto;filter:drop-shadow(0 14px 14px rgba(2,20,14,.5));pointer-events:none}
  @media (max-width:1023px){.bfd-card-gift{left:-6px;top:-46px;width:70px}.bfd-card{margin-top:34px}}
  /* small gold coins drifting down behind the panel's words: one repeating tile moved by its own height */
  .bfd-coins{position:absolute;inset:0;overflow:hidden;pointer-events:none;border-radius:inherit}
  .bfd-coins::before{content:"";position:absolute;left:0;right:0;top:-320px;bottom:0;opacity:.75;background-size:420px 320px;background-image:radial-gradient(circle at 40px 60px,#F6DC92 0 2.6px,#B98A2C 3.2px,transparent 3.8px),radial-gradient(circle at 168px 212px,#F6DC92 0 1.8px,#B98A2C 2.4px,transparent 3px),radial-gradient(circle at 262px 38px,#E9C870 0 2.2px,#A97A20 2.8px,transparent 3.4px),radial-gradient(circle at 338px 268px,#F6DC92 0 3.2px,#B98A2C 3.8px,transparent 4.4px),radial-gradient(circle at 396px 132px,#E9C870 0 1.6px,#A97A20 2.2px,transparent 2.8px),radial-gradient(circle at 104px 296px,#E9C870 0 2px,#A97A20 2.6px,transparent 3.2px);animation:bfdCoins 15s linear infinite;animation-play-state:paused}
  .bfd-panel.is-open .bfd-coins::before{animation-play-state:running}
  @keyframes bfdCoins{to{transform:translate3d(0,320px,0)}}
  @media (prefers-reduced-motion:reduce){.bfd-coins::before{animation:none}}
"""
    s = s[:a] + css + s[b:]
    s = rep(s, '<span aria-hidden="true" className="bfd-drift" />', '<span aria-hidden="true" className="bfd-coins" />')
    s = rep(s, '<img src="assets/holiday/snow-1.webp" width="424" height="77" alt="" aria-hidden="true" decoding="async" className="bfd-cap" />', '')
    s = re.sub(r'\n *<img src="assets/holiday/snow-6\.webp"[^>]*bfd-card-snow" />', '', s)
    s = rep(s, '<img src="assets/holiday/bow-gold.webp" width="320" height="313" alt="" aria-hidden="true" decoding="async" className="bfd-card-bow" />', '<img src="assets/boxing/gift-gold.webp" width="720" height="729" alt="" aria-hidden="true" decoding="async" className="bfd-card-gift" />')
    s = rep(s, '<div className="mx-auto grid max-w-[1180px] gap-8 px-[var(--gx)] pb-[calc(28px+env(safe-area-inset-bottom))]', '<div className="relative mx-auto grid max-w-[1180px] gap-8 px-[var(--gx)] pb-[calc(28px+env(safe-area-inset-bottom))]')
    return s


if __name__ == '__main__':
    root = Path(sys.argv[1])
    for n in ('index.html', 'promotion.html'):
        p = root / n
        p.write_text(patch(p.read_text(encoding='utf-8')), encoding='utf-8')
        print('patched', n)
    # the same emerald on the treatment pages' booking form badge
    p = root / 'src/procedure-ui.jsx'
    t = p.read_text(encoding='utf-8')
    a, b = t.index('st.textContent = `.bfb{'), t.index('.proc-form-head .bfb{margin-top:2px}')
    t = t[:a] + emerald(t[a:b]) + t[b:]
    t = rep(t, "{ href: 'holiday-sale.html', name: 'Holiday Sale', end: '2026-12-24T23:59:00-05:00', badge: 'Up to 70% off' }", "{ href: 'boxing-day.html', name: 'Boxing Day', end: '2026-12-31T23:59:00-05:00', badge: 'Up to 70% off' }")
    t = rep(t, "it is the Holiday Sale (HOL_SALE, Dec 8 to 24) in the tab's red velvet with the champagne gold mark; gone after it ends.", "it follows the bottom tab (HOL_SALE): since 2026-12-22 Boxing Day, in the tab's emerald with the champagne gold mark; gone after it ends.")
    p.write_text(t, encoding='utf-8')
    print('patched procedure-ui.jsx')
