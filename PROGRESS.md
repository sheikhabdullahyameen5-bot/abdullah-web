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

## PAUSED — premium title hover + performance pass (in progress)
Done & committed:
- Title hover v2: scale (1.035–1.06 by size) + gold/white text glow + cursor-following halo + cursor-reactive halftone (parallax dots + moving white sheen), all CSS transitions; lazy halftone copy; GPU layers only while hovered. Default glyph positions verified identical to baseline (0.1px).
- Reveal + RiseText rewritten from per-element Framer Motion to CSS transitions + one shared IntersectionObserver (src/lib/inview.js). Same timings/easing.
- MagneticCursor: no React state per move, rAF only while moving, cached rects.
- GlowEffect -> CSS animation, paused off-screen; GlowingShadow + hero marquee paused off-screen.
- Shiny button shimmer + hero ping pause off-screen via shared pauseWhenHidden().
- TopBar/Sidebar scroll handlers only setState on change.

Measurements so far (SwiftShader, no GPU — relative only): see report in chat. Baseline build = c2f456c.

## Next task
1. Re-run full bench (bench.cjs) after the latest fixes and record before/after.
2. Investigate remaining scroll cost: forced style flush when GSAP ScrollTrigger reads scroll (About word-scrub + hero parallax) and Framer useScroll transforms (Hero, Work scatter x7, Process) — consider driving them from one Lenis/GSAP ticker.
3. Check idle cost @services (271 ms/s: topology canvas resize? glass panels) and @top (ChromeArcs canvas).
4. Code-split VideoModal (lazy) and check bundle size.
5. Verify WarpCarousel autoplay vs manual click interplay (test once showed slide 3 -> 5).
6. Full QA 1440/1024/768/390, reduced motion, seams; refresh preview; final report.
