import { projectBuilder } from '../data/projectBuilder.js'

/** Where Custom Project Builder requests go. A build-time override is only used for local testing. */
export const INQUIRY_ENDPOINT = import.meta.env.VITE_INQUIRY_ENDPOINT || projectBuilder.endpoint || ''

/** A stable id per draft, so a double click or a retry after a network error can never create two submissions. */
export const newRequestId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`)

/**
 * Sends one request. Resolves to { ok: true, ref } or { ok: false, message, fields? }.
 * Never throws; times out after 20 s.
 */
export async function submitProjectRequest(payload) {
  if (!INQUIRY_ENDPOINT) return { ok: false, message: 'Online proposals aren’t available right now.' }
  const ctrl = new AbortController()
  const timer = setTimeout(() => ctrl.abort(), 20000)
  try {
    const res = await fetch(INQUIRY_ENDPOINT, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: ctrl.signal,
    })
    let data = {}
    try { data = await res.json() } catch { /* empty or non-JSON body */ }
    if (res.ok && data.ok && data.ref) return { ok: true, ref: data.ref }
    return { ok: false, message: data.error || 'Your proposal couldn’t be sent. Please try again.', fields: data.fields }
  } catch (e) {
    return { ok: false, message: e.name === 'AbortError' ? 'The connection timed out. Please try again.' : 'We couldn’t reach the server. Check your connection and try again.' }
  } finally {
    clearTimeout(timer)
  }
}
