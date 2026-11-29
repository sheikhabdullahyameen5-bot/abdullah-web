import { agency, teardown } from '../data/offers.js'
import { settings } from '../data/brand.js'
import RiseText from '../components/ui/RiseText.jsx'
import Reveal from '../components/ui/Reveal.jsx'
import { ShinyButton, LiquidGlassButton } from '../components/ui/Buttons.jsx'
import Icon from '../components/ui/Icon.jsx'
import AnimatedGradient from '../components/bg/AnimatedGradient.jsx'
import FloatingPaths from '../components/bg/FloatingPaths.jsx'

export default function Agency() {
  if (!settings.showAgencySection && !settings.showTeardownOffer) return null
  return (
    <section id="agencies" className="section isolate overflow-hidden">
      {settings.showAgencySection && <FloatingPaths className="edge-fade -z-10 !bottom-auto h-[900px] opacity-90 [--edge:20%]" />}
      <div className="shell">
        {settings.showAgencySection && (
          <div className="grid gap-14 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <Reveal type="fade"><p className="eyebrow mb-6">{agency.eyebrow}</p></Reveal>
              <RiseText halftone lines={[agency.title, `*${agency.titleAccent}*`]} className="h-section" />
              <Reveal delay={0.2}><p className="lede mt-7 max-w-xl">{agency.text}</p></Reveal>
              <Reveal delay={0.3} className="mt-10"><ShinyButton cta={agency.cta} size="lg" /></Reveal>
            </div>
            <div className="space-y-6 lg:col-span-5 lg:pt-16">
              <Reveal type="right">
                <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.22em] text-white/40">Built for</p>
                <ul className="divide-y divide-white/10 border-y border-white/10">
                  {agency.for.map((x) => <li key={x} className="flex items-center justify-between py-4 text-lg">{x}<Icon name="arrowUpRight" className="h-4 w-4 text-white/30" /></li>)}
                </ul>
              </Reveal>
              <Reveal type="right" delay={0.1} className="flex flex-wrap gap-2">
                {agency.points.map((x) => <span key={x} className="chip border-gold/25 text-white/75">{x}</span>)}
              </Reveal>
            </div>
          </div>
        )}

        {settings.showTeardownOffer && (
          <Reveal type="clip" duration={1.2} className={settings.showAgencySection ? 'mt-28' : ''}>
            <div className="noise relative isolate overflow-hidden rounded-[32px] border border-gold/25 bg-[linear-gradient(120deg,rgba(255,194,4,.14),#0a0a0a_45%,#0a0a0a)] p-8 sm:p-14">
              <AnimatedGradient className="-z-10 mix-blend-screen" strength={0.9} speed={22} />
              <div className="grid items-center gap-10 lg:grid-cols-[1fr_auto]">
                <div>
                  <p className="eyebrow mb-5">Free creative teardown</p>
                  <h3 className="max-w-2xl font-display text-[clamp(1.9rem,3.6vw,3rem)] font-semibold leading-[1.05] tracking-tight">{teardown.title}</h3>
                  <p className="mt-5 max-w-2xl leading-relaxed text-white/60">{teardown.text}</p>
                </div>
                <LiquidGlassButton cta={teardown.cta} size="lg" />
              </div>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  )
}
