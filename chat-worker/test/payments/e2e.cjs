const { chromium, devices } = require('playwright')
const W = 'http://127.0.0.1:8787', M = 'http://127.0.0.1:8790', SITE = 'http://127.0.0.1:4173/'
const out = []
const RUN = Date.now()
const check = (name, ok, extra = '') => { out.push(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra ? ` — ${extra}` : ''}`); if (!ok) process.exitCode = 1 }
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const j = (r) => r.json()
const mails = () => fetch(`${M}/__mails`).then(j)
const status = (id) => fetch(`${W}/pay/status/${id}`, { headers: { Origin: 'http://127.0.0.1:4173' } }).then(j)
const auth = { Authorization: `Basic ${Buffer.from('admin:adminpass').toString('base64')}` }
let evt = 0
const hook = (event, sig = 'valid') => fetch(`${W}/pay/webhook/paypal`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'paypal-transmission-id': `T${++evt}`, 'paypal-transmission-time': new Date().toISOString(), 'paypal-transmission-sig': sig, 'paypal-cert-url': 'https://api.sandbox.paypal.com/v1/notifications/certs/CERT-1', 'paypal-auth-algo': 'SHA256withRSA' }, body: JSON.stringify(event) })
const create1 = (body) => fetch(`${W}/pay/create`, { method: 'POST', headers: { 'Content-Type': 'application/json', Origin: 'http://127.0.0.1:4173' }, body: JSON.stringify({ client: { name: 'Api Client', email: 'api@client.test' }, project: { details: 'Ten short product videos for launch week.' }, page: SITE, ...body }) })
const create = async (body) => { for (;;) { const r = await create1(body); if (r.status !== 429) return r; await sleep(10000) } }
const mailsFor = async (id) => (await mails()).filter((m) => m.subject.includes(id))

async function uiPay(browser, ctxOpts, pkgIndex, act, label) {
  const ctx = await browser.newContext(ctxOpts)
  const page = await ctx.newPage()
  const errs = []
  page.on('pageerror', (e) => errs.push(e.message))
  await page.addInitScript(() => sessionStorage.setItem('intro-seen', '1'))
  await page.goto(SITE, { waitUntil: 'load' })
  const links = page.getByRole('button', { name: /Or pay now securely/ })
  await links.first().waitFor({ timeout: 15000 })
  const count = await links.count()
  await links.nth(pkgIndex).scrollIntoViewIfNeeded()
  await links.nth(pkgIndex).click()
  const dlg = page.getByRole('dialog')
  await dlg.waitFor()
  const total = await dlg.locator('aside').innerText()
  await page.screenshot({ path: `${process.env.SHOTS || require('os').tmpdir()}/shot-${label}-form.png` })
  // empty submit shows field errors and stays put
  await page.getByRole('button', { name: /securely$/ }).click()
  const errCount = await dlg.getByRole('alert').count()
  await page.fill('#co-name', 'Jane Client')
  await page.fill('#co-email', 'jane@client.test')
  await page.fill('#co-company', 'Acme')
  await page.fill('#co-details', 'Two launch videos for our SaaS product, 60–90 seconds each.')
  await page.fill('#co-links', 'https://drive.example/footage')
  await Promise.all([page.waitForURL(/checkoutnow/), page.getByRole('button', { name: /securely$/ }).click()])
  const amt = await page.locator('#amt').innerText()
  await Promise.all([page.waitForURL(/#payment\//, { timeout: 15000 }), page.click(`#${act}`)])
  const id = page.url().split('#payment/')[1]
  await page.getByRole('dialog').getByRole('heading').filter({ hasNotText: 'Checking' }).waitFor({ timeout: 15000 })
  await sleep(500)
  const heading = await page.locator('#co-title').innerText()
  await page.screenshot({ path: `${process.env.SHOTS || require('os').tmpdir()}/shot-${label}-result.png` })
  const scrollW = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
  await ctx.close()
  return { id, heading, total, amt, errCount, count, errs, scrollW }
}

