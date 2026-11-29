import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { settings } from '../data/site.js'

function embedUrl(url = '') {
  const yt = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/)
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1&rel=0`
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/)
  if (vm) return `https://player.vimeo.com/video/${vm[1]}?autoplay=1`
  return null
}

export default function VideoModal({ project, onClose }) {
  useEffect(() => {
    const key = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', key)
    document.body.style.overflow = 'hidden'
    window.__lenis?.stop()
    return () => { window.removeEventListener('keydown', key); document.body.style.overflow = ''; window.__lenis?.start() }
  }, [onClose])

  const embed = embedUrl(project.video)
  const tall = project.aspect === 'tall'

  return (
    <motion.div role="dialog" aria-modal="true" aria-label={project.title}
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md" onClick={onClose}>
      <motion.div initial={{ y: 40, scale: 0.96 }} animate={{ y: 0, scale: 1 }} exit={{ y: 20, scale: 0.97 }} transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()} className={`relative w-full ${tall ? 'max-w-sm' : 'max-w-4xl'}`}>
        <button onClick={onClose} className="absolute -top-12 right-0 flex items-center gap-2 text-sm text-white/70 transition hover:text-white" aria-label="Close video">Close ✕</button>
        <div className={`relative overflow-hidden rounded-2xl border border-white/10 bg-ink-900 ${tall ? 'aspect-[9/16]' : 'aspect-video'}`}>
          {embed ? <iframe src={embed} title={project.title} className="absolute inset-0 h-full w-full" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
            : project.video ? <video src={project.video} controls autoPlay playsInline className="absolute inset-0 h-full w-full bg-black" />
            : (
              <div className="absolute inset-0 grid place-items-center p-8 text-center">
                <div>
                  <p className="eyebrow mb-3">{settings.placeholderLabel}</p>
                  <p className="font-display text-3xl">Project video coming soon</p>
                  {import.meta.env.DEV
                    ? <p className="mx-auto mt-3 max-w-sm text-sm text-white/50">Dev note: set <code className="font-mono text-accent">video</code> for this project in <code className="font-mono text-accent">src/data/site.js</code> — an MP4 path or a YouTube / Vimeo link.</p>
                    : <p className="mx-auto mt-3 max-w-sm text-sm text-white/50">In the meantime, get in touch to see relevant examples.</p>}
                </div>
              </div>
            )}
        </div>
        <div className="mt-5 max-h-[30vh] overflow-y-auto pr-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="mr-2 text-lg font-medium">{project.title}</h3>
            <span className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/60">{project.category}</span>
            {project.client && <span className="text-sm text-white/45">{project.client}{project.year ? ` · ${project.year}` : ''}</span>}
          </div>
          {project.description && <p className="mt-3 text-sm leading-relaxed text-white/65">{project.description}</p>}
          {project.objective && <p className="mt-2 text-sm leading-relaxed text-white/65"><span className="text-white/40">Objective — </span>{project.objective}</p>}
          {project.delivered?.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {project.delivered.map((d) => <span key={d} className="rounded-full bg-white/5 px-3 py-1 text-xs text-white/60">{d}</span>)}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  )
}
