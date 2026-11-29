import useInViewPause from './useInViewPause.js'

/**
 * Aurora — soft bands of golden light drifting slowly.
 * No CSS blur filter: each band is a stretched radial gradient whose falloff
 * already looks blurred, so moving it is a cheap compositor-only transform.
 */
const band = (rgb, a) => `radial-gradient(closest-side, rgba(${rgb},${a}), rgba(${rgb},${a * 0.45}) 40%, rgba(${rgb},${a * 0.12}) 70%, rgba(${rgb},0) 100%)`

export default function Aurora({ className = '', intensity = 1 }) {
  const [ref, paused] = useInViewPause()
  return (
    <div ref={ref} aria-hidden="true" data-paused={paused || undefined}
      className={`bg-fx pointer-events-none absolute inset-0 overflow-hidden ${className}`} style={{ opacity: intensity }}>
      <div className="aurora-band absolute left-[-25%] top-[-5%] h-[45%] w-[110%] [animation:aurora-a_26s_ease-in-out_infinite]" style={{ background: band('255,194,4', 0.30) }} />
      <div className="aurora-band absolute right-[-30%] top-[22%] h-[35%] w-[95%] [animation:aurora-b_32s_ease-in-out_infinite]" style={{ background: band('255,213,74', 0.18) }} />
      <div className="aurora-band absolute right-[0%] top-[30%] h-[12%] w-[60%] [animation:aurora-b_32s_ease-in-out_infinite]" style={{ background: band('255,255,255', 0.06) }} />
      <div className="aurora-band absolute bottom-[-15%] left-[5%] h-[50%] w-[75%] [animation:aurora-c_38s_ease-in-out_infinite]" style={{ background: band('201,151,0', 0.22) }} />
      <div className="absolute inset-0 bg-[radial-gradient(130%_90%_at_50%_110%,transparent_45%,rgba(0,0,0,.85)_92%)]" />
    </div>
  )
}
