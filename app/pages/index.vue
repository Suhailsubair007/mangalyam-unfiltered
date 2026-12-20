<script setup lang="ts">
import { site } from '~/data/site'

// Every "Book your date" link points to #book, which opens the booking window. Using the
// URL means links work before the page is interactive, can be shared, and Back closes it.
const bookingOpen = ref(false)
const bookingLoaded = ref(false)

// Asked for here, not in the modal, so the build prerenders this image size.
const bookingImage = useImage()('/images/reel-couple.png', { width: 800, format: 'webp' })

function openBooking() {
  bookingLoaded.value = true
  bookingOpen.value = true
}

function syncBooking() {
  if (window.location.hash === '#book') openBooking()
  else bookingOpen.value = false
}

// On a prerendered page Nuxt removes the hash while hydrating and restores it without a
// hashchange event, so a visit straight to /#book is only seen through the router.
watch(useRouter().currentRoute, (route) => {
  if (import.meta.client && route.hash === '#book') openBooking()
})

watch(bookingOpen, (open) => {
  if (!open && window.location.hash === '#book') {
    window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search)
  }
})

onMounted(() => {
  syncBooking()
  window.addEventListener('hashchange', syncBooking)
})
onBeforeUnmount(() => window.removeEventListener('hashchange', syncBooking))

// Fetch the booking code once the page is idle, so the first click opens it instantly.
onNuxtReady(() => import('~/components/BookingModal.vue'))
</script>

<template>
  <div>
    <a class="skip-link" href="#main">Skip to content</a>
    <SiteHeader />
    <main id="main" tabindex="-1">
      <HeroSection />
      <FeaturedWork />
      <AboutSection />
      <ServicesSection />
      <TestimonialsSection v-if="site.testimonials.length" />
    </main>
    <SiteFooter />
    <LazyBookingModal v-if="bookingLoaded" v-model:open="bookingOpen" :image="bookingImage" />
  </div>
</template>
