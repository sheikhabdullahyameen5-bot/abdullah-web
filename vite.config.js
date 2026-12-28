import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { seo, brand as site, socials } from './src/data/brand.js'

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Fills the %SEO_*% tokens in index.html from src/data/site.js. */
function seoFromData() {
  return {
    name: 'seo-from-data',
    transformIndexHtml: { order: 'pre', handler(html) {
      const img = seo.ogImage ? esc(new URL(seo.ogImage, seo.siteUrl).href) : ''
      const ogImage = img ? [
        `<meta property="og:image" content="${img}" />`, '<meta property="og:image:width" content="1200" />', '<meta property="og:image:height" content="630" />',
        `<meta property="og:image:alt" content="${esc(seo.ogImageAlt || seo.title)}" />`, `<meta name="twitter:image" content="${img}" />`,
      ].join('\n    ') : ''
      const sameAs = JSON.stringify(socials.filter((s) => s.url).map((s) => s.url))
      return html
        .replaceAll('%SEO_TITLE%', esc(seo.title))
        .replaceAll('%SEO_DESCRIPTION%', esc(seo.description))
        .replaceAll('%SEO_URL%', esc(seo.siteUrl))
        .replaceAll('%SITE_NAME%', esc(site.name))
        .replace('<!--%OG_IMAGE%-->', ogImage)
        .replace('"%SAME_AS%"', sameAs)
    } },
  }
}

// base './' keeps asset paths relative so the build works on GitHub Pages
// (user.github.io/repo-name/) as well as on a custom domain.
// Checkout test switch: Cloudflare Pages preview builds (any branch except main) and local builds with
// VITE_PAY_PREVIEW=1 show the pay buttons while PayPal is still in sandbox mode. Production (main) shows
// them only once the payment backend reports live mode (see src/lib/checkout.js).
const branch = process.env.CF_PAGES_BRANCH || ''
const payPreview = process.env.VITE_PAY_PREVIEW === '1' || (!!branch && branch !== 'main')

export default defineConfig({
  base: './',
  plugins: [react(), seoFromData()],
  define: { 'import.meta.env.VITE_PAY_PREVIEW': JSON.stringify(payPreview ? '1' : '') },
})
