/** Ends the login on this device. */
export default defineEventHandler(async (event) => {
  const accessToken = await getAdminAccessToken(event)
  if (accessToken) await useSupabase(event).auth.admin.signOut(accessToken, 'local')
  clearAdminSession(event)
  return { ok: true }
})
