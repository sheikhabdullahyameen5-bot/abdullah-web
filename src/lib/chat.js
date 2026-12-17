import { contactForm } from '../data/contactForm.js'

const CONTACT_OPTIONS = contactForm.engagements

/**
 * Streams one assistant reply from the chat backend (chat-worker/).
 * onDelta(text) is called for each chunk. Resolves to { status } where status is
 * 'done' | 'refusal' | 'error' (with message). Abortable via signal.
 */
export async function streamReply(endpoint, messages, { onDelta, signal }) {
  let res
  try {
    res = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages }), signal })
  } catch (e) {
    if (e.name === 'AbortError') throw e
    return { status: 'error', message: 'I couldn’t reach the assistant. Check your connection and try again.' }
  }
  if (!res.ok || !res.body) {
    let message = 'The assistant is unavailable right now. Please use the inquiry form instead.'
    try { const j = await res.json(); if (j?.error) message = j.error } catch { /* keep default */ }
    return { status: 'error', message }
  }
  const reader = res.body.getReader()
  const dec = new TextDecoder()
  let buf = '', status = null, message
  while (true) {
    const { value, done } = await reader.read()
    if (done) break
    buf += dec.decode(value, { stream: true })
    let i
    while ((i = buf.indexOf('\n\n')) >= 0) {
      const line = buf.slice(0, i).trim(); buf = buf.slice(i + 2)
      if (!line.startsWith('data:')) continue
      let ev
      try { ev = JSON.parse(line.slice(5)) } catch { continue }
      if (ev.t === 'delta') onDelta(ev.text)
      else if (ev.t === 'done' || ev.t === 'refusal') status = ev.t
      else if (ev.t === 'error') { status = 'error'; message = ev.message }
    }
  }
  return status ? { status, message } : { status: 'error', message: 'The reply was interrupted. Please try again.' }
}

/**
 * Split the model's optional final-line marker off a reply:
 * "[[builder]]" (open the Custom Project Builder) or "[[contact: Option]]" (open the inquiry form).
 */
export function parseReply(text) {
  const b = text.match(/\[\[\s*builder\s*\]\]\s*$/i)
  if (b) return { body: text.slice(0, b.index).trimEnd(), contact: null, builder: true }
  const m = text.match(/\[\[\s*contact\s*(?::\s*([^\]]*?))?\s*\]\]\s*$/i)
  if (!m) return { body: text.replace(/\[\[[^\]]*$/, '').trimEnd(), contact: null } // hide a marker still streaming in
  const option = m[1] && CONTACT_OPTIONS.includes(m[1].trim()) ? m[1].trim() : undefined
  return { body: text.slice(0, m.index).trimEnd(), contact: { engagement: option } }
}
