import { useEffect } from 'react'

/**
 * Lets the browser skip rendering (style, layout, paint and GPU layers) of
 * sections that are far off-screen, with no visual change:
 *  - applied only after the page has rendered fully once;
 *  - each section's real height is measured and used as its placeholder size,
 *    so page length, scroll positions and anchors stay exact;
 *  - re-measured on resize;
 *  - only sections that already clip their own content (no bleeding effects).
 */
const IDS = ['clients', 'about', 'paths', 'work', 'process', 'testimonials', 'pricing', 'agencies', 'faq']

export function useContentVisibility(ready) {
  useEffect(() => {
    if (!ready || typeof CSS === 'undefined' || !CSS.supports('content-visibility', 'auto')) return
    const main = document.getElementById('main')
    let t = 0, raf = 0
    const apply = () => {
      main.classList.remove('cv-on')
      raf = requestAnimationFrame(() => {
        for (const id of IDS) {
          const el = document.getElementById(id)
          if (!el) continue
          el.classList.add('cv')
          // contain-intrinsic-size sizes the content box, so subtract padding/border
          const cs = getComputedStyle(el)
          const chrome = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom) + parseFloat(cs.borderTopWidth) + parseFloat(cs.borderBottomWidth)
          el.style.setProperty('--cis', `${el.getBoundingClientRect().height - chrome}px`)
        }
        main.classList.add('cv-on')
      })
    }
    // wait for fonts + the opening reveal so measured heights are final
    const start = setTimeout(() => (document.fonts?.ready || Promise.resolve()).then(apply), 1200)
    const onResize = () => { clearTimeout(t); t = setTimeout(apply, 250) }
    window.addEventListener('resize', onResize)
    return () => { clearTimeout(start); clearTimeout(t); cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); main.classList.remove('cv-on') }
  }, [ready])
}
