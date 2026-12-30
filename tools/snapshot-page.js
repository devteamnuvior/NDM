/*
 * A static HTML copy of one page of the live site, to open from this folder (user, 2026-12-04: black-friday-live.html).
 *
 *   node tools/snapshot-page.js /black-friday black-friday-live.html
 *   node tools/snapshot-page.js /holiday-sale holiday-sale.html http://localhost:3005   (from the local site: its photos go inside the file)
 *
 * It opens the page in Chrome (Playwright from web/node_modules), scrolls through it so every section has loaded and
 * shown itself, and saves what the browser shows:
 *   - every stylesheet inline, its fonts embedded (a file opened from disk may not load fonts from another site);
 *   - photos and other files as full addresses of the site (they need an internet connection);
 *   - no scripts at all: no Next.js, and no Tag Manager or Meta pixel, so opening the copy reports nothing to the
 *     clinic's analytics. While the copy is made, requests to the trackers are blocked too.
 * So the copy looks like the page but does not respond: pickers, the plan and the countdown (frozen at the moment the
 * copy was made) work only on the site itself. A fourth argument may name a file that keeps a page's own parts working
 * (user, 2026-12-23: tools/snapshot-boxing-day.js): `prep(page)` runs before the copy is made, `finish` in the page
 * just before it is saved, and `script` is written into the copy.
 */
const path = require('path');
const fs = require('fs');
const { chromium } = require(path.join(__dirname, '../web/node_modules/playwright'));

const [, , pagePath = '/black-friday', outFile = 'black-friday-live.html', origin = 'https://newdermamedlaserclinic.com', hookFile] = process.argv;
const hook = hookFile ? require(path.resolve(process.cwd(), hookFile)) : {};
const LIVE = 'https://newdermamedlaserclinic.com';
const TRACKERS = /googletagmanager|google-analytics|doubleclick|facebook\.(net|com)|connect\.facebook|clarity\.ms|hotjar/i;

const abs = (u, base) => {
  try { return new URL(u, base).href; } catch { return u; }
};

