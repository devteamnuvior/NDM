/* Boxing Day Sale page: price list, filters, my list, countdown, compare photos, clinic film and chat. BX is written by the build. */
(() => {
  const $ = (q, el = document) => el.querySelector(q), $$ = (q, el = document) => [...el.querySelectorAll(q)];
  const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const money = (n) => '$' + (Number.isInteger(n) ? n : n.toFixed(2));
  const pct = (o) => (o[2] > o[1] ? Math.round((1 - o[1] / o[2]) * 100) : 0);
  const KEY = 'ndm-boxing-list';
  let list = [];
  try { list = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { list = []; }
  const has = (k) => list.some((l) => l.key === k);
  const lineOf = (r, i, o) => { const it = r.items[i], x = it[1][o]; return { key: `${it[2]}|${x[0]}`, cat: r.line, name: it[2].replace(/^LHR - /, ''), label: x[0], price: x[1], was: x[2], unit: '' }; };

  /* gold coins (user, 2026-12-22): part of the page, as the snow was, so they scroll away with it. Every section has its own few,
     drifting down behind its words and panels from its top edge to its bottom one, so the fall goes on all the way down the page.
     Mostly small turning coins; one in ten is a faint, soft strip far back. No opening shower; nothing with reduced motion */
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const rnd = (a, b) => a + Math.random() * (b - a);
    const near = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('is-off', !e.isIntersecting)), { rootMargin: '120px 0px' });
    const tall = new ResizeObserver((es) => es.forEach((e) => e.target.style.setProperty('--h', `${Math.round(e.contentRect.height + 30)}px`)));
    $$('.vip-hero, #clinic, #vip-list, #results, section[aria-labelledby="v2-faq-title"], .v2-final, .v2-foot').forEach((sec) => {
      const dark = sec.matches('.vip-hero, .v2-final'), h = sec.offsetHeight, box = document.createElement('div');
      const list = sec.id === 'vip-list'; /* its white panel hides the middle: more pieces, most of them in the margins */
      const n = Math.max(8, Math.min(list ? 46 : 30, Math.round((sec.offsetWidth * h) / (dark ? 52000 : list ? 56000 : 92000))));
      box.className = `bx-fall is-off ${dark ? '' : 'is-light'}`; box.setAttribute('aria-hidden', 'true');
      box.innerHTML = Array.from({ length: n }, (_, i) => {
        const strip = i % 10 === 4, t = h / rnd(26, 46), s = strip ? rnd(12, 18) : rnd(4.5, 10.5);
        return `<i class="${strip ? 'is-strip' : ''}" style="--x:${(list && i % 4 ? (i % 2 ? rnd(.5, 8) : rnd(91, 98.5)) : rnd(1, 98)).toFixed(1)}%;--s:${s.toFixed(1)}px;--w:${(list ? rnd(-14, 14) : rnd(-46, 46)).toFixed(0)}px;--t:${t.toFixed(1)}s;--d:-${rnd(0, t).toFixed(1)}s;--k:${rnd(2.6, 5.5).toFixed(1)}s;--z:${rnd(-70, 70).toFixed(0)}deg"><b></b></i>`;
      }).join('');
      if (!sec.matches('.vip-hero')) sec.classList.add('bx-host');
      sec.prepend(box); near.observe(box); tall.observe(box);
    });
  }

  /* a row starts on its biggest offer when it is 60% or more, else on its first package */
  BX.rows.forEach((r) => {
    let b = [0, 0, 0];
    r.items.forEach((it, i) => it[1].forEach((o, j) => { if (pct(o) > b[2]) b = [i, j, pct(o)]; }));
    r.at = b[2] >= 60 ? [b[0], b[1]] : [0, 0];
  });

  const dd = (id, label, text, wide) => `<div class="v2-dd" data-dd="${id}"><button type="button" aria-haspopup="listbox" aria-expanded="false" aria-label="${esc(label)}: ${esc(text)}" class="v2-dd-btn"><span class="truncate">${esc(text)}</span>${BX.chev}</button></div>`;
  const rowHtml = (r) => {
    const [i, o] = r.at, it = r.items[i], x = it[1][o], p = pct(x), k = lineOf(r, i, o).key, many = r.items.length > 1;
    const each = x[3] > 1 ? `${money(Math.round((x[1] / x[3]) * 100) / 100)} per session` : '';
    return `<h3 class="v2-row-name flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5 font-aeonik text-[20px] font-normal leading-[1.25] text-ndm-ink xl:text-[19px]"><span class="v2-row-title min-w-0 font-semibold">${esc(r.cat)}</span>${p ? `<span class="v2-tag">${p}% off</span>` : ''}</h3>
      <div class="v2-row-pick grid gap-2 ${many ? 'grid-cols-[minmax(0,1fr)_minmax(0,var(--v2-pack,148px))]' : 'grid-cols-1'}">${many ? dd('item', `${r.cat}, treatment or area`, it[0]) : ''}${dd('opt', `${r.cat}, package`, x[0])}</div>
      <p class="v2-row-price whitespace-nowrap"><b class="font-aeonik text-[28px] font-normal leading-[1.1] text-ndm-ink tabular-nums">${money(x[1])}</b>${x[2] ? `<s class="ml-2 font-inter text-[14px] text-[color:var(--v-7D8B9C)]">${money(x[2])}</s><span class="mt-0.5 block font-inter text-[13.5px] font-semibold text-[color:var(--v-0C72AE)]">Save ${money(Math.round((x[2] - x[1]) * 100) / 100)}${each ? `<span class="font-normal text-ndm-muted max-[1359px]:hidden"> · </span><span class="font-normal text-ndm-muted max-[1359px]:block">${each}</span>` : ''}</span>` : ''}</p>
      <button type="button" aria-pressed="${has(k)}" class="v2-add ${has(k) ? 'is-on' : ''}" data-add>${has(k) ? 'On my list' : 'Add to my list'}</button>`;
  };
  const ul = $('#bx-rows');
  const lis = BX.rows.map((r, n) => { const li = document.createElement('li'); li.className = 'v2-row'; li.style.setProperty('--i', Math.min(n, 8)); li.innerHTML = rowHtml(r); ul.append(li); return li; });
  const draw = (n) => { lis[n].innerHTML = rowHtml(BX.rows[n]); };

  const closeMenus = () => $$('.v2-dd.is-open').forEach((d) => { d.classList.remove('is-open'); const l = $('.v2-dd-list', d); if (l) l.remove(); $('.v2-dd-btn', d).setAttribute('aria-expanded', 'false'); });
  const openMenu = (d, n) => {
    const r = BX.rows[n], area = d.dataset.dd === 'item', at = r.at[area ? 0 : 1];
    const opts = area ? r.items.map((it) => [it[0], '']) : r.items[r.at[0]][1].map((o) => [o[0], money(o[1])]);
    const box = document.createElement('ul');
    box.setAttribute('role', 'listbox'); box.className = `v2-dd-list overflow-y-auto ${area ? '' : 'is-wide'}`;
    if (!area) box.style.right = '0';
    box.innerHTML = opts.map(([t, h], i) => `<li role="option" tabindex="-1" aria-selected="${i === at}" data-i="${i}" class="v2-dd-opt"><span>${esc(t)}</span>${h ? `<span class="v2-dd-hint">${h}</span>` : ''}</li>`).join('');
    d.append(box); d.classList.add('is-open'); $('.v2-dd-btn', d).setAttribute('aria-expanded', 'true');
    const cur = box.children[at]; box.scrollTop = Math.max(0, cur.offsetTop - 80); cur.focus({ preventScroll: true });
  };
  const choose = (opt) => {
    const li = opt.closest('.v2-row'), n = lis.indexOf(li), r = BX.rows[n], area = opt.closest('.v2-dd').dataset.dd, i = +opt.dataset.i;
    if (area === 'item') { const lab = r.items[r.at[0]][1][r.at[1]][0], j = r.items[i][1].findIndex((o) => o[0] === lab); r.at = [i, j < 0 ? 0 : j]; } else r.at = [r.at[0], i];
    draw(n); $(`[data-dd="${area}"] .v2-dd-btn`, li).focus({ preventScroll: true });
  };
  ul.addEventListener('click', (e) => {
    const opt = e.target.closest('.v2-dd-opt'); if (opt) return choose(opt);
    const btn = e.target.closest('.v2-dd-btn');
    if (btn) { const d = btn.parentElement, was = d.classList.contains('is-open'); closeMenus(); if (!was) openMenu(d, lis.indexOf(d.closest('.v2-row'))); return; }
    if (e.target.closest('[data-add]')) { const n = lis.indexOf(e.target.closest('.v2-row')), r = BX.rows[n]; toggle(lineOf(r, ...r.at)); }
  });
  ul.addEventListener('keydown', (e) => {
    const opt = e.target.closest('.v2-dd-opt'); if (!opt) return;
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choose(opt); }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const m = e.key === 'ArrowDown' ? opt.nextElementSibling : opt.previousElementSibling; if (m) m.focus(); }
    if (e.key === 'Tab') closeMenus();
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.v2-dd')) closeMenus(); });

  /* filters */
  $$('.v2-chip').forEach((c) => c.addEventListener('click', () => {
    const g = c.textContent.trim();
    $$('.v2-chip').forEach((x) => x.setAttribute('aria-pressed', x === c));
    BX.rows.forEach((r, n) => { lis[n].style.display = g === 'All' || r.group === g ? '' : 'none'; });
    /* a shorter list: bring its first row back under the filter bar when the page had scrolled past it */
    const y = $('.v2-panel').getBoundingClientRect().top; if (y < 120) window.scrollTo({ top: window.scrollY + y - 140 });
  }));

  /* the hero tag's three prices */
  const find = (line, item, label) => { const r = BX.rows.find((x) => x.line === line), i = r.items.findIndex((x) => x[2].includes(item)); return lineOf(r, i, r.items[i][1].findIndex((o) => o[0] === label)); };
  const top = [find('Microneedling', 'with PRP', 'Package of 6'), find('Dermal Fillers', 'Lip Enhancement', '2 Syringes'), find('Skin Booster and Bio-stimulators', 'Skin Booster', '1 syringe')];
  const minis = $$('.v2-mini');
  minis.forEach((b, i) => b.addEventListener('click', () => toggle(top[i])));

  /* my list: the bar at the bottom, the sheet, and Check out (the lines go into the site's cart) */
  const bar = document.createElement('div'), sheet = document.createElement('div');
  bar.className = 'fixed inset-x-0 bottom-0 z-[60] border-t border-white/[.14] bg-[color:var(--v-09141F)]/95 pb-[env(safe-area-inset-bottom)] text-white backdrop-blur-[10px]';
  sheet.className = 'fixed inset-0 z-[80] flex items-end justify-center bg-[color:var(--v-08131D)]/60 backdrop-blur-[3px] sm:items-center sm:p-6';
  document.body.append(bar, sheet);
  const sums = () => { const pay = list.reduce((a, l) => a + l.price, 0), reg = list.reduce((a, l) => a + Math.max(l.was, l.price), 0); return [Math.round(pay * 100) / 100, Math.round(reg * 100) / 100, Math.round((reg - pay) * 100) / 100]; };
  const X = '<svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12"/></svg>';
  const listBtn = $('#v2-list-count').closest('button');
  let shown = false;
  function render() {
    const [pay, reg, save] = sums(), n = list.length;
    $('#v2-list-count').textContent = n;
    minis.forEach((b, i) => { const on = has(top[i].key); b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); b.textContent = on ? 'On my list' : 'Add to my list'; });
    bar.style.display = n ? '' : 'none';
    document.documentElement.classList.toggle('has-bar', !!n);
    bar.innerHTML = `<div class="mx-auto flex max-w-[1280px] items-center justify-between gap-3 px-[var(--gx)] py-2.5"><button type="button" data-open class="min-w-0 flex-1 text-left font-inter leading-[1.3]"><b class="block text-[14.5px] font-semibold">My list: ${n} ${n === 1 ? 'treatment' : 'treatments'}<span class="sm:hidden"> · ${money(pay)}</span></b>${save > 0 ? `<span class="block text-[13.5px] font-semibold text-[color:var(--v-F0D79B)]">You save ${money(save)}</span>` : ''}</button><b class="font-aeonik text-[26px] font-normal leading-none tabular-nums max-sm:hidden">${money(pay)}</b><button type="button" data-out class="btn bfd-cta h-12 px-6 font-semibold">Check out</button></div>`;
    sheet.style.display = shown ? '' : 'none';
    if (shown) sheet.innerHTML = `<div role="dialog" aria-modal="true" aria-labelledby="bx-sheet" tabindex="-1" class="flex max-h-[88dvh] w-full flex-col overflow-hidden rounded-t-[26px] bg-white text-ndm-ink sm:max-w-[520px] sm:rounded-[26px]">
      <div class="flex items-center justify-between gap-4 border-b border-black/[.08] px-5 py-4"><h2 id="bx-sheet" class="font-aeonik text-[24px] font-normal leading-none">My list</h2><button type="button" data-close aria-label="Close my list" class="grid size-10 place-items-center rounded-full bg-black/[.05]">${X}</button></div>
      <div class="overflow-y-auto overscroll-contain px-5">${n ? `<ul role="list" class="divide-y divide-black/[.08]">${list.map((l) => `<li class="flex items-center justify-between gap-3 py-3.5"><span class="min-w-0"><span class="block font-inter text-[11.5px] font-semibold uppercase tracking-[.13em] text-ndm-muted">${esc(l.cat)}</span><span class="mt-0.5 block font-inter text-[15px] leading-[1.35]">${esc(l.name)}<span class="text-ndm-muted"> · ${esc(l.label)}</span></span></span><span class="flex shrink-0 items-center gap-2.5"><span class="text-right font-inter text-[15.5px] font-semibold tabular-nums">${money(l.price)}${l.was > l.price ? `<s class="block text-[12.5px] font-normal text-ndm-muted">${money(l.was)}</s>` : ''}</span><button type="button" data-rm="${esc(l.key)}" aria-label="Remove ${esc(l.name)}" class="grid size-9 place-items-center rounded-full border border-black/10 text-ndm-muted">${X}</button></span></li>`).join('')}</ul>` : '<p class="py-8 font-inter text-[15.5px] leading-[1.6] text-ndm-muted">Your list is empty. Add a treatment from the Boxing Day price list to see your total and your saving.</p>'}</div>
      <div class="border-t border-black/[.08] bg-[color:var(--v-FAFAF8)] px-5 pb-4 pt-4">${n ? `<dl class="mb-3.5 grid grid-cols-[1fr_auto] gap-y-1 font-inter text-[14.5px]">${save > 0 ? `<dt class="text-ndm-muted">Regular price</dt><dd class="text-right tabular-nums text-ndm-muted"><s>${money(reg)}</s></dd><dt class="font-semibold text-[color:var(--v-0C72AE)]">You save</dt><dd class="text-right font-semibold tabular-nums text-[color:var(--v-0C72AE)]">${money(save)}</dd>` : ''}<dt class="self-end font-semibold">Your Boxing Day total</dt><dd class="text-right font-aeonik text-[30px] leading-none tabular-nums">${money(pay)}</dd></dl><button type="button" data-out class="btn bfd-cta h-[52px] w-full text-[16.5px] font-semibold">Check out</button>` : '<a href="#vip-list" data-close class="btn bfd-cta h-[52px] w-full text-[16.5px] font-semibold">See all Boxing Day prices</a>'}<p class="mt-3 text-center font-inter text-[12.5px] leading-[1.5] text-ndm-muted">Prices in CAD, before tax. Every package includes a free consultation and VISIA® skin analysis.</p></div></div>`;
  }
  function toggle(l) {
    list = has(l.key) ? list.filter((x) => x.key !== l.key) : [...list, l];
    try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { /* the list lasts for this visit */ }
    BX.rows.forEach((_, n) => draw(n)); render();
  }
  const show = (on) => { shown = on; render(); if (on) $('[role=dialog]', sheet).focus(); else listBtn.focus({ preventScroll: true }); };
  listBtn.addEventListener('click', () => show(true));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { closeMenus(); if (shown) show(false); } });
  [bar, sheet].forEach((el) => el.addEventListener('click', (e) => {
    if (e.target.closest('[data-open]')) return show(true);
    if (e.target === sheet || e.target.closest('[data-close]')) return show(false);
    const rm = e.target.closest('[data-rm]'); if (rm) return toggle(list.find((l) => l.key === rm.dataset.rm));
    if (e.target.closest('[data-out]')) {
      try { const cart = JSON.parse(localStorage.getItem('ndm-cart')) || []; localStorage.setItem('ndm-cart', JSON.stringify([...cart.filter((c) => !has(c.key)), ...list.map((l) => ({ ...l, qty: 1 }))])); } catch (err) { /* storage blocked */ }
      location.href = 'cart.html';
    }
  }));
  render();

  /* countdown: to the first day, then to the end */
  const T0 = Date.parse(BX.start), T1 = Date.parse(BX.end);
  const words = (ms) => { const h = Math.floor(ms / 36e5), d = Math.floor(h / 24), m = Math.floor(ms / 6e4) % 60; return d ? `${d} ${d === 1 ? 'day' : 'days'} ${h % 24} hrs` : `${h} hrs ${m} min`; };
  const tick = () => {
    const now = Date.now(), set = (k, t) => { const el = $(`[data-bx="${k}"]`); if (el) el.textContent = t; };
    const soon = now < T0, over = now > T1, left = words((soon ? T0 : T1) - now);
    set('pill', over ? 'The Boxing Day Sale has ended' : soon ? `Starts ${BX.first} · in ${left}` : `Ends ${BX.last} · ${left} left`);
    set('foot', over ? 'The Boxing Day Sale has ended' : soon ? `These prices start in ${left}` : `${left} left at these prices`);
    set('final', over ? 'The sale has ended' : soon ? `Starts in ${left}` : `${left} left`);
    const b = $('.bft-bar i'); if (b) b.style.width = `${soon ? 0 : Math.min(100, ((now - T0) / (T1 - T0)) * 100)}%`;
  };
  tick(); setInterval(tick, 30000);

  /* compare photos */
  $$('.bx-frame input').forEach((r) => r.addEventListener('input', () => r.parentElement.style.setProperty('--p', `${r.value}%`)));

  /* the clinic film, on tap */
  const play = $('[aria-label="Play the clinic film"]');
  if (play) play.addEventListener('click', () => { const v = document.createElement('video'); v.src = 'assets/clinic/ndm-clinic.mp4'; v.controls = v.autoplay = v.playsInline = true; v.className = 'absolute inset-0 h-full w-full object-cover'; play.replaceWith(v); });

  /* phone button */
  const call = $('[aria-controls="v2-calls"]');
  if (call) call.addEventListener('click', () => { location.href = 'tel:+14162248800'; });

  /* chat: the questions block's answers, and the numbers */
  const QA = [['Open to new clients?', 'Yes. New clients are welcome and get the same Boxing Day prices.'], ['What is the $200 gift?', 'Skincare worth $200 for the first 20 purchases, handed to you at your first visit.'],
    ['Can I visit first?', `Yes. Book a free consultation before ${BX.last} and your Boxing Day price is held until that visit.`], ['Talk to a person', 'Call Uptown 416-224-8800 or Downtown 416-671-9766.']];
  const chat = $$('button').find((b) => b.textContent.trim() === 'Chat');
  if (chat) {
    const box = document.createElement('div');
    box.className = 'w-[min(340px,calc(100vw-24px))] overflow-hidden rounded-[18px] bg-white text-ndm-ink ring-1 ring-black/10'; box.style.cssText = 'display:none;box-shadow:0 22px 60px rgba(7,40,30,.4)';
    box.innerHTML = `<b class="block bg-[color:var(--v-0B1B29)] px-4 py-3 font-aeonik text-[18px] font-normal text-white">Chat with NewDermaMed</b><div aria-live="polite" class="flex max-h-[230px] flex-col gap-2 overflow-y-auto px-3.5 pb-1 pt-3.5 font-inter text-[14.5px] leading-[1.45]"><p class="max-w-[88%] self-start rounded-[14px] bg-[color:var(--v-EEF2F6)] px-3 py-2">Hi, welcome to NewDermaMed. Ask me about Boxing Day prices, the gift or booking.</p></div><div class="flex flex-wrap gap-1.5 px-3.5 pb-3 pt-2.5">${QA.map(([q]) => `<button type="button" class="rounded-full border border-[color:var(--v-CBD3DD)] bg-white px-3 py-2 font-inter text-[13px] font-semibold">${q}</button>`).join('')}</div><p class="border-t border-black/[.08] px-3.5 py-2.5 font-inter text-[12px] leading-[1.4] text-ndm-muted">Sale and booking questions only. For medical questions, book a free consultation.</p>`;
    chat.before(box);
    chat.addEventListener('click', () => { const on = box.style.display === 'none'; box.style.display = on ? '' : 'none'; chat.setAttribute('aria-expanded', on); });
    const log = $('[aria-live]', box);
    $$('button', box).forEach((b, i) => b.addEventListener('click', () => { log.insertAdjacentHTML('beforeend', `<p class="max-w-[88%] self-end rounded-[14px] bg-[color:var(--v-0B1B29)] px-3 py-2 text-white">${QA[i][0]}</p><p class="max-w-[88%] self-start rounded-[14px] bg-[color:var(--v-EEF2F6)] px-3 py-2">${QA[i][1]}</p>`); log.scrollTop = log.scrollHeight; }));
  }
})();
