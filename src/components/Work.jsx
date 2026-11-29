import { useMemo, useState } from 'react'
import { AnimatePresence, LayoutGroup } from 'framer-motion'
import { categories, projects } from '../data/site.js'
import SectionHeading from './SectionHeading.jsx'
import ProjectCard from './ProjectCard.jsx'
import VideoModal from './VideoModal.jsx'
import Reveal from './Reveal.jsx'

export default function Work() {
  const [active, setActive] = useState('All')
  const [open, setOpen] = useState(null)
  // Tabs = 'All' + categories that actually have projects (in the order of
  // `categories`), plus any new category used in projects. No empty tabs.
  const tabs = useMemo(() => {
    const used = new Set(projects.map((p) => p.category))
    const ordered = categories.filter((c) => c !== 'All' && used.has(c))
    const extra = [...used].filter((c) => c && !categories.includes(c))
    return ['All', ...ordered, ...extra]
  }, [])
  const sorted = useMemo(() => [...projects].sort((a, b) => Number(!!b.featured) - Number(!!a.featured)), [])
  const visible = useMemo(() => (active === 'All' ? sorted : sorted.filter((p) => p.category === active)), [active, sorted])

  return (
    <section id="work" className="section">
      <div className="container-x">
        <SectionHeading eyebrow="Selected work" title="Product stories &" italic="ad creatives." intro="Filter by the kind of work you need. Hover to preview, click to watch." />

        <Reveal className="-mx-5 mb-12 overflow-x-auto px-5 sm:mx-0 sm:px-0 [scrollbar-width:none]">
          <div role="tablist" aria-label="Filter projects" className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
            {tabs.map((c) => (
              <button key={c} role="tab" aria-selected={active === c} onClick={() => setActive(c)}
                className={`whitespace-nowrap rounded-full border px-5 py-2.5 text-sm transition-all duration-300 ${active === c ? 'border-accent bg-accent text-ink-950' : 'border-white/12 text-white/60 hover:border-white/40 hover:text-bone'}`}>
                {c}
              </button>
            ))}
          </div>
        </Reveal>

        <LayoutGroup>
          <div className="columns-1 gap-6 sm:columns-2 lg:columns-3">
            <AnimatePresence mode="popLayout">
              {visible.map((p, i) => <ProjectCard key={p.id} project={p} index={i} onOpen={setOpen} />)}
            </AnimatePresence>
          </div>
        </LayoutGroup>

        {visible.length === 0 && (
          <div className="card p-12 text-center text-white/50">No projects in this category yet.</div>
        )}
      </div>
      <AnimatePresence>{open && <VideoModal project={open} onClose={() => setOpen(null)} />}</AnimatePresence>
    </section>
  )
}
