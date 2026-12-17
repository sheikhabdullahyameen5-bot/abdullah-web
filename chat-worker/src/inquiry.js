/**
 * Custom Project Builder submissions.
 *
 * POST /inquiry           JSON request from the website's builder -> { ok, ref, duplicate? }
 * GET  /admin/inquiries   Private review page (HTTP Basic auth, password = ADMIN_PASSWORD secret)
 *
 * Storage: Workers KV namespace bound as INQUIRIES (free tier). Each submission is one key,
 * newest first. Optional email alert through Resend when RESEND_API_KEY and NOTIFY_EMAIL are set.
 * Personal data is never logged.
 */
import { normaliseRequest } from '../../src/lib/projectRequest.js'
import { describeRequest } from '../../src/data/projectBuilder.js'

const MAX_BODY = 24 * 1024
const IDEM_TTL = 60 * 60 * 24 * 14 // remember request ids for 14 days (duplicate protection)
const json = (body, status, headers) => new Response(JSON.stringify(body), { status, headers: { ...headers, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } })

// Newest first: KV lists keys in ascending order, so the timestamp is inverted.
const keyFor = (ts, ref) => `inq:${String(9_999_999_999_999 - ts).padStart(13, '0')}:${ref}`

function makeRef(ts) {
  const d = new Date(ts).toISOString().slice(0, 10).replace(/-/g, '')
  const rand = Array.from(crypto.getRandomValues(new Uint8Array(3)), (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase()
  return `CP-${d}-${rand}`
}

export async function handleInquiry(request, env, ctx, cors) {
  if (!cors.ok) return json({ error: 'Origin not allowed' }, 403, cors.headers)
  if (!env.INQUIRIES) return json({ error: 'Online submissions are not available right now. Please email instead.' }, 503, cors.headers)

  if (env.INQUIRY_LIMITER) {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown'
    const { success } = await env.INQUIRY_LIMITER.limit({ key: ip })
    if (!success) return json({ error: 'Too many submissions in a short time — please wait a minute and try again.' }, 429, cors.headers)
  }

  const text = await request.text().catch(() => '')
  if (!text || text.length > MAX_BODY) return json({ error: 'Invalid request.' }, 400, cors.headers)
  let raw
  try { raw = JSON.parse(text) } catch { return json({ error: 'Invalid request.' }, 400, cors.headers) }

  // Honeypot: real visitors never see or fill this field. Pretend success so bots learn nothing.
  if (raw && typeof raw.website2 === 'string' && raw.website2.trim()) return json({ ok: true, ref: 'CP-RECEIVED' }, 200, cors.headers)

  const { value, errors } = normaliseRequest(raw)
  if (Object.keys(errors).length) return json({ error: 'Please check the highlighted fields.', fields: errors }, 400, cors.headers)

  // Duplicate protection: the same requestId always maps to the first stored submission.
  const idemKey = `idem:${value.requestId}`
  const existing = await env.INQUIRIES.get(idemKey)
  if (existing) return json({ ok: true, ref: existing, duplicate: true }, 200, cors.headers)

  const ts = Date.now()
  const ref = makeRef(ts)
  const record = {
    ref, createdAt: new Date(ts).toISOString(), status: 'new', source: 'custom-project-builder',
    page: typeof raw.page === 'string' ? raw.page.slice(0, 300) : '',
    country: request.cf?.country || '',
    ...value,
  }
  const summary = describeRequest(record)
  await env.INQUIRIES.put(keyFor(ts, ref), JSON.stringify(record), {
    metadata: { ref, createdAt: record.createdAt, name: value.contact.name.slice(0, 60), email: value.contact.email.slice(0, 80), budget: value.budget, type: summary.type },
  })
  await env.INQUIRIES.put(idemKey, ref, { expirationTtl: IDEM_TTL })

  if (env.RESEND_API_KEY && env.NOTIFY_EMAIL) ctx.waitUntil(notify(record, env).catch(() => console.error('Inquiry email failed')))
  return json({ ok: true, ref }, 200, cors.headers)
}

function plainText(r) {
  const s = describeRequest(r)
  const c = r.contact
  return [
    `New custom project proposal ${r.ref}`,
    `Received: ${r.createdAt}`,
    '',
    `Name: ${c.name}`, `Email: ${c.email}`, `Company: ${c.company || '—'}`, `WhatsApp / phone: ${c.phone || '—'}`,
    '',
    `Project type: ${s.type}`, `Categories: ${s.categories}`, `Long-form videos: ${s.longCount}`, `Short-form videos: ${s.shortCount}`,
    `Proposed budget: ${s.budget}`, `Requested timeline: ${s.deadline}`,
    '',
    'Project description:', r.description,
    '', `References: ${r.references || '—'}`, `Website / social: ${r.link || '—'}`, `Additional requirements: ${r.requirements || '—'}`,
    '', 'This is a proposal. The budget and timeline are not accepted until you reply to the client.',
  ].join('\n')
}

async function notify(r, env) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.NOTIFY_FROM || 'Studio proposals <onboarding@resend.dev>',
      to: [env.NOTIFY_EMAIL],
      reply_to: r.contact.email,
      subject: `New custom project proposal ${r.ref} — $${r.budget} from ${r.contact.name}`,
      text: plainText(r),
    }),
  })
  if (!res.ok) console.error(`Inquiry email failed: HTTP ${res.status}`) // status only, never the content
}

// ---------- private review page ----------

const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))

async function sameSecret(a, b) {
  const enc = new TextEncoder()
  const [ha, hb] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(a)), crypto.subtle.digest('SHA-256', enc.encode(b))])
  const x = new Uint8Array(ha), y = new Uint8Array(hb)
  let diff = 0
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i]
  return diff === 0
}

