// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },

  modules: ['@nuxt/image', '@nuxt/fonts', '@nuxt/eslint'],

  // Use file names as component names, whatever folder they are in.
  components: [{ path: '~/components', pathPrefix: false }],

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    // Server only. Set with NUXT_SUPABASE_URL and NUXT_SUPABASE_PUBLISHABLE_KEY.
    supabaseUrl: '',
    supabasePublishableKey: '',
    // Email alerts for new requests, sent with Resend. Off until both are set.
    resendApiKey: '',
    bookingAlertEmail: '',
    public: {
      // Leave empty until the production domain is confirmed.
      // Set NUXT_PUBLIC_SITE_URL=https://mangalyamunfiltered.com at build time.
      siteUrl: '',
    },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'en-IN' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#791923' },
      ],
      link: [
        { rel: 'icon', type: 'image/png', sizes: '32x32', href: '/icon-32.png' },
        { rel: 'icon', type: 'image/png', sizes: '192x192', href: '/icon-192.png' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png' },
        { rel: 'manifest', href: '/site.webmanifest' },
      ],
    },
  },

  routeRules: {
    // The admin page is an empty shell until someone signs in. Keep it out of search
    // results, caches and other sites' frames.
    '/admin': {
      ssr: false,
      // A static copy would be served at /admin/, where these headers don't apply.
      prerender: false,
      headers: {
        'Cache-Control': 'no-store',
        'X-Robots-Tag': 'noindex, nofollow',
        'X-Frame-Options': 'DENY',
        'Referrer-Policy': 'no-referrer',
      },
    },
  },

  // Self-hosts the Google fonts at build time (no runtime request to Google).
  fonts: {
    families: [
      // Preload only the upright latin files used above the fold, so text paints in the
      // real font instead of flashing a fallback first. (Italic is only used lower down.)
      {
        name: 'Cormorant Garamond',
        provider: 'google',
        weights: [500, 600],
        styles: ['normal', 'italic'],
        preload: { subsets: ['latin'], styles: ['normal'] },
      },
      {
        name: 'DM Sans',
        provider: 'google',
        weights: [400, 500, 600],
        preload: { subsets: ['latin'], styles: ['normal'] },
      },
    ],
    defaults: {
      subsets: ['latin'],
      fallbacks: {
        serif: ['Georgia', 'Times New Roman'],
        'sans-serif': ['Helvetica Neue', 'Arial'],
      },
    },
  },

  // Converts the PNG sources to responsive WebP/AVIF at build time.
  image: {
    format: ['avif', 'webp'],
    quality: 65,
    screens: { xs: 390, sm: 640, md: 768, lg: 1024, xl: 1280, xxl: 1536 },
  },

  // AVIF is slow to encode on the fly, so `npm run dev` serves WebP only (much faster
  // image loads while editing). Production builds still ship AVIF + WebP.
  $development: {
    image: { format: ['webp'] },
  },

  // Optimise every image at build time. Without this, a server build would ship the
  // original PNGs, because the Worker cannot resize images itself.
  $production: {
    image: { provider: 'ipxStatic' },
  },

  experimental: {
    // The page has no async data, so inline the tiny payload instead of making
    // a separate _payload.json request that competes with the hero image.
    payloadExtraction: false,
  },

  nitro: {
    // The page is prerendered; only /admin and /api/* run on the server (a Cloudflare Worker).
    preset: 'cloudflare_module',
    cloudflare: { deployConfig: true, nodeCompat: true },
    prerender: {
      routes: ['/'],
      crawlLinks: true,
    },
  },
})
