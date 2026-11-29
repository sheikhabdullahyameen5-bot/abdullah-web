import { useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { projects } from '../data/site.js'
import Reveal from './Reveal.jsx'
import CtaButton from './CtaButton.jsx'
import ProjectCard from './ProjectCard.jsx'
import VideoModal from './VideoModal.jsx'

/** Dedicated section for one buyer path (SaaS & Product or Performance). */
export default function AudienceSection({ data, tone = 'sky', alt = false }) {
  const [open, setOpen] = useState(null)
  const related = projects.filter((p) => (p.paths || []).includes(data.id)).slice(0, 3)
  const glow = tone === 'sky' ? 'bg-sky-500/10' : 'bg-accent/10'

  return (
    <section id={data.id} className={`section relative overflow-hidden border-t border-white/5 ${alt ? 'bg-ink-900/40' : ''}`}>
      <div className={`pointer-events-none absolute -top-40 ${alt ? '-left-40' : '-right-40'} h-[520px] w-[520px] rounded-full ${glow} blur-[140px]`} />
      <div className="container-x relative">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <Reveal><p className="eyebrow mb-5">{data.label} — {data.eyebrow}</p></Reveal>
            <Reveal delay={0.06}><h2 className="h-display text-5xl sm:text-6xl lg:text-7xl">{data.title} <em className="text-accent">{data.titleAccent}</em></h2></Reveal>
            <Reveal delay={0.12}><p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/60">{data.intro}</p></Reveal>
          </div>
          <Reveal delay={0.15} className="lg:col-span-5 lg:pt-10">
            <div className="card p-7">
              <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">What the work helps you do</p>
              <ul className="space-y-3">
                {data.helps.map((h) => (
                  <li key={h} className="flex gap-3 text-sm leading-relaxed text-white/75">
                    <span className="mt-1.5 h-1.5 w-1.5 flex-none rounded-full bg-accent" />{h}
                  </li>
                ))}
              </ul>
              <div className="mt-6 flex flex-wrap gap-2 border-t border-white/10 pt-5">
                {data.forWho.map((w) => <span key={w} className="rounded-full bg-white/5 px-3 py-1 text-xs text-white/55">{w}</span>)}
              </div>
            </div>
          </Reveal>
        </div>

        <div className="mt-16 grid gap-px overflow-hidden rounded-3xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
          {data.services.map((s, i) => (
            <Reveal key={s.title} delay={(i % 3) * 0.06} className="group bg-ink-950 p-7 transition-colors duration-500 hover:bg-ink-900">
              <span className="font-mono text-xs text-accent">0{i + 1}</span>
              <h3 className="mt-3 font-display text-3xl leading-tight transition group-hover:text-accent">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/55">{s.text}</p>
            </Reveal>
          ))}
        </div>

        {related.length > 0 && (
          <div className="mt-16">
            <Reveal><p className="mb-6 font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">Relevant work</p></Reveal>
            <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
              {related.map((p, i) => <ProjectCard key={p.id} project={p} index={i} onOpen={setOpen} />)}
            </div>
          </div>
        )}

        <Reveal className="mt-12 flex flex-col gap-6 rounded-3xl border border-white/10 bg-white/[0.02] p-7 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-xl text-white/65">{data.pricingNote}</p>
          <div className="flex flex-wrap gap-3">
            <CtaButton cta={data.primaryCta} />
            <CtaButton cta={data.secondaryCta} variant="ghost" arrow={false} />
          </div>
        </Reveal>
      </div>
      <AnimatePresence>{open && <VideoModal project={open} onClose={() => setOpen(null)} />}</AnimatePresence>
    </section>
  )
}
