import useInViewPause from './useInViewPause.js'

/**
 * Glass Ribbons — glossy translucent ribbons with a white specular edge that
 * sway slowly. SVG + CSS transforms only (no blur on large areas, no canvas).
 */
const ribbons = [
  { d: 'M-100,420 C200,260 420,560 720,380 S1180,180 1540,320', w: 90, from: 'rgba(255,194,4,.0)', mid: 'rgba(255,194,4,.20)', to: 'rgba(255,255,255,.04)', anim: 'ribbon-a 22s' },
  { d: 'M-120,560 C260,460 520,700 860,520 S1260,420 1560,560', w: 60, from: 'rgba(255,255,255,0)', mid: 'rgba(255,255,255,.08)', to: 'rgba(255,194,4,.12)', anim: 'ribbon-b 28s' },
  { d: 'M-80,260 C240,160 520,340 820,220 S1240,80 1560,180', w: 40, from: 'rgba(201,151,0,0)', mid: 'rgba(201,151,0,.18)', to: 'rgba(255,213,74,0)', anim: 'ribbon-c 34s' },
]
export default function GlassRibbons({ className = '' }) {
  const [ref, paused] = useInViewPause()
  return (
    <div ref={ref} aria-hidden="true" data-paused={paused || undefined} className={`bg-fx pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <svg viewBox="0 0 1440 800" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        <defs>
          {ribbons.map((r, i) => (
            <linearGradient key={i} id={`rib-${i}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0" stopColor={r.from} /><stop offset=".5" stopColor={r.mid} /><stop offset="1" stopColor={r.to} />
            </linearGradient>
          ))}
          <linearGradient id="rib-edge" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="rgba(255,255,255,0)" /><stop offset=".45" stopColor="rgba(255,255,255,.55)" /><stop offset=".6" stopColor="rgba(255,226,138,.35)" /><stop offset="1" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>
        {ribbons.map((r, i) => (
          <g key={i} className="ribbon" style={{ animation: `${r.anim} ease-in-out infinite`, transformOrigin: '50% 50%' }}>
            <path d={r.d} fill="none" stroke={`url(#rib-${i})`} strokeWidth={r.w} strokeLinecap="round" />
            <path d={r.d} fill="none" stroke="url(#rib-edge)" strokeWidth="1.2" transform={`translate(0 ${-r.w / 2 + 2})`} />
            <path d={r.d} fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="1" transform={`translate(0 ${r.w / 2 - 2})`} />
          </g>
        ))}
      </svg>
      <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_50%_50%,transparent_30%,#000_95%)]" />
    </div>
  )
}
