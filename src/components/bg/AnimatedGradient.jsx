import useInViewPause from './useInViewPause.js'

/**
 * Animated Gradient — a slow, cinematic drift of charcoal and gold light.
 * Animates only `transform` on an oversized layer (GPU-composited).
 */
export default function AnimatedGradient({ className = '', strength = 1, speed = 30 }) {
  const [ref, paused] = useInViewPause()
  return (
    <div ref={ref} aria-hidden="true" data-paused={paused || undefined} className={`bg-fx pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      <div className="absolute -inset-[40%] will-change-transform" style={{
        opacity: strength, animation: `grad-drift ${speed}s ease-in-out infinite alternate`,
        background: 'radial-gradient(35% 30% at 30% 40%, rgba(255,194,4,.16), transparent 70%), radial-gradient(30% 35% at 70% 60%, rgba(201,151,0,.12), transparent 70%), radial-gradient(25% 25% at 55% 30%, rgba(255,255,255,.04), transparent 70%), linear-gradient(120deg, #050505, #0d0b06 40%, #050505 70%, #0b0904)',
      }} />
    </div>
  )
}
