import { about } from '../data/site.js'
import SectionHeading from './SectionHeading.jsx'
import Reveal from './Reveal.jsx'

export default function About() {
  return (
    <section id="about" className="section border-t border-white/5 bg-ink-900/40">
      <div className="container-x grid gap-16 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <SectionHeading eyebrow="02 — About" title="Behind" italic="the cut." />
          <Reveal delay={0.1}>
            {/* EDIT: drop a portrait at /public/media/portrait.jpg and uncomment the <img> */}
            <div className="relative aspect-[4/5] max-w-sm overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-accent/30 via-ink-800 to-ink-900">
              {/* <img src="./media/portrait.jpg" alt="Portrait" className="absolute inset-0 h-full w-full object-cover" /> */}
              <div className="absolute inset-0 grid place-items-center text-center">
                <div><p className="eyebrow mb-2">Placeholder</p><p className="font-display text-2xl text-white/80">Your portrait</p></div>
              </div>
            </div>
          </Reveal>
        </div>

        <div className="lg:col-span-7 lg:pt-32">
          <Reveal><p className="h-display text-3xl leading-[1.15] sm:text-4xl lg:text-[2.6rem]">{about.heading}</p></Reveal>
          <div className="mt-8 space-y-5 text-lg leading-relaxed text-white/60">
            {about.paragraphs.map((p, i) => <Reveal key={i} delay={0.05 * i}><p>{p}</p></Reveal>)}
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            {about.principles.map((p, i) => (
              <Reveal key={p.title} delay={0.08 * i} className="card p-6 transition hover:border-accent/40">
                <span className="font-mono text-xs text-accent">0{i + 1}</span>
                <h3 className="mt-3 font-display text-2xl">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/55">{p.text}</p>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-10 flex flex-wrap items-center gap-2">
            <span className="mr-2 text-sm text-white/40">Tools</span>
            {about.tools.map((t) => <span key={t} className="rounded-full border border-white/10 px-4 py-1.5 text-sm text-white/70">{t}</span>)}
          </Reveal>
        </div>
      </div>
    </section>
  )
}
