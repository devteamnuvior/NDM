/*
 * The parts of the Boxing Day page (Next.js, /new-year) that keep working in its HTML copy, new-year.html
 * (user, 2026-12-30: NewDermaMed blue and gold for the New Year). With the local site running:
 *
 *   node tools/snapshot-page.js /new-year new-year.html http://localhost:3005 tools/snapshot-boxing-day.js
 *
 * The copy holds every row of the price list, closed; its small script opens and closes them, plays the offer film and
 * the clinic film (from this folder), and runs the gift pop-up's slides. "Add to cart" does nothing in the copy.
 * Until 2026-12-30 this file made boxing-day-ali.html, a copy of the page as it was on 2026-12-23 (kept as it is).
 */

/** Opens everything once, so that all of it is in the page, and keeps a copy of the gift pop-up. */
async function prep(page) {
  await page.evaluate(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const closed = () => [...document.querySelectorAll('#vip-list .bx-wt[aria-expanded="false"]')];
    for (let i = 0; i < 4 && closed().length; i++) { closed().forEach((b) => b.click()); await wait(700); }
    if (closed().length) throw new Error(`${closed().length} rows of the price list did not open`);
    document.querySelector('[aria-controls="v2-calls"]').click();
    document.querySelector('.bx-gx').click();
    await wait(800);
    const sheet = document.querySelector('.bx-ovl');
    sheet.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; });
    await wait(1800);
    sheet.querySelectorAll('img').forEach((i) => { if (i.currentSrc) i.setAttribute('src', i.currentSrc); });
    window.__sheet = sheet.outerHTML;
    sheet.querySelector('.bx-pop-x').click();
    await wait(500);
  });
}

/** Runs in the page just before it is saved: everything back to how the page opens. */
function finish() {
  const all = (q, from = document) => [...from.querySelectorAll(q)];
  all('.bx-wt').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  all('.bx-wg').forEach((g) => g.classList.remove('is-open'));
  all('.bx-wn, .bx-wi > .bx-wo').forEach((x) => { x.hidden = true; });
  all('.bx-wc .bx-gs').forEach((s) => {
    const c = s.closest('.bx-wc'), t = s.closest('.bx-wi') || s.closest('.bx-wg');
    s.dataset.label = `${t.querySelector('.bx-nm').textContent}, ${c.querySelector('.bx-cn').textContent} · ${c.querySelector('.bx-cz b').textContent}`;
  });
  const calls = document.getElementById('v2-calls');
  calls.hidden = true;
  document.querySelector('[aria-controls="v2-calls"]').setAttribute('aria-expanded', 'false');
  all('.book-pop, next-route-announcer, .cart-pill').forEach((x) => x.remove());
  document.querySelector('.g5-video video').setAttribute('src', 'web/public/assets/boxing-day/boxing-day-explainer.mp4');
  document.documentElement.classList.remove('lenis', 'lenis-smooth', 'lenis-scrolling', 'lenis-stopped');
  const hold = document.createElement('div');
  hold.innerHTML = window.__sheet;
  hold.firstElementChild.hidden = true;
  document.body.append(hold.firstElementChild);
  /* addresses that only the local site answers: its icons, its page address, the developer tools' fonts */
  all('link[rel="canonical"], link[rel~="icon"], link[rel="apple-touch-icon"]').forEach((l) => l.remove());
  all('style').forEach((x) => { if (x.textContent.includes('__nextjs_font')) x.remove(); });
  const st = document.createElement('style');
  st.textContent = '[hidden]{display:none!important}';
  document.head.append(st);
}

