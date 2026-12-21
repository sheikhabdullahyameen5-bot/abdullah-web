import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { audiences } from '../data/services.js'
import { projects } from '../data/projects.js'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import Reveal from '../components/ui/Reveal.jsx'
import LiquidGlassTabBar from '../components/ui/LiquidGlassTabBar.jsx'
import { ShinyButton, GhostButton } from '../components/ui/Buttons.jsx'
import MediaFrame from '../components/ui/MediaFrame.jsx'
import Icon from '../components/ui/Icon.jsx'
import GlassRibbons from '../components/bg/GlassRibbons.jsx'

/** Two buyer paths, switched with the Liquid Glass Tab Bar. */
export default function Paths() {
  const [path, setPath] = useState('saas')
  useEffect(() => {
    const on = (e) => setPath(e.detail)
    window.addEventListener('paths:select', on)
    return () => window.removeEventListener('paths:select', on)
  }, [])
  const a = audiences[path]
  const related = projects.filter((p) => (p.paths || []).includes(path)).slice(0, 3)
  // Show 16:9 work uncropped; square crops cut off the on-screen text in wide footage.
  const rowAspect = related.every((p) => p.aspect === 'wide') ? 'wide' : 'square'

  return (
    <section id="paths" className="section isolate overflow-hidden">
      <GlassRibbons className="edge-fade -z-10" />
      <div className="shell">
        <SectionHeader eyebrow="Who it’s for" title={['Two kinds of teams.', '*One studio.*']} intro="Choose your path — the services, work and next step change with it." />
        <Reveal type="fade">
          <LiquidGlassTabBar label="Choose your team type" value={path} onChange={setPath}
            tabs={[{ value: 'saas', label: 'SaaS & Product' }, { value: 'performance', label: 'Performance & E‑commerce' }]} />
        </Reveal>

        <div className="relative mt-10">
          <AnimatePresence mode="wait">
            <motion.div key={path} initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }} animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }} exit={{ opacity: 0, y: -16, filter: 'blur(6px)' }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} className="glass relative overflow-hidden rounded-[32px] p-6 sm:p-9 lg:p-12">
              <div className={`pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full blur-[110px] ${path === 'saas' ? 'bg-white/[0.07]' : 'bg-gold/15'}`} />
              <div className="relative grid gap-10 lg:grid-cols-12">
                <div className="lg:col-span-7">
                  <p className="font-mono text-xs uppercase tracking-[0.25em] text-white/40">{a.label} — {a.eyebrow}</p>
                  <h3 className="mt-5 font-display text-[clamp(2rem,4.4vw,3.75rem)] font-semibold leading-[1] tracking-tightest">
                    {a.title} <span className="accent">{a.titleAccent}</span>
                  </h3>
                  <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/60">{a.intro}</p>
                  <div className="mt-8 flex flex-wrap gap-2">{a.forWho.map((w) => <span key={w} className="chip">{w}</span>)}</div>
                  <div className="mt-8 flex flex-wrap gap-3">
                    <ShinyButton cta={a.primaryCta} />
                    <GhostButton cta={a.secondaryCta} />
                  </div>
                </div>
                <div className="lg:col-span-5">
                  <p className="mb-5 text-[11px] font-medium uppercase tracking-[0.25em] text-white/40">What the work helps you do</p>
                  <ul className="space-y-3.5">
                    {a.helps.map((h, i) => (
                      <motion.li key={h} initial={{ opacity: 0, x: 16 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.15 + i * 0.06 }}
                        className="flex gap-3 text-[15px] leading-snug text-white/80">
                        <span className="mt-0.5 grid h-5 w-5 flex-none place-items-center rounded-full bg-gold/15 text-gold"><Icon name="check" className="h-3 w-3" stroke={2.4} /></span>{h}
                      </motion.li>
                    ))}
                  </ul>
                  <p className="mt-8 rounded-2xl border border-white/10 bg-black/30 p-4 text-sm leading-relaxed text-white/55">{a.pricingNote}</p>
                </div>
              </div>
              {related.length > 0 && (
                <div className="relative mt-10 grid grid-cols-3 gap-3 sm:gap-4">
                  {related.map((p, i) => (
                    <a key={p.id} href="#work" onClick={(e) => { e.preventDefault(); window.dispatchEvent(new CustomEvent('work:open', { detail: p.id })) }} className="group block">
                      <MediaFrame project={p} seed={i + (path === 'saas' ? 1 : 5)} aspect={rowAspect} compact hoverPlay rounded="rounded-2xl" className={rowAspect === 'wide' ? 'max-sm:[&_span]:hidden' : ''} />
                      <p className="mt-2 line-clamp-2 text-xs leading-snug text-white/50 transition group-hover:text-gold sm:text-sm">{p.title}</p>
                    </a>
                  ))}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
