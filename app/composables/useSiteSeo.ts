import { site } from '~/data/site'

/** Page title, share previews and structured data for the site. */
export function useSiteSeo() {
  const { siteUrl } = useRuntimeConfig().public
  const baseUrl = siteUrl.replace(/\/$/, '')
  const homeUrl = baseUrl ? `${baseUrl}/` : undefined
  const { title, description, image, imageAlt } = site.seo

  useSeoMeta({
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    ogType: 'website',
    ogSiteName: site.name,
    ogImage: `${baseUrl}${image}`,
    ogImageAlt: imageAlt,
    ogImageWidth: 1200,
    ogImageHeight: 630,
    ogLocale: 'en_IN',
    ogUrl: baseUrl || undefined,
    twitterCard: 'summary_large_image',
    twitterTitle: title,
    twitterDescription: description,
    twitterImage: `${baseUrl}${image}`,
  })

  useHead({
    link: homeUrl ? [{ rel: 'canonical', href: homeUrl }] : [],
    script: [
      {
        type: 'application/ld+json',
        innerHTML: JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Organization',
          name: site.name,
          url: homeUrl,
          logo: `${baseUrl}${site.logo}`,
          email: site.email,
          sameAs: [site.instagram.url],
        }),
      },
    ],
  })
}
