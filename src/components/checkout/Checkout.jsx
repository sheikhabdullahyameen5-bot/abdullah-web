import { useEffect, useMemo, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { checkout as cat, findPackage, formatAmount } from '../../data/checkout.js'
import { contact as studio } from '../../data/brand.js'
import { createCheckout, fetchOrderStatus, fetchQuote, newRequestId, payConfig } from '../../lib/checkout.js'
import { useReducedMotion } from '../../lib/hooks.js'
import { ShinyButton } from '../ui/Buttons.jsx'
import Icon from '../ui/Icon.jsx'

/**
 * Secure checkout. "form": the client confirms what they are buying and adds their details, then is
 * sent to PayPal's hosted page (PayPal balance or a Visa / Mastercard / Amex card as a guest).
 * "result": shown when PayPal sends them back; the status comes from the server, never from the URL.
 */
const L = cat.limits
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const METHODS = ['PayPal', 'Visa', 'Mastercard', 'Amex']

const Lock = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><rect x="4" y="10.5" width="16" height="10.5" rx="2.5" /><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" /></svg>
)

function Field({ id, label, required, optional, error, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-xs font-medium text-white/60">{label}{required && <span className="text-gold"> *</span>}{optional && <span className="text-white/35"> (optional)</span>}</label>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-white/35">{hint}</p>}
      {error && <p id={`${id}-err`} className="mt-1.5 text-xs text-red-400" role="alert">{error}</p>}
    </div>
  )
}

