// Online checkout — what clients can pay for directly, and at what price.
//
// The payment backend (chat-worker/src/payments/) reads its prices from THIS file. A price sent by
// the browser is ignored, so a client cannot change what they pay. Keep these in step with
// src/data/pricing.js (the prices shown on the site).
//
// Custom projects are never priced here: Abdullah first agrees a price with the client, then creates
// a payment link for that amount in the private dashboard (/admin/payments).

export const checkout = {
  currency: 'USD',
  packages: [
    { id: 'pilot', name: 'Paid Pilot', amount: '500.00', billing: 'one-time', summary: 'One pilot project, delivered before any monthly commitment.' },
    { id: 'starter', name: 'Starter plan — first month', amount: '1000.00', billing: 'first month', summary: 'First month of the Starter monthly production plan.' },
    { id: 'core', name: 'Core plan — first month', amount: '2000.00', billing: 'first month', summary: 'First month of the Core monthly production plan.' },
    { id: 'growth', name: 'Growth plan — first month', amount: '3000.00', billing: 'first month', summary: 'First month of the Growth monthly production plan.' },
  ],
  limits: { name: 80, email: 120, company: 100, details: 3000, links: 600 },
}

export const findPackage = (id) => checkout.packages.find((p) => p.id === id) || null

// Which pricing card (src/data/pricing.js) maps to which package.
export const packageForPlan = { pilot: 'pilot', starter: 'starter', core: 'core', growth: 'growth' }

export const formatAmount = (amount, currency = checkout.currency) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(Number(amount))
