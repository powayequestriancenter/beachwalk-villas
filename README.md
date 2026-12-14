# Beachwalk Villas — Astro + Tailwind + Cloudflare

> **`nextjs-migration` branch:** this branch is being rebuilt in Next.js (static export to `./out`). See `docs/NEXTJS_MIGRATION_PLAN.md` for status. Commands: `npm run dev`, `npm run build`, `npm test`, `npm run lint`, `npm run typecheck`. The rest of this README still describes the Astro site on `main` and will be rewritten in Phase 6.

Modern rebuild of beachwalkvillas.net using Astro, Tailwind CSS, and Cloudflare Pages.

## Stack
- **Framework:** Astro 6.x with Cloudflare adapter (server-side rendering)
- **Styling:** Tailwind CSS 4.x
- **Hosting:** Cloudflare Pages (with Workers for SSR)
- **Content:** Astro Content Collections (MDX)
- **Analytics:** Cloudflare Web Analytics (optional, token-gated)

## Project Structure

```
src/
├── components/
│   ├── Nav.astro           # Sticky nav with mobile menu
│   ├── Footer.astro        # Site footer
│   ├── Hero.astro          # Hero with video/image bg support
│   ├── VillaCard.astro     # Villa grid card
│   ├── ImageGallery.astro  # Villa detail image gallery
│   └── ContactForm.astro   # Contact/inquiry form
├── content/
│   ├── config.ts           # Zod schema for villas collection
│   └── villas/             # 10 MDX files (one per villa)
├── layouts/
│   ├── BaseLayout.astro    # HTML shell + SEO head
│   ├── SiteLayout.astro    # BaseLayout + Nav + Footer
│   └── VillaLayout.astro   # SiteLayout wrapper for villa pages
├── pages/
│   ├── index.astro                 # Home
│   ├── amenities.astro             # Amenities
│   ├── attractions.astro           # Local Attractions
│   ├── promotions.astro            # Promotions
│   ├── health-and-safety.astro     # Health & Safety
│   ├── reservation-policies.astro  # Booking Policies
│   ├── contact-us.astro            # Contact
│   ├── 404.astro                   # 404 page
│   └── villas/
│       ├── index.astro             # All villas grid (with filter)
│       └── [slug].astro            # Dynamic villa detail page
└── styles/
    └── global.css                  # Tailwind + global styles

public/
├── images/                  # ALL media from WP uploads (copy here)
├── _redirects               # Cloudflare URL redirect rules
└── robots.txt
```

## Setup

### 1. Install dependencies
```bash
npm install
```

### 2. Copy media files
Copy contents of `beachwalk-uploads/` to `public/images/`:
```bash
cp -r ~/Desktop/beachwalk-uploads/* public/images/
```

### 3. Run dev server
```bash
npm run dev
```

### 4. Build for production
```bash
npm run build
```

## Deploy to Cloudflare Pages

### 1. Initial Setup

