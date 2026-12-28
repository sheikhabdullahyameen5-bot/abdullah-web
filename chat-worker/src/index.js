/**
 * Chat backend for the website's AI assistant (Cloudflare Worker, Google Gemini).
 *
 * POST /chat   { messages: [{ role: 'user' | 'assistant', content: string }, ...] }
 *   -> text/event-stream of JSON lines: {t:'delta',text} … then {t:'done'} | {t:'refusal'} | {t:'error',message}
 * GET  /health -> { ok, configured, model, inquiries }
 * POST /inquiry, /admin/inquiries… -> Custom Project Builder submissions and the private dashboard (see inquiry.js)
 * /pay/*, /admin/payments…        -> online checkout (PayPal) and its private dashboard (see payments/)
 *
 * The Gemini API key lives only here, as an encrypted Worker secret (GEMINI_API_KEY).
 * Requests are accepted only from ALLOWED_ORIGINS, size-limited, and rate-limited
 * per visitor IP (CHAT_LIMITER binding, see wrangler.toml).
 *
 * Free tier only: both models below are free-tier models. If the main model's free
 * quota is used up (HTTP 429) or it is overloaded (5xx) before any text was sent, the
 * reply comes from the fallback model — also a free-tier model. There is no paid fallback.
 */
import { ApiError, GoogleGenAI, ThinkingLevel } from '@google/genai'
import { buildSystemPrompt } from './knowledge.js'
import { handleAdmin, handleInquiry } from './inquiry.js'
import { handlePayments, paymentsCron } from './payments/index.js'
import { handlePaymentsAdmin } from './payments/admin.js'
import { paypal } from './payments/providers/paypal.js'

const SYSTEM = buildSystemPrompt()
const MAX_MESSAGES = 24
const MAX_CHARS_PER_MESSAGE = 2000
const MAX_TOTAL_CHARS = 16000

const json = (body, status, headers) => new Response(JSON.stringify(body), { status, headers: { ...headers, 'Content-Type': 'application/json' } })

function corsHeaders(request, env) {
  const origin = request.headers.get('Origin') || ''
  const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean)
  const ok = allowed.includes(origin)
  return {
    ok,
    headers: ok
      ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, GET, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' }
      : { Vary: 'Origin' },
  }
}

function validate(body) {
  const msgs = body && Array.isArray(body.messages) ? body.messages : null
  if (!msgs || !msgs.length) return 'No messages.'
  if (msgs.length > MAX_MESSAGES) return 'This conversation is too long — please start a new one.'
  let total = 0
  for (const m of msgs) {
    if (!m || (m.role !== 'user' && m.role !== 'assistant') || typeof m.content !== 'string' || !m.content.trim()) return 'Invalid message.'
    if (m.content.length > MAX_CHARS_PER_MESSAGE) return 'That message is too long.'
    total += m.content.length
  }
  if (total > MAX_TOTAL_CHARS) return 'This conversation is too long — please start a new one.'
  if (msgs[0].role !== 'user' || msgs[msgs.length - 1].role !== 'user') return 'Invalid conversation.'
  return null
}

const LEVELS = { minimal: ThinkingLevel.MINIMAL, low: ThinkingLevel.LOW, medium: ThinkingLevel.MEDIUM, high: ThinkingLevel.HIGH }

