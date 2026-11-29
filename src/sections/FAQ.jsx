import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { faqs } from '../data/faq.js'
import { settings } from '../data/brand.js'

const answerOf = (f) => (f.detailFlag && !settings[f.detailFlag] && f.aBrief ? f.aBrief : f.a)
import SectionHeader from '../components/ui/SectionHeader.jsx'
import Reveal from '../components/ui/Reveal.jsx'

export default function FAQ() {
  const [open, setOpen] = useState(0)
  return (
    <section id="faq" className="section">
      <div className="shell grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4"><div className="lg:sticky lg:top-32"><SectionHeader eyebrow="FAQ" title={['Questions,', '*answered.*']} titleClass="h-section lg:text-[clamp(2.5rem,4.4vw,4.75rem)]" /></div></div>
        <div className="lg:col-span-8">
          {faqs.map((f, i) => {
            const on = open === i
            return (
              <Reveal key={f.q} delay={Math.min(i, 5) * 0.04} amount={0.6} className="border-b border-white/10">
                <h3>
                  <button onClick={() => setOpen(on ? -1 : i)} aria-expanded={on} aria-controls={`faq-${i}`}
                    className="focus-ring group flex w-full items-center justify-between gap-6 py-6 text-left text-lg font-medium sm:text-xl">
                    <span className={`transition-colors ${on ? 'text-gold' : 'group-hover:text-gold'}`}>{f.q}</span>
                    <span className={`relative grid h-9 w-9 flex-none place-items-center rounded-full border transition-all duration-300 ${on ? 'rotate-45 border-gold bg-gold text-black' : 'border-white/15'}`}>
                      <span className="absolute h-px w-3.5 bg-current" /><span className="absolute h-3.5 w-px bg-current" />
                    </span>
                  </button>
                </h3>
                <AnimatePresence initial={false}>
                  {on && (
                    <motion.div id={`faq-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                      <p className="max-w-2xl pb-7 leading-relaxed text-white/60">{answerOf(f)}</p>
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
