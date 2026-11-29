/**
 * ============================================================
 *  ALL WEBSITE CONTENT LIVES IN THIS FILE
 * ============================================================
 *  Edit text, prices, projects and contact details here — no
 *  component code needs to change.
 *
 *  Rules this file follows (keep them when editing):
 *   • No invented clients, testimonials, logos, metrics or results.
 *   • No guaranteed outcomes (sales, ROAS, conversions, views).
 *   • No fixed turnaround times until they are verified.
 *   • Anything marked "EDIT" needs your real information.
 */

/* ------------------------------------------------------------------ */
/*  BRAND & CONTACT                                                    */
/* ------------------------------------------------------------------ */
export const site = {
  name: 'Abdullah Sheikh', // EDIT: confirm final brand / studio name
  shortName: 'Abdullah', // shown in the header on small phones
  tagline: 'Video & motion design studio',
  logo: '', // optional image, e.g. './media/logo.svg' — replaces the round play icon
  // EDIT: leave '' until you have the real value. Empty channels are hidden.
  email: '', // e.g. 'hello@yourstudio.com'
  whatsapp: '', // digits only, international format, e.g. '923001234567'
  linkedin: '', // full URL
  instagram: '', // full URL (optional)
  youtube: '', // full URL (optional)
  x: '', // full URL (optional)
  /**
   * Inquiry form destination. Create a free form at https://formspree.io,
   * then paste its endpoint, e.g. 'https://formspree.io/f/abcdwxyz'.
   * Without it the form falls back to opening the visitor's email app
   * (only if `email` above is set). It never fakes a "sent" message.
   */
  formEndpoint: '',
  // Optional background video for the hero (put the file in /public/media/)
  heroVideo: '',
  heroPoster: '',
  availability: 'Open to new monthly production partners', // set '' to hide
}

/* Search engines & link previews — injected into index.html at build time. */
export const seo = {
  title: 'Abdullah Sheikh — SaaS Product Videos, Motion Design & Performance Ad Creatives',
  description:
    'Video and motion design studio for SaaS and product teams, performance agencies and e-commerce brands. Product demos, UI animation, explainers, UGC ad editing and creative variations — on monthly production plans or a $500 paid pilot.',
  ogImage: '', // optional share image, e.g. './media/og-image.jpg' (1200×630)
  siteUrl: 'https://sheikhabdullahyameen5-bot.github.io/abdullah-web/', // EDIT if you add a custom domain
}

/* Toggle publicly visible policy details (confirm before publishing). */
export const settings = {
  showRetainerTerms: true, // billing, initial term, notice period
  showQuarterlyBonus: true, // extra motion piece for quarterly prepayment
  showTeardownOffer: true, // free 60–90s Loom creative teardown lead-in
  showAgencySection: true, // white-label agency partnerships
  showPilot: true, // $500 Paid Pilot card
  showCustomProject: true, // SaaS & motion custom pricing card
  showMobileCta: true, // sticky "Discuss your project" button on phones
  // Wording visitors see on cards that don't have real media yet
  placeholderLabel: 'Coming soon',
}

/* ------------------------------------------------------------------ */
/*  NAVIGATION                                                         */
/* ------------------------------------------------------------------ */
export const navLinks = [
  { label: 'Work', href: '#work' },
  { label: 'SaaS & Product', href: '#saas' },
  { label: 'Performance', href: '#performance' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'About', href: '#about' },
  { label: 'FAQ', href: '#faq' },
]

/* ------------------------------------------------------------------ */
/*  HERO                                                               */
/* ------------------------------------------------------------------ */
export const hero = {
  eyebrow: 'Video & motion design studio',
  headline: ['Creative production', 'for products', '& performance.'],
  accentLines: [1], // which headline lines render in italic accent
  description:
    'Product videos and motion design for SaaS teams. Ad creatives for performance agencies and e-commerce brands. Produced every month on a clear scope and an agreed schedule.',
  primaryCta: { label: 'Discuss your project', engagement: '' },
  secondaryCta: { label: 'Explore the work', href: '#work' },
}

export const marqueeWords = [
  'Product demos', 'UI animation', 'Feature explainers', 'Launch videos',
  'UGC ads', 'Direct-response', 'Creative variations', 'Alternative hooks',
]

