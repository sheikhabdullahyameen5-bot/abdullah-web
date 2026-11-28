import { useRef } from 'react'
import { services } from '../data/site.js'
import SectionHeading from './SectionHeading.jsx'
import Reveal from './Reveal.jsx'

const paths = {
  short: 'M8 3h8a2 2 0 012 2v14a2 2 0 01-2 2H8a2 2 0 01-2-2V5a2 2 0 012-2zm4 15h.01',
  long: 'M3 7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2zm7 2.5v5l4.5-2.5z',
  motion: 'M12 3l2.4 5.6L20 11l-5.6 2.4L12 19l-2.4-5.6L4 11l5.6-2.4z',
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  ads: 'M4 14V10l12-5v14zm12-9h3a2 2 0 012 2v6a2 2 0 01-2 2h-3M7 15l1 5h3l-1-5',
  film: 'M4 4h16v16H4zM4 9h16M4 15h16M9 4v16M15 4v16',
}

function ServiceCard({ s, i }) {
  const ref = useRef(null)
  const move = (e) => {
    const r = ref.current.getBoundingClientRect()
    ref.current.style.setProperty('--x', `${e.clientX - r.left}px`)
    ref.current.style.setProperty('--y', `${e.clientY - r.top}px`)
  }
  return (
    <Reveal delay={(i % 3) * 0.08}>
      <div ref={ref} onMouseMove={move} className="card group relative h-full overflow-hidden p-8 transition-all duration-500 hover:-translate-y-1 hover:border-accent/40">
        <div className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100" style={{ background: 'radial-gradient(320px circle at var(--x) var(--y), rgba(255,91,46,.16), transparent 60%)' }} />
        <div className="relative">
          <div className="mb-8 flex items-center justify-between">
            <span className="grid h-12 w-12 place-items-center rounded-2xl border border-white/10 bg-white/5 text-accent transition group-hover:bg-accent group-hover:text-ink-950">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d={paths[s.icon]} /></svg>
            </span>
            <span className="font-mono text-xs text-white/25">0{i + 1}</span>
          </div>
          <h3 className="font-display text-3xl leading-tight">{s.title}</h3>
          <p className="mt-4 leading-relaxed text-white/55">{s.text}</p>
        </div>
      </div>
    </Reveal>
  )
}

export default function Services() {
  return (
    <section id="services" className="section">
      <div className="container-x">
        <SectionHeading eyebrow="03 — Services" title="Everything your" italic="video needs." intro="Flexible monthly packages or one-off projects — built around the content you publish." />
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => <ServiceCard key={s.title} s={s} i={i} />)}
        </div>
      </div>
    </section>
  )
}
