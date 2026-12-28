/**
 * Custom Project Builder submissions.
 *
 * POST /inquiry                       JSON request from the website's builder -> { ok, ref, duplicate? }
 * GET  /admin/inquiries               Private dashboard: every proposal as a row, filter by status
 * GET  /admin/inquiries/<ref>         One proposal with everything the client submitted
 * POST /admin/inquiries/<ref>/status  Set Pending / Reviewed / Accepted / Rejected
 * All /admin pages: HTTP Basic auth (password = ADMIN_PASSWORD secret), https only, rate-limited.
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
    ref, createdAt: new Date(ts).toISOString(), status: 'pending', statusHistory: [], source: 'custom-project-builder',
    page: typeof raw.page === 'string' ? raw.page.slice(0, 300) : '',
    country: request.cf?.country || '',
    ...value,
  }
  const key = keyFor(ts, ref)
  await env.INQUIRIES.put(key, JSON.stringify(record), { metadata: metaFor(record) })
  await env.INQUIRIES.put(`ref:${ref}`, key) // direct lookup for the dashboard's detail page
  await env.INQUIRIES.put(idemKey, ref, { expirationTtl: IDEM_TTL })

  const link = `${new URL(request.url).origin}/admin/inquiries/${ref}`
  if (env.RESEND_API_KEY && env.NOTIFY_EMAIL) ctx.waitUntil(notify(record, env, link).catch(() => console.error('Inquiry email failed')))
  return json({ ok: true, ref }, 200, cors.headers)
}

function plainText(r, link) {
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
    ...(link ? ['', `Open it in your dashboard: ${link}`] : []),
  ].join('\n')
}

async function notify(r, env, link) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: env.NOTIFY_FROM || 'Studio proposals <onboarding@resend.dev>',
      to: [env.NOTIFY_EMAIL],
      reply_to: r.contact.email,
      subject: `New custom project proposal ${r.ref} — $${r.budget} from ${r.contact.name}`,
      text: plainText(r, link),
    }),
  })
  if (!res.ok) console.error(`Inquiry email failed: HTTP ${res.status}`) // status only, never the content
}

// ---------- private dashboard ----------

export const STATUSES = [
  { id: 'pending', label: 'Pending' },
  { id: 'reviewed', label: 'Reviewed' },
  { id: 'accepted', label: 'Accepted' },
  { id: 'rejected', label: 'Rejected' },
]
const statusOf = (r) => (STATUSES.some((s) => s.id === r?.status) ? r.status : 'pending') // older records said 'new'
const statusLabel = (id) => STATUSES.find((s) => s.id === id)?.label || 'Pending'

/** Small summary kept next to each proposal so the list renders without opening every record. */
function metaFor(r) {
  const s = describeRequest(r)
  return {
    ref: r.ref, createdAt: r.createdAt, status: statusOf(r),
    name: (r.contact?.name || '').slice(0, 60), email: (r.contact?.email || '').slice(0, 80),
    budget: r.budget, type: s.type, videos: (r.longCount || 0) + (r.shortCount || 0),
  }
}

export const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const money = (n) => `$${Number(n || 0).toLocaleString('en-US')}`
export const when = (iso) => { try { return new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }) + ' UTC' } catch { return iso } }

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

const SECURITY = {
  'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin',
  'X-Content-Type-Options': 'nosniff', 'Strict-Transport-Security': 'max-age=31536000',
  'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'",
}
export const html = (body, status = 200) => new Response(body, { status, headers: { ...SECURITY, 'Content-Type': 'text/html; charset=utf-8' } })

