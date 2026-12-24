/*
 * The parts of Ali's Boxing Day page (Next.js, /boxing-day) that keep working in its HTML copy, boxing-day-ali.html
 * (user, 2026-12-23: keep our own boxing-day.html and have Ali's beside it). With the local site running:
 *
 *   node tools/snapshot-page.js /boxing-day boxing-day-ali.html http://localhost:3005 tools/snapshot-boxing-day.js
 *
 * The copy holds every row of the price list, closed; its small script opens and closes them, shows the gift bar and
 * the gift sheet, plays the clinic film (from assets/clinic/) and keeps the "open now" line right.
 */

/** Opens everything once, so that all of it is in the page, and keeps a copy of the gift sheet. */
async function prep(page) {
  await page.evaluate(async () => {
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const closed = () => [...document.querySelectorAll('#vip-list .bx-wt[aria-expanded="false"]')];
    for (let i = 0; i < 4 && closed().length; i++) { closed().forEach((b) => b.click()); await wait(700); }
    if (closed().length) throw new Error(`${closed().length} rows of the price list did not open`);
    document.querySelector('[aria-controls="v2-calls"]').click();
    document.querySelector('.bx-ghost').click();
    await wait(2500);
    const sheet = document.querySelector('.bx-ovl');
    sheet.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; });
    await wait(1500);
    window.__sheet = sheet.outerHTML;
    sheet.querySelector('.bx-pop-x').click();
    await wait(600);
  });
}

/** Runs in the page just before it is saved: everything back to how the page opens. */
function finish() {
  const all = (q, from = document) => [...from.querySelectorAll(q)];
  all('.bx-wt').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  all('.bx-wg').forEach((g) => g.classList.remove('is-open'));
  all('.bx-wn, .bx-wi > .bx-wo').forEach((x) => { x.hidden = true; });
  /* the gift strips repeat the sheet's three photos some hundred times: the copy keeps one of each and shares it */
  all('.bx-wc').forEach((c) => {
    const t = c.closest('.bx-wi') || c.closest('.bx-wg');
    const label = `${t.querySelector('.bx-nm').textContent}, ${c.querySelector('.bx-cn').textContent} · ${c.querySelector('.bx-cz b').textContent}`;
    all('.bx-gs', c).forEach((s) => {
      s.dataset.label = label;
      all('img', s).forEach((i, n) => { const j = document.createElement('img'); j.alt = ''; j.width = 56; j.height = 56; j.style.cssText = i.style.cssText; j.dataset.gift = n; i.replaceWith(j); });
    });
  });
  const calls = document.getElementById('v2-calls');
  calls.hidden = true;
  document.querySelector('[aria-controls="v2-calls"]').setAttribute('aria-expanded', 'false');
  document.querySelector('.bx-gx').classList.remove('is-on');
  all('.book-pop, next-route-announcer').forEach((x) => x.remove());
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
  const go = (el, room) => scrollTo({ top: el.getBoundingClientRect().top + scrollY - room, behavior: calm ? 'auto' : 'smooth' });

  /* the price list */
  all('.bx-wh').forEach((h) => h.addEventListener('click', () => {
    const b = one('.bx-wt', h), box = h.nextElementSibling;
    const open = box.hidden;
    box.hidden = !open;
    b.setAttribute('aria-expanded', String(open));
    if (h.classList.contains('is-g')) h.parentElement.classList.toggle('is-open', open);
  }));

  /* the gift: photos shared from the sheet, the sheet, the bar */
  const ovl = one('.bx-ovl'), bar = one('.bx-gx'), cta = one('#v2-cta');
  const pics = all('.bx-pop-it > img', ovl).map((i) => i.src);
  all('img[data-gift]').forEach((i) => { i.src = pics[i.dataset.gift]; });
  const sync = () => { const on = ovl.hidden && cta.getBoundingClientRect().bottom < 0; bar.classList.toggle('is-on', on); bar.tabIndex = on ? 0 : -1; };
  let back = null;
  const show = (label) => {
    back = document.activeElement;
    const withP = one('.bx-pop-with', ovl);
    one('.bx-pop-l', ovl).textContent = label ? 'What you get' : 'What you get with selected packages';
    withP.firstChild.textContent = label ? 'Free with this package' : 'Free with';
    one('b', withP).textContent = label || 'selected Boxing Day packages';
    one('.bx-pop-cta', ovl).firstChild.textContent = label ? 'Back to the price list' : 'See the packages';
    ovl.dataset.all = label ? '' : '1';
    ovl.hidden = false; sync(); one('.bx-pop-x', ovl).focus({ preventScroll: true });
  };
  const shut = (then) => {
    const done = () => { ovl.classList.remove('is-closing'); ovl.hidden = true; sync(); if (back) back.focus({ preventScroll: true }); if (then) then(); };
    if (calm || !matchMedia('(max-width: 639px)').matches) return done();
    ovl.classList.add('is-closing'); setTimeout(done, 280);
  };
  const toList = () => go(one('#vip-list'), 76);
  one('.bx-ghost').addEventListener('click', () => show());
  bar.addEventListener('click', () => show());
  all('.bx-gs').forEach((s) => s.addEventListener('click', () => show(s.dataset.label)));
  one('.bx-pop-x', ovl).addEventListener('click', () => shut());
  one('.bx-pop-cta', ovl).addEventListener('click', () => shut(ovl.dataset.all ? toList : null));
  ovl.addEventListener('click', (e) => { if (e.target === ovl) shut(); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !ovl.hidden) shut(); });
  addEventListener('scroll', sync, { passive: true });
  sync();

  /* links inside the page, the phone numbers on small screens, the clinic film */
  all('a[href="#vip-list"], a[href="#clinic"]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); go(one(a.getAttribute('href')), 76); }));
  const call = one('[aria-controls="v2-calls"]'), calls = one('#v2-calls');
  const flip = (open) => { calls.hidden = !open; call.setAttribute('aria-expanded', String(open)); };
  call.addEventListener('click', () => flip(calls.hidden));
  all('a', calls).forEach((a) => a.addEventListener('click', () => flip(false)));
  const play = one('button[aria-label="Play the clinic film"]');
  play.addEventListener('click', () => {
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
