/**
 * ============================================================
 *  EDIT THIS FILE TO MAKE THE SITE YOURS
 * ============================================================
 *  Everything marked "EDIT" is a placeholder. Nothing here is a
 *  real client, testimonial, number or project — replace it with
 *  your genuine content. Until you do, placeholders are visibly
 *  labelled on the page so nothing fake can slip into production.
 */

export const site = {
  name: 'Abdullah', // EDIT: your name or studio name
  role: 'Video Editor & Motion Designer',
  email: 'hello@yourdomain.com', // EDIT
  whatsapp: '', // EDIT: international format, digits only, e.g. '15551234567'
  linkedin: '', // EDIT: full URL, e.g. 'https://www.linkedin.com/in/yourname'
  instagram: '', // optional
  // Create a free form at https://formspree.io and paste the endpoint here
  // (e.g. 'https://formspree.io/f/xxxxxxxx'). If empty, the form opens the
  // visitor's email app with the message pre-filled instead.
  formEndpoint: '',
  // Optional looping hero background video (put the file in /public/media/).
  // Leave empty to use the built-in animated motion background.
  heroVideo: '', // e.g. './media/hero.mp4'
  heroPoster: '', // e.g. './media/hero.jpg'
  availability: 'Taking on new monthly retainer clients', // EDIT or set ''
}

export const heroCopy = {
  eyebrow: 'Video editing & motion design',
  headline: ['Videos that make', 'audiences', 'stop scrolling.'],
  italicWordIndex: 1, // which word group in `headline` to render in italic serif
  description:
    'I edit and animate for brands, creators and agencies worldwide — from scroll-stopping short-form to long-form YouTube and commercial ads. Built for ongoing monthly partnerships.',
}

export const categories = [
  'All',
  'Short-form',
  'Long-form',
  'Motion Design',
  'Real Estate',
  'UGC',
  'Commercial Ads',
]

/**
 * PROJECTS — add or remove entries freely. Every field is optional except
 * id, title and category.
 *
 *  id        unique string
 *  title     project name
 *  category  must match one of the categories above (not 'All')
 *  client    client / brand (leave '' if under NDA)
 *  year      '2025'
 *  tags      ['Colour grade', 'Sound design']
 *  poster    thumbnail image: './media/my-poster.jpg'  (put files in /public/media)
 *  preview   short looping MP4 that plays on hover: './media/my-preview.mp4'
 *  video     full video for the player. Either a direct MP4 './media/full.mp4'
 *            or a YouTube / Vimeo URL: 'https://youtu.be/XXXX'
 *  aspect    'wide' (16:9) | 'tall' (9:16) | 'square'   (card shape)
 *  placeholder  true = shows a "Your project here" label. Remove it (or set
 *            false) once you've added real media.
 *  hue       only used for placeholder artwork
 */
export const projects = [
  { id: 'p1', title: 'Project title — Short-form', category: 'Short-form', client: 'Client name', year: '2025', tags: ['Captions', 'Sound design'], aspect: 'tall', placeholder: true, hue: 14 },
  { id: 'p2', title: 'Project title — Long-form', category: 'Long-form', client: 'Client name', year: '2025', tags: ['Storytelling', 'Colour'], aspect: 'wide', placeholder: true, hue: 262 },
  { id: 'p3', title: 'Project title — Motion Design', category: 'Motion Design', client: 'Client name', year: '2025', tags: ['After Effects', 'Typography'], aspect: 'square', placeholder: true, hue: 190 },
  { id: 'p4', title: 'Project title — Real Estate', category: 'Real Estate', client: 'Client name', year: '2025', tags: ['Walkthrough', 'Colour'], aspect: 'wide', placeholder: true, hue: 38 },
  { id: 'p5', title: 'Project title — UGC', category: 'UGC', client: 'Client name', year: '2025', tags: ['Hooks', 'Captions'], aspect: 'tall', placeholder: true, hue: 330 },
  { id: 'p6', title: 'Project title — Commercial Ad', category: 'Commercial Ads', client: 'Client name', year: '2025', tags: ['Ad creative', 'Motion'], aspect: 'wide', placeholder: true, hue: 150 },
]

