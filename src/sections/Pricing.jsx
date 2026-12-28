import { pilot, plans, growthDifference, customProject, retainerTerms } from '../data/pricing.js'
import { openProjectBuilder } from '../lib/builder.js'
import { settings } from '../data/brand.js'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import Reveal from '../components/ui/Reveal.jsx'
import { GlowingShadow } from '../components/ui/Glow.jsx'
import { ShinyButton, LiquidGlassButton, GhostButton } from '../components/ui/Buttons.jsx'
import Icon from '../components/ui/Icon.jsx'
import HalftoneNebula from '../components/bg/HalftoneNebula.jsx'
import PayNow from '../components/checkout/PayNow.jsx'
import { packageForPlan } from '../data/checkout.js'

const Check = ({ dark }) => <span className={`mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full ${dark ? 'bg-black/15 text-black' : 'bg-gold/15 text-gold'}`}><Icon name="check" className="h-3 w-3" stroke={2.6} /></span>

function Plan({ plan }) {
  const f = plan.featured
  const body = (
    <article className={`relative flex h-full flex-col rounded-[30px] p-7 sm:p-9 ${f ? 'bg-gradient-to-b from-[#16130a] to-coal-900' : 'panel'}`}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-display text-2xl font-semibold tracking-tight">{plan.name}</h3>
        <span className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${f ? 'bg-gold text-black' : 'border border-white/15 text-white/55'}`}>{plan.badge}</span>
      </div>
      <p className="mt-6 flex items-baseline gap-2">
        <span className={`font-display text-6xl font-semibold tracking-tightest ${f ? 'text-gold' : ''}`}>{plan.price}</span>
        <span className="text-white/45">{plan.billing}</span>
      </p>
      <p className="mt-4 min-h-[3rem] text-sm leading-relaxed text-white/60">{plan.description}</p>
      <div className="mt-6 border-t border-white/10 pt-6">
        <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.2em] text-white/40">Included</p>
        <ul className="space-y-3 text-[15px]">
          {plan.includesPrevious && <li className="flex gap-3 font-semibold text-gold"><Check />{plan.includesPrevious}</li>}
          {(plan.deliverables || []).map((d) => <li key={d} className="flex gap-3 leading-snug text-white/85"><Check />{d}</li>)}
        </ul>
        {plan.notes?.length > 0 && <ul className="mt-5 space-y-1.5 text-xs text-white/45">{plan.notes.map((n) => <li key={n}>— {n}</li>)}</ul>}
      </div>
      <div className="mt-auto pt-7">
        {f ? <ShinyButton cta={plan.cta} className="w-full" size="lg" /> : <LiquidGlassButton cta={plan.cta} className="w-full" size="lg" />}
        {packageForPlan[plan.id] && <div className="mt-3 flex justify-center"><PayNow packageId={packageForPlan[plan.id]} /></div>}
      </div>
    </article>
  )
  return f ? <GlowingShadow className="h-full lg:-my-6">{body}</GlowingShadow> : body
}

export default function Pricing() {
  const terms = retainerTerms.filter((t) => !t.flag || settings[t.flag])
  return (
    <section id="pricing" className="section isolate overflow-hidden">
      <HalftoneNebula className="edge-fade -z-10 !bottom-auto h-[900px] opacity-90" />
      <div className="shell">
        <SectionHeader align="center" eyebrow="Pricing & engagement" title={['Clear scope.', '*Clear pricing.*']}
          intro="Start with a paid pilot, then move to a monthly production plan with defined deliverables. No hidden extras and no vague “unlimited” promises." />

        {settings.showPilot && pilot && (
          <Reveal type="scale">
            <article className="glass glass-flat relative grid gap-8 overflow-hidden rounded-[32px] p-6 sm:p-9 lg:grid-cols-12 lg:p-10">
              <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-gold/10 blur-[90px]" />
              <div className="relative lg:col-span-5">
                <span className="rounded-full border border-gold/40 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-gold">{pilot.badge}</span>
                <h3 className="mt-6 font-display text-4xl font-semibold tracking-tight">{pilot.name}</h3>
                <p className="mt-4 flex flex-wrap items-baseline gap-x-3"><span className="font-display text-6xl font-semibold tracking-tightest">{pilot.price}</span><span className="text-white/45">{pilot.billing}</span></p>
                <p className="mt-4 leading-relaxed text-white/60">{pilot.description}</p>
                <div className="mt-8 flex flex-col items-start gap-3"><ShinyButton cta={pilot.cta} size="lg" /><PayNow packageId={packageForPlan.pilot} /></div>
              </div>
              <div className="relative space-y-6 lg:col-span-7">
                <div>
                  <p className="mb-3 text-sm text-white/50">{pilot.formatsIntro}</p>
                  <ol className="space-y-2">
                    {(pilot.formats || []).map((f, i) => (
                      <li key={f} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-black/30 px-5 py-4 text-[15px]">
                        <span className="w-10 flex-none font-mono text-xs text-gold">{i === 0 ? '' : 'or '}0{i + 1}</span>{f}
                      </li>
                    ))}
                  </ol>
                </div>
                <ul className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/75">{(pilot.terms || []).map((t) => <li key={t} className="flex gap-2"><Check />{t}</li>)}</ul>
                <p className="rounded-2xl border border-gold/25 bg-gold/[0.06] px-5 py-4 text-sm leading-relaxed text-white/80">
                  <strong className="font-semibold text-gold">Credit toward your first month — </strong>{pilot.credit}
                </p>
              </div>
            </article>
          </Reveal>
        )}

        <Reveal className="mb-6 mt-14 flex items-end justify-between gap-6 lg:mt-16">
          <h3 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Monthly production</h3>
          <p className="hidden text-sm text-white/40 sm:block">Billed monthly in advance</p>
        </Reveal>
        <div className={`grid items-stretch gap-6 lg:py-6 ${plans.length >= 3 ? 'lg:grid-cols-3' : 'md:grid-cols-2'}`}>
          {plans.map((p, i) => <Reveal key={p.id} type="up" delay={i * 0.1} className="h-full"><Plan plan={p} /></Reveal>)}
        </div>

        {growthDifference?.items?.length > 0 && (
          <Reveal className="mt-8">
            <div className="rounded-[30px] border border-white/10 p-7 sm:p-10">
              <p className="mb-6 text-[11px] font-medium uppercase tracking-[0.22em] text-white/45">{growthDifference.title}</p>
              <div className="grid grid-cols-2 gap-x-5 gap-y-6 lg:grid-cols-4 lg:gap-8">
                {growthDifference.items.map((it, i) => (
                  <div key={it.title}><span className="font-mono text-xs text-gold">+0{i + 1}</span><h4 className="mt-2 font-semibold">{it.title}</h4><p className="mt-1.5 text-sm leading-relaxed text-white/55">{it.text}</p></div>
                ))}
              </div>
            </div>
          </Reveal>
        )}

        {settings.showCustomProject && customProject && (
          <Reveal className="mt-5">
            <article className="panel flex flex-col gap-8 p-7 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <h3 className="font-display text-3xl font-semibold tracking-tight">{customProject.name}</h3>
                <p className="mt-3 flex flex-wrap items-baseline gap-x-3"><span className="font-display text-4xl font-semibold tracking-tight">{customProject.price}</span><span className="text-sm text-white/45">{customProject.billing}</span></p>
                <p className="mt-3 text-sm leading-relaxed text-white/60">{customProject.description} Price depends on:</p>
                <div className="mt-4 flex flex-wrap gap-2">{customProject.factors.map((f) => <span key={f} className="chip">{f}</span>)}</div>
              </div>
              <div className="flex flex-col items-start gap-3 lg:items-end">
                <ShinyButton type="button" onClick={openProjectBuilder}>Build your custom project</ShinyButton>
                <GhostButton cta={customProject.cta} />
                <p className="text-xs text-white/40 lg:text-right">Set your own budget — Abdullah reviews every proposal.</p>
              </div>
            </article>
          </Reveal>
        )}

        {settings.showRetainerTerms && (
          <div className="mt-14">
            <Reveal><p className="mb-8 text-[11px] font-medium uppercase tracking-[0.22em] text-white/45">How monthly plans work</p></Reveal>
            <dl className="grid gap-x-10 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
              {terms.map((t, i) => (
                <Reveal key={t.title} delay={(i % 3) * 0.06} className="border-t border-white/10 pt-5">
                  <dt className="font-semibold">{t.title}</dt><dd className="mt-1.5 text-sm leading-relaxed text-white/55">{t.text}</dd>
                </Reveal>
              ))}
            </dl>
          </div>
        )}
      </div>
    </section>
  )
}
