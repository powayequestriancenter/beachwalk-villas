# Beachwalk Villas — Astro → Next.js Migration Plan

Branch: `nextjs-migration` (cut from `main` @ `d1cf9cd`). `main` stays the live Astro site until the Next.js build reaches parity and is approved.

---

## 1. What the site is today

| Area | Current (Astro) |
|---|---|
| Framework | Astro 6, `output: 'static'` (fully pre-rendered) |
| Styling | Tailwind CSS 4 via `@tailwindcss/vite`; tokens in `src/styles/global.css` `@theme` |
| Interactivity | 3 Preact islands (`VillaFilter`, `VillaCard.tsx`, `GalleryIsland`) + inline `<script>` blocks in `Nav`, `Hero`, `ContactForm`, `ConsentBanner`, `contact-us` (map click-to-load), `BaseLayout` (scroll-reveal) |
| Content | Content collection `villas` — 10 Markdown files in `content/villas/`, Zod schema with `image()` fields (`src/content.config.ts`) |
| Images | `astro:assets` `<Image>` + imported images (`src/assets/images`, 40 MB) and plain `/images/...` (`public/images`, 139 MB, 832 files) |
| SEO | `astro-seo` (`SEO.astro`), JSON-LD per page/villa, `@astrojs/sitemap` → `/sitemap-index.xml`, `robots.txt` |
| Analytics | GTM (GA4) + Microsoft Clarity loaded **only after consent** (`ConsentBanner.astro` + `src/lib/consent.ts`); optional Cloudflare beacon via `PUBLIC_CF_BEACON_TOKEN` |
| Contact | No backend — `src/lib/contact-draft.ts` builds a `mailto:` draft with copy fallback |
| Hosting | Cloudflare Workers static assets (`wrangler.jsonc` → `./dist`), `public/_redirects` for old WordPress URLs |
| Tests | `node --test` on `consent.ts` and `contact-draft.ts` |

### Routes (22 pages total)
`/`, `/villas/`, `/villas/[slug]/` ×10, `/amenities/`, `/attractions/`, `/promotions/`, `/health-and-safety/`, `/reservation-policies/`, `/privacy-policy/`, `/contact-us/`, `/sitemap/` (HTML site map), `404`.

### Issues found while analyzing (fix during migration)
- **README drift:** says SSR + Cloudflare adapter, MDX in `src/content/`, and Fraunces font. Reality: static output, `.md` in `content/villas/`, Playfair Display.
- **Dead code:** `ImageGallery.astro` is unused (replaced by `GalleryIsland`). `VillaCard.astro` and `VillaCard.tsx` duplicate each other.
- **Duplicate images:** `public/images` and `src/assets/images` overlap heavily (179 MB total). Dedupe and resize.
- **SEO bug:** `SEO.astro` only outputs the page's JSON-LD when `isVillaPage` is set, but no page sets it — villa `Accommodation`/`BreadcrumbList` data is passed in and then dropped; every page emits only the base `LodgingBusiness`. Also the OG image is always the default, ignoring the per-page `image` prop.
- **Booking links:** every villa's `guestyUrl` is the generic `https://booking.guesty.com/` placeholder.

---

## 2. Target architecture