async function authorised(request, env) {
  const h = request.headers.get('Authorization') || ''
  if (!h.startsWith('Basic ')) return false
  let pass = ''
  try { pass = atob(h.slice(6)).split(':').slice(1).join(':') } catch { return false }
  return pass.length > 0 && sameSecret(pass, env.ADMIN_PASSWORD)
}

const page = (body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>Custom project proposals</title>
<style>
:root{color-scheme:dark}body{margin:0;background:#000;color:#fff;font:15px/1.55 system-ui,-apple-system,Segoe UI,Roboto,sans-serif}
main{max-width:980px;margin:0 auto;padding:32px 16px 64px}h1{font-size:28px;margin:0 0 4px;letter-spacing:-.02em}.sub{color:#ffffff8c;margin:0 0 28px}
article{border:1px solid #ffffff1a;background:#0a0a0a;border-radius:20px;padding:20px 22px;margin:0 0 16px}
.top{display:flex;flex-wrap:wrap;gap:8px 16px;align-items:baseline;justify-content:space-between}.ref{color:#FFC204;font:600 13px ui-monospace,monospace;letter-spacing:.04em}
.budget{font-size:22px;font-weight:650}.muted{color:#ffffff80;font-size:13px}dl{display:grid;grid-template-columns:170px 1fr;gap:6px 16px;margin:16px 0 0}dt{color:#ffffff8c}dd{margin:0;white-space:pre-wrap;word-break:break-word}
a{color:#FFC204}.tag{display:inline-block;border:1px solid #FFC20466;color:#FFC204;border-radius:99px;padding:1px 10px;font-size:12px;margin-left:8px}
.actions{margin-top:14px;display:flex;gap:16px;flex-wrap:wrap}@media(max-width:600px){dl{grid-template-columns:1fr}dt{margin-top:8px}}
</style></head><body><main>${body}</main></body></html>`

export async function handleAdmin(request, env) {
  // The page does not exist unless a password has been configured.
  if (!env.ADMIN_PASSWORD || !env.INQUIRIES) return new Response('Not found', { status: 404 })
  // Never accept the password over plain http.
  const reqUrl = new URL(request.url)
  if (reqUrl.protocol === 'http:') { reqUrl.protocol = 'https:'; return Response.redirect(reqUrl.href, 301) }
  // Slow down password guessing: 20 requests a minute per IP, counted before the password is checked.
  if (env.ADMIN_LIMITER) {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown'
    const { success } = await env.ADMIN_LIMITER.limit({ key: `admin:${ip}` })
    if (!success) return new Response('Too many attempts. Wait a minute and try again.', { status: 429, headers: { 'Retry-After': '60', 'Cache-Control': 'no-store' } })
  }
  if (!(await authorised(request, env))) {
    return new Response('Authentication required', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Custom project proposals", charset="UTF-8"', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } })
  }
  const url = new URL(request.url)
  const list = await env.INQUIRIES.list({ prefix: 'inq:', limit: 50, cursor: url.searchParams.get('cursor') || undefined })
  const records = (await Promise.all(list.keys.map((k) => env.INQUIRIES.get(k.name, 'json')))).filter(Boolean)
  const headers = {
    'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer', 'X-Content-Type-Options': 'nosniff', 'Strict-Transport-Security': 'max-age=31536000',
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
  }

  if (url.searchParams.get('format') === 'json') return new Response(JSON.stringify(records, null, 2), { headers: { ...headers, 'Content-Type': 'application/json' } })

  const cards = records.map((r) => {
    const s = describeRequest(r)
    const c = r.contact || {}
    const subject = encodeURIComponent(`Your custom project proposal ${r.ref}`)
    const wa = c.phone ? c.phone.replace(/\D/g, '') : ''
    const row = (k, v) => `<dt>${esc(k)}</dt><dd>${v}</dd>`
    return `<article><div class="top"><div><span class="ref">${esc(r.ref)}</span><span class="tag">proposal — not yet accepted</span><div class="muted">${esc(new Date(r.createdAt).toUTCString())}${r.country ? ` · ${esc(r.country)}` : ''}</div></div><div class="budget">${esc(s.budget)}</div></div>
<dl>${row('Name', esc(c.name))}${row('Email', `<a href="mailto:${esc(c.email)}?subject=${subject}">${esc(c.email)}</a>`)}${row('Company', esc(c.company || '—'))}${row('WhatsApp / phone', c.phone ? `${esc(c.phone)} · <a href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener noreferrer">open WhatsApp</a>` : '—')}
${row('Project type', esc(s.type))}${row('Categories', esc(s.categories))}${row('Long-form videos', esc(s.longCount))}${row('Short-form videos', esc(s.shortCount))}${row('Timeline', esc(s.deadline))}
${row('Description', esc(r.description))}${row('References', esc(r.references || '—'))}${row('Website / social', r.link && /^https?:/.test(r.link) ? `<a href="${esc(r.link)}" target="_blank" rel="noopener noreferrer">${esc(r.link)}</a>` : esc(r.link || '—'))}${row('Requirements', esc(r.requirements || '—'))}</dl>
<div class="actions"><a href="mailto:${esc(c.email)}?subject=${subject}">Reply by email</a></div></article>`
  }).join('')

  const more = list.list_complete ? '' : `<p><a href="?cursor=${encodeURIComponent(list.cursor)}">Older proposals →</a></p>`
  return new Response(page(`<h1>Custom project proposals</h1><p class="sub">Newest first. Budgets and timelines are client proposals — nothing is accepted until you reply.</p>${cards || '<p class="muted">No proposals yet.</p>'}${more}`), { headers })
}
