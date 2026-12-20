/** Dates that already have a confirmed booking, as YYYY-MM-DD. */
export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')

  const { data, error } = await useSupabase(event).rpc('booked_dates')
  if (error) {
    console.error('booked_dates failed:', error.code, error.message)
    throw createError({ statusCode: 502, statusMessage: 'Could not load booked dates' })
  }
  return { bookedDates: (data ?? []) as string[] }
})