async function inlineCss(css, cssUrl) {
  const out = [];
  let last = 0;
  /* a quoted address is read to its closing quote, so a drawing written inside the stylesheet (an SVG data address
     with its own quotes and its own url(...)) stays whole */
  for (const m of css.matchAll(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^'")\s]+))\s*\)/g)) {
    out.push(css.slice(last, m.index));
    last = m.index + m[0].length;
    const raw = (m[1] ?? m[2] ?? m[3]).trim();
    if (raw.startsWith('data:') || raw.startsWith('#')) { out.push(m[0]); continue; }
    const url = abs(raw, cssUrl);
    if (/\.(woff2?|ttf|otf)(\?|$)/i.test(url)) {
      const r = await fetch(url);
      if (r.ok) {
        const type = url.includes('.woff2') ? 'font/woff2' : url.includes('.woff') ? 'font/woff' : 'font/ttf';
        out.push(`url(data:${type};base64,${Buffer.from(await r.arrayBuffer()).toString('base64')})`);
        continue;
      }
    }
    out.push(`url("${url}")`);
  }
  out.push(css.slice(last));
  return out.join('');
}

(async () => {
  const url = origin.replace(/\/$/, '') + pagePath;
  const browser = await chromium.launch({ channel: 'chrome' });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.route(TRACKERS, (r) => r.abort());
  const page = await ctx.newPage();
  await page.goto(url, { waitUntil: 'load', timeout: 180000 });
  await page.waitForTimeout(4000);
  if (hook.prep) await hook.prep(page);
  /* scroll through, so lazy photos load and every section's reveal has run */
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 600) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(150); }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(1500);

  if (hook.finish) await page.evaluate(hook.finish);
  const snap = await page.evaluate(() => {
    const sheets = [...document.querySelectorAll('link[rel="stylesheet"]')].map((l) => l.href);
    /* lazy photos: keep the loaded address so the copy shows them at once */
    document.querySelectorAll('img').forEach((i) => { if (i.currentSrc) i.setAttribute('src', i.currentSrc); i.removeAttribute('srcset'); i.removeAttribute('loading'); });
    document.querySelectorAll('video').forEach((v) => v.removeAttribute('autoplay'));
    return { sheets, html: document.documentElement.outerHTML, lang: document.documentElement.lang };
  });
  await browser.close();

  let styles = '';
  for (const href of snap.sheets) {
    const r = await fetch(href);
    if (r.ok) styles += `<style data-from="${new URL(href).pathname}">\n${await inlineCss(await r.text(), href)}\n</style>\n`;
  }

  let html = snap.html;
  html = html
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, '')
    .replace(/<iframe\b[^>]*(googletagmanager|facebook)[^>]*>[\s\S]*?<\/iframe>/gi, '')
    .replace(/<link\b[^>]*rel="(stylesheet|preload|modulepreload|prefetch|preconnect|dns-prefetch)"[^>]*>/gi, '')
    .replace(/<nextjs-portal\b[\s\S]*?<\/nextjs-portal>/gi, '');
  /* every address of the site in the page: full, so the copy reaches the site's photos and links */
  html = html.replace(/\b(src|href|poster)="(\/(?!\/)[^"]*)"/g, (_, a, u) => `${a}="${origin}${u}"`);
  html = html.replace(/url\((&quot;|['"]?)(\/[^)'"&]+)(&quot;|['"]?)\)/g, (_, q1, u, q2) => `url(${q1}${origin}${u}${q2})`);
  /* a copy of the local site (user, 2026-12-07: holiday-sale.html) must open with no server running: its photos go
     inside the file */
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?/.test(origin)) {
    const inlined = new Map();
    for (const [, src] of html.matchAll(/<(?:img|video)\b[^>]*?\b(?:src|poster)="([^"]+)"/g)) {
      const full = src.replace(/&amp;/g, '&');
      if (inlined.has(src) || !full.startsWith(origin)) continue;
      const r = await fetch(full);
      if (!r.ok) continue;
      const type = (r.headers.get('content-type') || 'image/jpeg').split(';')[0];
      if (!type.startsWith('image/')) continue;
      inlined.set(src, `data:${type};base64,${Buffer.from(await r.arrayBuffer()).toString('base64')}`);
    }
    html = html.replace(/(<(?:img|video)\b[^>]*?\b(?:src|poster)=")([^"]+)"/g, (m, pre, src) => (inlined.has(src) ? `${pre}${inlined.get(src)}"` : m));
    /* links to other pages open the live site: the local one is not running when the copy is read */
    html = html.replace(/(<a\b[^>]*?\bhref=")([^"]+)"/g, (m, pre, u) => (u.startsWith(origin) ? `${pre}${LIVE}${u.slice(origin.length)}"` : m));
    /* what is left (the styles' pictures, a film): from the project's own folder when the file is there, so it shows with no server */
    html = html.replace(/<link\b[^>]*rel="(?:apple-touch-)?icon"[^>]*>/gi, '');
    const own = (s) => s.split(origin).join('\u0000').replace(/\u0000(\/assets\/[^"')?&\s]+)/g, (m, u) => (fs.existsSync(path.join('web/public', u)) ? `web/public${u}` : m)).split('\u0000').join(origin);
    html = own(html);
    styles = own(styles);
    console.log(`${inlined.size} photos put inside the file`);
  }
  const stamp = new Date().toISOString().slice(0, 16).replace('T', ' ');
  const note = `<!-- Static copy of ${url}, made ${stamp} UTC by tools/snapshot-page.js. ${hook.script ? 'Its only script is the copy\'s own.' : 'No scripts: it looks like the page but does not respond.'} Refresh: node tools/snapshot-page.js ${process.argv.slice(2).join(' ')} -->\n`;
  html = html.replace(/<html\b[^>]*>/i, (m) => `${m}\n`).replace(/<\/head>/i, () => `${styles}</head>`);
  if (hook.script) html = html.replace(/<\/body>/i, () => `<script>${hook.script}</script></body>`);
  fs.writeFileSync(path.resolve(process.cwd(), outFile), `<!DOCTYPE html>\n${note}${html}\n`);
  console.log(`${outFile}: ${(fs.statSync(outFile).size / 1024).toFixed(0)} KB, ${snap.sheets.length} stylesheets, from ${url}`);
})().catch((e) => { console.error(e.message); process.exit(1); });
