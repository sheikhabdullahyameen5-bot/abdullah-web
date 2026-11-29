import useInViewPause from './useInViewPause.js'

/**
 * Floating Paths — two mirrored fans of fine warm-gold curves sweeping across
 * the area. The fans are static vector art (painted once) that sway and breathe
 * as compositor layers — no per-frame repaint. Paused off-screen.
 */
const fan = Array.from({ length: 16 }, (_, i) => ({
  d: `M-220 ${980 - i * 16} C 260 ${940 - i * 18}, 460 ${430 + i * 6}, 820 ${380 + i * 9} S 1420 ${40 + i * 14}, 1700 ${-40 + i * 12}`,
  w: 0.7 + i * 0.05, o: 0.1 + i * 0.028, dur: 16 + (i % 5) * 4, delay: -(i * 1.9),
}))

export default function FloatingPaths({ className = '' }) {
  const [ref, paused] = useInViewPause()
  return (
    <div ref={ref} aria-hidden="true" data-paused={paused || undefined} className={`bg-fx pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {[false, true].map((mirror) => (
        <svg key={String(mirror)} viewBox="0 0 1440 1080" preserveAspectRatio="xMidYMid slice"
          className={`absolute inset-0 h-full w-full will-change-transform ${mirror ? '-scale-x-100 opacity-70' : ''}`} fill="none"
          style={{ animation: `${mirror ? 'fan-b' : 'fan-a'} ${mirror ? 34 : 28}s ease-in-out infinite` }}>
          {/* static fan: painted once */}
          {fan.map((p, i) => (
            <path key={i} d={p.d} stroke={i % 5 === 0 ? '#FFFFFF' : '#FFC204'} strokeWidth={p.w} strokeOpacity={p.o * 0.75}
              vectorEffect="non-scaling-stroke" className={i % 2 ? 'max-md:hidden' : ''} />
          ))}
        </svg>
      ))}
    </div>
  )
}
