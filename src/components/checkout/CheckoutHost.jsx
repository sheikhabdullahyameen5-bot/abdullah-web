import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { CHECKOUT_EVENT } from '../../lib/checkout.js'
import { findPackage } from '../../data/checkout.js'

// Loaded only when someone opens it, so the rest of the site stays as light as before.
const Checkout = lazy(() => import('./Checkout.jsx'))

/**
 * Mounts the checkout when:
 *   openCheckout({ type: 'package', id })      a "Pay now" button on a pricing card
 *   #pay/<package-id>                          a shareable link, e.g. #pay/pilot
 *   #pay/quote/<Q-…>                           a custom-project payment link made in /admin/payments
 *   #payment/<SC-…>                            the client is back from PayPal: show the result
 */
function fromHash() {
  const h = window.location.hash
  let m = h.match(/^#payment\/([A-Za-z0-9-]{3,40})$/)
  if (m) return { view: 'result', orderId: m[1] }
  m = h.match(/^#pay\/quote\/(Q-[0-9A-F]{12})$/)
  if (m) return { view: 'form', item: { type: 'quote', id: m[1] } }
  m = h.match(/^#pay\/([a-z]{2,20})$/)
  if (m && findPackage(m[1])) return { view: 'form', item: { type: 'package', id: m[1] } }
  return null
}

export default function CheckoutHost() {
  const [state, setState] = useState(null)
  useEffect(() => {
    const onOpen = (e) => setState({ view: 'form', item: e.detail })
    const onHash = () => { const s = fromHash(); if (s) setState(s) }
    onHash()
    window.addEventListener(CHECKOUT_EVENT, onOpen)
    window.addEventListener('hashchange', onHash)
    return () => { window.removeEventListener(CHECKOUT_EVENT, onOpen); window.removeEventListener('hashchange', onHash) }
  }, [])
  const close = useCallback(() => {
    setState(null)
    if (/^#pay(ment)?\//.test(window.location.hash)) history.replaceState(null, '', window.location.pathname + window.location.search)
  }, [])
  const retry = useCallback((item) => setState({ view: 'form', item }), [])
  return (
    <Suspense fallback={null}>
      <AnimatePresence>{state && <Checkout key={state.view + (state.orderId || state.item?.id)} {...state} onClose={close} onRetry={retry} />}</AnimatePresence>
    </Suspense>
  )
}
