import Reveal from './Reveal.jsx'

export default function SectionHeading({ eyebrow, title, italic, intro, align = 'left' }) {
  return (
    <div className={`mb-14 sm:mb-20 max-w-3xl ${align === 'center' ? 'mx-auto text-center' : ''}`}>
      <Reveal><p className="eyebrow mb-5">{eyebrow}</p></Reveal>
      <Reveal delay={0.08}>
        <h2 className="h-display text-5xl sm:text-6xl lg:text-7xl">
          {title} {italic && <em className="text-accent">{italic}</em>}
        </h2>
      </Reveal>
      {intro && <Reveal delay={0.16}><p className="mt-6 text-lg text-white/60 leading-relaxed">{intro}</p></Reveal>}
    </div>
  )
}
