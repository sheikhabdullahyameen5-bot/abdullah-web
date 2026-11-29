import useInViewPause from './useInViewPause.js'

/**
 * Aurora — soft bands of golden light drifting slowly. Pure CSS: each band is
 * blurred once and then only moved with transforms, so it stays cheap.
 */
export default function Aurora({ className = '', intensity = 1 }) {
  const [ref, paused] = useInViewPause()
  return (
    <div ref={ref} aria-hidden="true" data-paused={paused || undefined}
      className={`bg-fx pointer-events-none absolute inset-0 overflow-hidden ${className}`} style={{ opacity: intensity }}>
      <div className="aurora-band absolute left-[-20%] top-[-10%] h-[70%] w-[90%] rounded-[50%] opacity-[0.22] blur-[80px] [animation:aurora-a_26s_ease-in-out_infinite]"
        style={{ background: 'linear-gradient(100deg, transparent 10%, #FFC204 35%, #8a5d00 55%, transparent 80%)' }} />
      <div className="aurora-band absolute right-[-25%] top-[15%] h-[55%] w-[80%] rounded-[50%] opacity-[0.14] blur-[90px] [animation:aurora-b_32s_ease-in-out_infinite]"
        style={{ background: 'linear-gradient(80deg, transparent 15%, #FFD54A 40%, #FFFFFF 50%, #C99700 62%, transparent 85%)' }} />
      <div className="aurora-band absolute bottom-[-20%] left-[10%] h-[50%] w-[70%] rounded-[50%] opacity-[0.12] blur-[100px] [animation:aurora-c_38s_ease-in-out_infinite]"
        style={{ background: 'radial-gradient(closest-side, #FFC204, transparent)' }} />
      <div className="absolute inset-0 bg-[radial-gradient(120%_80%_at_50%_120%,transparent_40%,#000_85%)]" />
    </div>
  )
}
