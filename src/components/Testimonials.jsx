import { testimonials } from '../data/site.js'
import SectionHeading from './SectionHeading.jsx'
import Reveal from './Reveal.jsx'

const initials = (n = '') => n.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()

/** Renders only genuine testimonials. Hidden entirely while the list is empty. */
export default function Testimonials() {
  if (!testimonials.length) return null
  return (
    <section id="testimonials" className="section border-t border-white/5">
      <div className="container-x">
        <SectionHeading eyebrow="Client feedback" title="What clients" italic="say." />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <Reveal key={t.name + i} delay={(i % 3) * 0.1} className="card relative flex h-full flex-col p-8 transition hover:border-accent/40">
              <span className="absolute right-6 top-2 font-display text-8xl leading-none text-accent/20" aria-hidden="true">“</span>
              <blockquote className="relative flex-1 font-display text-2xl leading-snug">{t.quote}</blockquote>
              <figcaption className="mt-8 flex items-center gap-3 border-t border-white/10 pt-6">
                {t.avatar ? <img src={t.avatar} alt="" className="h-11 w-11 rounded-full object-cover" loading="lazy" />
                  : <span className="grid h-11 w-11 place-items-center rounded-full bg-accent/15 text-sm text-accent">{initials(t.name)}</span>}
                <div><p className="text-sm font-medium">{t.name}</p>{t.role && <p className="text-xs text-white/45">{t.role}</p>}</div>
              </figcaption>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
