"""Before & after (user, 2026-12-16): every frame is square (1:1, after the user's 385x385 sample).
Two kinds of upload: a slider case is two photos (c.before, c.after), each filling the square;
a single case is one image the user designed with before and after in it (c.img), shown whole,
never split and with no tags of ours. Applied to index.html and promotion.html."""
import sys
for f in sys.argv[1:]:
    s = open(f).read(); n = s
    n = n.replace('ba-box relative isolate aspect-[7/5]', 'ba-box relative isolate aspect-square')
    n = n.replace('relative isolate grid aspect-[7/5] w-full grid-cols-2', 'relative isolate grid aspect-square w-full grid-cols-2')
    n = n.replace("const crop = { objectPosition: `${c.fx}% 50%`, transformOrigin: `${c.fx}% 100%`, transform: 'scale(1.16)' };",
                  "const crop = { objectPosition: `${c.fx || 50}% ${c.fy || 50}%` }; /* two uploaded photos, each filling the square frame */")
    n = n.replace("half, enlarged to cover the 4:3 frame (user, 2026-12-16: every Before & after card is 4:3) */",
                  "half, enlarged to cover the square frame (user, 2026-12-16: every Before & after card is 1:1) */")
    n = n.replace("""/* thread lift (user, 2026-12-16): one still image, the same 4:3 size as the slider cards. c.img is the user's own designed image
   (4:3, before on top and after below) and shows as it is; until it comes, the two photos sit side by side in the frame so most of
   each photo shows, with a thin line between them and their tags. Nothing to drag */
const baIsThread = (c) => !c.src && (!c.treat || /thread/i.test(c.treat));""",
"""/* a single image (user, 2026-12-16): c.img is one square image the user designed with before and after in it; it shows whole,
   never split, with no tags of ours, the same size as the slider cards. Any case with c.img is a single image. Thread lift cases
   without one yet show their two saved photos side by side with tags. Nothing to drag */
const baIsThread = (c) => !!c.img || (!c.src && (!c.treat || /thread/i.test(c.treat)));""")
    n = n.replace('''{c.img ? <img src={c.img} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" /> : (<>''',
                  '''{c.img ? <img src={c.img} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-contain" /> : (<>''')
    assert n.count('aspect-square') >= 2 and "transform: 'scale(1.16)'" not in n and '!!c.img' in n and 'object-contain" /> : (<>' in n, f
    open(f, 'w').write(n); print('ok', f)