/* ------------------------------------------------------------------ */
/*  AUDIENCE PATHS                                                     */
/* ------------------------------------------------------------------ */
export const audiences = {
  saas: {
    id: 'saas',
    label: 'Path A',
    shortTitle: 'SaaS & Product',
    cardTitle: 'For SaaS & product teams',
    exploreLabel: 'Explore SaaS & product work',
    cardText: 'Make your product easier to understand — demos, explainers, UI animation and launch videos.',
    eyebrow: 'SaaS & Product Motion',
    title: 'Turn product features into',
    titleAccent: 'clear visual stories.',
    intro:
      'For SaaS founders, software companies, product marketing teams and startups that need professional product video — without building an in-house motion team.',
    forWho: ['SaaS founders', 'Software companies', 'Product marketing teams', 'Technology brands', 'Startup teams'],
    helps: [
      'Explain product features visually',
      'Make complex ideas easier to follow',
      'Present your software professionally',
      'Support launches and feature announcements',
      'Build reusable product marketing assets',
    ],
    services: [
      { title: 'Product Videos', text: 'Video that introduces your software and communicates what it does.' },
      { title: 'Product Demonstrations', text: 'Show how the product works, step by step, with a clear narrative.' },
      { title: 'UI & Product Animation', text: 'Motion design that highlights your interface, interactions and key features.' },
      { title: 'Feature Explainers', text: 'Short, focused videos that make one feature easy to understand.' },
      { title: 'Launch Videos', text: 'Promotional pieces for product launches, releases and announcements.' },
      { title: 'Product Storytelling', text: 'Creative video that shows what your product does and why it matters.' },
    ],
    pricingNote: 'SaaS motion projects are custom-scoped — typically from $300 to $2,000+ depending on complexity.',
    primaryCta: { label: 'Discuss your product video', projectType: 'SaaS / Product Video', engagement: 'Custom project' },
    secondaryCta: { label: 'Request a project quote', projectType: 'Motion Design', engagement: 'Custom project' },
  },
  performance: {
    id: 'performance',
    label: 'Path B',
    shortTitle: 'Performance & E-commerce',
    cardTitle: 'For performance & e‑commerce',
    exploreLabel: 'Explore performance creative',
    cardText: 'Turn raw footage into polished ad creatives — UGC, direct-response, hooks and variations every month.',
    eyebrow: 'Performance Creative & Video Ads',
    title: 'Keep your creative pipeline',
    titleAccent: 'moving.',
    intro:
      'For performance agencies, UGC agencies, e-commerce brands and ad teams who already have creators, footage or scripts — and need them edited into ad creatives, consistently.',
    forWho: ['Performance agencies', 'UGC agencies', 'E-commerce brands', 'Direct-response marketers', 'Creative strategists'],
    helps: [
      'Turn raw footage into polished ad creatives',
      'Produce multiple versions from existing content',
      'Support your ongoing creative testing',
      'Maintain a consistent production pipeline',
      'Add editing capacity without hiring full-time',
    ],
    services: [
      { title: 'UGC Ad Editing', text: 'Creator footage edited into structured, platform-native ad creatives.' },
      { title: 'Direct-Response Ads', text: 'Ads built around a hook, clear messaging, product benefits and a call to action.' },
      { title: 'E-commerce Video Ads', text: 'Product-focused ads for brands selling physical products online.' },
      { title: 'Creative Variations', text: 'Alternative versions of existing creatives — different hooks, cuts and pacing.' },
      { title: 'Creative Refreshes', text: 'New edits from footage you already have, to keep campaigns supplied.' },
      { title: 'Short-Form Advertising', text: 'Short video creatives sized and paced for social and paid platforms.' },
    ],
    pricingNote: 'Most performance teams start with a $500 Paid Pilot, then move to a monthly plan.',
    primaryCta: { label: 'Start a paid pilot', projectType: 'UGC / Performance Ads', engagement: 'Paid Pilot ($500)' },
    secondaryCta: { label: 'Discuss monthly production', projectType: 'UGC / Performance Ads', engagement: 'Core ($2,000/mo)' },
  },
}

/* ------------------------------------------------------------------ */
/*  PORTFOLIO                                                          */
/* ------------------------------------------------------------------ */
export const categories = ['All', 'SaaS & Product', 'Performance Ads & UGC', 'Motion Design', 'Short-Form', 'Long-Form']

