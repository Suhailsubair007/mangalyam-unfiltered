<script setup lang="ts">
import { bookingCopy } from '~/data/booking'
import { skipLinkLabel } from '~/data/layout'
import { testimonials } from '~/data/sections'

useSiteSeo()

const { isOpen, hasOpened } = useBookingModal()

// Requested here, not in the modal, so the build prerenders this image size.
const bookingImage = useImage()(bookingCopy.image, { width: 800, format: 'webp' })

// Fetch the booking code once the page is idle, so the first click opens it instantly.
onNuxtReady(() => import('~/components/booking/BookingModal.vue'))
</script>

<template>
  <div>
    <a class="skip-link" href="#main">{{ skipLinkLabel }}</a>
    <SiteHeader />
    <main id="main" tabindex="-1">
      <HeroSection />
      <WorkSection />
      <AboutSection />
      <ServicesSection />
      <TestimonialsSection v-if="testimonials.items.length" />
    </main>
    <SiteFooter />
    <LazyBookingModal v-if="hasOpened" v-model:open="isOpen" :image="bookingImage" />
  </div>
</template>
