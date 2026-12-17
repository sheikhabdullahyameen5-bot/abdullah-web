/**
 * CUSTOM PROJECT BUILDER
 * ------------------------------------------------------------------
 * Options and limits for the "Build Your Custom Project" form in the AI assistant.
 * The chat backend (chat-worker/) imports this same file to validate submissions,
 * so the website and the server always agree on what is allowed.
 *
 * A submitted budget is the client's proposal — never an accepted price.
 * Every request is reviewed personally before anything is confirmed.
 */
export const projectBuilder = {
  // Where submissions are sent: the /inquiry route of the chat backend.
  endpoint: 'https://abdullah-chat.abdullah-studio.workers.dev/inquiry',

  title: 'Build Your Custom Project',
  intro: 'Have something specific in mind? Customize your video editing requirements, set your own budget, and let us review your proposal.',

  projectTypes: [
    { id: 'long', label: 'Long-form Video Editing', hint: 'YouTube, podcasts, interviews, documentaries' },
    { id: 'short', label: 'Short-form Video Editing', hint: 'Reels, Shorts, TikTok, clips and ads' },
    { id: 'both', label: 'Both Long-form & Short-form', hint: 'Full videos plus short cutdowns' },
  ],

  categoryGroups: [
    { id: 'long', label: 'Long-form', items: ['YouTube Videos', 'Podcasts', 'Talking Head Videos', 'Vlogs', 'Educational Videos', 'Interviews', 'Documentaries'] },
    { id: 'short', label: 'Short-form', items: ['Instagram Reels', 'YouTube Shorts', 'TikTok Videos', 'Podcast Clips', 'Talking Head Clips', 'UGC / Ads', 'SaaS Promotional Videos'] },
    { id: 'creative', label: 'Creative Services', items: ['SaaS Motion Graphics', 'After Effects Animations', 'Explainer Videos', 'Product Commercials', 'Social Media Advertisements'] },
  ],

  budget: { min: 50, max: 10000, default: 500, currency: 'USD' },
  quantity: { max: 500 },
  deadlineUnits: [
    { id: 'days', label: 'Days', max: 365 },
    { id: 'weeks', label: 'Weeks', max: 52 },
    { id: 'months', label: 'Months', max: 24 },
  ],

  // Character limits (the server enforces the same ones).
  limits: { name: 120, email: 200, company: 160, phone: 40, description: 4000, references: 2000, link: 500, requirements: 2000 },

  successTitle: 'Proposal received',
  successText: 'Thank you — Abdullah reviews every custom request personally and will reply by email. Your budget and timeline are a proposal: nothing is confirmed until he gets back to you.',
}

export const allCategories = projectBuilder.categoryGroups.flatMap((g) => g.items)

const unitLabel = (n, unit) => {
  const one = { days: 'Day', weeks: 'Week', months: 'Month' }[unit] || unit
  return `${n} ${n === 1 ? one : `${one}s`}`
}

/** Plain-text lines describing a request — used by the summary, the email and the review page. */
export function describeRequest(r) {
  const types = r.projectTypes || []
  const typeText = types.includes('long') && types.includes('short') ? 'Both long-form & short-form'
    : types.includes('long') ? 'Long-form video editing' : types.includes('short') ? 'Short-form video editing' : '—'
  return {
    type: typeText,
    categories: (r.categories || []).join(', ') || '—',
    longCount: types.includes('long') ? String(r.longCount || 0) : '—',
    shortCount: types.includes('short') ? String(r.shortCount || 0) : '—',
    budget: r.budget ? `$${Number(r.budget).toLocaleString('en-US')} USD (proposed)` : '—',
    deadline: r.deadline?.value ? `${unitLabel(r.deadline.value, r.deadline.unit)}${r.deadline.date ? ` · by ${r.deadline.date}` : ''}` : '—',
  }
}
