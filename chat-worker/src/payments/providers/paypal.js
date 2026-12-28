/**
 * PayPal provider (Orders v2, server-side redirect checkout).
 *
 * The client is sent to PayPal's own hosted page, where they pay with their PayPal balance or as a
 * guest with Visa / Mastercard / Amex. No card data and no PayPal credentials ever reach the website.
 *
 * Secrets (Cloudflare → abdullah-chat → Settings → Variables and Secrets):
 *   PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET  REST app credentials (sandbox app while PAYPAL_ENV=sandbox)
 *   PAYPAL_WEBHOOK_ID                       id of the webhook registered for /pay/webhook/paypal
 *   PAYPAL_PAYEE_EMAIL (optional)           if set, a payment counts only when it went to this account
 * Var: PAYPAL_ENV = sandbox | live (anything else is treated as sandbox).
 *
 * Every provider exposes the same shape, so another one (e.g. Stripe) can be added beside this file:
 *   configured(env), mode(env), createCheckout(order, env, urls), confirmReturn(order, params, env),
 *   lookup(order, env), verifyWebhook(request, rawBody, env), readWebhook(event, env)
 * An "outcome" is { status, txnId, method, amount, currency, fees, payer, note } where status is one of
 * paid | pending | failed | cancelled | refunded | reversed | null (nothing final yet).
 */

const LIVE = 'https://api-m.paypal.com'
const SANDBOX = 'https://api-m.sandbox.paypal.com'

const mode = (env) => (env.PAYPAL_ENV === 'live' ? 'live' : 'sandbox')

// A different API base is accepted only for local tests (wrangler dev against a mock on localhost),
// so a misconfigured deployment can never send credentials anywhere but PayPal.
function apiBase(env) {
  const o = env.PAYPAL_API_BASE || ''
  if (/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(o)) return o
  return mode(env) === 'live' ? LIVE : SANDBOX
}

let tokenCache = null // reused while this Worker instance is warm

