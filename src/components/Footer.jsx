import { site, navLinks } from '../data/site.js'
import { scrollToHash } from '../hooks.js'

export default function Footer() {
  return (
    <footer className="border-t border-white/10 py-10">
      <div className="container-x flex flex-col items-center justify-between gap-6 text-sm text-white/40 md:flex-row">
        <p>© {new Date().getFullYear()} {site.name} · {site.tagline}</p>
        <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2" aria-label="Footer">
          {navLinks.map((l) => <a key={l.href} href={l.href} onClick={(e) => { e.preventDefault(); scrollToHash(l.href) }} className="transition hover:text-bone">{l.label}</a>)}
        </nav>
        <button onClick={() => scrollToHash('#top')} className="transition hover:text-accent">Back to top ↑</button>
      </div>
    </footer>
  )
}
