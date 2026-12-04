import { useEffect, useRef, useState } from 'react'
import { contact, socials } from '../data/brand.js'
import { contactForm } from '../data/contactForm.js'
import RiseText from '../components/ui/RiseText.jsx'
import Reveal from '../components/ui/Reveal.jsx'
import { GlowEffect } from '../components/ui/Glow.jsx'
import { ShinyButton } from '../components/ui/Buttons.jsx'
import Icon from '../components/ui/Icon.jsx'
import Accretion from '../components/bg/Accretion.jsx'

const EMPTY = { name: '', email: '', projectType: '', budget: '', details: '' }
const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

function Field({ id, label, required, error, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-xs font-medium text-white/55">{label}{required && <span className="text-gold"> *</span>}</label>
      {children}
      {error && <p id={`${id}-err`} className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  )
}

/** Final CTA + qualified inquiry form. Never claims "sent" without a real submission. */
export default function Contact() {
  const [form, setForm] = useState(EMPTY)
  // Plan chosen in Pricing / the chatbot — shown as a tag and sent with the inquiry.
  const [plan, setPlan] = useState('')
  const [errors, setErrors] = useState({})
  const [state, setState] = useState('idle') // idle | sending | sent | mailto | error
  const [flash, setFlash] = useState(false)
  const formRef = useRef(null)
  const online = !!contact.formEndpoint
  const mailto = !online && !!contact.email
  const configured = online || mailto

  useEffect(() => {
    const on = (e) => {
      const d = e.detail || {}
      if (d.projectType) setForm((f) => ({ ...f, projectType: d.projectType }))
      if (d.engagement) setPlan(d.engagement === 'Not sure yet' ? '' : d.engagement)
      setState('idle'); setFlash(true); setTimeout(() => setFlash(false), 1800)
    }
    window.addEventListener('contact:prefill', on)
    return () => window.removeEventListener('contact:prefill', on)
  }, [])

  const set = (k) => (e) => { setForm({ ...form, [k]: e.target.value }); if (errors[k]) setErrors({ ...errors, [k]: undefined }) }
  const validate = () => {
    const er = {}
    if (!form.name.trim()) er.name = 'Please add your name.'
    if (!form.email.trim()) er.email = 'Please add your work email.'
    else if (!emailOk(form.email)) er.email = 'That email doesn’t look right.'
    if (!form.projectType) er.projectType = 'Please choose a project type.'
    if (form.details.trim().length < 10) er.details = 'A sentence or two about the project helps a lot.'
    setErrors(er)
    const first = Object.keys(er)[0]
    if (first) formRef.current?.querySelector(`[name="${first}"]`)?.focus()
    return !first
  }
  const submit = async (e) => {
    e.preventDefault()
    if (!validate() || !configured) return
    if (mailto) {
      const lines = { Name: form.name, Email: form.email, 'Project type': form.projectType, Budget: form.budget, ...(plan ? { 'Selected plan': plan } : {}) }
      const body = Object.entries(lines).map(([k, v]) => `${k}: ${v || '—'}`).join('\n') + `\n\n${form.details}`
      window.location.href = `mailto:${contact.email}?subject=${encodeURIComponent(`Project inquiry — ${form.name}`)}&body=${encodeURIComponent(body)}`
      setState('mailto'); return
    }
    setState('sending')
    try {
      const r = await fetch(contact.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...form, ...(plan ? { plan } : {}), _subject: `Project inquiry — ${form.name}` }) })
      if (r.ok) { setState('sent'); setForm(EMPTY); setPlan('') } else setState('error')
    } catch { setState('error') }
  }

  const socialIcon = { LinkedIn: 'linkedin', Behance: 'behance', X: 'x' }
  const socialValue = { LinkedIn: 'Connect on LinkedIn', Behance: 'See projects on Behance', X: 'Follow on X' }
  const channels = [
    contact.email && { label: 'Email', value: contact.email, href: `mailto:${contact.email}`, icon: 'mail' },
    contact.whatsapp && { label: 'WhatsApp', value: `+${contact.whatsapp}`, href: `https://wa.me/${contact.whatsapp}`, icon: 'whatsapp' },
    ...socials.filter((s) => s.url && socialIcon[s.label]).map((s) => ({ label: s.label, value: socialValue[s.label], href: s.url, icon: socialIcon[s.label] })),
  ].filter(Boolean)
  const fieldCls = (k) => `field ${errors[k] ? '!border-red-400/70' : ''}`
  const aria = (k) => ({ id: `f-${k}`, name: k, 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `f-${k}-err` : undefined })
  const Select = ({ k, options, placeholder }) => (
    <select {...aria(k)} className={fieldCls(k)} value={form[k]} onChange={set(k)}>
      {placeholder && <option value="" className="bg-coal-900">{placeholder}</option>}
      {options.map((o) => <option key={o} className="bg-coal-900">{o}</option>)}
    </select>
  )

  return (
    <section id="contact" className="section noise relative overflow-x-clip">
      <div className="shell relative">
        <div className="relative isolate mx-auto max-w-5xl text-center">
          <div className="pointer-events-none absolute -inset-x-[40%] -bottom-32 -top-40 -z-10 opacity-75 sm:-inset-x-[25%]">
            <Accretion size={0.42} />
            <div className="absolute inset-0 bg-[radial-gradient(65%_65%_at_50%_50%,transparent_55%,#000_92%)]" />
          </div>
          <Reveal type="fade"><p className="eyebrow mb-6 justify-center">Start a conversation</p></Reveal>
          <RiseText halftone lines={['Have a project', 'in *mind?*']} stagger={0.035} className="h-display text-[clamp(3.2rem,10vw,9rem)]" />
          <Reveal delay={0.35}><p className="lede mx-auto mt-6 max-w-xl">Tell me about your product, your content and how much you publish. I’ll reply with the engagement that fits — a pilot, a monthly plan or a custom quote.</p></Reveal>
        </div>

        <div className="mt-12 grid gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 lg:col-span-4">
            <Reveal type="left" className="space-y-5 text-white/55">
              <p className="text-lg leading-relaxed">Use the form to share your project. Every inquiry is read personally.</p>
              <ul className="space-y-3 text-sm">
                {['Monthly production plans', 'A $500 paid pilot', 'Custom SaaS & motion projects', 'Agency partnerships'].map((x) => <li key={x} className="flex gap-3"><Icon name="check" className="h-4 w-4 text-gold" stroke={2.4} />{x}</li>)}
              </ul>
            </Reveal>
            {channels.length > 0 && (
              <div className="mt-8 space-y-3">
                {channels.map((c, i) => (
                  <Reveal key={c.label} type="left" delay={i * 0.08}>
                    <a href={c.href} target={c.label === 'Email' ? undefined : '_blank'} rel={c.label === 'Email' ? undefined : 'noopener noreferrer'} data-magnetic className="focus-ring glass group flex items-center gap-4 rounded-2xl p-4 transition hover:border-gold/50">
                      <span className="grid h-11 w-11 flex-none place-items-center rounded-xl bg-gold/10 text-gold transition group-hover:bg-gold group-hover:text-black"><Icon name={c.icon} /></span>
                      <span className="min-w-0"><span className="block text-xs text-white/45">{c.label}</span><span className={`block text-sm ${c.label === 'Email' ? '[overflow-wrap:anywhere]' : 'truncate'}`}>{c.label === 'Email' ? <>{c.value.split('@')[0]}<wbr />@{c.value.split('@')[1]}</> : c.value}</span></span>
                      <Icon name="arrowUpRight" className="ml-auto h-4 w-4 flex-none text-white/30 transition group-hover:text-gold" />
                    </a>
                  </Reveal>
                ))}
              </div>
            )}
          </div>

          <Reveal type="up" delay={0.1} className="relative lg:col-span-8">
            <div className="absolute inset-0 rounded-[32px]"><GlowEffect /></div>
            <form ref={formRef} onSubmit={submit} noValidate
              className={`relative space-y-5 rounded-[32px] border bg-coal-900/95 p-6 transition-all duration-700 sm:p-10 ${flash ? 'border-gold shadow-[0_0_0_1px_#FFC204,0_0_80px_-10px_rgba(255,194,4,.6)]' : 'border-white/10'}`}>
              {state === 'sent' ? (
                <div className="py-20 text-center" role="status">
                  <p className="font-display text-5xl font-semibold tracking-tight">Thank you.</p>
                  <p className="mx-auto mt-4 max-w-sm text-white/60">Your inquiry has been received. I’ll review it and reply by email.</p>
                  <button type="button" onClick={() => setState('idle')} className="focus-ring mt-8 text-sm text-gold underline-offset-4 hover:underline">Send another inquiry</button>
                </div>
              ) : (
                <>
                  {!configured && (
                    <div role="note" className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white/55">
                      Online inquiries are being connected and will open shortly.{channels.length > 0 && ' In the meantime, reach me through the links on this page.'}
                      {import.meta.env.DEV && <span className="mt-1 block text-gold">Dev note: set <code>formEndpoint</code> (Formspree) or <code>email</code> in src/data/brand.js.</span>}
                    </div>
                  )}
                  {mailto && (
                    <p className="text-xs text-white/40">Sending opens your email app with your inquiry ready to send to {contact.email}.</p>
                  )}
                  {plan && (
                    <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-gold/30 bg-gold/[0.06] px-4 py-3 text-sm">
                      <span className="text-white/55">Selected plan</span>
                      <span className="font-semibold text-gold">{plan}</span>
                      <button type="button" onClick={() => setPlan('')} className="focus-ring ml-auto text-xs text-white/50 underline-offset-4 hover:text-white hover:underline">Remove</button>
                    </div>
                  )}
                  <div className="grid gap-5 sm:grid-cols-2">
                    <Field id="f-name" label="Name" required error={errors.name}><input {...aria('name')} className={fieldCls('name')} value={form.name} onChange={set('name')} placeholder="Your name" autoComplete="name" /></Field>
                    <Field id="f-email" label="Email" required error={errors.email}><input {...aria('email')} type="email" className={fieldCls('email')} value={form.email} onChange={set('email')} placeholder="you@company.com" autoComplete="email" /></Field>
                    <Field id="f-projectType" label="Project type" required error={errors.projectType}><Select k="projectType" options={contactForm.projectTypes} placeholder="Choose one…" /></Field>
                    <Field id="f-budget" label="Budget"><Select k="budget" options={contactForm.budgets} placeholder="Select…" /></Field>
                  </div>
                  <Field id="f-details" label="Project details" required error={errors.details}>
                    <textarea {...aria('details')} rows={5} className={`${fieldCls('details')} resize-none`} value={form.details} onChange={set('details')} placeholder="What do you need, which platforms, links to your current videos…" />
                  </Field>
                  <ShinyButton type="submit" disabled={state === 'sending' || !configured} className="w-full" size="lg">
                    {state === 'sending' ? 'Sending…' : configured ? 'Send inquiry' : 'Inquiries opening soon'}
                  </ShinyButton>
                  <div role="status" aria-live="polite" className="min-h-5 text-center text-sm">
                    {state === 'mailto' && <p className="text-emerald-400">Your email app should open with the inquiry filled in — press send there to deliver it.</p>}
                    {state === 'error' && <p className="text-red-400">The inquiry couldn’t be sent. Please try again{contact.email ? ` or email ${contact.email}` : ''}.</p>}
                  </div>
                </>
              )}
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
