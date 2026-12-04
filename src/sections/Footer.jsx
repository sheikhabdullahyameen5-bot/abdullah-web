import { brand, contact, socials } from '../data/brand.js'
import { visibleNav } from '../components/nav/GlassSidebar.jsx'
import { scrollToId } from '../lib/scroll.js'
import RiseText from '../components/ui/RiseText.jsx'
import Sparkles from '../components/bg/Sparkles.jsx'

// First word plain, the rest in the gold serif accent. A one-word name stays plain.
const wordmark = (name) => { const [first, ...rest] = name.trim().split(/\s+/); return rest.length ? `${first} *${rest.join(' ')}*` : first }

export default function Footer() {
  const links = socials.filter((s) => s.url)
  return (
    <footer className="relative overflow-hidden pt-14">
      <div className="shell">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-2xl font-semibold tracking-tight">{brand.name}</p>
            <p className="mt-2 text-white/50">{brand.tagline}</p>
            {contact.email && <a href={`mailto:${contact.email}`} className="mt-6 inline-block text-lg text-gold underline-offset-4 hover:underline">{contact.email}</a>}
          </div>
          <nav aria-label="Footer" className="md:col-span-4">
            <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.22em] text-white/35">Explore</p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              {visibleNav.filter((n) => n.id !== 'top').map((n) => (
                <li key={n.id}><a href={`#${n.id}`} onClick={(e) => { e.preventDefault(); scrollToId(n.id) }} className="text-white/60 transition hover:text-gold">{n.label}</a></li>
              ))}
            </ul>
          </nav>
          <div className="md:col-span-3">
            {links.length > 0 && (<>
              <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.22em] text-white/35">Follow</p>
              <ul className="space-y-2.5 text-sm">{links.map((s) => <li key={s.label}><a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={`${s.label} (opens in a new tab)`} className="focus-ring -my-2 inline-block min-w-[44px] py-2 pr-4 text-white/60 transition hover:text-gold">{s.label}</a></li>)}</ul>
            </>)}
            <button onClick={() => scrollToId('top')} className="focus-ring -my-2 mt-4 py-2 text-sm text-white/50 transition hover:text-gold">Back to top ↑</button>
          </div>
        </div>
      </div>
      {/* Meadow-Rise wordmark */}
      <div className="relative isolate mt-12 select-none overflow-hidden px-4 text-center" aria-hidden="true">
        <div className="edge-fade pointer-events-none absolute inset-x-0 -top-10 bottom-0 -z-10 [--edge:35%]">
          <Sparkles density={1.4} maxCount={120} />
        </div>
        <RiseText as="p" halftone lines={[wordmark(brand.name)]} stagger={0.045} amount={0.2}
          className="whitespace-nowrap font-display text-[clamp(2.75rem,12.4vw,13rem)] font-semibold leading-[0.85] tracking-tightest text-white/[0.92]" />
      </div>
      <div className="hairline" />
      <div className="shell flex flex-col justify-between gap-3 py-8 text-xs text-white/35 sm:flex-row">
        <p>© {new Date().getFullYear()} {brand.name}. All rights reserved.</p>
        <p>{brand.tagline}</p>
      </div>
    </footer>
  )
}
