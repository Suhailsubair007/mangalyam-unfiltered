# Mangalyam Unfiltered — website

Nuxt 4 site for Mangalyam Unfiltered (Kerala wedding content creation): a prerendered landing page plus a small booking server backed by Supabase.

## Commands

```bash
npm install          # install dependencies
npm run dev          # dev server at http://localhost:3000
npm run build        # production build (prerendered page + booking server)
npm run preview      # preview the production build
npm run typecheck    # TypeScript check
npm run lint         # ESLint (npm run lint:fix to fix)
npm run format       # format everything with Prettier
```

Deploy to Cloudflare Workers with `npm run build`, then `npx wrangler deploy`. A static-only host will not work, because bookings need the server.
Set `NUXT_PUBLIC_SITE_URL=https://mangalyamunfiltered.com` at build time **only after the domain is confirmed**. It enables the canonical URL and absolute Open Graph image URLs.

## Bookings

Any "Book your date" link (`#book`) opens the booking window. Visitors pick one or more dates (up to 10) on the calendar and send a request. It is saved in the Supabase `bookings` table as `pending`.

Manage bookings at `/admin`:

- **Approve** a request to confirm it. All its dates then show as booked. Two confirmed bookings can never share a date.
- **Decline** a request, or **cancel** a confirmed booking, to keep its dates free.
- **Add booking** marks dates as booked by hand, for phone bookings or days off. Only a name and dates are needed.

### Email alerts

Each new request can be emailed to you through [Resend](https://resend.com). Set `NUXT_RESEND_API_KEY` and `NUXT_BOOKING_ALERT_EMAIL` as Cloudflare Worker secrets to turn it on. Without a verified domain, Resend only delivers to the email address of the Resend account. If an email fails, the booking is still saved and the error is in the Worker logs.

### Admin logins

Admins sign in with a Supabase account that is also listed in the `admins` table. An account alone gives no access.

1. In the Supabase dashboard, open Authentication → Users → Add user, and set an email and a strong password.
2. In the SQL Editor, run this with that email:

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'you@example.com';
   ```

To remove an admin, delete their row from `admins`. It takes effect immediately.

### Setup

Copy `.env.example` to `.env` and fill in the Supabase values. The live site needs `NUXT_SUPABASE_URL` and `NUXT_SUPABASE_PUBLISHABLE_KEY` as Cloudflare Worker variables too.

| Part                                                                  | File                                                            |
| --------------------------------------------------------------------- | --------------------------------------------------------------- |
| Table, access rules, database functions                               | `supabase/schemas/bookings.sql`                                 |
| API routes                                                            | `server/api/availability.get.ts`, `server/api/bookings.post.ts` |
| Email alert                                                           | `server/utils/bookingAlert.ts`                                  |
| Admin page                                                            | `app/pages/admin.vue`, `app/components/admin/`                  |
| Admin login and API routes                                            | `server/utils/adminSession.ts`, `server/api/admin/`             |
| Validation shared by form and server                                  | `shared/utils/booking.ts`                                       |
| Booking window and calendar (built on [Reka UI](https://reka-ui.com)) | `app/components/booking/`, `app/composables/useBooking.ts`      |

To change the database, edit the schema file and run `npx supabase db schema declarative sync -f <name> --apply` (needs Docker and `npx supabase start`), then `npm run db:types` to update the TypeScript types.

## Where to edit

- Text, images and links: `app/data/`
  - `site.ts` brand, contact details, SEO
  - `layout.ts` navigation, header and footer
  - `sections.ts` landing page sections, portfolio, services, testimonials
  - `admin.ts` admin page
  - `booking.ts` booking window (validation messages are in `shared/utils/booking.ts`)
- Colours, fonts, spacing: `app/assets/css/tokens.css`

## Project structure

```
app/
  assets/css/     global styles: tokens, base, layout, typography, controls
  components/
    admin/        admin login, booking list and add form
    booking/      booking window, one component per step
    layout/       header and footer
    sections/     landing page sections
    ui/           small shared components
  composables/    booking state, booking window, availability, SEO
  data/           all text and content
  utils/          formatting helpers
server/           API routes and the Supabase client
shared/           booking types and rules used by both app and server
supabase/         database schema and migrations
```

Components, composables and utils are auto-imported by Nuxt. Content from `app/data` is imported explicitly.

## Placeholders to replace before launch

| Item         | Status                                                    | How to replace                                                                                                                                                                                                                                               |
| ------------ | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Logo         | ✅ Official logo applied (`public/images/brand-logo.png`) | Overwrite the file to update; favicons are `public/icon-*.png` and `apple-touch-icon.png`                                                                                                                                                                    |
| Photography  | AI-generated concept images, not real client work         | Overwrite files in `public/images/` (same names), then set `work.isPreview: false`. Blurred load-in placeholders regenerate automatically on `dev`/`build` (or run `npm run lqip`). A newly added photo file needs its path used in `sections.ts` to get one |
| Reel videos  | None yet, so no play buttons are shown                    | Add `videoSrc: '/videos/x.mp4'` to a work item; a play button and accessible video modal appear automatically                                                                                                                                                |
| Testimonials | Hidden section                                            | Add real, approved quotes to `testimonials` in `sections.ts`                                                                                                                                                                                                 |
| OG image     | `public/images/og-image.jpg` (hero crop)                  | Replace file                                                                                                                                                                                                                                                 |
| Domain       | Not configured                                            | See `NUXT_PUBLIC_SITE_URL` above                                                                                                                                                                                                                             |

Copy is draft starter copy from the brief. No pricing, statistics, awards or turnaround promises are included.

## Reference

- `design-reference.png` — visual reference (not used on the site)
- `docs/CLAUDE_CODE_PROMPT.md` — original implementation brief
