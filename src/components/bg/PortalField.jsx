import useInViewPause from './useInViewPause.js'

/**
 * Portal Field — fine gold rings emerging from a dark centre and dissolving
 * outward, seen in slight perspective. Seven ring elements animated with
 * transform/opacity only.
 */
export default function PortalField({ className = '' }) {
  const [ref, paused] = useInViewPause()
  return (
    <div ref={ref} aria-hidden="true" data-paused={paused || undefined} className={`bg-fx pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div className="absolute inset-0 [perspective:900px]">
        <div className="absolute left-1/2 top-1/2 h-[140%] w-[110%] [transform:translate(-50%,-50%)_rotateX(64deg)]">
          {Array.from({ length: 7 }).map((_, i) => (
            <span key={i} className="absolute left-1/2 top-1/2 aspect-square w-[min(90vw,1100px)] rounded-full border will-change-transform"
              style={{ borderColor: i % 3 === 0 ? 'rgba(255,255,255,.35)' : 'rgba(255,194,4,.55)', animation: `portal-ring 14s linear ${-i * 2}s infinite` }} />
          ))}
        </div>
      </div>
      <div className="absolute left-1/2 top-[55%] h-[40%] w-[60%] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgba(255,194,4,.10),transparent)]" />
      {/* vignette instead of a mask: rings dissolve into the black page */}
      <div className="absolute inset-0 bg-[radial-gradient(60%_55%_at_50%_50%,transparent_35%,#000_100%)]" />
    </div>
  )
}
