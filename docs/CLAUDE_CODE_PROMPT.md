# Mangalyam Unfiltered — Nuxt website implementation brief

Act as a senior Nuxt frontend engineer and luxury brand web designer. Implement a complete, production-ready, responsive landing page for Mangalyam Unfiltered, a Kerala-based wedding content creation brand specializing in candid moments, emotional storytelling, behind-the-scenes wedding coverage and instant wedding reels.

## 1. Workflow

- Inspect the existing repository first. If a Nuxt app is present, preserve its package manager and conventions. Otherwise initialize a modern Nuxt project with Vue 3 and TypeScript.
- Use the supplied design-reference.png as the main visual reference. Recreate the visual hierarchy, spacing, type scale, colors and editorial mood, not as a flattened image. Build actual responsive HTML components.
- Copy the supplied public/images/ directory into the Nuxt project's public/images/ directory and use those local assets. Do not source random stock images or use remote image placeholders.
- Implement the site, not just a plan. Make reasonable design decisions without blocking on minor missing details. Run the build and fix all errors.
- Keep dependencies minimal. Use Vue Composition API, TypeScript, Nuxt conventions and CSS with design tokens. Prefer Tailwind only if already present in the project or deliberately configured.

## 2. Brand

Brand name: Mangalyam Unfiltered
Instagram: https://www.instagram.com/mangalyam.unfiltered_/
Email: thereelweddings@gmail.com
Preferred domain: mangalyamunfiltered.com (configure only after confirmed purchase)
Audience: couples planning weddings in Kerala, families and wedding planners.
Positioning: Wedding content creation, not conventional posed wedding photography. Capture the spontaneous laughter, tears, traditions, tiny unscripted moments and candid behind-the-scenes memories, with social-ready wedding reels.

Brand voice: warm, human, concise, romantic, understated. Avoid generic agency copy, marketing buzzwords and fabricated performance claims.

## 3. Design system

- Background warm ivory: #F9F5EE
- Primary burgundy: #791923
- Dark burgundy: #591019
- Antique gold: #C8A566
- Main text: #292321
- Secondary text: #655B55
- Border: #E6DBCE
- Heading font: Cormorant Garamond, 500–600 weight, editorial serif.
- Body font: DM Sans, 400–600 weight.
- Use locally hosted licensed font files if provided; otherwise use an appropriate Nuxt font integration or CSS fallbacks. Ensure a graceful fallback and avoid blocking rendering.
- Layout: clean cream canvas, wide photography, hairline rules, generous whitespace, restrained rounded corners (4–10px), subtle hover transitions, no heavy gradients, glassmorphism, oversized shadows, decorative badges, excessive icons or generic cards.
- Desktop layout: full-width container with sensible horizontal padding, about 1280–1440px maximum for inner sections; 80–112px vertical section spacing. Mobile: 20–24px padding, 48–64px section spacing.
- Use the official logo file only when supplied by the client. Until then create a simple original typographic M monogram placeholder via CSS with a visible brand wordmark. Do not present it as official. Keep easy to replace with /images/brand-logo.svg or .png.
- Make the visuals feel like a cinematic wedding editorial, not a SaaS template.

## 4. Page sections and exact starter copy

### Header
Left: small round monogram and Mangalyam Unfiltered wordmark.
Center nav: Home, Our Work, About.
Right: outline burgundy button “Book Your Date”.
Desktop header about 80px tall. On mobile use a compact accessible menu button with an expandable menu, focus handling and closing on navigation. Sticky if useful without consuming too much viewport.

### Hero (#home)
Desktop split: text ~43%, full-bleed photograph/media ~57%. Preserve the asymmetrical split of the reference. On mobile stack text above image; retain strong typography and crop intelligently.
Eyebrow: WEDDING CONTENT CREATION
H1: The moments in between.
Body: Real emotions. Instant reels. Memories ready to relive.
Primary CTA: Explore our work → scroll to #work.
Secondary CTA: Book your date → scroll to #book.
Media: /images/hero-wedding.png, cropped with object-fit: cover. Use an aspect ratio/container height that matches the reference. Do not place text over faces. If client supplies a short optimized muted video later, enable it using a poster, playsinline, autoplay only where appropriate and respect reduced-motion; for now use the image.

### Featured work (#work)
Heading: Your wedding, unfiltered.
Supporting text: All the little moments, captured as they happen.
Three editorial image cards, consistently cropped with smooth, subtle hover behavior:
1. /images/reel-mother.png — The little moments.
2. /images/reel-couple.png — Just the two of you.
3. /images/reel-celebration.png — The joy of it all.
These are generated illustrative images, not actual client work. Until real footage and permission are supplied, mark this section tastefully as “Visual preview” and link to the official Instagram profile for real reels. Do not invent reel IDs, video files or nonfunctional play buttons. Once verified video URLs are configured, render keyboard-accessible reel buttons and a modal with native controls, Escape to close, focus return and proper aspect ratio. Add View more on Instagram.

