/**
 * Online payments — provider-neutral core (PayPal today; another provider can be added in providers/).
 *
 * GET  /pay/config                 { configured, mode, provider, methods }           (no personal data)
 * GET  /pay/quote/<id>             a custom-project price created in /admin/payments
 * POST /pay/create                 { item, client, project, requestId, page } -> { id, redirectUrl }
 * GET  /pay/return/<provider>      client back from the provider: payment captured + verified server-side
 * GET  /pay/cancel/<provider>      client cancelled at the provider
 * POST /pay/webhook/<provider>     signed provider events (verified, de-duplicated)
 * GET  /pay/status/<id>            { id, status, item, amount, currency } for the website's result screen
 *
 * Rules this file enforces:
 * - Prices come from src/data/checkout.js or an admin-made quote. The browser never sets the amount.
 * - An order becomes PAID only from the provider's own confirmation (server-side capture or a verified
 *   webhook re-read from the provider), and only if amount and currency match the order.
 * - Each provider event is processed once; each status is emailed once (notify.js).
 * - Stored in the INQUIRIES KV namespace under pord:/pref:/pq: keys. Personal data is never logged.
 */
import { checkout, findPackage } from '../../../src/data/checkout.js'
import { paypal } from './providers/paypal.js'
import { notifyStatus, retryOutbox } from './notify.js'

const PROVIDERS = { paypal }
const providerFor = (env) => PROVIDERS[env.PAY_PROVIDER || 'paypal'] || paypal

const MAX_BODY = 16 * 1024
const ABANDON_AFTER = 2 * 60 * 60 * 1000
const EVENT_TTL = 60 * 60 * 24 * 90
const L = checkout.limits

