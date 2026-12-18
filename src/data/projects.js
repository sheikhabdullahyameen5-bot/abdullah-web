/**
 * PORTFOLIO
 * ------------------------------------------------------------------
 * Categories appear as tabs in this exact order.
 *
 * HOW TO ADD A REAL VIDEO (replace a placeholder)
 * 1. Put the files in public/media/portfolio/  (see public/media/README.md):
 *      my-project.jpg           thumbnail  — 1280×720 (16:9) or 1080×1920 (9:16 Reels), WebP/JPG < 250 KB
 *      my-project-preview.mp4   optional hover loop — muted, 3–6 s, < 2 MB
 *      my-project.mp4           full video — or use a YouTube / Vimeo link instead (recommended for long videos)
 * 2. Edit the matching entry below:
 *      title, description, poster, preview, video
 *    and DELETE the line `placeholder: true`.
 * 3. Keep `client: ''` unless you have permission to name the client.
 *
 * Fields
 *  id          unique string
 *  title       project title (neutral wording if the client is confidential)
 *  category    one of `categories` below
 *  paths       ['saas'] and/or ['performance'] — also shows it in the "Who it's for" section
 *  client      only with permission, else ''
 *  year        '2025'
 *  description one or two sentences
 *  delivered   optional — ['60s explainer', '3 cutdowns']
 *  poster      './media/portfolio/my-project.jpg'
 *  alt         optional thumbnail description for screen readers / SEO (defaults to the title)
 *  preview     './media/portfolio/my-project-preview.mp4'
 *  video       './media/portfolio/my-project.mp4'  or  'https://youtu.be/…'  or  'https://vimeo.com/…'
 *  aspect      'wide' (16:9) | 'tall' (9:16) | 'square' (1:1)
 *  featured    true → shown in the large scattered showcase at the top of the Work section
 *  placeholder true until real media is added (shows the "Coming soon" label)
 */

export const categories = ['SaaS', 'UGC & Ads', 'Talking-Head', 'Documentary', 'Long-Form', 'Reels', 'Intros / Outros', 'Music & Social']

// Short line shown above each category's grid.
export const categoryIntros = {
  SaaS: 'Product demos, feature explainers and launch videos for software teams.',
  'UGC & Ads': 'UGC, direct-response and e-commerce ad creatives — hook first, built for testing.',
  'Talking-Head': 'Founder, expert and creator talking-head videos — clean cuts, captions and pacing that hold attention.',
  Documentary: 'Story-driven edits built from interviews, b-roll and archive footage.',
  'Long-Form': 'YouTube videos, webinars and podcasts edited for watch time.',
  Reels: 'Vertical short-form for Reels, TikTok and Shorts — hooks first, captions on.',
  'Intros / Outros': 'Branded openers, end cards and channel idents.',
  'Music & Social': 'Music visuals, lyric edits and social-first creative.',
}

