import type { Session } from '@supabase/supabase-js'
import type { H3Event } from 'h3'

/**
 * The admin login is kept in cookies that page scripts cannot read and that other websites
 * cannot send. The database checks the access token on every request (see the policies in
 * supabase/schemas/bookings.sql).
 */
const ACCESS_COOKIE = 'admin_access'
const REFRESH_COOKIE = 'admin_refresh'
const COOKIE_OPTIONS = {
  path: '/api/admin',
  httpOnly: true,
  sameSite: 'strict',
  secure: !import.meta.dev,
} as const

/** Signed out after this many seconds without a visit. */
const IDLE_LIMIT = 60 * 60 * 24 * 7
/** Renew the access token slightly before it expires. */
const EXPIRY_MARGIN = 60

export function setAdminSession(event: H3Event, session: Session) {
  setCookie(event, ACCESS_COOKIE, session.access_token, {
    ...COOKIE_OPTIONS,
    maxAge: Math.max(session.expires_in - EXPIRY_MARGIN, 1),
  })
  setCookie(event, REFRESH_COOKIE, session.refresh_token, {
    ...COOKIE_OPTIONS,
    maxAge: IDLE_LIMIT,
  })
}

export function clearAdminSession(event: H3Event) {
  deleteCookie(event, ACCESS_COOKIE, COOKIE_OPTIONS)
  deleteCookie(event, REFRESH_COOKIE, COOKIE_OPTIONS)
}

/** The current access token, renewed when needed. Undefined when signed out. */
export async function getAdminAccessToken(event: H3Event): Promise<string | undefined> {
  const accessToken = getCookie(event, ACCESS_COOKIE)
  if (accessToken) return accessToken

  const refreshToken = getCookie(event, REFRESH_COOKIE)
  if (!refreshToken) return undefined

  const { data } = await useSupabase(event).auth.refreshSession({ refresh_token: refreshToken })
  if (!data.session) return undefined
  setAdminSession(event, data.session)
  return data.session.access_token
}

/** Whether this access token belongs to an account in the admins table. */
export async function isAdmin(event: H3Event, accessToken: string): Promise<boolean> {
  const { data, error, status } = await useSupabase(event, accessToken)
    .from('admins')
    .select('user_id')
    .maybeSingle()
  // An expired or invalid token.
  if (status === 401) return false
  if (error) {
    console.error('admins check failed:', error.code, error.message)
    throw createError({ statusCode: 502, statusMessage: 'Could not check the login' })
  }
  return !!data
}

/** The email inside an access token. Only for tokens the database has already accepted. */
function emailOf(accessToken: string): string {
  const payload = accessToken.split('.')[1] ?? ''
  const text = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
  const bytes = Uint8Array.from(text, (character) => character.charCodeAt(0))
  const { email } = JSON.parse(new TextDecoder().decode(bytes)) as { email?: string }
  return email ?? ''
}

/** Every admin route gets its database client from here, so none can skip the login check. */
export async function useAdminSupabase(event: H3Event) {
  setHeader(event, 'Cache-Control', 'no-store')

  const accessToken = await getAdminAccessToken(event)
  if (!accessToken || !(await isAdmin(event, accessToken))) {
    clearAdminSession(event)
    throw createError({ statusCode: 401, statusMessage: 'Please sign in' })
  }
  event.context.adminEmail = emailOf(accessToken)
  return useSupabase(event, accessToken)
}
