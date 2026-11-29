/**
 * TESTIMONIALS — genuine, approved feedback only.
 * Hidden on the live site until at least one entry is added.
 *  { quote: '…', name: 'Full Name', role: 'Role, Company', image: './media/testimonials/x.jpg' }
 */
export const testimonials = []

// Shown ONLY in development / review builds.
export const testimonialPlaceholders = Array.from({ length: 5 }, (_, i) => ({
  quote: 'Testimonial placeholder — your client’s approved words will appear here, exactly as written.',
  name: `Client name ${i + 1}`,
  role: 'Role, Company',
  placeholder: true,
}))
