# Beachwalk Villas — Next.js + Tailwind + Cloudflare

Website for beachwalkvillas.net (Carlsbad, CA). It is a static site: Next.js
builds every page to plain HTML in `./out`, and Cloudflare serves those files.
There is no server code.

## Stack
- **Framework:** Next.js 16 (App Router, `output: "export"`), React 19, TypeScript
- **Styling:** Tailwind CSS 4 (tokens in `src/styles/global.css` under `@theme`)
- **Fonts:** Playfair Display + Inter, self-hosted with `next/font` (no Google Fonts requests)
- **Content:** one Markdown file per villa in `content/villas/`
- **Images:** `next/image` with pre-built WebP versions (see [Images](#images))
- **Hosting:** Cloudflare Workers static assets (`wrangler.jsonc` → `./out`)
- **Analytics:** GTM (GA4) and Microsoft Clarity, loaded only after cookie consent; Cloudflare Web Analytics optional

## Commands

| Command | What it does |
|---|---|
| `npm install` | Install dependencies (Node 20.9 or newer; `.nvmrc` says 22) |
| `npm run dev` | Local site at http://localhost:3000 |
| `npm run build` | Build the whole site into `./out` |
| `npm run preview` | Serve `./out` locally |
| `npm test` | Contact-form and consent unit tests |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript checks |
| `npm run images:optimize` | Shrink new photos in `public/images` (run after adding photos) |

To test exactly as Cloudflare serves it (redirects, 404 page): `npm run build`, then `npx wrangler dev`.

## Project structure

```
src/app/                    # one folder per page (page.tsx)
  layout.tsx                # <head>, fonts, nav, footer, consent banner
  page.tsx                  # Home
  villas/page.tsx           # All villas grid + filter (?category=studio, etc.)
  villas/[slug]/page.tsx    # Villa detail page (one per Markdown file)
  amenities/ attractions/ promotions/ health-and-safety/
  reservation-policies/ privacy-policy/ contact-us/ sitemap/
  not-found.tsx             # 404 page
  sitemap.ts  robots.ts     # /sitemap.xml and /robots.txt
src/components/             # Nav, Footer, Hero, VillaCard, Gallery, ContactForm, ConsentBanner, ...
src/lib/
  site.ts                   # phone, email, nav links, sister properties, GTM/Clarity ids
  seo.ts                    # page titles/descriptions, share image, business JSON-LD
  villas.ts                 # loads + validates content/villas/*.md
  consent.ts                # consent logic (tested)
  contact-draft.ts          # email-draft logic (tested)
  image-loader.ts  image-widths.mjs
content/villas/*.md         # villa details (frontmatter) + description (body)
public/images/              # all photos (originals, ≤2000px)
public/_redirects           # old WordPress URLs → new pages
scripts/                    # image tools
tests/                      # node --test unit tests
```

## Content updates

### Villa details
Edit the villa's file in `content/villas/`. The frontmatter (name, type, beds,
baths, guests, photos, amenities, featured, sort order) is checked when the site
builds: a typo or a photo path that doesn't exist stops the build with a clear
message. The text below the frontmatter is the description on the villa page.
Photo paths start with `/images/` (files live in `public/images/`).

To add a villa, copy an existing file and change it; the file name becomes the
URL (`ocean-front-villa-6.md` → `/villas/ocean-front-villa-6/`). It is added to
the villas grid, sitemap and filter automatically.

### Pricing and booking
Prices are not shown on the site. "Book Now" in the menu and on the home page
goes to the Contact page; on a villa page it jumps to that page's inquiry form. Each villa file has a `guestyUrl` (currently the generic Guesty
page) for when direct booking links are wanted.

### Shared details
Phone, email, address, nav links and the "Other Properties" links live in
`src/lib/site.ts`. Page titles and descriptions are at the top of each page file.

### Brand colours & fonts
Tokens are in `src/styles/global.css` under `@theme`:
- Sand background `#F7F3EC` · Surface `#FFFFFF`
- Ocean teal `#1F6F78` · Dark teal `#16555C`
- Sunset coral `#E0763C` (used sparingly)
- Navy text `#1C2B33` · Muted `#5C6B72` · Border `#E7DFD2`

Fonts are set in `src/app/layout.tsx`.

## Images
1. Put photos in `public/images/` and run `npm run images:optimize` once (resizes
   to ≤2000px and recompresses; commit the result).
2. Use them with `next/image` (`<Image src="/images/..." ... sizes="..." />`).
   `npm run dev` / `npm run build` automatically create WebP copies in 9 widths
   in `public/_img/` (not committed; only new or changed photos are redone), and
   each visitor's browser downloads the size that fits their screen.
3. Logos and SVGs are used as-is.

## Contact form
The inquiry form (`src/components/ContactForm.tsx`) prepares a plain-text email
to `reservations@beachwalkvillas.net` in the visitor's browser. They review it,
open it in their own email app and press Send. Nothing is sent by the site, and
no email service or key is needed. Copy buttons keep the full text available if
the email app can't be opened. On villa pages the villa is preselected.

## Privacy policy & consent banner
- Policy page: `src/app/privacy-policy/page.tsx` (operator, date and tracker ids in `src/lib/site.ts`).
- Banner: `src/components/ConsentBanner.tsx`; logic and tests in `src/lib/consent.ts` / `tests/consent.test.mjs`.
- GTM and Clarity are **not** in the page head. Consent Mode v2 defaults to denied; both load only after the visitor accepts analytics. Global Privacy Control is honoured. Don't add a GTM `<noscript>` iframe or a direct tracking script; load any new tracker from `ConsentBanner.tsx` and list it in the policy.
- Any `[data-consent-open]` element reopens the banner (footer "Cookie Settings" does).
- The Google Map on `/contact-us/` loads only when clicked. Load other embeds the same way and list them in the policy.
- When the policy materially changes, bump `privacyPolicyUpdated` in `site.ts` and `CONSENT_VERSION` in `consent.ts` (re-asks visitors).

## Deploying (Cloudflare)
Cloudflare builds and deploys from GitHub. Settings in the Cloudflare dashboard
(**Workers & Pages → beachwalk-villas → Settings → Build**):

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Production branch | `main` |

`wrangler.jsonc` points Cloudflare at `./out` and turns on the site's 404 page.
`public/_redirects` is copied into `./out` and handled by Cloudflare.

Optional variable (set in the dashboard under **Variables and secrets** for the build):
`NEXT_PUBLIC_CF_BEACON_TOKEN` (Cloudflare Web Analytics). Values are baked in at
build time. For local use, copy `.env.example` to `.env.local` (never committed).

## Redirects
`public/_redirects` maps the old WordPress addresses (with and without the
trailing slash) to the new pages, including category pages to the pre-filtered
villas grid (`/studios/` → `/villas/?category=studio`) and the old
`/sitemap-index.xml` to `/sitemap.xml`. Exact paths go above the `*` catch-alls.

## Still to do
- [ ] Check the inquiry draft opens correctly in phone and desktop mail apps
- [ ] Confirm the `reservations@` and `info@beachwalkvillas.net` inboxes
- [ ] Confirm villa gallery photos match each villa
- [ ] Real Guesty booking link per villa, if wanted
- [ ] After launch: submit `https://beachwalkvillas.net/sitemap.xml` in Google Search Console and run Google's Rich Results Test on a villa page

History: the site moved from WordPress to Astro, then to Next.js
(December 2026). The migration plan and test results are in
`docs/NEXTJS_MIGRATION_PLAN.md`.
