import { useEffect } from 'react'
import { motion } from 'framer-motion'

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
                  <p className="eyebrow mb-3">Placeholder</p>
                  <p className="font-display text-3xl">Add your video here</p>
                  <p className="mx-auto mt-3 max-w-sm text-sm text-white/50">Set <code className="font-mono text-accent">video</code> for this project in <code className="font-mono text-accent">src/data/site.js</code> — a direct MP4 or a YouTube / Vimeo link.</p>
                </div>
              </div>
            )}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <h3 className="mr-2 text-lg font-medium">{project.title}</h3>
          {(project.tags || []).map((t) => <span key={t} className="rounded-full border border-white/10 px-3 py-1 text-xs text-white/60">{t}</span>)}
        </div>
      </motion.div>
    </motion.div>
  )
}
