import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { projectBuilder as pb, describeRequest } from '../../data/projectBuilder.js'
import { contact as studio } from '../../data/brand.js'
import { normaliseRequest, FIELD_STEP } from '../../lib/projectRequest.js'
import { newRequestId, submitProjectRequest } from '../../lib/inquiry.js'
import { useReducedMotion } from '../../lib/hooks.js'
import { ShinyButton } from '../ui/Buttons.jsx'
import Icon from '../ui/Icon.jsx'

/**
 * Custom Project Builder — a five-step proposal form opened from the AI assistant.
 * Submits to the chat backend's /inquiry route (chat-worker/src/inquiry.js), which
 * stores the proposal for Abdullah to review. A budget here is a proposal, never a price.
 */
const STEPS = ['Project', 'Volume & budget', 'Timeline & details', 'Your details', 'Review']
const STORE = 'builder-v1'
const L = pb.limits

const blank = () => ({
  requestId: newRequestId(),
  long: false, short: false, categories: [],
  longCount: 1, shortCount: 1,
  budget: pb.budget.default, budgetText: String(pb.budget.default),
  deadlineValue: 2, deadlineUnit: 'weeks', deadlineDate: '',
  description: '', references: '', link: '', requirements: '',
  name: '', email: '', company: '', phone: '',
})
const loadDraft = () => { try { const d = JSON.parse(sessionStorage.getItem(STORE)); return d && d.requestId ? { ...blank(), ...d } : blank() } catch { return blank() } }
const saveDraft = (d) => { try { sessionStorage.setItem(STORE, JSON.stringify(d)) } catch { /* storage unavailable */ } }

const toRequest = (d) => ({
  requestId: d.requestId,
  projectTypes: [d.long && 'long', d.short && 'short'].filter(Boolean),
  categories: d.categories,
  longCount: d.long ? d.longCount : 0,
  shortCount: d.short ? d.shortCount : 0,
  budget: d.budget,
  deadline: { value: d.deadlineValue, unit: d.deadlineUnit, date: d.deadlineDate },
  description: d.description, references: d.references, link: d.link, requirements: d.requirements,
  contact: { name: d.name, email: d.email, company: d.company, phone: d.phone },
})

// Budget slider: logarithmic, so $50–$500 is as easy to pick as $1,000–$10,000.
const SLIDER = 1000
const { min: BMIN, max: BMAX } = pb.budget
const niceStep = (v) => (v < 200 ? 5 : v < 1000 ? 10 : v < 5000 ? 50 : 100)
const posToBudget = (p) => { const raw = BMIN * Math.pow(BMAX / BMIN, p / SLIDER); const s = niceStep(raw); return Math.min(BMAX, Math.max(BMIN, Math.round(raw / s) * s)) }
const budgetToPos = (v) => Math.round((Math.log(Math.min(BMAX, Math.max(BMIN, v)) / BMIN) / Math.log(BMAX / BMIN)) * SLIDER)
const money = (n) => `$${Number(n || 0).toLocaleString('en-US')}`
const today = () => new Date().toISOString().slice(0, 10)

// ---------- small building blocks ----------

function FieldShell({ id, label, hint, required, optional, error, children, counter }) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-xs font-medium text-white/60">{label}{required && <span className="text-gold"> *</span>}{optional && <span className="text-white/35"> (optional)</span>}</label>
        {counter}
      </div>
      {children}
      {hint && !error && <p className="mt-1.5 text-xs text-white/35">{hint}</p>}
      {error && <p id={`${id}-err`} className="mt-1.5 text-xs text-red-400" role="alert">{error}</p>}
    </div>
  )
}

function Chip({ on, onClick, children }) {
  return (
    <button type="button" aria-pressed={on} onClick={onClick}
      className={`focus-ring inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[13px] transition-all duration-200 ${on ? 'border-gold bg-gold font-medium text-black shadow-[0_6px_20px_-8px_rgba(255,194,4,.8)]' : 'border-white/10 bg-white/[0.03] text-white/70 hover:border-gold/50 hover:text-white'}`}>
      {on && <Icon name="check" className="h-3.5 w-3.5" stroke={2.6} />}
      {children}
    </button>
  )
}

