<script setup lang="ts">
import { header } from '~/data/layout'

const isOpen = ref(false)
const isScrolled = ref(false)
const toggleRef = ref<HTMLButtonElement | null>(null)
const menuRef = ref<HTMLElement | null>(null)

function openMenu() {
  isOpen.value = true
  nextTick(() => menuRef.value?.querySelector<HTMLElement>('a')?.focus())
}

function closeMenu(returnFocus = true) {
  if (!isOpen.value) return
  isOpen.value = false
  if (returnFocus) nextTick(() => toggleRef.value?.focus())
}

function toggleMenu() {
  if (isOpen.value) closeMenu()
  else openMenu()
}

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') closeMenu()
}

// Close the mobile menu if the viewport grows to the desktop layout.
let desktopQuery: MediaQueryList | undefined
function onDesktopChange(event: MediaQueryListEvent) {
  if (event.matches) closeMenu(false)
}

function onScroll() {
  isScrolled.value = window.scrollY > 24
}

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  document.addEventListener('keydown', onKeydown)
  desktopQuery = window.matchMedia('(min-width: 860px)')
  desktopQuery.addEventListener('change', onDesktopChange)
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  document.removeEventListener('keydown', onKeydown)
  desktopQuery?.removeEventListener('change', onDesktopChange)
})
</script>

<template>
  <header class="header" :class="{ 'header--open': isOpen, 'header--scrolled': isScrolled }">
    <div class="header__inner container">
      <a
        href="#home"
        class="header__brand"
        :aria-label="header.homeLabel"
        @click="closeMenu(false)"
      >
        <BrandMark />
      </a>

      <nav class="header__nav" :aria-label="header.navigationLabel">
        <ul>
          <li v-for="link in header.navigation" :key="link.href">
            <a :href="link.href" class="header__link">{{ link.label }}</a>
          </li>
        </ul>
      </nav>

      <BookingLink class="btn btn--outline header__cta" :label="header.bookingLabel" />

      <button
        ref="toggleRef"
        type="button"
        class="header__toggle"
        :aria-expanded="isOpen"
        aria-controls="mobile-menu"
        @click="toggleMenu"
      >
        <span class="visually-hidden">{{ isOpen ? header.closeMenu : header.openMenu }}</span>
        <span class="header__toggle-bars" aria-hidden="true" />
      </button>
    </div>

    <div id="mobile-menu" ref="menuRef" class="header__mobile" :hidden="!isOpen">
      <nav :aria-label="header.mobileNavigationLabel" class="container">
        <ul>
          <li v-for="link in header.navigation" :key="link.href">
            <a :href="link.href" class="header__mobile-link" @click="closeMenu(false)">{{
              link.label
            }}</a>
          </li>
        </ul>
        <BookingLink
          class="btn btn--primary header__mobile-cta"
          :label="header.bookingLabel"
          @click="closeMenu()"
        />
      </nav>
    </div>
  </header>
</template>

<style scoped>
/* Floats over the hero, transparent at the top so the photo flows under it;
   becomes a frosted ivory bar once the page scrolls (or the mobile menu opens). */
.header {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 50;
  background: transparent;
  border-bottom: 1px solid transparent;
  transition:
    background-color var(--dur) var(--ease),
    border-color var(--dur) var(--ease),
    box-shadow var(--dur) var(--ease),
    backdrop-filter var(--dur) var(--ease);
}

.header--scrolled,
.header--open {
  background: rgb(249 245 238 / 0.92);
  backdrop-filter: saturate(140%) blur(12px);
  -webkit-backdrop-filter: saturate(140%) blur(12px);
  border-bottom-color: var(--color-border);
  box-shadow: 0 6px 24px -18px rgb(41 35 33 / 0.35);
}

.header__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  height: var(--header-h);
}

.header__brand {
  text-decoration: none;
  border-radius: var(--radius);
}

.header__nav ul {
  display: flex;
  gap: clamp(28px, 4vw, 56px);
}

.header__link {
  position: relative;
  padding-block: 6px;
  font-size: 1.02rem;
  color: var(--color-text);
  text-decoration: none;
  transition: color var(--dur) var(--ease);
}

.header__link::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1px;
  background: var(--color-gold);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform var(--dur) var(--ease);
}

.header__link:hover {
  color: var(--color-burgundy);
}

.header__link:hover::after {
  transform: scaleX(1);
}

.header__cta {
  min-height: 46px;
  padding-inline: 30px;
}

.header__toggle {
  display: none;
  position: relative;
  width: 44px;
  height: 44px;
  margin-right: -8px;
  border: 0;
  background: transparent;
  cursor: pointer;
  border-radius: var(--radius);
}

.header__toggle-bars,
.header__toggle-bars::before,
.header__toggle-bars::after {
  position: absolute;
  left: 11px;
  width: 22px;
  height: 1.5px;
  background: var(--color-burgundy);
  transition:
    transform var(--dur) var(--ease),
    opacity var(--dur) var(--ease);
}

.header__toggle-bars {
  top: 50%;
}

.header__toggle-bars::before,
.header__toggle-bars::after {
  content: '';
  left: 0;
}

.header__toggle-bars::before {
  transform: translateY(-7px);
}

.header__toggle-bars::after {
  transform: translateY(7px);
}

.header--open .header__toggle-bars {
  background: transparent;
}

.header--open .header__toggle-bars::before {
  transform: rotate(45deg);
}

.header--open .header__toggle-bars::after {
  transform: rotate(-45deg);
}

.header__mobile {
  border-top: 1px solid var(--color-border);
  background: var(--color-ivory);
}

.header__mobile[hidden] {
  display: none;
}

.header__mobile nav {
  padding-block: 12px 28px;
}

.header__mobile-link {
  display: block;
  padding-block: 14px;
  border-bottom: 1px solid var(--color-border);
  font-family: var(--font-serif);
  font-size: 1.6rem;
  color: var(--color-burgundy);
  text-decoration: none;
}

.header__mobile-cta {
  width: 100%;
  margin-top: 24px;
}

@media (max-width: 859px) {
  .header__nav,
  .header__cta {
    display: none;
  }

  .header__toggle {
    display: block;
  }
}

@media (min-width: 860px) {
  .header__mobile {
    display: none;
  }
}
</style>
