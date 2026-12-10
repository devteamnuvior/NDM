"""Site-wide patch (user, 2026-12-08): the bottom sale tab of the prototype shows the Holiday Sale (Dec 8 to Dec 24,
Toronto time) in the Holiday Sale page's light look, as on the Next.js site. Until now it was the Black Friday tab with
Black Friday's dates (Nov 27 to 30), so it had hidden itself. BF_SALE and the Black Friday pieces that read it (home
tapes, the Black Friday look of the header, the Black Friday page) are left as they are: the tab reads its own HOL_SALE.
Applied once to index.html and promotion.html; then rebuild with ./src/rebuild_all.sh. Do not run it again."""
import sys
from pathlib import Path

root = Path(sys.argv[1] if len(sys.argv) > 1 else '.')

CLOCK_OLD = '''function useBfClock(step = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), step); return () => clearInterval(t); }, [step]);
  const s = new Date(BF_SALE.start).getTime(), e = new Date(BF_SALE.end).getTime();'''
CLOCK_NEW = '''/* the Holiday Sale (user, 2026-12-08): the bottom tab's sale, same campaign and prices, until Dec 24 */
const HOL_SALE = { href: 'holiday-sale.html', name: 'Holiday Sale', start: '2026-12-08T00:00:00-05:00', end: '2026-12-24T23:59:00-05:00', when: 'Until Dec 24', ends: 'Dec 24, 11:59 pm', starts: 'Dec 8, 12:00 am', badge: 'Up to 70% off' };
function useBfClock(step = 1000, sale = BF_SALE) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), step); return () => clearInterval(t); }, [step]);
  const s = new Date(sale.start).getTime(), e = new Date(sale.end).getTime();'''

TIMER_OLD = '''function BfTimer({ t, size = 'md' }) {
  const cells = [[t.d, 'Days'], [t.h, 'Hours'], [t.m, 'Mins'], [t.s, 'Secs']];
  return (
    <div className={`bft bft-${size}`} role="timer" aria-label={`${t.live ? 'Offers end in' : 'Black Friday starts in'} ${t.d} days, ${t.h} hours and ${t.m} minutes`}>'''
TIMER_NEW = '''function BfTimer({ t, size = 'md', name = 'Black Friday' }) {
  const cells = [[t.d, 'Days'], [t.h, 'Hours'], [t.m, 'Mins'], [t.s, 'Secs']];
  return (
    <div className={`bft bft-${size}`} role="timer" aria-label={`${t.live ? 'Offers end in' : `${name} starts in`} ${t.d} days, ${t.h} hours and ${t.m} minutes`}>'''

DOCK = [
    ("function BfDock() {\n  const t = useBfClock(1000);", "function BfDock() {\n  const S = HOL_SALE;\n  const t = useBfClock(1000, S);"),
    ("  if (HERE === BF_SALE.href || t.over) return null;", "  if (HERE === S.href || HERE === BF_SALE.href || t.over) return null;"),
    ('<span className="bfd-label">Black Friday<span className="hidden sm:inline"> Sale</span></span>\n        <span className="bfd-badge">{BF_SALE.badge}</span>',
     '<span className="bfd-label">{S.name}</span>\n        <span className="bfd-badge">{S.badge}</span>'),
    ('aria-label="Black Friday sale" className={`bfd-panel', 'aria-label={S.name} className={`bfd-panel'),
    ('aria-label="Close the Black Friday panel"', 'aria-label={`Close the ${S.name} panel`}'),
    ('<i aria-hidden="true" className="bfd-dot" />Black Friday · {BF_SALE.when}</p>', '<i aria-hidden="true" className="bfd-dot" />{S.name} · {S.when}</p>'),
    ('tracking-[-0.04em] text-white">Black Friday<span className="text-[#EE3A45]">.</span></h2>', 'tracking-[-0.04em] text-white">{S.name}<span className="text-[#EE3A45]">.</span></h2>'),
    ('<b className="font-semibold text-white">{BF_SALE.badge} selected treatments</b>', '<b className="font-semibold text-white">{S.badge} selected treatments</b>'),
    ('<a href={BF_SALE.href} className="btn bfd-cta">See the Black Friday deals</a>', '<a href={S.href} className="btn bfd-cta">See the {S.name} deals</a>'),
    ("<span>{t.live ? 'Offers end in' : 'Black Friday starts in'}</span><span className=\"hidden text-white/45 sm:inline\">{t.live ? 'Nov 30, 11:59 pm' : 'Nov 27, 12:00 am'}</span></p>\n            <BfTimer t={t} size=\"lg\" />",
     "<span>{t.live ? 'Offers end in' : `${S.name} starts in`}</span><span className=\"hidden text-white/45 sm:inline\">{t.live ? S.ends : S.starts}</span></p>\n            <BfTimer t={t} size=\"lg\" name={S.name} />"),
    ('{Math.round(t.pct * 100)}% of Black Friday has passed</p>', '{Math.round(t.pct * 100)}% of the {S.name} has passed</p>'),
    ('Doors open Friday, November 27. Plan ahead now, the deals are live on the page.', 'Doors open {S.starts}. Plan ahead now, the deals are live on the page.'),
]

