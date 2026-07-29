# Umair Arif — Luxury Menswear Consultant

Editorial portfolio site. Astro, static output, zero client JS except a scroll
reveal, the journal filter and the reading-progress bar.

## Running it

```bash
npm install
npm run images   # downloads the photography set (skips files already present)
npm run dev
npm run build
```

## Where things live

| What | Where |
|---|---|
| Design tokens (colour, type scale, spacing) | `src/styles/global.css` |
| Name, email, social links | `src/lib/site.ts` |
| Case studies | `src/content/case-studies/*.md` |
| Journal articles | `src/content/journal/*.md` |
| Photography | `src/assets/images/` |

## Adding a journal article

Drop a `.md` file in `src/content/journal/`. The frontmatter schema is enforced
at build time (`src/content.config.ts`) — a missing or misspelled field fails
the build rather than shipping a broken page.

```yaml
---
title: The Article Title
standfirst: One sentence that runs under the title and on the card.
date: 2026-08-01
category: Craftsmanship   # or Fit & Proportion | Wardrobe Strategy | Fabric | Philosophy
cover: ../../assets/images/your-image.jpg
coverAlt: Plain description of the photograph, for screen readers.
---
```

Case studies use the same pattern plus the six structural fields (`challenge`,
`observation`, `analysis`, `decision`, `outcome`, `lesson`). Both archives are
sorted by date and scale without any code changes.

## Photography

Image slots and their intended dimensions are listed in `scripts/fetch-images.mjs`:

| Slot | Dimensions |
|---|---|
| Hero | 1920×1280 (supplied at 2560 wide for retina) |
| Section | 1600×900 |
| Portrait | 1200×1500 |
| Case study | 1400×1050 |
| Journal | 1200×900 |

To swap in real photography, overwrite the file in `src/assets/images/` keeping
the same filename. Astro handles resizing, WebP conversion, `srcset` and
lazy-loading at build time.

The placeholder set is from [Unsplash](https://unsplash.com/license) (free for
commercial use, no attribution required). **These should be replaced with
authentic photography before launch** — the brief calls for real client work,
fittings and craftsmanship rather than stock.

## Deployment

Pushing to `main` builds and publishes to GitHub Pages via
`.github/workflows/deploy.yml`.

### Moving to a custom domain

1. In `astro.config.mjs`, set `site` to the domain and **delete the `base` line**.
2. Add a `public/CNAME` file containing the domain.
3. Point the domain's DNS at GitHub Pages.

Every internal link is generated through `url()` in `src/lib/site.ts`, so
removing `base` is all that is required — no link edits.

## Before launch

- [ ] Replace `hello@umairarif.com` in `src/lib/site.ts` with a real address
- [ ] Replace the Instagram placeholder URL in `src/lib/site.ts`
- [ ] Replace placeholder photography (see above)
- [ ] Set a form endpoint in `src/pages/connect.astro` (`formEndpoint`) — until
      then the contact form composes the enquiry in the visitor's own mail client,
      which works but is less reliable on desktop webmail
