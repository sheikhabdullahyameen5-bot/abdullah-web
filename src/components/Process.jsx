import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { process } from '../data/site.js'
import SectionHeading from './SectionHeading.jsx'

export default function Process() {
  const root = useRef(null)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.process-line', { scaleY: 0 }, { scaleY: 1, ease: 'none', transformOrigin: 'top', scrollTrigger: { trigger: '.process-list', start: 'top 70%', end: 'bottom 70%', scrub: true } })
      gsap.utils.toArray('.process-step').forEach((el) => {
        gsap.from(el, { opacity: 0.15, x: 30, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 82%' } })
      })
    }, root)
    return () => ctx.revert()
  }, [])

  return (
    <section id="process" ref={root} className="section border-t border-white/5 bg-ink-900/40">
      <div className="container-x">
        <SectionHeading eyebrow="How it works" title="Organised, not" italic="complicated." intro="A simple, repeatable way of working — the same for a pilot as for a monthly plan." />
        <ol className="process-list relative ml-3 sm:ml-0 sm:max-w-4xl lg:ml-auto lg:mr-0">
          <span className="absolute left-0 top-2 h-[calc(100%-1rem)] w-px bg-white/10 sm:left-[2.15rem]" />
          <span className="process-line absolute left-0 top-2 h-[calc(100%-1rem)] w-px bg-accent sm:left-[2.15rem]" />
          {process.map((p, i) => (
            <li key={p.title} className="process-step relative pb-14 pl-10 last:pb-0 sm:pl-24">
              <span className="absolute -left-[0.45rem] top-1.5 grid h-3.5 w-3.5 place-items-center rounded-full border border-accent bg-ink-950 sm:left-[1.7rem]" />
              <span className="font-mono text-xs text-accent">STEP 0{i + 1}</span>
              <h3 className="mt-2 font-display text-4xl sm:text-5xl">{p.title}</h3>
              <p className="mt-3 max-w-xl leading-relaxed text-white/55">{p.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
