const words = ['Short-form', 'Long-form', 'Motion Design', 'Real Estate', 'UGC', 'Commercial Ads', 'Colour Grading', 'Sound Design']
export default function Marquee() {
  const row = [...words, ...words]
  return (
    <div className="relative overflow-hidden border-y border-white/10 bg-ink-900/60 py-6" aria-hidden="true">
      <div className="flex w-max animate-marquee gap-12 whitespace-nowrap">
        {[...row, ...row].map((w, i) => (
          <span key={i} className="flex items-center gap-12 font-display text-4xl italic text-white/80 sm:text-5xl">
            {w}<span className="text-xl not-italic text-accent">✦</span>
          </span>
        ))}
      </div>
    </div>
  )
}
