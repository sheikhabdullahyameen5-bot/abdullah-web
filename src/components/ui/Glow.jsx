import useInViewPause from '../bg/useInViewPause.js'

/**
 * Glow Effect — a soft gold light that drifts around a panel and breathes.
 * Used exactly once on the site (around the inquiry form). Place it in a wrapper
 * that matches the panel's box and radius.
 *
 * Every light is a blurred copy of the panel's own shape, so the halo hugs every
 * edge at every moment. (The earlier version spun a blurred conic rectangle: a
 * rotating non-square layer uncovers the panel's sides and corners for most of the
 * turn, leaving a dark band around the form, worst on tall mobile forms.)
 * The blur is a compositor filter painted once per layer; only opacity animates,
 * paused while off-screen.
 */
const LIGHTS = [[-1, -1], [1, 1]] // two lights on opposite corners, trading places

export function GlowEffect({ className = '', blur = 'blur-[56px]', shift = 28 }) {
  const [ref, paused] = useInViewPause()
  const layer = `absolute inset-0 rounded-[inherit] will-change-transform ${blur}`
  return (
    <div ref={ref} aria-hidden="true" data-paused={paused || undefined}
      className={`bg-fx pointer-events-none absolute inset-0 rounded-[inherit] [animation:glow-pulse_6s_ease-in-out_infinite] ${className}`}>
      <div className={layer} style={{ background: 'rgba(201,151,0,.32)' }} />
      {LIGHTS.map(([x, y], i) => (
        <div key={i} className={`${layer} [animation:glow-orbit_14s_ease-in-out_infinite]`}
          style={{ background: 'rgba(255,194,4,.42)', translate: `${x * shift}px ${y * shift}px`, animationDelay: `${-i * 7}s` }} />
      ))}
    </div>
  )
}

/**
 * Glowing Shadow — an animated gold border with a soft moving shadow.
 * Used only where it earns its place (the recommended pricing plan).
 */
export function GlowingShadow({ children, className = '', radius = 'rounded-[30px]' }) {
  const [ref, paused] = useInViewPause()
  const ring = 'conic-gradient(from var(--a,0deg), transparent 0deg, #FFC204 60deg, #FFD54A 90deg, transparent 150deg, transparent 210deg, #C99700 270deg, transparent 330deg)'
  return (
    <div ref={ref} data-paused={paused || undefined} className={`bg-fx relative isolate ${radius} ${className}`}>
      <div aria-hidden="true" className={`absolute -inset-3 -z-20 ${radius} opacity-50 blur-2xl motion-safe:animate-breathe`} style={{ background: 'radial-gradient(60% 60% at 50% 40%, rgba(255,194,4,.45), transparent 70%)' }} />
      <div aria-hidden="true" className={`absolute inset-0 -z-10 overflow-hidden ${radius} p-[1.5px]`}>
        <div className="absolute left-1/2 top-1/2 aspect-square w-[160%] -translate-x-1/2 -translate-y-1/2 motion-safe:animate-spin-slow" style={{ background: ring }} />
      </div>
      <div className={`relative h-full ${radius} m-[1.5px]`}>{children}</div>
    </div>
  )
}
