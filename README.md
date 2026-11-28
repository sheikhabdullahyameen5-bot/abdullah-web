# Abdullah — Video Editing & Motion Design Portfolio

React + Vite + Tailwind CSS + Framer Motion + GSAP (+ Lenis smooth scroll).

## Run
```bash
npm install
npm run dev      # local dev server
npm run build    # production build in /dist
```

## Make it yours
All content lives in **`src/data/site.js`** — name, email, WhatsApp, LinkedIn,
projects, services, process, testimonials. Everything marked as placeholder is
labelled on the page until you replace it. Put videos/images in `public/media/`.

- **Add a project:** add an object to `projects` (poster, hover `preview` MP4, and `video` — MP4 or YouTube/Vimeo link).
- **Testimonials:** add real ones to `testimonials`; placeholder cards vanish automatically.
- **Contact form:** paste a Formspree endpoint in `formEndpoint`; without it the form opens the visitor's email app.
- **Hero video:** set `heroVideo` (optional).

## Deploy to GitHub Pages
Push to `main`, then in the repo: **Settings → Pages → Source: GitHub Actions**.
The included workflow (`.github/workflows/deploy.yml`) builds and publishes automatically.
