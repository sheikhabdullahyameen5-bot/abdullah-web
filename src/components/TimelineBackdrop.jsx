/** Decorative "editing timeline" artwork used behind the hero when no hero video is set. */
const tracks = [
  [[4, 18], [26, 12], [42, 22], [70, 16]],
  [[10, 26], [40, 14], [58, 20], [82, 12]],
  [[0, 12], [18, 30], [52, 10], [66, 24]],
  [[14, 16], [34, 22], [64, 14], [80, 16]],
]
export default function TimelineBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute -left-40 top-[-10%] h-[620px] w-[620px] rounded-full bg-accent/25 blur-[140px] animate-float" />
      <div className="absolute -right-32 top-[30%] h-[520px] w-[520px] rounded-full bg-violet-600/20 blur-[140px] animate-float [animation-delay:-4s]" />
      <div className="absolute inset-x-0 bottom-[8%] hidden opacity-90 sm:block">
        <div className="relative mx-auto w-[140%] -translate-x-[8%] -rotate-[4deg] space-y-3">
          {tracks.map((row, r) => (
            <div key={r} className="relative h-9 animate-marquee" style={{ width: '200%', animationDuration: `${60 + r * 14}s`, animationDirection: r % 2 ? 'reverse' : 'normal' }}>
              {[0, 1].map((rep) => (
                <div key={rep} className="absolute top-0 h-full" style={{ left: `${rep * 50}%`, width: '50%' }}>
                  {row.map(([l, w], i) => (
                    <div key={i} className="absolute h-full rounded-md border border-white/10"
                      style={{ left: `${l}%`, width: `${w}%`, background: i % 2 ? 'linear-gradient(90deg,rgba(255,91,46,.18),rgba(255,91,46,.04))' : 'rgba(255,255,255,.04)' }} />
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-ink-950/30 via-transparent to-ink-950" />
      <div className="absolute inset-0 [background:radial-gradient(ellipse_at_center,transparent_30%,#07070a_85%)]" />
    </div>
  )
}