/**
 * Add your real projects here. Featured projects appear first.
 *
 *  id          unique string
 *  title       project title (use a neutral title if the client is confidential)
 *  category    one of `categories` (not 'All')
 *  paths       ['saas'] and/or ['performance'] — shows the project inside that path section
 *  client      only if you have permission to name them, else ''
 *  year        '2025'
 *  description one or two sentences
 *  objective   optional — what the video needed to do
 *  delivered   optional — ['30s launch video', '3 cutdowns']
 *  poster      thumbnail image, e.g. './media/project-poster.jpg'
 *  preview     short muted loop that plays on hover, e.g. './media/project-preview.mp4'
 *  video       full video: MP4 path or YouTube / Vimeo URL
 *  aspect      'wide' | 'tall' | 'square'
 *  featured    true to pin near the top
 *  placeholder true until real media is added (shows settings.placeholderLabel).
 *              Remove it once poster/video are set.
 */
export const projects = [
  { id: 'saas-1', title: 'SaaS product demo', category: 'SaaS & Product', paths: ['saas'], client: '', year: '', description: '', delivered: ['Product demo'], aspect: 'wide', featured: true, placeholder: true, hue: 222 },
  { id: 'perf-1', title: 'UGC ad creative', category: 'Performance Ads & UGC', paths: ['performance'], client: '', year: '', description: '', delivered: ['UGC ad', 'Hook variations'], aspect: 'tall', featured: true, placeholder: true, hue: 14 },
  { id: 'saas-2', title: 'UI feature animation', category: 'Motion Design', paths: ['saas'], client: '', year: '', description: '', delivered: ['UI animation'], aspect: 'square', featured: true, placeholder: true, hue: 190 },
  { id: 'perf-2', title: 'E-commerce product ad', category: 'Performance Ads & UGC', paths: ['performance'], client: '', year: '', description: '', delivered: ['Product ad'], aspect: 'tall', featured: true, placeholder: true, hue: 330 },
  { id: 'saas-3', title: 'Feature launch video', category: 'SaaS & Product', paths: ['saas'], client: '', year: '', description: '', delivered: ['Launch video'], aspect: 'wide', placeholder: true, hue: 262 },
  { id: 'short-1', title: 'Short-form content', category: 'Short-Form', paths: [], client: '', year: '', description: '', aspect: 'tall', placeholder: true, hue: 40 },
  { id: 'long-1', title: 'Long-form video', category: 'Long-Form', paths: [], client: '', year: '', description: '', aspect: 'wide', placeholder: true, hue: 150 },
]

/* ------------------------------------------------------------------ */
/*  ABOUT                                                              */
/* ------------------------------------------------------------------ */
export const about = {
  title: 'A production partner,',
  titleAccent: 'not a task queue.',
  // EDIT: add your genuine background — experience, tools, the work you've done.
  paragraphs: [
    'I’m Abdullah Sheikh. I produce video and motion design for businesses that need it consistently — product teams explaining their software, and marketing teams that need a steady supply of ad creatives.',
    'Good editing starts with knowing who’s watching and what the video has to do. I plan the structure first, then build the pacing, sound, typography and motion around it — so each piece communicates clearly and looks like your brand.',
  ],
  principles: [
    { title: 'Defined scope', text: 'Deliverables, references and schedule are agreed in writing before production starts.' },
    { title: 'Structured monthly production', text: 'A fixed set of deliverables each month — not a stream of one-off requests.' },
    { title: 'Clear revision rounds', text: 'Consolidated feedback within agreed rounds keeps work moving and quality high.' },
    { title: 'Professional communication', text: 'Straightforward updates, organised reviews and files delivered the way you need them.' },
  ],
  portrait: '', // EDIT: e.g. './media/portrait.jpg' — the card is hidden until set
  tools: [], // EDIT: e.g. ['Premiere Pro', 'After Effects'] — hidden while empty
}

/* ------------------------------------------------------------------ */
/*  PROCESS                                                            */
/* ------------------------------------------------------------------ */
export const process = [
  { title: 'Discovery', text: 'We look at your business, audience, current content and what you need the videos to do.' },
  { title: 'Scope & planning', text: 'Deliverables, references, direction and schedule are agreed before production starts.' },
  { title: 'Production', text: 'Editing, motion design and visual execution on the agreed content.' },
  { title: 'Review', text: 'You review the work and send consolidated feedback within the agreed revision rounds.' },
  { title: 'Delivery & partnership', text: 'Final files arrive on the agreed schedule. For monthly clients, the next batch is already planned.' },
]