export const about = {
  heading: 'Editing is the quiet craft behind every video people remember.',
  paragraphs: [
    'I’m a video editor and motion designer who works with international brands, creators and agencies. My job is simple to say and hard to do well: help your message land — clearly, quickly and with style.',
    // EDIT: add your real story, years of experience, tools, and the kinds of clients you've worked with.
    'Every cut starts with the audience. What should they feel in the first three seconds? What should they do after the last frame? I edit backwards from those answers, so pacing, sound and motion all serve a purpose.',
  ],
  principles: [
    { title: 'Story first', text: 'Structure and pacing before effects. Polish only matters when the message is clear.' },
    { title: 'Retention-minded', text: 'Hooks, rhythm and visual variety designed to keep people watching to the end.' },
    { title: 'On-brand, always', text: 'Typography, colour and motion that feel like your brand — not a template.' },
  ],
  tools: ['Premiere Pro', 'After Effects', 'DaVinci Resolve', 'Final Cut Pro'], // EDIT: list what you really use
}

export const services = [
  { title: 'Short-form Video Editing', text: 'Reels, TikToks and Shorts built for retention — sharp hooks, dynamic captions, sound design and platform-native pacing.', icon: 'short' },
  { title: 'Long-form YouTube Editing', text: 'Podcasts, vlogs and educational content shaped into watchable stories with clean cuts, B-roll, graphics and polish.', icon: 'long' },
  { title: 'Motion Graphics & Animation', text: 'Logo stings, explainers, animated typography and lower-thirds that make your brand feel premium and consistent.', icon: 'motion' },
  { title: 'Real Estate Video Editing', text: 'Cinematic property tours and listing videos with colour correction, smooth transitions and elegant branding.', icon: 'home' },
  { title: 'UGC & Commercial Ads', text: 'Performance-focused ad creatives and UGC-style edits designed to convert across paid social platforms.', icon: 'ads' },
  { title: 'Creative Video Production', text: 'Concept to final cut — creative direction, scripting support and post-production for campaigns end-to-end.', icon: 'film' },
]

export const process = [
  { title: 'Understand the brief', text: 'We align on goals, audience, platforms, references and deadlines so there are no surprises.' },
  { title: 'Research & creative direction', text: 'I study your brand and category, then propose a look, pacing and structure before cutting.' },
  { title: 'Editing & motion design', text: 'The full edit comes together — story, sound, colour, graphics and animation.' },
  { title: 'Feedback & revisions', text: 'Clear, organised review rounds until it’s exactly right. Frame-accurate notes welcome.' },
  { title: 'Final delivery', text: 'Platform-ready exports in every format you need, organised and on time.' },
]

/**
 * TESTIMONIALS — add only real feedback from real clients, with permission.
 * Leave this array EMPTY to show a clean "coming soon / placeholder" state.
 * Shape: { quote: '…', name: 'Full Name', role: 'Founder, Company', avatar: './media/name.jpg' (optional) }
 */
export const testimonials = []

export const navLinks = [
  { label: 'Work', href: '#work' },
  { label: 'About', href: '#about' },
  { label: 'Services', href: '#services' },
  { label: 'Process', href: '#process' },
  { label: 'Testimonials', href: '#testimonials' },
]

export const faqs = [
  { q: 'Do you work on monthly retainers?', a: 'Yes — ongoing monthly partnerships are what I do best. We agree a volume of videos per month, a fixed rate and a predictable turnaround.' },
  { q: 'Which time zones do you work with?', a: 'I work with clients worldwide and keep communication clear and asynchronous-friendly. // EDIT: add your overlap hours' },
  { q: 'How do revisions work?', a: 'Every project includes structured revision rounds. We agree the number up-front so expectations stay clear.' },
]