| Concern | Next.js choice | Why |
|---|---|---|
| Framework | Next.js 15+ **App Router**, TypeScript, React 19 | Current standard; server components keep pages as light as Astro's |
| Rendering | `output: 'export'` (static HTML) | Site has no server needs today; keeps Cloudflare hosting free/simple. Switch to `@opennextjs/cloudflare` later only if an API route (e.g. real form submissions) is needed |
| URLs | `trailingSlash: true` | Preserves every existing URL (`/villas/ocean-front-villa-6/`) — no SEO loss |
| Styling | Tailwind 4 via `@tailwindcss/postcss`; move `global.css` as-is | Same tokens, same classes — visual parity for free |
| Fonts | `next/font/google` (Playfair Display + Inter) | Self-hosted, no layout shift, removes Google Fonts request |
| Content | `content/villas/*.md` kept; loaded with `gray-matter` + existing Zod schema in `lib/villas.ts`; body rendered with `remark`/`remark-html` | Same files, same validation, no new CMS |
| Images | `next/image` with `images.unoptimized: true` (static export can't optimize at runtime) **plus** a one-time `sharp` script to pre-generate web-sized versions; or Cloudflare Images loader later | Keeps static export; fixes the 179 MB weight |
| SEO | Metadata API (`export const metadata` / `generateMetadata`) + `<script type="application/ld+json">` per page | Replaces `astro-seo`; fixes the JSON-LD/OG bugs above |
| Sitemap/robots | `app/sitemap.ts`, `app/robots.ts` | Built in. Note URL becomes `/sitemap.xml` — update robots + Search Console |
| Redirects | Keep `public/_redirects` (copied to `out/`) | `next.config` redirects don't work with static export; Cloudflare still honors `_redirects` |
| Analytics | `ConsentBanner` client component using `next/script` / dynamic injection; `lib/consent.ts` unchanged | Same consent-first behavior; no GTM `<noscript>` |
| Env | `PUBLIC_CF_BEACON_TOKEN` → `NEXT_PUBLIC_CF_BEACON_TOKEN` | Next.js public-var prefix |
| Hosting | `wrangler.jsonc` assets dir `./dist` → `./out` | Same Cloudflare project |

### Proposed structure
Everything lives under `src/` (Next.js supports `src/app`), which kept `src/lib`, `src/styles` and `src/assets` in place.
```
src/app/
  layout.tsx            # html/body, fonts, Nav, Footer, ConsentBanner, RevealObserver
  page.tsx              # Home
  not-found.tsx         # 404
  villas/page.tsx       # grid + <VillaFilter/>
  villas/[slug]/page.tsx  # generateStaticParams + generateMetadata
  amenities/ attractions/ promotions/ health-and-safety/
  reservation-policies/ privacy-policy/ contact-us/ sitemap/   (page.tsx each)
  sitemap.ts  robots.ts
src/components/
  Nav.tsx (client: mobile menu)  Footer.tsx  Hero.tsx  SEO/JsonLd.tsx
  VillaCard.tsx  VillaFilter.tsx (client)  Gallery.tsx (client)
  ContactForm.tsx (client)  ConsentBanner.tsx (client)  MapEmbed.tsx (client)
  RevealObserver.tsx (client)  SisterProperties.tsx
src/lib/   site.ts  consent.ts  contact-draft.ts  villas.ts  seo.ts  image-loader.ts  image-widths.mjs
scripts/   build-image-variants.mjs  optimize-originals.mjs
content/villas/*.md
public/images/  public/_redirects
```

---

## 3. Component-by-component mapping

| Astro file | Next.js | Notes |
|---|---|---|
| `layouts/BaseLayout.astro` | `app/layout.tsx` | Slots → children; reveal `<script>` → `RevealObserver` client component; CF beacon via `next/script` when env var set |
| `layouts/SiteLayout.astro`, `VillaLayout.astro` | merged into `app/layout.tsx` | Both are thin wrappers |
| `components/SEO.astro` | `metadata` exports + `JsonLd.tsx` | Fix per-page JSON-LD + OG image |
| `components/Nav.astro` | `Nav.tsx` (`'use client'`) | `usePathname()` for active link; mobile toggle as state |
| `components/Hero.astro` | `Hero.tsx` | Video/image background; its script → `useEffect` |
| `components/Footer.astro`, `SisterProperties.astro` | server components | `[data-consent-open]` button stays |
| `components/VillaCard.astro` + `.tsx` | one `VillaCard.tsx` | Remove duplicate |
| `components/VillaFilter.tsx` | `VillaFilter.tsx` (`'use client'`) | Preact → React (`class`→`className`, `onClick` same). Pass plain villa data, not Astro `CollectionEntry`. **Add `?category=` support** — `_redirects` sends old category URLs there |
| `components/GalleryIsland.tsx` | `Gallery.tsx` (`'use client'`) | Keep crossfade + reduced-motion from old `ImageGallery` |
| `components/ImageGallery.astro` | delete | Unused |
| `components/ContactForm.astro` | `ContactForm.tsx` (`'use client'`) | 140-line script → React state; reuse `lib/contact-draft.ts` untouched |
| `components/ConsentBanner.astro` | `ConsentBanner.tsx` (`'use client'`) | Consent Mode defaults must run before GTM → inline `<Script strategy="beforeInteractive">` for defaults; loaders injected only after Accept |
| `pages/contact-us.astro` map script | `MapEmbed.tsx` (`'use client'`) | Click-to-load preserved |
| `pages/*.astro` (static content) | `app/*/page.tsx` | Mostly JSX copy-paste (`class`→`className`, `set:html`→`dangerouslySetInnerHTML`) |
| `astro:assets <Image>` | `next/image` | Static imports work the same way (width/height inferred) |
| `content.config.ts` | `lib/villas.ts` | Same Zod schema; `image()` → string path validated to exist |

---

## 4. Phased plan

**Phase 0 — Setup (½ day)** ✅ done
- Next.js 16.5 + React 19.3, Tailwind 4 via PostCSS, ESLint 9 flat config, `tsc` typecheck script.
- Astro pages/layouts/components, `astro.config.mjs`, `content.config.ts` removed (port them from `main` in Phases 1–3: `git show main:src/components/Nav.astro`).
- `src/data/site.ts` → `src/lib/site.ts`. Fonts self-hosted via `next/font`. Placeholder home page only.
- Dropped unused deps: `@tailwindcss/forms`, `@tailwindcss/typography` (never loaded by `global.css`) and the reference-only `tailwind.config.mjs`.
- `npm test` 20/20, `npm run build` → `out/` (includes `_redirects`, `robots.txt`, images), lint + typecheck clean.

1. On `nextjs-migration`, scaffold Next.js (TS, App Router, Tailwind 4, ESLint) at repo root; remove Astro deps/config.
2. `next.config.ts`: `output: 'export'`, `trailingSlash: true`, `images.unoptimized: true`.
3. Move `global.css`, fonts via `next/font`, `lib/*` files, `content/`, `public/`.
4. Keep `npm test` green (consent + contact-draft tests unchanged).

**Phase 1 — Shell (½ day)** ✅ done
- `Nav` (client: mobile menu, active link, scroll style), `Footer`, `Hero` (+ `HeroParallax` client), `ConsentBanner` (client), `RevealObserver` (client; also re-scans on navigation and DOM changes), `not-found`, CF beacon via `next/script`. Internal links use `next/link`.
- Browser-tested: banner shows on first visit, no GTM/Clarity before Accept, both load after Accept and on return visits, Reject and GPC load nothing, Cookie Settings reopens expanded with focus, Escape closes, mobile menu opens/closes, reveal and parallax work.
- Matches existing live-site quirks (not fixed, owner to decide): desktop menu wraps "Other Properties"/"Book Now" onto two lines at 1280–1440px; the horseback-trail photo `beachwalk-featured-images.jpg` was the hero on Contact, Privacy and Booking Policies and the share image for every page (menu fixed and photo replaced with Villa #7's ocean balcony, `sdbg/villa-7/06.jpg`, in Phase 6).

5. `app/layout.tsx`, `Nav`, `Footer`, `Hero`, `RevealObserver`, `ConsentBanner`, `not-found`.

**Phase 2 — Content pages (1 day)** ✅ done
- Home, Amenities, Attractions, Promotions, Health & Safety, Reservation Policies, Privacy Policy, Contact Us and the HTML Site Map ported. Shared: `VillaCard`, `SisterProperties`, `ContactForm` (client; original script kept verbatim, listeners cleaned up on unmount), `MapEmbed` (client, click-to-load), `JsonLd`.
- `src/lib/villas.ts` loads `content/villas/*.md` with gray-matter + the same Zod schema (now also fails the build if an image path doesn't exist). Villa photo folders `sdbg/` and `villa-1/` moved from `src/assets/images` to `public/images` (paths in the Markdown updated).
- `src/lib/seo.ts` `pageMetadata()` replaces astro-seo: same titles, descriptions, canonicals, OG/Twitter tags; OG image is now an absolute URL. Site-wide `LodgingBusiness` JSON-LD in the layout.
- Privacy policy text corrected: fonts are self-hosted now, so the "loads its typefaces from Google Fonts" statement and "Fonts" under Google were removed. **Bump `privacyPolicyUpdated` in `site.ts` at launch.**
- Verified against a build of `main`: identical visible text (except the policy edit), links, titles, descriptions, canonicals, JSON-LD types and page heights at 1280px; no broken images; contact form and map behave the same.
- Noted for Phase 4: the home page "Oceanfront balcony view" photo (`DSC09464-300x200.jpg`) was a 300px-wide bathroom photo stretched to fill its frame (replaced in Phase 6 with Villa #5's ocean balcony, `sdbg/villa-5/06.jpg`).

6. Port the 8 static pages + HTML sitemap page.
7. Metadata per page; JSON-LD component.

**Phase 3 — Villas (1 day)** ✅ done
- `/villas/` with `VillaFilter` (client) and `/villas/[slug]/` ×10 via `generateStaticParams` (`dynamicParams = false`), `Gallery` (client), features list, sticky sidebar, `ContactForm` with the villa preselected.
- Fixes vs the live Astro site: old WordPress category links (`/studios/`, `/category/…` → `/villas/?category=…`) now pre-select the filter (the Astro filter ignored `?category=` and showed all 10); filtering no longer leaves cards invisible (on the Astro site 2 of 5 Two Bedroom cards stayed at opacity 0); villa pages now output their `Accommodation` + `BreadcrumbList` JSON-LD and share their own photo as the OG image; filter buttons expose `aria-pressed` and update the URL.
- Verified against `main` (real fonts loaded): all 20 content and villa pages have identical visible text (except the Phase 2 policy edit), links, titles, descriptions, canonicals and page heights at 1280px; no broken images, console errors or missing pages.

8. `lib/villas.ts` loader + schema; `/villas/` with `VillaFilter` (+ `?category=`); `/villas/[slug]/` with `generateStaticParams`, Gallery, features list, sidebar, `ContactForm` preselect.

**Phase 4 — Assets & SEO (½–1 day)** ✅ done
- One image folder: `src/assets/images` removed (it duplicated `public/images`); every photo is now a plain `/images/...` path.
- `public/images` cleaned from 912 files to the 117 photos the site uses. Removed ~26 MB of leftover WordPress security-plugin data the live site serves publicly today (`IP2LOCATION.DAT`, vulnerability lists, `.htaccess`, `index.php`, theme fonts/CSS, an unused video). The 2.2 MB `Beachwalk-Villas-Beachside.png` is now a ~200 KB JPEG.
- Originals shrunk once with `npm run images:optimize` (≤2000px, mozjpeg, metadata stripped): 22.2 MB → 15.0 MB.
- Responsive images: `next/image` with a custom loader (`src/lib/image-loader.ts`) pointing at WebP versions in 9 widths (128–2000px) that `scripts/build-image-variants.mjs` writes to `public/_img/` before every `dev`/`build` (git-ignored, only changed photos are redone; first run ~16s). Every content photo uses it with a `sizes` hint; logos stay plain `<img>`.
- Measured: desktop home page loads 431 KB of photos vs 570 KB on the Astro site; phone (3× screen) 584 KB vs 570 KB but at sharper resolution; other pages are lighter as well. All 20 pages still match `main` in text, links and height; no broken images or 404s.
- `app/sitemap.ts` (`/sitemap.xml`, same 20 URLs as the old Astro sitemap) and `app/robots.ts` replace `public/robots.txt`; `/sitemap-index.xml` and `/sitemap-0.xml` 301 to `/sitemap.xml`. **After launch, resubmit `/sitemap.xml` in Google Search Console.**
- Build output: 1,311 files, 64 MB (within Cloudflare's 20,000-file / 25 MB-per-file limits).

9. Dedupe `public/images` vs `src/assets/images`; generate ≤2000px WebP/JPEG versions; remove unused files.
10. `app/sitemap.ts`, `app/robots.ts`; update `robots.txt` sitemap URL.

**Phase 5 — Parity & QA (1 day)** ✅ done
- Tested both builds the way Cloudflare serves them (`wrangler dev`, real `_redirects`), with real Google Fonts on the old site so timings are fair.
- **Crawl:** all 20 pages return 200; no broken links, images or files. Every `_redirects` rule gives the same result on old and new (plus the new sitemap redirects).
- **Parity:** at 1280px and 390px all 20 pages have identical text, links, titles, descriptions, canonicals and page heights; pixel diffs are photo-compression noise only. Expected differences: the privacy-policy fonts paragraph (Phase 2) and the two fixed La Jolla links (below).
- **Consent, menu, reveal, filter, contact draft (desktop + phone layout):** unchanged behaviour, all passing. Sending the draft from real phone mail apps still needs a human check before launch.
- **JSON-LD:** 22 `LodgingBusiness`, 10 `Accommodation`, 10 `BreadcrumbList` blocks parse; required fields present; breadcrumb URLs and images exist. Run Google's Rich Results Test on the live URLs after launch.
- **Lighthouse (old → new), phone:** Home 97 → 99, Villas 87 → 99, Villa #6 79 → 99, Contact 77 → 98 performance; largest-image load time 2.4–6.3s → 1.8–2.3s. Desktop 98–100 → 100. Accessibility, Best Practices, SEO equal or better (94–97 / 100 / 100).
- Fixed during QA (all also broken on the live site today):
  - Unknown URLs showed a **blank white page**: `wrangler.jsonc` now sets `not_found_handling: "404-page"`, so the designed "Page not found" page shows (still a 404 status).
  - Old WordPress links without the trailing slash (`/studios`, `/home`, `/ocean-view-villa-5`, …) were 404s; `_redirects` now lists both forms (45 rules, exact paths before catch-alls).
  - Two "Other Properties" links (Monte Vista, La Jolla Scenic) pointed at removed pages on the La Jolla site; updated to its current `/accommodations/monte-vista/` and `/accommodations/la-jolla-scenic/`.
- Left for the owner (design choices, same as live): some footer links and small coloured labels fall short of WCAG contrast; one heading level skip on the home page. The old `/images/IP2LOCATION.DAT` and other WordPress files stay public on the live site until launch.

11. Build, then crawl both builds and diff: every URL returns 200, same `<title>`/description/canonical, JSON-LD validates (Google Rich Results Test).
12. Playwright screenshots of every page, desktop + mobile, Astro vs Next side-by-side.
13. Test consent: nothing from GTM/Clarity loads before Accept; GPC honored; "Cookie Settings" reopens.
14. Test contact draft on desktop + mobile mail apps; test every `_redirects` rule.
15. Lighthouse ≥ current scores.

**Phase 6 — Launch** (in progress)
- Done: README rewritten for the Next.js site; leftover Astro references in code comments and `.env.example` updated; `privacyPolicyUpdated` bumped to December 14, 2026 (re-bump if launch slips more than a few days); Node pinned (`.nvmrc` 22, `engines` ≥20.9); `.env*.local` git-ignored; pull request opened from `nextjs-migration` to `main`.
- Owner: check the Cloudflare preview of the branch, then merge the pull request. Cloudflare deploys `main` automatically.
- After launch: open the live site and spot-check; submit `/sitemap.xml` in Google Search Console; run Google's Rich Results Test on a villa page.

16. Cloudflare preview deploy from `nextjs-migration` (assets dir `./out`), owner review.
17. Merge to `main` via pull request; resubmit sitemap in Google Search Console; update README.

**Estimate:** ~4–5 working days for one developer.

---

## 5. Risks & decisions

- **Is Next.js worth it?** Astro is already the better fit for a 22-page static brochure site (ships less JS). Next.js makes sense if you plan to add app features: live Guesty availability/pricing, a real inquiry form with server-side email, guest login, or a CMS. If none of that is coming, the migration mainly changes the toolset, not the guest experience.
- **Static export limits:** no image optimization at runtime, no middleware, no API routes. Moving to OpenNext on Cloudflare Workers removes those limits when needed.
- **More JavaScript:** React hydrates the layout; keep everything server components except the 7 interactive pieces listed above.
- **Sitemap URL change** (`/sitemap-index.xml` → `/sitemap.xml`): add a `_redirects` rule so old submissions still resolve.
- **Analytics ordering:** Consent Mode defaults must be set before any Google tag. Verify in Tag Assistant.

## 6. Open items for the owner
1. Real Guesty booking URLs for each villa (all are the generic placeholder today).
2. Confirm hosting stays on Cloudflare (recommended) vs. moving to Vercel.
3. Any planned dynamic features (booking widget, CMS, server-side form)? Decides static export vs OpenNext.
