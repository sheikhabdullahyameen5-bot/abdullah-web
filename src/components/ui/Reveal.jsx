import { motion } from 'framer-motion'

const variants = {
  up: { hidden: { opacity: 0, y: 40 }, show: { opacity: 1, y: 0 } },
  fade: { hidden: { opacity: 0 }, show: { opacity: 1 } },
  scale: { hidden: { opacity: 0, scale: 0.94 }, show: { opacity: 1, scale: 1 } },
  left: { hidden: { opacity: 0, x: -40 }, show: { opacity: 1, x: 0 } },
  right: { hidden: { opacity: 0, x: 40 }, show: { opacity: 1, x: 0 } },
  blur: { hidden: { opacity: 0, filter: 'blur(14px)', y: 20 }, show: { opacity: 1, filter: 'blur(0px)', y: 0 } },
  clip: { hidden: { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0.4 }, show: { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1 } },
}

/** Scroll-triggered reveal with a few distinct styles so sections don't all move the same way. */
export default function Reveal({ children, as = 'div', type = 'up', delay = 0, duration = 0.9, amount = 0.25, className = '', ...rest }) {
  const Comp = motion[as] || motion.div
  return (
    <Comp className={className} variants={variants[type]} initial="hidden" whileInView="show"
      viewport={{ once: true, amount }} transition={{ duration, delay, ease: [0.16, 1, 0.3, 1] }} {...rest}>
      {children}
    </Comp>
  )
}
