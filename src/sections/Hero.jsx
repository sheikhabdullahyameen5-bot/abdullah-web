import { useEffect, useRef, useState } from 'react'
import { pauseWhenHidden } from '../lib/inview.js'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { hero, marquee } from '../data/hero.js'
import { audiences } from '../data/services.js'
import { openContact, scrollToId } from '../lib/scroll.js'
import ChromeArcs from '../components/fx/ChromeArcs.jsx'
import RiseText from '../components/ui/RiseText.jsx'
import { LiquidGlassButton, ShinyButton } from '../components/ui/Buttons.jsx'
import { openProjectBuilder } from '../lib/builder.js'
import MediaFrame from '../components/ui/MediaFrame.jsx'
import VideoModal from '../components/ui/VideoModal.jsx'
import Icon from '../components/ui/Icon.jsx'
import useInViewPause from '../components/bg/useInViewPause.js'
import { useMedia } from '../lib/hooks.js'

const fade = (play, d) => ({ initial: { opacity: 0, y: 24 }, animate: play ? { opacity: 1, y: 0 } : {}, transition: { duration: 1, delay: d, ease: [0.16, 1, 0.3, 1] } })

export default function Hero({ ready }) {
  const [open, setOpen] = useState(false)
  const [marqueeRef, marqueePaused] = useInViewPause()
  const pingRef = useRef(null)
  useEffect(() => pauseWhenHidden(pingRef.current), [])
  const { scrollY } = useScroll()
  const frameY = useTransform(scrollY, [0, 800], [0, -80])
  const sr = hero.showreel
  const tall = sr.aspect === 'tall'
  // stacked layout: a vertical reel sits below the text, so the fade waits until it has scrolled past
  const stacked = useMedia('(max-width: 1023px)')
  const fadeOut = useTransform(scrollY, [tall && stacked ? 950 : 0, tall && stacked ? 1650 : 600], [1, 0.25])
  const fan = [1, 2, 3]
  const fanStep = stacked ? 5 : 7
  const reel = { title: 'Showreel', category: 'Showreel', aspect: tall ? 'tall' : 'wide', video: sr.video, poster: sr.poster, preview: sr.loop, alt: sr.alt, duration: sr.duration, placeholder: !sr.video && !sr.poster }

  return (
    <section id="top" className="noise relative flex min-h-[100svh] flex-col overflow-hidden pt-28 sm:pt-32">
      <ChromeArcs />
      <motion.div style={{ opacity: fadeOut }} className="shell relative z-10 flex flex-1 flex-col">
        {hero.availability && (
          <motion.div ref={pingRef} {...fade(ready, 0.05)} className="glass mb-8 inline-flex w-fit items-center gap-2.5 rounded-full px-4 py-2">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold/70" /><span className="relative h-2 w-2 rounded-full bg-gold" /></span>
            <span className="text-xs text-white/75">{hero.availability}</span>
          </motion.div>
        )}
        <motion.p {...fade(ready, 0.1)} className="eyebrow mb-7">{hero.eyebrow}</motion.p>
        <RiseText as="h1" halftone lines={hero.lines} play={ready} delay={0.12} stagger={0.017}
          className="h-display text-[clamp(3rem,7.2vw,6.5rem)]" />

        <div className="mt-10 grid flex-1 items-end gap-12 pb-14 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <motion.p {...fade(ready, 0.55)} className="lede max-w-md">{hero.description}</motion.p>
            <motion.div {...fade(ready, 0.65)} className="mt-9 flex flex-wrap gap-3">
              <ShinyButton onClick={() => openContact({})} size="lg">{hero.primaryCta.label}</ShinyButton>
              <LiquidGlassButton cta={hero.secondaryCta} size="lg" />
            </motion.div>
            <motion.div {...fade(ready, 0.7)} className="mt-4">
              <button type="button" onClick={openProjectBuilder}
                className="focus-ring group inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/[0.06] py-2 pl-2.5 pr-4 text-[13px] text-white/75 transition hover:border-gold/70 hover:text-white">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-gold text-black"><Icon name="sparkle" className="h-3.5 w-3.5" stroke={2.2} /></span>
                Custom project? <span className="font-semibold text-gold">Set your own budget</span>
                <Icon name="arrow" className="h-3.5 w-3.5 text-gold transition-transform group-hover:translate-x-0.5" />
              </button>
            </motion.div>
            <motion.div {...fade(ready, 0.75)} className="mt-9 flex flex-col gap-3 text-sm">
              {[audiences.saas, audiences.performance].map((a) => (
                <a key={a.id} href="#paths" onClick={(e) => { e.preventDefault(); window.dispatchEvent(new CustomEvent('paths:select', { detail: a.id })); scrollToId('paths') }}
                  className="group -my-2 inline-flex items-center gap-3 py-2 text-white/55 transition hover:text-bone">
                  <span className="h-px w-6 bg-gold transition-all duration-300 group-hover:w-10" />{a.cardTitle}
                </a>
              ))}
            </motion.div>
          </div>

          {/* a vertical reel sits in a 9:16 frame sized to the screen height, so it stays in view;
              a decorative empty frame behind it, offset left, gives the card a layered stack */}
          <motion.div style={{ y: frameY }} className={tall ? 'flex justify-center lg:col-span-6 lg:col-start-7 lg:justify-end' : 'lg:col-span-6 lg:col-start-7'}>
            <div className={tall ? 'relative mt-12 translate-x-[29%] sm:translate-x-[22%] lg:mt-0 lg:translate-x-[8%]' : 'contents'}>
              {tall && fan.map((i) => (
                // decorative empty frames fanned out behind the reel like a hand of cards: each one
                // pivots from the bottom, tilts further left and sits a little darker than the one in front
                <motion.div key={i} aria-hidden="true" className="pointer-events-none absolute inset-0" style={{ zIndex: 10 - i, originX: 0.5, originY: 1 }}
                  initial={{ opacity: 0, rotate: -8 }} animate={ready ? { opacity: 1 - i * 0.22, rotate: -8 - i * fanStep, x: `${-i * (stacked ? 3.5 : 5)}%` } : {}}
                  transition={{ duration: 1.3, delay: 0.55 + i * 0.08, ease: [0.16, 1, 0.3, 1] }}>
                  <div className="h-full w-full rounded-[26px] border border-white/[0.09] bg-[linear-gradient(160deg,#171717,#090909_60%)] p-2 shadow-[0_40px_70px_-30px_rgba(0,0,0,.95)]">
                    <div className="relative h-full w-full overflow-hidden rounded-[20px] bg-[radial-gradient(120%_70%_at_30%_15%,rgba(255,194,4,.10),transparent_60%),linear-gradient(180deg,#0e0e0e,#050505)] ring-1 ring-inset ring-white/[0.05]">
                      <span className="absolute left-5 top-5 h-1.5 w-1.5 rounded-full bg-gold/50" />
                      <span className="absolute inset-x-5 bottom-6 h-px bg-gradient-to-r from-gold/30 via-white/10 to-transparent" />
                    </div>
                  </div>
                </motion.div>
              ))}
            <motion.button initial={{ opacity: 0, scale: 0.94, rotate: tall ? -11 : -2 }} animate={ready ? { opacity: 1, scale: 1, rotate: tall ? -8 : -1.5 } : {}}
              transition={{ duration: 1.2, delay: 0.45, ease: [0.16, 1, 0.3, 1] }} whileHover={{ rotate: tall ? -6 : 0, scale: 1.015 }}
              onClick={() => setOpen(true)} aria-label="Play showreel" data-magnetic style={tall ? { originX: 0.5, originY: 1, backgroundColor: '#0a0a0a' } : undefined}
              className={`focus-ring group relative z-10 block rounded-[26px] p-2 glass glass-flat ${tall ? 'w-[min(52vw,290px)] shadow-[0_50px_90px_-35px_rgba(0,0,0,.95),0_0_70px_-35px_rgba(255,194,4,.45)] lg:w-[clamp(230px,calc((100svh-520px)*0.5625),320px)]' : 'w-full'}`}>
              <MediaFrame project={reel} seed={3} rounded="rounded-[20px]" autoplay={ready && !open} />
              <span className="absolute inset-0 grid place-items-center">
                <span className="grid h-20 w-20 place-items-center rounded-full bg-gold text-black shadow-[0_0_60px_-6px_rgba(255,194,4,.8)] transition-transform duration-500 group-hover:scale-110">
                  <Icon name="play" fill className="ml-1 h-7 w-7" />
                </span>
              </span>
              <span className="absolute bottom-6 left-6 flex items-center gap-2 rounded-full bg-black/60 px-3 py-1.5 text-[11px] uppercase tracking-[0.2em] text-white/80 backdrop-blur">
                <span className="h-1.5 w-1.5 rounded-full bg-gold" /> Showreel
              </span>
            </motion.button>
            </div>
          </motion.div>
        </div>
      </motion.div>

      <motion.div ref={marqueeRef} data-paused={marqueePaused || undefined} {...fade(ready, 0.9)} className="bg-fx relative z-10 overflow-hidden bg-[linear-gradient(to_bottom,transparent,rgba(0,0,0,.55)_30%,rgba(0,0,0,.55)_70%,transparent)] py-5" aria-hidden="true">
        <div className="hairline absolute inset-x-0 top-0" /><div className="hairline absolute inset-x-0 bottom-0" />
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
