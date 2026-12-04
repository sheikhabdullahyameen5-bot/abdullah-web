import { useRef, useState } from 'react'
import { settings } from '../../data/brand.js'

const ratios = { wide: 'aspect-video', tall: 'aspect-[9/16]', square: 'aspect-square', portrait: 'aspect-[4/5]' }

/** Brand-styled art for items that don't have real media yet — never passed off as real work. */
export function PlaceholderArt({ seed = 0, label, compact = false }) {
  const angle = (seed * 47) % 360
  const tc = `00:${String((seed * 7) % 60).padStart(2, '0')}:${String((seed * 13) % 24).padStart(2, '0')}`
  return (
    <div className="absolute inset-0 overflow-hidden bg-coal-900">
      <div className="absolute inset-0" style={{ background: `radial-gradient(90% 70% at ${30 + (seed * 17) % 50}% ${20 + (seed * 11) % 40}%, rgba(255,194,4,.22), transparent 60%), linear-gradient(${angle}deg, #0b0b0b, #151515 60%, #0a0a0a)` }} />
      <div className="absolute inset-0 opacity-[0.07] [background-image:linear-gradient(rgba(255,255,255,.6)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.6)_1px,transparent_1px)] [background-size:28px_28px]" />
      <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full border border-gold/20 transition-transform duration-[1400ms] group-hover:scale-150" />
      <div className="absolute inset-x-4 bottom-4 flex items-end gap-[3px] opacity-50">
        {Array.from({ length: compact ? 14 : 28 }).map((_, i) => (
          <span key={i} className="w-full rounded-full bg-gold/70" style={{ height: `${4 + ((i * 37 + seed * 11) % 22)}px` }} />
        ))}
      </div>
      {!compact && <span className="absolute left-4 top-4 font-mono text-[10px] tracking-widest text-white/35">{tc}</span>}
      {label && (
        <span className={`absolute whitespace-nowrap rounded-full bg-gold font-mono font-semibold uppercase text-black ${compact
          ? 'right-1.5 top-1.5 px-1.5 py-0.5 text-[7px] tracking-wider sm:right-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-[9px] sm:tracking-widest'
          : 'right-3 top-3 px-2.5 py-1 text-[9px] tracking-widest'}`}>{label}</span>
      )}
    </div>
  )
}

/**
 * Shows a project's poster, plays its preview loop on hover, or falls back to
 * placeholder art. `fill` makes it cover its parent instead of using an aspect ratio.
 */
export default function MediaFrame({ project, seed = 0, aspect, fill = false, className = '', hoverPlay = true, rounded = 'rounded-[22px]', compact }) {
  const vid = useRef(null)
  const [hover, setHover] = useState(false)
  const label = project.placeholder ? (import.meta.env.DEV ? 'Placeholder' : settings.placeholderLabel) : null
  const on = () => { if (!hoverPlay) return; setHover(true); vid.current?.play().catch(() => {}) }
  const off = () => { setHover(false); if (vid.current) { vid.current.pause(); vid.current.currentTime = 0 } }
  return (
    <div onMouseEnter={on} onMouseLeave={off} className={`relative overflow-hidden ${rounded} ${fill ? 'h-full w-full' : ratios[aspect || project.aspect] || ratios.wide} ${className}`}>
      {project.poster
        ? <img src={project.poster} alt={project.alt || project.title} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06]" />
        : <PlaceholderArt seed={seed} label={label} compact={compact} />}
      {project.preview && <video ref={vid} src={project.preview} muted loop playsInline preload="none" aria-hidden="true" className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${hover ? 'opacity-100' : 'opacity-0'}`} />}
    </div>
  )
}
