import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { faqs } from '../data/site.js'
import SectionHeading from './SectionHeading.jsx'
import Reveal from './Reveal.jsx'

export default function FAQ() {
  const [open, setOpen] = useState(0)
  return (
    <section id="faq" className="section border-t border-white/5">
      <div className="container-x grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4"><SectionHeading eyebrow="FAQ" title="Questions," italic="answered." /></div>
        <div className="lg:col-span-8">
          {faqs.map((f, i) => {
            const isOpen = open === i
            return (
              <Reveal key={f.q} delay={Math.min(i, 4) * 0.04} className="border-b border-white/10">
                <h3>
                  <button onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen} aria-controls={`faq-${i}`}
                    className="flex w-full items-center justify-between gap-6 py-6 text-left text-lg transition hover:text-accent sm:text-xl">
                    {f.q}
                    <span className={`grid h-8 w-8 flex-none place-items-center rounded-full border border-white/15 text-base transition-transform duration-300 ${isOpen ? 'rotate-45 border-accent text-accent' : ''}`}>+</span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div id={`faq-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                      <p className="max-w-2xl pb-6 leading-relaxed text-white/60">{f.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Reveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
