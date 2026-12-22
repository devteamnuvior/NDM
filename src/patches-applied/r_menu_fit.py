"""Both shells (user, 2026-12-22): the Procedures menu fits the screen. Skin is four even groups across the full panel (its last
items ran off laptop screens), the panel is shorter, Laser Hair Removal lists its own page and six body areas (each opens that part
of the price list on laser-hair-removal.html), and a treatment or concern without a page of its own is plain text, not a link.
The panel titles still open the category guides. Already applied; do not run again.
usage: python3 src/patches-applied/r_menu_fit.py <NDM dir>"""
import sys
from pathlib import Path


def rep(s, old, new, n=1):
    assert s.count(old) == n, (s.count(old), old[:110])
    return s.replace(old, new)


SKIN_OLD_START = "      { title: 'Aesthetic', items: ["
SKIN_NEW = """      { title: 'Skin health', items: ['VISIA® Skin Analysis', 'Microneedling', 'Microneedling with PRP', 'Microneedling with PDRN', 'Exosome Skin Therapy', 'Mole Removal', 'Latisse®'] },
      { title: 'Facials & peels', items: ['Age Element® Facial', 'Purifying Acne Relief Facial', 'Glass Glow Facial', 'Chemical Peels', 'Acnelan®', 'Cosmelan®', 'Dermamelan®', 'Microdermabrasion'] },
      { title: 'Laser & light', items: ['Micro Laser Peel', 'Laser Skin Resurfacing', 'Laser Rejuvenation', '4D Rejuvalift', 'Photo Rejuvenation', 'Skin Tightening', 'Laser Acne Treatment'] },
      { title: 'By concern', items: ['Wrinkle Treatments', 'Dark Circles', 'Acne Treatments', 'Acne Scar', 'Scar Removal', 'Rosacea', 'Melasma', 'Hyperpigmentation'] },
"""


