/** Signs an admin in. */
export default defineEventHandler(async (event) => {
  setHeader(event, 'Cache-Control', 'no-store')

  const body = await readBody<Record<string, unknown> | undefined>(event)
  const { email, password } = body ?? {}
  if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
    throw createError({ statusCode: 401, statusMessage: 'Wrong email or password' })
  }

  const { data, error } = await useSupabase(event).auth.signInWithPassword({
    email: email.trim(),
    password,
  })
  if (error?.status === 429) {
    throw createError({ statusCode: 429, statusMessage: 'Too many attempts' })
  }
  if (error && (!error.status || error.status >= 500)) {
    console.error('admin login failed:', error.code, error.message)
    throw createError({ statusCode: 502, statusMessage: 'Could not sign in' })
  }
  if (!data.session) {
    throw createError({ statusCode: 401, statusMessage: 'Wrong email or password' })
  }
  if (!(await isAdmin(event, data.session.access_token))) {
    throw createError({ statusCode: 403, statusMessage: 'Not an admin account' })
  }

  setAdminSession(event, data.session)
  return { ok: true }
})
