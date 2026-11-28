import { testimonials } from '../data/site.js'
import SectionHeading from './SectionHeading.jsx'
import Reveal from './Reveal.jsx'

const initials = (n = '') => n.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()

export default function Testimonials() {
  const real = testimonials.length > 0
  // Clearly-labelled empty slots — never fabricated quotes.
  const items = real ? testimonials : [0, 1, 2].map((i) => ({ placeholder: true, i }))

  return (
    <section id="testimonials" className="section">
      <div className="container-x">
        <SectionHeading eyebrow="05 — Testimonials" title="Kind words from" italic="clients." />
        <div className="grid gap-5 md:grid-cols-3">
          {items.map((t, i) => (
            <Reveal key={t.name || t.i} delay={i * 0.1} className="card relative flex h-full flex-col p-8 transition hover:border-accent/40">
              <span className="absolute right-6 top-2 font-display text-8xl leading-none text-accent/20" aria-hidden="true">“</span>
              {t.placeholder ? (
                <>
                  <p className="eyebrow mb-4">Placeholder</p>
                  <p className="flex-1 font-display text-2xl italic leading-snug text-white/40">Add a genuine client testimonial here — with their permission.</p>
                  <div className="mt-8 flex items-center gap-3 border-t border-white/10 pt-6">
                    <span className="grid h-11 w-11 place-items-center rounded-full border border-dashed border-white/20 text-xs text-white/30">—</span>
                    <div><p className="text-sm text-white/40">Client name</p><p className="text-xs text-white/25">Role, Company</p></div>
                  </div>
                </>
              ) : (
                <>
                  <p className="relative flex-1 font-display text-2xl leading-snug">{t.quote}</p>
                  <div className="mt-8 flex items-center gap-3 border-t border-white/10 pt-6">
                    {t.avatar ? <img src={t.avatar} alt="" className="h-11 w-11 rounded-full object-cover" loading="lazy" />
                      : <span className="grid h-11 w-11 place-items-center rounded-full bg-accent/15 text-sm text-accent">{initials(t.name)}</span>}
                    <div><p className="text-sm font-medium">{t.name}</p><p className="text-xs text-white/45">{t.role}</p></div>
                  </div>
                </>
              )}
            </Reveal>
          ))}
        </div>
        {!real && <p className="mt-6 text-center text-xs text-white/30">Edit <code className="font-mono">testimonials</code> in src/data/site.js — these cards disappear once you add real feedback.</p>}
      </div>
    </section>
  )
}
