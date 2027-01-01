# NewDermaMed website (Next.js)

The NewDermaMed site. Prices come from WooCommerce and editable words from WordPress (`../cms`).

## Stack

Next.js 16 (App Router, Turbopack), React 19, TypeScript (strict), Tailwind CSS 4, Playwright for browser tests.

## Commands

| Command | What it does |
|---|---|
| `npm run dev` | Development server on http://localhost:3000 |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run typecheck` | TypeScript check |
| `npm run lint` | ESLint |
| `npm run test:e2e` | Browser tests (run `build` first; needs Google Chrome) |

## Structure

```
scripts/
  site_colours.py         replaces typed blues and golds by the site's colour variables (styles/base.css)
src/
  app/
    layout.tsx            every page: fonts, smooth scroll, the booking pop-up
    (site)/               pages inside the site header and footer: home, pricing, promotion, before-after,
                          aptos-thread-lift, botox, wrinkles-fine-lines, about, blog, the blog article, privacy, terms, refunds
    black-friday-sale/    the sale page, with its own header and footer
  assets/images/          photos imported by components (optimised by next/image)
  components/
    home/                 home page sections (several are reused on the inner pages)
    layout/               the site header, footer, smooth scroll, pop-ups
    booking/ cart/ chat/ black-friday/ reviews/ team/ specials/   site-wide features
    pricing/ promotion/ before-after/ about/ blog/ legal/ bf-sale/   page sections
    treatment/            treatment page sections (Aptos; procedure pages such as Botox, from the WordPress post type "Procedures"; also the header and several sections of concern pages)
    concern/              concern page sections (Wrinkles & fine lines)
    ui/                   shared building blocks: Button, icons, SiteLink, Eyebrow, TwoTone, Faq, Breadcrumb, SubNav
  config/                 content and settings: navigation, routes, clinics, prices, page content
  hooks/                  shared behaviour: scroll, header tone, reveal, in-view, cart
  lib/                    helpers with no UI: routes, prices, cart store, scroll, dom
    wordpress/            the server-only WordPress API client and content readers
  styles/                 one file per area, in the order of src/app/globals.css; page-*.css holds one page's own rules
  types/                  shared TypeScript types
tests/
  *.spec.ts               behaviour of the sections and pages
```

## WordPress (headless backend)

Content will come from the headless WordPress in `../cms` (see its README). Nothing on the site reads
from it yet: every page still uses `src/config/`.

- `src/lib/wordpress/` is the only code that talks to WordPress, and it is server-only: `config.ts`
  (environment), `client.ts` (`wpFetch`: one GET with a time limit, every failure a `WordPressError`),
  `content.ts` (a collection page, an entry by slug), `posts.ts` / `pages.ts` (cached readers with
  `"use cache"`, `cacheLife` and `cacheTag`), `health.ts`, `tags.ts`. Import from `@/lib/wordpress`.
- Types of the API answers: `src/types/wordpress.ts`.
- Settings: copy `.env.example` to `.env.local`. `WORDPRESS_API_URL` and the optional credentials have no
  `NEXT_PUBLIC_` prefix, so they stay on the server.
- Server Components fetch and pass data down as props; UI components never fetch. A cached reader can be
  awaited anywhere; a read that must be fresh on every request goes inside `<Suspense>`. Use `settle()`
  where the page should fall back instead of failing when WordPress is down.
- `GET /api/cms/health` reports whether this server can reach WordPress.
- New content type: add its type, then a module like `posts.ts`, and export it from `index.ts`.

After adding a new CSS file, build from a clean cache once (`rm -rf .next`).
