import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { nav } from '../../data/brand.js'
import { sectionAvailable } from '../../lib/flags.js'
import { scrollToId } from '../../lib/scroll.js'
import Icon from '../ui/Icon.jsx'
import useActiveSection from './useActiveSection.js'

export const visibleNav = nav.filter((n) => !n.optional || sectionAvailable[n.optional])

/**
 * Liquid Glass Expandable Sidebar — a floating icon rail (desktop) that expands
 * to show labels on hover or keyboard focus, with a gliding active indicator.
 */
export default function GlassSidebar({ ready }) {
  const [open, setOpen] = useState(false)
  const active = useActiveSection(visibleNav.map((n) => n.id))
  const [nearEnd, setNearEnd] = useState(false)
  useEffect(() => {
    let last = null, docH = document.documentElement.scrollHeight
    const ro = new ResizeObserver(() => { docH = document.documentElement.scrollHeight }); ro.observe(document.body)
    const on = () => { const v = window.innerHeight + window.scrollY > docH - 520; if (v !== last) { last = v; setNearEnd(v) } }
    on(); window.addEventListener('scroll', on, { passive: true })
    return () => { window.removeEventListener('scroll', on); ro.disconnect() }
  }, [])
  return (
    <nav aria-label="Sections" className={`fixed left-4 top-1/2 z-50 hidden -translate-y-1/2 transition-opacity duration-500 lg:block ${nearEnd ? 'pointer-events-none opacity-0' : ''}`}>
    <motion.div initial={{ opacity: 0, x: -30 }} animate={ready ? { opacity: 1, x: 0 } : {}} transition={{ duration: 0.8, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
      onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)} onFocus={() => setOpen(true)} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(false)}
      >
      <motion.ul animate={{ width: open ? 196 : 56 }} transition={{ type: 'spring', stiffness: 300, damping: 32 }}
        className="glass glass-flat relative flex flex-col gap-1 overflow-hidden rounded-[26px] p-1.5">
        <span className="pointer-events-none absolute inset-x-2 top-1 h-10 rounded-full bg-gradient-to-b from-white/10 to-transparent" />
        {visibleNav.map((item) => {
          const on = active === item.id
          return (
            <li key={item.id}>
              <a href={`#${item.id}`} onClick={(e) => { e.preventDefault(); scrollToId(item.id) }} aria-current={on ? 'true' : undefined}
                className={`focus-ring relative flex h-10 items-center gap-3 rounded-full pl-[13px] pr-4 text-sm transition-colors ${on ? 'text-black' : 'text-white/55 hover:text-bone'}`}>
                {on && <motion.span layoutId="side-active" transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                  className="absolute inset-0 -z-0 rounded-full bg-gold shadow-[inset_0_1px_1px_rgba(255,255,255,.7),0_4px_18px_-4px_rgba(255,194,4,.6)]" />}
                <Icon name={item.icon} className="relative h-[18px] w-[18px] flex-none" />
                <motion.span animate={{ opacity: open ? 1 : 0, x: open ? 0 : -6 }} transition={{ duration: 0.2 }} className="relative whitespace-nowrap font-medium">{item.label}</motion.span>
              </a>
            </li>
          )
        })}
      </motion.ul>
    </motion.div>
    </nav>
  )
}