function Stepper({ id, label, value, onChange, disabled, max, error, note }) {
  const set = (v) => onChange(Math.max(1, Math.min(max, Math.round(Number(v) || 1))))
  return (
    <div className={`rounded-2xl border p-4 transition ${disabled ? 'border-white/[0.06] opacity-45' : error ? 'border-red-400/50' : 'border-white/10 bg-white/[0.02]'}`}>
      <label htmlFor={id} className="block text-sm font-medium text-white/85">{label}</label>
      <p className="mt-0.5 text-xs text-white/40">{note}</p>
      <div className="mt-3 flex items-center gap-2">
        <button type="button" disabled={disabled || value <= 1} onClick={() => set(value - 1)} aria-label={`Fewer ${label.toLowerCase()}`}
          className="focus-ring grid h-11 w-11 flex-none place-items-center rounded-xl border border-white/10 text-xl text-white/80 transition enabled:hover:border-gold/60 enabled:hover:text-gold disabled:opacity-30">−</button>
        <input id={id} name={id} type="number" inputMode="numeric" min={1} max={max} value={disabled ? '' : value} disabled={disabled}
          onChange={(e) => onChange(e.target.value === '' ? '' : Math.max(0, Math.min(max, Math.round(Number(e.target.value)))))}
          onBlur={(e) => set(e.target.value)} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined}
          className="field h-11 min-w-0 flex-1 text-center font-display text-lg font-semibold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" />
        <button type="button" disabled={disabled || value >= max} onClick={() => set(value + 1)} aria-label={`More ${label.toLowerCase()}`}
          className="focus-ring grid h-11 w-11 flex-none place-items-center rounded-xl border border-white/10 text-xl text-white/80 transition enabled:hover:border-gold/60 enabled:hover:text-gold disabled:opacity-30">+</button>
      </div>
      {error && <p id={`${id}-err`} className="mt-2 text-xs text-red-400" role="alert">{error}</p>}
    </div>
  )
}

/** Live summary of the proposal — sidebar on desktop, panel on mobile, full card on the review step. */
function Summary({ draft, onEdit, full = false }) {
  const s = describeRequest(toRequest(draft))
  const rows = [
    ['Project type', s.type, 0],
    ['Categories', draft.categories.length ? draft.categories : '—', 0],
    ['Long-form videos', s.longCount, 1],
    ['Short-form videos', s.shortCount, 1],
    ['Proposed budget', draft.budget ? money(draft.budget) + ' USD' : '—', 1],
    ['Requested timeline', s.deadline, 2],
  ]
  if (full) {
    rows.push(['Project description', draft.description || '—', 2], ['References', draft.references || '—', 2], ['Website / social', draft.link || '—', 2], ['Additional requirements', draft.requirements || '—', 2])
    rows.push(['Name', draft.name || '—', 3], ['Email', draft.email || '—', 3], ['Company', draft.company || '—', 3], ['WhatsApp / phone', draft.phone || '—', 3])
  }
  return (
    <dl className={full ? 'divide-y divide-white/[0.07]' : 'space-y-3.5'}>
      {rows.map(([k, v, step]) => (
        <div key={k} className={full ? 'grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 py-3 sm:grid-cols-[180px_1fr_auto]' : ''}>
          <dt className="text-[11px] font-medium uppercase tracking-[0.16em] text-white/40">{k}</dt>
          <dd className={`min-w-0 break-words text-sm ${v === '—' ? 'text-white/30' : 'text-white/85'} ${full ? 'order-3 col-span-2 whitespace-pre-wrap sm:order-none sm:col-span-1' : 'mt-1'}`}>
            {Array.isArray(v) ? (
              <span className="flex flex-wrap gap-1.5">{(full ? v : v.slice(0, 6)).map((c) => <span key={c} className="rounded-full border border-gold/30 bg-gold/[0.07] px-2 py-0.5 text-xs text-gold">{c}</span>)}{!full && v.length > 6 && <span className="text-xs text-white/45">+{v.length - 6} more</span>}</span>
            ) : k === 'Proposed budget' && v !== '—' ? <span className="font-display text-lg font-semibold text-gold">{v}</span> : v}
          </dd>
          {full && onEdit && <dd className="text-right"><button type="button" onClick={() => onEdit(step)} className="focus-ring text-xs text-white/45 underline-offset-4 hover:text-gold hover:underline">Edit</button></dd>}
        </div>
      ))}
    </dl>
  )
}

