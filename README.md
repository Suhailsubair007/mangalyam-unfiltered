# Mangalyam Unfiltered — website

Nuxt 4 site for Mangalyam Unfiltered (Kerala wedding content creation): a prerendered landing page plus a small booking server backed by Supabase.

## Commands

```bash
npm install          # install dependencies
npm run dev          # dev server at http://localhost:3000
npm run build        # production build (prerendered page + booking server)
npm run preview      # preview the production build
npm run typecheck    # TypeScript check
```

Deploy to Cloudflare Workers with `npm run build`, then `npx wrangler deploy`. A static-only host will not work, because bookings need the server.
Set `NUXT_PUBLIC_SITE_URL=https://mangalyamunfiltered.com` at build time **only after the domain is confirmed**. It enables the canonical URL and absolute Open Graph image URLs.

## Bookings

Any "Book your date" link (`#book`) opens the booking window. Visitors pick one or more dates (up to 10) on the calendar and send a request. It is saved in the Supabase `bookings` table as `pending`.

- **Confirm a booking:** in the Supabase dashboard, open Table Editor → `bookings` and change `status` to `confirmed`. All its dates then show as booked. Two confirmed bookings can never share a date.
- **Free the dates:** change `status` to `cancelled` or `declined`.

Copy `.env.example` to `.env` and fill in the Supabase values. The live site needs `NUXT_SUPABASE_URL` and `NUXT_SUPABASE_PUBLISHABLE_KEY` as Cloudflare Worker variables too.

| Part | File |
| --- | --- |
| Table, access rules, database functions | `supabase/schemas/bookings.sql` |
| API routes | `server/api/availability.get.ts`, `server/api/bookings.post.ts` |
| Validation shared by form and server | `shared/utils/booking.ts` |
| Booking window and calendar (built on [Reka UI](https://reka-ui.com)) | `app/components/BookingModal.vue`, `app/components/BookingCalendar.vue` |

To change the database, edit the schema file and run `npx supabase db schema declarative sync -f <name> --apply` (needs Docker and `npx supabase start`).

## Where to edit

- All copy, contact details, portfolio items, services and testimonials: `app/data/site.ts`
- Colours, fonts, spacing tokens: `app/assets/css/main.css`
- Sections: `app/components/*.vue`

## Placeholders to replace before launch

| Item | Status | How to replace |
| --- | --- | --- |
| Logo | ✅ Official logo applied (`public/images/brand-logo.png`) | Overwrite the file to update; favicons are `public/icon-*.png` and `apple-touch-icon.png` |
| Photography | AI-generated concept images, not real client work | Overwrite files in `public/images/` (same names), then set `work.isPreview: false`. Blurred load-in placeholders regenerate automatically on `dev`/`build` (or run `npm run lqip`). A newly added photo file needs its path used in `site.ts` to get one |
| Reel videos | None yet, so no play buttons are shown | Add `videoSrc: '/videos/x.mp4'` to a work item; a play button and accessible video modal appear automatically |
| Testimonials | Hidden section | Add real, approved quotes to `testimonials` in `site.ts` |
| OG image | `public/images/og-image.jpg` (hero crop) | Replace file |
| Domain | Not configured | See `NUXT_PUBLIC_SITE_URL` above |

Copy is draft starter copy from the brief. No pricing, statistics, awards or turnaround promises are included.

## Reference

- `design-reference.png` — visual reference (not used on the site)
- `docs/CLAUDE_CODE_PROMPT.md` — original implementation brief
