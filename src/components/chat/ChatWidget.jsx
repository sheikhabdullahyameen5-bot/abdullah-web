import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { assistant } from '../../data/assistant.js'
import { contact } from '../../data/brand.js'
import { showPlaceholders } from '../../lib/flags.js'
import { openContact } from '../../lib/scroll.js'
import { parseReply, streamReply } from '../../lib/chat.js'
import { openProjectBuilder } from '../../lib/builder.js'
import { projectBuilder } from '../../data/projectBuilder.js'
import Icon from '../ui/Icon.jsx'

/**
 * AI assistant — floating launcher (bottom-right) and chat panel.
 * Talks only to the chat backend in chat-worker/ (the API key never reaches the
 * browser). Hidden on the live site until `assistant.endpoint` is set; review and
 * dev builds show it with an honest "not connected" notice instead.
 */
const STORE = 'chat-v1'
const HISTORY = 20 // messages sent per request (the backend accepts up to 24)
const ENDPOINT = assistant.endpoint || import.meta.env.VITE_CHAT_ENDPOINT || ''

const load = () => { try { const v = JSON.parse(sessionStorage.getItem(STORE)); return Array.isArray(v) ? v : [] } catch { return [] } }
const save = (m) => { try { sessionStorage.setItem(STORE, JSON.stringify(m.filter((x) => !x.pending))) } catch { /* storage unavailable */ } }

/** Minimal, safe rendering of the reply format the assistant uses: paragraphs, "- " bullets, **bold**. */
function Rich({ text }) {
  const inline = (s, k) => s.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4 ? <strong key={`${k}-${i}`} className="font-semibold text-bone">{part.slice(2, -2)}</strong> : part)
  const blocks = []
  let list = null
  text.split('\n').forEach((raw, i) => {
    const line = raw.trimEnd()
    const bullet = line.match(/^\s*[-•*]\s+(.*)$/)
    if (bullet) { (list ||= []).push(<li key={i}>{inline(bullet[1], i)}</li>); return }
    if (list) { blocks.push(<ul key={`u${i}`} className="my-1.5 list-disc space-y-1 pl-5 marker:text-gold">{list}</ul>); list = null }
    if (line.trim()) blocks.push(<p key={i}>{inline(line, i)}</p>)
  })
  if (list) blocks.push(<ul key="u-end" className="my-1.5 list-disc space-y-1 pl-5 marker:text-gold">{list}</ul>)
  return <div className="space-y-2">{blocks}</div>
}

