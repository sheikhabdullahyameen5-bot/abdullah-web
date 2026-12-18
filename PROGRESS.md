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
- Live (primary, Cloudflare Pages): https://sheikhcreative.pages.dev/
- Mirror (GitHub Pages, still deployed from main): https://sheikhabdullahyameen5-bot.github.io/abdullah-web/

## Refinement v3 (branch refine-v3) — complete
- Inquiry form dark band: root cause was GlowEffect spinning a blurred conic *rectangle*;
  a rotating non-square layer uncovers the form's sides/corners for most of the turn
  (measured edge luminance 1–5/255 at many angles, worst on tall mobile forms), plus a
  near-black conic stop. Now: blurred copies of the form's own shape (base + two
  corner lights trading places by opacity). Focus ring unchanged.
- "Organised, not complicated." fading: the halftone hover armed while the rise reveal
  was still running (snapshot of half-faded glyphs → grey/missing dots while the real
  text was hidden), triggered by the pinned heading sliding under a resting cursor.
  Now arms only after `.is-done` and on real pointer movement; scrolling the heading
  away ends the hover at once (src/lib/halftone.js).
- Compaction: section padding 160→80 (lg) / 96→64 (mobile), tighter headers and inner
  gaps, Services bento 4→3 rows per group, Process pin 70vh→40vh per stage, mobile
  swipe rails for Services groups and Process stages (.rail). Desktop 19143→15565px
  (−18.7%), mobile 22875→17666px (−22.8%). No content removed, no fonts reduced.
- Hero 3D: src/components/fx/LiquidOrb.jsx + liquidOrbShader.js — raymarched liquid-glass
  orb (WebGL1, no dependencies). Placement solved from measured text boxes
  (`data-orb-avoid`, h1 words), may tuck behind `data-orb-behind` (showreel). Renders
  only while moving; sleeps when idle, off-screen or hidden; reduced motion = one still
  frame; CSS fallback without WebGL.

## AI assistant + copy updates (branch feature/chatbot) — built, awaiting backend + approval
- Chat widget (src/components/chat/ChatWidget.jsx, src/lib/chat.js): bottom-right launcher,
  panel on desktop/tablet, full-screen sheet on phones; streaming replies, suggestions,
  contact hand-off button that pre-fills the form, retry, new chat, session persistence.
- Backend: chat-worker/ (Cloudflare Worker, Claude via the official SDK). Knowledge is built
  from src/data/*. Setup steps: chat-worker/README.md. Owner settings: src/data/assistant.js.
- Hidden on the live site until assistant.endpoint is set; review builds show "not connected".
- Contact form: "Company or Brand (Optional)", "Custom" added to monthly needs and budget.
- Hero headline: "Built to Capture Attention. Designed to Drive Results." (two lines on
  desktop, h1 clamp 3rem–6.5rem so the CTAs stay above the fold).

## Final completion (branch final-completion, PR #2) — reviewed, NOT merged or deployed yet
Status: draft PR #2 into main. Visual review and final code review approved; waiting for the owner's
explicit approval to mark it ready and merge (merging to main publishes the site via GitHub Pages).
The chat Worker is deployed separately and has NOT been redeployed with the new services / payment facts.
The contact email is configured in src/data/brand.js: the form opens the visitor's email app addressed to it
(mailto fallback, verified), and an Email card is shown with LinkedIn, Behance and X.
- Portfolio: 8 categories in order (SaaS, UGC & Ads, Talking-Head, Documentary, Long-Form, Reels, Intros / Outros,
  Music & Social); category grid with footage-shaped cards (16:9 / 9:16 / 1:1), hover previews, video modal.
  17 replaceable placeholders — guide at top of src/data/projects.js and in public/media/README.md.
- Contact: 5 fields (Name, Email, Project type, Budget, Project details); plan from Pricing/chat shown as a tag;
  LinkedIn, Behance, X cards; Gmail placeholder in src/data/brand.js (mailto fallback verified with a test build).
- Payment: Payoneer / bank transfer note in FAQ and chatbot facts; no payment gateway.
- SEO: new title/description, OG + Twitter image (public/media/brand/og.jpg), PNG + Apple icons, manifest,
  sitemap, JSON-LD with sameAs profiles, alt text fixes. Heading structure verified (one h1).
- Mobile polish (85f567d): single-line "Coming soon" badge on small thumbnails, two-line titles in
  "Who it's for", category tabs auto-scroll the selected tab into view with a subtle right-edge fade.
- Work section fix (7b5547b): the bottom-pinned wave background is excluded from Chrome scroll anchoring,
  so the tab bar no longer jumps when switching categories.
- Still needed from the owner: real portfolio media (replace placeholders).
- Contact (e6d4031 + follow-up): Gmail configured; contact column gets min-w-0 and the email wraps instead of
  truncating, so nothing is clipped on 320px phones.

## Custom Project Builder (branch custom-project-builder)
- "Build Your Custom Project" in the AI assistant: 5 steps (project type + categories, quantities + budget
  $50–$10,000, timeline + details, contact, review) with a live summary; lazy-loaded (src/components/builder/).
- Submissions: POST /inquiry on the chat Worker → Workers KV (abdullah-inquiries). Shared validation in
  src/lib/projectRequest.js; options in src/data/projectBuilder.js. Review at /admin/inquiries (ADMIN_PASSWORD
  secret) or in the KV dashboard; optional Resend email (RESEND_API_KEY + NOTIFY_EMAIL).
- Chatbot: custom requests are welcome, it hands over with [[builder]], never approves budgets, promises
  acceptance or confirms dates. Plans and the $500 Paid Pilot unchanged.

## Workflow for future changes
1. Branch from main (e.g. `feature/<name>`), never commit straight to main.
2. Build a review preview (`VITE_SHOW_PLACEHOLDERS=true npm run build`) and test at 1920/1440/1024/768/390/375.
3. Merge into main only after owner approval — the push to main redeploys the live site.

## Next task
Real content: form destination (contact.formEndpoint or contact.email in src/data/brand.js), WhatsApp/LinkedIn, portfolio media, clients, testimonials.
