import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { process } from '../data/process.js'
import { useIsDesktop, useReducedMotion } from '../lib/hooks.js'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import Reveal from '../components/ui/Reveal.jsx'
import AnimatedGradient from '../components/bg/AnimatedGradient.jsx'
import DataRain from '../components/bg/DataRain.jsx'

function StageCard({ s, i, total, active = true }) {
  return (
    <div className={`glass glass-flat relative flex h-full flex-col overflow-hidden rounded-[30px] p-7 transition-colors duration-500 sm:p-9 ${active ? '' : 'opacity-70'}`}>
      <div className="pointer-events-none absolute -right-16 -top-16 h-44 w-44 rounded-full bg-gold/10 blur-3xl" />
      <div className="relative flex items-center justify-between">
        <span className="rounded-full border border-gold/30 bg-gold/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-gold">{s.tag}</span>
        <span className="font-mono text-xs text-white/40">Stage {i + 1}/{total}</span>
      </div>
      <p className="relative mt-auto pt-10 font-display sm:pt-14 text-[5.5rem] font-semibold leading-none tracking-tightest text-stroke">{String(i + 1).padStart(2, '0')}</p>
      <h3 className="relative mt-4 font-display text-3xl font-semibold tracking-tight">{s.title}</h3>
      <p className="relative mt-3 leading-relaxed text-white/60">{s.text}</p>
      <div className="relative mt-8 flex gap-1.5" aria-hidden="true">
        {Array.from({ length: total }).map((_, k) => <span key={k} className={`h-1 flex-1 rounded-full ${k <= i ? 'bg-gold' : 'bg-white/10'}`} />)}
      </div>
    </div>
  )
}

/** Process — a glass production board. Desktop: pinned horizontal scroll through the stages. */
export default function Process() {
  const desktop = useIsDesktop()
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0.05, 0.95], ['0%', `-${(process.length - 2.2) * 100 / process.length}%`])
  const bar = useTransform(scrollYProgress, [0.05, 0.95], ['0%', '100%'])

  if (desktop && !reduce) {
    return (
      <section id="process" ref={ref} className="relative" style={{ height: `${process.length * 40}vh` }}>
        <div className="sticky top-0 isolate flex h-screen flex-col justify-center overflow-hidden">
          <div className="edge-fade pointer-events-none absolute inset-0 -z-10 overflow-hidden [--edge:22%]">
            <AnimatedGradient speed={34} />
            <DataRain className="opacity-60" />
          </div>
          <div className="shell">
            <SectionHeader eyebrow="How it works" title={['Organised,', '*not complicated.*']} className="!mb-10" />
          </div>
          <div className="pl-[max(6rem,calc((100vw-1320px)/2+7rem))]">
            <motion.div style={{ x, width: `${process.length * 30}vw` }} className="flex gap-6">
              {process.map((s, i) => <div key={s.title} className="h-[420px] flex-1"><StageCard s={s} i={i} total={process.length} /></div>)}
            </motion.div>
          </div>
          <div className="shell mt-10">
            <div className="h-px w-full bg-white/10"><motion.div style={{ width: bar }} className="h-px bg-gold" /></div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section id="process" className="section isolate overflow-hidden">
      <div className="edge-fade pointer-events-none absolute inset-0 -z-10 overflow-hidden [--edge:14%]">
        <AnimatedGradient speed={34} />
        <DataRain className="opacity-50" />
      </div>
      <div className="shell">
        <SectionHeader eyebrow="How it works" title={['Organised,', '*not complicated.*']} />
        <p className="-mt-6 mb-5 text-xs text-white/40 sm:hidden">Swipe through all {process.length} stages →</p>
        <div className="rail sm:grid sm:grid-cols-2 sm:gap-4">
          {process.map((s, i) => <Reveal key={s.title} type="up" delay={(i % 2) * 0.08} className={`rail-item ${i === process.length - 1 ? 'sm:col-span-2' : ''}`}><StageCard s={s} i={i} total={process.length} /></Reveal>)}
        </div>
      </div>
    </section>
  )
}
