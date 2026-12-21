/**
 * PORTFOLIO
 * ------------------------------------------------------------------
 * Categories appear as tabs in this exact order.
 *
 * HOW TO ADD A REAL VIDEO (replace a placeholder)
 * 1. Put the files in public/media/portfolio/  (see public/media/README.md):
 *      my-project.jpg           thumbnail  — 1600×900 (16:9) or 900×1600 (9:16 Reels), WebP/JPG < 250 KB, a sharp frame from the video itself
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
 *  hls         optional full-quality stream — './media/stream/my-project/index.m3u8' or a multi-resolution master.m3u8 (HLS, ≤25 MB
 *              segments); `video` stays as the single-file fallback
 *  aspect      'wide' (16:9) | 'tall' (9:16) | 'square' (1:1)
 *  duration    optional running time shown on the thumbnail — '0:58'
 *  posterPos   optional crop focus when a card crops the thumbnail — '70% 50%' (CSS object-position)
 *  featured    true → shown in the large scattered showcase at the top of the Work section
 *  placeholder true until real media is added (shows the "Coming soon" label)
 */

export const categories = ['SaaS', 'UGC & Ads', 'VSL', 'Talking-Head', 'Documentary', 'Long-Form', 'Reels', 'Intros / Outros']

// Short line shown above each category's grid.
export const categoryIntros = {
  SaaS: 'Product demos, feature explainers and launch videos for software teams.',
  'UGC & Ads': 'UGC, direct-response and e-commerce ad creatives — hook first, built for testing.',
  VSL: 'Video sales letters — persuasive long-form edits with pacing, captions and on-screen proof that carry viewers to the offer.',
  'Talking-Head': 'Founder, expert and creator talking-head videos — clean cuts, captions and pacing that hold attention.',
  Documentary: 'Story-driven edits built from interviews, b-roll and archive footage.',
  'Long-Form': 'YouTube videos, webinars and podcasts edited for watch time.',
  Reels: 'Vertical short-form for Reels, TikTok and Shorts — hooks first, captions on.',
  'Intros / Outros': 'Branded openers, end cards and channel idents.',
}

