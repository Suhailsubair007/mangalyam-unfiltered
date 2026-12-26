/** Short, so a new photo reaches visitors quickly. After that the browser asks if it changed. */
const CACHE_CONTROL = 'public, max-age=60'

/** Serves the uploaded photo for an area of the page, or the original when there is none. */
export default defineEventHandler(async (event) => {
  const slot = requirePhotoSlot(event)
  const size = getRouterParam(event, 'size') ?? ''
  if (!photoSizes(slot).includes(size)) {
    throw createError({ statusCode: 404, statusMessage: 'Unknown photo size' })
  }

  const { PHOTOS, ASSETS } = cloudflareEnv(event)
  const knownEtag = getHeader(event, 'if-none-match')?.replace(/^W\/|"/g, '')

  const uploaded = await PHOTOS?.get(
    photoKey(slot, size),
    knownEtag ? { onlyIf: { etagDoesNotMatch: knownEtag } } : undefined,
  ).catch((error: unknown) => {
    console.error('photo read failed:', error)
    return null
  })

  if (uploaded) {
    setHeaders(event, {
      'Cache-Control': CACHE_CONTROL,
      'Content-Type': uploaded.httpMetadata?.contentType ?? 'image/webp',
      'X-Content-Type-Options': 'nosniff',
      ETag: uploaded.httpEtag,
    })
    if (uploaded.body) return uploaded.body
    setResponseStatus(event, 304)
    return null
  }

  const original = `/original-photos/${slot}/${size}.webp`
  if (!ASSETS) return sendRedirect(event, original)

  const response = await ASSETS.fetch(new URL(original, getRequestURL(event)), {
    headers: knownEtag ? { 'If-None-Match': `"${knownEtag}"` } : {},
  })
  const headers = new Headers(response.headers)
  headers.set('Cache-Control', CACHE_CONTROL)
  return new Response(response.body, { status: response.status, headers })
})
