import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { brand, contact } from '../../data/brand.js'
import { openContact, scrollToId } from '../../lib/scroll.js'
import { ShinyButton } from '../ui/Buttons.jsx'
import Icon from '../ui/Icon.jsx'
import { visibleNav } from './GlassSidebar.jsx'
import useActiveSection from './useActiveSection.js'

function Logo() {
  return (
    <a href="#top" onClick={(e) => { e.preventDefault(); scrollToId('top') }} className="focus-ring flex items-center gap-2.5" aria-label={`${brand.name} — home`}>
      {brand.logo ? <img src={brand.logo} alt="" className="h-8 w-auto" /> : (
        <span className="grid h-8 w-8 place-items-center rounded-full bg-gold text-black shadow-[0_0_24px_-4px_rgba(255,194,4,.7)]"><Icon name="play" fill className="ml-0.5 h-3.5 w-3.5" /></span>
      )}
      <span className="font-display text-[17px] font-semibold tracking-tight"><span className="hidden sm:inline">{brand.name}</span><span className="sm:hidden">{brand.shortName}</span></span>
    </a>
  )
}

export default function TopBar({ ready }) {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const active = useActiveSection(visibleNav.map((n) => n.id))
  useEffect(() => {
    let last = null
    const on = () => { const v = window.scrollY > 30; if (v !== last) { last = v; setScrolled(v) } }
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  useEffect(() => { if (open) window.__lenis?.stop(); else window.__lenis?.start(); document.documentElement.style.overflow = open ? 'hidden' : '' }, [open])
  const go = (id) => { setOpen(false); setTimeout(() => scrollToId(id), 280) }

  return (
    <>
      <motion.header initial={{ y: -40, opacity: 0 }} animate={ready ? { y: 0, opacity: 1 } : {}} transition={{ duration: 0.8, delay: 0.15, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed inset-x-0 top-0 z-[60] transition-[background,padding,border] duration-500 ${scrolled ? 'border-b border-white/[0.06] bg-black/60 py-3 backdrop-blur-xl' : 'py-5'}`}>
        <div className="shell flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-3">
            <ShinyButton onClick={() => openContact({})} className="hidden !px-5 !py-2.5 sm:inline-flex" arrow={false}>Discuss your project</ShinyButton>
            <button onClick={() => setOpen(!open)} aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open}
              className="focus-ring glass relative grid h-11 w-11 place-items-center rounded-full lg:hidden">
              <Icon name={open ? 'close' : 'menu'} />
            </button>
          </div>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }}
            className="fixed inset-0 z-[55] overflow-y-auto bg-black/80 px-5 pb-10 pt-28 backdrop-blur-2xl lg:hidden">
            <nav aria-label="Mobile" className="glass mx-auto max-w-md rounded-[28px] p-3">
              {visibleNav.map((item, i) => (
                <motion.a key={item.id} href={`#${item.id}`} onClick={(e) => { e.preventDefault(); go(item.id) }}
                  initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.04 * i + 0.05 }}
                  className={`focus-ring flex items-center gap-4 rounded-2xl px-4 py-3.5 text-lg font-medium ${active === item.id ? 'bg-gold text-black' : 'text-white/80'}`}>
                  <Icon name={item.icon} className="h-5 w-5" />{item.label}
                </motion.a>
              ))}
              <div className="p-2 pt-4"><ShinyButton onClick={() => { setOpen(false); setTimeout(() => openContact({}), 280) }} className="w-full" size="lg">Discuss your project</ShinyButton></div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {contact.whatsapp && (
        <a href={`https://wa.me/${contact.whatsapp}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp" data-magnetic
          className="focus-ring fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_10px_30px_-8px_rgba(37,211,102,.6)] transition hover:scale-105">
          <Icon name="whatsapp" className="h-6 w-6" stroke={2} />
        </a>
      )}
    </>
  )
}
