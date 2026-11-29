import { useCallback } from 'react'
import { motion } from 'framer-motion'
import { parseAccents, useFinePointer } from '../../lib/hooks.js'

/**
 * Meadow-Rise style typography: characters rise out of a mask with a soft blur,
 * staggered word by word. Lines may contain *accent* words (serif italic, gold).
 * `play` = true animates on mount; otherwise it animates when scrolled into view.
 *
 * `halftone` adds the interactive hover detail: an aria-hidden copy with the
 * exact same glyph structure sits over the real text and reveals an animated
 * halftone dot screen inside the letters around the cursor. The real heading
 * is never altered (fine-pointer devices only; see .ht / .ht-layer in index.css).
 */
function Words({ line, renderChar }) {
  return parseAccents(line).map((seg, si) =>
    seg.text.split(/(\s+)/).map((word, wi) => {
      if (/^\s+$/.test(word)) return <span key={`${si}-${wi}`}>{word}</span>
      return (
        <span key={`${si}-${wi}`} className={`inline-block overflow-hidden whitespace-nowrap pb-[0.12em] -mb-[0.12em] align-bottom ${seg.accent ? 'accent pr-[0.06em]' : ''}`}>
          {[...word].map((ch, ci) => renderChar(ch, `${si}-${wi}-${ci}`))}
        </span>
      )
    })
  )
}

export default function RiseText({ lines, as: Tag = 'h2', className = '', lineClassName = '', delay = 0, stagger = 0.022, play, amount = 0.4, halftone = false }) {
  const fine = useFinePointer()
  const withHalftone = halftone && fine
  let i = 0
  const trigger = play === undefined
    ? { initial: 'hidden', whileInView: 'show', viewport: { once: true, amount } }
    : { initial: 'hidden', animate: play ? 'show' : 'hidden' }
  const label = lines.map((l) => l.replace(/\*/g, '')).join(' ')
  const onMove = useCallback((e) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--hx', `${e.clientX - r.left}px`)
    e.currentTarget.style.setProperty('--hy', `${e.clientY - r.top}px`)
  }, [])

  return (
    <Tag className={`${className} ${withHalftone ? 'ht' : ''}`} aria-label={label} onPointerMove={withHalftone ? onMove : undefined}>
      <motion.span className="block" aria-hidden="true" {...trigger}>
        {lines.map((line, li) => (
          <span key={li} className={`block ${lineClassName}`}>
            <Words line={line} renderChar={(ch, k) => {
              const d = delay + i++ * stagger
              return (
                <motion.span key={k} className="inline-block will-change-transform"
                  variants={{ hidden: { y: '110%', opacity: 0, filter: 'blur(8px)', rotate: 6 }, show: { y: '0%', opacity: 1, filter: 'blur(0px)', rotate: 0 } }}
                  transition={{ duration: 0.9, delay: d, ease: [0.16, 1, 0.3, 1] }}>
                  {ch}
                </motion.span>
              )
            }} />
          </span>
        ))}
      </motion.span>
      {withHalftone && (
        <span className="ht-layer block" aria-hidden="true">
          {lines.map((line, li) => (
            <span key={li} className={`block ${lineClassName}`}>
              <Words line={line} renderChar={(ch, k) => <span key={k} className="inline-block">{ch}</span>} />
            </span>
          ))}
        </span>
      )}
    </Tag>
  )
}
