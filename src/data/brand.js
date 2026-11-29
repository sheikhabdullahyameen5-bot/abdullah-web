/**
 * BRAND, CONTACT & SITE SETTINGS
 * ------------------------------------------------------------------
 * Empty values are hidden automatically — never publish fake details.
 */
// Changing the studio name? Also update `seo.title` below (the browser-tab / Google title).
export const brand = {
  name: 'Abdullah Sheikh', // EDIT: final brand / studio name
  shortName: 'Abdullah', // used where space is tight (mobile header)
  tagline: 'Video & motion design studio',
  logo: '', // optional: './media/brand/logo.svg' (replaces the wordmark)
  introWord: 'hello', // word drawn by the opening animation
}

export const contact = {
  email: '', // e.g. 'hello@yourstudio.com'
  // PRIORITY — WhatsApp: digits only, international format, no + or spaces, e.g. '923001234567'.
  // When set, it appears as a contact card and a floating WhatsApp button.
  whatsapp: '',
  /**
   * Inquiry form destination: create a free form at https://formspree.io and
   * paste its endpoint, e.g. 'https://formspree.io/f/abcdwxyz'. Without it the
   * form falls back to the visitor's email app (only if `email` is set).
   */
  formEndpoint: '',
}

export const socials = [
  // Only entries with a url are shown (contact section for LinkedIn, footer for all).
  { label: 'LinkedIn', url: '' }, // PRIORITY — e.g. 'https://www.linkedin.com/in/yourname'
  { label: 'Instagram', url: '' },
  { label: 'YouTube', url: '' },
  { label: 'Behance', url: '' },
  { label: 'X', url: '' },
]

export const settings = {
  // Detailed retainer terms (billing date, 3-month term, notice period) — off until you confirm them publicly.
  showRetainerTerms: false,
  // Quarterly prepayment bonus (one extra custom motion piece) — off until confirmed.
  showQuarterlyBonus: false,
  showTeardownOffer: true,
  showAgencySection: true,
  showPilot: true,
  showCustomProject: true,
  showIntro: true, // the "hello" opening animation (plays once per visit)
  showCustomCursor: true, // desktop only; always off on touch devices
  // Wording visitors see on portfolio items without real media yet
  placeholderLabel: 'Coming soon',
}

/** Injected into index.html at build time (see vite.config.js). */
export const seo = {
  title: 'Abdullah Sheikh — SaaS Product Videos, Motion Design & Performance Ad Creatives',
  description:
    'Video and motion design studio for SaaS and product teams, performance agencies and e-commerce brands. Product demos, UI animation, explainers, UGC ad editing and creative variations — on monthly production plans or a $500 paid pilot.',
  ogImage: '', // optional 1200×630 share image, e.g. './media/brand/og.jpg'
  siteUrl: 'https://sheikhabdullahyameen5-bot.github.io/abdullah-web/',
}

export const nav = [
  { id: 'top', label: 'Home', icon: 'home' },
  { id: 'clients', label: 'Clients', icon: 'star', optional: 'clients' },
  { id: 'about', label: 'About', icon: 'user' },
  { id: 'paths', label: 'Solutions', icon: 'split' },
  { id: 'services', label: 'Services', icon: 'grid' },
  { id: 'work', label: 'Work', icon: 'play' },
  { id: 'process', label: 'Process', icon: 'flow' },
  { id: 'testimonials', label: 'Testimonials', icon: 'quote', optional: 'testimonials' },
  { id: 'pricing', label: 'Pricing', icon: 'tag' },
  { id: 'faq', label: 'FAQ', icon: 'help' },
  { id: 'contact', label: 'Contact', icon: 'mail' },
]
