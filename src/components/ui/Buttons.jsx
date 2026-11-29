import { useEffect, useRef } from 'react'
import { runCta } from '../../lib/scroll.js'
import { pauseWhenHidden } from '../../lib/inview.js'
import Icon from './Icon.jsx'

function useAction(cta, onClick) {
  return (e) => {
    if (onClick) return onClick(e)
    if (!cta) return
    if (cta.external) return
    e.preventDefault()
    runCta(cta)
  }
}
const hrefOf = (cta) => (cta?.external ? cta.href : cta?.href || '#contact')

/**
 * Liquid Glass Button — frosted, refractive glass with a moving top highlight.
 * Reserved for a few important secondary actions.
 */
export function LiquidGlassButton({ cta, onClick, children, className = '', size = 'md', type, ...rest }) {
  const Comp = type ? 'button' : 'a'
  const pad = size === 'lg' ? 'px-8 py-4 text-[15px]' : 'px-6 py-3 text-sm'
  return (
    <Comp href={type ? undefined : hrefOf(cta)} type={type} onClick={useAction(cta, onClick)} data-magnetic
      target={cta?.external ? '_blank' : undefined} rel={cta?.external ? 'noreferrer' : undefined}
      className={`focus-ring group relative isolate inline-flex select-none items-center justify-center gap-2.5 overflow-hidden rounded-full font-medium text-bone transition-transform duration-300 active:scale-[0.97] ${pad} ${className}`} {...rest}>
      {/* glass body */}
      <span className="absolute inset-0 -z-10 rounded-full bg-white/[0.06] backdrop-blur-xl backdrop-saturate-150" />
      {/* rim light */}
      <span className="absolute inset-0 -z-10 rounded-full [background:linear-gradient(180deg,rgba(255,255,255,.35),rgba(255,255,255,.04)_40%,rgba(255,194,4,.25))] [mask:linear-gradient(#000_0_0)_content-box_exclude,linear-gradient(#000_0_0)] p-px" />
      {/* inner refraction */}
      <span className="absolute inset-0 -z-10 rounded-full shadow-[inset_0_1px_1px_rgba(255,255,255,.35),inset_0_-8px_16px_-8px_rgba(255,194,4,.35),inset_0_8px_20px_-12px_rgba(255,255,255,.35)]" />
      {/* specular highlight that slides on hover */}
      <span className="absolute -top-1/2 left-[-30%] -z-10 h-full w-[60%] rounded-full bg-white/25 blur-md transition-all duration-700 ease-out group-hover:left-[70%]" />
      {/* warm under-glow on hover */}
      <span className="absolute inset-x-6 -bottom-3 -z-10 h-6 rounded-full bg-gold/0 blur-xl transition-colors duration-500 group-hover:bg-gold/40" />
      <span className="relative">{children || cta?.label}</span>
    </Comp>
  )
}

/** Shiny Button — solid gold with a travelling shimmer. The primary action style. */
export function ShinyButton({ cta, onClick, children, className = '', size = 'md', arrow = true, type, disabled, ...rest }) {
  const Comp = type ? 'button' : 'a'
  const shine = useRef(null)
  useEffect(() => pauseWhenHidden(shine.current), [])
  const pad = size === 'lg' ? 'px-8 py-4 text-[15px]' : 'px-6 py-3 text-sm'
  return (
    <Comp href={type ? undefined : hrefOf(cta)} type={type} disabled={disabled} onClick={useAction(cta, onClick)} data-magnetic
      className={`focus-ring group relative isolate inline-flex select-none items-center justify-center gap-2 overflow-hidden rounded-full bg-gold font-semibold text-black shadow-[0_10px_40px_-10px_rgba(255,194,4,.55),inset_0_1px_0_rgba(255,255,255,.5)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_50px_-12px_rgba(255,194,4,.75),inset_0_1px_0_rgba(255,255,255,.6)] active:translate-y-0 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 ${pad} ${className}`} {...rest}>
      <span ref={shine} className="pointer-events-none absolute inset-y-0 left-0 w-1/3 animate-shimmer bg-gradient-to-r from-transparent via-white/70 to-transparent opacity-80" />
      <span className="relative">{children || cta?.label}</span>
      {arrow && <Icon name="arrow" className="relative h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" stroke={2} />}
    </Comp>
  )
}

/** Quiet outline button for tertiary actions. */
export function GhostButton({ cta, onClick, children, className = '', ...rest }) {
  return (
    <a href={hrefOf(cta)} onClick={useAction(cta, onClick)} data-magnetic
      className={`focus-ring group inline-flex items-center gap-2 rounded-full border border-white/15 px-6 py-3 text-sm font-medium text-white/85 transition hover:border-gold/60 hover:text-bone ${className}`} {...rest}>
      {children || cta?.label}
      <Icon name="arrowUpRight" className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </a>
  )
}
