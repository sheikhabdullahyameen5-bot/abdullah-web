# Redesign v2 — progress log

Branch: `redesign-v2` (never merge/deploy to `main` without approval).
Sources of truth: Document 1 (Master Design Prompt) for visuals/tech, Document 2 (Business Strategy) for content/prices.

## Approved decisions
1. Clients & testimonials: labelled placeholders in dev/review builds (`VITE_SHOW_PLACEHOLDERS=true`); hidden on the live site until real entries exist.
2. 21st.dev components are rebuilt (site is blocked from this environment) — match visual intent.
3. Opening animation draws "hello" (`brand.introWord`).
4. Progress may be pushed to `redesign-v2`; `main` untouched.

## Owner content decisions (latest)
- Form ready; connects via `contact.formEndpoint` (Formspree) or `contact.email` in brand.js.
- 7 portfolio placeholders kept (shown as "Coming soon").
- Clients & testimonials hidden live until genuine entries exist.
- WhatsApp + LinkedIn are priority links (brand.js, marked PRIORITY).
- Retainer terms + quarterly bonus switched OFF publicly (`settings.showRetainerTerms/showQuarterlyBonus`); FAQ payment answer uses `aBrief` while off.
- Name/logo/About/tools/portrait editable in brand.js / about.js.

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

## Background effects (added)
- `src/components/bg/`: Aurora (About), GlassRibbons (Paths), OrbitalSphere (Work), AnimatedGradient (Process + teardown band), Sparkles (Testimonials, Footer), Accretion (Contact headline). Hero keeps ChromeArcs.
- Clean sections on purpose: Clients, Services, Pricing, FAQ.
- Perf: shared canvas loop pauses off-screen / hidden tab, DPR cap 1.5, fewer particles on phones, still frame for reduced motion; CSS effects pause off-screen; no blur filters on animated layers.

## Visual system v2 (backgrounds, seams, halftone)
- New effects (src/components/bg/): TopologyField (Services, static), WaveBackground (Work, lower), DataRain (Process, secondary), PortalField (Testimonials), HalftoneNebula (Pricing header), FloatingPaths (Agency). Kept: ChromeArcs, Aurora, GlassRibbons, OrbitalSphere, AnimatedGradient, Sparkles (footer), Accretion.
- Seams: removed flat coal blocks + border lines (Services, Process, Agency, Footer, hero marquee); edges dissolve via `.edge-fade` black gradients (cheap) — masks only where an effect bleeds into a neighbour (Services topology).
- ArcCarousel side fades now a mask (no black panels). Contact glow no longer clipped.
- Halftone hover: RiseText `halftone` prop (+ About statement); aria-hidden overlay copy, fine-pointer only, default look pixel-identical.

## Title hover v2 + performance pass — COMPLETE (awaiting owner review)
- Hover: scale 1.035–1.06 + gold/white glow + cursor halo + cursor-reactive halftone (src/lib/halftone.js, .ht* in index.css). Default glyph positions identical to c2f456c.
- Reveal/RiseText: CSS transitions + shared IntersectionObserver (src/lib/inview.js). Clip-style reveal fixed (teardown band was never shown before).
- content-visibility on clipped sections with measured placeholder sizes (src/lib/contentVisibility.js); layout verified identical.
- One animation loop: Lenis on Framer's frame loop, sleeps when idle (src/lib/scroll.js). GSAP removed; About word reveal on Framer useScroll.
- Magnetic cursor without React state; off-screen pausing for glow, glowing border, marquee, shimmer, ping, warp autoplay.
- Reduced motion: all content visible immediately.

## Reference title animation + heavy-section rendering (complete, awaiting review)
- Title hover is a port of the actual reference source (Kedhareswer/21stdev-my-components → halftone-wordmark-footer), see src/lib/halftone.js header for what is identical and the documented adaptations (solid text until hover, colours from the heading, gold/white glow on warmed dots, size-scaled dotGap/radius, no grain).
- Rendering: Portal Field, Floating Paths, Aurora (¼-res) → single canvases; topology fade + hero overlays baked into canvases; contact glow blurred once; warp card depth blur painted into cards.
- Glass blur removed ONLY where measured invisible (owner-approved): sidebar, Process cards, testimonial cards + carousel buttons, Paid Pilot card, contact form, showreel frame (`.glass-flat`). Visible glass blur unchanged.
- Glass Ribbons canvas version measured slower → kept SVG.

## Published
- redesign-v2 approved and fast-forward merged into main; GitHub Pages deploys main automatically (.github/workflows/deploy.yml).
- Live: https://sheikhabdullahyameen5-bot.github.io/abdullah-web/

## Workflow for future changes
1. Branch from main (e.g. `feature/<name>`), never commit straight to main.
2. Build a review preview (`VITE_SHOW_PLACEHOLDERS=true npm run build`) and test at 1920/1440/1024/768/390/375.
3. Merge into main only after owner approval — the push to main redeploys the live site.

## Next task
Real content: form destination (contact.formEndpoint or contact.email in src/data/brand.js), WhatsApp/LinkedIn, portfolio media, clients, testimonials.
