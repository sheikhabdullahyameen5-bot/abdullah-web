import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { site, settings } from '../data/site.js'
import { openContact } from '../hooks.js'

/**
 * Floating WhatsApp button (only when site.whatsapp is set) and a sticky
 * mobile "Discuss your project" button that appears after the hero and
 * hides once the contact section is on screen.
 */
export default function FloatingActions() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const on = () => {
      const contact = document.getElementById('contact')
      const nearContact = contact && contact.getBoundingClientRect().top < window.innerHeight * 0.9
      setShow(window.scrollY > window.innerHeight * 0.8 && !nearContact)
    }
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])

  return (
    <AnimatePresence>
      {show && (
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 30 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex items-end justify-between gap-3 px-4 sm:bottom-6 sm:justify-end sm:px-6">
          {settings.showMobileCta && (
            <button onClick={() => openContact({})} className="btn btn-primary pointer-events-auto flex-1 shadow-[0_20px_40px_-15px_rgba(255,91,46,.6)] sm:hidden">
              Discuss your project
            </button>
          )}
          {site.whatsapp && (
            <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer" aria-label="Chat on WhatsApp"
              className="pointer-events-auto grid h-[52px] w-[52px] flex-none place-items-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm0 18.2a8.2 8.2 0 01-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1112 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 01-3.3-2.9c-.3-.4.3-.4.8-1.3.1-.2 0-.3 0-.5l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 00-.7.3 3 3 0 00-.9 2.2 5.2 5.2 0 001.1 2.7 11.8 11.8 0 004.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 001.8-1.2 2.2 2.2 0 00.1-1.2c0-.1-.2-.2-.5-.3z" /></svg>
            </a>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  )
}
