# Mangalyam Unfiltered — website

Static Nuxt 4 landing page for Mangalyam Unfiltered (Kerala wedding content creation).

## Commands

```bash
npm install          # install dependencies
npm run dev          # dev server at http://localhost:3000
npm run generate     # static build -> .output/public (deploy this folder)
npm run preview      # preview the production build
npm run typecheck    # TypeScript check
```

Deploy `.output/public` to any static host (Netlify, Vercel, Cloudflare Pages, GitHub Pages).
Set `NUXT_PUBLIC_SITE_URL=https://mangalyamunfiltered.com` at build time **only after the domain is confirmed**. It enables the canonical URL and absolute Open Graph image URLs.

## Where to edit

- All copy, contact details, portfolio items, services and testimonials: `app/data/site.ts`
- Colours, fonts, spacing tokens: `app/assets/css/main.css`
- Sections: `app/components/*.vue`

## Placeholders to replace before launch

| Item | Status | How to replace |
| --- | --- | --- |
| Logo | ✅ Official logo applied (`public/images/brand-logo.png`) | Overwrite the file to update; favicons are `public/icon-*.png` and `apple-touch-icon.png` |
| Photography | AI-generated concept images, not real client work | Overwrite files in `public/images/` (same names), then set `work.isPreview: false`. Blurred load-in placeholders regenerate automatically on `dev`/`build`/`generate` (or run `npm run lqip`). A newly added photo file needs its path used in `site.ts` to get one |
| Reel videos | None yet, so no play buttons are shown | Add `videoSrc: '/videos/x.mp4'` to a work item; a play button and accessible video modal appear automatically |
| Testimonials | Hidden section | Add real, approved quotes to `testimonials` in `site.ts` |
| Enquiry form | Opens the visitor's email app (mailto), no data stored | Wire to an API/form service later in `BookingSection.vue` |
| OG image | `public/images/og-image.jpg` (hero crop) | Replace file |
| Domain | Not configured | See `NUXT_PUBLIC_SITE_URL` above |

Copy is draft starter copy from the brief. No pricing, statistics, awards or turnaround promises are included.

## Reference

- `design-reference.png` — visual reference (not used on the site)
- `docs/CLAUDE_CODE_PROMPT.md` — original implementation brief
