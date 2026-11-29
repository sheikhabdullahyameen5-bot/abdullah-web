import { useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { hero, marquee } from '../data/hero.js'
import { audiences } from '../data/services.js'
import { openContact, scrollToId } from '../lib/scroll.js'
import ChromeArcs from '../components/fx/ChromeArcs.jsx'
import RiseText from '../components/ui/RiseText.jsx'
import { LiquidGlassButton, ShinyButton } from '../components/ui/Buttons.jsx'
import MediaFrame from '../components/ui/MediaFrame.jsx'
import VideoModal from '../components/ui/VideoModal.jsx'
import Icon from '../components/ui/Icon.jsx'

const fade = (play, d) => ({ initial: { opacity: 0, y: 24 }, animate: play ? { opacity: 1, y: 0 } : {}, transition: { duration: 1, delay: d, ease: [0.16, 1, 0.3, 1] } })

export default function Hero({ ready }) {
  const [open, setOpen] = useState(false)
  const { scrollY } = useScroll()
  const frameY = useTransform(scrollY, [0, 800], [0, -80])
  const fadeOut = useTransform(scrollY, [0, 600], [1, 0.25])
  const reel = { title: 'Showreel', category: 'Showreel', aspect: 'wide', video: hero.showreel.video, poster: hero.showreel.poster, placeholder: !hero.showreel.video && !hero.showreel.poster }

  return (
    <section id="top" className="noise relative flex min-h-[100svh] flex-col overflow-hidden pt-32 sm:pt-36">
      <ChromeArcs />
      <motion.div style={{ opacity: fadeOut }} className="shell relative z-10 flex flex-1 flex-col">
        {hero.availability && (
          <motion.div {...fade(ready, 0.1)} className="glass mb-8 inline-flex w-fit items-center gap-2.5 rounded-full px-4 py-2">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold/70" /><span className="relative h-2 w-2 rounded-full bg-gold" /></span>
            <span className="text-xs text-white/75">{hero.availability}</span>
          </motion.div>
        )}
        <motion.p {...fade(ready, 0.2)} className="eyebrow mb-7">{hero.eyebrow}</motion.p>
        <RiseText as="h1" lines={hero.lines} play={ready} delay={0.25} stagger={0.028}
          className="h-display text-[clamp(3.1rem,9.6vw,9.5rem)]" />

        <div className="mt-12 grid flex-1 items-end gap-12 pb-16 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <motion.p {...fade(ready, 1.0)} className="lede max-w-md">{hero.description}</motion.p>
            <motion.div {...fade(ready, 1.15)} className="mt-9 flex flex-wrap gap-3">
              <ShinyButton onClick={() => openContact({})} size="lg">{hero.primaryCta.label}</ShinyButton>
              <LiquidGlassButton cta={hero.secondaryCta} size="lg" />
            </motion.div>
            <motion.div {...fade(ready, 1.3)} className="mt-9 flex flex-col gap-3 text-sm sm:flex-row sm:gap-8">
              {[audiences.saas, audiences.performance].map((a) => (
                <a key={a.id} href="#paths" onClick={(e) => { e.preventDefault(); window.dispatchEvent(new CustomEvent('paths:select', { detail: a.id })); scrollToId('paths') }}
                  className="group inline-flex items-center gap-3 text-white/55 transition hover:text-bone">
                  <span className="h-px w-6 bg-gold transition-all duration-300 group-hover:w-10" />{a.cardTitle}
                </a>
              ))}
            </motion.div>
          </div>

          <motion.div style={{ y: frameY }} className="lg:col-span-6 lg:col-start-7">
            <motion.button initial={{ opacity: 0, scale: 0.94, rotate: -2 }} animate={ready ? { opacity: 1, scale: 1, rotate: -1.5 } : {}}
              transition={{ duration: 1.3, delay: 0.9, ease: [0.16, 1, 0.3, 1] }} whileHover={{ rotate: 0, scale: 1.015 }}
              onClick={() => setOpen(true)} aria-label="Play showreel" data-magnetic
              className="focus-ring group relative block w-full rounded-[26px] p-2 glass">
              <MediaFrame project={reel} seed={3} rounded="rounded-[20px]" />
              <span className="absolute inset-0 grid place-items-center">
                <span className="grid h-20 w-20 place-items-center rounded-full bg-gold text-black shadow-[0_0_60px_-6px_rgba(255,194,4,.8)] transition-transform duration-500 group-hover:scale-110">
                  <Icon name="play" fill className="ml-1 h-7 w-7" />
                </span>
              </span>
              <span className="absolute bottom-6 left-6 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] text-white/80 backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" /> Showreel
              </span>
            </motion.button>
          </motion.div>
        </div>
      </motion.div>

      <motion.div {...fade(ready, 1.5)} className="relative z-10 overflow-hidden border-y border-white/[0.07] bg-black/50 py-5 backdrop-blur" aria-hidden="true">
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap">
          {[...marquee, ...marquee, ...marquee, ...marquee].map((w, i) => (
            <span key={i} className="flex items-center gap-10 font-display text-xl font-medium tracking-tight text-white/60 sm:text-2xl">
              {w}<span className="h-1.5 w-1.5 rotate-45 bg-gold" />
            </span>
          ))}
        </div>
      </motion.div>
      <AnimatePresence>{open && <VideoModal project={reel} onClose={() => setOpen(false)} />}</AnimatePresence>
    </section>
  )
}
