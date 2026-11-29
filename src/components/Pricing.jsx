import { pilot, plans, growthDifference, customProject, retainerTerms, settings } from '../data/site.js'
import SectionHeading from './SectionHeading.jsx'
import Reveal from './Reveal.jsx'
import CtaButton from './CtaButton.jsx'

const Check = ({ accent }) => (
  <svg viewBox="0 0 20 20" className={`mt-0.5 h-4 w-4 flex-none ${accent ? 'text-ink-950' : 'text-accent'}`} fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M4 10.5l4 4 8-9" /></svg>
)

function PlanCard({ plan, i }) {
  const f = plan.featured
  return (
    <Reveal delay={i * 0.08} className={`relative h-full ${f ? 'lg:-my-4' : ''}`}>
      <article className={`relative flex h-full flex-col rounded-3xl p-7 sm:p-8 transition-all duration-500 hover:-translate-y-1 ${f
        ? 'bg-accent text-ink-950 shadow-[0_40px_80px_-30px_rgba(255,91,46,.55)]'
        : 'card hover:border-white/25'}`}>
        <div className="flex items-center justify-between gap-3">
          <h3 className="font-display text-4xl">{plan.name}</h3>
          <span className={`rounded-full px-3 py-1 font-mono text-[10px] uppercase tracking-widest ${f ? 'bg-ink-950 text-accent' : 'border border-white/15 text-white/55'}`}>{plan.badge}</span>
        </div>
        <p className="mt-6 flex items-baseline gap-2">
          <span className="font-display text-6xl leading-none">{plan.price}</span>
          <span className={f ? 'text-ink-950/70' : 'text-white/45'}>{plan.billing}</span>
        </p>
        <p className={`mt-4 text-sm leading-relaxed ${f ? 'text-ink-950/80' : 'text-white/60'}`}>{plan.description}</p>

        <ul className={`mt-6 space-y-3 border-t pt-6 text-sm ${f ? 'border-ink-950/15' : 'border-white/10'}`}>
          {plan.includesPrevious && <li className="flex gap-3 font-medium"><Check accent={f} />{plan.includesPrevious}</li>}
          {(plan.deliverables || []).map((d) => <li key={d} className="flex gap-3 leading-snug"><Check accent={f} />{d}</li>)}
        </ul>
        {plan.notes?.length > 0 && (
          <ul className={`mt-4 space-y-1.5 text-xs ${f ? 'text-ink-950/65' : 'text-white/40'}`}>
            {plan.notes.map((n) => <li key={n}>— {n}</li>)}
          </ul>
        )}
        <div className="mt-auto pt-8">
          <CtaButton cta={plan.cta} variant={f ? 'ghost' : 'ghost'}
            className={`w-full ${f ? '!border-ink-950 !bg-ink-950 !text-bone hover:!bg-ink-800' : ''}`} />
        </div>
      </article>
    </Reveal>
  )
}

