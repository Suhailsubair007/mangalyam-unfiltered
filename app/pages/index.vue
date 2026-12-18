<script setup lang="ts">
import { site } from '~/data/site'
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
      <BookingSection />
    </main>
    <SiteFooter />
  </div>
</template>
