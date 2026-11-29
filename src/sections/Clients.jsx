import { useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion'
import { visibleClients } from '../lib/flags.js'
import SectionHeader from '../components/ui/SectionHeader.jsx'
import Reveal from '../components/ui/Reveal.jsx'
import { PlaceholderArt } from '../components/ui/MediaFrame.jsx'

/**
 * Lumina Interactive List — large numbered rows; hovering a row reveals a
 * floating preview that follows the cursor. Hidden on the live site until real clients exist.
 */
export default function Clients() {
  const [hover, setHover] = useState(-1)
  const box = useRef(null)
  const mx = useMotionValue(0), my = useMotionValue(0)
  const x = useSpring(mx, { stiffness: 220, damping: 26 }), y = useSpring(my, { stiffness: 220, damping: 26 })
  if (!visibleClients.length) return null
  const move = (e) => { const r = box.current.getBoundingClientRect(); mx.set(e.clientX - r.left); my.set(e.clientY - r.top) }
  const placeholder = visibleClients[0]?.placeholder

  return (
    <section id="clients" className="section">
      <div className="shell">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionHeader eyebrow="Clients & collaborators" title={['Brands I’ve *worked with*']} className="!mb-0" />
          {placeholder && <p className="max-w-xs rounded-2xl border border-dashed border-gold/40 px-4 py-3 text-xs leading-relaxed text-gold/80">Review placeholder — this section stays hidden on the live site until real clients are added in <code>src/data/clients.js</code>.</p>}
        </div>
        <div ref={box} onMouseMove={move} onMouseLeave={() => setHover(-1)} className="relative mt-16 border-t border-white/10">
          {visibleClients.map((c, i) => (
            <Reveal key={c.name + i} type="up" delay={i * 0.06} amount={0.5}>
              <div onMouseEnter={() => setHover(i)}
                className="group grid grid-cols-[auto_1fr_auto] items-center gap-5 border-b border-white/10 py-6 transition-colors duration-500 sm:gap-10 sm:py-8">
                <span className="font-mono text-xs text-white/35 transition-colors group-hover:text-gold">{String(i + 1).padStart(2, '0')}</span>
                <div className="min-w-0">
                  <h3 className={`truncate font-display text-[clamp(1.75rem,5vw,4.25rem)] font-semibold leading-none tracking-tightest transition-all duration-500 group-hover:translate-x-3 ${hover !== -1 && hover !== i ? 'text-white/25' : 'text-bone'}`}>
                    {c.logo ? <img src={c.logo} alt={c.name} className="h-[0.8em] w-auto" /> : c.name}
                  </h3>
                  <p className="mt-2 text-sm text-white/45 transition group-hover:translate-x-3 sm:hidden">{c.work}</p>
                </div>
                <div className="hidden items-center gap-8 text-right sm:flex">
                  <span className="text-sm text-white/50">{c.work}</span>
                  <span className="w-12 font-mono text-xs text-white/35">{c.year}</span>
                </div>
              </div>
            </Reveal>
          ))}
          <AnimatePresence>
            {hover !== -1 && (
              <motion.div key="preview" style={{ x, y }} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.8 }}
                transition={{ duration: 0.25 }} className="pointer-events-none absolute left-0 top-0 z-20 hidden md:block">
                <div className="-translate-x-1/2 -translate-y-1/2 rotate-[-4deg] overflow-hidden rounded-2xl border border-white/15 shadow-2xl">
                  <div className="relative h-48 w-72">
                    {visibleClients[hover]?.image
                      ? <img src={visibleClients[hover].image} alt="" className="h-full w-full object-cover" />
                      : <PlaceholderArt seed={hover + 2} label={visibleClients[hover]?.placeholder ? 'Placeholder' : null} compact />}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
