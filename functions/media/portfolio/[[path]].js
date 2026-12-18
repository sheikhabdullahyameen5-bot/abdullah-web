/**
 * Byte-range support for portfolio videos on Cloudflare Pages.
 *
 * Pages serves static files with `200` and the whole body even when the browser
 * asks for a byte range. Safari on iPhone and iPad needs `206 Partial Content`
 * to play <video> files, so this function answers range requests for files under
 * /media/portfolio/ by slicing the static asset. Every other request is passed
 * through unchanged. Only this path runs the function; the rest of the site is
 * served as plain static files. GitHub Pages ignores this folder.
 */

const RANGE = /^bytes=(\d*)-(\d*)$/

export async function onRequestGet({ request, env }) {
  const range = request.headers.get('Range')
  if (!range) return withAcceptRanges(await env.ASSETS.fetch(request))

  // Fetch the whole asset; if the asset server already honoured the range, pass it on.
  const res = await env.ASSETS.fetch(request)
  if (res.status === 206 || res.status !== 200 || !res.body) return withAcceptRanges(res)

  const m = RANGE.exec(range.trim())
  // A range form we don't handle (e.g. several ranges): send the full file.
  if (!m || (m[1] === '' && m[2] === '')) return withAcceptRanges(res)

  let body = res.body
  let size = Number(res.headers.get('Content-Length'))
  if (!res.headers.get('Content-Length') || !Number.isFinite(size) || size <= 0) {
    // No length header (chunked response): buffer the file to learn its size. Files here are under 25 MB.
    const buf = new Uint8Array(await res.arrayBuffer())
    size = buf.byteLength
    body = new Blob([buf]).stream()
  }

  let start
  let end
  if (m[1] === '') {
    // Suffix range: the last N bytes.
    start = Math.max(0, size - Number(m[2]))
    end = size - 1
  } else {
    start = Number(m[1])
    end = m[2] === '' ? size - 1 : Math.min(Number(m[2]), size - 1)
  }

  if (start >= size || start > end) {
    body.cancel()
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}`, 'Accept-Ranges': 'bytes' } })
  }

  const headers = new Headers(res.headers)
  headers.set('Content-Range', `bytes ${start}-${end}/${size}`)
  headers.set('Content-Length', String(end - start + 1))
  headers.set('Accept-Ranges', 'bytes')
  let out = slice(body, start, end)
  // FixedLengthStream (Workers runtime) keeps an exact Content-Length instead of chunked encoding.
  if (typeof FixedLengthStream === 'function') {
    const fixed = new FixedLengthStream(end - start + 1)
    out.pipeTo(fixed.writable).catch(() => {})
    out = fixed.readable
  }
  return new Response(out, { status: 206, headers })
}

/** Stream only bytes [start, end] of `body`, stopping the upstream read once done. */
function slice(body, start, end) {
  const reader = body.getReader()
  let pos = 0
  return new ReadableStream({
    async pull(controller) {
      for (;;) {
        const { done, value } = await reader.read()
        if (done) return controller.close()
        const chunkStart = pos
        pos += value.byteLength
        if (pos <= start) continue // entirely before the range
        const from = Math.max(0, start - chunkStart)
        const to = Math.min(value.byteLength, end - chunkStart + 1)
        controller.enqueue(value.subarray(from, to))
        if (pos > end) {
          reader.cancel()
          controller.close()
        }
        return
      }
    },
    cancel(reason) {
      return reader.cancel(reason)
    },
  })
}

function withAcceptRanges(res) {
  if (res.headers.get('Accept-Ranges')) return res
  const out = new Response(res.body, res)
  out.headers.set('Accept-Ranges', 'bytes')
  return out
}
