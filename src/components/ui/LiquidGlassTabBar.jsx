import { useEffect, useId, useRef, useState } from 'react'
import { motion } from 'framer-motion'

// Very soft fade on the right edge while more tabs are hidden off to the side.
const FADE = 'linear-gradient(to right, #000 calc(100% - 32px), rgba(0,0,0,.35))'

/**
 * Liquid Glass Tab Bar — frosted pill with a refractive active indicator that
 * glides between tabs. Keyboard: ←/→ moves between tabs. When the tabs don't
 * fit (mobile), the bar scrolls sideways, the selected tab is scrolled into view
 * and a subtle right-edge fade hints that there are more.
 */
export default function LiquidGlassTabBar({ tabs, value, onChange, label, className = '', size = 'md' }) {
  const id = useId()
  const bar = useRef(null)
  const refs = useRef([])
  const [more, setMore] = useState(false)
  const idx = tabs.findIndex((t) => (t.value ?? t) === value)

  const measure = () => {
    const el = bar.current
    if (el) setMore(el.scrollLeft + el.clientWidth < el.scrollWidth - 2)
  }
  useEffect(() => {
    const el = bar.current
    if (!el) return
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [tabs.length])

  // Keep the selected tab fully visible — scrolls the bar only, never the page.
  useEffect(() => {
    const el = bar.current, tab = refs.current[idx]
    if (!el || !tab || el.scrollWidth <= el.clientWidth) return
    const pad = 24
    const left = tab.offsetLeft - pad, right = tab.offsetLeft + tab.offsetWidth + pad
    let to = null
    if (left < el.scrollLeft) to = left
    else if (right > el.scrollLeft + el.clientWidth) to = right - el.clientWidth
    if (to === null) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollTo({ left: Math.max(0, to), behavior: reduce ? 'auto' : 'smooth' })
  }, [idx])

  const onKey = (e) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return
    e.preventDefault()
    const n = (idx + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length
    onChange(tabs[n].value ?? tabs[n]); refs.current[n]?.focus({ preventScroll: true })
  }
  const pad = size === 'sm' ? 'px-3.5 py-2 text-[13px] sm:px-4' : 'px-4 py-2.5 text-[13px] sm:px-6 sm:text-sm'
  return (
    <div ref={bar} role="tablist" aria-label={label} onKeyDown={onKey} onScroll={measure}
      style={more ? { WebkitMaskImage: FADE, maskImage: FADE } : undefined}
      className={`glass relative inline-flex max-w-full gap-1 overflow-x-auto rounded-full p-1.5 no-scrollbar ${className}`}>
      {tabs.map((t, i) => {
        const v = t.value ?? t
        const active = v === value
        return (
          <button key={v} ref={(el) => (refs.current[i] = el)} role="tab" aria-selected={active} tabIndex={active ? 0 : -1}
            onClick={() => onChange(v)} data-magnetic
            className={`focus-ring relative z-10 whitespace-nowrap rounded-full font-medium transition-colors duration-300 ${pad} ${active ? 'text-black' : 'text-white/60 hover:text-bone'}`}>
            {active && (
              <motion.span layoutId={`tab-${id}`} transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                className="absolute inset-0 -z-10 rounded-full bg-gold shadow-[inset_0_1px_1px_rgba(255,255,255,.7),inset_0_-6px_12px_-6px_rgba(120,80,0,.6),0_6px_24px_-6px_rgba(255,194,4,.6)]">
                <span className="absolute inset-x-3 top-[3px] h-[40%] rounded-full bg-gradient-to-b from-white/60 to-transparent" />
              </motion.span>
            )}
            {t.label ?? t}
          </button>
        )
      })}
    </div>
  )
}