export const CSS = `
:root{color-scheme:dark;--gold:#FFC204;--line:#ffffff14;--muted:#ffffff8c;--faint:#ffffff59}
*{box-sizing:border-box}body{margin:0;background:#000;color:#fff;font:15px/1.55 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--gold);text-decoration:none}a:hover{text-decoration:underline}
.wrap{max-width:1080px;margin:0 auto;padding:28px 16px 72px}
.top{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:28px}
.brand{display:flex;align-items:center;gap:12px}.dot{width:34px;height:34px;border-radius:50%;background:var(--gold);display:grid;place-items:center;color:#000;font-weight:800}
.eyebrow{font-size:11px;letter-spacing:.24em;text-transform:uppercase;color:var(--gold)}h1{margin:2px 0 0;font-size:26px;letter-spacing:-.02em}
.note{color:var(--muted);font-size:13px}
.stats{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px;margin:0 0 22px}
.stat{border:1px solid var(--line);background:#0a0a0a;border-radius:16px;padding:14px 16px;color:#fff;display:block}.stat:hover{text-decoration:none;border-color:#ffc20466}
.stat.on{border-color:var(--gold);box-shadow:0 0 0 1px var(--gold) inset}.stat b{display:block;font-size:24px;letter-spacing:-.02em}.stat span{color:var(--muted);font-size:12px}
.card{border:1px solid var(--line);background:#0a0a0a;border-radius:20px;overflow:hidden}
table{width:100%;border-collapse:collapse}th{text-align:left;font-size:11px;letter-spacing:.16em;text-transform:uppercase;color:var(--faint);font-weight:600;padding:14px 18px;border-bottom:1px solid var(--line)}
td{padding:16px 18px;border-bottom:1px solid var(--line);vertical-align:middle}tr:last-child td{border-bottom:0}tbody tr:hover{background:#ffffff06}
.ref{font:600 12px ui-monospace,SFMono-Regular,Menlo,monospace;color:var(--gold);letter-spacing:.03em}
.name{font-weight:600}.sub{color:var(--muted);font-size:13px}.budget{font-weight:700;font-size:16px;white-space:nowrap}
.badge{display:inline-block;border-radius:99px;padding:3px 11px;font-size:12px;font-weight:600;border:1px solid;white-space:nowrap}
.b-pending{color:#FFC204;border-color:#FFC20466;background:#FFC2040f}.b-reviewed{color:#7cc4ff;border-color:#7cc4ff59;background:#7cc4ff0d}
.b-accepted{color:#4ade80;border-color:#4ade8059;background:#4ade800d}.b-rejected{color:#f87171;border-color:#f8717159;background:#f871710d}
.open{white-space:nowrap}.empty{padding:48px 18px;text-align:center;color:var(--muted)}
.grid{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:18px;align-items:start}
.sec{padding:20px 22px;border-bottom:1px solid var(--line)}.sec:last-child{border-bottom:0}.sec h2{margin:0 0 12px;font-size:11px;letter-spacing:.2em;text-transform:uppercase;color:var(--gold)}
dl{display:grid;grid-template-columns:170px 1fr;gap:9px 18px;margin:0}dt{color:var(--muted)}dd{margin:0;word-break:break-word;white-space:pre-wrap}
.chips{display:flex;flex-wrap:wrap;gap:6px}.chip{border:1px solid #FFC2044d;color:var(--gold);background:#FFC2040d;border-radius:99px;padding:2px 10px;font-size:12.5px;white-space:nowrap}
.big{font-size:30px;font-weight:750;letter-spacing:-.02em;color:var(--gold)}
.side .sec{padding:18px}.btns{display:grid;gap:8px}
button{font:inherit;cursor:pointer;border-radius:12px;padding:10px 12px;border:1px solid var(--line);background:#ffffff08;color:#fff;text-align:left;display:flex;justify-content:space-between;align-items:center}
button:hover{border-color:#ffc20480}button.cur{border-color:var(--gold);background:#FFC20414;color:var(--gold);cursor:default}
.act{display:block;text-align:center;border-radius:12px;padding:11px;font-weight:650;background:var(--gold);color:#000;margin-bottom:8px}.act:hover{text-decoration:none;filter:brightness(1.05)}
.act.ghost{background:transparent;color:#fff;border:1px solid var(--line)}
.hist{list-style:none;margin:0;padding:0;font-size:13px;color:var(--muted)}.hist li{padding:4px 0}
.flash{border:1px solid #4ade8059;background:#4ade800d;color:#4ade80;border-radius:12px;padding:10px 14px;margin-bottom:16px;font-size:14px}
.back{display:inline-block;margin-bottom:16px;color:var(--muted)}
@media(max-width:860px){.grid{grid-template-columns:1fr}.stats{grid-template-columns:repeat(3,minmax(0,1fr))}}
@media(max-width:640px){.stats{grid-template-columns:repeat(2,minmax(0,1fr))}thead{display:none}table,tbody,tr,td{display:block;width:100%}
tr{padding:14px 16px;border-bottom:1px solid var(--line)}td{border:0;padding:3px 0}dl{grid-template-columns:1fr}dt{margin-top:8px}}
`

