import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { settings } from '../../data/brand.js'
import Icon from './Icon.jsx'

function embedUrl(url = '') {
  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/)
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0`
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vm) return `https://player.vimeo.com/video/${vm[1]}?autoplay=1`
  return null
}

export default function VideoModal({ project, onClose }) {
  const closeRef = useRef(null)
  useEffect(() => {
    const key = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', key)
    document.documentElement.style.overflow = 'hidden'
    window.__lenis?.stop()
    closeRef.current?.focus()
    return () => { window.removeEventListener('keydown', key); document.documentElement.style.overflow = ''; window.__lenis?.start() }
  }, [onClose])
  const embed = embedUrl(project.video)
  const tall = project.aspect === 'tall'

  return (
    <motion.div role="dialog" aria-modal="true" aria-label={project.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/85 p-4 backdrop-blur-xl" onClick={onClose}>
      <motion.div initial={{ y: 40, scale: 0.96, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 20, scale: 0.98, opacity: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} onClick={(e) => e.stopPropagation()}
        className={`relative w-full ${tall ? 'max-w-sm' : 'max-w-5xl'}`}>
        <button ref={closeRef} onClick={onClose} aria-label="Close video" data-magnetic
          className="focus-ring absolute -top-14 right-0 grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white/80 transition hover:border-gold hover:text-gold">
          <Icon name="close" />
        </button>
        <div className={`relative overflow-hidden rounded-3xl border border-white/10 bg-coal-900 ${tall ? 'aspect-[9/16] max-h-[70vh]' : 'aspect-video'}`}>
          {embed ? <iframe src={embed} title={project.title} className="absolute inset-0 h-full w-full" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
            : project.video ? <video src={project.video} poster={project.poster || undefined} controls autoPlay playsInline preload="metadata" className="absolute inset-0 h-full w-full bg-black" />
            : (
              <div className="absolute inset-0 grid place-items-center p-8 text-center">
                <div>
                  <p className="eyebrow mb-4 justify-center">{settings.placeholderLabel}</p>
                  <p className="font-display text-3xl font-semibold tracking-tight">Project video coming soon</p>
                  <p className="mx-auto mt-3 max-w-sm text-sm text-white/50">
                    {import.meta.env.DEV ? <>Dev note: set <code className="text-gold">video</code> for this project in <code className="text-gold">src/data/projects.js</code>.</> : 'Get in touch to see relevant examples.'}
                  </p>
                </div>
              </div>
            )}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <h3 className="mr-2 text-lg font-semibold">{project.title}</h3>
          <span className="chip">{project.category}</span>
          {project.client && <span className="text-sm text-white/45">{project.client}{project.year ? ` · ${project.year}` : ''}</span>}
        </div>
        {project.description && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/60">{project.description}</p>}
        {project.objective && <p className="mt-2 max-w-2xl text-sm text-white/60"><span className="text-white/40">Objective — </span>{project.objective}</p>}
        {project.delivered?.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{project.delivered.map((d) => <span key={d} className="chip">{d}</span>)}</div>}
      </motion.div>
    </motion.div>
  )
}
