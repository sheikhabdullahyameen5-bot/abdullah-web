import { useCallback, useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useMedia } from '../../lib/hooks.js'
import Icon from '../ui/Icon.jsx'
import useInViewPause from '../bg/useInViewPause.js'

/**
 * Warp Carousel — cards travel through 3D space: the active card faces you,
 * neighbours bend away with perspective, depth blur and warp.
 * Controls: arrows, dots, swipe/drag, ←/→ keys. Auto-advances, pauses on hover/focus.
 */
export default function WarpCarousel({ items, renderItem, label = 'Carousel', autoplay = 7000 }) {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)
  const [viewRef, offscreen] = useInViewPause()
  const reduce = useReducedMotion()
  const narrow = useMedia('(max-width: 640px)')
  const n = items.length
  const go = useCallback((d) => setActive((a) => (a + d + n) % n), [n])

  useEffect(() => {
    // one-shot timer re-armed after every slide change, so a manual move always
    // gets a full interval before the next auto-advance; idle while off-screen
    if (!autoplay || paused || offscreen || reduce || n < 2) return
    const t = setTimeout(() => go(1), autoplay)
    return () => clearTimeout(t)
  }, [autoplay, paused, offscreen, reduce, n, go, active])

  const offset = (i) => { let d = i - active; if (d > n / 2) d -= n; if (d < -n / 2) d += n; return d }

  return (
    <div ref={viewRef} role="region" aria-roledescription="carousel" aria-label={label}
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}>
      <motion.div className="relative mx-auto h-[440px] w-full touch-pan-y [perspective:1600px] sm:h-[420px]"
        onPanEnd={(_, info) => { if (Math.abs(info.offset.x) > 50) go(info.offset.x < 0 ? 1 : -1) }}>
        {items.map((item, i) => {
          const d = offset(i)
          const ad = Math.abs(d)
          const hidden = ad > 2
          return (
            <motion.div key={i} aria-hidden={d !== 0} aria-roledescription="slide" aria-label={`${i + 1} of ${n}`}
              className="absolute left-1/2 top-1/2 w-[min(84vw,560px)] [transform-style:preserve-3d]"
              style={{ zIndex: 10 - ad, pointerEvents: hidden ? 'none' : 'auto' }}
              initial={false}
              animate={{
                x: `calc(-50% + ${d * (narrow ? 78 : 62)}%)`, y: '-50%',
                rotateY: d * -38, z: -ad * 260, scale: 1 - ad * 0.1, skewY: d * -2,
                opacity: hidden ? 0 : 1 - ad * 0.32,
              }}
              transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 130, damping: 22, mass: 0.9 }}
              onClick={() => d !== 0 && setActive(i)}>
              {/* depth blur painted into the card (not re-applied by the GPU every frame) */}
              <div style={{ filter: ad ? `blur(${ad * 2.5}px)` : 'none', transition: reduce ? 'none' : 'filter .8s cubic-bezier(.16,1,.3,1)' }}>
                {renderItem(item, d === 0, i)}
              </div>
            </motion.div>
          )
        })}
      </motion.div>

      <div className="mt-10 flex items-center justify-center gap-6">
        <button onClick={() => go(-1)} aria-label="Previous" data-magnetic className="focus-ring glass glass-flat grid h-12 w-12 place-items-center rounded-full text-white/80 transition hover:text-gold"><Icon name="chevL" /></button>
        <div className="flex items-center gap-2" role="tablist" aria-label="Choose slide">
          {items.map((_, i) => (
            <button key={i} role="tab" aria-selected={i === active} aria-label={`Go to slide ${i + 1}`} onClick={() => setActive(i)}
              className={`focus-ring h-1.5 rounded-full transition-all duration-500 ${i === active ? 'w-8 bg-gold' : 'w-1.5 bg-white/25 hover:bg-white/50'}`} />
          ))}
        </div>
        <button onClick={() => go(1)} aria-label="Next" data-magnetic className="focus-ring glass glass-flat grid h-12 w-12 place-items-center rounded-full text-white/80 transition hover:text-gold"><Icon name="chevR" /></button>
      </div>
    </div>
  )
}