/** The copy's own script. */
function live() {
  const one = (q, from = document) => from.querySelector(q);
  const all = (q, from = document) => [...from.querySelectorAll(q)];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const go = (el, room = 76) => scrollTo({ top: el.getBoundingClientRect().top + scrollY - room, behavior: calm ? 'auto' : 'smooth' });

  /* the price list */
  const fold = (h, open) => {
    h.nextElementSibling.hidden = !open;
    one('.bx-wt', h).setAttribute('aria-expanded', String(open));
    if (h.classList.contains('is-g')) h.parentElement.classList.toggle('is-open', open);
  };
  all('.bx-wh').forEach((h) => h.addEventListener('click', (e) => { if (!e.target.closest('.bx-gs')) fold(h, h.nextElementSibling.hidden); }));

  /* the gift pop-up and its three slides */
  const ovl = one('.bx-ovl'), track = one('.g7-track', ovl), slides = all('.g7-s', ovl), dots = all('.dots button', ovl);
  const prev = one('.is-prev', ovl), next = one('.is-next', ovl);
  let at = 0, back = null, row = null;
  const mark = (k) => {
    at = k;
    slides.forEach((s, i) => { s.inert = i !== k; });
    dots.forEach((d, i) => d.setAttribute('aria-current', String(i === k)));
    prev.disabled = k === 0; next.disabled = k === slides.length - 1;
    one('.g7-nav .n', ovl).textContent = `${k + 1} of ${slides.length}`;
  };
  const slide = (k, still) => { const to = Math.max(0, Math.min(slides.length - 1, k)); track.scrollTo({ left: slides[to].offsetLeft - slides[0].offsetLeft, behavior: still || calm ? 'instant' : 'smooth' }); };
  track.addEventListener('scroll', () => { const w = slides[1].offsetLeft - slides[0].offsetLeft; if (w) mark(Math.max(0, Math.min(slides.length - 1, Math.round(track.scrollLeft / w)))); }, { passive: true });
  prev.addEventListener('click', () => slide(at - 1));
  next.addEventListener('click', () => slide(at + 1));
  dots.forEach((d, i) => d.addEventListener('click', () => slide(i)));
  const show = (from) => {
    back = document.activeElement;
    const label = from && from.dataset.label;
    row = from && !label ? from.closest('.bx-wh') : null;
    const w = one('.bx-pop-with', ovl);
    w.firstChild.textContent = label ? 'Free with this package' : 'Free with';
    one('b', w).textContent = label || 'selected New Year packages';
    one('.bx-pop-cta', ovl).textContent = label ? 'Back to the price list' : 'See the packages';
    ovl.dataset.all = label ? '' : '1';
    ovl.hidden = false;
    slide(0, true); mark(0);
    one('.bx-pop-x', ovl).focus({ preventScroll: true });
  };
  const shut = (then) => {
    const done = () => { ovl.classList.remove('is-closing'); ovl.hidden = true; if (back) back.focus({ preventScroll: true }); if (then) then(); };
    if (calm || !matchMedia('(max-width: 639px)').matches) return done();
    ovl.classList.add('is-closing'); setTimeout(done, 280);
  };
  const see = () => { if (row) { fold(row, true); go(row); } else go(one('#vip-list')); };
  one('.bx-gx').addEventListener('click', () => show());
  all('.bx-gs').forEach((s) => s.addEventListener('click', () => show(s)));
  one('.bx-pop-x', ovl).addEventListener('click', () => shut());
  one('.bx-pop-cta', ovl).addEventListener('click', () => shut(ovl.dataset.all ? see : null));
  ovl.addEventListener('click', (e) => { if (e.target === ovl) shut(); });
  addEventListener('keydown', (e) => {
    if (ovl.hidden) return;
    if (e.key === 'Escape') shut();
    if (e.key === 'ArrowRight') { e.preventDefault(); slide(at + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); slide(at - 1); }
  });

  /* links inside the page, the phone numbers on small screens, the two films */
  all('a[href="#vip-list"], a[href="#clinic"], a[href="#gift"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); go(one(a.getAttribute('href')), a.hash === '#gift' ? 64 : 76); }));
  const call = one('[aria-controls="v2-calls"]'), calls = one('#v2-calls');
  const flip = (open) => { calls.hidden = !open; call.setAttribute('aria-expanded', String(open)); };
  call.addEventListener('click', () => flip(calls.hidden));
  all('a', calls).forEach((a) => a.addEventListener('click', () => flip(false)));
  const film = one('.g5-video video'), start = one('.g5-play');
  start.addEventListener('click', () => { start.hidden = true; film.controls = true; film.play().catch(() => {}); });
  film.addEventListener('ended', () => { film.controls = false; film.load(); start.hidden = false; });
  const play = one('button[aria-label="Play the clinic film"]');
  if (play) play.addEventListener('click', () => {
    const v = document.createElement('video');
    Object.assign(v, { src: 'assets/clinic/ndm-clinic.mp4', poster: 'assets/clinic/ndm-clinic-poster.jpg', controls: true, autoplay: true, playsInline: true });
    v.className = 'absolute inset-0 h-full w-full object-cover';
    play.replaceWith(v);
  });

  /* "Open now": the clinics' hours (web/src/config/site.ts), in Toronto time */
  const dot = one('.v2-foot .v2-dot');
  if (dot) {
    const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const till = (d) => (d === 0 ? 0 : d === 6 ? 17 : 19);
    const read = () => {
      const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', weekday: 'long', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
      const get = (t) => parts.find((x) => x.type === t).value;
      const d = DAYS.indexOf(get('weekday')), h = Number(get('hour'));
      const open = h >= 10 && h < till(d);
      let text = `Open Now, Until ${till(d) - 12}PM`;
      if (!open) {
        if (till(d) && h < 10) text = 'Opens Today At 10AM';
        else { let k = 1; while (!till((d + k) % 7)) k++; text = `Opens ${k === 1 ? 'Tomorrow' : DAYS[(d + k) % 7]} At 10AM`; }
      }
      dot.classList.toggle('is-open', open);
      dot.nextSibling.textContent = text;
    };
    read(); setInterval(read, 60000);
  }
}

module.exports = { prep, finish, script: `(${live})();` };