function Shell({ onClose, title, eyebrow, children, footer, headingRef }) {
  const reduce = useReducedMotion()
  const dialogRef = useRef(null)
  useEffect(() => {
    const root = document.documentElement
    const prev = root.style.overflow
    const lockedHere = prev !== 'hidden'
    if (lockedHere) { root.style.overflow = 'hidden'; window.__lenis?.stop() }
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose() }
      if (e.key !== 'Tab' || !dialogRef.current) return
      const f = [...dialogRef.current.querySelectorAll('button:not([disabled]),input:not([disabled]):not([tabindex="-1"]),textarea,a[href]')].filter((el) => el.offsetParent !== null)
      if (!f.length) return
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus() }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus() }
    }
    window.addEventListener('keydown', onKey, true)
    headingRef.current?.focus({ preventScroll: true })
    return () => { window.removeEventListener('keydown', onKey, true); if (lockedHere) { root.style.overflow = prev; window.__lenis?.start() } }
  }, [onClose, headingRef])

  return (
    <motion.div className="fixed inset-0 z-[96] flex items-stretch justify-center bg-black/80 backdrop-blur-xl sm:items-center sm:p-6"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <motion.div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="co-title"
        initial={reduce ? false : { y: 30, scale: 0.97, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 20, scale: 0.98, opacity: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#070707] sm:h-auto sm:max-h-[min(860px,calc(100svh-3rem))] sm:max-w-4xl sm:rounded-[32px] sm:border sm:border-white/10 sm:bg-[#0a0a0a] sm:shadow-[0_50px_120px_-30px_rgba(0,0,0,.95),0_0_0_1px_rgba(255,194,4,.06),0_0_120px_-50px_rgba(255,194,4,.5)]">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden"><div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-gold/10 blur-3xl" /></div>
        <header className="relative border-b border-white/[0.07] px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-8 sm:pt-6">
          <div className="flex items-start gap-4">
            <div className="min-w-0 flex-1">
              <p className="eyebrow flex items-center gap-2 !text-[10px]"><Lock className="h-3 w-3" />{eyebrow}</p>
              <h2 id="co-title" ref={headingRef} tabIndex={-1} className="mt-2 font-display text-2xl font-semibold tracking-tight outline-none sm:text-3xl">{title}</h2>
            </div>
            <button type="button" onClick={onClose} aria-label="Close checkout"
              className="focus-ring grid h-10 w-10 flex-none place-items-center rounded-full border border-white/10 text-white/60 transition hover:border-gold/60 hover:text-gold">
              <Icon name="close" className="h-4 w-4" />
            </button>
          </div>
        </header>
        <div data-lenis-prevent className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
        {footer && <footer className="relative border-t border-white/[0.07] bg-[#070707]/95 px-5 pb-[max(0.9rem,env(safe-area-inset-bottom))] pt-3 sm:bg-transparent sm:px-8 sm:py-4">{footer}</footer>}
      </motion.div>
    </motion.div>
  )
}

const SandboxNote = ({ mode }) => mode && mode !== 'live' ? (
  <p className="mb-5 rounded-2xl border border-gold/40 bg-gold/[0.08] px-4 py-3 text-sm text-gold" role="note">
    <strong className="font-semibold">Test mode.</strong> This checkout uses PayPal’s sandbox — no real money is charged. Use a PayPal sandbox test account or test card.
  </p>
) : null

function Methods() {
  return (
    <div className="flex flex-wrap gap-1.5" aria-label="Accepted payment methods">
      {METHODS.map((m) => <span key={m} className="rounded-md border border-white/15 bg-white/[0.04] px-2 py-1 text-[11px] font-semibold tracking-wide text-white/75">{m}</span>)}
    </div>
  )
}

// ---------- form ----------

function CheckoutForm({ item, onClose }) {
  const headingRef = useRef(null)
  const [cfg, setCfg] = useState(undefined)
  const [quote, setQuote] = useState(item.type === 'quote' ? undefined : null)
  const [d, setD] = useState({ name: '', email: '', company: '', details: '', links: '' })
  const [errors, setErrors] = useState({})
  const [state, setState] = useState({ status: 'idle', message: '' })
  const requestId = useMemo(() => newRequestId(), [])

  useEffect(() => { payConfig().then((c) => setCfg(c || null)) }, [])
  useEffect(() => {
    if (item.type !== 'quote') return
    fetchQuote(item.id).then((r) => setQuote(r.ok ? r : { error: r.message || 'This payment link is not valid.' }))
  }, [item])

  const pkg = item.type === 'package' ? findPackage(item.id) : null
  const product = pkg
    ? { name: pkg.name, amount: pkg.amount, currency: cat.currency, billing: pkg.billing, summary: pkg.summary }
    : quote && !quote.error ? { name: quote.title, amount: quote.amount, currency: quote.currency, billing: 'one-time', summary: quote.description } : null
  const blocked = (item.type === 'quote' && (quote === undefined || quote?.error || quote?.paid || quote?.expired)) || (!pkg && item.type === 'package')
  const unavailable = cfg === null || cfg?.configured === false
  const set = (patch) => { setD((x) => ({ ...x, ...patch })); setErrors((e) => { const n = { ...e }; Object.keys(patch).forEach((k) => delete n[k]); return n }) }

  const validate = () => {
    const e = {}
    if (d.name.trim().length < 2) e.name = 'Please enter your full name.'
    if (!EMAIL.test(d.email.trim())) e.email = 'Please enter a valid email address.'
    if (d.details.trim().length < 10) e.details = 'Please describe your project in a sentence or two.'
    return e
  }
  const submit = async (ev) => {
    ev?.preventDefault()
    const e = validate()
    setErrors(e)
    if (Object.keys(e).length) { document.getElementById(`co-${Object.keys(e)[0]}`)?.focus(); return }
    setState({ status: 'sending', message: '' })
    const hp = document.getElementById('co-website2')?.value || ''
    const r = await createCheckout({ requestId, item: { type: item.type, id: item.id }, client: { name: d.name, email: d.email, company: d.company }, project: { details: d.details, links: d.links }, website2: hp })
    if (r.ok && r.redirectUrl) { setState({ status: 'redirecting', message: '' }); window.location.assign(r.redirectUrl); return }
    setErrors(r.fields || {})
    setState({ status: 'error', message: r.message })
  }

  const busy = state.status === 'sending' || state.status === 'redirecting'
  const fieldCls = (k) => `field ${errors[k] ? '!border-red-400/70' : ''}`
  const aria = (k) => ({ id: `co-${k}`, name: k, 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `co-${k}-err` : undefined })

  let body
  if (item.type === 'quote' && quote === undefined) body = <p className="px-6 py-16 text-center text-white/55" role="status">Loading your payment link…</p>
  else if (blocked) {
    const msg = quote?.paid ? 'This payment link has already been paid. Thank you!' : quote?.expired ? 'This payment link has expired. Please get in touch and we’ll send you a new one.' : quote?.error || 'This item isn’t available for online payment.'
    body = <div className="px-6 py-16 text-center"><p className="text-white/70">{msg}</p><div className="mt-8 flex justify-center"><ShinyButton cta={{ href: '#contact' }} onClick={onClose}>Contact us</ShinyButton></div></div>
  } else if (unavailable) {
    body = <div className="px-6 py-16 text-center"><p className="text-white/70">Online payment isn’t available right now. Send us a message and we’ll email you a secure payment link.</p><div className="mt-8 flex justify-center"><ShinyButton cta={{ href: '#contact' }} onClick={onClose}>Contact us</ShinyButton></div></div>
  } else {
    body = (
      <form id="co-form" onSubmit={submit} noValidate className="grid gap-8 px-5 py-6 sm:px-8 sm:py-8 md:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0 space-y-5 md:order-1">
          <SandboxNote mode={cfg?.mode} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="co-name" label="Full name" required error={errors.name}>
              <input {...aria('name')} maxLength={L.name} value={d.name} onChange={(e) => set({ name: e.target.value })} autoComplete="name" placeholder="Your name" className={fieldCls('name')} />
            </Field>
            <Field id="co-email" label="Email address" required error={errors.email} hint="Your PayPal receipt and project updates go here.">
              <input {...aria('email')} type="email" maxLength={L.email} value={d.email} onChange={(e) => set({ email: e.target.value })} autoComplete="email" placeholder="you@company.com" className={fieldCls('email')} />
            </Field>
          </div>
          <Field id="co-company" label="Company or brand" optional>
            <input {...aria('company')} maxLength={L.company} value={d.company} onChange={(e) => set({ company: e.target.value })} autoComplete="organization" placeholder="Company or brand" className="field" />
          </Field>
          <Field id="co-details" label="Project details" required error={errors.details}>
            <textarea {...aria('details')} rows={5} maxLength={L.details} value={d.details} onChange={(e) => set({ details: e.target.value })}
              placeholder="What are we making? Video type, length, deadline, where your footage is…" className={`${fieldCls('details')} resize-y`} />
          </Field>
          <Field id="co-links" label="Links (footage, references, website)" optional>
            <textarea {...aria('links')} rows={2} maxLength={L.links} value={d.links} onChange={(e) => set({ links: e.target.value })} placeholder="https://…" className="field resize-y" />
          </Field>
          {/* honeypot — hidden from people and assistive tech */}
          <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden"><label htmlFor="co-website2">Leave this empty</label><input id="co-website2" name="website2" tabIndex={-1} autoComplete="off" defaultValue="" /></div>
        </div>
        <aside className="order-first md:order-2" aria-label="Order summary">
          <div className="rounded-[24px] border border-gold/25 bg-gradient-to-b from-[#16130a] to-[#0a0a0a] p-5 md:sticky md:top-0">
            <p className="text-[11px] font-medium uppercase tracking-[0.2em] text-gold">Order summary</p>
            <p className="mt-4 font-semibold leading-snug">{product.name}</p>
            {product.summary && <p className="mt-1.5 text-sm leading-relaxed text-white/55">{product.summary}</p>}
            <div className="mt-5 flex items-baseline justify-between gap-3 border-t border-white/10 pt-4">
              <span className="text-sm text-white/55">Total{product.billing ? ` · ${product.billing}` : ''}</span>
              <span className="font-display text-3xl font-semibold tracking-tight text-gold">{formatAmount(product.amount, product.currency)}<span className="ml-1 text-sm font-normal text-white/45">{product.currency}</span></span>
            </div>
            <div className="mt-5 border-t border-white/10 pt-4"><Methods /></div>
            <p className="mt-3 flex gap-2 text-xs leading-relaxed text-white/45"><Lock className="mt-0.5 h-3.5 w-3.5 flex-none text-gold" />You’ll pay on PayPal’s secure page. Paying by card doesn’t need a PayPal account. We never see your card details.</p>
          </div>
        </aside>
      </form>
    )
  }

  const footer = !blocked && !unavailable && product ? (
    <>
      {state.status === 'error' && <p className="mb-3 rounded-xl border border-red-400/30 bg-red-500/[0.07] px-3.5 py-2.5 text-sm text-red-300" role="alert">{state.message}{studio.email ? ` You can also email ${studio.email}.` : ''}</p>}
      <div className="flex items-center gap-3">
        <p className="hidden text-xs text-white/35 sm:block">Price set by the studio · Secure PayPal checkout</p>
        <div className="ml-auto w-full sm:w-auto">
          <ShinyButton type="submit" form="co-form" disabled={busy || cfg === undefined} arrow={!busy} aria-busy={busy} className="w-full sm:w-auto">
            {busy ? <span className="flex items-center gap-2"><span className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />{state.status === 'redirecting' ? 'Opening PayPal…' : 'Preparing secure checkout…'}</span>
              : `Pay ${formatAmount(product.amount, product.currency)} securely`}
          </ShinyButton>
        </div>
      </div>
    </>
  ) : null

  return <Shell onClose={onClose} title={product?.name || 'Checkout'} eyebrow="Secure checkout" headingRef={headingRef} footer={footer}>{body}</Shell>
}

// ---------- result after PayPal ----------

const RESULT = {
  paid: { title: 'Payment received', text: 'Thank you! PayPal has confirmed your payment and emailed you a receipt. Abdullah will email you shortly to kick off your project.', icon: 'check', tone: 'gold' },
  pending: { title: 'Payment processing', text: 'PayPal is still processing your payment. You’ll get an email from PayPal once it clears — no need to pay again.', icon: 'refresh', tone: 'gold' },
  review: { title: 'Confirming your payment', text: 'We’re double-checking this payment with PayPal. You don’t need to do anything — we’ll email you shortly.', icon: 'refresh', tone: 'gold' },
  failed: { title: 'Payment didn’t go through', text: 'Your payment was declined or couldn’t be completed. No money was taken. You can try again with another card or your PayPal balance.', icon: 'close', tone: 'red', retry: true },
  cancelled: { title: 'Checkout cancelled', text: 'You left the PayPal page before paying, so nothing was charged.', icon: 'close', tone: 'muted', retry: true },
  abandoned: { title: 'Checkout not completed', text: 'This checkout wasn’t completed, so nothing was charged.', icon: 'close', tone: 'muted', retry: true },
  created: { title: 'Checkout not completed', text: 'We haven’t received a payment for this checkout, so nothing was charged.', icon: 'close', tone: 'muted', retry: true },
  refunded: { title: 'Payment refunded', text: 'This payment has been refunded to you.', icon: 'check', tone: 'muted' },
  reversed: { title: 'Payment reversed', text: 'This payment was reversed. Please contact us if you have questions.', icon: 'close', tone: 'muted' },
}

function Result({ orderId, onClose, onRetry }) {
  const headingRef = useRef(null)
  const [s, setS] = useState(null)
  const [missing, setMissing] = useState(false)
  useEffect(() => {
    let alive = true
    let tries = 0
    const tick = async () => {
      const r = await fetchOrderStatus(orderId)
      if (!alive) return
      if (!r.ok) { if (r.status === 404) setMissing(true); else if (tries++ < 3) setTimeout(tick, 2000); return }
      setS(r)
      // Still settling right after PayPal (or held by PayPal): check again for a little while.
      if ((r.status === 'created' || r.status === 'pending' || r.status === 'review') && tries++ < 10) setTimeout(tick, 3000)
    }
    tick()
    return () => { alive = false }
  }, [orderId])

  const view = missing ? { title: 'We couldn’t find this checkout', text: 'If you paid, PayPal has emailed you a receipt — please contact us with it and we’ll sort it out.', icon: 'close', tone: 'muted' } : s ? RESULT[s.status] || RESULT.created : null
  const tone = view?.tone === 'gold' ? 'bg-gold text-black shadow-[0_0_60px_-10px_rgba(255,194,4,.8)]' : view?.tone === 'red' ? 'border border-red-400/50 text-red-300' : 'border border-white/20 text-white/70'
  return (
    <Shell onClose={onClose} title={view ? view.title : 'Checking your payment…'} eyebrow="Secure checkout" headingRef={headingRef}>
      <div className="mx-auto max-w-lg px-6 py-12 text-center sm:py-16" role="status" aria-live="polite">
        {!view ? (
          <span className="mx-auto block h-12 w-12 animate-spin rounded-full border-2 border-white/15 border-t-gold" />
        ) : (
          <>
            <span className={`mx-auto grid h-16 w-16 place-items-center rounded-full ${tone}`}><Icon name={view.icon} className="h-7 w-7" stroke={2.4} /></span>
            {s?.mode && s.mode !== 'live' && <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-gold">Test mode — no real money</p>}
            <p className="mt-5 leading-relaxed text-white/65">{view.text}</p>
            {s && (
              <dl className="mx-auto mt-8 grid max-w-sm grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-2xl border border-white/10 bg-white/[0.02] px-5 py-4 text-left text-sm">
                <dt className="text-white/45">For</dt><dd className="text-white/85">{s.item}</dd>
                <dt className="text-white/45">Amount</dt><dd className="text-white/85">{formatAmount(s.amount, s.currency)} {s.currency}</dd>
                {s.method && <><dt className="text-white/45">Paid with</dt><dd className="text-white/85">{s.method}</dd></>}
                <dt className="text-white/45">Reference</dt><dd className="font-mono text-xs tracking-wider text-gold">{s.id}</dd>
              </dl>
            )}
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              {view.retry && s?.itemType && <ShinyButton type="button" onClick={() => onRetry({ type: s.itemType, id: s.itemId })}>Try again</ShinyButton>}
              <button type="button" onClick={onClose} className="focus-ring rounded-full border border-white/15 px-6 py-3 text-sm text-white/75 transition hover:border-gold/60 hover:text-white">{view.retry ? 'Close' : 'Done'}</button>
            </div>
          </>
        )}
      </div>
    </Shell>
  )
}

export default function Checkout({ view, item, orderId, onClose, onRetry }) {
  return view === 'result' ? <Result orderId={orderId} onClose={onClose} onRetry={onRetry} /> : <CheckoutForm item={item} onClose={onClose} />
}
