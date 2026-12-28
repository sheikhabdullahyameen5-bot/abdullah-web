// Local stand-in for PayPal REST (Orders v2, captures, webhook verification) and Resend.
const http = require('http')
const { URL } = require('url')
const PORT = 8790
const ID = 'test-client', SECRET = 'test-secret'
const orders = new Map(), captures = new Map(), idem = new Map()
const mails = []
let failMailsLeft = 0
let n = 0
const send = (res, code, body, type = 'application/json') => { res.writeHead(code, { 'Content-Type': type }); res.end(type === 'application/json' ? JSON.stringify(body) : body) }
const err422 = (issue) => ({ name: 'UNPROCESSABLE_ENTITY', details: [{ issue }] })

function captureBody(o) {
  const c = captures.get(o.captureId)
  return { id: o.id, status: o.status, payment_source: o.source, payer: { email_address: 'buyer@example.com', payer_id: 'PAYER1' },
    purchase_units: [{ reference_id: o.custom_id, custom_id: o.custom_id, payee: { email_address: o.payee }, payments: c ? { captures: [c] } : undefined }] }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://127.0.0.1:${PORT}`)
  let raw = ''
  for await (const ch of req) raw += ch
  const body = raw && req.headers['content-type']?.includes('json') ? JSON.parse(raw) : null
  const p = url.pathname

  if (p === '/emails' && req.method === 'POST') {
    if (failMailsLeft > 0) { failMailsLeft--; return send(res, 500, { error: 'boom' }) }
    mails.push({ ...body, auth: req.headers.authorization }); return send(res, 200, { id: `m${mails.length}` })
  }
  if (p === '/__mails') return send(res, 200, mails)
  if (p === '/__failmails') { failMailsLeft = Number(url.searchParams.get('n')) || 1; return send(res, 200, { ok: true }) }
  if (p === '/__order') return send(res, 200, orders.get(url.searchParams.get('id')) || null)
  if (p === '/__set') { const o = orders.get(url.searchParams.get('id')); Object.assign(o, JSON.parse(url.searchParams.get('v'))); return send(res, 200, o) }

  if (p === '/v1/oauth2/token') {
    const ok = req.headers.authorization === `Basic ${Buffer.from(`${ID}:${SECRET}`).toString('base64')}`
    return ok ? send(res, 200, { access_token: 'mock-token', expires_in: 3600 }) : send(res, 401, { error: 'invalid_client' })
  }
  if (p.startsWith('/v1/') || p.startsWith('/v2/')) { if (req.headers.authorization !== 'Bearer mock-token') return send(res, 401, { name: 'AUTHENTICATION_FAILURE' }) }

  const rid = req.headers['paypal-request-id']
  if (rid && idem.has(rid)) { const [c, b] = idem.get(rid); return send(res, c, b) }
  const reply = (c, b) => { if (rid) idem.set(rid, [c, b]); send(res, c, b) }

  if (p === '/v2/checkout/orders' && req.method === 'POST') {
    const pu = body.purchase_units[0]
    const id = `PPORD${++n}`
    const ctx = body.payment_source.paypal.experience_context
    orders.set(id, { id, status: 'PAYER_ACTION_REQUIRED', amount: pu.amount, custom_id: pu.custom_id, return_url: ctx.return_url, cancel_url: ctx.cancel_url, brand: ctx.brand_name, payee: 'merchant@sandbox.test', scenario: 'ok', source: { paypal: { email_address: 'buyer@example.com', name: { given_name: 'Test', surname: 'Buyer' }, address: { country_code: 'US' } } } })
    return reply(201, { id, status: 'PAYER_ACTION_REQUIRED', links: [{ rel: 'self', href: `x/${id}` }, { rel: 'payer-action', href: `http://127.0.0.1:${PORT}/checkoutnow?token=${id}` }] })
  }
  if (p === '/checkoutnow') {
    const o = orders.get(url.searchParams.get('token'))
    if (url.searchParams.get('act')) {
      const act = url.searchParams.get('act')
      if (act === 'cancel') { res.writeHead(302, { Location: `${o.cancel_url}&token=${o.id}` }); return res.end() }
      o.status = 'APPROVED'; o.scenario = act
      if (act === 'card') o.source = { card: { brand: 'VISA', last_digits: '4242', name: 'Test Buyer' } }
      if (act === 'closetab') return send(res, 200, '<p>approved, tab closed</p>', 'text/html')
      res.writeHead(302, { Location: `${o.return_url}&token=${o.id}&PayerID=PAYER1` }); return res.end()
    }
    return send(res, 200, `<!doctype html><meta name=viewport content="width=device-width"><title>Mock PayPal</title><h1>Mock PayPal checkout</h1><p id=amt>${o.amount.value} ${o.amount.currency_code}</p><p>${o.brand}</p>
${['ok', 'card', 'decline', 'pending', 'mismatch', 'otherpayee', 'closetab', 'cancel'].map((a) => `<p><a id="${a}" href="/checkoutnow?token=${o.id}&act=${a}">${a}</a></p>`).join('')}`, 'text/html')
  }
  let m = p.match(/^\/v2\/checkout\/orders\/([^/]+)\/capture$/)
  if (m && req.method === 'POST') {
    const o = orders.get(m[1])
    if (!o) return reply(404, { name: 'RESOURCE_NOT_FOUND' })
    if (o.status === 'COMPLETED') return reply(422, err422('ORDER_ALREADY_CAPTURED'))
    if (o.status !== 'APPROVED') return reply(422, err422('ORDER_NOT_APPROVED'))
    if (o.scenario === 'decline') return reply(422, err422('INSTRUMENT_DECLINED'))
    const value = o.scenario === 'mismatch' ? '1.00' : o.amount.value
    if (o.scenario === 'otherpayee') o.payee = 'someone-else@sandbox.test'
    const cid = `CAP${n}${Math.random().toString(16).slice(2, 6).toUpperCase()}`
    const st = o.scenario === 'pending' ? 'PENDING' : 'COMPLETED'
    captures.set(cid, { id: cid, status: st, ...(st === 'PENDING' ? { status_details: { reason: 'ECHECK' } } : {}), amount: { currency_code: o.amount.currency_code, value }, custom_id: o.custom_id, invoice_id: o.custom_id, payee: { email_address: o.payee },
      seller_receivable_breakdown: { gross_amount: { currency_code: 'USD', value }, paypal_fee: { currency_code: 'USD', value: (value * 0.0349 + 0.49).toFixed(2) }, net_amount: { currency_code: 'USD', value: (value - (value * 0.0349 + 0.49)).toFixed(2) } },
      supplementary_data: { related_ids: { order_id: o.id } } })
    o.captureId = cid; o.status = 'COMPLETED'
    return reply(201, captureBody(o))
  }
  m = p.match(/^\/v2\/checkout\/orders\/([^/]+)$/)
  if (m && req.method === 'GET') { const o = orders.get(m[1]); return o ? send(res, 200, o.status === 'COMPLETED' ? captureBody(o) : { id: o.id, status: o.status, purchase_units: [{ custom_id: o.custom_id }] }) : send(res, 404, { name: 'RESOURCE_NOT_FOUND' }) }
  m = p.match(/^\/v2\/payments\/captures\/([^/]+)$/)
  if (m && req.method === 'GET') { const c = captures.get(m[1]); return c ? send(res, 200, c) : send(res, 404, {}) }
  if (p === '/v1/notifications/verify-webhook-signature' && req.method === 'POST') {
    // must be the raw event spliced in unchanged, signed "valid", for the configured webhook id
    const ok = body.transmission_sig === 'valid' && body.webhook_id === 'WH-TEST' && body.cert_url.startsWith('https://api.sandbox.paypal.com/') && typeof body.webhook_event === 'object'
    return send(res, 200, { verification_status: ok ? 'SUCCESS' : 'FAILURE' })
  }
  if (p === '/__complete') { // PayPal clears a held (pending) capture
    const c = captures.get(url.searchParams.get('cap')); c.status = 'COMPLETED'; delete c.status_details; return send(res, 200, c)
  }
  send(res, 404, { name: 'NOT_FOUND', path: p })
})
server.listen(PORT, '127.0.0.1', () => console.log('mock on', PORT))
