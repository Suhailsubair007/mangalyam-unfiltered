import { bookingLink } from '~/data/layout'

/**
 * Opens the booking window while the URL hash is #book. Using the URL means links work
 * before the page is interactive, can be shared, and the Back button closes the window.
 */
export function useBookingModal() {
  const isOpen = ref(false)
  /** Stays true after the first open, so closing the window keeps what was typed. */
  const hasOpened = ref(false)

  const isBookingUrl = () => window.location.hash === bookingLink.href

  function syncWithUrl() {
    isOpen.value = isBookingUrl()
  }

  watch(isOpen, (open) => {
    if (open) {
      hasOpened.value = true
    } else if (isBookingUrl()) {
      const { pathname, search } = window.location
      window.history.replaceState(window.history.state, '', pathname + search)
    }
  })

  // On a prerendered page Nuxt removes the hash while hydrating and restores it without a
  // hashchange event, so a visit straight to /#book is only seen through the router.
  watch(useRouter().currentRoute, (route) => {
    if (route.hash === bookingLink.href) isOpen.value = true
  })

  onMounted(() => {
    syncWithUrl()
    window.addEventListener('hashchange', syncWithUrl)
  })
  onBeforeUnmount(() => window.removeEventListener('hashchange', syncWithUrl))

  return { isOpen, hasOpened }
}