1. Push your code to GitHub
2. Go to [Cloudflare Dashboard](https://dash.cloudflare.com/) → Pages
3. Click "Create a project" → "Connect to Git"
4. Select your repository and click "Begin setup"

### 2. Build Configuration

| Setting | Value |
|---------|-------|
| Framework preset | Astro |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Node version | 18 (or higher) |

### 3. Environment Variables

In Cloudflare Pages dashboard → Settings → Environment variables, add:

```
PUBLIC_CF_BEACON_TOKEN=your_actual_beacon_token_here
```

**Note:** Use the `PUBLIC_` prefix for any variables that need to be accessible in the browser. Server-only variables don't need this prefix.

### 4. Cloudflare Web Analytics Setup

1. In Cloudflare dashboard, go to **Web Analytics**
2. Click **Add a site**
3. Enter your domain (e.g., `beachwalkvillas.net`)
4. Copy the beacon token (looks like `1234567890abcdef1234567890abcdef`)
5. Add it as `PUBLIC_CF_BEACON_TOKEN` in your environment variables
6. Deploy — analytics will appear after the first page load

### 5. Local Development with Environment Variables

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```
2. Add your actual values to `.env`:
   ```bash
   PUBLIC_CF_BEACON_TOKEN=your_dev_or_prod_token
   ```
3. Run dev server:
   ```bash
   npm run dev
   ```

**Important:** `.env` is in `.gitignore` and will never be committed. Only `.env.example` (with placeholder values) should be in the repo.

### 6. SSR vs Static

This project uses the **Cloudflare adapter** with `output: 'server'`, enabling:
- Server-side rendering for dynamic content
- API endpoints for form handling
- Edge functions on Cloudflare's global network

The build will automatically generate the correct Workers bundle for Cloudflare.

## Content Updates

### Update villa details
Edit any file in `src/content/villas/` — frontmatter controls all structured data,
the body content is the villa description rendered on the detail page.

### Add/remove amenities per villa
Update the `unitAmenities` array in each villa's MDX frontmatter.

### Pricing
Pricing is intentionally not shown on the site; booking buttons link to Guesty, which displays rates.

### Update brand colors & fonts
The canonical design tokens live in `src/styles/global.css` under `@theme`
(Tailwind v4 reads them from there); `tailwind.config.mjs` mirrors them for tooling.

Current palette:
- Sand background `#F7F3EC` · Surface `#FFFFFF`
- Primary ocean teal `#1F6F78` · Primary dark `#16555C`
- Accent sunset coral `#E0763C` (used sparingly)
- Text navy `#1C2B33` · Muted `#5C6B72` · Border `#E7DFD2`

Typography: **Fraunces** (serif display) + **Inter** (body/UI), loaded in `BaseLayout.astro`.

Shared site data (phone, nav, sister properties, type labels) lives in `src/data/site.ts`.

### Contact form
The contact / inquiry form (`src/components/ContactForm.astro`) prepares a
plain-text email locally for `reservations@beachwalkvillas.net`. Visitors enter
their first and last names, contact email, guest count, message, and any optional
phone, villa, or date details. They review the draft, then open their own email
application and press Send. The form is shared with villa detail pages and
preserves the preselected villa.

No email-service key, AI key, or backend submission is required. Copy actions
and selectable previews retain the complete subject and body if clipboard
access or the email-app handoff fails, or if the encoded draft exceeds the
documented mailto policy. Any writing tools in the visitor's email application
remain optional and user controlled. Preparing or opening a draft does not
establish delivery. General contact links continue to use `site.email`.

### Privacy policy & consent banner
- Policy page: `src/pages/privacy-policy.astro` (operator name, date, and GTM id live in `src/data/site.ts`).
- Banner: `src/components/ConsentBanner.astro`, mounted from `BaseLayout.astro`; pure logic and tests in `src/lib/consent.ts` / `tests/consent.test.mjs`.
- Google Tag Manager (GA4) and Microsoft Clarity are **not** in the layout head. The banner sets Consent Mode v2 defaults to denied and loads both only after the visitor accepts analytics (IDs live in `src/data/site.ts`). Do not add a GTM `<noscript>` iframe or a direct tracking script — either bypasses consent. New trackers should be loaded from `ConsentBanner.astro` and added to the policy's cookie table.
- Any `[data-consent-open]` element reopens the banner (footer "Cookie Settings" does).
- The Google Maps embed on `/contact-us/` is click-to-load. If you add other third-party embeds, load them the same way and list them in the policy.
- Bump `CONSENT_VERSION` in `src/lib/consent.ts` and `privacyPolicyUpdated` in `site.ts` when the policy materially changes, to re-ask visitors.

## TODO Before Launch
- [x] Confirm exact brand hex colors (sand/teal/coral palette applied)
- [x] Add phone number — `760-720-1400 ext. 1` (see `src/data/site.ts`)
- [x] Add Google Maps embed to Contact page (3100 Ocean St, Carlsbad, CA 92008)
- [x] Link sister properties to their live Redwood La Jolla pages
- [x] Prepare inquiry drafts locally with review, open, and copy actions
- [ ] Verify draft handoff in supported desktop and mobile email applications
- [ ] Confirm the `reservations@beachwalkvillas.net` inbox is provisioned
- [ ] Confirm the `info@beachwalkvillas.net` email address
- [ ] Verify all villa gallery image assignments match actual photos
- [ ] Test all redirects from old WP URLs
- [ ] Submit sitemap to Google Search Console after launch
