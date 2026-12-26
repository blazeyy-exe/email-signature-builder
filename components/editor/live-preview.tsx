'use client'
/**
 * The live preview: a message in a frame of its own, so this site's styles
 * cannot touch the signature, laid out at a real screen's size and shrunk to
 * fit. Click a part of the signature to open its fields.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Monitor, Moon, Smartphone } from 'lucide-react'

export type Device = 'desktop' | 'phone'
/** A phone's screen in CSS px, and the edge drawn around it. */
const PHONE = { w: 375, h: 720, bezel: 11 }
/** A desktop message is laid out at least this wide, then shrunk to the column: a 600px signature, the margins and a scrollbar. */
const DESKTOP_MIN = 700

function fitDevice(device: Device, box: { w: number; h: number }) {
  if (device === 'desktop') {
    const w = Math.max(box.w, DESKTOP_MIN)
    const scale = box.w / w
    return { page: { w, h: box.h / scale }, outer: { w, h: box.h / scale }, bezel: 0, scale }
  }
  const outer = { w: PHONE.w + 2 * PHONE.bezel, h: PHONE.h + 2 * PHONE.bezel }
  return { page: PHONE, outer, bezel: PHONE.bezel, scale: Math.min(1, box.w / outer.w, box.h / outer.h) }
}

const PAGE = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Preview</title><style>
html{color-scheme:light}body{margin:0;background:#fff;color:#333a58;font:14px/1.6 Arial,Helvetica,sans-serif;transition:background-color .2s}
header{padding:22px 32px 18px;border-bottom:1px solid #e2e6f2}h1{margin:0 0 12px;font-size:19px;line-height:1.3;color:#0d1233}
.from{display:flex;gap:11px;align-items:center;font-size:13px;line-height:1.45}.from i{flex:none;width:34px;height:34px;border-radius:50%;background:#dbe4ff;color:#1a3fdb;font-style:normal;font-weight:bold;display:grid;place-items:center}
.from b{color:#0d1233}.from span{color:#5f6684;overflow-wrap:anywhere}.from div{min-width:0}
main{padding:24px 32px 60px}main p{margin:0 0 14px}#sig{margin-top:26px}
@media(max-width:480px){header{padding:52px 18px 15px}main{padding:18px 18px 50px}h1{font-size:18px}}
.dark{background:#1f1f1f;color:#dedcd7}.dark header{border-color:#383838}.dark h1,.dark .from b{color:#f1efea}.dark .from i{background:#3a3a3a;color:#ddd}.dark .from span{color:#a9a69f}
#sig [data-s]{cursor:pointer}#sig [data-s]:hover{outline:1.5px dashed #1f4dff;outline-offset:3px;border-radius:2px}
#sig [data-on]{outline:1.5px solid rgba(31,77,255,.55);outline-offset:3px;border-radius:2px}
</style></head><body><header><h1>Notes from today</h1><div class="from"><i id="ini"></i><div><b id="who"></b><br><span id="addr"></span></div></div></header>
<main><p>Hi Sam,</p><p>Thanks for making the time today. I have put the next steps in the shared folder, and I will send the first draft on Thursday.</p><div id="sig"></div></main></body></html>`

export function LivePreview({ html, sender, email, open, onPick, view, onView, sample }: {
  html: string; sender: string; email: string
  /** The section being edited, outlined in the message. */
  open: string | null
  onPick: (section: string, field: string | null) => void
  view: { device: Device; dark: boolean }
  onView: (v: Partial<{ device: Device; dark: boolean }>) => void
  sample: boolean
}) {
  const frame = useRef<HTMLIFrameElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(0)
  const [box, setBox] = useState({ w: 0, h: 0 })
  const pick = useRef(onPick)
  pick.current = onPick

  useEffect(() => {
    const el = stage.current
    if (!el) return
    const observer = new ResizeObserver(() => {
      // The content box: the stage's own padding is not room for the preview.
      const s = getComputedStyle(el)
      const w = el.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight)
      const h = el.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom)
      // Hidden, it keeps its last size.
      if (w > 0 && h > 0) setBox({ w, h })
    })
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const wire = useCallback(() => {
    const doc = frame.current?.contentDocument
    if (!doc?.getElementById('sig') || doc.body.dataset.wired) return
    doc.body.dataset.wired = '1'
    doc.addEventListener('click', e => {
      e.preventDefault() // links in the preview go nowhere
      const part = (e.target as Element).closest<HTMLElement>('[data-s]')
      if (part) pick.current(part.dataset.s!, part.dataset.f ?? null)
    })
    setReady(n => n + 1)
  }, [])

  const fit = box.w > 0 ? fitDevice(view.device, box) : null
  const shown = !!fit
  useEffect(() => { if (shown) wire() }, [shown, wire])

  useEffect(() => {
    const doc = frame.current?.contentDocument
    if (!ready || !doc) return
    doc.getElementById('sig')!.innerHTML = html
    doc.getElementById('who')!.textContent = sender
    doc.getElementById('ini')!.textContent = sender.trim().charAt(0).toUpperCase()
    doc.getElementById('addr')!.textContent = `${email ? `${email} ` : ''}to Sam`
    doc.body.classList.toggle('dark', view.dark)
    for (const part of doc.querySelectorAll<HTMLElement>('#sig [data-s]')) part.toggleAttribute('data-on', part.dataset.s === open)
  }, [ready, html, sender, email, open, view.dark])

  return (
    <div className="live-preview">
      <div className="preview-toolbar">
        <div className="tabs" role="group" aria-label="Screen">
          <button type="button" aria-pressed={view.device === 'desktop'} onClick={() => onView({ device: 'desktop' })}><Monitor /> Desktop</button>
          <button type="button" aria-pressed={view.device === 'phone'} onClick={() => onView({ device: 'phone' })}><Smartphone /> Phone</button>
        </div>
        {sample && <span className="sample-badge">Sample person until you add your details</span>}
        <div className="preview-switches">
          <button type="button" className="icon-button" aria-pressed={view.dark} title="Dark mode (each mail app differs a little)" aria-label="Show in dark mode" onClick={() => onView({ dark: !view.dark })}><Moon /></button>
        </div>
      </div>
      <div ref={stage} className="preview-stage">
        {fit && (
          <div style={{ width: fit.outer.w * fit.scale, height: fit.outer.h * fit.scale }}>
            <div className={`device ${view.device}`} style={{ width: fit.outer.w, height: fit.outer.h, padding: fit.bezel, transform: `scale(${fit.scale})` }}>
              <iframe ref={frame} title="Your signature in a message" srcDoc={PAGE} onLoad={wire} style={{ width: fit.page.w, height: fit.page.h }} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
