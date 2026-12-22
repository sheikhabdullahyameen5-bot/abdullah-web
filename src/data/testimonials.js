/**
 * TESTIMONIALS — genuine, approved feedback only.
 * Hidden on the live site until at least one entry is added.
 *  Written:  { quote: '…', name: 'Full Name', role: 'Role, Company', image: './media/testimonials/x.jpg' }
 *  Video:    { name, role, video, poster, preview?, hls?, duration, alt } — shown as video cards
 */
export const testimonials = [
  {
    name: 'Rebs', role: 'Video editor & entrepreneur',
    // enhanced (denoised, sharpened, colour-corrected) from the client's webcam recording
    poster: './media/testimonials/testimonial-rebs.webp', alt: 'Rebs introducing himself to camera',
    preview: './media/testimonials/testimonial-rebs-preview.mp4',
    video: './media/testimonials/testimonial-rebs.mp4', hls: './media/stream/testimonial-rebs/index.m3u8',
    duration: '1:32',
  },
  {
    name: 'DeFi Lucas', role: 'Known in the crypto space',
    poster: './media/testimonials/testimonial-defi-lucas.webp', alt: 'DeFi Lucas introducing himself to camera',
    preview: './media/testimonials/testimonial-defi-lucas-preview.mp4',
    video: './media/testimonials/testimonial-defi-lucas.mp4',
    duration: '0:29',
  },
]

// Shown ONLY in development / review builds.
export const testimonialPlaceholders = Array.from({ length: 5 }, (_, i) => ({
  quote: 'Testimonial placeholder — your client’s approved words will appear here, exactly as written.',
  name: `Client name ${i + 1}`,
  role: 'Role, Company',
  placeholder: true,
}))
