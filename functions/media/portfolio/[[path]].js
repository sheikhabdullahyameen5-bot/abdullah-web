/**
 * Byte-range support for portfolio videos on Cloudflare Pages.
 *
 * Pages serves static files with `200` and the whole body even when the browser
 * asks for a byte range. Safari on iPhone and iPad needs `206 Partial Content`
 * to play <video> files, so this function answers range requests for files under
 * /media/portfolio/. Only this path runs the function; the rest of the site is
 * served as plain static files. GitHub Pages ignores this folder.
 *
 * The bytes never pass through JavaScript: the free plan allows ~10 ms of CPU per
 * request, and pumping a 20 MB video through a JS stream costs far more (Cloudflare
 * then answers 503 / error 1102). Instead the file is stored once in the edge cache —
 * a native stream copy — and the cache answers the range natively with a 206.
 * The cache key carries the asset's ETag, so a replaced file is picked up at once.
 */

const RANGE = /^bytes=(\d*)-(\d*)$/
const YEAR = 'public, max-age=31536000, immutable'

export async function onRequestGet({ request, env }) {
  const range = request.headers.get('Range')
  if (!range) return withAcceptRanges(await env.ASSETS.fetch(request))

  // The whole asset, without the Range header (Pages would ignore it anyway).
  const url = new URL(request.url)
  url.search = ''
  const res = await env.ASSETS.fetch(new Request(url.toString(), { method: 'GET' }))
  if (res.status !== 200 || !res.body) return withAcceptRanges(res)

  const m = RANGE.exec(range.trim())
  // A range form we don't handle (e.g. several ranges): send the full file.
  if (!m || (m[1] === '' && m[2] === '')) return withAcceptRanges(res)

  const size = Number(res.headers.get('Content-Length'))
  const known = Number.isFinite(size) && size > 0
  if (known) {
    const r = bounds(m, size)
    if (!r) {
      res.body.cancel()
      return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}`, 'Accept-Ranges': 'bytes' } })
    }
    // The whole file (e.g. Chrome's "bytes=0-"): pass the body straight through as a 206.
    if (r.start === 0 && r.end === size - 1) return partial(res.body, res.headers, 0, size - 1, size)
  }

  const cache = globalThis.caches?.default
  if (cache) {
    const version = res.headers.get('ETag') || res.headers.get('Content-Length') || 'v'
    const key = new URL(url)
    key.searchParams.set('__v', version.replace(/[^\w.-]/g, ''))
    const ranged = () => new Request(key.toString(), { headers: { Range: range } })
    let hit = await cache.match(ranged())
    if (!hit) {
      const headers = new Headers(res.headers)
      headers.set('Cache-Control', YEAR)
      await cache.put(key.toString(), new Response(res.body, { status: 200, headers }))
      hit = await cache.match(ranged())
    } else {
      res.body.cancel()
    }
    if (hit && (hit.status === 206 || hit.status === 416)) {
      const out = new Response(hit.body, hit)
      // Browsers get the asset's own caching rules, not the long edge-cache lifetime.
      out.headers.set('Cache-Control', res.headers.get('Cache-Control') || 'public, max-age=0, must-revalidate')
      out.headers.set('Accept-Ranges', 'bytes')
      return out
    }
    if (hit) hit.body?.cancel()
    // The cache didn't answer with a range (should not happen): serve the whole file instead.
    return withAcceptRanges(await env.ASSETS.fetch(new Request(url.toString(), { method: 'GET' })))
  }

  // No Cache API (local dev only): the full file is always valid for a range request.
  return withAcceptRanges(res)
}

/** Resolve a single `bytes=` range against the file size; null when unsatisfiable. */
function bounds(m, size) {
  let start
  let end
  if (m[1] === '') {
    start = Math.max(0, size - Number(m[2])) // suffix range: the last N bytes
    end = size - 1
  } else {
    start = Number(m[1])
    end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1)
  }
  return start >= size || start > end ? null : { start, end }
}

function partial(body, base, start, end, size) {
  const headers = new Headers(base)
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`)
  headers.set('Content-Length', String(end - start + 1))
  headers.set('Accept-Ranges', 'bytes')
  return new Response(body, { status: 206, headers })
}

function withAcceptRanges(res) {
  if (res.headers.get('Accept-Ranges')) return res
  const out = new Response(res.body, res)
  out.headers.set('Accept-Ranges', 'bytes')
  return out
}
