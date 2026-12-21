/** Dates that already have a confirmed booking. */
export function useBookedDates() {
  const bookedDates = ref<string[]>([])
  const isLoading = ref(true)
  const hasFailed = ref(false)

  async function refresh() {
    isLoading.value = true
    try {
      const response = await $fetch('/api/availability')
      bookedDates.value = response.bookedDates
      hasFailed.value = false
    } catch {
      // The server checks the dates again on submit, so booking still works without this.
      hasFailed.value = true
    } finally {
      isLoading.value = false
    }
  }

  return { bookedDates, isLoading, hasFailed, refresh }
}