const json = (body, status, headers) => new Response(JSON.stringify(body), { status, headers: { ...headers, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const clean = (v, max) => (typeof v === 'string' ? v.replace(/\u0000/g, '').trim().slice(0, max) : '')

// ---------- origins ----------

function originAllowed(origin, env) {
  if (!origin) return false
  const list = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean)
  if (list.includes(origin)) return true
  // Preview deployments of the site (e.g. https://abc123.sheikhcreative.pages.dev) for sandbox testing.
  try { return !!env.PAY_EXTRA_ORIGIN_PATTERN && new RegExp(env.PAY_EXTRA_ORIGIN_PATTERN).test(origin) } catch { return false }
}

function cors(request, env) {
  const origin = request.headers.get('Origin') || ''
  const ok = originAllowed(origin, env)
  return { ok, headers: ok ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' } : { Vary: 'Origin' } }
}

// ---------- storage ----------

const randHex = (n) => Array.from(crypto.getRandomValues(new Uint8Array(n)), (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase()
const makeId = (ts) => `SC-${new Date(ts).toISOString().slice(0, 10).replace(/-/g, '')}-${randHex(6)}`
const ID_RE = /^SC-\d{8}-[0-9A-F]{12}$/
const QUOTE_RE = /^Q-[0-9A-F]{12}$/
const listKey = (ts, id) => `pord:${String(9_999_999_999_999 - ts).padStart(13, '0')}:${id}`

const metaOf = (o) => ({ id: o.id, status: o.status, createdAt: o.createdAt, updatedAt: o.updatedAt, amount: o.item.amount, currency: o.item.currency, item: o.item.name.slice(0, 80), name: o.client.name.slice(0, 60), email: o.client.email.slice(0, 80), mode: o.mode })

export async function loadOrder(env, id) {
  if (!ID_RE.test(id || '')) return null
  const key = await env.INQUIRIES.get(`pref:${id}`)
  return key ? env.INQUIRIES.get(key, 'json') : null
}

async function saveOrder(env, order) {
  order.updatedAt = new Date().toISOString()
  const key = order._key
  const { _key, ...rec } = order
  await env.INQUIRIES.put(key, JSON.stringify({ ...rec, _key: key }), { metadata: metaOf(order) })
}

export async function listOrders(env, max = 1000) {
  const out = []
  let cursor
  do {
    const page = await env.INQUIRIES.list({ prefix: 'pord:', cursor, limit: 1000 })
    for (const k of page.keys) out.push({ key: k.name, ...(k.metadata || {}) })
    cursor = page.list_complete ? undefined : page.cursor
  } while (cursor && out.length < max)
  return out
}

export const loadQuote = async (env, id) => (QUOTE_RE.test(id || '') ? env.INQUIRIES.get(`pq:${id}`, 'json') : null)

// ---------- the status state machine ----------

// Which status may follow which. Money PayPal confirms always wins, even after a cancel or a timeout.
const NEXT = {
  created: ['pending', 'paid', 'failed', 'cancelled', 'abandoned', 'review'],
  pending: ['paid', 'failed', 'cancelled', 'review'],
  abandoned: ['pending', 'paid', 'failed', 'cancelled', 'review'],
  cancelled: ['paid', 'pending'],
  failed: ['paid', 'pending'],
  review: ['paid', 'refunded', 'reversed'],
  paid: ['refunded', 'reversed'],
  refunded: [], reversed: [],
}
const EMAILED = new Set(['paid', 'pending', 'failed', 'cancelled', 'abandoned', 'refunded', 'reversed', 'review'])

/**
 * Applies a provider outcome to an order. Returns true if the status changed.
 * A "paid"/"pending" outcome must match the order's amount and currency exactly, or it becomes "review".
 */
async function apply(env, ctx, order, outcome, source, adminBase) {
  if (!outcome || !outcome.status) return false
  let status = outcome.status
  let note = outcome.note || ''
  if ((status === 'paid' || status === 'pending') && outcome.amount) {
    const same = Number(outcome.amount).toFixed(2) === Number(order.item.amount).toFixed(2) && (outcome.currency || '').toUpperCase() === order.item.currency
    if (!same) { status = 'review'; note = `Amount mismatch: PayPal reported ${outcome.amount} ${outcome.currency}, order is ${order.item.amount} ${order.item.currency}. Not marked as paid.` }
  }
  if ((status === 'paid' || status === 'pending') && !outcome.amount && !order.txnId) { status = 'review'; note = 'The provider did not report an amount. Not marked as paid.' }
  if (status === order.status) {
    // Same status again (duplicate return/webhook): only fill in details we did not have yet.
    let changed = false
    for (const k of ['txnId', 'method']) if (outcome[k] && !order[k]) { order[k] = outcome[k]; changed = true }
    if (outcome.fees && !order.fees) { order.fees = outcome.fees; changed = true }
    if (changed) await saveOrder(env, order)
    return false
  }
  if (!(NEXT[order.status] || []).includes(status)) return false

  order.status = status
  if (outcome.txnId && status !== 'refunded') order.txnId = outcome.txnId
  if (status === 'refunded' && outcome.txnId) order.refundId = outcome.txnId
  if (outcome.method) order.method = outcome.method
  if (outcome.fees) order.fees = outcome.fees
  if (outcome.payer?.email) order.payer = outcome.payer
  if (status === 'paid') order.paidAt = new Date().toISOString()
  order.history = [...(order.history || []), { at: new Date().toISOString(), status, source, ...(note ? { note } : {}) }]
  await saveOrder(env, order)
  if (order.item.type === 'quote' && status === 'paid') await markQuotePaid(env, order)
  if (EMAILED.has(status)) {
    const link = adminBase ? `${adminBase}/admin/payments/${order.id}` : ''
    const job = notifyStatus(env, order, status, link).catch(() => console.error('Payment email failed; queued for retry'))
    ctx?.waitUntil ? ctx.waitUntil(job) : await job
  }
  return true
}

async function markQuotePaid(env, order) {
  const q = await loadQuote(env, order.item.id)
  if (q && !q.paidBy) await env.INQUIRIES.put(`pq:${q.id}`, JSON.stringify({ ...q, paidBy: order.id, paidAt: order.paidAt }))
}

// ---------- request handlers ----------

function siteReturn(order, env) {
  const base = order.returnTo || env.PAY_SITE_URL || 'https://sheikhcreative.pages.dev/'
  return `${base.split('#')[0]}#payment/${order.id}`
}
const redirect = (to) => new Response(null, { status: 303, headers: { Location: to, 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' } })

function readItem(raw, env) {
  const t = raw?.item?.type
  const id = clean(raw?.item?.id, 40)
  if (t === 'package') {
    const p = findPackage(id)
    return p ? { item: { type: 'package', id: p.id, name: p.name, amount: p.amount, currency: checkout.currency } } : { error: 'That package is not available for online payment.' }
  }
  if (t === 'quote') return { quoteId: id }
  return { error: 'Please choose what you are paying for.' }
}

async function handleCreate(request, env, ctx, c) {
  if (!c.ok) return json({ error: 'Origin not allowed' }, 403, c.headers)
  const provider = providerFor(env)
  if (!provider.configured(env) || !env.INQUIRIES) return json({ error: 'Online payment is not available right now. Please use the contact form and we will send you a payment link.' }, 503, c.headers)
  const limiter = env.PAY_LIMITER || env.INQUIRY_LIMITER
  if (limiter) {
    const { success } = await limiter.limit({ key: `pay:${request.headers.get('CF-Connecting-IP') || 'unknown'}` })
    if (!success) return json({ error: 'Too many attempts in a short time — please wait a minute and try again.' }, 429, c.headers)
  }
  const text = await request.text().catch(() => '')
  if (!text || text.length > MAX_BODY) return json({ error: 'Invalid request.' }, 400, c.headers)
  let raw
  try { raw = JSON.parse(text) } catch { return json({ error: 'Invalid request.' }, 400, c.headers) }
  if (typeof raw?.website2 === 'string' && raw.website2.trim()) return json({ error: 'Invalid request.' }, 400, c.headers) // honeypot

  // Validate everything the client typed.
  const client = { name: clean(raw?.client?.name, L.name), email: clean(raw?.client?.email, L.email).toLowerCase(), company: clean(raw?.client?.company, L.company) }
  const project = { details: clean(raw?.project?.details, L.details), links: clean(raw?.project?.links, L.links) }
  const fields = {}
  if (client.name.length < 2) fields.name = 'Please enter your full name.'
  if (!EMAIL.test(client.email)) fields.email = 'Please enter a valid email address.'
  if (project.details.length < 10) fields.details = 'Please describe your project in a sentence or two.'
  if (Object.keys(fields).length) return json({ error: 'Please check the highlighted fields.', fields }, 400, c.headers)

  // Price: from the catalogue or a stored quote — never from the request.
  let { item, quoteId, error } = readItem(raw, env)
  if (error) return json({ error }, 400, c.headers)
  if (quoteId) {
    const q = await loadQuote(env, quoteId)
    if (!q) return json({ error: 'This payment link is not valid. Please contact us for a new one.' }, 404, c.headers)
    if (q.paidBy) return json({ error: 'This payment link has already been paid. Thank you!' }, 409, c.headers)
    if (q.expiresAt && Date.parse(q.expiresAt) < Date.now()) return json({ error: 'This payment link has expired. Please contact us for a new one.' }, 410, c.headers)
    if (q.clientEmail && q.clientEmail !== client.email) return json({ error: 'Please use the email address this payment link was created for.', fields: { email: 'Use the email address the payment link was sent to.' } }, 400, c.headers)
    item = { type: 'quote', id: q.id, name: q.title, amount: q.amount, currency: q.currency }
  }

  // Duplicate protection: the same requestId (a double click, a retry) reuses the same checkout.
  const requestId = clean(raw?.requestId, 64)
  if (requestId) {
    const prev = await env.INQUIRIES.get(`pidem:${requestId}`)
    const o = prev ? await loadOrder(env, prev) : null
    if (o && o.status === 'created' && o.redirectUrl && o.item.id === item.id) return json({ ok: true, id: o.id, redirectUrl: o.redirectUrl, duplicate: true }, 200, c.headers)
  }

  const ts = Date.now()
  const id = makeId(ts)
  const page = clean(raw?.page, 400)
  let returnTo = ''
  try { const u = new URL(page); if (originAllowed(u.origin, env)) returnTo = u.origin + u.pathname } catch { /* fall back to the main site */ }
  const order = {
    id, _key: listKey(ts, id), provider: provider.id, mode: provider.mode(env), status: 'created',
    createdAt: new Date(ts).toISOString(), item, client, project, returnTo, country: request.cf?.country || '',
    history: [{ at: new Date(ts).toISOString(), status: 'created', source: 'website' }],
  }
  const worker = new URL(request.url).origin
  const q = `o=${encodeURIComponent(id)}`
  let made
  try {
    made = await provider.createCheckout(order, env, { returnUrl: `${worker}/pay/return/${provider.id}?${q}`, cancelUrl: `${worker}/pay/cancel/${provider.id}?${q}`, brandName: env.PAY_BRAND_NAME })
  } catch (e) {
    console.error(String(e?.message || e).slice(0, 200))
    return json({ error: 'We could not open the secure checkout. Please try again in a moment.' }, 502, c.headers)
  }
  order.providerRef = made.providerRef
  order.redirectUrl = made.redirectUrl
  await saveOrder(env, order)
  await env.INQUIRIES.put(`pref:${id}`, order._key)
  await env.INQUIRIES.put(`pprov:${provider.id}:${made.providerRef}`, id, { expirationTtl: 60 * 60 * 24 * 400 })
  if (requestId) await env.INQUIRIES.put(`pidem:${requestId}`, id, { expirationTtl: 60 * 60 * 24 })
  return json({ ok: true, id, redirectUrl: made.redirectUrl }, 200, c.headers)
}

async function handleReturn(request, env, ctx, kind) {
  const url = new URL(request.url)
  const order = await loadOrder(env, url.searchParams.get('o'))
  if (!order) return redirect(`${env.PAY_SITE_URL || 'https://sheikhcreative.pages.dev/'}#payment/unknown`)
  const provider = PROVIDERS[order.provider]
  try {
    if (kind === 'return') {
      if (['created', 'abandoned', 'cancelled', 'failed'].includes(order.status)) {
        const outcome = await provider.confirmReturn(order, url.searchParams, env)
        await apply(env, ctx, order, outcome, 'return', url.origin)
      }
    } else if (order.status === 'created' && url.searchParams.get('token') === order.providerRef) {
      // Make sure the client really did not pay before calling it cancelled.
      const outcome = await provider.lookup(order, env).catch(() => null)
      await apply(env, ctx, order, outcome?.status ? outcome : { status: 'cancelled', note: 'The client cancelled on the PayPal page.' }, 'cancel', url.origin)
    }
  } catch (e) {
    console.error(String(e?.message || e).slice(0, 200)) // the webhook or the hourly check will settle it
  }
  return redirect(siteReturn(order, env))
}

async function handleWebhook(request, env, ctx, providerId) {
  const provider = PROVIDERS[providerId]
  if (!provider || !provider.configured(env)) return new Response('Not found', { status: 404 })
  const raw = await request.text().catch(() => '')
  if (!raw || raw.length > 256 * 1024) return new Response('Bad request', { status: 400 })
  let event
  try { event = await provider.verifyWebhook(request, raw, env) } catch (e) { console.error(String(e?.message || e).slice(0, 200)); return new Response('Retry', { status: 503 }) }
  if (!event) return new Response('Invalid signature', { status: 400 })

  const evtKey = `pevt:${providerId}:${event.id}`
  if (await env.INQUIRIES.get(evtKey)) return new Response('Duplicate ignored', { status: 200 })
  let read
  try { read = await provider.readWebhook(event, env) } catch (e) { console.error(String(e?.message || e).slice(0, 200)); return new Response('Retry', { status: 503 }) }
  if (read) {
    let id = read.orderId
    if (!ID_RE.test(id || '') && read.providerRef) id = await env.INQUIRIES.get(`pprov:${providerId}:${read.providerRef}`)
    const order = await loadOrder(env, id)
    if (order && order.provider === providerId) {
      try {
        const outcome = read.outcome === 'lookup' ? (['created', 'abandoned', 'cancelled', 'failed'].includes(order.status) ? await provider.lookup(order, env) : null) : read.outcome
        await apply(env, ctx, order, outcome, `webhook ${event.event_type || ''}`.trim(), new URL(request.url).origin)
      } catch (e) { console.error(String(e?.message || e).slice(0, 200)); return new Response('Retry', { status: 503 }) }
    }
  }
  await env.INQUIRIES.put(evtKey, '1', { expirationTtl: EVENT_TTL })
  return new Response('OK', { status: 200 })
}

export async function handlePayments(request, env, ctx) {
  const url = new URL(request.url)
  const c = cors(request, env)
  const parts = url.pathname.replace(/\/+$/, '').split('/') // ['', 'pay', route, arg]
  const [route, arg] = [parts[2], parts[3]]
  if (request.method === 'OPTIONS') return new Response(null, { status: c.ok ? 204 : 403, headers: c.headers })
  if (!env.INQUIRIES) return json({ error: 'Payments are not available.' }, 503, c.headers)
  const provider = providerFor(env)

  if (route === 'config' && request.method === 'GET') return json({ configured: provider.configured(env), mode: provider.mode(env), provider: provider.id, methods: provider.methods, currency: checkout.currency }, 200, c.headers)
  if (route === 'create' && request.method === 'POST') return handleCreate(request, env, ctx, c)
  if ((route === 'return' || route === 'cancel') && request.method === 'GET' && PROVIDERS[arg]) return handleReturn(request, env, ctx, route)
  if (route === 'webhook' && request.method === 'POST') return handleWebhook(request, env, ctx, arg)
  if (route === 'status' && request.method === 'GET') {
    const o = await loadOrder(env, arg)
    if (!o) return json({ error: 'Not found' }, 404, c.headers)
    return json({ id: o.id, status: o.status, item: o.item.name, itemType: o.item.type, itemId: o.item.id, amount: o.item.amount, currency: o.item.currency, mode: o.mode, method: o.status === 'paid' ? o.method || '' : '' }, 200, c.headers)
  }
  if (route === 'quote' && request.method === 'GET') {
    const q = await loadQuote(env, arg)
    if (!q) return json({ error: 'This payment link is not valid.' }, 404, c.headers)
    const expired = !!(q.expiresAt && Date.parse(q.expiresAt) < Date.now())
    return json({ id: q.id, title: q.title, amount: q.amount, currency: q.currency, description: q.description || '', paid: !!q.paidBy, expired, emailLocked: !!q.clientEmail }, 200, c.headers)
  }
  return json({ error: 'Not found' }, 404, c.headers)
}

/** Hourly: settle checkouts that never came back, and retry unsent emails. */
export async function paymentsCron(env, ctx, adminBase) {
  if (!env.INQUIRIES) return
  const now = Date.now()
  const after = Number(env.PAY_ABANDON_MINUTES) > 0 ? Number(env.PAY_ABANDON_MINUTES) * 60_000 : ABANDON_AFTER
  const rows = (await listOrders(env, 500)).filter((r) => (r.status === 'created' || r.status === 'pending') && now - Date.parse(r.createdAt) > after).slice(0, 25)
  for (const r of rows) {
    const order = await env.INQUIRIES.get(r.key, 'json')
    const provider = order && PROVIDERS[order.provider]
    if (!provider || !provider.configured(env) || !order.providerRef) continue
    try {
      const outcome = await provider.lookup(order, env)
      if (outcome?.status) await apply(env, ctx, order, outcome, 'hourly check', adminBase)
      else if (order.status === 'created') await apply(env, ctx, order, { status: 'abandoned', note: 'Checkout was opened but not completed within 2 hours.' }, 'hourly check', adminBase)
    } catch { console.error('Payment check failed for one order') }
  }
  await retryOutbox(env, loadOrder)
}
