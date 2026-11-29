import { site, navLinks } from '../data/site.js'
import { scrollToHash } from '../hooks.js'

export default function Footer() {
  // Only links you have filled in are shown.
  const socials = [
    ['LinkedIn', site.linkedin], ['Instagram', site.instagram], ['YouTube', site.youtube], ['X', site.x],
  ].filter(([, url]) => url)

  return (
    <footer className="border-t border-white/10 py-12 pb-28 sm:pb-12">
      <div className="container-x grid gap-8 text-sm text-white/40 md:grid-cols-[1fr_auto_1fr] md:items-center">
        <div>
          <p className="font-display text-xl text-bone">{site.name}</p>
          <p className="mt-1">{site.tagline}</p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 md:justify-center" aria-label="Footer">
          {navLinks.map((l) => <a key={l.href} href={l.href} onClick={(e) => { e.preventDefault(); scrollToHash(l.href) }} className="transition hover:text-bone">{l.label}</a>)}
        </nav>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 md:justify-end">
          {site.email && <a href={`mailto:${site.email}`} className="transition hover:text-bone">{site.email}</a>}
          {socials.map(([label, url]) => <a key={label} href={url} target="_blank" rel="noreferrer" className="transition hover:text-bone">{label}</a>)}
          <button onClick={() => scrollToHash('#top')} className="transition hover:text-accent">Back to top ↑</button>
        </div>
      </div>
      <p className="container-x mt-10 text-xs text-white/25">© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
    </footer>
  )
}
