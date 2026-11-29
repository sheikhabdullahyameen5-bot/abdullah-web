import useInViewPause from './useInViewPause.js'

/**
 * Floating Paths — thin warm-gold curves that slowly flow along themselves.
 * 14 paths per side (7 on phones), each a short dash travelling its length.
 */
const build = (pos) => Array.from({ length: 14 }, (_, i) => ({
  d: `M-${380 - i * 5 * pos} -${189 + i * 6}C-${380 - i * 5 * pos} -${189 + i * 6} -${312 - i * 5 * pos} ${216 - i * 6} ${152 - i * 5 * pos} ${343 - i * 6}C${616 - i * 5 * pos} ${470 - i * 6} ${684 - i * 5 * pos} ${875 - i * 6} ${684 - i * 5 * pos} ${875 - i * 6}`,
  w: 0.5 + i * 0.04, o: 0.08 + i * 0.022, dur: 18 + (i % 5) * 4, delay: -(i * 1.7),
}))
const sides = [build(1), build(-1)]

export default function FloatingPaths({ className = '' }) {
  const [ref, paused] = useInViewPause()
  return (
    <div ref={ref} aria-hidden="true" data-paused={paused || undefined} className={`bg-fx pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {sides.map((paths, s) => (
        <svg key={s} viewBox="0 0 696 316" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none">
          {paths.map((p, i) => (
            <path key={i} d={p.d} pathLength="1" stroke={i % 4 === 0 ? '#FFFFFF' : '#FFC204'} strokeWidth={p.w} strokeOpacity={p.o}
              strokeDasharray="0.35 0.65" className={i % 2 ? 'max-md:hidden' : ''}
              style={{ animation: `path-flow ${p.dur}s linear ${p.delay}s infinite` }} />
          ))}
        </svg>
      ))}
    </div>
  )
}
