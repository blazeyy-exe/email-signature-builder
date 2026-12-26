'use client'
/**
 * A signature at a glance, for cards. It is drawn in a shadow root, so this
 * site's styles cannot change it, and shrunk to fit whatever holds it.
 */
import { useEffect, useRef, useState } from 'react'

export function SignatureView({ html, max = 1, wrap = 520, align = 'center', fixed = false }: { /** `wrap` is the exact width. */ fixed?: boolean; html: string; max?: number; /** Lines longer than this many px wrap. */ wrap?: number; align?: 'center' | 'left' }) {
  const host = useRef<HTMLDivElement>(null)
  // There can be a hundred of these on a page; each is drawn when it is about to be seen.
  const [near, setNear] = useState(false)
  useEffect(() => {
    if (near || !host.current) return
    const seen = new IntersectionObserver(e => e.some(i => i.isIntersecting) && setNear(true), { rootMargin: '500px', scrollMargin: '500px' } as IntersectionObserverInit)
    seen.observe(host.current)
    return () => seen.disconnect()
  }, [near])
  useEffect(() => {
    const el = host.current
    if (!el || !near) return
    const root = el.shadowRoot ?? el.attachShadow({ mode: 'open' })
    root.innerHTML = `<style>:host{all:initial;display:block;font-family:Arial,sans-serif;width:100%;height:100%}style+div{position:absolute;width:${fixed ? `${wrap}px` : 'max-content'};max-width:${wrap}px;transform-origin:0 0}</style><div>${html}</div>`
    const box = root.querySelector('div')!
    const fit = () => {
      // Long details can make a signature wider than its box; all of it is shown.
      const [w, h] = [Math.max(box.offsetWidth, box.scrollWidth), box.offsetHeight]
      if (!w || !h || !el.clientWidth) return
      const scale = Math.min(max, el.clientWidth / w, el.clientHeight / h)
      box.style.transform = `translate(${align === 'center' ? (el.clientWidth - w * scale) / 2 : 0}px, ${(el.clientHeight - h * scale) / 2}px) scale(${scale})`
    }
    fit()
    const observer = new ResizeObserver(fit)
    observer.observe(el)
    observer.observe(box)
    return () => observer.disconnect()
  }, [html, max, wrap, align, fixed, near])
  // Nothing in a picture of a signature can be reached or clicked.
  return <div inert aria-hidden="true" className="signature-view"><div ref={host} style={{ position: 'relative' }} /></div>
}
