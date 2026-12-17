import { projectBuilder as pb, allCategories } from '../data/projectBuilder.js'

/**
 * Validates and normalises a Custom Project Builder request.
 * Shared by the website (inline errors per step) and the chat backend (the final
 * authority), so both apply exactly the same rules. No browser or server APIs here.
 *
 * Returns { value, errors } — errors is keyed by field name and empty when valid.
 */
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const str = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const int = (v) => {
  const n = typeof v === 'number' ? v : typeof v === 'string' && v.trim() !== '' ? Number(v) : NaN
  return Number.isFinite(n) ? Math.round(n) : NaN
}

/** Accepts "example.com", "https://…" or "@handle"; returns a normalised string or null if it isn't a usable link. */
export function normaliseLink(v) {
  const s = (v || '').trim()
  if (!s) return ''
  if (/^@[\w.]{2,60}$/.test(s)) return s
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`)
    if (!/^https?:$/.test(u.protocol) || !u.hostname.includes('.')) return null
    return u.href
  } catch { return null }
}

/** Today as YYYY-MM-DD in UTC, minus a day so every time zone can still pick its own "today". */
const earliestDate = (now) => new Date(now - 86400000).toISOString().slice(0, 10)

export function normaliseRequest(raw = {}, { now = Date.now() } = {}) {
  const L = pb.limits
  const errors = {}

  const types = Array.isArray(raw.projectTypes) ? [...new Set(raw.projectTypes.filter((t) => t === 'long' || t === 'short'))] : []
  if (!types.length) errors.projectTypes = 'Choose long-form, short-form or both.'

  const categories = Array.isArray(raw.categories) ? [...new Set(raw.categories.filter((c) => allCategories.includes(c)))] : []
  if (!categories.length) errors.categories = 'Pick at least one category.'

  const count = (key, on, label) => {
    if (!on) return 0
    const n = int(raw[key])
    if (!(n >= 1)) errors[key] = `How many ${label} videos do you need?`
    else if (n > pb.quantity.max) errors[key] = `For more than ${pb.quantity.max} videos, add the details in the description.`
    return Number.isFinite(n) ? Math.max(0, Math.min(n, pb.quantity.max)) : 0
  }
  const longCount = count('longCount', types.includes('long'), 'long-form')
  const shortCount = count('shortCount', types.includes('short'), 'short-form')

  const budget = int(raw.budget)
  if (!(budget >= pb.budget.min && budget <= pb.budget.max)) errors.budget = `Enter a budget between $${pb.budget.min} and $${pb.budget.max.toLocaleString('en-US')}.`

  const d = raw.deadline || {}
  const unit = pb.deadlineUnits.find((u) => u.id === d.unit)
  const dValue = int(d.value)
  if (!unit) errors.deadline = 'Choose days, weeks or months.'
  else if (!(dValue >= 1 && dValue <= unit.max)) errors.deadline = `Enter between 1 and ${unit.max} ${unit.label.toLowerCase()}.`
  let date = str(d.date, 10)
  if (date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || Number.isNaN(Date.parse(date))) errors.deadlineDate = 'That date doesn’t look right.'
    else if (date < earliestDate(now)) errors.deadlineDate = 'Choose a date in the future.'
  } else date = ''

  const description = str(raw.description, L.description)
  if (description.length < 20) errors.description = 'Describe the project in a sentence or two (at least 20 characters).'
  const references = str(raw.references, L.references)
  const requirements = str(raw.requirements, L.requirements)
  const link = normaliseLink(str(raw.link, L.link))
  if (link === null) errors.link = 'Enter a website or social link, e.g. youtube.com/@yourchannel.'

  const c = raw.contact || {}
  const name = str(c.name, L.name)
  if (name.length < 2) errors.name = 'Please add your full name.'
  const email = str(c.email, L.email)
  if (!email) errors.email = 'Please add your email address.'
  else if (!EMAIL_RE.test(email)) errors.email = 'That email doesn’t look right.'
  const company = str(c.company, L.company)
  const phone = str(c.phone, L.phone)
  if (phone && !(/^[+()\d\s.-]+$/.test(phone) && phone.replace(/\D/g, '').length >= 6)) errors.phone = 'Enter a phone number with country code, e.g. +92 300 1234567.'

  const requestId = str(raw.requestId, 64)
  if (!/^[A-Za-z0-9-]{8,64}$/.test(requestId)) errors.requestId = 'Invalid request.'

  return {
    errors,
    value: {
      requestId, projectTypes: types, categories, longCount, shortCount, budget,
      deadline: { value: dValue || 0, unit: unit?.id || '', date },
      description, references, link: link || '', requirements,
      contact: { name, email, company, phone },
    },
  }
}

/** Which builder step each field lives on (used to jump to the first error). */
export const FIELD_STEP = {
  projectTypes: 0, categories: 0,
  longCount: 1, shortCount: 1, budget: 1,
  deadline: 2, deadlineDate: 2, description: 2, references: 2, link: 2, requirements: 2,
  name: 3, email: 3, company: 3, phone: 3,
}
