import { about } from '../data/site.js'
import Reveal from './Reveal.jsx'

export default function About() {
  return (
    <section id="about" className="section border-t border-white/5">
      <div className="container-x grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Reveal><p className="eyebrow mb-5">About</p></Reveal>
          <Reveal delay={0.06}><h2 className="h-display text-5xl sm:text-6xl lg:text-7xl">{about.title} <em className="text-accent">{about.titleAccent}</em></h2></Reveal>
          {about.portrait && (
            <Reveal delay={0.12} className="mt-10">
              <img src={about.portrait} alt={`Portrait`} loading="lazy" className="aspect-[4/5] w-full max-w-sm rounded-3xl border border-white/10 object-cover" />
            </Reveal>
          )}
        </div>
        <div className="lg:col-span-7 lg:pt-6">
          <div className="space-y-5 text-lg leading-relaxed text-white/65">
            {about.paragraphs.map((p, i) => <Reveal key={i} delay={0.05 * i}><p>{p}</p></Reveal>)}
          </div>
          <div className="mt-12 grid gap-4 sm:grid-cols-2">
            {about.principles.map((p, i) => (
              <Reveal key={p.title} delay={0.06 * i} className="card p-6 transition hover:border-accent/40">
                <span className="font-mono text-xs text-accent">0{i + 1}</span>
                <h3 className="mt-3 font-display text-2xl">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/55">{p.text}</p>
              </Reveal>
            ))}
          </div>
          {about.tools.length > 0 && (
            <Reveal className="mt-10 flex flex-wrap items-center gap-2">
              <span className="mr-2 text-sm text-white/40">Tools</span>
              {about.tools.map((t) => <span key={t} className="rounded-full border border-white/10 px-4 py-1.5 text-sm text-white/70">{t}</span>)}
            </Reveal>
          )}
        </div>
      </div>
    </section>
  )
}