def patch(s):
    # Skin: four groups of seven or eight
    a = s.index(SKIN_OLD_START)
    b = s.index("    ] },\n  { id: 'lhr'", a)
    s = s[:a] + SKIN_NEW + s[b:]

    # Laser Hair Removal: its page, then the body areas
    s = rep(s, "    groups: [{ items: ['Laser Hair Removal'] }] },",
            "    groups: [{ title: 'Treatment', items: ['Laser Hair Removal'] }],\n"
            "    /* the six parts of its price list: laser-hair-removal.html#area-<id> opens the list on that part */\n"
            "    areas: [['Face & neck', 'face'], ['Arms & underarms', 'arms'], ['Chest & abdomen', 'chest'], ['Back & shoulders', 'back'], ['Bikini & Brazilian', 'bikini'], ['Legs & feet', 'legs']] },")
    s = rep(s, "'hair-loss': 'hair-loss.html', 'uptown-clinic'", "'hair-loss': 'hair-loss.html', 'laser-hair-removal': 'laser-hair-removal.html', 'uptown-clinic'")
    s = rep(s, "'hair-loss.html': 'procedures',", "'hair-loss.html': 'procedures', 'laser-hair-removal.html': 'procedures',")
    s = rep(s, "const CAMPAIGN_SKIP = ['botox.html',", "const CAMPAIGN_SKIP = ['botox.html', 'laser-hair-removal.html',")

    # an entry with a page of its own is a link; any other is plain text
    s = rep(s, "/* ---------------------------------------------------------------- header + menus */\n",
            "/* ---------------------------------------------------------------- header + menus */\n"
            "/* one treatment or concern in a menu (user, 2026-12-22): a link only when it has a page of its own */\n"
            "function MenuItem({ it, onLink, m }) {\n"
            "  const h = slug(it), cls = m ? 'menu-item-m' : 'menu-item';\n"
            "  if (!h.endsWith('.html')) return <span className={`${cls} is-plain font-mont`}><span className=\"min-w-0\">{it}</span></span>;\n"
            "  return <a href={h} {...here(h)} onClick={onLink} className={`${cls} group font-mont`}><span className=\"min-w-0\">{it}</span><IconArrow size={11} className={m ? 'shrink-0 text-ndm-blue' : 'menu-arrow'} /></a>;\n"
            "}\n"
            "const AreaLinks = ({ cat, onLink, m }) => cat.areas.map(([l, id]) => <a key={id} href={`${slug(cat.label)}#area-${id}`} onClick={onLink} className={`${m ? 'menu-item-m' : 'menu-item'} group font-mont`}><span className=\"min-w-0\">{l}</span><IconArrow size={11} className={m ? 'shrink-0 text-ndm-blue' : 'menu-arrow'} /></a>);\n")

    # desktop panel
    s = rep(s, "  const cat = PROCEDURES.find((c) => c.id === act);\n",
            "  const cat = PROCEDURES.find((c) => c.id === act);\n"
            "  const wide = cat.groups.length > 2; /* a long category takes the photo card's room: four columns, no scrolling */\n")
    s = rep(s, ": 'grid-cols-[210px_1fr_340px] 2xl:grid-cols-[260px_1fr_340px]'}`}>",
            ": wide ? 'grid-cols-[210px_1fr] 2xl:grid-cols-[260px_1fr]' : 'grid-cols-[210px_1fr_340px] 2xl:grid-cols-[260px_1fr_340px]'}`}>")
    s = rep(s, '<div className="h-[516px] px-5 py-4 2xl:h-[456px]">', '<div className="h-[448px] px-5 py-4">')
    s = rep(s, """            <p className="mt-1 text-[13.5px] text-ndm-muted max-w-[46ch]">{cat.blurb}</p>
          </div>
""", """            <p className="mt-1 text-[13.5px] text-ndm-muted max-w-[46ch]">{cat.blurb}</p>
          </div>
          {wide && <a href="#/book" onClick={onLink} className="group inline-flex shrink-0 items-center gap-2 self-end font-mont text-[14px] font-medium text-ndm-deep">Free consultation &amp; VISIA® analysis<IconArrow size={12} className="transition-transform group-hover:translate-x-0.5" /></a>}
""")
    a = s.index("        <div className={`mt-4 grid gap-6 ${cat.groups.length > 1 ? 'grid-cols-[1.9fr_1fr]' : ''}`}>")
    b = s.index("        )}\n      </div>\n      {act === 'aptos' && <AptosCard", a)
    s = s[:a] + """        <div className={`mt-4 grid gap-x-8 gap-y-5 ${wide ? 'grid-cols-4' : cat.areas ? 'grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]' : ''}`}>
          {cat.groups.map((g) => (
            <div key={g.title || 'g'}>
              {g.title && <p className="font-mont text-[11px] tracking-[.14em] uppercase text-ndm-muted mb-2">{g.title}</p>}
              <ul className={!wide && g.items.length > 7 ? 'columns-2 gap-6' : ''} role="list">
                {g.items.map((it) => <li key={it} className="break-inside-avoid"><MenuItem it={it} onLink={onLink} /></li>)}
              </ul>
            </div>
          ))}
          {cat.areas && (
            <div>
              <p className="font-mont text-[11px] tracking-[.14em] uppercase text-ndm-muted mb-2">Prices by area</p>
              <div className="grid grid-cols-2 gap-x-6"><AreaLinks cat={cat} onLink={onLink} /></div>
            </div>
          )}
        </div>
""" + s[b:]
    s = rep(s, """      {act === 'aptos' && <AptosCard onLink={onLink} />}
      <a href="#/book" onClick={onLink} className="group relative overflow-hidden rounded-[16px] min-h-[380px] text-white">""",
            """      {act === 'aptos' && <AptosCard onLink={onLink} />}
      {!wide && <a href="#/book" onClick={onLink} className="group relative overflow-hidden rounded-[16px] min-h-[380px] text-white">""")
    a = s.index("""{!wide && <a href="#/book\"""")
    b = s.index("      </a>\n      </div>", a)
    s = s[:b] + "      </a>}\n      </div>" + s[b + len("      </a>\n      </div>"):]

    # concerns, desktop
    s = rep(s, """                    <a href={slug(it)} {...here(slug(it))} onClick={onLink} className="menu-item group font-mont">
                      <span className="min-w-0">{it}</span><IconArrow size={11} className="menu-arrow" />
                    </a>
""", "                    <MenuItem it={it} onLink={onLink} />\n")

    # phone menu: the category's guide first, then the entries
    item_m = """{g.items.map((it) => <a key={it} href={slug(it)} {...here(slug(it))} onClick={onClose} className="menu-item-m font-mont"><span className="min-w-0">{it}</span><IconArrow size={11} className="shrink-0 text-ndm-blue" /></a>)}"""
    s = rep(s, item_m, "{g.items.map((it) => <MenuItem key={it} it={it} onLink={onClose} m />)}", 2)
    s = rep(s, "                    {cat === c.id && c.groups.map((g) => (",
            "                    {cat === c.id && GUIDE_PAGES[c.id] && <a href={GUIDE_PAGES[c.id]} onClick={onClose} className=\"menu-item-m ml-3 font-mont font-semibold !text-ndm-deep\"><span>{`${c.label}: the full guide`}</span><IconArrow size={11} className=\"shrink-0\" /></a>}\n"
            "                    {cat === c.id && c.groups.map((g) => (")
    s = rep(s, """                      </div>
                    ))}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <Row onClick={() => setSec(sec === 'c' ? null : 'c')}""", """                      </div>
                    ))}
                    {cat === c.id && c.areas && <div className="pb-3 pl-3"><p className="font-mont text-[11px] tracking-[.14em] uppercase text-ndm-muted mt-1 mb-1">Prices by area</p><AreaLinks cat={c} onLink={onClose} m /></div>}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <Row onClick={() => setSec(sec === 'c' ? null : 'c')}""")
    s = rep(s, "  .menu-item:hover,.menu-item:focus-visible{color:#0F80C3}\n",
            "  .menu-item:hover,.menu-item:focus-visible{color:#0F80C3}\n  .menu-item.is-plain,.menu-item.is-plain:hover{color:rgba(27,36,43,.9);cursor:default}\n")
    return s


root = Path(sys.argv[1])
for name in ('index.html', 'promotion.html'):
    p = root / name
    t = patch(p.read_text(encoding='utf-8'))
    if name == 'index.html':
        t = t.replace('"#/laser-hair-removal"', '"laser-hair-removal.html"')
    p.write_text(t, encoding='utf-8')
    print('patched', name)
