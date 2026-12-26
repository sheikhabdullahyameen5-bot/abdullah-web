export const hero = {
  eyebrow: 'Video & motion design studio',
  // Each line animates in. Words wrapped in *asterisks* render in the accent serif.
  lines: ['Built to Capture *Attention.*', 'Designed to Drive *Results.*'],
  description:
    'Product videos and motion design for SaaS teams. Ad creatives for performance agencies and e-commerce brands — produced every month on a clear scope and an agreed schedule.',
  primaryCta: { label: 'Discuss your project' },
  secondaryCta: { label: 'Explore the work', href: '#work' },
  availability: 'Open to new monthly production partners', // '' hides the badge
  // Showreel in the hero frame: `loop` plays muted on repeat, `video` opens with sound on click.
  // aspect: 'wide' (16:9) or 'tall' (9:16). Leave video/poster '' for the placeholder.
  showreel: {
    video: './media/showreel/showreel.mp4', loop: './media/showreel/showreel-loop.mp4',
    poster: './media/showreel/showreel.webp', alt: 'Abdullah Sheikh showreel: "I don’t just edit videos"',
    duration: '0:17', aspect: 'tall',
  },
}

export const marquee = ['Product demos', 'UI animation', 'Feature explainers', 'Launch videos', 'UGC ads', 'Direct-response', 'Creative variations', 'Alternative hooks']
