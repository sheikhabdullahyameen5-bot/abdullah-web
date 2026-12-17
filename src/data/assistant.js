/**
 * AI ASSISTANT (chat widget, bottom-right)
 * ------------------------------------------------------------------
 * The assistant answers from the same content files the website uses
 * (services, pricing, process, FAQ, about…), so editing those keeps it in sync.
 *
 * It needs a small backend that holds your AI API key — see chat-worker/README.md.
 * Until `endpoint` is set, the chat button is hidden on the live site
 * (review/dev builds show it with a "not connected" notice).
 */
export const assistant = {
  // Public URL of your deployed chat backend (not a secret), e.g.
  // 'https://abdullah-chat.your-account.workers.dev/chat'
  endpoint: 'https://abdullah-chat.abdullah-studio.workers.dev/chat',

  name: 'Studio assistant',
  greeting:
    'Hi — I’m Abdullah’s AI assistant. Ask me about services, pricing, the $500 Paid Pilot, or which plan fits your team.',
  suggestions: ['Which plan fits my team?', 'What does the $500 Paid Pilot include?', 'Do you edit UGC ads?', 'How does a project work?', 'Can I propose my own budget?'],

  /**
   * Only add things you genuinely offer. The assistant treats these as confirmed
   * and may recommend them; anything not listed here or on the site it will NOT
   * claim, and will refer to you instead.
   * e.g. 'Talking-head video editing', 'YouTube video editing', 'Podcast editing (video)'
   */
  extraServices: [
    'Talking-head video editing (founders, experts, creators)',
    'Documentary and brand-story editing',
    'Long-form editing: YouTube videos, podcasts and webinars',
    'Reels and short-form vertical video (Instagram Reels, TikTok, YouTube Shorts)',
    'Intros, outros and branded end cards',
    'Music visuals and social-first edits',
  ],

  // Other confirmed facts it may share, e.g. 'Typical turnaround for a short ad is 3–5 working days.'
  extraFacts: ['Payments are made via Payoneer or direct bank transfer; payment details are shared privately once a project is confirmed. There is no online card checkout.'],
}