// ---------- the builder ----------

export default function ProjectBuilder({ onClose }) {
  const reduce = useReducedMotion()
  const [draft, setDraft] = useState(loadDraft)
  const [step, setStep] = useState(0)
  const [dir, setDir] = useState(1)
  const [shown, setShown] = useState({}) // steps whose errors are visible (after Next was pressed)
  const [serverFields, setServerFields] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | error | sent
  const [message, setMessage] = useState('')
  const [ref, setRef] = useState('')
  const [mobileSummary, setMobileSummary] = useState(false)
  const dialogRef = useRef(null)
  const headingRef = useRef(null)
  const bodyRef = useRef(null)
  const sendingRef = useRef(false)

  useEffect(() => { if (status !== 'sent') saveDraft(draft) }, [draft, status])

  // page scroll lock (restores exactly what was there, e.g. the phone chat sheet's own lock), Escape, focus trap
  useEffect(() => {
    const root = document.documentElement
    const prev = root.style.overflow
    const lockedHere = prev !== 'hidden'
    if (lockedHere) { root.style.overflow = 'hidden'; window.__lenis?.stop() }
    const onKey = (e) => {
      if (e.key === 'Escape') { e.stopPropagation(); onClose() }
      if (e.key !== 'Tab' || !dialogRef.current) return
      const f = [...dialogRef.current.querySelectorAll('button:not([disabled]),input:not([disabled]):not([tabindex="-1"]),textarea,select,a[href],[tabindex="0"]')].filter((el) => el.offsetParent !== null)
      if (!f.length) return
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus() }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus() }
    }
    window.addEventListener('keydown', onKey, true)
    return () => { window.removeEventListener('keydown', onKey, true); if (lockedHere) { root.style.overflow = prev; window.__lenis?.start() } }
  }, [onClose])

  useEffect(() => { headingRef.current?.focus({ preventScroll: true }); bodyRef.current?.scrollTo({ top: 0 }) }, [step, status])

  const set = useCallback((patch) => { setDraft((d) => ({ ...d, ...patch })); setServerFields({}); if (status === 'error') setStatus('idle') }, [status])

  const { errors: allErrors } = useMemo(() => normaliseRequest(toRequest(draft)), [draft])
  const errorsFor = (s) => Object.fromEntries(Object.entries(allErrors).filter(([k]) => FIELD_STEP[k] === s))
  const visible = { ...Object.fromEntries(Object.entries(allErrors).filter(([k]) => shown[FIELD_STEP[k]])), ...serverFields }
  const err = (k) => visible[k]

  const go = (to) => { setDir(to > step ? 1 : -1); setStep(to); setMobileSummary(false) }
  const next = () => {
    if (Object.keys(errorsFor(step)).length) {
      setShown((s) => ({ ...s, [step]: true }))
      setTimeout(() => bodyRef.current?.querySelector('[aria-invalid="true"], [role="alert"]')?.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' }), 30)
      return
    }
    go(step + 1)
  }

  const submit = async () => {
    if (sendingRef.current || status === 'sent') return // no double submissions
    const firstBad = Object.keys(allErrors).map((k) => FIELD_STEP[k]).filter((s) => s !== undefined).sort()[0]
    if (firstBad !== undefined) { setShown({ 0: true, 1: true, 2: true, 3: true }); go(firstBad); return }
    sendingRef.current = true
    setStatus('sending'); setMessage('')
    const res = await submitProjectRequest({ ...toRequest(draft), website2: dialogRef.current?.querySelector('[name="website2"]')?.value || '', page: window.location.href })
    sendingRef.current = false
    if (res.ok) {
      setRef(res.ref); setStatus('sent')
      try { sessionStorage.removeItem(STORE) } catch { /* ignore */ }
      return
    }
    setStatus('error'); setMessage(res.message)
    if (res.fields && Object.keys(res.fields).length) {
      setServerFields(res.fields)
      const s = Math.min(...Object.keys(res.fields).map((k) => FIELD_STEP[k] ?? 4))
      if (s < 4) { setShown({ 0: true, 1: true, 2: true, 3: true }); go(s) }
    }
  }
  const startOver = () => { const d = blank(); setDraft(d); saveDraft(d); setShown({}); setServerFields({}); setStatus('idle'); setRef(''); setMessage(''); setStep(0) }

  const toggleCategory = (c) => set({ categories: draft.categories.includes(c) ? draft.categories.filter((x) => x !== c) : [...draft.categories, c] })
  const both = draft.long && draft.short
  const typeOn = { long: draft.long, short: draft.short, both }
  const pickType = (id) => {
    if (id === 'both') set(both ? { long: false, short: false } : { long: true, short: true })
    else set({ [id]: !draft[id] })
  }
  const setBudget = (v) => set({ budget: v, budgetText: String(v) })
  const unit = pb.deadlineUnits.find((u) => u.id === draft.deadlineUnit) || pb.deadlineUnits[0]
  const totalVideos = (draft.long ? draft.longCount || 0 : 0) + (draft.short ? draft.shortCount || 0 : 0)
  const fieldProps = (k) => ({ id: `pb-${k}`, name: k, 'aria-invalid': !!err(k), 'aria-describedby': err(k) ? `pb-${k}-err` : undefined })
  const fieldCls = (k) => `field ${err(k) ? '!border-red-400/70' : ''}`
  const counter = (k) => <span className={`text-[11px] tabular-nums ${draft[k].length > L[k] * 0.9 ? 'text-gold' : 'text-white/30'}`}>{draft[k].length}/{L[k]}</span>

  const variants = reduce ? {} : {
    enter: (d) => ({ opacity: 0, x: d * 28 }), center: { opacity: 1, x: 0 }, exit: (d) => ({ opacity: 0, x: d * -28 }),
  }

  // ---------- step content ----------
  const steps = [
    // 0 — project type and categories
    <div key="s0" className="space-y-8">
      <fieldset>
        <legend className="mb-3 text-sm font-medium text-white/85">What do you need edited? <span className="text-gold">*</span></legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {pb.projectTypes.map((t) => (
            <button key={t.id} type="button" aria-pressed={typeOn[t.id]} onClick={() => pickType(t.id)}
              className={`focus-ring group relative rounded-2xl border p-4 text-left transition-all duration-200 ${typeOn[t.id] ? 'border-gold bg-gold/[0.08] shadow-[0_0_0_1px_#FFC204,0_14px_40px_-20px_rgba(255,194,4,.7)]' : 'border-white/10 bg-white/[0.02] hover:border-gold/40'}`}>
              <span className={`mb-3 grid h-6 w-6 place-items-center rounded-full border transition ${typeOn[t.id] ? 'border-gold bg-gold text-black' : 'border-white/25 text-transparent'}`}><Icon name="check" className="h-3.5 w-3.5" stroke={2.8} /></span>
              <span className="block font-display text-[15px] font-semibold leading-snug tracking-tight">{t.label}</span>
              <span className="mt-1 block text-xs leading-relaxed text-white/45">{t.hint}</span>
            </button>
          ))}
        </div>
        {err('projectTypes') && <p className="mt-2 text-xs text-red-400" role="alert">{err('projectTypes')}</p>}
      </fieldset>

      <fieldset>
        <legend className="mb-1 text-sm font-medium text-white/85">Video categories <span className="text-gold">*</span></legend>
        <p className="mb-4 text-xs text-white/40">Select everything that applies{draft.categories.length ? ` · ${draft.categories.length} selected` : ''}.</p>
        <div className="space-y-5">
          {pb.categoryGroups.map((g) => (
            <div key={g.id}>
              <p className="mb-2.5 text-[11px] font-medium uppercase tracking-[0.2em] text-gold/80">{g.label}</p>
              <div className="flex flex-wrap gap-2">{g.items.map((c) => <Chip key={c} on={draft.categories.includes(c)} onClick={() => toggleCategory(c)}>{c}</Chip>)}</div>
            </div>
          ))}
        </div>
        {err('categories') && <p className="mt-3 text-xs text-red-400" role="alert">{err('categories')}</p>}
      </fieldset>
    </div>,

    // 1 — quantities and budget
    <div key="s1" className="space-y-8">
      <div>
        <p className="mb-3 text-sm font-medium text-white/85">How many videos? <span className="text-gold">*</span></p>
        <div className="grid gap-3 sm:grid-cols-2">
          <Stepper id="pb-longCount" label="Long-form videos" value={draft.longCount} onChange={(v) => set({ longCount: v })} disabled={!draft.long} max={pb.quantity.max} error={draft.long && err('longCount')}
            note={draft.long ? 'Full-length edits' : 'Choose long-form on step 1 to add these'} />
          <Stepper id="pb-shortCount" label="Short-form videos" value={draft.shortCount} onChange={(v) => set({ shortCount: v })} disabled={!draft.short} max={pb.quantity.max} error={draft.short && err('shortCount')}
            note={draft.short ? 'Reels, Shorts, TikToks, clips' : 'Choose short-form on step 1 to add these'} />
        </div>
      </div>

      <div className={`rounded-[24px] border p-5 sm:p-6 ${err('budget') ? 'border-red-400/50' : 'border-white/10 bg-white/[0.02]'}`}>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <label htmlFor="pb-budget" className="text-sm font-medium text-white/85">Your budget <span className="text-gold">*</span></label>
            <p className="mt-0.5 text-xs text-white/40">Any amount from {money(BMIN)} to {money(BMAX)} USD</p>
          </div>
          <p className="font-display text-4xl font-semibold tracking-tight text-gold sm:text-5xl" aria-live="polite">{money(draft.budget)}<span className="ml-1.5 text-sm font-medium text-white/40">USD</span></p>
        </div>
        <input type="range" min={0} max={SLIDER} step={1} value={budgetToPos(draft.budget || BMIN)} aria-label="Budget slider"
          aria-valuetext={`${money(draft.budget)} US dollars`} onChange={(e) => setBudget(posToBudget(Number(e.target.value)))}
          className="pb-range mt-6 w-full" style={{ '--p': `${(budgetToPos(draft.budget || BMIN) / SLIDER) * 100}%` }} />
        <div className="mt-2 flex justify-between text-[11px] text-white/35"><span>{money(BMIN)}</span><span>{money(1000)}</span><span>{money(BMAX)}</span></div>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <label htmlFor="pb-budget" className="text-xs text-white/50">Exact amount</label>
          <div className="relative w-40">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-white/45">$</span>
            <input {...fieldProps('budget')} type="number" inputMode="numeric" min={BMIN} max={BMAX} value={draft.budgetText}
              onChange={(e) => { const t = e.target.value; const n = Math.round(Number(t)); set({ budgetText: t, budget: Number.isFinite(n) && t !== '' ? n : 0 }) }}
              onBlur={() => setShown((s) => ({ ...s, 1: true }))}
              className={`${fieldCls('budget')} !py-2.5 pl-8 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none`} />
          </div>
        </div>
        {err('budget') && <p id="pb-budget-err" className="mt-2 text-xs text-red-400" role="alert">{err('budget')}</p>}
        <p className="mt-4 flex gap-2 text-xs leading-relaxed text-white/45"><Icon name="help" className="mt-0.5 h-3.5 w-3.5 flex-none text-gold/70" />This is your proposed budget, not a fixed price. Abdullah reviews every proposal and confirms or suggests adjustments before any work starts.</p>
      </div>
    </div>,

    // 2 — timeline and project details
    <div key="s2" className="space-y-7">
      <div>
        <p className="mb-3 text-sm font-medium text-white/85">Preferred delivery timeline <span className="text-gold">*</span></p>
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="pb-deadline" className="sr-only">Timeline amount</label>
          <input {...fieldProps('deadline')} type="number" inputMode="numeric" min={1} max={unit.max} value={draft.deadlineValue}
            onChange={(e) => set({ deadlineValue: e.target.value === '' ? '' : Math.round(Number(e.target.value)) })}
            className={`${fieldCls('deadline')} !w-24 text-center font-display text-lg font-semibold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none`} />
          <div role="radiogroup" aria-label="Timeline unit" className="inline-flex rounded-full border border-white/10 bg-white/[0.03] p-1">
            {pb.deadlineUnits.map((u) => (
              <button key={u.id} type="button" role="radio" aria-checked={draft.deadlineUnit === u.id} onClick={() => set({ deadlineUnit: u.id })}
                className={`focus-ring rounded-full px-4 py-2 text-sm transition ${draft.deadlineUnit === u.id ? 'bg-gold font-semibold text-black' : 'text-white/60 hover:text-white'}`}>{u.label}</button>
            ))}
          </div>
        </div>
        {err('deadline') && <p id="pb-deadline-err" className="mt-2 text-xs text-red-400" role="alert">{err('deadline')}</p>}
        <div className="mt-4 max-w-xs">
          <FieldShell id="pb-deadlineDate" label="Specific deadline date" optional error={err('deadlineDate')}>
            <input {...fieldProps('deadlineDate')} type="date" min={today()} value={draft.deadlineDate} onChange={(e) => set({ deadlineDate: e.target.value })} className={`${fieldCls('deadlineDate')} [color-scheme:dark]`} />
          </FieldShell>
        </div>
        <p className="mt-3 text-xs text-white/40">Timelines are confirmed by Abdullah after reviewing your proposal.</p>
      </div>

      <FieldShell id="pb-description" label="Project description" required error={err('description')} counter={counter('description')}>
        <textarea {...fieldProps('description')} rows={4} maxLength={L.description} value={draft.description} onChange={(e) => set({ description: e.target.value })}
          placeholder="What are the videos about, who are they for, and what footage do you already have?" className={`${fieldCls('description')} resize-y`} />
      </FieldShell>
      <FieldShell id="pb-references" label="Editing references or inspiration" optional hint="Paste links to videos whose style you like — one per line." counter={counter('references')}>
        <textarea {...fieldProps('references')} rows={3} maxLength={L.references} value={draft.references} onChange={(e) => set({ references: e.target.value })}
          placeholder="https://youtube.com/…" className={`${fieldCls('references')} resize-y`} />
      </FieldShell>
      <FieldShell id="pb-link" label="Website or social media" optional error={err('link')}>
        <input {...fieldProps('link')} maxLength={L.link} value={draft.link} onChange={(e) => set({ link: e.target.value })} placeholder="yourbrand.com or instagram.com/yourbrand" autoComplete="url" inputMode="url" className={fieldCls('link')} />
      </FieldShell>
      <FieldShell id="pb-requirements" label="Additional requirements" optional counter={counter('requirements')}>
        <textarea {...fieldProps('requirements')} rows={3} maxLength={L.requirements} value={draft.requirements} onChange={(e) => set({ requirements: e.target.value })}
          placeholder="Captions, aspect ratios, music, brand guidelines, raw footage location…" className={`${fieldCls('requirements')} resize-y`} />
      </FieldShell>
    </div>,

    // 3 — contact
    <div key="s3" className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <FieldShell id="pb-name" label="Full name" required error={err('name')}>
          <input {...fieldProps('name')} maxLength={L.name} value={draft.name} onChange={(e) => set({ name: e.target.value })} placeholder="Your name" autoComplete="name" className={fieldCls('name')} />
        </FieldShell>
        <FieldShell id="pb-email" label="Email address" required error={err('email')}>
          <input {...fieldProps('email')} type="email" maxLength={L.email} value={draft.email} onChange={(e) => set({ email: e.target.value })} placeholder="you@company.com" autoComplete="email" className={fieldCls('email')} />
        </FieldShell>
        <FieldShell id="pb-company" label="Company name" optional>
          <input {...fieldProps('company')} maxLength={L.company} value={draft.company} onChange={(e) => set({ company: e.target.value })} placeholder="Company or brand" autoComplete="organization" className={fieldCls('company')} />
        </FieldShell>
        <FieldShell id="pb-phone" label="WhatsApp / contact number" optional error={err('phone')}>
          <input {...fieldProps('phone')} type="tel" maxLength={L.phone} value={draft.phone} onChange={(e) => set({ phone: e.target.value })} placeholder="+1 555 123 4567" autoComplete="tel" className={fieldCls('phone')} />
        </FieldShell>
      </div>
      <p className="text-xs leading-relaxed text-white/40">Your details are only used to reply to this proposal.</p>
    </div>,

    // 4 — review
    <div key="s4" className="space-y-5">
      <div className="rounded-[24px] border border-white/10 bg-white/[0.02] px-5 py-2 sm:px-6">
        <Summary draft={draft} onEdit={go} full />
      </div>
      <div className="flex gap-3 rounded-2xl border border-gold/25 bg-gold/[0.06] px-4 py-3.5 text-sm leading-relaxed text-white/75">
        <Icon name="sparkle" className="mt-0.5 h-4 w-4 flex-none text-gold" />
        <p>This is a <strong className="font-semibold text-white">proposal</strong>, not a confirmed order. Abdullah reviews every custom request personally and will reply by email to confirm, discuss or adjust the budget and timeline.</p>
      </div>
    </div>,
  ]

  const titleId = 'pb-title'
  const sending = status === 'sending'

  return (
    <motion.div className="fixed inset-0 z-[95] flex items-stretch justify-center bg-black/80 backdrop-blur-xl sm:items-center sm:p-6"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}>
      <motion.div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby={titleId}
        initial={reduce ? false : { y: 30, scale: 0.97, opacity: 0 }} animate={{ y: 0, scale: 1, opacity: 1 }} exit={{ y: 20, scale: 0.98, opacity: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#070707] sm:h-[min(880px,calc(100svh-3rem))] sm:max-w-5xl sm:rounded-[32px] sm:border sm:border-white/10 sm:bg-[#0a0a0a] sm:shadow-[0_50px_120px_-30px_rgba(0,0,0,.95),0_0_0_1px_rgba(255,194,4,.06),0_0_120px_-50px_rgba(255,194,4,.5)]">
        {/* the glow lives in its own clipped layer: nothing may extend past the dialog, or the browser could scroll it sideways */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden"><div className="absolute -right-32 -top-32 h-80 w-80 rounded-full bg-gold/10 blur-3xl" /></div>

        {/* Header */}
        <header className="relative border-b border-white/[0.07] px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))] sm:px-8 sm:pt-6">
          <div className="flex items-start gap-4">
            <div className="min-w-0 flex-1">
              <p className="eyebrow !text-[10px]">Custom project</p>
              <h2 id={titleId} className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">{pb.title}</h2>
              {status !== 'sent' && step === 0 && <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-white/55">{pb.intro}</p>}
            </div>
            <button type="button" onClick={onClose} aria-label="Close the project builder"
              className="focus-ring grid h-10 w-10 flex-none place-items-center rounded-full border border-white/10 text-white/60 transition hover:border-gold/60 hover:text-gold">
              <Icon name="close" className="h-4 w-4" />
            </button>
          </div>
          {status !== 'sent' && (
            <div className="mt-5">
              <div className="flex gap-1.5" aria-hidden="true">
                {STEPS.map((s, i) => <span key={s} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${i <= step ? 'bg-gold' : 'bg-white/10'}`} />)}
              </div>
              <p className="mt-2.5 text-xs text-white/45"><span className="text-white/80">Step {step + 1} of {STEPS.length}</span> · {STEPS[step]}</p>
            </div>
          )}
        </header>

        {/* Body */}
        <div ref={bodyRef} data-lenis-prevent className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {status === 'sent' ? (
            <div className="mx-auto max-w-lg px-6 py-14 text-center sm:py-20" role="status">
              <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gold text-black shadow-[0_0_60px_-10px_rgba(255,194,4,.8)]"><Icon name="check" className="h-7 w-7" stroke={2.6} /></span>
              <h3 ref={headingRef} tabIndex={-1} className="mt-6 font-display text-4xl font-semibold tracking-tight outline-none">{pb.successTitle}</h3>
              <p className="mt-2 font-mono text-sm tracking-wider text-gold">Reference {ref}</p>
              <p className="mt-5 text-white/60">{pb.successText}</p>
              <ol className="mx-auto mt-8 max-w-sm space-y-3 text-left text-sm text-white/70">
                {['Abdullah reviews your scope, budget and timeline.', 'You get a reply by email — usually to confirm, ask a question or suggest adjustments.', 'Work starts only after you both agree on the details.'].map((t, i) => (
                  <li key={t} className="flex gap-3"><span className="grid h-6 w-6 flex-none place-items-center rounded-full border border-gold/40 font-mono text-[11px] text-gold">{i + 1}</span>{t}</li>
                ))}
              </ol>
              <div className="mt-10 flex flex-wrap justify-center gap-4">
                <ShinyButton type="button" onClick={onClose} arrow={false}>Done</ShinyButton>
                <button type="button" onClick={startOver} className="focus-ring rounded-full border border-white/15 px-6 py-3 text-sm text-white/75 transition hover:border-gold/60 hover:text-white">Start another proposal</button>
              </div>
            </div>
          ) : (
            <div className="grid gap-8 px-5 py-6 sm:px-8 sm:py-8 lg:grid-cols-[minmax(0,1fr)_280px]">
              <div className="relative min-w-0">
                <h3 ref={headingRef} tabIndex={-1} className="sr-only outline-none">{`Step ${step + 1}: ${STEPS[step]}`}</h3>
                <AnimatePresence mode="wait" custom={dir} initial={false}>
                  <motion.div key={step} custom={dir} variants={variants} initial="enter" animate="center" exit="exit" transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}>
                    {steps[step]}
                  </motion.div>
                </AnimatePresence>
              </div>
              {step < 4 && (
                <aside className="hidden lg:block" aria-label="Project summary">
                  <div className="sticky top-0 rounded-[24px] border border-white/10 bg-white/[0.02] p-5">
                    <p className="mb-4 flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.2em] text-gold">Live summary <span className="font-mono normal-case tracking-normal text-white/40">{totalVideos} video{totalVideos === 1 ? '' : 's'}</span></p>
                    <Summary draft={draft} />
                  </div>
                </aside>
              )}
            </div>
          )}
        </div>

        {/* honeypot — hidden from people and assistive tech; bots tend to fill it */}
        <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden"><label htmlFor="pb-website2">Leave this empty</label><input id="pb-website2" name="website2" tabIndex={-1} autoComplete="off" defaultValue="" /></div>

        {/* Footer */}
        {status !== 'sent' && (
          <footer className="relative border-t border-white/[0.07] bg-[#070707]/95 px-5 pb-[max(0.9rem,env(safe-area-inset-bottom))] pt-3 sm:bg-transparent sm:px-8 sm:py-4">
            {step < 4 && (
              <div className="lg:hidden">
                <button type="button" onClick={() => setMobileSummary((v) => !v)} aria-expanded={mobileSummary} aria-controls="pb-mobile-summary"
                  className="focus-ring mb-3 flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-left text-xs text-white/60">
                  <span><span className="font-semibold text-gold">{money(draft.budget)}</span> · {totalVideos} video{totalVideos === 1 ? '' : 's'}{draft.deadlineValue ? ` · ${draft.deadlineValue} ${unit.label.toLowerCase()}` : ''}</span>
                  <span className="flex items-center gap-1 text-white/45">{mobileSummary ? 'Hide' : 'View'} summary <Icon name="chevR" className={`h-3.5 w-3.5 transition-transform ${mobileSummary ? '-rotate-90' : 'rotate-90'}`} /></span>
                </button>
                {mobileSummary && <div id="pb-mobile-summary" data-lenis-prevent className="mb-3 max-h-[38vh] overflow-y-auto rounded-xl border border-white/10 bg-white/[0.02] p-4"><Summary draft={draft} /></div>}
              </div>
            )}
            {status === 'error' && <p className="mb-3 rounded-xl border border-red-400/30 bg-red-500/[0.07] px-3.5 py-2.5 text-sm text-red-300" role="alert">{message}{!Object.keys(serverFields).length && studio.email ? ` You can also email ${studio.email}.` : ''}</p>}
            <div className="flex items-center gap-3">
              {step > 0 ? (
                <button type="button" onClick={() => go(step - 1)} disabled={sending}
                  className="focus-ring inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-3 text-sm text-white/75 transition hover:border-gold/60 hover:text-white disabled:opacity-40">
                  <Icon name="chevL" className="h-4 w-4" /> Back
                </button>
              ) : <span className="hidden text-xs text-white/35 sm:block">Takes about 2 minutes</span>}
              <div className="ml-auto">
                {step < 4 ? (
                  <ShinyButton type="button" onClick={next}>Continue</ShinyButton>
                ) : (
                  <ShinyButton type="button" onClick={submit} disabled={sending} arrow={!sending} aria-busy={sending}>
                    {sending ? <span className="flex items-center gap-2"><span className="h-4 w-4 animate-spin rounded-full border-2 border-black/30 border-t-black" />Sending proposal…</span> : status === 'error' ? 'Try again' : 'Submit proposal'}
                  </ShinyButton>
                )}
              </div>
            </div>
          </footer>
        )}
      </motion.div>
    </motion.div>
  )
}
