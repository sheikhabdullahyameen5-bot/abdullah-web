import { audiences } from '../data/services.js'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import Reveal from '../components/ui/Reveal.jsx'
import SpotlightCard from '../components/ui/SpotlightCard.jsx'
import { GhostButton } from '../components/ui/Buttons.jsx'
import TopologyField from '../components/bg/TopologyField.jsx'

// Varied bento spans so the grid never reads as a row of identical cards.
const spans = ['lg:col-span-4 lg:row-span-2', 'lg:col-span-2', 'lg:col-span-2', 'lg:col-span-2', 'lg:col-span-2', 'lg:col-span-2']

/** Decorative edit timeline in the glassy-dashboard language (no data, purely visual). */
function Timeline() {
  const tracks = [[[0, 22], [26, 30], [60, 18], [82, 18]], [[8, 34], [46, 24], [74, 20]], [[0, 14], [18, 40], [62, 30]]]
  return (
    <div aria-hidden="true" className="glass mt-8 hidden rounded-2xl p-4 lg:block">
      <div className="mb-3 flex items-center justify-between font-mono text-[10px] text-white/35"><span>00:00</span><span>00:15</span><span>00:30</span><span>00:45</span></div>
      <div className="relative space-y-2">
        {tracks.map((t, r) => (
          <div key={r} className="relative h-7 rounded-md bg-white/[0.03]">
            {t.map(([l, w], k) => <span key={k} className={`absolute inset-y-0.5 rounded ${r === 1 ? 'bg-gold/70' : 'bg-white/[0.12]'} transition-all duration-700 group-hover/spot:brightness-125`} style={{ left: `${l}%`, width: `${w}%` }} />)}
          </div>
        ))}
        <span className="absolute -inset-y-2 left-[38%] w-px bg-gold shadow-[0_0_12px_#FFC204] transition-all duration-[1500ms] ease-out group-hover/spot:left-[71%]" />
      </div>
    </div>
  )
}

function Group({ a, flip }) {
  return (
    <div className="mt-14 first:mt-0 lg:mt-16">
      <Reveal className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-gold">{a.label}</p>
          <h3 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{a.eyebrow}</h3>
          <p className="mt-2 text-xs text-white/40 sm:hidden">Swipe to see all {a.services.length} →</p>
        </div>
        <GhostButton cta={a.primaryCta} />
      </Reveal>
      <div className={`rail sm:grid sm:grid-cols-2 sm:gap-4 lg:auto-rows-[minmax(170px,auto)] lg:grid-cols-6 ${flip ? 'lg:[direction:rtl]' : ''}`}>
        {a.services.map((s, i) => (
          <Reveal key={s.title} type={i === 0 ? 'scale' : 'up'} delay={(i % 3) * 0.07} className={`rail-item ${spans[i] || ''} [direction:ltr]`}>
            <SpotlightCard className={`flex h-full flex-col justify-between p-6 sm:p-7 ${i === 0 ? 'lg:p-9' : ''}`}>
              <div className="flex items-start justify-between gap-4">
                <span className="font-mono text-xs text-white/35">{String(i + 1).padStart(2, '0')}</span>
              </div>
              {i === 0 && <Timeline />}
              <div className="mt-6 sm:mt-8">
                <h4 className={`font-display font-semibold tracking-tight ${i === 0 ? 'text-4xl sm:text-5xl' : 'text-2xl'}`}>{s.title}</h4>
                <p className={`mt-3 leading-relaxed text-white/55 ${i === 0 ? 'max-w-md text-lg' : 'text-sm'}`}>{s.text}</p>
              </div>
            </SpotlightCard>
          </Reveal>
        ))}
      </div>
    </div>
  )
}

export default function Services() {
  return (
    <section id="services" className="section isolate overflow-x-clip">
      <div aria-hidden="true" className="fade-y-soft pointer-events-none absolute inset-0 -z-20 bg-[radial-gradient(70%_50%_at_50%_50%,#0a0a0a,transparent)]" />
      <TopologyField fade className="-z-10 !-top-56 opacity-80" />
      <div className="shell">
        <SectionHeader eyebrow="Services" title={['Organised around', 'what your *team needs.*']} intro="Two service groups, one standard of quality. The exact scope always comes from your plan or project agreement." />
        <Group a={audiences.saas} />
        <Group a={audiences.performance} flip />
      </div>
    </section>
  )
}
