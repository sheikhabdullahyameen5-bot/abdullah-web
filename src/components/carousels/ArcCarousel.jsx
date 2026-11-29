import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useMedia } from '../../lib/hooks.js'
import Icon from '../ui/Icon.jsx'

/**
 * Cue Chained Spring Arc Carousel — cards ride a large arc around a pivot far
 * below. Moves with springs; each card follows the one before it with a short
 * delay, so the chain swings like a cue. Swipe/drag, arrows, ←/→ keys.
 */
export default function ArcCarousel({ items, renderItem, onOpen, label = 'Carousel', cardClass = 'w-[260px] sm:w-[300px]' }) {
  const [active, setActive] = useState(0)
  const reduce = useReducedMotion()
  const narrow = useMedia('(max-width: 640px)')
  const n = items.length
  useEffect(() => { if (active > n - 1) setActive(0) }, [n, active])
  const go = (d) => setActive((a) => Math.max(0, Math.min(n - 1, a + d)))
  const step = narrow ? 24 : 13
  const radius = narrow ? 900 : 1700

  return (
    <div role="region" aria-roledescription="carousel" aria-label={label}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}>
      <motion.div className="relative h-[460px] touch-pan-y overflow-hidden sm:h-[520px]"
        onPanEnd={(_, info) => { if (Math.abs(info.offset.x) > 40) go(info.offset.x < 0 ? Math.max(1, Math.round(-info.offset.x / 220)) : -Math.max(1, Math.round(info.offset.x / 220))) }}>
        {items.map((item, i) => {
          const d = i - active
          const ad = Math.abs(d)
          return (
            <motion.div key={item.id || i} className={`absolute left-1/2 top-6 -ml-[130px] sm:-ml-[150px] ${cardClass}`}
              style={{ transformOrigin: `50% ${radius}px`, zIndex: 50 - ad }}
              initial={false}
              animate={{ rotate: d * step, scale: d === 0 ? 1 : 0.86, opacity: ad > 4 ? 0 : 1 - ad * 0.16 }}
              transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 170, damping: 20, mass: 0.8, delay: ad * 0.035 }}>
              <button className="focus-ring block w-full text-left" aria-label={d === 0 ? `Open ${item.title}` : `Show ${item.title}`}
                tabIndex={ad > 2 ? -1 : 0} onClick={() => (d === 0 ? onOpen?.(item) : setActive(i))}>
                {renderItem(item, d === 0, i)}
              </button>
            </motion.div>
          )
        })}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-black to-transparent sm:w-40" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-black to-transparent sm:w-40" />
      </motion.div>
      <div className="mt-2 flex items-center justify-center gap-5">
        <button onClick={() => go(-1)} disabled={active === 0} aria-label="Previous" data-magnetic className="focus-ring glass grid h-12 w-12 place-items-center rounded-full text-white/80 transition hover:text-gold disabled:opacity-30"><Icon name="chevL" /></button>
        <span className="min-w-16 text-center font-mono text-xs tracking-widest text-white/50" aria-live="polite">{String(active + 1).padStart(2, '0')} / {String(n).padStart(2, '0')}</span>
        <button onClick={() => go(1)} disabled={active === n - 1} aria-label="Next" data-magnetic className="focus-ring glass grid h-12 w-12 place-items-center rounded-full text-white/80 transition hover:text-gold disabled:opacity-30"><Icon name="chevR" /></button>
      </div>
    </div>
  )
}
