import { projectBuilder } from '../data/projectBuilder.js'

/**
 * Online checkout — talks to the payment backend in chat-worker/src/payments/.
 * The browser only sends WHAT is being bought (a package id or a payment-link id) and the client's
 * details. The price, the PayPal order and the payment confirmation all happen on the server.
 */
const workerOrigin = () => { try { return new URL(projectBuilder.endpoint).origin } catch { return '' } }
export const PAY_API = (import.meta.env.VITE_PAY_API || workerOrigin()).replace(/\/+$/, '')

// Pay buttons appear on the public site only once payments are LIVE. Preview builds (Cloudflare Pages
// branch deployments) and local test builds also show them while PayPal is still in sandbox mode.
export const PREVIEW_BUILD = import.meta.env.VITE_PAY_PREVIEW === '1'

export const CHECKOUT_EVENT = 'checkout:open'
/** item: { type: 'package', id } | { type: 'quote', id } */
export const openCheckout = (item) => window.dispatchEvent(new CustomEvent(CHECKOUT_EVENT, { detail: item }))

let configPromise = null
export function payConfig() {
  if (!PAY_API) return Promise.resolve(null)
  if (!configPromise) {
    configPromise = fetch(`${PAY_API}/pay/config`, { headers: { Accept: 'application/json' } })
      .then((r) => (r.ok ? r.json() : null)).catch(() => null)
  }
  return configPromise
}
export const showPayButtons = (cfg) => !!(cfg?.configured && (cfg.mode === 'live' || PREVIEW_BUILD))

async function call(path, init) {
  let res
  try { res = await fetch(`${PAY_API}${path}`, { ...init, headers: { Accept: 'application/json', ...(init?.body ? { 'Content-Type': 'application/json' } : {}) } }) } catch {
    return { ok: false, message: 'We couldn’t reach the payment service. Check your connection and try again.' }
  }
  const data = await res.json().catch(() => ({}))
  if (!res.ok) return { ok: false, status: res.status, message: data.error || 'Something went wrong. Please try again.', fields: data.fields || {} }
  return { ok: true, ...data }
}

export const newRequestId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`)
export const createCheckout = (payload) => call('/pay/create', { method: 'POST', body: JSON.stringify({ ...payload, page: window.location.href.split('#')[0] }) })
export const fetchOrderStatus = (id) => call(`/pay/status/${encodeURIComponent(id)}`)
export const fetchQuote = (id) => call(`/pay/quote/${encodeURIComponent(id)}`)