export default function Pricing() {
  const terms = retainerTerms.filter((t) => !t.flag || settings[t.flag])
  return (
    <section id="pricing" className="section border-t border-white/5">
      <div className="container-x">
        <SectionHeading eyebrow="Pricing & engagement" title="Clear scope." italic="Clear pricing." intro="Start with a paid pilot, then move to a monthly production plan with defined deliverables. No surprise extras — and no vague “unlimited” promises." />

        {/* Paid pilot */}
        {settings.showPilot && pilot && <Reveal>
          <article className="card relative grid gap-8 overflow-hidden p-7 sm:p-10 lg:grid-cols-12">
            <div className="pointer-events-none absolute -left-20 -top-20 h-60 w-60 rounded-full bg-accent/15 blur-[90px]" />
            <div className="relative lg:col-span-5">
              <span className="rounded-full border border-accent/40 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-accent">{pilot.badge}</span>
              <h3 className="mt-5 font-display text-5xl">{pilot.name}</h3>
              <p className="mt-4 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-display text-6xl leading-none">{pilot.price}</span>
                <span className="text-white/45">{pilot.billing}</span>
              </p>
              <p className="mt-4 leading-relaxed text-white/60">{pilot.description}</p>
              <div className="mt-7 hidden lg:block"><CtaButton cta={pilot.cta} /></div>
            </div>
            <div className="relative space-y-6 lg:col-span-7">
              <div>
                <p className="mb-3 text-sm text-white/50">{pilot.formatsIntro}</p>
                <ol className="space-y-2">
                  {(pilot.formats || []).map((f, i) => (
                    <li key={f} className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm">
                      <span className="font-mono text-xs text-accent">{i === 0 ? '' : 'or '}0{i + 1}</span>{f}
                    </li>
                  ))}
                </ol>
              </div>
              <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/70">
                {(pilot.terms || []).map((t) => <li key={t} className="flex gap-2"><Check />{t}</li>)}
              </ul>
              <p className="rounded-2xl border border-emerald-400/20 bg-emerald-400/[0.06] px-4 py-3 text-sm leading-relaxed text-emerald-200/90">
                <strong className="font-medium text-emerald-300">Credit toward your first month — </strong>{pilot.credit}
              </p>
              <div className="lg:hidden"><CtaButton cta={pilot.cta} className="w-full" /></div>
            </div>
          </article>
        </Reveal>}

        {/* Monthly plans */}
        <div className="mb-6 mt-20 flex items-end justify-between gap-6">
          <Reveal><h3 className="h-display text-4xl sm:text-5xl">Monthly production</h3></Reveal>
          <Reveal><p className="hidden text-sm text-white/40 sm:block">Billed monthly in advance</p></Reveal>
        </div>
        <div className={`grid items-stretch gap-5 lg:py-4 ${plans.length === 2 ? 'md:grid-cols-2' : plans.length >= 4 ? 'md:grid-cols-2 xl:grid-cols-4' : 'lg:grid-cols-3'}`}>
          {plans.map((p, i) => <PlanCard key={p.id} plan={p} i={i} />)}
        </div>

        {/* Growth vs Core */}
        {growthDifference?.items?.length > 0 && <Reveal className="mt-10">
          <div className="rounded-3xl border border-white/10 p-7 sm:p-8">
            <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">{growthDifference.title}</p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {growthDifference.items.map((it, i) => (
                <div key={it.title}>
                  <span className="font-mono text-xs text-accent">+0{i + 1}</span>
                  <h4 className="mt-2 font-medium">{it.title}</h4>
                  <p className="mt-1 text-sm leading-relaxed text-white/55">{it.text}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>}

        {/* Custom SaaS projects */}
        {settings.showCustomProject && customProject && <Reveal className="mt-5">
          <article className="card flex flex-col gap-6 p-7 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-xl">
              <h3 className="font-display text-3xl">{customProject.name}</h3>
              <p className="mt-2 flex flex-wrap items-baseline gap-x-3"><span className="font-display text-4xl">{customProject.price}</span><span className="text-sm text-white/45">{customProject.billing}</span></p>
              <p className="mt-3 text-sm leading-relaxed text-white/60">{customProject.description} Price depends on:</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {customProject.factors.map((f) => <span key={f} className="rounded-full bg-white/5 px-3 py-1 text-xs text-white/60">{f}</span>)}
              </div>
            </div>
            <CtaButton cta={customProject.cta} variant="ghost" />
          </article>
        </Reveal>}

        {/* Terms */}
        {settings.showRetainerTerms && (
          <div className="mt-16">
            <Reveal><p className="mb-6 font-mono text-[11px] uppercase tracking-[0.2em] text-white/40">How monthly plans work</p></Reveal>
            <dl className="grid gap-x-10 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
              {terms.map((t, i) => (
                <Reveal key={t.title} delay={(i % 3) * 0.05} className="border-t border-white/10 pt-4">
                  <dt className="text-sm font-medium">{t.title}</dt>
                  <dd className="mt-1 text-sm leading-relaxed text-white/50">{t.text}</dd>
                </Reveal>
              ))}
            </dl>
          </div>
        )}
      </div>
    </section>
  )
}
