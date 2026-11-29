import useInViewPause from '../bg/useInViewPause.js'

/**
 * Glow Effect (ibelick-style) — a soft, slowly rotating blurred light field.
 * Used exactly once on the site (behind the closing CTA). CSS animation on the
 * compositor, paused while off-screen.
 */
export function GlowEffect({ className = '', colors = ['#FFC204', '#C99700', '#3a2a00', '#FFD54A'], blur = 'blur-3xl', scale = 1 }) {
  const [ref, paused] = useInViewPause()
  const gradient = `conic-gradient(from 0deg at 50% 50%, ${colors.join(', ')}, ${colors[0]})`
  return (
    <div ref={ref} aria-hidden="true" data-paused={paused || undefined} className={`bg-fx pointer-events-none absolute inset-0 rounded-[inherit] [animation:glow-pulse_6s_ease-in-out_infinite] ${className}`}>
      {/* The blur is painted once onto a static child; only the parent rotates on the
          compositor. Blur is rotation-invariant, so this looks identical to blurring
          a rotating layer — without re-running a 90px blur every frame. */}
      <div className="absolute inset-0 rounded-[inherit] will-change-transform [animation:glow-spin_18s_linear_infinite]">
        <div className={`absolute inset-0 rounded-[inherit] ${blur}`} style={{ background: gradient, scale }} />
      </div>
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
