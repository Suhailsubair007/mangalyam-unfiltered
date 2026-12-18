<script setup lang="ts">
import { site } from '~/data/site'

const config = useRuntimeConfig()
const siteUrl = (config.public.siteUrl as string).replace(/\/$/, '')
const ogImage = siteUrl ? `${siteUrl}${site.seo.ogImage}` : site.seo.ogImage

useSeoMeta({
  title: site.seo.title,
  description: site.seo.description,
  ogTitle: site.seo.title,
  ogDescription: site.seo.description,
  ogType: 'website',
  ogSiteName: site.name,
  ogImage,
  ogImageAlt: site.hero.imageAlt,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogLocale: 'en_IN',
  ogUrl: siteUrl || undefined,
  twitterCard: 'summary_large_image',
  twitterTitle: site.seo.title,
  twitterDescription: site.seo.description,
  twitterImage: ogImage,
})

const abs = (path: string) => (siteUrl ? `${siteUrl}${path}` : path)

useHead({
  link: siteUrl ? [{ rel: 'canonical', href: `${siteUrl}/` }] : [],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: site.name,
        ...(siteUrl ? { url: `${siteUrl}/` } : {}),
        ...(site.logo ? { logo: abs(site.logo) } : {}),
        email: site.email,
        sameAs: [site.instagram.url],
      }),
    },
  ],
})
</script>

<template>
  <NuxtPage />
</template>
