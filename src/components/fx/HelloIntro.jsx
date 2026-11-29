import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { brand, settings } from '../../data/brand.js'
import { prefersReducedMotion } from '../../lib/scroll.js'

const KEY = 'intro-seen'
const seen = () => { try { return sessionStorage.getItem(KEY) === '1' } catch { return false } }
const markSeen = () => { try { sessionStorage.setItem(KEY, '1') } catch { /* storage blocked — fine */ } }

/**
 * Apple-"hello"-style opening: the word is drawn as a gold stroke, fills in,
 * then the curtain lifts. ~2s, plays once per visit, skippable instantly by
 * click, key, scroll or touch. The page underneath is already rendered.
 */
export default function HelloIntro({ onDone }) {
  const enabled = settings.showIntro && !seen() && !prefersReducedMotion()
  const [show, setShow] = useState(enabled)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!enabled) { onDone?.(); return }
    let alive = true
    const fontWait = Promise.race([document.fonts?.ready || Promise.resolve(), new Promise((r) => setTimeout(r, 700))])
    fontWait.then(() => alive && setReady(true))
    const finish = () => { if (!alive) return; alive = false; markSeen(); setShow(false); onDone?.() }
    const t = setTimeout(finish, 2100)
    const skip = () => finish()
    const opts = { once: true, passive: true }
    ;['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((ev) => window.addEventListener(ev, skip, opts))
    return () => { clearTimeout(t); ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((ev) => window.removeEventListener(ev, skip)) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <AnimatePresence>
      {show && (
        <motion.div key="intro" aria-hidden="true" className="fixed inset-0 z-[100] grid place-items-center bg-black"
          exit={{ clipPath: 'inset(0 0 100% 0)', transition: { duration: 0.75, ease: [0.76, 0, 0.24, 1] } }}>
          <div className="absolute h-[40vmin] w-[40vmin] rounded-full bg-gold/10 blur-[80px]" />
          {ready && (
            <svg viewBox="0 0 600 220" className="relative w-[min(78vw,640px)] overflow-visible">
              <motion.text x="50%" y="62%" textAnchor="middle" fontFamily='"Instrument Serif", Georgia, serif' fontStyle="italic" fontSize="190"
                fill="#FFFFFF" stroke="#FFC204" strokeWidth="1.6" strokeDasharray="900" strokeLinecap="round"
                initial={{ strokeDashoffset: 900, fillOpacity: 0 }}
                animate={{ strokeDashoffset: 0, fillOpacity: 1 }}
                transition={{ strokeDashoffset: { duration: 1.2, ease: [0.65, 0, 0.35, 1] }, fillOpacity: { duration: 0.5, delay: 0.95, ease: 'easeOut' } }}>
                {brand.introWord}
              </motion.text>
            </svg>
          )}
          <motion.span className="absolute bottom-10 text-[11px] uppercase tracking-[0.3em] text-white/30" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }}>
            Click to skip
          </motion.span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
