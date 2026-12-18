import { useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { categories, categoryIntros, projects } from '../data/projects.js'
import Reveal from '../components/ui/Reveal.jsx'
import RiseText from '../components/ui/RiseText.jsx'
import MediaFrame from '../components/ui/MediaFrame.jsx'
import VideoModal from '../components/ui/VideoModal.jsx'
import LiquidGlassTabBar from '../components/ui/LiquidGlassTabBar.jsx'
import Icon from '../components/ui/Icon.jsx'
import OrbitalSphere from '../components/bg/OrbitalSphere.jsx'
import WaveBackground from '../components/bg/WaveBackground.jsx'

// Scattered About composition: slot positions (% of the stage) on desktop.
const slots = [
  { l: 2, t: 6, w: 24, r: -6, s: -60 }, { l: 72, t: 2, w: 22, r: 5, s: -120 }, { l: 6, t: 58, w: 18, r: 4, s: -30 },
  { l: 76, t: 56, w: 20, r: -4, s: -90 }, { l: 30, t: 74, w: 16, r: -3, s: -150 }, { l: 54, t: 76, w: 15, r: 6, s: -40 }, { l: 40, t: 0, w: 14, r: 3, s: -100 },
]

function Scattered({ items, onOpen }) {
  const stage = useRef(null)
  const { scrollYProgress } = useScroll({ target: stage, offset: ['start end', 'end start'] })
  return (
    <div ref={stage} className="relative mx-auto hidden h-[820px] max-w-[1320px] lg:block">
      {items.slice(0, slots.length).map((p, i) => <ScatterItem key={p.id} p={p} i={i} slot={slots[i]} progress={scrollYProgress} onOpen={onOpen} />)}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[760px] w-[760px] -translate-x-1/2 -translate-y-1/2 opacity-70">
        <OrbitalSphere scale={0.34} />
      </div>
      <div className="pointer-events-none absolute inset-0 grid place-items-center">
        <div className="text-center">
          <Reveal type="fade"><p className="eyebrow mb-6 justify-center">Selected work</p></Reveal>
          <RiseText halftone lines={['Stories that', '*hold attention.*']} className="pointer-events-auto h-section text-[clamp(3rem,6.4vw,6rem)]" />
          <Reveal delay={0.3}><p className="mx-auto mt-6 max-w-sm text-white/55">Hover to preview. Click any piece to watch.</p></Reveal>
        </div>
      </div>
    </div>
  )
}
function ScatterItem({ p, i, slot, progress, onOpen }) {
  const y = useTransform(progress, [0, 1], [0, slot.s])
  return (
    <motion.button style={{ left: `${slot.l}%`, top: `${slot.t}%`, width: `${slot.w}%`, y, rotate: slot.r }}
      initial={{ opacity: 0, scale: 0.8, filter: 'blur(10px)' }} whileInView={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 1.1, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
      whileHover={{ rotate: 0, scale: 1.06, zIndex: 30 }} onClick={() => onOpen(p)} aria-label={`Watch ${p.title}`} data-magnetic
      className="focus-ring group absolute z-10 rounded-[22px] text-left shadow-[0_30px_60px_-25px_rgba(0,0,0,.9)]">
      <MediaFrame project={p} seed={i} aspect={p.aspect === 'wide' ? 'wide' : p.aspect === 'tall' ? 'portrait' : 'square'} compact />
      <span className="absolute inset-x-0 bottom-0 flex translate-y-2 items-center justify-between gap-2 rounded-b-[22px] bg-gradient-to-t from-black/90 to-transparent p-4 pt-10 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100">
        <span className="truncate text-sm font-medium">{p.title}</span><Icon name="play" fill className="h-3.5 w-3.5 flex-none text-gold" />
      </span>
    </motion.button>
  )
}

const gridCols = { wide: 'sm:grid-cols-2 lg:grid-cols-3', tall: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4', square: 'grid-cols-2 lg:grid-cols-3', mixed: 'grid-cols-2 lg:grid-cols-4' }

/** Category grid — card shape follows the footage (16:9, 9:16 Reels, 1:1 social). Hover plays the preview loop. */
function PortfolioGrid({ items, onOpen }) {
  const shape = items.every((p) => p.aspect === 'tall') ? 'tall' : items.every((p) => p.aspect === 'square') ? 'square' : items.every((p) => p.aspect === 'wide') ? 'wide' : 'mixed'
  // Mixed categories: 16:9 cards span two columns and 9:16 cards one, so a vertical video sits beside
  // a landscape one at a balanced size instead of towering over it.
  return (
    <div className={`grid items-start gap-4 sm:gap-5 ${gridCols[shape]}`}>
      {items.map((p, i) => (
        <motion.div key={p.id} className={shape === 'mixed' && p.aspect === 'wide' ? 'col-span-2' : undefined} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}>
          <button type="button" onClick={() => onOpen(p)} aria-label={`Watch ${p.title}`} className="focus-ring group block w-full text-left">
            <div className="relative rounded-[22px] bg-white/[0.06] p-1.5 transition-colors duration-500 group-hover:bg-gold/90">
              <MediaFrame project={p} seed={i + 2} rounded="rounded-[17px]" compact={p.aspect !== 'wide'} />
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 grid place-items-center">
                <span className="grid h-14 w-14 scale-90 place-items-center rounded-full bg-black/55 text-gold opacity-0 ring-1 ring-gold/40 backdrop-blur-sm transition-all duration-500 group-hover:scale-100 group-hover:opacity-100">
                  <Icon name="play" fill className="ml-0.5 h-5 w-5" />
                </span>
              </span>
            </div>
            <div className="mt-3 px-1">
              <p className="truncate font-semibold tracking-tight transition-colors group-hover:text-gold">{p.title}</p>
              {p.delivered?.length > 0 && <p className="mt-0.5 truncate text-xs text-white/45">{p.delivered.join(' · ')}</p>}
            </div>
          </button>
        </motion.div>
      ))}
    </div>
  )
}

export default function Work() {
  const [cat, setCat] = useState(categories[0])
  const [open, setOpen] = useState(null)
  const sorted = useMemo(() => [...projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured)), [])
  // Tabs in the fixed category order; categories without projects are skipped.
  const tabs = useMemo(() => categories.filter((c) => projects.some((p) => p.category === c)), [])
  const visible = projects.filter((p) => p.category === cat)
  useEffect(() => {
    const on = (e) => { const p = projects.find((x) => x.id === e.detail); if (p) setOpen(p) }
    window.addEventListener('work:open', on)
    return () => window.removeEventListener('work:open', on)
  }, [])

  return (
    <section id="work" className="section isolate overflow-hidden">
      {/* overflow-anchor: none — this layer is pinned to the section's bottom, so Chrome must not use it
          as the scroll anchor, or the page jumps when the category grid changes height. */}
      <WaveBackground className="edge-fade-top -z-10 opacity-90 [overflow-anchor:none]" />
      <Scattered items={sorted} onOpen={setOpen} />

      {/* Mobile / tablet composition */}
      <div className="shell relative isolate lg:hidden">
        <div className="pointer-events-none absolute -right-24 -top-16 -z-10 h-80 w-80 opacity-60 sm:right-0"><OrbitalSphere scale={0.32} /></div>
        <Reveal type="fade"><p className="eyebrow mb-6">Selected work</p></Reveal>
        <RiseText halftone lines={['Stories that', '*hold attention.*']} className="h-section" />
        <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4">
          {sorted.slice(0, 4).map((p, i) => (
            <Reveal key={p.id} type="scale" delay={i * 0.06} className={i % 2 ? 'mt-10' : ''}>
              <button onClick={() => setOpen(p)} className="focus-ring group block w-full text-left" aria-label={`Watch ${p.title}`}>
                <MediaFrame project={p} seed={i} aspect="portrait" compact rounded="rounded-2xl" />
                <p className="mt-2 truncate text-sm text-white/60">{p.title}</p>
              </button>
            </Reveal>
          ))}
        </div>
      </div>

      <div className="shell mt-14 lg:mt-8">
        <Reveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <h3 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">Browse by type</h3>
          <LiquidGlassTabBar size="sm" label="Filter work by category" value={cat} onChange={setCat} tabs={tabs} />
        </Reveal>
      </div>
      <div className="shell mt-8">
        {categoryIntros[cat] && <p key={`intro-${cat}`} className="mb-6 max-w-2xl text-white/55">{categoryIntros[cat]}</p>}
        {visible.length ? <PortfolioGrid key={`grid-${cat}`} items={visible} onOpen={setOpen} /> : <p className="text-white/50">No projects in this category yet.</p>}
      </div>
      <AnimatePresence>{open && <VideoModal project={open} onClose={() => setOpen(null)} />}</AnimatePresence>
    </section>
  )
}
