import Reveal from './Reveal.jsx'
import RiseText from './RiseText.jsx'

export default function SectionHeader({ eyebrow, title, intro, align = 'left', className = '', titleClass = 'h-section' }) {
  const center = align === 'center'
  return (
    <header className={`mb-10 sm:mb-14 ${center ? 'mx-auto max-w-4xl text-center' : 'max-w-4xl'} ${className}`}>
      {eyebrow && <Reveal type="fade"><p className={`eyebrow mb-6 ${center ? 'justify-center' : ''}`}>{eyebrow}</p></Reveal>}
      <RiseText lines={Array.isArray(title) ? title : [title]} className={titleClass} halftone />
      {intro && <Reveal delay={0.25}><p className={`lede mt-5 max-w-2xl ${center ? 'mx-auto' : ''}`}>{intro}</p></Reveal>}
    </header>
  )
}
