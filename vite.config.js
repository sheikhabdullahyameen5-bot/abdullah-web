import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { seo, brand as site } from './src/data/brand.js'

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Fills the %SEO_*% tokens in index.html from src/data/site.js. */
function seoFromData() {
  return {
    name: 'seo-from-data',
    transformIndexHtml: { order: 'pre', handler(html) {
      const ogImage = seo.ogImage ? `<meta property="og:image" content="${esc(new URL(seo.ogImage, seo.siteUrl).href)}" />` : ''
      return html
        .replaceAll('%SEO_TITLE%', esc(seo.title))
        .replaceAll('%SEO_DESCRIPTION%', esc(seo.description))
        .replaceAll('%SEO_URL%', esc(seo.siteUrl))
        .replaceAll('%SITE_NAME%', esc(site.name))
        .replace('<!--%OG_IMAGE%-->', ogImage)
    } },
  }
}

// base './' keeps asset paths relative so the build works on GitHub Pages
// (user.github.io/repo-name/) as well as on a custom domain.
export default defineConfig({
  base: './',
  plugins: [react(), seoFromData()],
})
