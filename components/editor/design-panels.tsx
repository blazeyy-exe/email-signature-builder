'use client'
/** The Template and Brand tabs. */
import { useDeferredValue, useState } from 'react'
import { Columns2, Plus } from 'lucide-react'
import { CUSTOM, FONT_PAIRS, fontPair, PALETTES, rawColors, secondOf } from '@/lib/signature/brand'
import { sectionOf, withSample } from '@/lib/signature/doc'
import { getTemplate } from '@/lib/signature/registry'
import type { PaletteChoice, SignatureDoc, TemplateManifest } from '@/lib/signature/types'
import type { Edit } from './content-panel'
import { Options } from './controls'
import { Compare } from './compare'
import { DesignGallery } from './design-gallery'

export function TemplatePanel({ doc, edit }: { doc: SignatureDoc; edit: Edit }) {
  const shown = useDeferredValue(doc)
  const [comparing, setComparing] = useState(false)
  return (
    <>
      <p className="helper">Each card is your own signature in that design. Switching keeps everything you wrote.</p>
      <button type="button" className="button outline block compare-open" onClick={() => setComparing(true)}><Columns2 /> Compare two designs</button>
      {comparing && <Compare doc={doc} current={doc.template} onClose={() => setComparing(false)} onUse={id => edit(`template-${id}`, d => (d.template === id ? d : { ...d, template: id }))} />}
      <DesignGallery doc={shown} selected={doc.template} wrap={270} max={0.72}
        onPick={id => edit(`template-${id}`, d => (d.template === id ? d : { ...d, template: id }))} />
    </>
  )
}

function Swatch({ name, on, colors, onSelect, children }: { name: string; on: boolean; colors?: TemplateManifest['colors']; onSelect: () => void; children?: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} onClick={onSelect} className={`swatch-choice ${on ? 'on' : ''}`}>
      <span style={colors && { background: `linear-gradient(90deg, ${colors.ink} 30%, ${colors.accent} 30% 72%, ${secondOf(colors)} 72%)` }} className={colors ? '' : 'empty'}>{children}</span>
      {name}
    </button>
  )
}

export function BrandPanel({ doc, edit }: { doc: SignatureDoc; edit: Edit }) {
  const own = getTemplate(doc.template)
  const custom = doc.palette?.id === CUSTOM ? doc.palette : null
  const setPalette = (palette: PaletteChoice | undefined, key = 'palette') => edit(key, d => ({ ...d, palette }))
  const setFont = (id: string | undefined) => edit('font', d => ({ ...d, fontPair: id }))
  const startOwn = () => {
    const now = rawColors(doc.palette, own.colors)
    setPalette({ id: CUSTOM, ink: now.ink, accent: now.accent, link: now.link, second: secondOf(now) })
  }
  const words = sectionOf(withSample(doc), 'identity')?.content.name.trim() || 'Alex Morgan'
  // A font that is no longer offered is still listed while it is the one in use.
  const kept = FONT_PAIRS.some(f => f.id === doc.fontPair) ? undefined : fontPair(doc.fontPair)
  const fonts = [{ id: undefined, name: 'Original', ...own.fonts }, ...(kept ? [kept] : []), ...FONT_PAIRS]
  return (
    <div className="form-stack">
      <section className="form-card" aria-labelledby="palette-title">
        <h3 id="palette-title" className="card-kicker">Colours</h3>
        <p className="helper">Each one recolours the whole design. Pale text is darkened until it can be read.</p>
        <div className="swatches">
          <Swatch name="Original" on={!doc.palette} colors={own.colors} onSelect={() => setPalette(undefined)} />
          {PALETTES.map(p => <Swatch key={p.id} name={p.name} on={doc.palette?.id === p.id} colors={p} onSelect={() => setPalette({ id: p.id })} />)}
          {/* Your own starts from the colours that were showing. */}
          <Swatch name="Your own" on={!!custom} colors={custom ? rawColors(custom, own.colors) : undefined} onSelect={() => !custom && startOwn()}>
            {!custom && <Plus />}
          </Swatch>
        </div>
        {custom && (
          <div className="color-grid">
            {([['ink', 'Name'], ['accent', 'Accent'], ['second', 'Second'], ['link', 'Links']] as const).map(([key, label]) => (
              <label className="color-field" key={key}>
                <span>{label}</span>
                <input type="color" value={custom[key] ?? secondOf(rawColors(custom, own.colors))} onChange={e => setPalette({ ...custom, [key]: e.target.value }, `color-${key}`)} />
                <code className="color-hex">{(custom[key] ?? secondOf(rawColors(custom, own.colors))).toUpperCase()}</code>
              </label>
            ))}
          </div>
        )}
      </section>
      <section className="form-card" aria-labelledby="fonts-title">
        <h3 id="fonts-title" className="card-kicker">Fonts</h3>
        <p className="helper">Shown where the reader has the font. Where they do not, a close match takes its place.</p>
        <div className="font-grid">
          {fonts.map(f => {
            const on = doc.fontPair === f.id
            return (
              <button key={f.name} type="button" aria-pressed={on} className={on ? 'on' : ''} onClick={() => setFont(f.id)}>
                <b style={{ fontFamily: f.title }}>{words}</b>
                <span style={{ fontFamily: f.text }}>{f.name}</span>
              </button>
            )
          })}
        </div>
      </section>
      {own.art && (
        <section className="form-card">
          <h3 className="card-kicker">Animation</h3>
          <Options label="Artwork" value={doc.style.still ? 'still' : 'moving'} onSelect={v => edit('still', d => ({ ...d, style: { ...d.style, still: v === 'still' || undefined } }))}
            options={[{ value: 'moving', label: 'Moving' }, { value: 'still', label: 'Still' }]} />
          <p className="helper">It moves in Gmail, Apple Mail, and Outlook on the web and phones. Some desktop versions of Outlook show only the first moment.</p>
        </section>
      )}
      <section className="form-card">
        <h3 className="card-kicker">Spacing</h3>
        <Options label="Between lines" value={doc.style.spacing} onSelect={spacing => edit('spacing', d => ({ ...d, style: { ...d.style, spacing } }))}
          options={[{ value: 'compact', label: 'Tight' }, { value: 'regular', label: 'Regular' }, { value: 'airy', label: 'Airy' }]} />
      </section>
    </div>
  )
}
