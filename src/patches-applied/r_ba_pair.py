"""2026-12-16 (user): Before & after everywhere: thread lift cases show one still image (before and after side by side, BaPair);
every other treatment is a drag slider (BaCompare), which can now also split one combined gallery photo (c.src, c.dir 'x' side by
side or 'y' stacked) into its two halves. The home row shows real cases from the gallery instead of thread lift photos repeated under
other treatment names. Applied to index.html and promotion.html; already applied, do not run again.
Later the same day (user): BaPair became the same 4:5 size as the sliders, before above after (c.img for the user's own image); the wide
home card and its CSS were removed by hand in both shells."""
from pathlib import Path


def rep(s, a, b, f):
    assert s.count(a) == 1, (f, a[:90], s.count(a))
    return s.replace(a, b)


for f in ['index.html', 'promotion.html']:
    p = Path(f)
    s = p.read_text(encoding='utf-8')
    # 1. BaCompare: a combined photo is split into its halves; its own Before / After tags show, so ours are left out
    s = rep(s, "function BaCompare({ c, i, nudge = true }) {", "function BaCompare({ c, i, nudge = true, className = '' }) {", f)
    s = rep(s, """  const crop = { objectPosition: `${c.fx}% 50%`, transformOrigin: `${c.fx}% 100%`, transform: 'scale(1.16)' };""",
            """  const crop = { objectPosition: `${c.fx}% 50%`, transformOrigin: `${c.fx}% 100%`, transform: 'scale(1.16)' };
  /* one combined photo (c.src): side by side (dir 'x', before on the left) or stacked (dir 'y', before on top); each layer shows one
     half. A stacked photo keeps its own proportions (one half is wide), a side-by-side one fills the 4:5 frame */
  const one = !!c.src, tall = c.dir === 'y';
  const half = (after) => (tall
    ? { position: 'absolute', left: 0, width: '100%', height: 'auto', maxWidth: 'none', ...(after ? { bottom: 0 } : { top: 0 }) }
    : { position: 'absolute', top: '50%', width: '200%', height: 'auto', maxWidth: 'none', transform: 'translateY(-50%)', left: after ? '-100%' : 0 });""", f)
    s = rep(s, """      className={`ba-box relative isolate aspect-[4/5] w-full cursor-ew-resize""",
            """      style={one && tall ? { aspectRatio: `${c.w || 431} / ${(c.h || 310) / 2}` } : undefined}
      className={`ba-box relative isolate ${one && tall ? '' : 'aspect-[4/5]'} w-full cursor-ew-resize""", f)
    s = rep(s, "focus-within:ring-offset-[#18222A]${active ? ' is-drag' : ''}${tween ? ' is-tween' : ''}`}",
            "focus-within:ring-offset-[#18222A]${active ? ' is-drag' : ''}${tween ? ' is-tween' : ''} ${className}`}", f)
    s = rep(s, """        <img src={c.before} alt={alt('Before')} width={750} height={690} loading="lazy" decoding="async" draggable={false} className={img} style={crop} />
        <span aria-hidden="true" className={`${pill} left-3 bg-ndm-ink/55 text-white`} style={{ opacity: pos < 12 ? 0 : 1 }}>Before</span>""",
            """        {one ? <img src={c.src} alt={alt('Before')} loading="lazy" decoding="async" draggable={false} style={half(false)} />
          : <img src={c.before} alt={alt('Before')} width={750} height={690} loading="lazy" decoding="async" draggable={false} className={img} style={crop} />}
        {!one && <span aria-hidden="true" className={`${pill} left-3 bg-ndm-ink/55 text-white`} style={{ opacity: pos < 12 ? 0 : 1 }}>Before</span>}""", f)
    s = rep(s, """        <img src={c.after} alt={alt('After')} width={750} height={690} loading="lazy" decoding="async" draggable={false} className={img} style={crop} />
        <span aria-hidden="true" className={`${pill} right-3 bg-white/85 text-ndm-ink`} style={{ opacity: pos > 88 ? 0 : 1 }}>After</span>""",
            """        {one ? <img src={c.src} alt={alt('After')} loading="lazy" decoding="async" draggable={false} style={half(true)} />
          : <img src={c.after} alt={alt('After')} width={750} height={690} loading="lazy" decoding="async" draggable={false} className={img} style={crop} />}
        {!one && <span aria-hidden="true" className={`${pill} right-3 bg-white/85 text-ndm-ink`} style={{ opacity: pos > 88 ? 0 : 1 }}>After</span>}""", f)
    # 2. BaPair, and the home row's cases
    a = s.index("/* placeholder run: the three real Aptos pairs repeated across treatments")
    b = s.index("const BA_ALL = 'before-after.html';", a)
    s = s[:a] + r"""/* thread lift (user, 2026-12-16): one still image, the before photo and the after photo side by side in a single frame
   (two 4:5 halves, so the frame is 8:5), with a thin line between them and their tags; nothing to drag */
const baIsThread = (c) => !c.src && (!c.treat || /thread/i.test(c.treat));
function BaPair({ c, className = '' }) {
  const crop = { objectPosition: `${c.fx}% 50%`, transformOrigin: `${c.fx}% 100%`, transform: 'scale(1.16)' };
  const pill = 'absolute top-3 rounded-full pl-2.5 pr-2 py-[6px] font-inter text-[11.5px] font-medium uppercase leading-none tracking-[.14em] backdrop-blur-[8px]';
  const what = (c.treat || 'Aptos thread lift').toLowerCase();
  return (
    <div role="img" aria-label={`Before and after ${what}, model ${c.n}`} className={`relative isolate grid aspect-[8/5] w-full grid-cols-2 overflow-hidden rounded-[22px] bg-white/5 ring-1 ring-white/10 ${className}`}>
      {[[c.before, 'Before', 'left-3 bg-ndm-ink/55 text-white'], [c.after, 'After', 'left-3 bg-white/85 text-ndm-ink']].map(([src, t, cls]) => (
        <span key={t} className="relative block overflow-hidden">
          <img src={src} alt="" width={750} height={690} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" style={crop} />
          <span aria-hidden="true" className={`${pill} ${cls}`}>{t}</span>
        </span>
      ))}
      <span aria-hidden="true" className="absolute inset-y-0 left-1/2 z-[2] w-[2px] -translate-x-1/2 bg-white shadow-[0_0_12px_rgba(11,15,19,.3)]" />
    </div>
  );
}
/* the home row (user, 2026-12-16): the three thread lift cases as still images, between real gallery cases of other treatments as
   sliders (combined photos from before-after.html, side by side; no prescription-drug cases) */
const BA_GALLERY = (src, treat) => ({ src, dir: 'x', treat, fx: 50 });
/* the home row's thread lift cases: the saved Aptos cases (the same ones the Aptos page shows), so they load from this site */
const BA_THREAD = (k) => ({ fx: 50, view: 'Front view', before: `assets/before-after/aptos-thread-lift-case-${k}-before.webp`, after: `assets/before-after/aptos-thread-lift-case-${k}-after.webp` });
const BA_MODELS = [
  BA_THREAD(1),
  BA_GALLERY('assets/before-after/Laser-Acne-1-e1762378021592.webp', 'Laser acne'),
  BA_THREAD(3),
  BA_GALLERY('assets/before-after/Chemical-peel-1-e1762377797976.webp', 'Chemical peel'),
  BA_GALLERY('assets/before-after/Lip-fillers-1-e1762378082190.webp', 'Lip fillers'),
  BA_THREAD(5),
  BA_GALLERY('assets/before-after/Microneedling-1-e1762378144199.webp', 'Microneedling'),
  BA_GALLERY('assets/before-after/Dermamelan-1-e1762377822853.webp', 'Dermamelan®'),
].map((c, i) => ({ treat: 'Aptos thread lift', ...c, n: i + 1, id: String(i + 1).padStart(2, '0') }));
""" + s[b:]
    s = rep(s, "  const cases = BA_MODELS.slice(0, 7);", "  const cases = BA_MODELS;", f)
    s = rep(s, """            <li key={c.id} className="ba-slide shrink-0 snap-start">
              <figure className="m-0">
                <BaCompare c={c} i={i} nudge={i < 2} />""",
            """            <li key={c.id} className={`ba-slide shrink-0 snap-start ${baIsThread(c) ? 'is-pair' : ''}`}>
              <figure className="m-0">
                {baIsThread(c) ? <BaPair c={c} /> : <BaCompare c={c} i={i} nudge={i < 3} />}""", f)
    s = rep(s, "  @media (min-width:1024px){.ba-slide{width:calc((100vw - 2 * var(--gx) - 48px) / 4)}}\n",
            "  @media (min-width:1024px){.ba-slide{width:calc((100vw - 2 * var(--gx) - 48px) / 4)}}\n"
            "  /* a thread lift card holds before and after side by side: two cards wide, the same height */\n"
            "  .ba-slide{--ba-w:min(64vw,300px)}\n"
            "  @media (min-width:1024px){.ba-slide{--ba-w:calc((100vw - 2 * var(--gx) - 48px) / 4)}}\n"
            "  .ba-slide.is-pair{width:calc(2 * var(--ba-w) + 16px)}\n"
            "  .ba-slide.is-pair [role=img]{aspect-ratio:auto;height:calc(var(--ba-w) * 1.25)}\n", f)
    p.write_text(s, encoding='utf-8')
    print('patched', f)
