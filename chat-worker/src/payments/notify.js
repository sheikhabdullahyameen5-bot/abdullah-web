/**
 * Payment emails to Abdullah (NOTIFY_EMAIL) through Resend (RESEND_API_KEY secret).
 *
 * Reliability: every email is first written to an outbox key in KV, then sent. A sent email leaves a
 * "sent" marker, so the same status is never emailed twice (duplicate webhooks, return + webhook racing).
 * Anything that failed to send stays in the outbox and the hourly cron retries it.
 */
import { formatAmount } from '../../../src/data/checkout.js'

const SENT_TTL = 60 * 60 * 24 * 400
const LABEL = {
  paid: 'PAID', pending: 'PENDING', failed: 'FAILED', cancelled: 'CANCELLED', abandoned: 'NOT COMPLETED',
  refunded: 'REFUNDED', reversed: 'REVERSED', review: 'NEEDS REVIEW',
}
const MEANING = {
  paid: 'Payment confirmed by PayPal. The money has been captured.',
  pending: 'PayPal has the payment on hold (for example an eCheck or a review). It is NOT confirmed yet — do not start work until a PAID email follows.',
  failed: 'The payment did not go through. No money was received.',
  cancelled: 'The client cancelled at checkout. No money was received.',
  abandoned: 'The client started checkout but did not finish within 2 hours. No money was received.',
  refunded: 'This payment was refunded.',
  reversed: 'This payment was reversed (for example a chargeback). The funds were taken back.',
  review: 'Something about this payment did not match the order (amount, currency or receiving account). It was NOT marked as paid — check it in PayPal.',
}
export const statusLabel = (s) => LABEL[s] || String(s || '').toUpperCase()

const when = (iso) => { try { return new Date(iso).toUTCString().replace('GMT', 'UTC') } catch { return iso } }

export function paymentEmail(order, status, link) {
  const amt = formatAmount(order.item.amount, order.item.currency)
  const test = order.mode !== 'live' ? '[SANDBOX TEST] ' : ''
  const subject = `${test}[${statusLabel(status)}] ${amt} ${order.item.currency} — ${order.item.name} — ${order.client.name} (${order.id})`
  const f = order.fees
  const last = [...(order.history || [])].reverse().find((h) => h.status === status)
  const text = [
    `${test}Payment ${statusLabel(status)} — ${order.id}`,
    MEANING[status] || '',
    ...(last?.note ? [`Detail: ${last.note}`] : []),
    '',
    `Client name: ${order.client.name}`,
    `Client email: ${order.client.email}`,
    `Company: ${order.client.company || '—'}`,
    '',
    `Service / project: ${order.item.type === 'quote' ? 'Custom project' : order.item.name}`,
    `Selected package: ${order.item.name}${order.item.type === 'quote' ? ` (custom quote ${order.item.id})` : ''}`,
    `Amount: ${amt} ${order.item.currency}`,
    ...(f && f.fee ? [`PayPal fee: ${f.fee} ${f.currency}`, `Net to account: ${f.net} ${f.currency}`] : []),
    `Payment method: ${order.method || '—'}`,
    `Payment status: ${statusLabel(status)}`,
    `Transaction ID: ${order.txnId || '—'}`,
    `PayPal order ID: ${order.providerRef || '—'}`,
    `Order reference: ${order.id}`,
    ...(order.payer?.email ? [`PayPal account used: ${order.payer.email}${order.payer.country ? ` (${order.payer.country})` : ''}`] : []),
    `Mode: ${order.mode === 'live' ? 'LIVE' : 'SANDBOX (test money, not real)'}`,
    '',
    'Project description:',
    order.project.details || '—',
    '',
    `Links / references: ${order.project.links || '—'}`,
    '',
    `Checkout started: ${when(order.createdAt)}`,
    `This update: ${when(last?.at || order.updatedAt)}`,
    ...(link ? ['', `Open in your dashboard: ${link}`] : []),
    '',
    'Reply to this email to answer the client directly.',
  ].join('\n')
  return { subject, text }
}

async function send(env, msg, replyTo) {
  const base = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(env.RESEND_API_BASE || '') ? env.RESEND_API_BASE : 'https://api.resend.com'
  const res = await fetch(`${base}/emails`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.PAY_NOTIFY_FROM || env.NOTIFY_FROM || 'Studio payments <onboarding@resend.dev>', to: [env.NOTIFY_EMAIL], reply_to: replyTo, subject: msg.subject, text: msg.text }),
  })
  if (!res.ok) throw new Error(`Payment email failed: HTTP ${res.status}`) // status only, never the content
}

const outKey = (id, status) => `pout:${id}:${status}`
const sentKey = (id, status) => `psent:${id}:${status}`

/** Queues and sends one status email for an order. Safe to call more than once for the same status. */
export async function notifyStatus(env, order, status, link) {
  if (await env.INQUIRIES.get(sentKey(order.id, status))) return 'already-sent'
  await env.INQUIRIES.put(outKey(order.id, status), JSON.stringify({ link, at: new Date().toISOString() }), { expirationTtl: 60 * 60 * 24 * 14 })
  return flushOne(env, order, status, link)
}

async function flushOne(env, order, status, link) {
  if (!env.RESEND_API_KEY || !env.NOTIFY_EMAIL) return 'not-configured' // stays queued until email is set up
  if (await env.INQUIRIES.get(sentKey(order.id, status))) { await env.INQUIRIES.delete(outKey(order.id, status)); return 'already-sent' }
  await send(env, paymentEmail(order, status, link), order.client.email)
  await env.INQUIRIES.put(sentKey(order.id, status), '1', { expirationTtl: SENT_TTL })
  await env.INQUIRIES.delete(outKey(order.id, status))
  return 'sent'
}

/** Cron: retry anything still in the outbox. */
export async function retryOutbox(env, loadOrder, max = 25) {
  const { keys } = await env.INQUIRIES.list({ prefix: 'pout:', limit: max })
  let sent = 0
  for (const k of keys) {
    const [, id, status] = k.name.split(':')
    const order = await loadOrder(env, id)
    if (!order) { await env.INQUIRIES.delete(k.name); continue }
    const q = await env.INQUIRIES.get(k.name, 'json').catch(() => null)
    try { if ((await flushOne(env, order, status, q?.link)) === 'sent') sent++ } catch { console.error('Payment email retry failed') }
  }
  return sent
}