export default {
  // Hourly (wrangler.toml [triggers]): settle unfinished checkouts and retry payment emails.
  async scheduled(controller, env, ctx) {
    ctx.waitUntil(paymentsCron(env, ctx, env.PAY_WORKER_URL || ''))
  },

  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    const cors = corsHeaders(request, env)
    const model = env.GEMINI_MODEL || 'gemini-3.5-flash-lite'
    const fallbackModel = env.GEMINI_FALLBACK_MODEL || ''

    if (request.method === 'OPTIONS') return new Response(null, { status: cors.ok ? 204 : 403, headers: cors.headers })
    if (url.pathname.startsWith('/pay/')) return handlePayments(request, env, ctx)
    if (url.pathname === '/health') return json({ ok: true, configured: !!env.GEMINI_API_KEY, model, inquiries: !!env.INQUIRIES, payments: paypal.configured(env) ? paypal.mode(env) : false }, 200, cors.headers)
    if (url.pathname === '/inquiry' && request.method === 'POST') return handleInquiry(request, env, ctx, cors)
    if (url.pathname === '/admin/payments' || url.pathname.startsWith('/admin/payments/')) return handlePaymentsAdmin(request, env, paypal.mode(env))
    if (url.pathname === '/admin' || url.pathname.startsWith('/admin/')) return handleAdmin(request, env)
    if (url.pathname !== '/chat' || request.method !== 'POST') return json({ error: 'Not found' }, 404, cors.headers)
    if (!cors.ok) return json({ error: 'Origin not allowed' }, 403, cors.headers)
    if (!env.GEMINI_API_KEY) return json({ error: 'The assistant is not configured yet.' }, 503, cors.headers)

    if (env.CHAT_LIMITER) {
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown'
      const { success } = await env.CHAT_LIMITER.limit({ key: ip })
      if (!success) return json({ error: 'You’re sending messages quickly — please wait a moment and try again.' }, 429, cors.headers)
    }

    let body
    try { body = await request.json() } catch { return json({ error: 'Invalid request.' }, 400, cors.headers) }
    const problem = validate(body)
    if (problem) return json({ error: problem }, 400, cors.headers)

    // No same-model retries (the SDK default is five attempts with up to 60 s backoff):
    // after 12 s or an error, the fallback model answers instead.
    const httpOptions = { timeout: 12000, retryOptions: { attempts: 1 }, ...(env.GEMINI_BASE_URL ? { baseUrl: env.GEMINI_BASE_URL } : {}) }
    const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY, httpOptions })
    const contents = body.messages.map((m) => ({ role: m.role === 'assistant' ? 'model' : 'user', parts: [{ text: m.content.trim() }] }))
    const config = {
      systemInstruction: SYSTEM,
      maxOutputTokens: 2048,
      thinkingConfig: { thinkingLevel: LEVELS[env.GEMINI_THINKING] || ThinkingLevel.LOW }, // quick, conversational replies
    }

    const { readable, writable } = new TransformStream()
    const writer = writable.getWriter()
    const enc = new TextEncoder()
    const send = (obj) => writer.write(enc.encode(`data: ${JSON.stringify(obj)}\n\n`))

    const run = (async () => {
      let sentText = false
      let usedModel = model
      const attempt = async (name) => {
        const stream = await ai.models.generateContentStream({ model: name, contents, config })
        let blocked = false
        for await (const chunk of stream) {
          if (chunk.promptFeedback?.blockReason) blocked = true
          const cand = chunk.candidates?.[0]
          if (cand?.finishReason === 'SAFETY' || cand?.finishReason === 'PROHIBITED_CONTENT' || cand?.finishReason === 'BLOCKLIST') blocked = true
          const text = (cand?.content?.parts || []).filter((p) => p.text && !p.thought).map((p) => p.text).join('')
          if (text) { sentText = true; await send({ t: 'delta', text }) }
        }
        return blocked
      }
      try {
        let blocked
        try {
          blocked = await attempt(model)
        } catch (err) {
          // Main model's free quota used up (429) or overloaded (5xx): answer with the free fallback model.
          // A timeout (no reply within the limit) counts the same.
          const retryable = err instanceof ApiError ? [429, 500, 503, 504].includes(err.status) : true
          if (fallbackModel && !sentText && retryable) { usedModel = fallbackModel; blocked = await attempt(fallbackModel) }
          else throw err
        }
        await send({ t: blocked ? 'refusal' : sentText ? 'done' : 'error', model: usedModel, ...(sentText || blocked ? {} : { message: 'The assistant didn’t return an answer. Please try again.' }) })
      } catch (err) {
        let message = 'The assistant is unavailable right now. Please use the inquiry form instead.'
        let code = 0
        if (err instanceof ApiError) {
          code = err.status
          if (err.status === 429) message = 'The assistant is busy right now — please try again in a minute.'
          console.error(`Gemini API error ${err.status}`) // status only: never log request bodies or keys
        } else console.error('Chat stream failed:', err?.name || 'unknown error')
        await send({ t: 'error', message, code }).catch(() => {}) // code: upstream HTTP status only, for diagnostics
      } finally {
        await writer.close().catch(() => {})
      }
    })()
    ctx.waitUntil(run)

    return new Response(readable, {
      headers: { ...cors.headers, 'Content-Type': 'text/event-stream; charset=utf-8', 'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no' },
    })
  },
}
