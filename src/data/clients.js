/**
 * CLIENTS — only brands you have actually worked with and may name.
 * The section is hidden on the live site until this list has entries.
 *  { name, work: 'What you made', year, logo: './media/clients/x.svg', image: './media/clients/x.jpg' }
 */
export const clients = []

// Shown ONLY in development / review builds so the layout can be judged.
export const clientPlaceholders = Array.from({ length: 5 }, (_, i) => ({
  name: `Client name ${i + 1}`,
  work: 'Type of work delivered',
  year: '—',
  placeholder: true,
  hue: [45, 30, 200, 260, 330][i],
}))
