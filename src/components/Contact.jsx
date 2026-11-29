import { useEffect, useRef, useState } from 'react'
import { site, contactForm } from '../data/site.js'
import Reveal from './Reveal.jsx'

const Icon = ({ d }) => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
const EMPTY = { name: '', email: '', company: '', website: '', projectType: '', engagement: 'Not sure yet', volume: '', budget: '', details: '' }
const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim())

function Field({ label, required, error, children, id }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-xs text-white/55">{label}{required && <span className="text-accent"> *</span>}</label>
      {children}
      {error && <p id={`${id}-err`} className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  )
}

export default function Contact() {
  const [form, setForm] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [state, setState] = useState('idle') // idle | sending | sent | mailto | error
  const [flash, setFlash] = useState(false)
  const formRef = useRef(null)

  const canSubmitOnline = !!site.formEndpoint
  const canMailto = !canSubmitOnline && !!site.email
  const configured = canSubmitOnline || canMailto

  // Pre-select fields when a CTA elsewhere on the page is clicked.
  useEffect(() => {
    const on = (e) => {
      const d = e.detail || {}
      setForm((f) => ({ ...f, ...(d.projectType ? { projectType: d.projectType } : {}), ...(d.engagement ? { engagement: d.engagement } : {}) }))
      setState('idle'); setFlash(true); setTimeout(() => setFlash(false), 1600)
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
    if (Object.keys(er).length) formRef.current?.querySelector(`[name="${Object.keys(er)[0]}"]`)?.focus()
    return !Object.keys(er).length
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!validate() || !configured) return
    if (canMailto) {
      const body = Object.entries({ Name: form.name, Email: form.email, Company: form.company, Website: form.website, 'Project type': form.projectType, Engagement: form.engagement, 'Monthly volume': form.volume, Budget: form.budget }).map(([k, v]) => `${k}: ${v || '—'}`).join('\n') + `\n\n${form.details}`
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(`Project inquiry — ${form.company || form.name}`)}&body=${encodeURIComponent(body)}`
      setState('mailto'); return
    }
    setState('sending')
    try {
      const r = await fetch(site.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...form, _subject: `Project inquiry — ${form.company || form.name}` }) })
      if (r.ok) { setState('sent'); setForm(EMPTY) } else setState('error')
    } catch { setState('error') }
  }

  const channels = [
    site.email && { label: 'Email', value: site.email, href: `mailto:${site.email}`, d: 'M3 6h18v12H3zM3 7l9 6 9-6' },
    site.whatsapp && { label: 'WhatsApp', value: `+${site.whatsapp}`, href: `https://wa.me/${site.whatsapp}`, d: 'M20 12a8 8 0 01-11.9 7L4 20l1.1-4A8 8 0 1120 12z' },
    site.linkedin && { label: 'LinkedIn', value: 'Connect on LinkedIn', href: site.linkedin, d: 'M4 9h4v11H4zM6 4a2 2 0 110 4 2 2 0 010-4zM10 9h4v1.6C14.8 9.4 16 9 17 9c3 0 3.5 2 3.5 4.5V20h-4v-5.6c0-1.2-.3-2-1.5-2s-1.9.9-1.9 2.1V20H9z' },
  ].filter(Boolean)

  const inputCls = (k) => `input ${errors[k] ? '!border-red-400/70' : ''}`
  const aria = (k) => ({ id: `f-${k}`, name: k, 'aria-invalid': !!errors[k], 'aria-describedby': errors[k] ? `f-${k}-err` : undefined })

  return (
    <section id="contact" className="section grain relative overflow-hidden border-t border-white/5">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-accent/15 blur-[150px]" />
      <div className="container-x relative grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Reveal><p className="eyebrow mb-5">Start a conversation</p></Reveal>
          <Reveal delay={0.08}><h2 className="h-display text-5xl sm:text-6xl lg:text-7xl">Let’s discuss what your team <em className="text-accent">needs.</em></h2></Reveal>
          <Reveal delay={0.16}><p className="mt-6 max-w-md text-lg leading-relaxed text-white/60">Tell me about your product, your content and how much you publish. I’ll reply with the engagement that fits — a pilot, a monthly plan or a custom quote.</p></Reveal>
          {channels.length > 0 && (
            <div className="mt-10 space-y-3">
              {channels.map((c, i) => (
                <Reveal key={c.label} delay={0.2 + i * 0.07}>
                  <a href={c.href} target={c.label === 'Email' ? undefined : '_blank'} rel="noreferrer" className="card group flex items-center gap-4 p-4 transition hover:border-accent/50">
                    <span className="grid h-11 w-11 place-items-center rounded-xl bg-white/5 text-accent transition group-hover:bg-accent group-hover:text-ink-950"><Icon d={c.d} /></span>
                    <span><span className="block text-xs text-white/40">{c.label}</span><span className="block text-sm">{c.value}</span></span>
                    <span className="ml-auto text-white/30 transition group-hover:translate-x-1 group-hover:text-accent">→</span>
                  </a>
                </Reveal>
              ))}
            </div>
          )}
        </div>

        <Reveal delay={0.1} className="lg:col-span-7">
          <form ref={formRef} onSubmit={submit} noValidate className={`card space-y-5 p-6 transition-shadow duration-700 sm:p-10 ${flash ? 'shadow-[0_0_0_1px_rgba(255,91,46,.7),0_0_60px_-10px_rgba(255,91,46,.5)]' : ''}`}>
            {state === 'sent' ? (
              <div className="py-16 text-center" role="status">
                <p className="font-display text-4xl">Thank you.</p>
                <p className="mx-auto mt-3 max-w-sm text-white/60">Your inquiry has been received. I’ll review it and reply by email.</p>
                <button type="button" onClick={() => setState('idle')} className="btn btn-ghost mt-8">Send another inquiry</button>
              </div>
            ) : (
              <>
                {!configured && (
                  <div className="rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white/55" role="note">
                    Online inquiries are being connected and will open shortly.
                    {import.meta.env.DEV && <span className="mt-1 block text-accent">Dev note: set <code>formEndpoint</code> (Formspree) or <code>email</code> in src/data/site.js to enable sending.</span>}
                  </div>
                )}
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Name" required error={errors.name} id="f-name"><input {...aria('name')} className={inputCls('name')} value={form.name} onChange={set('name')} placeholder="Your name" autoComplete="name" /></Field>
                  <Field label="Work email" required error={errors.email} id="f-email"><input {...aria('email')} type="email" className={inputCls('email')} value={form.email} onChange={set('email')} placeholder="you@company.com" autoComplete="email" /></Field>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Company or brand" id="f-company"><input {...aria('company')} className="input" value={form.company} onChange={set('company')} placeholder="Company name" autoComplete="organization" /></Field>
                  <Field label="Website or social profile" id="f-website"><input {...aria('website')} className="input" value={form.website} onChange={set('website')} placeholder="https://" inputMode="url" /></Field>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Type of project" required error={errors.projectType} id="f-projectType">
                    <select {...aria('projectType')} className={inputCls('projectType')} value={form.projectType} onChange={set('projectType')}>
                      <option value="" className="bg-ink-900">Choose one…</option>
                      {contactForm.projectTypes.map((o) => <option key={o} className="bg-ink-900">{o}</option>)}
                    </select>
                  </Field>
                  <Field label="Interested in" id="f-engagement">
                    <select {...aria('engagement')} className="input" value={form.engagement} onChange={set('engagement')}>
                      {contactForm.engagements.map((o) => <option key={o} className="bg-ink-900">{o}</option>)}
                    </select>
                  </Field>
                </div>
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Monthly content needs" id="f-volume">
                    <select {...aria('volume')} className="input" value={form.volume} onChange={set('volume')}>
                      <option value="" className="bg-ink-900">Select…</option>
                      {contactForm.volumes.map((o) => <option key={o} className="bg-ink-900">{o}</option>)}
                    </select>
                  </Field>
                  <Field label="Estimated budget" id="f-budget">
                    <select {...aria('budget')} className="input" value={form.budget} onChange={set('budget')}>
                      <option value="" className="bg-ink-900">Select…</option>
                      {contactForm.budgets.map((o) => <option key={o} className="bg-ink-900">{o}</option>)}
                    </select>
                  </Field>
                </div>
                <Field label="Project details" required error={errors.details} id="f-details">
                  <textarea {...aria('details')} rows={5} className={`${inputCls('details')} resize-none`} value={form.details} onChange={set('details')} placeholder="What do you need, which platforms, any references or links to your current videos…" />
                </Field>

                <button type="submit" disabled={state === 'sending' || !configured} className="btn btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50">
                  {state === 'sending' ? 'Sending…' : configured ? 'Send inquiry' : 'Inquiries opening soon'}
                </button>
                <div role="status" aria-live="polite" className="min-h-5 text-center text-sm">
                  {state === 'mailto' && <p className="text-emerald-400">Your email app should open with the inquiry filled in — press send there to deliver it.</p>}
                  {state === 'error' && <p className="text-red-400">The inquiry couldn’t be sent. Please try again{site.email ? ` or email ${site.email}` : ''}.</p>}
                </div>
              </>
            )}
          </form>
        </Reveal>
      </div>
    </section>
  )
}
