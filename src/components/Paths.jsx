import { audiences } from '../data/site.js'
import { scrollToHash } from '../hooks.js'
import Reveal from './Reveal.jsx'

/** Audience selection — lets each visitor pick their path. */
export default function Paths() {
  return (
    <section id="solutions" className="section pb-0" aria-label="Choose your path">
      <div className="container-x">
        <Reveal><p className="eyebrow mb-5">Who it’s for</p></Reveal>
        <Reveal delay={0.06}><h2 className="h-display mb-14 max-w-3xl text-5xl sm:text-6xl">Two kinds of teams. <em className="text-accent">One studio.</em></h2></Reveal>
        <div className="grid gap-5 md:grid-cols-2">
          {[audiences.saas, audiences.performance].map((a, i) => (
            <Reveal key={a.id} delay={i * 0.1}>
              <a href={`#${a.id}`} onClick={(e) => { e.preventDefault(); scrollToHash(`#${a.id}`) }}
                className="card group relative flex h-full flex-col overflow-hidden p-8 transition-all duration-500 hover:-translate-y-1 hover:border-accent/50 sm:p-10">
                <div className={`pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full blur-[90px] transition-opacity duration-500 group-hover:opacity-100 ${i === 0 ? 'bg-sky-500/20' : 'bg-accent/25'} opacity-60`} />
                <span className="relative font-mono text-xs uppercase tracking-[0.2em] text-white/40">{a.label}</span>
                <h3 className="relative mt-4 font-display text-4xl leading-tight sm:text-5xl">{a.cardTitle}</h3>
                <p className="relative mt-4 max-w-md leading-relaxed text-white/60">{a.cardText}</p>
                <div className="relative mt-6 flex flex-wrap gap-2">
                  {a.services.slice(0, 4).map((s) => <span key={s.title} className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/60">{s.title}</span>)}
                </div>
                <span className="relative mt-auto inline-flex items-center gap-2 pt-10 text-sm font-medium text-accent">
                  {a.exploreLabel} <span className="transition-transform duration-300 group-hover:translate-x-1">→</span>
                </span>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