### About (#about)
Title: For the moments you didn't know you needed.
Copy: We capture the little moments that make your wedding yours — the joyful chaos, the quiet glances and the emotions that unfold naturally. Thoughtfully filmed and made to be relived, shared and remembered.
Use a two-column editorial layout with an image and text. Keep it brief.

### Services (#services)
Title: Every moment deserves to be remembered.
Three lightweight service rows or columns:
- Wedding reels — Social-ready wedding content.
- Candid storytelling — Real, unscripted moments and emotions.
- Behind the scenes — The moments beyond the main ceremony.
Mention same-day/instant reels as the brand’s stated positioning, without promising specific turnaround or packages not confirmed by the business.
Avoid pricing, statistics, fake awards or fabricated testimonials. Design testimonials as an optional section shown only when real client quotes are configured.

### Booking (#book)
Use a deep burgundy background with ivory type and a gold accent.
Heading: Let's capture your story.
Copy: Tell us a little about your wedding. We’d love to hear from you.
Form: name, email or phone (optional phone), wedding date, wedding location, short message. Require name, email or another contact method, wedding date and location; use accessible labels and validation. With no configured backend, make the button explicitly “Open email enquiry” and construct an encoded mailto:thereelweddings@gmail.com using the filled details, with a fallback visible email link. Do not falsely show a successful submission or store personal data. A future API endpoint can be wired later.
Secondary contact: official Instagram profile.
Do not invent a WhatsApp number.

### Footer
Brand name, short line “Real moments. Forever memories.”, relevant section links, Instagram and email. Dynamic year. Minimal layout. Add an optional privacy link only if actual privacy content exists.

## 5. Code structure

Use the version-appropriate Nuxt app structure. Example for a modern app-directory layout:

app/
  app.vue
  pages/index.vue
  components/
    SiteHeader.vue
    HeroSection.vue
    FeaturedWork.vue
    AboutSection.vue
    ServicesSection.vue
    BookingSection.vue
    SiteFooter.vue
    ReelModal.vue (only if playable videos are configured)
  assets/css/main.css
  data/site.ts
public/images/
  hero-wedding.png
  reel-mother.png
  reel-couple.png
  reel-celebration.png
nuxt.config.ts
README.md

Keep all brand/contact data, service items and portfolio metadata centralized and typed. Do not over-engineer with global stores or a database for a static marketing site. Add a small composable only if needed. Use explicit props and stable keys. Use inline CSS variables and semantic CSS or an existing Tailwind setup. Avoid manually writing an SVG illustration; simple UI icons are fine.

## 6. Functionality, quality and accessibility

- Desktop, tablet and mobile responsive layouts from 320px; no horizontal scroll. Avoid excessive text wrapping, clipping or overlapping.
- All nav links and CTAs work, smooth scrolling respects prefers-reduced-motion.
- Form validation, clear error feedback, accessible labels and no misleading submission confirmation.
- Semantic landmarks, exactly one H1, correct heading hierarchy, descriptive image alt text, keyboard navigation, visible focus rings, adequate contrast.
- Use normal links for email/Instagram; external links with safe rel attributes where applicable.
- Optimize local imagery to WebP/AVIF where supported by the build, supply dimensions and responsive sizes. Eager-load hero; lazy-load below fold. Avoid layout shifts. Do not upscale source images unnecessarily.
- Minimal JavaScript. No autoplay sound, floating animations or intrusive popups.

## 7. SEO and deployment

- Use Nuxt SEO head utilities. Set title: Mangalyam Unfiltered | Wedding Content Creators in Kerala.
- Description: Candid wedding moments, emotional stories and instant wedding reels by Mangalyam Unfiltered.
- Add Open Graph metadata, a suitable og:image based on the hero, theme color, favicon placeholder and canonical URL configured from the confirmed production domain. No made-up business address, phone or reviews.
- Generate a static build where appropriate; ensure deployed routes and assets resolve. No backend required until enquiry integration is desired.
- README: installation, dev, build/generate, deployment, image replacement and contact configuration. Document draft copy, placeholder logo, generated photography, and missing client assets.

## 8. Acceptance checks

Run the package manager's build command and type-check if configured. Test at 1440px, 1024px, 768px and 390px. Verify CTA links, mobile nav, booking validation, email compose, image rendering, keyboard access and reduced-motion. Fix layout issues and missing assets before finishing. Do not claim a test was run if it wasn't. Provide a concise summary of changed files, commands and any remaining client-content requirements.

Implement the complete website now. Prioritize craftsmanship, minimalism and emotional storytelling over extra features.
