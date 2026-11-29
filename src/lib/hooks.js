import { useEffect, useState } from 'react'

export function useMedia(query, initial = false) {
  const [match, setMatch] = useState(() => (typeof window === 'undefined' ? initial : window.matchMedia(query).matches))
  useEffect(() => {
    const m = window.matchMedia(query)
    const on = () => setMatch(m.matches)
    on(); m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [query])
  return match
}
export const useFinePointer = () => useMedia('(hover: hover) and (pointer: fine)')
export const useReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)')
export const useIsDesktop = () => useMedia('(min-width: 1024px)')

/** Split "for *products*" into [{text:'for ',accent:false},{text:'products',accent:true}] */
export function parseAccents(line) {
  return line.split(/(\*[^*]+\*)/g).filter(Boolean).map((p) => (p.startsWith('*') ? { text: p.slice(1, -1), accent: true } : { text: p, accent: false }))
}
