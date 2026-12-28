/**
 * Private payments dashboard (same password as /admin/inquiries).
 *
 * GET  /admin/payments              every checkout, newest first, with its status
 * GET  /admin/payments/<id>         one order: client, project, amounts, PayPal ids, full history
 * POST /admin/payments/quotes       create a payment link for a custom project at an agreed price
 */
import { adminGate, sameSitePost, esc, when, html, CSS } from '../inquiry.js'
import { checkout, formatAmount } from '../../../src/data/checkout.js'
import { listOrders, loadOrder } from './index.js'
import { statusLabel } from './notify.js'

const COLORS = { paid: '#4ade80', pending: '#FFC204', created: '#ffffffa6', abandoned: '#ffffff80', failed: '#f87171', cancelled: '#f87171', refunded: '#7cc4ff', reversed: '#f87171', review: '#fb923c' }
const badge = (s) => `<span class="badge" style="color:${COLORS[s] || '#fff'};border-color:${COLORS[s] || '#fff'}66">${esc(s === 'created' ? 'CHECKOUT OPEN' : statusLabel(s))}</span>`
const money = (a, c) => `${esc(formatAmount(a, c))} <span class="sub">${esc(c)}</span>`

const layout = (title, body, mode) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${esc(title)} · Payments</title><style>${CSS}
input,textarea{font:inherit;width:100%;background:#000;border:1px solid var(--line);border-radius:12px;color:#fff;padding:10px 12px}textarea{min-height:80px}
label{display:block;font-size:12px;color:var(--muted);margin:12px 0 6px}.row{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.go{display:block;width:100%;margin-top:16px;text-align:center;justify-content:center;background:var(--gold);color:#000;font-weight:700;border:0}
.copy{font:12px ui-monospace,monospace;word-break:break-all;background:#000;border:1px dashed #ffc20466;border-radius:10px;padding:10px;margin-top:8px;color:var(--gold)}
.warn{border:1px solid #FFC20466;background:#FFC2040f;color:#FFC204;border-radius:12px;padding:10px 14px;margin-bottom:16px;font-size:14px}
</style></head><body><main class="wrap">
<div class="top"><div class="brand"><div class="dot">▶</div><div><div class="eyebrow">Private dashboard</div><h1>${esc(title)}</h1></div></div>
<div class="note"><a href="/admin/inquiries">Proposals</a> · <a href="/admin/payments">Payments</a></div></div>
${mode !== 'live' ? '<div class="warn">SANDBOX MODE — these are PayPal test payments. No real money moves until PayPal is switched to live.</div>' : ''}${body}</main></body></html>`

async function listPage(env, url, mode) {
  const rows = await listOrders(env)
  const { keys } = await env.INQUIRIES.list({ prefix: 'pq:', limit: 50 })
  const quotes = (await Promise.all(keys.map((k) => env.INQUIRIES.get(k.name, 'json')))).filter(Boolean).sort((a, b) => b.createdAt.localeCompare(a.createdAt))
  const site = (env.PAY_SITE_URL || 'https://sheikhcreative.pages.dev/').split('#')[0]
  const made = url.searchParams.get('quote')
  const paid = rows.filter((r) => r.status === 'paid')
  const total = paid.reduce((s, r) => s + Number(r.amount || 0), 0)

  const table = rows.length ? `<table><thead><tr><th>Order</th><th>Client</th><th>For</th><th>Amount</th><th>Status</th><th>Started</th></tr></thead><tbody>${rows.map((r) => `<tr>
<td><a class="ref" href="/admin/payments/${esc(r.id)}">${esc(r.id)}</a></td><td><div class="name">${esc(r.name)}</div><div class="sub">${esc(r.email)}</div></td>
<td>${esc(r.item)}</td><td class="budget">${money(r.amount, r.currency)}</td><td>${badge(r.status)}</td><td class="sub">${esc(when(r.createdAt))}</td></tr>`).join('')}</tbody></table>`
    : '<div class="empty">No checkouts yet.</div>'

  const quoteRows = quotes.length ? `<table><thead><tr><th>Link</th><th>For</th><th>Amount</th><th>State</th></tr></thead><tbody>${quotes.map((q) => `<tr>
<td><div class="copy">${esc(`${site}#pay/quote/${q.id}`)}</div></td><td>${esc(q.title)}${q.clientEmail ? `<div class="sub">${esc(q.clientEmail)}</div>` : ''}</td>
<td class="budget">${money(q.amount, q.currency)}</td><td>${q.paidBy ? `<a href="/admin/payments/${esc(q.paidBy)}">${badge('paid')}</a>` : q.expiresAt && Date.parse(q.expiresAt) < Date.now() ? '<span class="sub">Expired</span>' : `<span class="sub">Open until ${esc(when(q.expiresAt))}</span>`}</td></tr>`).join('')}</tbody></table>`
    : '<div class="empty">No custom payment links yet.</div>'

  return layout('Payments', `
${made ? `<div class="flash">Payment link created. Send this to your client:<div class="copy">${esc(`${site}#pay/quote/${made}`)}</div></div>` : ''}
<div class="stats" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="stat"><b>${rows.length}</b><span>Checkouts</span></div><div class="stat"><b>${paid.length}</b><span>Paid</span></div><div class="stat"><b>${esc(formatAmount(total))}</b><span>Paid total (${esc(checkout.currency)})</span></div></div>
<div class="card" style="margin-bottom:22px">${table}</div>
<div class="grid"><div class="card"><div class="sec"><h2>Custom payment links</h2>${quoteRows}</div></div>
<form class="card" method="post" action="/admin/payments/quotes"><div class="sec"><h2>New payment link</h2>
<p class="sub">For a custom project whose price you have already agreed with the client. The client cannot change this amount.</p>
<label for="t">Project title (shown to the client)</label><input id="t" name="title" required maxlength="100" placeholder="Custom project — 6 product videos">
<div class="row"><div><label for="a">Amount (${esc(checkout.currency)})</label><input id="a" name="amount" required inputmode="decimal" pattern="^\\d{1,6}(\\.\\d{1,2})?$" placeholder="750"></div>
<div><label for="d">Valid for (days)</label><input id="d" name="days" inputmode="numeric" pattern="^\\d{1,3}$" value="14"></div></div>
<label for="e">Client email (optional — only this email can pay)</label><input id="e" name="clientEmail" type="email" maxlength="120">
<label for="n">Scope summary (optional, shown to the client)</label><textarea id="n" name="description" maxlength="600"></textarea>
<button class="go" type="submit">Create payment link</button></div></form></div>`, mode)
}

function detailPage(o) {
  const row = (k, v) => `<dt>${esc(k)}</dt><dd>${v}</dd>`
  const f = o.fees
  return layout(o.id, `<a class="back" href="/admin/payments">← All payments</a>
<div class="grid"><div class="card">
<div class="sec"><h2>Payment</h2><dl>${row('Status', badge(o.status))}${row('Amount', money(o.item.amount, o.item.currency))}${f?.fee ? row('PayPal fee / net', `${esc(f.fee)} / ${esc(f.net)} ${esc(f.currency)}`) : ''}
${row('For', esc(o.item.name) + (o.item.type === 'quote' ? ` <span class="sub">(custom link ${esc(o.item.id)})</span>` : ''))}${row('Method', esc(o.method || '—'))}${row('Transaction ID', esc(o.txnId || '—'))}${row('PayPal order ID', esc(o.providerRef || '—'))}
${o.refundId ? row('Refund ID', esc(o.refundId)) : ''}${o.payer?.email ? row('PayPal account', esc(`${o.payer.email}${o.payer.country ? ` (${o.payer.country})` : ''}`)) : ''}${row('Mode', o.mode === 'live' ? 'Live' : 'Sandbox (test)')}</dl></div>
<div class="sec"><h2>Client</h2><dl>${row('Name', esc(o.client.name))}${row('Email', `<a href="mailto:${esc(o.client.email)}?subject=${encodeURIComponent(`Your order ${o.id}`)}">${esc(o.client.email)}</a>`)}${row('Company', esc(o.client.company || '—'))}${row('Country (from IP)', esc(o.country || '—'))}</dl></div>
<div class="sec"><h2>Project</h2><dl>${row('Description', esc(o.project.details))}${row('Links', esc(o.project.links || '—'))}</dl></div>
</div><div class="card side"><div class="sec"><h2>History</h2><ul class="hist">${(o.history || []).map((h) => `<li><b>${esc(h.status === 'created' ? 'Checkout opened' : statusLabel(h.status))}</b> · ${esc(when(h.at))}<br><span>${esc(h.source || '')}${h.note ? ` — ${esc(h.note)}` : ''}</span></li>`).join('')}</ul></div></div></div>`, o.mode)
}

export async function handlePaymentsAdmin(request, env, mode) {
  const blocked = await adminGate(request, env)
  if (blocked) return blocked
  const url = new URL(request.url)
  const parts = url.pathname.replace(/\/+$/, '').split('/') // ['', 'admin', 'payments', id?]
  const id = parts[3]

  if (id === 'quotes' && request.method === 'POST') {
    if (!sameSitePost(request)) return new Response('Forbidden', { status: 403 })
    const form = await request.formData().catch(() => null)
    const title = String(form?.get('title') || '').trim().slice(0, 100)
    const amountRaw = String(form?.get('amount') || '').trim()
    const days = Math.min(365, Math.max(1, parseInt(String(form?.get('days') || '14'), 10) || 14))
    const clientEmail = String(form?.get('clientEmail') || '').trim().toLowerCase().slice(0, 120)
    const description = String(form?.get('description') || '').trim().slice(0, 600)
    if (!title || !/^\d{1,6}(\.\d{1,2})?$/.test(amountRaw) || Number(amountRaw) < 1) return html(layout('Invalid link', '<a class="back" href="/admin/payments">← Back</a><div class="card"><div class="empty">Enter a title and an amount of at least 1.</div></div>', mode), 400)
    if (clientEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clientEmail)) return html(layout('Invalid link', '<a class="back" href="/admin/payments">← Back</a><div class="card"><div class="empty">That client email is not valid.</div></div>', mode), 400)
    const qid = `Q-${Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => b.toString(16).padStart(2, '0')).join('').toUpperCase()}`
    const now = Date.now()
    const quote = { id: qid, title, amount: Number(amountRaw).toFixed(2), currency: checkout.currency, clientEmail, description, createdAt: new Date(now).toISOString(), expiresAt: new Date(now + days * 86400000).toISOString() }
    await env.INQUIRIES.put(`pq:${qid}`, JSON.stringify(quote), { expirationTtl: (days + 400) * 86400 })
    return Response.redirect(`${url.origin}/admin/payments?quote=${qid}`, 303)
  }
  if (request.method !== 'GET' || parts.length > 4) return new Response('Not found', { status: 404 })
  if (!id) return html(await listPage(env, url, mode))
  const o = await loadOrder(env, id)
  if (!o) return html(layout('Not found', '<a class="back" href="/admin/payments">← All payments</a><div class="card"><div class="empty">That order doesn’t exist.</div></div>', mode), 404)
  return html(detailPage(o))
}
