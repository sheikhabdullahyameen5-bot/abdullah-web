/** Opens the Custom Project Builder from anywhere (chat card, chat replies, future buttons). */
export const BUILDER_EVENT = 'builder:open'
export const openProjectBuilder = () => window.dispatchEvent(new CustomEvent(BUILDER_EVENT))
