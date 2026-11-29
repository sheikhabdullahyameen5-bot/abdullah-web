# Redesign v2 — progress log

Branch: `redesign-v2` (never merge/deploy to `main` without approval).
Sources of truth: Document 1 (Master Design Prompt) for visuals/tech, Document 2 (Business Strategy) for content/prices.

## Approved decisions
1. Clients & testimonials: labelled placeholders in dev/review builds (`VITE_SHOW_PLACEHOLDERS=true`); hidden on the live site until real entries exist.
2. 21st.dev components are rebuilt (site is blocked from this environment) — match visual intent.
3. Opening animation draws "hello" (`brand.introWord`).
4. Progress may be pushed to `redesign-v2`; `main` untouched.

## Status
- [x] Data layer split: `src/data/{brand,hero,clients,testimonials,about,process,services,projects,pricing,offers,faq,contactForm}.js`
- [x] Design system: tailwind tokens (black/#FFC204/white, coal greys), Inter Tight + Instrument Serif, `src/index.css`
- [x] Lib: `src/lib/{flags,scroll,hooks}.js` (Lenis+GSAP, scrollToId, openContact/runCta, placeholder flags)
- [x] UI: Icon, Reveal, RiseText (Meadow Rise), SectionHeader, Buttons (LiquidGlass/Shiny/Ghost), SpotlightCard, Glow (GlowEffect + GlowingShadow), LiquidGlassTabBar, MediaFrame, VideoModal
- [x] FX: HelloIntro (Apple hello), ChromeArcs (canvas), MagneticCursor
- [x] Carousels: WarpCarousel, ArcCarousel
- [x] Nav: GlassSidebar (desktop), TopBar + mobile glass menu + WhatsApp button
- [x] Sections: Hero, Clients (Lumina list), About, Paths (tab bar), Services (spotlight), Work (scattered + arc), Process (glassy board), Testimonials (warp), Pricing (+GlowingShadow), Agency/Teardown, FAQ, Contact (GlowEffect + form), Footer (Meadow Rise)
- [x] App.jsx wiring + first build passes
- [x] Browser QA at 1440/1024/768/390 + interaction, form, reduced-motion and live-build checks (all passing) at 1440/1024/768/390, fixes
- [x] Asset guide (public/media/README.md) + project README

## Next task
Awaiting owner review of screenshots / review build. On approval: merge `redesign-v2` into `main` (deploys automatically). Then: add real content (projects, clients, testimonials, contact, form endpoint).
