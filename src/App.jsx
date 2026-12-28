import { useState } from 'react'
import { useHashLanding, useSmoothScroll } from './lib/scroll.js'
import { useContentVisibility } from './lib/contentVisibility.js'
import HelloIntro from './components/fx/HelloIntro.jsx'
import MagneticCursor from './components/fx/MagneticCursor.jsx'
import GlassSidebar from './components/nav/GlassSidebar.jsx'
import TopBar from './components/nav/TopBar.jsx'
import ChatWidget from './components/chat/ChatWidget.jsx'
import ProjectBuilderHost from './components/builder/ProjectBuilderHost.jsx'
import CheckoutHost from './components/checkout/CheckoutHost.jsx'
import Hero from './sections/Hero.jsx'
import Clients from './sections/Clients.jsx'
import About from './sections/About.jsx'
import Paths from './sections/Paths.jsx'
import Services from './sections/Services.jsx'
import Work from './sections/Work.jsx'
import Process from './sections/Process.jsx'
import Testimonials from './sections/Testimonials.jsx'
import Pricing from './sections/Pricing.jsx'
import Agency from './sections/Agency.jsx'
import FAQ from './sections/FAQ.jsx'
import Contact from './sections/Contact.jsx'
import Footer from './sections/Footer.jsx'

export default function App() {
  useSmoothScroll()
  const [ready, setReady] = useState(false)
  useContentVisibility(ready)
  useHashLanding(ready)
  return (
    <>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[130] focus:rounded-full focus:bg-gold focus:px-4 focus:py-2 focus:text-black">Skip to content</a>
      <HelloIntro onDone={() => setReady(true)} />
      <MagneticCursor />
      <TopBar ready={ready} />
      <GlassSidebar ready={ready} />
      <main id="main">
        <Hero ready={ready} />
        <Clients />
        <About />
        <Paths />
        <Services />
        <Work />
        <Process />
        <Testimonials />
        <Pricing />
        <Agency />
        <FAQ />
        <Contact />
      </main>
      <Footer />
      <ChatWidget ready={ready} />
      <ProjectBuilderHost />
      <CheckoutHost />
    </>
  )
}
