import { visibleTestimonials } from '../lib/flags.js'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import Reveal from '../components/ui/Reveal.jsx'
import WarpCarousel from '../components/carousels/WarpCarousel.jsx'
import Sparkles from '../components/bg/Sparkles.jsx'

const initials = (n = '') => n.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()

/** Testimonials on the Warp Carousel. Hidden on the live site until real ones exist. */
export default function Testimonials() {
  if (!visibleTestimonials.length) return null
  const placeholder = visibleTestimonials[0]?.placeholder
  return (
    <section id="testimonials" className="section isolate overflow-hidden">
      <Sparkles className="-z-10 opacity-70" density={0.5} maxCount={60} />
      <div className="shell">
        <SectionHeader align="center" eyebrow="Client feedback" title={['In their *own words.*']} />
        {placeholder && <Reveal type="fade"><p className="mx-auto -mt-8 mb-12 max-w-md rounded-2xl border border-dashed border-gold/40 px-4 py-3 text-center text-xs leading-relaxed text-gold/80">Review placeholder — hidden on the live site until approved testimonials are added in <code>src/data/testimonials.js</code>.</p></Reveal>}
      </div>
      <Reveal type="fade" duration={1.2}>
        <WarpCarousel items={visibleTestimonials} label="Client testimonials"
          renderItem={(t, active) => (
            <figure className={`glass relative flex min-h-[340px] flex-col rounded-[30px] p-8 sm:p-10 ${active ? 'shadow-[0_40px_100px_-40px_rgba(255,194,4,.35)]' : ''}`}>
              <span className="absolute right-8 top-4 font-serif text-[7rem] leading-none text-gold/25" aria-hidden="true">“</span>
              {t.placeholder && <span className="mb-4 w-fit rounded-full bg-gold px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-widest text-black">Placeholder</span>}
              <blockquote className={`relative flex-1 font-serif text-[1.65rem] leading-snug sm:text-3xl ${t.placeholder ? 'text-white/45' : 'text-bone'}`}>{t.quote}</blockquote>
              <figcaption className="mt-8 flex items-center gap-4 border-t border-white/10 pt-6">
                {t.image ? <img src={t.image} alt="" loading="lazy" className="h-12 w-12 rounded-full object-cover" />
                  : <span className="grid h-12 w-12 place-items-center rounded-full bg-gold/15 text-sm font-semibold text-gold">{initials(t.name)}</span>}
                <div><p className="font-semibold">{t.name}</p>{t.role && <p className="text-sm text-white/50">{t.role}</p>}</div>
              </figcaption>
            </figure>
          )} />
      </Reveal>
    </section>
  )
}