const layout = (title, body) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${esc(title)} · Proposals</title><style>${CSS}</style></head><body><main class="wrap">
<div class="top"><div class="brand"><div class="dot">▶</div><div><div class="eyebrow">Private dashboard</div><h1>${esc(title)}</h1></div></div>
<div class="note">Budgets and timelines are client proposals — nothing is accepted until you reply.</div></div>${body}</main></body></html>`

const badge = (id) => `<span class="badge b-${id}">${esc(statusLabel(id))}</span>`
const linkify = (text) => esc(text).replace(/https?:\/\/[^\s<]+/g, (u) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${u}</a>`)

/** Every proposal's summary (from metadata only), newest first. */
async function listAll(env) {
  const out = []
  let cursor
  do {
    const page = await env.INQUIRIES.list({ prefix: 'inq:', cursor, limit: 1000 })
    for (const k of page.keys) {
      let meta = k.metadata || {}
      // Proposals saved before the dashboard existed have a shorter summary: fill it in once
      // from the full record (the record itself is stored back unchanged).
      if (meta.videos === undefined || !meta.status) {
        const record = await env.INQUIRIES.get(k.name, 'json')
        if (record) {
          meta = metaFor(record)
          await env.INQUIRIES.put(k.name, JSON.stringify(record), { metadata: meta })
          if (record.ref) await env.INQUIRIES.put(`ref:${record.ref}`, k.name)
        }
      }
      out.push({ key: k.name, ...meta, status: statusOf(meta) })
    }
    cursor = page.list_complete ? undefined : page.cursor
  } while (cursor)
  return out
}

async function keyForRef(env, ref) {
  const direct = await env.INQUIRIES.get(`ref:${ref}`)
  if (direct) return direct
  const all = await listAll(env) // older records have no lookup key
  return all.find((r) => r.key.endsWith(`:${ref}`))?.key || null
}

function listPage(rows, filter, url) {
  const counts = Object.fromEntries(STATUSES.map((s) => [s.id, rows.filter((r) => r.status === s.id).length]))
  const shown = filter === 'all' ? rows : rows.filter((r) => r.status === filter)
  const stat = (id, label, n) => `<a class="stat${filter === id ? ' on' : ''}" href="${url.pathname}?status=${id}"><b>${n}</b><span>${esc(label)}</span></a>`
  const table = shown.length ? `<table><thead><tr><th>Proposal</th><th>Client</th><th>Project</th><th>Budget</th><th>Status</th><th></th></tr></thead><tbody>${shown.map((r) => `
<tr><td><a class="ref" href="/admin/inquiries/${esc(r.ref)}">${esc(r.ref)}</a><div class="sub">${esc(when(r.createdAt))}</div></td>
<td><div class="name">${esc(r.name || '—')}</div><div class="sub">${esc(r.email || '')}</div></td>
<td>${esc(r.type || '—')}<div class="sub">${Number(r.videos || 0)} video${Number(r.videos) === 1 ? '' : 's'}</div></td>
<td class="budget">${esc(money(r.budget))}</td><td>${badge(r.status)}</td>
<td class="open"><a href="/admin/inquiries/${esc(r.ref)}">Open →</a></td></tr>`).join('')}</tbody></table>`
    : `<div class="empty">${rows.length ? 'No proposals with this status.' : 'No proposals yet. New ones from the Custom Project Builder appear here automatically.'}</div>`
  return layout('Custom project proposals', `<div class="stats">${stat('all', 'All proposals', rows.length)}${STATUSES.map((s) => stat(s.id, s.label, counts[s.id])).join('')}</div><div class="card">${table}</div>`)
}