export const projects = [
  // SaaS
  {
    id: 'saas-1', title: 'SaaS Launch Promo', category: 'SaaS', paths: ['saas'], client: '', year: '',
    description: 'A motion-graphics launch promo for a content growth platform: a search-bar hook, animated dashboard UI, live view counters and kinetic typography into a logo reveal.',
    delivered: ['25s launch video', 'UI animation'],
    poster: './media/portfolio/saas-launch-promo.webp', alt: 'Glowing video card beside an animated chart climbing to 9,762 views',
    preview: './media/portfolio/saas-launch-promo-preview.mp4', video: './media/portfolio/saas-launch-promo.mp4',
    aspect: 'wide', featured: true,
  },
  {
    id: 'saas-2', title: 'AI Platform Explainer', category: 'SaaS', paths: ['saas'], client: '', year: '',
    description: 'A motion-graphics explainer for an AI and blockchain platform: kinetic typography, floating UI cards and a product walkthrough that turn a complex idea into a clear 90-second story.',
    delivered: ['87s explainer', 'Motion graphics & UI animation'],
    poster: './media/portfolio/saas-ai-platform-explainer.webp', alt: 'Floating interface cards with the headline "Built for this future"',
    preview: './media/portfolio/saas-ai-platform-explainer-preview.mp4', video: './media/portfolio/saas-ai-platform-explainer.mp4',
    aspect: 'wide',
  },
  {
    id: 'saas-3', title: 'SaaS Motion Showreel', category: 'SaaS', paths: ['saas'], client: '', year: '',
    description: 'Four SaaS and AI product videos in one fast-paced collage: interface animation, product walkthroughs, data visuals and brand reveals.',
    delivered: ['15s showreel', 'UI & product animation'],
    poster: './media/portfolio/saas-motion-showreel.webp', alt: 'Four-panel collage of SaaS motion graphics: a countdown timer, integration cards, a search bar and the words "Creativity meets"',
    preview: './media/portfolio/saas-motion-showreel-preview.mp4', video: './media/portfolio/saas-motion-showreel.mp4',
    aspect: 'wide',
  },

  // UGC & Ads (vertical)
  {
    id: 'ugc-1', title: 'Luxury Real Estate Ad', category: 'UGC & Ads', paths: ['performance'], client: '', year: '',
    description: 'A talking-head ad for a real estate agent: a price hook in the first second, animated captions, story cutaways and a clear call to action.',
    delivered: ['37s vertical ad', 'Animated captions'],
    poster: './media/portfolio/ugc-real-estate-ad.webp', alt: 'Real estate agent speaking to camera with the yellow caption "How we could trust you"',
    preview: './media/portfolio/ugc-real-estate-ad-preview.mp4', video: './media/portfolio/ugc-real-estate-ad.mp4',
    aspect: 'tall', featured: true,
  },
  {
    id: 'ugc-2', title: 'Smart Home Lighting Ad', category: 'UGC & Ads', paths: ['performance'], client: '', year: '',
    description: 'A product ad for one-inch recessed lights: a social-post hook, presenter footage and clean motion graphics that explain the product in under 20 seconds.',
    delivered: ['18s vertical ad', 'Motion graphics'],
    poster: './media/portfolio/ugc-recessed-lights-ad.webp', alt: 'Presenter in a modern kitchen with a social-post hook about one-inch recessed lights',
    preview: './media/portfolio/ugc-recessed-lights-ad-preview.mp4', video: './media/portfolio/ugc-recessed-lights-ad.mp4',
    aspect: 'tall',
  },
  {
    id: 'ugc-3', title: 'Google Ads Agency Ad', category: 'UGC & Ads', paths: ['performance'], client: '', year: '',
    description: 'A voiceover ad for a Google Ads audit offer: animated icons, kinetic captions and stage footage that build to a clear free-audit call to action.',
    delivered: ['23s vertical ad', 'Voiceover & motion graphics'],
    poster: './media/portfolio/ugc-google-ads-ad.webp', alt: 'Speaker on stage with the caption "We find the leak live on screen"',
    preview: './media/portfolio/ugc-google-ads-ad-preview.mp4', video: './media/portfolio/ugc-google-ads-ad.mp4',
    aspect: 'tall',
  },

  // Talking-Head
  {
    id: 'th-1', title: 'TikTok Shop Creator Video', category: 'Talking-Head', paths: [], client: '', year: '',
    description: 'A creator talking-head video shot at night: punchy cuts, red kinetic captions, animated icons and a dashboard insert that keep a one-minute pitch moving.',
    delivered: ['58s talking-head', 'Motion graphics & captions'],
    poster: './media/portfolio/th-tiktok-shop-creator.webp', alt: 'Creator speaking outdoors at night with the caption "They\'re told to grow an audience"',
    preview: './media/portfolio/th-tiktok-shop-creator-preview.mp4', video: './media/portfolio/th-tiktok-shop-creator.mp4',
    aspect: 'wide', featured: true,
  },
  {
    id: 'th-2', title: 'AI Engineering Explainer', category: 'Talking-Head', paths: [], client: '', year: '',
    description: 'A vertical expert explainer: the presenter on camera with purple motion graphics above, breaking a technical topic into clear, numbered steps.',
    delivered: ['99s vertical explainer', 'Motion graphics & captions'],
    poster: './media/portfolio/th-ai-engineering-explainer.webp', alt: 'Presenter below an animated graphic reading "Automating manual work"',
    preview: './media/portfolio/th-ai-engineering-explainer-preview.mp4', video: './media/portfolio/th-ai-engineering-explainer.mp4',
    aspect: 'tall',
  },

  // Documentary
  { id: 'doc-1', title: 'Short documentary', category: 'Documentary', paths: [], client: '', year: '', description: '', aspect: 'wide', featured: true, placeholder: true },
  { id: 'doc-2', title: 'Brand story', category: 'Documentary', paths: [], client: '', year: '', description: '', aspect: 'wide', placeholder: true },

  // Long-Form
  { id: 'long-1', title: 'YouTube long-form edit', category: 'Long-Form', paths: [], client: '', year: '', description: '', aspect: 'wide', featured: true, placeholder: true },
  { id: 'long-2', title: 'Podcast / webinar edit', category: 'Long-Form', paths: [], client: '', year: '', description: '', aspect: 'wide', placeholder: true },

  // Reels (vertical)
  { id: 'reel-1', title: 'Instagram Reel', category: 'Reels', paths: ['performance'], client: '', year: '', description: '', aspect: 'tall', featured: true, placeholder: true },
  { id: 'reel-2', title: 'TikTok edit', category: 'Reels', paths: ['performance'], client: '', year: '', description: '', aspect: 'tall', placeholder: true },
  { id: 'reel-3', title: 'YouTube Short', category: 'Reels', paths: ['performance'], client: '', year: '', description: '', aspect: 'tall', placeholder: true },

  // Intros / Outros
  { id: 'intro-1', title: 'Channel intro', category: 'Intros / Outros', paths: [], client: '', year: '', description: '', aspect: 'wide', featured: true, placeholder: true },
  { id: 'intro-2', title: 'Branded end card', category: 'Intros / Outros', paths: [], client: '', year: '', description: '', aspect: 'wide', placeholder: true },

  // Music & Social
  { id: 'music-1', title: 'Music visual', category: 'Music & Social', paths: ['performance'], client: '', year: '', description: '', aspect: 'square', featured: true, placeholder: true },
  { id: 'music-2', title: 'Social-first edit', category: 'Music & Social', paths: [], client: '', year: '', description: '', aspect: 'square', placeholder: true },
]