async function accessToken(env) {
  const base = apiBase(env)
  if (tokenCache && tokenCache.base === base && tokenCache.id === env.PAYPAL_CLIENT_ID && tokenCache.exp > Date.now() + 60_000) return tokenCache.token
  const res = await fetch(`${base}/v1/oauth2/token`, {
    method: 'POST',
    headers: { Authorization: `Basic ${btoa(`${env.PAYPAL_CLIENT_ID}:${env.PAYPAL_CLIENT_SECRET}`)}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  })
  if (!res.ok) throw new Error(`PayPal auth failed: HTTP ${res.status}`)
  const d = await res.json()
  tokenCache = { base, id: env.PAYPAL_CLIENT_ID, token: d.access_token, exp: Date.now() + (Number(d.expires_in) || 300) * 1000 }
  return d.access_token
}

async function api(env, method, path, body, extraHeaders = {}) {
  const res = await fetch(`${apiBase(env)}${path}`, {
    method,
    headers: { Authorization: `Bearer ${await accessToken(env)}`, 'Content-Type': 'application/json', Prefer: 'return=representation', ...extraHeaders },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const text = await res.text()
  let data = null
  try { data = text ? JSON.parse(text) : null } catch { data = null }
  return { ok: res.ok, status: res.status, data }
}

const issueOf = (data) => data?.details?.[0]?.issue || data?.name || ''

function methodOf(source) {
  if (!source) return 'PayPal'
  if (source.card) {
    const brand = (source.card.brand || source.card.type || 'Card').toString().replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase())
    return `Card (${brand}${source.card.last_digits ? ` •••• ${source.card.last_digits}` : ''})`
  }
  if (source.paypal) return 'PayPal'
  const k = Object.keys(source)[0]
  return k ? k.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : 'PayPal'
}

function payerOf(order) {
  const p = order?.payment_source?.paypal || {}
  const name = p.name || order?.payer?.name || {}
  return {
    email: p.email_address || order?.payer?.email_address || '',
    name: [name.given_name, name.surname].filter(Boolean).join(' '),
    country: p.address?.country_code || order?.payer?.address?.country_code || '',
    accountId: p.account_id || order?.payer?.payer_id || '',
  }
}

function captureStatus(s) {
  switch (s) {
    case 'COMPLETED': return 'paid'
    case 'PENDING': return 'pending'
    case 'DECLINED': case 'FAILED': return 'failed'
    case 'REFUNDED': case 'PARTIALLY_REFUNDED': return 'refunded'
    default: return null
  }
}

function feesOf(capture) {
  const b = capture?.seller_receivable_breakdown
  if (!b) return null
  return { gross: b.gross_amount?.value || '', fee: b.paypal_fee?.value || '', net: b.net_amount?.value || '', currency: b.gross_amount?.currency_code || '' }
}

/** Reads a full order (as returned by capture or GET) into an outcome. */
function outcomeFromOrder(order, env) {
  const unit = order?.purchase_units?.[0] || {}
  const cap = unit.payments?.captures?.[0]
  if (!cap) return null
  const out = {
    status: captureStatus(cap.status), txnId: cap.id, method: methodOf(order.payment_source),
    amount: cap.amount?.value || '', currency: cap.amount?.currency_code || '', fees: feesOf(cap), payer: payerOf(order),
    note: cap.status_details?.reason ? `PayPal: ${cap.status_details.reason}` : '',
  }
  return checkPayee(out, unit.payee, env)
}

// If the expected receiving account is configured, money that went anywhere else is never "paid".
function checkPayee(out, payee, env) {
  const want = (env.PAYPAL_PAYEE_EMAIL || '').trim().toLowerCase()
  const got = (payee?.email_address || '').trim().toLowerCase()
  if (want && got && want !== got && (out.status === 'paid' || out.status === 'pending')) {
    return { ...out, status: 'review', note: 'The payment went to a different PayPal account than the one configured. Not marked as paid.' }
  }
  return out
}

async function capture(order, env) {
  const r = await api(env, 'POST', `/v2/checkout/orders/${encodeURIComponent(order.providerRef)}/capture`, {}, { 'PayPal-Request-Id': `cap-${order.id}` })
  if (r.ok) return outcomeFromOrder(r.data, env)
  const issue = issueOf(r.data)
  if (issue === 'ORDER_ALREADY_CAPTURED') return lookupOrder(order, env, false)
  if (issue === 'INSTRUMENT_DECLINED') return { status: 'failed', note: 'The card or PayPal funding source was declined.' }
  if (issue === 'PAYER_ACTION_REQUIRED' || issue === 'ORDER_NOT_APPROVED') return { status: null, note: issue }
  if (r.status === 422 || r.status === 400) return { status: 'failed', note: `PayPal could not complete the payment (${issue || r.status}).` }
  throw new Error(`PayPal capture failed: HTTP ${r.status}`)
}

async function lookupOrder(order, env, captureIfApproved = true) {
  const r = await api(env, 'GET', `/v2/checkout/orders/${encodeURIComponent(order.providerRef)}`)
  if (r.status === 404) return { status: 'cancelled', note: 'The PayPal checkout expired before it was paid.' }
  if (!r.ok) throw new Error(`PayPal order lookup failed: HTTP ${r.status}`)
  const st = r.data?.status
  if (st === 'COMPLETED') return outcomeFromOrder(r.data, env)
  if (st === 'APPROVED' && captureIfApproved) return capture(order, env)
  if (st === 'VOIDED') return { status: 'cancelled', note: 'The PayPal checkout was voided.' }
  return { status: null }
}

export const paypal = {
  id: 'paypal',
  label: 'PayPal',
  methods: ['PayPal', 'Visa', 'Mastercard', 'American Express'],
  mode,
  configured: (env) => !!(env.PAYPAL_CLIENT_ID && env.PAYPAL_CLIENT_SECRET && env.PAYPAL_WEBHOOK_ID),

  async createCheckout(order, env, { returnUrl, cancelUrl, brandName }) {
    const amount = { currency_code: order.item.currency, value: order.item.amount }
    const body = {
      intent: 'CAPTURE',
      purchase_units: [{
        reference_id: order.id, custom_id: order.id, invoice_id: order.id,
        description: order.item.name.slice(0, 127),
        amount: { ...amount, breakdown: { item_total: amount } },
        items: [{ name: order.item.name.slice(0, 127), quantity: '1', unit_amount: amount, category: 'DIGITAL_GOODS' }],
      }],
      payment_source: {
        paypal: {
          experience_context: {
            brand_name: (brandName || 'Checkout').slice(0, 127), user_action: 'PAY_NOW', shipping_preference: 'NO_SHIPPING',
            landing_page: 'NO_PREFERENCE', payment_method_preference: 'IMMEDIATE_PAYMENT_REQUIRED', return_url: returnUrl, cancel_url: cancelUrl,
          },
        },
      },
    }
    const r = await api(env, 'POST', '/v2/checkout/orders', body, { 'PayPal-Request-Id': `ord-${order.id}` })
    if (!r.ok) throw new Error(`PayPal order create failed: HTTP ${r.status} ${issueOf(r.data)}`)
    const link = (r.data.links || []).find((l) => l.rel === 'payer-action' || l.rel === 'approve')
    if (!link) throw new Error('PayPal order has no approval link')
    return { providerRef: r.data.id, redirectUrl: link.href }
  },

  /** The client came back from PayPal: capture the payment server-side. */
  async confirmReturn(order, params, env) {
    if (!params.get('token') || params.get('token') !== order.providerRef) return { status: null, note: 'Return link did not match this order.' }
    return capture(order, env)
  },

  /** Ask PayPal what happened (cancel check, abandoned checkouts, missed webhooks). Captures if approved. */
  lookup: (order, env) => lookupOrder(order, env, true),

  /** Verifies a webhook with PayPal's verification API. Returns the parsed event, or null if not genuine. */
  async verifyWebhook(request, raw, env) {
    const h = (n) => request.headers.get(n) || ''
    const head = { auth_algo: h('paypal-auth-algo'), cert_url: h('paypal-cert-url'), transmission_id: h('paypal-transmission-id'), transmission_sig: h('paypal-transmission-sig'), transmission_time: h('paypal-transmission-time') }
    if (Object.values(head).some((v) => !v) || !env.PAYPAL_WEBHOOK_ID) return null
    let event
    try { event = JSON.parse(raw) } catch { return null }
    // The event is passed through exactly as received, so PayPal checks the bytes it signed.
    const payload = `{${Object.entries({ ...head, webhook_id: env.PAYPAL_WEBHOOK_ID }).map(([k, v]) => `${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',')},"webhook_event":${raw}}`
    const res = await fetch(`${apiBase(env)}/v1/notifications/verify-webhook-signature`, {
      method: 'POST', headers: { Authorization: `Bearer ${await accessToken(env)}`, 'Content-Type': 'application/json' }, body: payload,
    })
    if (!res.ok) throw new Error(`PayPal webhook verification failed: HTTP ${res.status}`) // retried by PayPal
    const d = await res.json().catch(() => ({}))
    return d.verification_status === 'SUCCESS' ? event : null
  },

  /**
   * Maps a verified webhook event to { orderId, providerRef, outcome | 'lookup' }.
   * Captures are re-read from PayPal before they count, so the stored amount is PayPal's own figure.
   */
  async readWebhook(event, env) {
    const res = event?.resource || {}
    const type = event?.event_type || ''
    if (type === 'CHECKOUT.ORDER.APPROVED') return { orderId: res.purchase_units?.[0]?.custom_id, providerRef: res.id, outcome: 'lookup' }
    if (!type.startsWith('PAYMENT.CAPTURE.')) return null
    const orderId = res.custom_id || res.invoice_id
    const providerRef = res.supplementary_data?.related_ids?.order_id
    if (type === 'PAYMENT.CAPTURE.REFUNDED') {
      return { orderId, providerRef, outcome: { status: 'refunded', txnId: res.id, amount: res.amount?.value || '', currency: res.amount?.currency_code || '', note: `Refund ${res.id}` } }
    }
    if (type === 'PAYMENT.CAPTURE.REVERSED') return { orderId, providerRef, outcome: { status: 'reversed', txnId: res.id, note: 'The payment was reversed (for example a chargeback).' } }
    // COMPLETED / PENDING / DENIED / DECLINED: confirm the capture with PayPal itself.
    const r = await api(env, 'GET', `/v2/payments/captures/${encodeURIComponent(res.id)}`)
    if (!r.ok) throw new Error(`PayPal capture lookup failed: HTTP ${r.status}`)
    const c = r.data
    const out = {
      status: captureStatus(c.status), txnId: c.id, amount: c.amount?.value || '', currency: c.amount?.currency_code || '', fees: feesOf(c),
      note: c.status_details?.reason ? `PayPal: ${c.status_details.reason}` : '',
    }
    return { orderId: c.custom_id || c.invoice_id || orderId, providerRef, outcome: checkPayee(out, c.payee, env) }
  },
}
