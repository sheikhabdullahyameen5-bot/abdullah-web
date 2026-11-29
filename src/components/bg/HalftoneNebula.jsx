import useInViewPause from './useInViewPause.js'

/**
 * Halftone Nebula — a monochrome dot screen shaped into soft nebula clouds,
 * with a smaller gold dot cloud. CSS gradients + masks only; the layers drift
 * with compositor transforms.
 */
const cloud = 'radial-gradient(38% 42% at 30% 45%, #000 0%, rgba(0,0,0,.5) 45%, transparent 75%), radial-gradient(30% 36% at 72% 35%, #000 0%, rgba(0,0,0,.4) 50%, transparent 78%)'
const core = 'radial-gradient(22% 26% at 58% 48%, #000 0%, rgba(0,0,0,.35) 55%, transparent 80%)'

export default function HalftoneNebula({ className = '' }) {
  const [ref, paused] = useInViewPause()
  return (
    <div ref={ref} aria-hidden="true" data-paused={paused || undefined} className={`bg-fx pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div className="absolute -inset-[8%] will-change-transform [animation:nebula-a_36s_ease-in-out_infinite]"
        style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,.22) 0 1px, transparent 1.6px)', backgroundSize: '9px 9px', WebkitMaskImage: cloud, maskImage: cloud }} />
      <div className="absolute -inset-[8%] will-change-transform [animation:nebula-b_44s_ease-in-out_infinite]"
        style={{ backgroundImage: 'radial-gradient(circle, rgba(255,194,4,.5) 0 1.5px, transparent 2.2px)', backgroundSize: '13px 13px', WebkitMaskImage: core, maskImage: core }} />
    </div>
  )
}
