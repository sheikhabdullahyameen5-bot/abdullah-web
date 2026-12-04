/**
 * Chat backend for the website's AI assistant (Cloudflare Worker).
 *
 * POST /chat   { messages: [{ role: 'user' | 'assistant', content: string }, ...] }
 *   -> text/event-stream of JSON lines: {t:'delta',text} … then {t:'done'} | {t:'refusal'} | {t:'error',message}
 * GET  /health -> { ok, configured }
 *
 * The Anthropic API key lives only here, as a Worker secret (ANTHROPIC_API_KEY).
 * Requests are accepted only from ALLOWED_ORIGINS, size-limited, and rate-limited
 * per visitor IP when the CHAT_LIMITER binding is configured (see wrangler.toml).
 */
import Anthropic from '@anthropic-ai/sdk'
import { buildSystemPrompt } from './knowledge.js'

const SYSTEM = buildSystemPrompt()
const MAX_MESSAGES = 24
const MAX_CHARS_PER_MESSAGE = 2000
const MAX_TOTAL_CHARS = 16000
// Models that accept server-side refusal fallbacks (`fallbacks: "default"`).
const FALLBACK_MODELS = new Set(['claude-opus-5-5', 'claude-sonnet-5-5', 'claude-fable-5-2', 'claude-fable-5-1'])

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

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url)
    const cors = corsHeaders(request, env)

    if (request.method === 'OPTIONS') return new Response(null, { status: cors.ok ? 204 : 403, headers: cors.headers })
    if (url.pathname === '/health') return json({ ok: true, configured: !!env.ANTHROPIC_API_KEY }, 200, cors.headers)
    if (url.pathname !== '/chat' || request.method !== 'POST') return json({ error: 'Not found' }, 404, cors.headers)
    if (!cors.ok) return json({ error: 'Origin not allowed' }, 403, cors.headers)
    if (!env.ANTHROPIC_API_KEY) return json({ error: 'The assistant is not configured yet.' }, 503, cors.headers)

    if (env.CHAT_LIMITER) {
      const ip = request.headers.get('CF-Connecting-IP') || 'unknown'
      const { success } = await env.CHAT_LIMITER.limit({ key: ip })
      if (!success) return json({ error: 'You’re sending messages quickly — please wait a moment and try again.' }, 429, cors.headers)
    }

    let body
    try { body = await request.json() } catch { return json({ error: 'Invalid request.' }, 400, cors.headers) }
    const problem = validate(body)
    if (problem) return json({ error: problem }, 400, cors.headers)

    const model = env.CHAT_MODEL || 'claude-opus-5-5'
    const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, ...(env.ANTHROPIC_BASE_URL ? { baseURL: env.ANTHROPIC_BASE_URL } : {}) })
    const params = {
      model,
      max_tokens: 2048,
      output_config: { effort: env.CHAT_EFFORT || 'low' }, // conversational answers; raise if replies feel shallow
      system: [{ type: 'text', text: SYSTEM, cache_control: { type: 'ephemeral' } }],
      messages: body.messages.map((m) => ({ role: m.role, content: m.content.trim() })),
    }
    // Opt into server-side refusal fallbacks where the model supports them.
    if (FALLBACK_MODELS.has(model)) Object.assign(params, { betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' })

    const { readable, writable } = new TransformStream()
    const writer = writable.getWriter()
    const enc = new TextEncoder()
    const send = (obj) => writer.write(enc.encode(`data: ${JSON.stringify(obj)}\n\n`))

    const run = (async () => {
      try {
        const stream = client.beta.messages.stream(params)
        for await (const event of stream) {
          // A mid-stream fallback continues the same answer on the fallback model, so text simply keeps flowing.
          if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') await send({ t: 'delta', text: event.delta.text })
        }
        const final = await stream.finalMessage()
        await send({ t: final.stop_reason === 'refusal' ? 'refusal' : 'done' })
      } catch (err) {
        let message = 'The assistant is unavailable right now. Please use the inquiry form instead.'
        if (err instanceof Anthropic.RateLimitError) message = 'The assistant is busy right now — please try again in a minute.'
        else if (err instanceof Anthropic.AuthenticationError) console.error('Anthropic authentication failed — check the ANTHROPIC_API_KEY secret')
        else if (err instanceof Anthropic.APIError) console.error(`Anthropic API error ${err.status}: ${err.message}`)
        else console.error('Chat stream failed:', err)
        await send({ t: 'error', message }).catch(() => {})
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
