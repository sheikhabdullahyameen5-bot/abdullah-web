import { useState } from 'react'
import { site } from '../data/site.js'
import Reveal from './Reveal.jsx'

const Icon = ({ d }) => <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>

export default function Contact() {
  const [state, setState] = useState('idle') // idle | sending | sent | error
  const [form, setForm] = useState({ name: '', email: '', company: '', type: 'Monthly retainer', budget: '', message: '' })
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const channels = [
    { label: 'Email', value: site.email, href: `mailto:${site.email}`, d: 'M3 6h18v12H3zM3 7l9 6 9-6' },
    site.whatsapp && { label: 'WhatsApp', value: `+${site.whatsapp}`, href: `https://wa.me/${site.whatsapp}`, d: 'M20 12a8 8 0 01-11.9 7L4 20l1.1-4A8 8 0 1120 12z' },
    site.linkedin && { label: 'LinkedIn', value: 'Connect with me', href: site.linkedin, d: 'M4 9h4v11H4zM6 4a2 2 0 110 4 2 2 0 010-4zM10 9h4v1.6C14.8 9.4 16 9 17 9c3 0 3.5 2 3.5 4.5V20h-4v-5.6c0-1.2-.3-2-1.5-2s-1.9.9-1.9 2.1V20H9z' },
  ].filter(Boolean)

  const submit = async (e) => {
    e.preventDefault()
    const body = `Name: ${form.name}\nEmail: ${form.email}\nCompany: ${form.company}\nProject type: ${form.type}\nBudget: ${form.budget}\n\n${form.message}`
    if (!site.formEndpoint) {
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent('Project inquiry — ' + form.name)}&body=${encodeURIComponent(body)}`
      setState('sent'); return
    }
    setState('sending')
    try {
      const r = await fetch(site.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(form) })
      setState(r.ok ? 'sent' : 'error')
    } catch { setState('error') }
  }

  return (
    <section id="contact" className="section grain relative overflow-hidden border-t border-white/5">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-accent/15 blur-[150px]" />
      <div className="container-x relative">
        <div className="grid gap-16 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Reveal><p className="eyebrow mb-5">06 — Contact</p></Reveal>
            <Reveal delay={0.08}><h2 className="h-display text-5xl sm:text-6xl lg:text-7xl">Let’s make something <em className="text-accent">worth watching.</em></h2></Reveal>
            <Reveal delay={0.16}><p className="mt-6 max-w-md text-lg leading-relaxed text-white/60">Looking for a reliable editing partner for ongoing monthly work? Tell me about your content and I’ll reply with how we can work together.</p></Reveal>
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
              {(!site.whatsapp || !site.linkedin) && <p className="pl-1 text-xs text-white/30">Add your WhatsApp number and LinkedIn URL in src/data/site.js to show them here.</p>}
            </div>
          </div>

          <Reveal delay={0.1} className="lg:col-span-7">
            <form onSubmit={submit} className="card space-y-5 p-6 sm:p-10" noValidate={false}>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block"><span className="mb-2 block text-xs text-white/50">Name *</span><input required className="input" value={form.name} onChange={set('name')} placeholder="Your name" autoComplete="name" /></label>
                <label className="block"><span className="mb-2 block text-xs text-white/50">Email *</span><input required type="email" className="input" value={form.email} onChange={set('email')} placeholder="you@company.com" autoComplete="email" /></label>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="block"><span className="mb-2 block text-xs text-white/50">Company / channel</span><input className="input" value={form.company} onChange={set('company')} placeholder="Brand or channel" /></label>
                <label className="block"><span className="mb-2 block text-xs text-white/50">I’m looking for</span>
                  <select className="input" value={form.type} onChange={set('type')}>
                    {['Monthly retainer', 'Short-form editing', 'YouTube editing', 'Motion design', 'Real estate video', 'UGC / Ads', 'One-off project'].map((o) => <option key={o} className="bg-ink-900">{o}</option>)}
                  </select>
                </label>
              </div>
              <label className="block"><span className="mb-2 block text-xs text-white/50">Monthly budget (optional)</span><input className="input" value={form.budget} onChange={set('budget')} placeholder="e.g. $1,500 / month" /></label>
              <label className="block"><span className="mb-2 block text-xs text-white/50">Tell me about your project *</span><textarea required rows={5} className="input resize-none" value={form.message} onChange={set('message')} placeholder="Videos per month, platforms, references, timeline…" /></label>
              <button type="submit" disabled={state === 'sending'} className="btn btn-primary w-full disabled:opacity-60">{state === 'sending' ? 'Sending…' : 'Send inquiry'}</button>
              <p role="status" aria-live="polite" className={`min-h-5 text-center text-sm ${state === 'error' ? 'text-red-400' : 'text-emerald-400'}`}>
                {state === 'sent' && (site.formEndpoint ? 'Thank you — your message is on its way. I’ll reply soon.' : 'Opening your email app with the message ready to send…')}
                {state === 'error' && `Something went wrong. Please email ${site.email} directly.`}
              </p>
            </form>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
