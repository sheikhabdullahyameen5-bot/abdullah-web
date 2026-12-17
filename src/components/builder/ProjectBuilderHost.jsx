import { lazy, Suspense, useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { BUILDER_EVENT } from '../../lib/builder.js'

// Loaded only when someone opens it, so the rest of the site stays as light as before.
const ProjectBuilder = lazy(() => import('./ProjectBuilder.jsx'))

/** Mounts the Custom Project Builder whenever anything calls openProjectBuilder(). */
export default function ProjectBuilderHost() {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const on = () => setOpen(true)
    window.addEventListener(BUILDER_EVENT, on)
    return () => window.removeEventListener(BUILDER_EVENT, on)
  }, [])
  return (
    <Suspense fallback={null}>
      <AnimatePresence>{open && <ProjectBuilder onClose={() => setOpen(false)} />}</AnimatePresence>
    </Suspense>
  )
}
