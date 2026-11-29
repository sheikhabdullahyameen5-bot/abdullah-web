import { openContact, scrollToHash } from '../hooks.js'

/**
 * A button that either scrolls to a section (`href`) or opens the
 * inquiry form with fields pre-selected (`cta.projectType` / `cta.engagement`).
 */
export default function CtaButton({ cta, variant = 'primary', className = '', arrow = true }) {
  if (!cta) return null
  const go = (e) => {
    e.preventDefault()
    if (cta.href) scrollToHash(cta.href)
    else openContact({ projectType: cta.projectType, engagement: cta.engagement })
  }
  return (
    <a href={cta.href || '#contact'} onClick={go} className={`btn ${variant === 'primary' ? 'btn-primary' : 'btn-ghost'} ${className}`}>
      {cta.label}
      {arrow && <span aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>}
    </a>
  )
}
