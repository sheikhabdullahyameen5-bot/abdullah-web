import { useEffect, useState } from 'react'
import { openCheckout, payConfig, showPayButtons } from '../../lib/checkout.js'
import { findPackage } from '../../data/checkout.js'

/**
 * A quiet "Pay now securely" link under a pricing card's main button. It renders nothing until the
 * payment backend is configured — and on the public site, until it is in live mode — so the pricing
 * section looks exactly as before while PayPal is being set up.
 */
export default function PayNow({ packageId, className = '' }) {
  const [on, setOn] = useState(false)
  useEffect(() => {
    if (!findPackage(packageId)) return undefined
    let alive = true
    payConfig().then((c) => { if (alive) setOn(showPayButtons(c)) })
    return () => { alive = false }
  }, [packageId])
  if (!on) return null
  return (
    <button type="button" onClick={() => openCheckout({ type: 'package', id: packageId })}
      className={`focus-ring group inline-flex items-center gap-2 rounded-full text-sm text-white/60 transition hover:text-gold ${className}`}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-3.5 w-3.5 text-gold" aria-hidden="true"><rect x="4" y="10.5" width="16" height="10.5" rx="2.5" /><path d="M8 10.5V7a4 4 0 0 1 8 0v3.5" /></svg>
      <span>Or pay now securely — PayPal or card</span>
    </button>
  )
}
