export const categories = ['All', 'SaaS & Product', 'Performance Ads & UGC', 'Motion Design', 'Short-Form', 'Long-Form']

/**
 * Add your real projects here. Featured projects appear first.
 *
 *  id          unique string
 *  title       project title (use a neutral title if the client is confidential)
 *  category    one of `categories` (not 'All')
 *  paths       ['saas'] and/or ['performance'] — shows the project inside that path section
 *  client      only if you have permission to name them, else ''
 *  year        '2025'
 *  description one or two sentences
 *  objective   optional — what the video needed to do
 *  delivered   optional — ['30s launch video', '3 cutdowns']
 *  poster      thumbnail image, e.g. './media/portfolio/my-project.jpg'
 *  preview     short muted loop that plays on hover, e.g. './media/portfolio/my-project-preview.mp4'
 *  video       full video: './media/portfolio/my-project.mp4' or a YouTube / Vimeo URL
 *  aspect      'wide' | 'tall' | 'square'
 *  featured    true to pin near the top
 *  placeholder true until real media is added (shows settings.placeholderLabel).
 *              Remove it once poster/video are set.
 */

export const projects = [
  { id: 'saas-1', title: 'SaaS product demo', category: 'SaaS & Product', paths: ['saas'], client: '', year: '', description: '', delivered: ['Product demo'], aspect: 'wide', featured: true, placeholder: true, hue: 222 },
  { id: 'perf-1', title: 'UGC ad creative', category: 'Performance Ads & UGC', paths: ['performance'], client: '', year: '', description: '', delivered: ['UGC ad', 'Hook variations'], aspect: 'tall', featured: true, placeholder: true, hue: 14 },
  { id: 'saas-2', title: 'UI feature animation', category: 'Motion Design', paths: ['saas'], client: '', year: '', description: '', delivered: ['UI animation'], aspect: 'square', featured: true, placeholder: true, hue: 190 },
  { id: 'perf-2', title: 'E-commerce product ad', category: 'Performance Ads & UGC', paths: ['performance'], client: '', year: '', description: '', delivered: ['Product ad'], aspect: 'tall', featured: true, placeholder: true, hue: 330 },
  { id: 'saas-3', title: 'Feature launch video', category: 'SaaS & Product', paths: ['saas'], client: '', year: '', description: '', delivered: ['Launch video'], aspect: 'wide', placeholder: true, hue: 262 },
  { id: 'short-1', title: 'Short-form content', category: 'Short-Form', paths: [], client: '', year: '', description: '', aspect: 'tall', placeholder: true, hue: 40 },
  { id: 'long-1', title: 'Long-form video', category: 'Long-Form', paths: [], client: '', year: '', description: '', aspect: 'wide', placeholder: true, hue: 150 },
]
