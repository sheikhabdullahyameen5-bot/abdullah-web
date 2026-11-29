/**
 * Placeholders (clients, testimonials) appear only in development and in
 * review builds made with VITE_SHOW_PLACEHOLDERS=true — never on the live site.
 */
export const showPlaceholders = import.meta.env.DEV || import.meta.env.VITE_SHOW_PLACEHOLDERS === 'true'
export const isDevNotes = import.meta.env.DEV

import { clients, clientPlaceholders } from '../data/clients.js'
import { testimonials, testimonialPlaceholders } from '../data/testimonials.js'

export const visibleClients = clients.length ? clients : showPlaceholders ? clientPlaceholders : []
export const visibleTestimonials = testimonials.length ? testimonials : showPlaceholders ? testimonialPlaceholders : []
export const sectionAvailable = { clients: visibleClients.length > 0, testimonials: visibleTestimonials.length > 0 }
