"""Thread lift photos (user, 2026-12-16): the user's seven square images, before on top and after below in one photo
(assets/before-after/aptos-sample-1..7.webp). The single-image card shows them whole with two small tags of ours
(Before at the top, After at the top of the lower half), small enough not to cover the faces. Home row: samples 1, 3, 5.
Applied to index.html and promotion.html."""
import sys
for f in sys.argv[1:]:
    s = open(f).read(); n = s
    n = n.replace('''{c.img ? <img src={c.img} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-contain" /> : (<>''',
'''{c.img ? (<>
        <img src={c.img} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        <span aria-hidden="true" className={`${tag} top-2 bg-ndm-ink/55 text-white`}>Before</span>
        <span aria-hidden="true" className={`${tag} top-[calc(50%+8px)] bg-white/85 text-ndm-ink`}>After</span>
      </>) : (<>''')
    n = n.replace("""  const what = (c.treat || 'Aptos thread lift').toLowerCase();
  return (
    <div role="img" aria-label={`Before and after ${what}, model ${c.n}`} className={`relative isolate grid aspect-square""",
"""  const what = (c.treat || 'Aptos thread lift').toLowerCase();
  /* small tags on the user's designed image: before on top, after below, kept clear of the faces */
  const tag = 'absolute left-2 z-[2] rounded-full px-2 py-[4px] font-inter text-[9.5px] font-medium uppercase leading-none tracking-[.12em] backdrop-blur-[6px]';
  return (
    <div role="img" aria-label={`Before and after ${what}, model ${c.n}`} className={`relative isolate grid aspect-square""")
    n = n.replace("const BA_THREAD = (k) => ({ fx: 50, view: 'Front view', before: `assets/before-after/aptos-thread-lift-case-${k}-before.webp`, after: `assets/before-after/aptos-thread-lift-case-${k}-after.webp` });",
                  "const BA_THREAD = (k) => ({ img: `assets/before-after/aptos-sample-${k}.webp` });")
    assert n.count('${tag} top-') == 2 and 'aptos-sample-${k}' in n, f
    open(f, 'w').write(n); print('ok', f)
