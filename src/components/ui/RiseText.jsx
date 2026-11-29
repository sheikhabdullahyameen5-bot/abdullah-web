import { motion } from 'framer-motion'
import { parseAccents } from '../../lib/hooks.js'

/**
 * Meadow-Rise style typography: characters rise out of a mask with a soft blur,
 * staggered word by word. Lines may contain *accent* words (serif italic, gold).
 * `play` = true animates on mount; otherwise it animates when scrolled into view.
 */
export default function RiseText({ lines, as: Tag = 'h2', className = '', lineClassName = '', delay = 0, stagger = 0.022, play, amount = 0.4 }) {
  let i = 0
  const trigger = play === undefined
    ? { initial: 'hidden', whileInView: 'show', viewport: { once: true, amount } }
    : { initial: 'hidden', animate: play ? 'show' : 'hidden' }
  const label = lines.map((l) => l.replace(/\*/g, '')).join(' ')

  return (
    <Tag className={className} aria-label={label}>
      <motion.span className="block" aria-hidden="true" {...trigger}>
        {lines.map((line, li) => (
          <span key={li} className={`block ${lineClassName}`}>
            {parseAccents(line).map((seg, si) =>
              seg.text.split(/(\s+)/).map((word, wi) => {
                if (/^\s+$/.test(word)) return <span key={`${si}-${wi}`}>{word}</span>
                return (
                  <span key={`${si}-${wi}`} className={`inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom ${seg.accent ? 'accent pr-[0.06em]' : ''}`}>
                    {[...word].map((ch) => {
                      const d = delay + i++ * stagger
                      return (
                        <motion.span key={i} className="inline-block will-change-transform"
                          variants={{ hidden: { y: '110%', opacity: 0, filter: 'blur(8px)', rotate: 6 }, show: { y: '0%', opacity: 1, filter: 'blur(0px)', rotate: 0 } }}
                          transition={{ duration: 0.9, delay: d, ease: [0.16, 1, 0.3, 1] }}>
                          {ch}
                        </motion.span>
                      )
                    })}
                  </span>
                )
              })
            )}
          </span>
        ))}
      </motion.span>
    </Tag>
  )
}
