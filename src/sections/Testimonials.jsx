import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { visibleTestimonials } from '../lib/flags.js'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import Reveal from '../components/ui/Reveal.jsx'
import WarpCarousel from '../components/carousels/WarpCarousel.jsx'
import PortalField from '../components/bg/PortalField.jsx'
import MediaFrame from '../components/ui/MediaFrame.jsx'
import VideoModal from '../components/ui/VideoModal.jsx'
import Icon from '../components/ui/Icon.jsx'

const initials = (n = '') => n.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()

/** A 9:16 video testimonial: poster with hover preview, play button, name and role. */
function VideoCard({ t, i, onOpen }) {
  return (
    <Reveal type="up" delay={i * 0.12} className="w-full max-w-[340px]">
      <figure>
        <button type="button" onClick={() => onOpen(t)} aria-label={`Watch ${t.name}'s testimonial`} data-magnetic
          className="focus-ring group relative block w-full rounded-[28px] p-1.5 glass glass-flat text-left transition-shadow duration-500 hover:shadow-[0_40px_100px_-40px_rgba(255,194,4,.45)]">
          <MediaFrame project={{ ...t, title: t.name, aspect: 'tall' }} seed={i} rounded="rounded-[22px]" />
          <span className="pointer-events-none absolute inset-0 grid place-items-center">
            <span className="grid h-16 w-16 place-items-center rounded-full bg-gold text-black shadow-[0_0_50px_-6px_rgba(255,194,4,.8)] transition-transform duration-500 group-hover:scale-110">
              <Icon name="play" fill className="ml-1 h-6 w-6" />
            </span>
          </span>
        </button>
        <figcaption className="mt-5 flex items-center gap-3 px-1">
          <span className="h-px w-6 bg-gold" aria-hidden="true" />
          <div><p className="font-semibold">{t.name}</p>{t.role && <p className="text-sm text-white/50">{t.role}</p>}</div>
        </figcaption>
      </figure>
    </Reveal>
  )
}

/** Testimonials: video cards when the entries are videos, otherwise the Warp Carousel. Hidden on the live site until real ones exist. */
export default function Testimonials() {
  const [open, setOpen] = useState(null)
  if (!visibleTestimonials.length) return null
  const placeholder = visibleTestimonials[0]?.placeholder
  const videos = visibleTestimonials.filter((t) => t.video)
  if (videos.length) {
    return (
      <section id="testimonials" className="section isolate overflow-hidden">
        <PortalField className="-z-10 opacity-60" />
        <div className="shell">
          <SectionHeader align="center" eyebrow="Client feedback" title={['In their *own words.*']} />
          <div className="flex flex-col items-center justify-center gap-10 sm:flex-row sm:items-start sm:gap-8 lg:gap-12">
            {videos.map((t, i) => <VideoCard key={t.name} t={t} i={i} onOpen={setOpen} />)}
          </div>
        </div>
        <AnimatePresence>{open && <VideoModal project={{ ...open, title: open.name, category: 'Client testimonial', client: open.role, aspect: 'tall' }} onClose={() => setOpen(null)} />}</AnimatePresence>
      </section>
    )
  }
  return (
    <section id="testimonials" className="section isolate overflow-hidden">
      <PortalField className="-z-10 opacity-60" />
      <div className="shell">
        <SectionHeader align="center" eyebrow="Client feedback" title={['In their *own words.*']} />
        {placeholder && <Reveal type="fade"><p className="mx-auto -mt-8 mb-12 max-w-md rounded-2xl border border-dashed border-gold/40 px-4 py-3 text-center text-xs leading-relaxed text-gold/80">Review placeholder — hidden on the live site until approved testimonials are added in <code>src/data/testimonials.js</code>.</p></Reveal>}
      </div>
      <Reveal type="fade" duration={1.2}>
        <WarpCarousel items={visibleTestimonials} label="Client testimonials"
          renderItem={(t, active) => (
            <figure className={`glass glass-flat relative flex min-h-[340px] flex-col rounded-[30px] p-8 sm:p-10 ${active ? 'shadow-[0_40px_100px_-40px_rgba(255,194,4,.35)]' : ''}`}>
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
