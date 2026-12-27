'use client'
import { useEffect, useState } from 'react'
import { Check, Share2 } from 'lucide-react'

export function ShareButton({ url, title }: { url: string; title: string }) {
  const [said, setSaid] = useState('')
  useEffect(() => {
    if (!said) return
    const t = setTimeout(() => setSaid(''), 2200)
    return () => clearTimeout(t)
  }, [said])
  const share = async () => {
    if (navigator.share) {
      try { return await navigator.share({ title, url }) } catch (e) { if (e instanceof Error && e.name === 'AbortError') return }
    }
    try { await navigator.clipboard.writeText(url); setSaid('Link copied') } catch { setSaid('Copy the address above') }
  }
  return <button type="button" className="person-share" onClick={() => void share()}>{said === 'Link copied' ? <Check /> : <Share2 />} <span aria-live="polite">{said || 'Share'}</span></button>
}
