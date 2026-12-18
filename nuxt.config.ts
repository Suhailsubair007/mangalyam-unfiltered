// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-01',
  devtools: { enabled: false },

  modules: ['@nuxt/image', '@nuxt/fonts'],

  css: ['~/assets/css/main.css'],

  runtimeConfig: {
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

  // Self-hosts the Google fonts at build time (no runtime request to Google).
  fonts: {
    families: [
      { name: 'Cormorant Garamond', provider: 'google', weights: [500, 600], styles: ['normal', 'italic'] },
      { name: 'DM Sans', provider: 'google', weights: [400, 500, 600] },
    ],
    defaults: {
      subsets: ['latin'],
      fallbacks: {
        serif: ['Georgia', 'Times New Roman'],
        'sans-serif': ['Helvetica Neue', 'Arial'],
      },
    },
  },

  // Converts the PNG sources to responsive WebP/AVIF at generate time.
  image: {
    format: ['avif', 'webp'],
    quality: 78,
    screens: { xs: 390, sm: 640, md: 768, lg: 1024, xl: 1280, xxl: 1536 },
  },

  nitro: {
    prerender: {
      routes: ['/'],
      crawlLinks: true,
    },
  },
})
