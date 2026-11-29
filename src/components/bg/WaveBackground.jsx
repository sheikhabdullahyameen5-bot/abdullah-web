import useInViewPause from './useInViewPause.js'

/**
 * Wave Background — layered soft charcoal waves with one fine gold crest line.
 * Each layer is a 2×-wide SVG strip translated horizontally (seamless loop).
 */
const wave = (amp, len, y, h = 400) => {
  let d = `M0 ${y}`
  for (let x = 0; x <= 2880; x += len) d += ` Q${x + len / 4} ${y - amp} ${x + len / 2} ${y} T${x + len} ${y}`
  return d + ` V${h} H0 Z`
}
const crest = (amp, len, y) => {
  let d = `M0 ${y}`
  for (let x = 0; x <= 2880; x += len) d += ` Q${x + len / 4} ${y - amp} ${x + len / 2} ${y} T${x + len} ${y}`
  return d
}
const layers = [
  { d: wave(26, 720, 170), fill: 'url(#wv-a)', dur: 48 },
  { d: wave(34, 960, 215), fill: 'url(#wv-b)', dur: 64, rev: true },
  { d: wave(20, 480, 265), fill: 'url(#wv-c)', dur: 38 },
]

export default function WaveBackground({ className = '' }) {
  const [ref, paused] = useInViewPause()
  return (
    <div ref={ref} aria-hidden="true" data-paused={paused || undefined} className={`bg-fx pointer-events-none absolute inset-x-0 bottom-0 h-[420px] overflow-hidden ${className}`}>
      {layers.map((l, i) => (
        <svg key={i} viewBox="0 0 2880 400" preserveAspectRatio="none" className="absolute bottom-0 left-0 h-full w-[200%] will-change-transform"
          style={{ animation: `wave-x ${l.dur}s linear infinite${l.rev ? ' reverse' : ''}` }}>
          <defs>
            <linearGradient id="wv-a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#1a1508" stopOpacity=".9" /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient>
            <linearGradient id="wv-b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#141414" stopOpacity=".95" /><stop offset="1" stopColor="#000" stopOpacity="0" /></linearGradient>
            <linearGradient id="wv-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0d0b05" stopOpacity="1" /><stop offset="1" stopColor="#000" stopOpacity=".2" /></linearGradient>
          </defs>
          <path d={l.d} fill={l.fill} />
          {i === 0 && <path d={crest(26, 720, 170)} fill="none" stroke="#FFC204" strokeOpacity=".35" strokeWidth="1.2" vectorEffect="non-scaling-stroke" />}
          {i === 1 && <path d={crest(34, 960, 215)} fill="none" stroke="#FFFFFF" strokeOpacity=".08" strokeWidth="1" vectorEffect="non-scaling-stroke" />}
        </svg>
      ))}
    </div>
  )
}