/* ------------------------------------------------------------------ */
/*  PRICING — keep prices and deliverables exactly as approved          */
/* ------------------------------------------------------------------ */
export const pilot = {
  name: 'Paid Pilot',
  badge: 'Entry engagement',
  price: '$500',
  billing: 'one-time · 100% upfront',
  description:
    'Try the working relationship on one clearly scoped deliverable before committing to a monthly plan.',
  formatsIntro: 'One deliverable, agreed before production. Choose one format, for example:',
  formats: [
    'One long-form video plus three shorts cut from it',
    'A batch of ad cuts with alternative hooks from your existing footage',
    'A short SaaS feature promo',
  ],
  terms: ['Written brief before production', 'One revision round', 'Agreed delivery schedule'],
  credit:
    'Sign a monthly plan within 14 days of pilot delivery and the full $500 is credited toward your first month.',
  cta: { label: 'Start a paid pilot', engagement: 'Paid Pilot ($500)' },
}

export const plans = [
  {
    id: 'starter',
    name: 'Starter',
    badge: 'Smaller monthly engagement',
    price: '$1,000',
    billing: '/ month',
    description: 'An accessible way into ongoing production for teams with lighter monthly needs.',
    deliverables: ['2 long-form videos', '6 short-form videos'],
    notes: ['No monthly strategy call'],
    cta: { label: 'Discuss Starter', engagement: 'Starter ($1,000/mo)' },
    featured: false,
  },
  {
    id: 'core',
    name: 'Core',
    badge: 'Recommended',
    price: '$2,000',
    billing: '/ month',
    description: 'A structured monthly production partnership with defined deliverables and planning.',
    deliverables: [
      '4 long-form videos',
      '12 short-form videos',
      'Monthly strategy call',
      'In-edit titles and graphics',
      '2 revision rounds per video',
      'Agreed delivery schedule',
    ],
    notes: ['Custom After Effects motion pieces billed separately'],
    cta: { label: 'Choose Core', engagement: 'Core ($2,000/mo)' },
    featured: true,
  },
  {
    id: 'growth',
    name: 'Growth',
    badge: 'Expanded production',
    price: '$3,000',
    billing: '/ month',
    description: 'For teams with bigger ongoing creative needs. Everything in Core, plus:',
    includesPrevious: 'Everything in Core',
    deliverables: [
      'Alternative-hook versions of selected shorts (from existing footage)',
      'One custom motion graphics piece per month',
      'Monthly review of what worked, using your own analytics',
      'Priority production slot',
    ],
    notes: [],
    cta: { label: 'Explore Growth', engagement: 'Growth ($3,000/mo)' },
    featured: false,
  },
]

export const growthDifference = {
  title: 'What the extra $1,000 adds over Core',
  items: [
    { title: 'More creative variations', text: 'Alternative-hook versions of selected shorts, cut from existing footage.' },
    { title: 'Custom motion piece', text: 'One custom motion graphics piece each month — normally billed separately on Core.' },
    { title: 'Monthly review', text: 'A look at what worked, using your own analytics, to steer the next month.' },
    { title: 'Priority scheduling', text: 'A priority production slot for your monthly work.' },
  ],
}

export const customProject = {
  name: 'SaaS & Motion Projects',
  price: '$300 – $2,000+',
  billing: 'custom-scoped',
  description: 'Product videos, UI animation and motion pieces are quoted per project.',
  factors: ['Complexity & animation', 'Duration & number of scenes', 'UI complexity', 'Assets supplied', 'Delivery requirements'],
  cta: { label: 'Request a project quote', projectType: 'SaaS / Product Video', engagement: 'Custom project' },
}

export const retainerTerms = [
  { title: 'Billing', text: 'Monthly plans are billed in advance on the 1st. Production begins once payment clears.' },
  { title: 'Commitment', text: 'Three-month initial term, then rolling month-to-month with 30 days’ notice.' },
  { title: 'Quarterly prepayment', text: 'Prepay a quarter and receive one additional custom motion piece.', flag: 'showQuarterlyBonus' },
  { title: 'Revisions', text: 'Two revision rounds per video on Core and Growth. One round on the Paid Pilot.' },
  { title: 'Scope changes', text: 'Work outside the agreed scope — or major changes after approval — is discussed and approved separately.' },
  { title: 'Delivery', text: 'Delivery schedules are agreed before production begins.' },
]

