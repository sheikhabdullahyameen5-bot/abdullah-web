import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion'
import { navLinks, site } from '../data/site.js'
import { scrollToHash, openContact } from '../hooks.js'

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  // Highlight the nav link of the section currently in view.
  useEffect(() => {
    const els = navLinks.map((l) => document.querySelector(l.href)).filter(Boolean)
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) setActive('#' + e.target.id) })
    }, { rootMargin: '-45% 0px -50% 0px' })
    els.forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : ''; return () => { document.body.style.overflow = '' } }, [open])

  const go = (e, href) => { e.preventDefault(); setOpen(false); setTimeout(() => scrollToHash(href), open ? 250 : 0) }

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-[60] transition-all duration-500 ${scrolled ? 'bg-ink-950/75 backdrop-blur-xl border-b border-white/5 py-3' : 'py-6'}`}>
        <div className="container-x flex items-center justify-between">
          <a href="#top" onClick={(e) => go(e, '#top')} className="flex items-center gap-2.5 font-display text-2xl" aria-label="Home">
            {site.logo ? <img src={site.logo} alt="" className="h-8 w-auto" /> : (
              <span className="grid h-8 w-8 place-items-center rounded-full bg-accent text-ink-950">
                <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 translate-x-px" fill="currentColor"><path d="M7 4l13 8-13 8z" /></svg>
              </span>
            )}
            <span className="hidden sm:inline">{site.name}</span><span className="sm:hidden">{site.shortName || site.name}</span>
          </a>
          <nav className="hidden items-center gap-7 lg:flex xl:gap-9" aria-label="Primary">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} onClick={(e) => go(e, l.href)} aria-current={active === l.href ? 'true' : undefined}
                className={`group relative text-sm transition hover:text-bone ${active === l.href ? 'text-bone' : 'text-white/65'}`}>
                {l.label}
                <span className={`absolute -bottom-1 left-0 h-px bg-accent transition-all duration-300 group-hover:w-full ${active === l.href ? 'w-full' : 'w-0'}`} />
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <a href="#contact" onClick={(e) => { e.preventDefault(); openContact({}) }} className="btn btn-primary hidden !py-2.5 sm:inline-flex">Discuss your project</a>
            <button onClick={() => setOpen(!open)} className="relative grid h-11 w-11 place-items-center rounded-full border border-white/15 lg:hidden" aria-label="Toggle menu" aria-expanded={open}>
              <span className={`absolute h-px w-5 bg-bone transition ${open ? 'rotate-45' : '-translate-y-1.5'}`} />
              <span className={`absolute h-px w-5 bg-bone transition ${open ? 'opacity-0' : ''}`} />
              <span className={`absolute h-px w-5 bg-bone transition ${open ? '-rotate-45' : 'translate-y-1.5'}`} />
            </button>
          </div>
        </div>
        <motion.div style={{ scaleX: progress }} className="absolute inset-x-0 bottom-0 h-px origin-left bg-accent" />
      </header>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[55] flex flex-col justify-center bg-ink-950/95 px-8 backdrop-blur-2xl lg:hidden">
            <nav className="flex flex-col gap-5" aria-label="Mobile">
              {[...navLinks, { label: 'Contact', href: '#contact' }].map((l, i) => (
                <motion.a key={l.href} href={l.href} onClick={(e) => go(e, l.href)}
                  initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 * i + 0.1 }}
                  className="h-display text-5xl text-bone">{l.label}</motion.a>
              ))}
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
