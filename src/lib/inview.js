/**
 * One IntersectionObserver per threshold, shared by every element that needs
 * an "entered the viewport" signal (reveals, headings). Far cheaper than an
 * observer (and a JS animation) per element.
 */
const observers = new Map()
const callbacks = new WeakMap()

function getObserver(threshold) {
  if (!observers.has(threshold)) {
    observers.set(threshold, new IntersectionObserver((entries, io) => {
      for (const e of entries) {
        if (!e.isIntersecting) continue
        const cb = callbacks.get(e.target)
        io.unobserve(e.target); callbacks.delete(e.target)
        cb?.()
      }
    }, { threshold }))
  }
  return observers.get(threshold)
}

/** Calls `cb` once when `el` becomes visible. Returns a cleanup function. */
export function onceInView(el, cb, threshold = 0.25) {
  if (!el) return () => {}
  if (typeof IntersectionObserver === 'undefined') { cb(); return () => {} }
  const t = Math.round(threshold * 20) / 20
  const io = getObserver(t)
  callbacks.set(el, cb); io.observe(el)
  return () => { io.unobserve(el); callbacks.delete(el) }
}

/**
 * Shared, continuous visibility watcher: toggles the `anim-off` class on elements
 * while they are off-screen, which pauses their CSS animations (see index.css).
 * One observer for every decorative animation on the page.
 */
let visIO = null
export function pauseWhenHidden(el) {
  if (!el || typeof IntersectionObserver === 'undefined') return () => {}
  if (!visIO) visIO = new IntersectionObserver((entries) => {
    for (const e of entries) e.target.classList.toggle('anim-off', !e.isIntersecting)
  }, { rootMargin: '120px' })
  el.classList.add('anim-off')
  visIO.observe(el)
  return () => visIO.unobserve(el)
}
