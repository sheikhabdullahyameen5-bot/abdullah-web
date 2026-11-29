import { useRef, useState } from 'react'
import { motion } from 'framer-motion'
import PlaceholderArt from './PlaceholderArt.jsx'
import { settings } from '../data/site.js'

const ratio = { wide: 'aspect-video', tall: 'aspect-[9/14]', square: 'aspect-square' }

export default function ProjectCard({ project, index, onOpen }) {
  const vid = useRef(null)
  const [hover, setHover] = useState(false)
  const start = () => { setHover(true); vid.current?.play().catch(() => {}) }
  const stop = () => { setHover(false); if (vid.current) { vid.current.pause(); vid.current.currentTime = 0 } }

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 40, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.6, delay: (index % 3) * 0.07, ease: [0.16, 1, 0.3, 1] }}
      className="mb-6 break-inside-avoid"
    >
      <button
        onClick={() => onOpen(project)}
        onMouseEnter={start} onMouseLeave={stop} onFocus={start} onBlur={stop}
        className="group block w-full text-left focus-visible:outline-none"
        aria-label={`Open project: ${project.title}`}
      >
        <div className={`relative overflow-hidden rounded-3xl border border-white/10 ${ratio[project.aspect] || ratio.wide} transition-all duration-500 group-hover:-translate-y-1.5 group-hover:border-accent/50 group-hover:shadow-[0_30px_60px_-30px_rgba(255,91,46,.45)] group-focus-visible:border-accent`}>
          {project.poster
            ? <img src={project.poster} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
            : <PlaceholderArt hue={project.hue} title={project.title} />}
          {project.preview && <video ref={vid} src={project.preview} muted loop playsInline preload="none" className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${hover ? 'opacity-100' : 'opacity-0'}`} />}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20" />

          <span className="absolute left-4 top-4 rounded-full border border-white/15 bg-black/40 px-3 py-1 font-mono text-[10px] uppercase tracking-widest backdrop-blur">{project.category}</span>
          {project.placeholder && <span className="absolute right-4 top-4 rounded-full bg-accent px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-ink-950">{import.meta.env.DEV ? 'Placeholder' : settings.placeholderLabel}</span>}

          <span className="absolute left-1/2 top-1/2 grid h-16 w-16 -translate-x-1/2 -translate-y-1/2 scale-75 place-items-center rounded-full bg-bone text-ink-950 opacity-0 transition-all duration-500 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100">
            <svg viewBox="0 0 24 24" className="h-6 w-6 translate-x-0.5" fill="currentColor"><path d="M7 4l13 8-13 8z" /></svg>
          </span>
        </div>
        <div className="mt-4 flex items-start justify-between gap-4 px-1">
          <div>
            <h3 className="text-lg font-medium leading-snug transition group-hover:text-accent">{project.title}</h3>
            <p className="mt-1 text-sm text-white/45">{[project.client, project.year].filter(Boolean).join(' · ') || project.category}</p>
            {project.description && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-white/55">{project.description}</p>}
          </div>
          <span className="mt-1 text-white/30 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-accent">↗</span>
        </div>
      </button>
    </motion.article>
  )
}
