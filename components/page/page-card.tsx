'use client'
/** The signature on a personal page: as large as fits, with the height it needs. Drawn in a shadow root, so this site's styles cannot change it. */
import { useEffect, useRef } from 'react'
import { useStill } from '@/components/editor/use-still'

const LARGEST = 1.55
/** Where there is room, the ways to reach someone stay in sight below it. */
const TALLEST = 470
export function PageCard({ html, still, wide }: { /** Drawn this wide where there is room; its columns stack on a phone. */ wide?: number; html: string; /** The same without movement. */ still: string }) {
  const host = useRef<HTMLDivElement>(null)
  const shown = useStill() ? still : html
  useEffect(() => {
    const el = host.current
    if (!el) return
    const root = el.shadowRoot ?? el.attachShadow({ mode: 'open' })
    root.innerHTML = `<style>:host{all:initial;display:block;position:relative;font-family:Arial,sans-serif}style+div{position:absolute;top:0;left:0;width:max-content;transform-origin:0 0}</style><div>${shown}</div>`
    const box = root.querySelector('div')!
    const fit = () => {
      if (!el.clientWidth) return
      // Laid out as a phone would, then shrunk only if it still does not fit.
      const room = Math.max(320, Math.min(wide ?? 520, el.clientWidth))
      box.style.width = wide ? `${room}px` : 'max-content'
      box.style.maxWidth = `${room}px`
      const w = Math.max(box.offsetWidth, box.scrollWidth), scale = Math.min(LARGEST, el.clientWidth / w, el.clientWidth > 560 ? TALLEST / box.offsetHeight : LARGEST)
      box.style.transform = `translateX(${(el.clientWidth - w * scale) / 2}px) scale(${scale})`
      el.style.height = `${box.offsetHeight * scale}px`
    }
    fit()
    const watch = new ResizeObserver(fit)
    watch.observe(el); watch.observe(box)
    return () => watch.disconnect()
  }, [shown, wide])
  // A picture of what stands below it in words, so it is not read out twice.
  return <div inert aria-hidden="true" className="page-signature"><div ref={host} /></div>
}