function detailPage(r, flash) {
  const s = describeRequest(r)
  const c = r.contact || {}
  const cur = statusOf(r)
  const subject = encodeURIComponent(`Your custom project proposal ${r.ref}`)
  const wa = (c.phone || '').replace(/\D/g, '')
  const row = (k, v) => `<dt>${esc(k)}</dt><dd>${v}</dd>`
  const dash = '<span class="sub">—</span>'
  const hist = (r.statusHistory || []).slice().reverse().map((h) => `<li>${esc(statusLabel(h.status))} · ${esc(when(h.at))}</li>`).join('')
  return layout(`Proposal ${r.ref}`, `<a class="back" href="/admin/inquiries">← All proposals</a>${flash ? `<div class="flash">${esc(flash)}</div>` : ''}
<div class="grid"><div class="card">
<div class="sec"><h2>Overview</h2><div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:flex-end"><div><div class="ref">${esc(r.ref)}</div><div class="sub">Received ${esc(when(r.createdAt))}${r.country ? ` · ${esc(r.country)}` : ''}</div></div><div style="text-align:right"><div class="big">${esc(money(r.budget))}</div><div class="sub">proposed budget (USD) · ${badge(cur)}</div></div></div></div>
<div class="sec"><h2>Client</h2><dl>${row('Name', esc(c.name))}${row('Email', `<a href="mailto:${esc(c.email)}?subject=${subject}">${esc(c.email)}</a>`)}${row('WhatsApp / phone', c.phone ? `${esc(c.phone)} · <a href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener noreferrer">Open WhatsApp</a>` : dash)}${row('Company', c.company ? esc(c.company) : dash)}</dl></div>
<div class="sec"><h2>Project</h2><dl>${row('Project type', esc(s.type))}${row('Categories', `<div class="chips">${(r.categories || []).map((x) => `<span class="chip">${esc(x)}</span>`).join('') || dash}</div>`)}${row('Long-form videos', esc(s.longCount))}${row('Short-form videos', esc(s.shortCount))}${row('Proposed budget', `<b>${esc(money(r.budget))} USD</b>`)}${row('Requested timeline', esc(s.deadline))}</dl></div>
<div class="sec"><h2>Details</h2><dl>${row('Description', esc(r.description))}${row('References', r.references ? linkify(r.references) : dash)}${row('Website / social', r.link ? (/^https?:/.test(r.link) ? `<a href="${esc(r.link)}" target="_blank" rel="noopener noreferrer">${esc(r.link)}</a>` : esc(r.link)) : dash)}${row('Additional requirements', r.requirements ? esc(r.requirements) : dash)}</dl></div>
</div>
<div class="side"><div class="card">
<div class="sec"><h2>Status</h2><form method="post" action="/admin/inquiries/${esc(r.ref)}/status" class="btns">${STATUSES.map((st) => `<button type="submit" name="status" value="${st.id}"${st.id === cur ? ' class="cur" disabled' : ''}>${esc(st.label)} ${st.id === cur ? '<span>✓</span>' : ''}</button>`).join('')}</form></div>
<div class="sec"><h2>Reply</h2><a class="act" href="mailto:${esc(c.email)}?subject=${subject}">Reply by email</a>${wa ? `<a class="act ghost" href="https://wa.me/${esc(wa)}" target="_blank" rel="noopener noreferrer">Message on WhatsApp</a>` : ''}</div>
<div class="sec"><h2>History</h2><ul class="hist">${hist}<li>Received · ${esc(when(r.createdAt))}</li></ul></div>
</div></div></div>`)
}

/**
 * Shared gate for every /admin page (proposals and payments): returns a Response to send back
 * (not found / redirect to https / rate limited / password prompt), or null when the request may continue.
 */
export async function adminGate(request, env) {
  // The dashboard does not exist unless a password has been configured.
  if (!env.ADMIN_PASSWORD || !env.INQUIRIES) return new Response('Not found', { status: 404 })
  const url = new URL(request.url)
  // Never accept the password over plain http (local `wrangler dev` tests may opt out with ADMIN_ALLOW_HTTP).
  if (url.protocol === 'http:' && !(env.ADMIN_ALLOW_HTTP === '1' && /^(127\.0\.0\.1|localhost)$/.test(url.hostname))) { url.protocol = 'https:'; return Response.redirect(url.href, 301) }
  // Slow down password guessing: 20 requests a minute per IP, counted before the password is checked.
  if (env.ADMIN_LIMITER) {
    const ip = request.headers.get('CF-Connecting-IP') || 'unknown'
    const { success } = await env.ADMIN_LIMITER.limit({ key: `admin:${ip}` })
    if (!success) return new Response('Too many attempts. Wait a minute and try again.', { status: 429, headers: { 'Retry-After': '60', 'Cache-Control': 'no-store' } })
  }
  if (!(await authorised(request, env))) {
    return new Response('Authentication required', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Custom project proposals", charset="UTF-8"', 'Cache-Control': 'no-store', 'X-Robots-Tag': 'noindex, nofollow' } })
  }
  return null
}

/** Only accept form posts made from the dashboard itself (blocks cross-site submissions). */
export function sameSitePost(request) {
  const site = request.headers.get('Sec-Fetch-Site')
  const origin = request.headers.get('Origin')
  return site ? site === 'same-origin' : origin === new URL(request.url).origin
}

export async function handleAdmin(request, env) {
  const blocked = await adminGate(request, env)
  if (blocked) return blocked
  const url = new URL(request.url)

  const parts = url.pathname.replace(/\/+$/, '').split('/') // ['', 'admin', 'inquiries', ref?, 'status'?]
  if (parts.length <= 2) return Response.redirect(`${url.origin}/admin/inquiries`, 302)
  const ref = parts[3]

  // list
  if (!ref) {
    if (request.method !== 'GET') return new Response('Method not allowed', { status: 405 })
    const rows = await listAll(env)
    if (url.searchParams.get('format') === 'json') {
      const records = (await Promise.all(rows.map((r) => env.INQUIRIES.get(r.key, 'json')))).filter(Boolean)
      return new Response(JSON.stringify(records, null, 2), { headers: { ...SECURITY, 'Content-Type': 'application/json' } })
    }
    const filter = ['all', ...STATUSES.map((s) => s.id)].includes(url.searchParams.get('status')) ? url.searchParams.get('status') : 'all'
    return html(listPage(rows, filter, url))
  }

  if (!/^CP-\d{8}-[0-9A-F]{6}$/.test(ref)) return html(layout('Not found', '<a class="back" href="/admin/inquiries">← All proposals</a><div class="card"><div class="empty">That proposal doesn’t exist.</div></div>'), 404)
  const key = await keyForRef(env, ref)
  const record = key ? await env.INQUIRIES.get(key, 'json') : null
  if (!record) return html(layout('Not found', '<a class="back" href="/admin/inquiries">← All proposals</a><div class="card"><div class="empty">That proposal doesn’t exist (it may have been deleted).</div></div>'), 404)

  // status change (a plain form post from the detail page)
  if (parts[4] === 'status' && request.method === 'POST') {
    // Only accept posts made from this dashboard itself (blocks cross-site form submissions, which a
    // browser would otherwise send with the saved password). Modern browsers say so in Sec-Fetch-Site;
    // older ones are checked by their Origin header.
    const site = request.headers.get('Sec-Fetch-Site')
    const origin = request.headers.get('Origin')
    const sameSite = site ? site === 'same-origin' : origin === url.origin
    if (!sameSite) return new Response('Forbidden', { status: 403 })
    const form = await request.formData().catch(() => null)
    const next = form?.get('status')
    if (!STATUSES.some((s) => s.id === next)) return new Response('Invalid status', { status: 400 })
    if (next !== statusOf(record)) {
      record.status = next
      record.statusHistory = [...(record.statusHistory || []), { status: next, at: new Date().toISOString() }].slice(-50)
      await env.INQUIRIES.put(key, JSON.stringify(record), { metadata: metaFor(record) })
      if (!(await env.INQUIRIES.get(`ref:${ref}`))) await env.INQUIRIES.put(`ref:${ref}`, key)
    }
    return Response.redirect(`${url.origin}/admin/inquiries/${ref}?updated=${encodeURIComponent(next)}`, 303)
  }
  if (parts.length > 4 || request.method !== 'GET') return new Response('Not found', { status: 404 })

  const updated = url.searchParams.get('updated')
  return html(detailPage(record, STATUSES.some((s) => s.id === updated) ? `Status set to ${statusLabel(updated)}.` : ''))
}
