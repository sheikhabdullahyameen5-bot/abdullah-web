# AI assistant backend (Cloudflare Worker + Google Gemini)

Deployed: https://abdullah-chat.abdullah-studio.workers.dev (Worker `abdullah-chat`).
Model: `gemini-3.8-flash`, free-tier fallback `gemini-3.5-flash-lite`. Key: Worker secret `GEMINI_API_KEY`
(Cloudflare dashboard → Workers & Pages → abdullah-chat → Settings → Variables and Secrets).
The Anthropic notes below are historical; settings now live in wrangler.toml (`GEMINI_*`).

The chat widget on the website talks to this small backend. It exists so your
Anthropic API key never appears in the website's code: the key is stored as an
encrypted Cloudflare secret, and the browser only ever sees this Worker's URL.

What it does
- Answers with Claude (`claude-opus-5-5` by default), streaming the reply.
- Builds its knowledge from the website's own files in `src/data/` (services,
  pricing, process, FAQ, about, offers, form options). Change the site, redeploy
  the Worker, and the assistant changes with it. Hidden items (e.g. detailed
  retainer terms while `settings.showRetainerTerms` is false) stay hidden.
- Never invents clients, testimonials, prices or services; anything not on the
  site is referred to you via the inquiry form.
- Only accepts requests from the origins in `wrangler.toml` → `ALLOWED_ORIGINS`.
- Limits message size/length and rate-limits each visitor (12 messages / minute).

## What you need
1. **An Anthropic API key** — https://console.anthropic.com → *API Keys* → *Create key*.
   Add a payment method, and set a monthly spend limit under *Limits* (recommended).
2. **A free Cloudflare account** — https://dash.cloudflare.com/sign-up
3. **Node.js 18+** on your computer — https://nodejs.org

## Deploy (about 5 minutes)
From the repository folder on your computer:

```bash
cd chat-worker
npm install
npx wrangler login                      # opens the browser to authorise Cloudflare
npx wrangler secret put ANTHROPIC_API_KEY   # paste the key when asked (it is not shown)
npx wrangler deploy
```

`deploy` prints the Worker's address, e.g. `https://abdullah-chat.your-name.workers.dev`.
Check it:

```bash
curl https://abdullah-chat.your-name.workers.dev/health
```

It should answer `{"ok":true,"configured":true}`.

## Connect the website
Open `src/data/assistant.js` and set the endpoint (add `/chat`):

```js
endpoint: 'https://abdullah-chat.your-name.workers.dev/chat',
```

Commit and merge to `main`. The chat button then appears on the live site.

## Settings (wrangler.toml)
| Setting | Default | Notes |
|---|---|---|
| `ALLOWED_ORIGINS` | GitHub Pages site + localhost | Add your custom domain here if you move the site, then `npx wrangler deploy`. |
| `CHAT_MODEL` | `claude-opus-5-5` | Most capable. `claude-sonnet-5-5` costs about half; `claude-haiku-5-5` is far cheaper and faster. |
| `CHAT_EFFORT` | `low` | Keeps replies quick. `medium` gives more considered answers at higher cost. |
| rate limit | 12 / minute / visitor | `[[ratelimits]]` block. |

**Approximate cost (Opus 5.5, $4 / $20 per million tokens):** each visitor message
sends the ~3,000-token studio brief plus the conversation so far and gets a short
reply — roughly $0.02–0.03 per message. 1,000 messages a month ≈ $20–30.
Your Anthropic spend limit caps the worst case.

## After editing the website's content
The assistant's knowledge is bundled when the Worker is deployed. After changing
prices, services or FAQs in `src/data/`, run `npx wrangler deploy` again.
Preview what the assistant knows with `npm run prompt`.

## Local testing
Create `chat-worker/.dev.vars` (git-ignored) with `ANTHROPIC_API_KEY=...`, then
`npm run dev` and build the site with
`VITE_CHAT_ENDPOINT=http://127.0.0.1:8787/chat npm run build && npm run preview`.

## Custom Project Builder submissions (`/inquiry`)
The website's **Build Your Custom Project** form (inside the chat panel) posts proposals to
`POST /inquiry` on this Worker. Each proposal is validated with the same rules the website
uses (`src/lib/projectRequest.js`), checked against `ALLOWED_ORIGINS`, rate-limited
(5 per minute per visitor), protected against double submission (a per-draft request id)
and a bot honeypot, then stored in Workers KV (`INQUIRIES` → namespace `abdullah-inquiries`).

A budget in a proposal is the client's offer — never an accepted price. The chatbot is told
the same: it never approves budgets, never promises acceptance and never confirms dates.

### Reading proposals — the private dashboard
`https://abdullah-chat.abdullah-studio.workers.dev/admin/inquiries`
- Sign in with any username and the `ADMIN_PASSWORD` Worker secret (dashboard → Workers & Pages →
  abdullah-chat → Settings → Variables and Secrets). Without that secret the dashboard does not exist (404).
- List: one row per proposal (reference, date, client, project, budget, status), counters and filters for
  All / Pending / Reviewed / Accepted / Rejected. Newest first.
- Proposal page (`/admin/inquiries/CP-…`): client name, email, WhatsApp, company, project type, categories,
  quantities, budget, timeline, description, references, website and requirements; status buttons with a
  history; Reply by email and WhatsApp buttons.
- Security: https only, 20 requests a minute per IP, constant-time password check, no caching or indexing,
  status changes accepted only from the dashboard itself. `?format=json` on the list returns raw data.
- Raw storage is also visible in Cloudflare → Storage & Databases → KV → `abdullah-inquiries`
  (`inq:` = proposals, `ref:` = lookups, `idem:` = duplicate protection).

### Optional email alert
Free with Resend (https://resend.com): create an API key, then add to the Worker:
`RESEND_API_KEY` (secret) and `NOTIFY_EMAIL` (your inbox; on Resend's free plan without a
verified domain this must be the email you signed up with). Each new proposal is then also
emailed to you with the client's address as reply-to. Storage never depends on the email.
