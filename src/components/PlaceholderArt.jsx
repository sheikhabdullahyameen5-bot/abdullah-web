/** Generated artwork for projects that don't have real media yet. */
export default function PlaceholderArt({ hue = 14, title }) {
  const c1 = `hsl(${hue} 85% 55% / 0.45)`
  const c2 = `hsl(${(hue + 40) % 360} 65% 28%)`
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: `radial-gradient(120% 90% at 20% 10%, ${c1}, transparent 60%), radial-gradient(100% 80% at 90% 100%, ${c2}, #0b0b10 70%)` }}>
      <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full border border-white/10 transition-transform duration-[1200ms] group-hover:scale-150" />
      <div className="absolute -left-6 bottom-16 h-32 w-32 rounded-full border border-white/10 transition-transform duration-[1200ms] group-hover:scale-125" />
      <div className="absolute inset-x-5 bottom-5 flex items-end gap-1.5 opacity-60" aria-hidden="true">
        {Array.from({ length: 26 }).map((_, i) => (
          <span key={i} className="w-full rounded-full bg-white/70 transition-all duration-500 group-hover:opacity-100"
            style={{ height: `${10 + ((i * 37) % 38)}px`, transitionDelay: `${i * 12}ms` }} />
        ))}
      </div>
      <span className="sr-only">{title}</span>
    </div>
  )
}