;(async () => {
  const browser = await chromium.launch()
  // 1. success via PayPal, desktop
  let r = await uiPay(browser, { viewport: { width: 1440, height: 900 } }, 0, 'ok', 'paid-desktop')
  check('pay buttons shown on preview build (pilot + 3 plans)', r.count === 4, `count ${r.count}`)
  check('form shows fixed $500 price', /\$500/.test(r.total), r.total.replace(/\n/g, ' | ').slice(0, 90))
  check('empty submit shows field errors', r.errCount >= 3, `${r.errCount} alerts`)
  check('PayPal receives 500.00 USD', r.amt === '500.00 USD', r.amt)
  let s = await status(r.id)
  check('success: order PAID', s.status === 'paid' && r.heading === 'Payment received', `${s.status} / ${r.heading}`)
  await sleep(800)
  let m = await mailsFor(r.id)
  check('success: one PAID email to Abdullah', m.length === 1 && /\[PAID\]/.test(m[0].subject) && m[0].to[0] === 'sheikhabdullahyameen5@gmail.com', m.map((x) => x.subject).join(' || '))
  const body = m[0]?.text || ''
  const need = ['Client name: Jane Client', 'Client email: jane@client.test', 'Selected package: Paid Pilot', 'Amount: $500 USD', 'Payment method: PayPal', 'Transaction ID: CAP', 'Payment status: PAID', 'Two launch videos', 'https://drive.example/footage', 'Checkout started:', 'PayPal fee:']
  check('PAID email has every required detail', need.every((x) => body.includes(x)), need.filter((x) => !body.includes(x)).join(', ') || 'all present')
  check('PAID email reply-to is the client', m[0]?.reply_to === 'jane@client.test')
  check('no page errors (desktop)', r.errs.length === 0, r.errs.join('; '))
  const paidId = r.id

  // duplicate return (client refreshes / opens the return link again)
  const ord = await fetch(`${M}/__order?id=${(await (await fetch(`${W}/admin/payments/${paidId}`, { headers: auth })).text()).match(/PPORD\d+/)[0]}`).then(j)
  await fetch(`${W}/pay/return/paypal?o=${paidId}&token=${ord.id}&PayerID=X`, { redirect: 'manual' })
  await sleep(500)
  check('duplicate return: still one email', (await mailsFor(paidId)).length === 1)

  // duplicate webhook for the same capture, then the exact same event again
  const capEvt = { id: 'WH-EVT-1-' + RUN, event_type: 'PAYMENT.CAPTURE.COMPLETED', resource: { id: ord.captureId, custom_id: paidId, supplementary_data: { related_ids: { order_id: ord.id } } } }
  let w1 = await hook(capEvt), w2 = await hook(capEvt)
  await sleep(500)
  check('duplicate webhooks: 200, ignored, no extra email', w1.status === 200 && w2.status === 200 && (await w2.text()).includes('Duplicate') && (await mailsFor(paidId)).length === 1)

  // forged webhook
  const forged = await hook({ id: 'WH-EVT-FORGED-' + RUN, event_type: 'PAYMENT.CAPTURE.REFUNDED', resource: { id: 'R1', custom_id: paidId, amount: { value: '500.00', currency_code: 'USD' } } }, 'forged')
  check('forged webhook rejected, order unchanged', forged.status === 400 && (await status(paidId)).status === 'paid')
  const nohead = await fetch(`${W}/pay/webhook/paypal`, { method: 'POST', body: JSON.stringify(capEvt) })
  check('webhook without signature headers rejected', nohead.status === 400)

  // 2. card, mobile (iPhone 13)
  r = await uiPay(browser, devices['iPhone 13'], 2, 'card', 'paid-iphone')
  s = await status(r.id)
  check('mobile: Core plan $2,000 paid by card', s.status === 'paid' && r.amt === '2000.00 USD' && /Visa •••• 4242/.test(s.method), `${s.status} ${r.amt} ${s.method}`)
  check('mobile: no horizontal overflow / page errors', r.scrollW <= 0 && r.errs.length === 0, `overflow ${r.scrollW}, errs ${r.errs.length}`)

  // 3. declined
  r = await uiPay(browser, { viewport: { width: 1280, height: 800 } }, 1, 'decline', 'failed')
  s = await status(r.id); await sleep(500); m = await mailsFor(r.id)
  check('declined: FAILED + result screen + email', s.status === 'failed' && /didn’t go through/.test(r.heading) && m.length === 1 && /\[FAILED\]/.test(m[0].subject), `${s.status} / ${r.heading} / ${m.map((x) => x.subject).join('|')}`)

  // 4. cancelled
  r = await uiPay(browser, { viewport: { width: 1280, height: 800 } }, 0, 'cancel', 'cancelled')
  s = await status(r.id); await sleep(500); m = await mailsFor(r.id)
  check('cancelled: CANCELLED + result screen + email', s.status === 'cancelled' && /cancelled/i.test(r.heading) && m.length === 1 && /\[CANCELLED\]/.test(m[0].subject), `${s.status} / ${r.heading}`)

  // 5. pending -> PayPal clears it -> webhook -> paid
  r = await uiPay(browser, { viewport: { width: 1280, height: 800 } }, 0, 'pending', 'pending')
  s = await status(r.id); await sleep(500)
  check('pending: PENDING + email', s.status === 'pending' && /\[PENDING\]/.test((await mailsFor(r.id))[0]?.subject || ''), `${s.status} / ${r.heading}`)
  const pend = await fetch(`${M}/__order?id=${(await (await fetch(`${W}/admin/payments/${r.id}`, { headers: auth })).text()).match(/PPORD\d+/)[0]}`).then(j)
  await fetch(`${M}/__complete?cap=${pend.captureId}`)
  await hook({ id: 'WH-EVT-PEND-DONE-' + RUN, event_type: 'PAYMENT.CAPTURE.COMPLETED', resource: { id: pend.captureId, custom_id: r.id } })
  await sleep(700)
  m = await mailsFor(r.id)
  check('pending -> verified webhook -> PAID (+1 email)', (await status(r.id)).status === 'paid' && m.length === 2 && /\[PAID\]/.test(m[1].subject))

  // 6. amount mismatch / wrong receiving account never become PAID
  r = await uiPay(browser, { viewport: { width: 1280, height: 800 } }, 0, 'mismatch', 'mismatch')
  check('amount mismatch: NEEDS REVIEW, not paid', (await status(r.id)).status === 'review')
  await sleep(61000)
  r = await uiPay(browser, { viewport: { width: 1280, height: 800 } }, 0, 'otherpayee', 'payee')
  check('different receiving account: NEEDS REVIEW, not paid', (await status(r.id)).status === 'review')

  // 7. price tampering + validation
  let c = await create({ item: { type: 'package', id: 'pilot' }, amount: '1.00', price: 1, requestId: 'tamper-1' }).then(j)
  const tamperOrder = await fetch(`${M}/__order?id=${c.redirectUrl.split('token=')[1]}`).then(j)
  check('price tampering ignored: PayPal asked for 500.00', tamperOrder.amount.value === '500.00')
  const again = await create({ item: { type: 'package', id: 'pilot' }, requestId: 'tamper-1' }).then(j)
  check('double submit reuses the same checkout', again.id === c.id && again.duplicate === true)
  check('unknown package rejected', (await create({ item: { type: 'package', id: 'free' } })).status === 400)
  check('bad email rejected', (await create({ item: { type: 'package', id: 'pilot' }, client: { name: 'X Y', email: 'nope' } })).status === 400)
  check('foreign origin rejected', (await fetch(`${W}/pay/create`, { method: 'POST', headers: { Origin: 'https://evil.example', 'Content-Type': 'application/json' }, body: '{}' })).status === 403)
  const st = await status(c.id)
  check('status endpoint exposes no personal data', !JSON.stringify(st).includes('api@client.test') && !JSON.stringify(st).includes('Api Client'))

  // 8. client approves then closes the tab: webhook captures it server-side
  c = await create({ item: { type: 'package', id: 'starter' } }).then(j)
  const tok = c.redirectUrl.split('token=')[1]
  await fetch(`${M}/checkoutnow?token=${tok}&act=closetab`)
  await hook({ id: 'WH-EVT-APPROVED-' + RUN, event_type: 'CHECKOUT.ORDER.APPROVED', resource: { id: tok, purchase_units: [{ custom_id: c.id }] } })
  await sleep(700)
  check('approved + tab closed -> webhook captures -> PAID', (await status(c.id)).status === 'paid' && (await mailsFor(c.id)).length === 1)

  // 9. abandoned checkout + email retry, via the hourly job
  const ab = await create({ item: { type: 'package', id: 'growth' } }).then(j)
  await fetch(`${M}/__failmails?n=1`)
  const failNow = await create({ item: { type: 'package', id: 'pilot' } }).then(j)
  const tok2 = failNow.redirectUrl.split('token=')[1]
  await fetch(`${M}/checkoutnow?token=${tok2}&act=decline`, { redirect: 'manual' })
  await fetch(`${W}/pay/return/paypal?o=${failNow.id}&token=${tok2}`, { redirect: 'manual' })
  await sleep(600)
  check('email failure keeps it queued (no email yet)', (await mailsFor(failNow.id)).length === 0 && (await status(failNow.id)).status === 'failed')
  await sleep(61_000)
  await fetch(`${W}/__scheduled?cron=17+*+*+*+*`)
  await sleep(2500)
  m = await mailsFor(ab.id)
  check('hourly job: unfinished checkout -> NOT COMPLETED + email', (await status(ab.id)).status === 'abandoned' && /\[NOT COMPLETED\]/.test(m[0]?.subject || ''), `${(await status(ab.id)).status}`)
  check('hourly job: retried the failed email', (await mailsFor(failNow.id)).length === 1)

  // 10. custom quote link made in the dashboard
  const qres = await fetch(`${W}/admin/payments/quotes`, { method: 'POST', redirect: 'manual', headers: { ...auth, 'Sec-Fetch-Site': 'same-origin', 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'title=Custom+project+%E2%80%94+6+reels&amount=750&days=7&clientEmail=jane%40client.test&description=Six+edited+reels' })
  const qid = (qres.headers.get('location') || '').split('quote=')[1]
  check('dashboard creates a payment link', qres.status === 303 && /^Q-/.test(qid || ''))
  const csrf = await fetch(`${W}/admin/payments/quotes`, { method: 'POST', headers: { ...auth, 'Sec-Fetch-Site': 'cross-site', 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'title=x&amount=1' })
  check('cross-site form post to dashboard blocked', csrf.status === 403)
  check('dashboard needs the password', (await fetch(`${W}/admin/payments`)).status === 401)
  await sleep(61000)
  const qctx = await browser.newContext({ viewport: { width: 1280, height: 800 } })
  const qp = await qctx.newPage()
  await qp.addInitScript(() => sessionStorage.setItem('intro-seen', '1'))
  await qp.goto(`${SITE}#pay/quote/${qid}`)
  await qp.getByRole('dialog').locator('aside').waitFor()
  const qtotal = await qp.getByRole('dialog').locator('aside').innerText()
  await qp.screenshot({ path: `${process.env.SHOTS || require('os').tmpdir()}/shot-quote-form.png` })
  await qp.fill('#co-name', 'Jane Client'); await qp.fill('#co-email', 'other@client.test'); await qp.fill('#co-details', 'The six reels we agreed by email.')
  await qp.getByRole('button', { name: /securely$/ }).click()
  await qp.getByText('Use the email address the payment link was sent to.').waitFor()
  check('quote link locked to the client email', true)
  await qp.fill('#co-email', 'jane@client.test')
  await Promise.all([qp.waitForURL(/checkoutnow/), qp.getByRole('button', { name: /securely$/ }).click()])
  const qamt = await qp.locator('#amt').innerText()
  await Promise.all([qp.waitForURL(/#payment\//), qp.click('#ok')])
  const qorder = qp.url().split('#payment/')[1]
  await sleep(1500)
  check('quote: shows $750, PayPal charged 750.00, PAID', /\$750/.test(qtotal) && qamt === '750.00 USD' && (await status(qorder)).status === 'paid', `${qamt}`)
  const reuse = await create({ item: { type: 'quote', id: qid }, client: { name: 'Jane Client', email: 'jane@client.test' } })
  check('paid quote link cannot be paid twice', reuse.status === 409)
  await qctx.close()

  // 11. dashboard pages render
  const list = await (await fetch(`${W}/admin/payments`, { headers: auth })).text()
  const detail = await (await fetch(`${W}/admin/payments/${paidId}`, { headers: auth })).text()
  check('dashboard lists orders and shows detail', list.includes(paidId) && list.includes('SANDBOX MODE') && detail.includes('Jane Client') && detail.includes('Two launch videos'))
  const old = await fetch(`${W}/admin/inquiries`, { headers: auth })
  check('existing proposals dashboard still works', old.status === 200)

  await browser.close()
  console.log(out.join('\n'))
  console.log(`\n${out.filter((x) => x.startsWith('PASS')).length}/${out.length} passed`)
})().catch((e) => { console.log(out.join('\n')); console.error('CRASH', e); process.exit(1) })
