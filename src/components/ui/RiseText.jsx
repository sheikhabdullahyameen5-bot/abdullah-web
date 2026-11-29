import { useEffect, useRef } from 'react'
import { parseAccents } from '../../lib/hooks.js'
import { onceInView } from '../../lib/inview.js'
import { useHalftone } from '../../lib/halftone.js'

/**
 * Meadow-Rise style typography: characters rise out of a mask with a soft blur,
 * staggered word by word. Lines may contain *accent* words (serif italic, gold).
 * `play` = true animates immediately; otherwise when scrolled into view.
 *
 * Implemented with CSS transitions (composited transform/opacity/filter) and a
 * shared IntersectionObserver — no per-character JS animation.
 *
 * `halftone` enables the premium hover (scale + glow + cursor-reactive halftone
 * inside the letters) on fine-pointer devices. Default appearance is unchanged.
 */
function Words({ line, copy = false, start = 0, stagger = 0, delay = 0 }) {
  let i = start
  return parseAccents(line).map((seg, si) =>
    seg.text.split(/(\s+)/).map((word, wi) => {
      if (/^\s+$/.test(word)) return <span key={`${si}-${wi}`}>{word}</span>
      return (
        <span key={`${si}-${wi}`} className={`rise-w inline-block whitespace-nowrap pb-[0.12em] -mb-[0.12em] align-bottom ${seg.accent ? 'accent pr-[0.06em]' : ''}`}>
          {[...word].map((ch, ci) => copy
            ? <span key={ci} className="inline-block">{ch}</span>
            : <span key={ci} className="rise-c" style={{ '--d': `${(delay + i++ * stagger).toFixed(3)}s` }}>{ch}</span>)}
        </span>
      )
    })
  )
}
const countChars = (line) => line.replace(/\*/g, '').replace(/\s+/g, '').length

export default function RiseText({ lines, as: Tag = 'h2', className = '', lineClassName = '', delay = 0, stagger = 0.022, play, amount = 0.4, halftone = false }) {
  const ref = useRef(null)
  const ht = useHalftone(halftone)
  const total = lines.reduce((n, l) => n + countChars(l), 0)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    let done
    const reveal = () => {
      el.classList.add('is-in')
      // once every character has landed, drop the rise mask so hover glow is never clipped
      done = setTimeout(() => el.classList.add('is-done'), (delay + total * stagger + 1) * 1000)
    }
    let cleanup = () => {}
    if (play === undefined) cleanup = onceInView(el, reveal, amount)
    else if (play) reveal()
    return () => { cleanup(); clearTimeout(done) }
  }, [play, amount, delay, stagger, total])

  const label = lines.map((l) => l.replace(/\*/g, '')).join(' ')
  let start = 0
  return (
    <Tag ref={ref} className={`rise ${className} ${ht.active ? 'ht' : ''}`} aria-label={label} {...ht.props}>
      {ht.active && <span ref={ht.halo} className="ht-halo" aria-hidden="true" />}
      <span className="block" aria-hidden="true">
        {lines.map((line, li) => {
          const s = start; start += countChars(line)
          return <span key={li} className={`block ${lineClassName}`}><Words line={line} start={s} stagger={stagger} delay={delay} /></span>
        })}
      </span>
      {ht.armed && (
        <span ref={ht.layer} className="ht-layer block" aria-hidden="true">
          {lines.map((line, li) => <span key={li} className={`block ${lineClassName}`}><Words line={line} copy /></span>)}
        </span>
      )}
    </Tag>
  )
}