CSS_ANCHOR = "  @media (prefers-reduced-motion:reduce){.bfd-tab,.bfd-panel,.bfd-scrim{transition:none}.bft-dig,.bft-sep,.bfd-dot{animation:none}}\n"
CSS = CSS_ANCHOR + '''  /* the bottom tab and its panel in the Holiday Sale's red velvet (user, 2026-12-08): the hero's velvet, champagne gold
     and white words, a soft neutral shadow behind the open panel; same rules as web/src/styles/black-friday.css */
  .bfd-tab{background:linear-gradient(172deg,#8A0F1B,#5A0A12);color:#fff;box-shadow:inset 0 1px 0 rgba(255,226,170,.22),0 0 0 1px rgba(243,221,166,.18),0 -12px 30px -16px rgba(30,4,8,.6)}
  .bfd-tab::before{background:radial-gradient(circle at 0 0,transparent 17.5px,#5E0A13 18px)}
  .bfd-tab::after{background:radial-gradient(circle at 100% 0,transparent 17.5px,#5E0A13 18px)}
  @media (max-width:639px){.bfd-tab::before{background:radial-gradient(circle at 0 0,transparent 13.5px,#5E0A13 14px)}.bfd-tab::after{background:radial-gradient(circle at 100% 0,transparent 13.5px,#5E0A13 14px)}}
  .bfd-mark{background:linear-gradient(150deg,#F3DDA6,#C9A24E);color:#5A0A12}
  .bfd-badge{background:linear-gradient(135deg,#F3DDA6,#C9A24E);color:#5A0A12}
  .bfd-scrim{background:rgba(24,20,21,.3)}
  .bfd-panel{color:#fff;background:radial-gradient(52% 80% at 70% 0%,rgba(214,34,46,.5),transparent 70%),radial-gradient(40% 70% at 0% 100%,rgba(226,194,122,.2),transparent 70%),radial-gradient(36% 60% at 100% 100%,rgba(120,8,20,.6),transparent 70%),linear-gradient(172deg,#7C0D17 0%,#5A0A12 46%,#3A060B 100%);box-shadow:0 -24px 60px -34px rgba(24,20,21,.45)}
  .bfd-tape{height:3px;background:linear-gradient(90deg,transparent,#C9A24E 25%,#F3DDA6 50%,#C9A24E 75%,transparent)}
  .bfd-close{border-color:rgba(243,221,166,.3);color:#F3DDA6}
  .bfd-close:hover{background:rgba(255,255,255,.08)}
  .bfd-dot{background:#E2C27A;box-shadow:0 0 0 0 rgba(226,194,122,.7)}
  .bfd-panel h2>span{color:#E2C27A}
  .bfd-panel .bfd-cta{background:linear-gradient(135deg,#E2C27A,#C9A24E);border-color:#C9A24E;color:#3A0910;box-shadow:0 14px 30px -14px rgba(201,162,78,.9)}
  .bfd-panel .bfd-cta:hover,.bfd-panel .bfd-cta:focus-visible{background:linear-gradient(135deg,#F0D79B,#C9A24E);border-color:#C9A24E}
  .bfd-panel .border-white\\/15{border-color:rgba(243,221,166,.22)}
  .bfd-panel .bft-tile{background:linear-gradient(180deg,rgba(110,12,22,.85) 0%,rgba(84,9,17,.85) 49.5%,rgba(64,7,13,.9) 50.5%,rgba(78,9,16,.9) 100%);box-shadow:inset 0 1px 0 rgba(255,226,170,.14),0 0 0 1px rgba(243,221,166,.16),0 22px 36px -22px rgba(20,2,5,.7)}
  .bfd-panel .bft-tile::before{background:radial-gradient(90% 70% at 50% 0%,rgba(226,194,122,.16),transparent 70%)}
  .bfd-panel .bft-tile::after{background:rgba(20,2,5,.55);box-shadow:0 1px 0 rgba(255,226,170,.08)}
  .bfd-panel .bft-num{color:#fff}
  .bfd-panel .bft-sep{color:#E2C27A}
  .bfd-panel .bft-lab{color:rgba(246,231,210,.7)}
  .bfd-panel .bft-bar{background:rgba(255,255,255,.12)}
  .bfd-panel .bft-bar i{background:linear-gradient(90deg,#8F6B28,#E2C27A)}
'''

for name in ('index.html', 'promotion.html'):
    f = root / name
    s = f.read_text()
    for a, b in [(CLOCK_OLD, CLOCK_NEW), (TIMER_OLD, TIMER_NEW), *DOCK, (CSS_ANCHOR, CSS)]:
        assert s.count(a) == 1, (name, a[:70], s.count(a))
        s = s.replace(a, b)
    f.write_text(s)
    print('patched', name)

# Later the same day (user, 2026-12-08), edited in both shells directly, not by this script: the panel and tab took the
# Holiday Sale page's red velvet; the gift ribbons tried after that were taken off again. Now: snow along the panel's top
# edge (.bfd-drift), the countdown on a velvet card with the gold glitter bow on its corner and snow on the other
# (.bfd-card, .bfd-card-bow, .bfd-card-snow), snow on the gold button (.bfd-cap); the tab has no snow (user); pictures in
# assets/holiday/. The rules mirror the end of web/src/styles/black-friday.css.
