// Content from the Business Strategy document — keep prices and terms exactly as approved.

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
