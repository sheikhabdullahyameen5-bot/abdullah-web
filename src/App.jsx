import { useSmoothScroll } from './hooks.js'
import { audiences } from './data/site.js'
import Navbar from './components/Navbar.jsx'
import Hero from './components/Hero.jsx'
import Marquee from './components/Marquee.jsx'
import Paths from './components/Paths.jsx'
import Work from './components/Work.jsx'
import AudienceSection from './components/AudienceSection.jsx'
import About from './components/About.jsx'
import Process from './components/Process.jsx'
import Pricing from './components/Pricing.jsx'
import Agency from './components/Agency.jsx'
import Testimonials from './components/Testimonials.jsx'
import FAQ from './components/FAQ.jsx'
import Contact from './components/Contact.jsx'
import Footer from './components/Footer.jsx'
import FloatingActions from './components/FloatingActions.jsx'

export default function App() {
  useSmoothScroll()
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-ink-950">Skip to content</a>
      <Navbar />
      <main id="main">
        <Hero />
        <Marquee />
        <Paths />
        <Work />
        <AudienceSection data={audiences.saas} tone="sky" />
        <AudienceSection data={audiences.performance} tone="accent" alt />
        <About />
        <Process />
        <Pricing />
        <Agency />
        <Testimonials />
        <FAQ />
        <Contact />
      </main>
      <Footer />
      <FloatingActions />
    </>
  )
}