function Typing() {
  return (
    <span className="inline-flex items-center gap-1 py-1" aria-label="Assistant is typing">
      {[0, 1, 2].map((i) => <span key={i} className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold/80" style={{ animationDelay: `${i * 0.18}s` }} />)}
    </span>
  )
}

export default function ChatWidget({ ready = true }) {
  const connected = !!ENDPOINT
  const enabled = connected || showPlaceholders
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState(load)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const launcherRef = useRef(null)
  const inputRef = useRef(null)
  const listRef = useRef(null)
  const abortRef = useRef(null)

  useEffect(() => save(messages), [messages])
  useEffect(() => { if (!input && inputRef.current) inputRef.current.style.height = 'auto' }, [input])
  useEffect(() => () => abortRef.current?.abort(), [])

  // keep the newest message in view
  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, open])

  // focus handling, Escape to close, and no page scroll behind the full-screen phone sheet
  useEffect(() => {
    if (!open) return
    const phone = window.matchMedia('(max-width: 639.98px)').matches
    const t = setTimeout(() => inputRef.current?.focus({ preventScroll: true }), 60)
    const onKey = (e) => { if (e.key === 'Escape') { setOpen(false); launcherRef.current?.focus() } }
    window.addEventListener('keydown', onKey)
    if (phone) { window.__lenis?.stop(); document.documentElement.style.overflow = 'hidden' }
    return () => {
      clearTimeout(t); window.removeEventListener('keydown', onKey)
      if (phone) { window.__lenis?.start(); document.documentElement.style.overflow = '' }
    }
  }, [open])

  const send = useCallback(async (textArg, base = messages) => {
    const text = (textArg ?? input).trim()
    if (!text || busy || !connected) return
    if (textArg === undefined) setInput('')
    const history = [...base.filter((m) => !m.error && !m.notice), { role: 'user', content: text }]
    setMessages([...history, { role: 'assistant', content: '', pending: true }])
    setBusy(true)
    const ctrl = new AbortController(); abortRef.current = ctrl
    let acc = ''
    const update = (patch) => setMessages((m) => [...m.slice(0, -1), { ...m[m.length - 1], ...patch }])
    try {
      const res = await streamReply(ENDPOINT, history.slice(-HISTORY).map(({ role, content }) => ({ role, content })), {
        signal: ctrl.signal,
        onDelta: (d) => { acc += d; update({ content: acc }) },
      })
      if (res.status === 'done' && acc.trim()) update({ content: acc, pending: false })
      else if (res.status === 'refusal') update({ content: 'I can’t help with that one here. For anything about your project, the inquiry form goes straight to Abdullah.', pending: false, notice: true, contact: true })
      else update({ content: res.message || 'Something went wrong. Please try again.', pending: false, error: true, retry: text })
    } catch (e) {
      if (e.name !== 'AbortError') update({ content: 'Something went wrong. Please try again.', pending: false, error: true, retry: text })
    } finally {
      setBusy(false); abortRef.current = null
    }
  }, [input, busy, connected, messages])

  // drop the failed reply and the question before it, then ask again
  const retry = (m) => { const i = messages.indexOf(m); send(m.retry, messages.slice(0, Math.max(0, i - 1))) }
  const reset = () => { abortRef.current?.abort(); setMessages([]); setBusy(false); inputRef.current?.focus() }
  // Close the panel (it would cover the form), then scroll once page scrolling is released.
  const goContact = (engagement) => {
    setOpen(false)
    setTimeout(() => openContact(engagement ? { engagement } : {}), 80)
  }

  if (!enabled) return null
  // stack above the floating WhatsApp button when that is enabled
  const pos = contact.whatsapp ? { launcher: 'bottom-[5.5rem] sm:bottom-[6.5rem]', panel: 'sm:bottom-[11.5rem]' } : { launcher: 'bottom-5 sm:bottom-6', panel: 'sm:bottom-24' }

  return (
    <>
      {/* Launcher */}
      <motion.button ref={launcherRef} type="button" onClick={() => setOpen((o) => !o)}
        initial={{ opacity: 0, scale: 0.6 }} animate={ready ? { opacity: 1, scale: 1 } : {}} transition={{ duration: 0.6, delay: 0.8, ease: [0.16, 1, 0.3, 1] }}
        aria-expanded={open} aria-controls="studio-chat" aria-label={open ? 'Close the assistant' : `Open the ${assistant.name.toLowerCase()}`}
        className={`focus-ring group fixed right-5 ${pos.launcher} z-[70] grid h-14 w-14 place-items-center rounded-full bg-gold text-black shadow-[0_12px_40px_-10px_rgba(255,194,4,.75)] transition-transform duration-300 hover:scale-105 sm:right-6 ${open ? 'max-sm:hidden' : ''}`}>
        <span aria-hidden="true" className="absolute inset-0 rounded-full ring-1 ring-black/10" />
        {!open && <span aria-hidden="true" className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-gold/30 [animation-duration:2.8s] [animation-iteration-count:3]" />}
        <Icon name={open ? 'close' : 'chat'} className="relative h-6 w-6" stroke={2} />
        {!open && (
          <span aria-hidden="true" className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-full border border-white/10 bg-coal-900/95 px-3.5 py-1.5 text-xs text-white/80 opacity-0 transition-all duration-300 group-hover:-translate-x-1 group-hover:opacity-100 sm:block">
            Ask about your project
          </span>
        )}
      </motion.button>

      {/* Panel */}
      <AnimatePresence>
        {open && (
          <motion.section id="studio-chat" role="dialog" aria-modal="false" aria-label={assistant.name}
            initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed inset-0 z-[80] flex flex-col overflow-hidden bg-[#070707] sm:inset-auto ${pos.panel} sm:right-6 sm:h-[min(640px,calc(100svh-8rem))] sm:w-[400px] sm:origin-bottom-right sm:rounded-[28px] sm:border sm:border-white/10 sm:bg-[#0a0a0a]/[0.97] sm:shadow-[0_40px_100px_-30px_rgba(0,0,0,.9),0_0_0_1px_rgba(255,194,4,.06),0_0_80px_-40px_rgba(255,194,4,.45)]`}>
            <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-gold/10 blur-3xl" />

            {/* Header */}
            <header className="relative flex items-center gap-3 border-b border-white/[0.07] px-5 pb-4 pt-[max(1rem,env(safe-area-inset-top))]">
              <span className="relative grid h-10 w-10 flex-none place-items-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#3a3a3a,#0b0b0b_70%)] ring-1 ring-gold/40">
                <Icon name="sparkle" className="h-4 w-4 text-gold" stroke={1.8} />
                <span className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#0a0a0a] ${connected ? 'bg-emerald-400' : 'bg-white/30'}`} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate font-display text-[15px] font-semibold tracking-tight">{assistant.name}</p>
                <p className="truncate text-xs text-white/45">{connected ? 'AI · answers from this site’s information' : 'Not connected yet'}</p>
              </div>
              {messages.length > 0 && (
                <button type="button" onClick={reset} aria-label="Start a new conversation" title="New conversation"
                  className="focus-ring grid h-9 w-9 place-items-center rounded-full text-white/50 transition hover:bg-white/[0.06] hover:text-white">
                  <Icon name="refresh" className="h-4 w-4" />
                </button>
              )}
              <button type="button" onClick={() => { setOpen(false); launcherRef.current?.focus() }} aria-label="Close the assistant"
                className="focus-ring grid h-9 w-9 place-items-center rounded-full text-white/60 transition hover:bg-white/[0.06] hover:text-white">
                <Icon name="close" className="h-4 w-4" />
              </button>
            </header>

            {/* Messages */}
            <div ref={listRef} data-lenis-prevent className="relative flex-1 space-y-4 overflow-y-auto overscroll-contain px-5 py-5 text-[14.5px] leading-relaxed" aria-live="polite" aria-busy={busy}>
              <div className="max-w-[88%] rounded-2xl rounded-tl-md border border-white/[0.07] bg-white/[0.035] px-4 py-3 text-white/80">{assistant.greeting}</div>

              {messages.length === 0 && (
                <button type="button" onClick={openProjectBuilder}
                  className="focus-ring group relative block w-full overflow-hidden rounded-2xl border border-gold/35 bg-[linear-gradient(135deg,rgba(255,194,4,.13),rgba(255,194,4,.02)_55%)] p-4 text-left transition hover:border-gold/70 hover:shadow-[0_14px_40px_-18px_rgba(255,194,4,.7)]">
                  <span aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gold/15 blur-2xl transition group-hover:bg-gold/25" />
                  <span className="relative flex items-start gap-3">
                    <span className="grid h-9 w-9 flex-none place-items-center rounded-xl bg-gold text-black"><Icon name="sparkle" className="h-4 w-4" stroke={2} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-1.5 font-display text-[15px] font-semibold tracking-tight text-white">{projectBuilder.title} <Icon name="arrow" className="h-3.5 w-3.5 text-gold transition-transform group-hover:translate-x-0.5" /></span>
                      <span className="mt-1 block text-[13px] leading-snug text-white/60">{projectBuilder.intro}</span>
                    </span>
                  </span>
                </button>
              )}

              {!connected && (
                <div className="rounded-2xl border border-gold/25 bg-gold/[0.06] px-4 py-3 text-sm text-white/75" role="note">
                  The AI assistant isn’t connected yet, so it can’t answer questions on this build. Please use the inquiry form — it goes straight to Abdullah.
                  <button type="button" onClick={() => goContact()} className="focus-ring mt-3 flex items-center gap-2 font-medium text-gold hover:underline">Open the inquiry form <Icon name="arrow" className="h-4 w-4" /></button>
                </div>
              )}

              {messages.map((m, i) => {
                if (m.role === 'user') return (
                  <div key={i} className="ml-auto max-w-[85%] whitespace-pre-wrap break-words rounded-2xl rounded-tr-md bg-gold px-4 py-2.5 text-black">{m.content}</div>
                )
                const { body, contact: cta, builder } = m.error || m.notice ? { body: m.content, contact: m.contact ? {} : null } : parseReply(m.content)
                return (
                  <div key={i} className="max-w-[92%]">
                    <div className={`break-words rounded-2xl rounded-tl-md border px-4 py-3 ${m.error ? 'border-red-400/25 bg-red-500/[0.06] text-white/80' : 'border-white/[0.07] bg-white/[0.035] text-white/85'}`}>
                      {m.pending && !body ? <Typing /> : <Rich text={body} />}
                      {m.error && m.retry && !busy && (
                        <button type="button" onClick={() => retry(m)} className="focus-ring mt-2 text-sm font-medium text-gold hover:underline">Try again</button>
                      )}
                    </div>
                    {builder && !m.pending && (
                      <button type="button" onClick={openProjectBuilder}
                        className="focus-ring mt-2 inline-flex items-center gap-2 rounded-full bg-gold px-4 py-2 text-sm font-semibold text-black shadow-[0_8px_24px_-10px_rgba(255,194,4,.8)] transition hover:brightness-105">
                        <Icon name="sparkle" className="h-4 w-4" stroke={2} /> Build your custom project <Icon name="arrow" className="h-4 w-4" />
                      </button>
                    )}
                    {cta && !m.pending && (
                      <button type="button" onClick={() => goContact(cta.engagement)}
                        className="focus-ring mt-2 inline-flex items-center gap-2 rounded-full bg-gold px-4 py-2 text-sm font-semibold text-black shadow-[0_8px_24px_-10px_rgba(255,194,4,.8)] transition hover:brightness-105">
                        {cta.engagement ? `Continue: ${cta.engagement}` : 'Open the inquiry form'} <Icon name="arrow" className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                )
              })}

              {connected && messages.length === 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {assistant.suggestions.map((s) => (
                    <button key={s} type="button" onClick={() => send(s)}
                      className="focus-ring rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-2 text-left text-[13px] text-white/75 transition hover:border-gold/50 hover:text-white">{s}</button>
                  ))}
                </div>
              )}
            </div>

            {/* Composer */}
            <form onSubmit={(e) => { e.preventDefault(); send() }} className="relative border-t border-white/[0.07] px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
              {messages.length > 0 && (
                <button type="button" onClick={openProjectBuilder}
                  className="focus-ring mb-2.5 flex w-full items-center gap-2 rounded-xl border border-gold/25 bg-gold/[0.05] px-3 py-2 text-left text-[13px] text-white/75 transition hover:border-gold/60 hover:text-white">
                  <Icon name="sparkle" className="h-3.5 w-3.5 flex-none text-gold" stroke={2} />
                  <span className="flex-1 truncate">{projectBuilder.title}</span>
                  <Icon name="arrow" className="h-3.5 w-3.5 flex-none text-gold" />
                </button>
              )}
              <div className="flex items-end gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-1.5 pl-4 transition focus-within:border-gold/60">
                <label htmlFor="studio-chat-input" className="sr-only">Message</label>
                <textarea id="studio-chat-input" ref={inputRef} rows={1} value={input} maxLength={1500} disabled={!connected}
                  onChange={(e) => { setInput(e.target.value); e.target.style.height = 'auto'; e.target.style.height = `${Math.min(e.target.scrollHeight, 120)}px` }}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); send() } }}
                  placeholder={connected ? 'Ask about services, pricing, process…' : 'Assistant not connected'}
                  className="max-h-[120px] min-h-[40px] flex-1 resize-none bg-transparent py-2.5 text-[15px] text-white outline-none placeholder:text-white/35 disabled:cursor-not-allowed" />
                <button type="submit" disabled={!connected || busy || !input.trim()} aria-label="Send message"
                  className="focus-ring grid h-10 w-10 flex-none place-items-center rounded-xl bg-gold text-black transition enabled:hover:brightness-105 disabled:opacity-35">
                  <Icon name="send" className="h-4 w-4" stroke={2.2} />
                </button>
              </div>
              <p className="mt-2 px-1 text-[11px] leading-snug text-white/35">AI replies can be imperfect — Abdullah confirms scope and pricing personally.</p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  )
}
