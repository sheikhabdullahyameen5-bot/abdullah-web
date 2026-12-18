import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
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

const ratios = { wide: 16 / 9, tall: 9 / 16, square: 1, portrait: 4 / 5 }

// Plays `hls` (a chunked full-quality stream) when the project has one, falling back to the single
// `src` file. Safari/iOS play HLS natively; other browsers lazy-load hls.js (light build) only here.
function StreamVideo({ src, hls, className, ...rest }) {
  const ref = useRef(null)
  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (!hls) { v.src = src; return }
    if (v.canPlayType('application/vnd.apple.mpegurl')) {
      const fallback = () => { v.src = src; v.play().catch(() => {}) }
      v.addEventListener('error', fallback, { once: true })
      v.src = hls
      return () => v.removeEventListener('error', fallback)
    }
    let player, gone = false
    import('hls.js/light').then(({ default: Hls }) => {
      if (gone) return
      if (!Hls.isSupported()) { v.src = src; return }
      player = new Hls({ maxBufferLength: 30 })
      player.on(Hls.Events.MANIFEST_PARSED, () => v.play().catch(() => {}))
      player.on(Hls.Events.ERROR, (_, d) => { if (d.fatal) { player.destroy(); player = null; v.src = src; v.play().catch(() => {}) } })
      player.loadSource(hls)
      player.attachMedia(v)
    }).catch(() => { if (!gone) v.src = src })
    return () => { gone = true; player?.destroy() }
  }, [src, hls])
  return <video ref={ref} className={className} {...rest} />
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
  // Width ÷ height of the footage. Starts from the project's declared shape, then switches to the
  // file's real dimensions once its metadata loads, so any format fits without cropping.
  const [ratio, setRatio] = useState(ratios[project.aspect] || ratios.wide)
  const onMeta = (e) => { const v = e.currentTarget; if (v.videoWidth && v.videoHeight) setRatio(v.videoWidth / v.videoHeight) }

  // Portalled to <body>: the page sections use content-visibility (`.cv`), which makes them the
  // containing block for position: fixed — the lightbox must be measured against the viewport instead.
  return createPortal(
    <motion.div role="dialog" aria-modal="true" aria-label={project.title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[90] overflow-y-auto overscroll-contain bg-black/[0.93] backdrop-blur-xl" data-lenis-prevent onClick={onClose}>
      <button ref={closeRef} onClick={onClose} aria-label="Close video" data-magnetic
        className="focus-ring fixed right-3 top-3 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-black/50 text-white/80 backdrop-blur transition hover:border-gold hover:text-gold sm:right-5 sm:top-5">
        <Icon name="close" />
      </button>
      {/* The video is sized from the viewport height and its own aspect ratio, so the whole frame is
          always on screen; the details underneath scroll if they don't fit. */}
      <div className="vm-stage flex min-h-full items-center justify-center px-4">
      <motion.div initial={{ y: 40, scale: 0.96, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 20, scale: 0.98, opacity: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }} onClick={(e) => e.stopPropagation()}
        className="vm-box relative" style={{ '--r': ratio }}>
        <div className="relative w-full overflow-hidden rounded-2xl border border-white/10 bg-black sm:rounded-3xl" style={{ aspectRatio: ratio }}>
          {embed ? <iframe src={embed} title={project.title} className="absolute inset-0 h-full w-full" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
            : project.video ? <StreamVideo src={project.video} hls={project.hls} poster={project.poster || undefined} controls autoPlay playsInline preload="metadata" onLoadedMetadata={onMeta} className="absolute inset-0 h-full w-full bg-black object-contain" />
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
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <h3 className="mr-2 text-lg font-semibold">{project.title}</h3>
          <span className="chip">{project.category}</span>
          {project.client && <span className="text-sm text-white/45">{project.client}{project.year ? ` · ${project.year}` : ''}</span>}
        </div>
        {project.description && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/60">{project.description}</p>}
        {project.objective && <p className="mt-2 max-w-2xl text-sm text-white/60"><span className="text-white/40">Objective — </span>{project.objective}</p>}
        {project.delivered?.length > 0 && <div className="mt-3 flex flex-wrap gap-2">{project.delivered.map((d) => <span key={d} className="chip">{d}</span>)}</div>}
      </motion.div>
      </div>
    </motion.div>,
    document.body,
  )
}