export const projects = [
  // SaaS
  {
    id: 'saas-1', title: 'SaaS Launch Promo', category: 'SaaS', paths: ['saas'], client: '', year: '',
    description: 'A motion-graphics launch promo for a content growth platform: a search-bar hook, animated dashboard UI, live view counters and kinetic typography into a logo reveal.',
    delivered: ['25s launch video', 'UI animation'],
    poster: './media/portfolio/saas-launch-promo.webp', alt: 'Glowing video card beside an animated chart climbing past 8,000 views',
    preview: './media/portfolio/saas-launch-promo-preview.mp4', video: './media/portfolio/saas-launch-promo.mp4',
    duration: '0:25', posterPos: '72% 50%', aspect: 'wide', featured: true,
  },
  {
    id: 'saas-2', title: 'AI Platform Explainer', category: 'SaaS', paths: ['saas'], client: '', year: '',
    description: 'A motion-graphics explainer for an AI and blockchain platform: kinetic typography, floating UI cards and a product walkthrough that turn a complex idea into a clear 90-second story.',
    delivered: ['87s explainer', 'Motion graphics & UI animation'],
    poster: './media/portfolio/saas-ai-platform-explainer.webp', alt: 'Sculpted 3D brain beside the word "Computation"',
    preview: './media/portfolio/saas-ai-platform-explainer-preview.mp4', video: './media/portfolio/saas-ai-platform-explainer.mp4',
    duration: '1:27', posterPos: '80% 50%', aspect: 'wide',
  },
  {
    id: 'saas-3', title: 'SaaS Motion Showreel', category: 'SaaS', paths: ['saas'], client: '', year: '',
    description: 'Four SaaS and AI product videos in one fast-paced collage: interface animation, product walkthroughs, data visuals and brand reveals.',
    delivered: ['15s showreel', 'UI & product animation'],
    poster: './media/portfolio/saas-motion-showreel.webp', alt: 'Four-panel collage of SaaS motion graphics: floating documents, a drag-and-drop interface, glowing rings and a light trail',
    preview: './media/portfolio/saas-motion-showreel-preview.mp4', video: './media/portfolio/saas-motion-showreel.mp4',
    duration: '0:15', aspect: 'wide',
  },

  // UGC & Ads (vertical)
  {
    id: 'ugc-1', title: 'Luxury Real Estate Ad', category: 'UGC & Ads', paths: ['performance'], client: '', year: '',
    description: 'A talking-head ad for a real estate agent: a price hook in the first second, animated captions, story cutaways and a clear call to action.',
    delivered: ['37s vertical ad', 'Animated captions'],
    poster: './media/portfolio/ugc-real-estate-ad.webp', alt: 'Luxury kitchen with the caption "He wanted me to list his place"',
    preview: './media/portfolio/ugc-real-estate-ad-preview.mp4', video: './media/portfolio/ugc-real-estate-ad.mp4',
    duration: '0:37', aspect: 'tall', featured: true,
  },
  {
    id: 'ugc-2', title: 'Smart Home Lighting Ad', category: 'UGC & Ads', paths: ['performance'], client: '', year: '',
    description: 'A product ad for one-inch recessed lights: a social-post hook, presenter footage and clean motion graphics that explain the product in under 20 seconds.',
    delivered: ['18s vertical ad', 'Motion graphics'],
    poster: './media/portfolio/ugc-recessed-lights-ad.webp', alt: 'Presenter smiling at the camera in front of a lit bar shelf',
    preview: './media/portfolio/ugc-recessed-lights-ad-preview.mp4', video: './media/portfolio/ugc-recessed-lights-ad.mp4',
    duration: '0:18', posterPos: '50% 30%', aspect: 'tall',
  },
  {
    id: 'ugc-3', title: 'Google Ads Agency Ad', category: 'UGC & Ads', paths: ['performance'], client: '', year: '',
    description: 'A voiceover ad for a Google Ads audit offer: animated icons, kinetic captions and stage footage that build to a clear free-audit call to action.',
    delivered: ['23s vertical ad', 'Voiceover & motion graphics'],
    poster: './media/portfolio/ugc-google-ads-ad.webp', alt: 'Speaker on stage with the caption "We find the leak live on screen"',
    preview: './media/portfolio/ugc-google-ads-ad-preview.mp4', video: './media/portfolio/ugc-google-ads-ad.mp4',
    duration: '0:23', posterPos: '50% 30%', aspect: 'tall',
  },

  // VSL
  {
    id: 'vsl-1', title: 'AI vs Self-Driving Myths', category: 'VSL', paths: [], client: '', year: '',
    description: 'A 3-minute direct-to-camera edit that busts myths about AI and self-driving cars: animated news cutaways, kinetic captions, title cards and motion graphics that keep the argument moving.',
    delivered: ['3-min talking-head VSL', 'News cutaways & motion graphics'],
    poster: './media/portfolio/vsl-ai-self-driving-myths.webp', alt: 'Presenter at his desk under the title "Self-driving cars" with a blue script overlay',
    preview: './media/portfolio/vsl-ai-self-driving-myths-preview.mp4', video: './media/portfolio/vsl-ai-self-driving-myths.mp4',
    hls: './media/stream/vsl-ai-self-driving-myths/index.m3u8',
    duration: '2:52', aspect: 'wide',
  },
  {
    id: 'vsl-2', title: 'Real Estate Agent VSL', category: 'VSL', paths: [], client: '', year: '',
    description: 'A 36-second video sales letter for a real-estate agent: animated map call-outs, kinetic headline titles and atmospheric transitions that build trust in decades of local experience.',
    delivered: ['36s real-estate VSL', 'Animated maps & kinetic titles'],
    poster: './media/portfolio/vsl-real-estate-agent.webp', alt: 'Animated map of Vancouver with the title "For over 41 years"',
    preview: './media/portfolio/vsl-real-estate-agent-preview.mp4', video: './media/portfolio/vsl-real-estate-agent.mp4',
    duration: '0:36', aspect: 'wide',
  },

  // Talking-Head
  {
    id: 'th-1', title: 'TikTok Shop Creator Video', category: 'Talking-Head', paths: [], client: '', year: '',
    description: 'A creator talking-head video shot at night: punchy cuts, red kinetic captions, animated icons and a dashboard insert that keep a one-minute pitch moving.',
    delivered: ['58s talking-head', 'Motion graphics & captions'],
    poster: './media/portfolio/th-tiktok-shop-creator.webp', alt: 'Creator at night in front of a lit skyline with the red caption "What I see every day is?"',
    preview: './media/portfolio/th-tiktok-shop-creator-preview.mp4', video: './media/portfolio/th-tiktok-shop-creator.mp4',
    duration: '0:58', posterPos: '40% 50%', aspect: 'wide', featured: true,
  },
  {
    id: 'th-2', title: 'AI Engineering Explainer', category: 'Talking-Head', paths: [], client: '', year: '',
    description: 'A vertical expert explainer: the presenter on camera with purple motion graphics above, breaking a technical topic into clear, numbered steps.',
    delivered: ['99s vertical explainer', 'Motion graphics & captions'],
    poster: './media/portfolio/th-ai-engineering-explainer.webp', alt: 'Animated $150,000 salary chart under "Companies pay big money", above the presenter',
    preview: './media/portfolio/th-ai-engineering-explainer-preview.mp4', video: './media/portfolio/th-ai-engineering-explainer.mp4',
    duration: '1:39', aspect: 'tall',
  },
  {
    id: 'th-3', title: 'Entrepreneur Mindset Talk', category: 'Talking-Head', paths: [], client: '', year: '',
    description: 'A vertical creator talk on investing in experiences: teal kinetic captions, icon animations, lifestyle b-roll and graphic cards that keep a one-minute story moving.',
    delivered: ['58s vertical talking-head', 'Kinetic captions & b-roll'],
    poster: './media/portfolio/th-entrepreneur-mindset-talk.webp', alt: 'Creator on a terrace with the teal caption "You probably think" and an animated lightbulb',
    preview: './media/portfolio/th-entrepreneur-mindset-talk-preview.mp4', video: './media/portfolio/th-entrepreneur-mindset-talk.mp4',
    duration: '0:58', aspect: 'tall',
  },

  // Documentary
  {
    id: 'doc-1', title: 'What Is AI, Really?', category: 'Documentary', paths: [], client: '', year: '',
    description: 'A four-minute documentary-style explainer on how AI actually works: cinematic b-roll, glowing title cards and sound design woven around a direct-to-camera host.',
    delivered: ['4:16 documentary explainer', 'Cinematic b-roll & title design'],
    poster: './media/portfolio/doc-ai-documentary.webp', alt: 'Glowing blue android beside the neon title "A.I is not a brain"',
    preview: './media/portfolio/doc-ai-documentary-preview.mp4', video: './media/portfolio/doc-ai-documentary.mp4',
    hls: './media/stream/doc-ai-documentary/index.m3u8',
    duration: '4:16', aspect: 'wide', featured: true, posterPos: '100% 50%',
  },
  {
    id: 'doc-2', title: 'Building a 3D Empire', category: 'Documentary', paths: [], client: '', year: '',
    description: 'A fast-paced mini documentary on how a gym creator grew a multi-million-dollar energy drink brand: kinetic titles, 3D product shots and archive footage cut into a 20-second story.',
    delivered: ['20s brand-story documentary', 'Kinetic titles & 3D product shots'],
    poster: './media/portfolio/doc-building-a-3d-empire.webp', alt: 'Creator holding a teal energy drink can up to his face against a dark backdrop',
    preview: './media/portfolio/doc-building-a-3d-empire-preview.mp4', video: './media/portfolio/doc-building-a-3d-empire.mp4',
    hls: './media/stream/doc-building-a-3d-empire/master.m3u8',
    duration: '0:20', aspect: 'wide',
  },

  // Long-Form
  {
    id: 'long-1', title: 'Creator Drama Breakdown', category: 'Long-Form', paths: [], client: '', year: '',
    description: 'A YouTube commentary-style sample edit unpacking creator-economy drama: stream and podcast clips, animated subscriber counters, split-screen reactions and punchy kinetic captions.',
    delivered: ['YouTube commentary sample', 'Motion graphics & split-screens'],
    poster: './media/portfolio/long-creator-drama-breakdown.webp', alt: 'Glowing red follower counter reading 800,000 over dark footage with flying sparks',
    preview: './media/portfolio/long-creator-drama-breakdown-preview.mp4', video: './media/portfolio/long-creator-drama-breakdown.mp4',
    duration: '0:43', aspect: 'wide', featured: true, posterPos: '75% 50%',
  },
  {
    id: 'long-2', title: 'The Psychology of Trading', category: 'Long-Form', paths: [], client: '', year: '',
    description: 'An 11-minute YouTube talking-head edit on trading psychology: kinetic captions, animated title cards, chart b-roll and sound design that keep a direct-to-camera talk moving.',
    delivered: ['11-min YouTube talking-head edit', 'Kinetic captions & motion titles'],
    poster: './media/portfolio/long-psychology-of-trading.webp', alt: 'Trader seen from behind facing glowing price charts, a lit-up brain showing through his head',
    preview: './media/portfolio/long-psychology-of-trading-preview.mp4', video: './media/portfolio/long-psychology-of-trading.mp4',
    hls: './media/stream/long-psychology-of-trading/index.m3u8',
    duration: '11:01', aspect: 'wide',
  },

  // Reels (vertical)
  {
    id: 'reel-1', title: 'Cinematic Showreel', category: 'Reels', paths: ['performance'], client: '', year: '',
    description: 'A 30-second vertical showreel: character portraits, street scenes and night shots cut to the beat, with neon frame tracking, kinetic type and a branded end card.',
    delivered: ['30s vertical showreel', 'Beat-synced cuts & kinetic type'],
    poster: './media/portfolio/reel-cinematic-showreel.webp', alt: 'Glowing "Showreel 2026" title between two red stars on black',
    preview: './media/portfolio/reel-cinematic-showreel-preview.mp4', video: './media/portfolio/reel-cinematic-showreel.mp4',
    duration: '0:30', aspect: 'tall', featured: true,
  },
  {
    id: 'reel-2', title: 'Going Viral Podcast Clip', category: 'Reels', paths: ['performance'], client: '', year: '',
    description: 'A podcast clip cut for Reels and TikTok: word-by-word captions, cut-out host on bold colour, silhouette animations and serif kinetic titles on what going viral really brings a business.',
    delivered: ['28s vertical podcast clip', 'Word-by-word captions & cut-outs'],
    poster: './media/portfolio/reel-going-viral-podcast.webp', alt: 'Podcast host on orange beside a phone-call cut-out and a fan of dollar bills, under the title "to your BUSINESS"',
    preview: './media/portfolio/reel-going-viral-podcast-preview.mp4', video: './media/portfolio/reel-going-viral-podcast.mp4',
    duration: '0:28', aspect: 'tall',
  },
  {
    id: 'reel-3', title: 'Audience Is the Real Money', category: 'Reels', paths: ['performance'], client: '', year: '',
    description: 'A 16-second motion-graphics reel: kinetic serif type, 3D lightbulb and money props, glowing transitions and a red-and-black palette, making the case that strategy, not effort, grows an audience.',
    delivered: ['16s vertical motion-graphics reel', 'Kinetic type & 3D prop animation'],
    poster: './media/portfolio/reel-audience-real-money.webp', alt: 'Fan of dollar bills on black and red under the words "And the AUDIENCE is the real MONEY"',
    preview: './media/portfolio/reel-audience-real-money-preview.mp4', video: './media/portfolio/reel-audience-real-money.mp4',
    duration: '0:16', aspect: 'tall',
  },

  // Intros / Outros
  {
    id: 'intro-1', title: 'AutoGenCRM Brand Intro', category: 'Intros / Outros', paths: [], client: 'AutoGenCRM', year: '',
    description: 'A 12-second brand intro for AutoGenCRM: kinetic typography, echo-type and swoosh transitions in the brand blue, landing on a reveal of their product site.',
    delivered: ['12s brand intro', 'Kinetic typography & site reveal'],
    poster: './media/portfolio/intro-autogencrm-brand.webp', alt: 'AutoGenCRM website mockup floating on bright blue under the AutoGenCRM wordmark',
    preview: './media/portfolio/intro-autogencrm-brand-preview.mp4', video: './media/portfolio/intro-autogencrm-brand.mp4',
    duration: '0:12', aspect: 'wide', featured: true,
  },
  {
    id: 'intro-2', title: 'CrystalJ Beauty Vlog Intro', category: 'Intros / Outros', paths: [], client: 'CrystalJ', year: '',
    description: 'A 16-second channel intro and end card for CrystalJ’s beauty and lifestyle vlogs: liquid aqua and pink transitions, a script-logo reveal, a portrait wipe and animated social handles with a subscribe button.',
    delivered: ['16s channel intro & end card', 'Logo reveal & animated socials'],
    poster: './media/portfolio/intro-crystalj-beauty-vlog.webp', alt: 'Circular portrait of CrystalJ smiling, between the words "Beauty and lifestyle vlogs" on white',
    preview: './media/portfolio/intro-crystalj-beauty-vlog-preview.mp4', video: './media/portfolio/intro-crystalj-beauty-vlog.mp4',
    duration: '0:16', aspect: 'wide',
  },

]
