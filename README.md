# Abdullah Sheikh — Video & Motion Design Studio

Premium single-page site: React 19 + Vite + Tailwind CSS 3 + Framer Motion + GSAP (ScrollTrigger) + Lenis.
Deployed to GitHub Pages by `.github/workflows/deploy.yml` on every push to `main`.

```bash
npm install
npm run dev        # local dev — shows review placeholders + dev notes
npm run build      # production build in /dist (placeholders hidden)
VITE_SHOW_PLACEHOLDERS=true npm run build   # review build with placeholders visible
```

## Edit content — no component code needed
| File | Controls |
|---|---|
| `src/data/brand.js` | Brand name, logo, contact email, WhatsApp, form endpoint, socials, SEO, feature toggles (`settings`) |
| `src/data/hero.js` | Headline (`*word*` = gold serif accent), description, CTAs, showreel |
| `src/data/clients.js` | Client list (section hidden on the live site until non-empty) |
| `src/data/about.js` | About statement, paragraphs, principles, portrait, tools |
| `src/data/services.js` | The two buyer paths (SaaS & Product / Performance) and their services |
| `src/data/projects.js` | Portfolio items and categories |
| `src/data/process.js` | Process stages |
| `src/data/testimonials.js` | Testimonials (section hidden on the live site until non-empty) |
| `src/data/pricing.js` | Paid pilot, monthly plans, Growth vs Core, custom pricing, retainer terms |
| `src/data/offers.js` | Agency partnership + free teardown |
| `src/data/faq.js`, `src/data/contactForm.js` | FAQ and form options |

Media goes in `public/media/` — see `public/media/README.md`.

### Adding a portfolio project
```js
{ id: 'acme-launch', title: 'Launch film', category: 'SaaS & Product', paths: ['saas'],
  client: 'Acme', year: '2026', description: 'One-line summary.',
  poster: './media/portfolio/acme.jpg', preview: './media/portfolio/acme-preview.mp4',
  video: 'https://youtu.be/XXXXXXXXXXX', aspect: 'wide', featured: true }
```
Remove `placeholder: true` once real media is set.

### Connecting the inquiry form
Create a free form at formspree.io and set `contact.formEndpoint` in `src/data/brand.js`.
Until then the form is clearly marked as "opening soon" and never fakes a sent message.

## Structure
```
src/
  data/          all editable content
  lib/           smooth scroll, CTA routing, placeholder flags, hooks
  components/
    ui/          Buttons (Liquid Glass, Shiny, Ghost), SpotlightCard, Glow (GlowEffect, GlowingShadow),
                 LiquidGlassTabBar, RiseText (Meadow Rise), Reveal, MediaFrame, VideoModal, Icon
    fx/          HelloIntro (Apple hello), ChromeArcs (hero), MagneticCursor
    carousels/   WarpCarousel (testimonials), ArcCarousel (portfolio)
    nav/         GlassSidebar (desktop), TopBar + mobile menu
  sections/      Hero, Clients, About, Paths, Services, Work, Process, Testimonials,
                 Pricing, Agency, FAQ, Contact, Footer
```