/* ------------------------------------------------------------------ */
/*  AGENCY PARTNERSHIPS & TEARDOWN                                     */
/* ------------------------------------------------------------------ */
export const agency = {
  eyebrow: 'Agency partnerships',
  title: 'A reliable production partner',
  titleAccent: 'behind your agency.',
  text: 'Support your client work with professional video editing and motion design. White-label arrangements can be agreed, with flexible scope for ongoing partnerships.',
  for: ['Performance & paid media agencies', 'UGC agencies', 'SaaS marketing agencies', 'Web & landing page agencies'],
  points: ['Production support for client projects', 'Consistent delivery on agreed schedules', 'Flexible project scope', 'White-label where agreed'],
  cta: { label: 'Discuss an agency partnership', projectType: 'Agency Partnership', engagement: 'Not sure yet' },
}

export const teardown = {
  title: 'Not sure what your current creatives are missing?',
  text: 'Send one of your existing videos or ads and get a short 60–90 second Loom teardown with creative observations and ideas. It’s a review — not a free edit.',
  cta: { label: 'Request a free teardown', projectType: 'Other', engagement: 'Free creative teardown' },
}

/* ------------------------------------------------------------------ */
/*  TESTIMONIALS — genuine, approved feedback only                     */
/* ------------------------------------------------------------------ */
/**
 * The section stays hidden until at least one testimonial is added.
 * Shape: { quote: '…', name: 'Full Name', role: 'Role, Company', avatar: './media/x.jpg' }
 */
export const testimonials = []

/* ------------------------------------------------------------------ */
/*  FAQ                                                                */
/* ------------------------------------------------------------------ */
export const faqs = [
  { q: 'What types of businesses do you work with?', a: 'Mainly two groups: SaaS and product companies that need product videos and motion design, and performance agencies and e-commerce brands that need recurring ad creatives.' },
  { q: 'Do you work with agencies?', a: 'Yes. Agency partnerships and white-label production can be arranged, with scope agreed per partnership.' },
  { q: 'Can we start with a single project?', a: 'Yes — the $500 Paid Pilot covers one clearly scoped deliverable with one revision round. If you sign a monthly plan within 14 days of delivery, the $500 is credited to your first month. SaaS and motion projects can also be quoted individually.' },
  { q: 'What’s included in the monthly packages?', a: 'Starter ($1,000/mo): 2 long-form and 6 short-form videos. Core ($2,000/mo): 4 long-form and 12 short-form videos, a monthly strategy call, in-edit titles and graphics, and 2 revision rounds per video. Growth ($3,000/mo): everything in Core plus alternative-hook versions of selected shorts, one custom motion piece, a monthly analytics review and a priority production slot.' },
  { q: 'Are motion graphics included?', a: 'Core and Growth include in-edit titles and graphics. Growth also includes one custom motion graphics piece per month. Other custom After Effects motion pieces are scoped and billed separately.' },
  { q: 'How many revisions are included?', a: 'One revision round on the Paid Pilot, and two revision rounds per video on Core and Growth. Feedback is consolidated per round.' },
  { q: 'Do you guarantee advertising results?', a: 'No. I provide creative production — the edits, variations and motion work. Sales, conversions and ROAS depend on many factors outside the creative, so I don’t promise them.' },
  { q: 'How does payment work?', a: 'Monthly plans are billed in advance on the 1st, with a three-month initial term and then 30 days’ notice. The Paid Pilot is paid 100% upfront. Custom projects follow the payment terms agreed in the quote.' },
  { q: 'How quickly can you deliver?', a: 'It depends on scope. A delivery schedule is agreed with you before production begins, and work is delivered to that schedule.' },
]

/* ------------------------------------------------------------------ */
/*  CONTACT FORM OPTIONS                                               */
/* ------------------------------------------------------------------ */
export const contactForm = {
  projectTypes: ['SaaS / Product Video', 'Motion Design', 'UGC / Performance Ads', 'E-commerce Video Ads', 'Long-Form Video', 'Short-Form Video', 'Agency Partnership', 'Other'],
  engagements: ['Not sure yet', 'Paid Pilot ($500)', 'Starter ($1,000/mo)', 'Core ($2,000/mo)', 'Growth ($3,000/mo)', 'Custom project', 'Free creative teardown'],
  volumes: ['One-off project', '1–5 videos / month', '6–15 videos / month', '16+ videos / month', 'Not sure yet'],
  budgets: ['Under $1,000', '$1,000 – $2,000 / month', '$2,000 – $3,000 / month', '$3,000+ / month', 'Project-based', 'Not sure yet'], // EDIT ranges freely
}
