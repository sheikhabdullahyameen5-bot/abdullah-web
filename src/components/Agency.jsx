import { agency, teardown, settings } from '../data/site.js'
import Reveal from './Reveal.jsx'
import CtaButton from './CtaButton.jsx'

export default function Agency() {
  if (!settings.showAgencySection && !settings.showTeardownOffer) return null
  return (
    <section id="agencies" className="section border-t border-white/5 bg-ink-900/40">
      <div className="container-x space-y-6">
        {settings.showAgencySection && (
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <Reveal><p className="eyebrow mb-5">{agency.eyebrow}</p></Reveal>
              <Reveal delay={0.06}><h2 className="h-display text-5xl sm:text-6xl">{agency.title} <em className="text-accent">{agency.titleAccent}</em></h2></Reveal>
              <Reveal delay={0.12}><p className="mt-6 max-w-lg text-lg leading-relaxed text-white/60">{agency.text}</p></Reveal>
              <Reveal delay={0.18} className="mt-8"><CtaButton cta={agency.cta} /></Reveal>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:col-span-6 lg:pt-12">
              <Reveal className="card p-6">
                <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">Built for</p>
                <ul className="space-y-2.5 text-sm text-white/75">{agency.for.map((x) => <li key={x}>{x}</li>)}</ul>
              </Reveal>
              <Reveal delay={0.08} className="card p-6">
                <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">What you get</p>
                <ul className="space-y-2.5 text-sm text-white/75">{agency.points.map((x) => <li key={x} className="flex gap-2"><span className="text-accent">✦</span>{x}</li>)}</ul>
              </Reveal>
            </div>
          </div>
        )}

        {settings.showTeardownOffer && (
          <Reveal className={settings.showAgencySection ? 'pt-14' : ''}>
            <div className="relative overflow-hidden rounded-3xl border border-accent/30 bg-gradient-to-br from-accent/[0.12] via-ink-900 to-ink-900 p-8 sm:p-12">
              <div className="grid items-center gap-8 lg:grid-cols-[1fr_auto]">
                <div>
                  <p className="eyebrow mb-4">Free creative teardown</p>
                  <h3 className="h-display max-w-2xl text-4xl sm:text-5xl">{teardown.title}</h3>
                  <p className="mt-4 max-w-2xl leading-relaxed text-white/60">{teardown.text}</p>
                </div>
                <CtaButton cta={teardown.cta} />
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  )
}
