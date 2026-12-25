'use client'
import { useSyncExternalStore } from 'react'

const QUERY = '(prefers-reduced-motion: reduce)'
const subscribe = (tell: () => void) => {
  const m = window.matchMedia(QUERY)
  m.addEventListener('change', tell)
  return () => m.removeEventListener('change', tell)
}
/** True when this device asks for less movement: previews then show the artwork still. */
export const useStill = () => useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => false)
