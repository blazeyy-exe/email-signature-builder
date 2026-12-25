'use client'
/**
 * The Content tab: every part of the signature in order. A design's own
 * settings appear inside the section they change; whatever belongs to no
 * section is under "Whole signature", so no setting is out of reach.
 */
import { AlignLeft, Ellipsis, Globe, Image as ImageIcon, Link2, Mail, MapPin, Phone, Plus, Quote, Send, SlidersHorizontal, Shapes, Smartphone, SquareMousePointer, Megaphone, UserRound, AtSign } from 'lucide-react'
import { ADDABLE, LIMITS, MAX_ITEMS, SECTION_LABELS, addSection, newId, type AddableType } from '@/lib/signature/doc'
import { getTemplate, readSettings } from '@/lib/signature/registry'
import { isEmail, LOCAL_ICONS, LOGO, webUrl } from '@/lib/signature/render'
import { CONTACT_KINDS, PLATFORMS, type ContactItem, type Home, type LinkItem, type Platform, type Section, type SignatureDoc } from '@/lib/signature/types'
import { NameLanguage } from './name-language'
import { BannerBox } from './banner-box'
import { PictureUpload } from './picture-upload'
import { Options, Slider, SwitchRow, TextField } from './controls'
import { PickMenu } from './pick-menu'
import { FixedBox, ItemList, SectionList, type Row } from './section-list'
import { moveTo } from './use-drag-sort'

export type Edit = (key: string, change: (d: SignatureDoc) => SignatureDoc) => void

const ICONS = { identity: UserRound, contact: AtSign, links: Link2, signoff: Send, quote: Quote, button: SquareMousePointer, note: AlignLeft }
const KIND_ICONS = { Email: Mail, Phone, Mobile: Smartphone, Website: Globe, Address: MapPin, Other: Ellipsis }
const KINDS = CONTACT_KINDS.map(k => { const Icon = KIND_ICONS[k]; return { value: k, label: k, icon: <Icon className="kind-icon" aria-hidden="true" /> } })

const SiteLogo = ({ of }: { of: Platform }) => (
  <i className="site-logo" style={{ background: LOGO[of][1] ?? '#535a7a' }} aria-hidden="true"><img src={`${LOCAL_ICONS}${LOGO[of][0]}-w.png`} alt="" width={13} height={13} /></i>
)
const SITES = PLATFORMS.map(p => ({ value: p, label: p, icon: <SiteLogo of={p} /> }))
const HOSTS: Record<string, Platform> = {
  'linkedin.com': 'LinkedIn', 'github.com': 'GitHub', 'instagram.com': 'Instagram', 'facebook.com': 'Facebook', 'x.com': 'X', 'twitter.com': 'X', 'youtube.com': 'YouTube', 'youtu.be': 'YouTube',
  'tiktok.com': 'TikTok', 'threads.net': 'Threads', 'threads.com': 'Threads', 'behance.net': 'Behance', 'dribbble.com': 'Dribbble',
}
/** The site an address belongs to, when it is one we know. */
const siteOf = (url: string) => {
  const host = webUrl(url) && new URL(webUrl(url)).hostname
  return HOSTS[Object.keys(HOSTS).find(h => host === h || host.endsWith(`.${h}`)) ?? '']
}

/** Puts the cursor in a field that is about to appear. */
const focusSoon = (id: string) => setTimeout(() => document.getElementById(id)?.focus(), 40)
const PLACEHOLDER: Record<ContactItem['kind'], string> = {
  Email: 'alex@northstar.co', Phone: '+1 555 014 2280', Mobile: '+1 555 014 2281', Website: 'northstar.co', Address: 'Chicago, IL', Other: 'Anything else',
}

function summaryOf(s: Section): string {
  switch (s.type) {
    case 'identity': return [s.content.name, s.content.title].map(v => v.trim()).filter(Boolean).join(', ') || 'Start here'
    case 'contact': return s.content.items.map(i => i.value.trim()).filter(Boolean).join(', ') || 'Nothing yet'
    case 'links': return s.content.items.filter(i => i.url.trim()).map(i => i.platform).join(', ') || 'Nothing yet'
    case 'button': return s.content.url.trim() ? s.content.label : 'Needs a web address'
    default: return s.content.text.trim() || 'Nothing yet'
  }
}

const isFilled = (s: Section) =>
  s.type === 'identity' ? !!s.content.name.trim() : s.type === 'contact' ? s.content.items.some(i => i.value.trim()) : s.type === 'links' || s.type === 'button' ? (s.type === 'links' ? s.content.items.some(i => i.url.trim()) : !!s.content.url.trim()) : !!s.content.text.trim()

export function ContentPanel({ doc, edit, onPictureDeleted, openId, onOpen, onLogin }: { onLogin?: () => void; doc: SignatureDoc; edit: Edit; onPictureDeleted: (url: string) => void; openId: string | null; onOpen: (id: string | null) => void }) {
  const manifest = getTemplate(doc.template)
  const values = readSettings(manifest, doc.templateSettings[manifest.id])

  const setSetting = (key: string, value: string | boolean) =>
    edit(`setting-${key}`, d => ({ ...d, templateSettings: { ...d.templateSettings, [manifest.id]: { ...values, ...d.templateSettings[manifest.id], [key]: value } } }))
  const settings = (home: Home) => manifest.settings.filter(f => f.home === home).map(f =>
    f.type === 'text' ? <TextField key={f.key} id={`setting-${f.key}`} label={f.label} hint={f.hint} max={f.maxLength} placeholder={f.placeholder} value={String(values[f.key])} onChange={v => setSetting(f.key, v)} />
    : f.type === 'select' ? <Options key={f.key} label={f.label} hint={f.hint} options={f.options} value={String(values[f.key])} onSelect={v => setSetting(f.key, v)} />
    : <SwitchRow key={f.key} label={f.label} hint={f.hint} checked={values[f.key] === true} onToggle={() => setSetting(f.key, values[f.key] !== true)} />)
  const whole = settings('whole')

  const setSections = (key: string, change: (s: Section[]) => Section[]) => edit(key, d => ({ ...d, sections: change(d.sections) }))
  const setContent = (s: Section, field: string, patch: object) =>
    setSections(`${s.id}-${field}`, all => all.map(x => (x.id === s.id ? ({ ...x, content: { ...x.content, ...patch } } as Section) : x)))
  const setStyle = (patch: Partial<SignatureDoc['style']>) => edit(`style-${Object.keys(patch)[0]}`, d => ({ ...d, style: { ...d.style, ...patch } }))

  const remove = (s: Section) => {
    const written = s.type === 'button' ? s.content.url.trim() : 'text' in s.content && s.content.text.trim()
    setSections(`remove-${s.id}`, all => all.filter(x => x.id !== s.id))
    if (written && openId === s.id) onOpen(null)
  }
  const add = (type: AddableType) => {
    const added = addSection(doc, type)
    edit(`add-${type}`, () => added.doc)
    onOpen(added.id)
  }
  const choices = ADDABLE.filter(a => !doc.sections.some(s => s.type === a.type))

  const picture = (kind: 'photo' | 'logo') => {
    const p = doc[kind]
    const set = (patch: Partial<typeof p>) => edit(`${kind}-${Object.keys(patch)[0]}`, d => ({ ...d, [kind]: { ...d[kind], ...patch } }))
    const use = manifest[kind]
    const label = kind === 'photo' ? 'Photo' : 'Logo'
    const row: Row = {
      id: kind, label, hidden: !p.visible, filled: !!webUrl(p.url),
      icon: webUrl(p.url) ? <img key={p.url} src={webUrl(p.url)} alt="" style={{ objectFit: kind === 'logo' ? 'contain' : 'cover' }} onError={e => { e.currentTarget.hidden = true }} /> : kind === 'photo' ? <ImageIcon /> : <Shapes />,
      summary: p.url.trim() ? (webUrl(p.url) ? 'Added' : 'Address not complete') : use === 'monogram' ? 'Initials for now' : 'None yet',
      unused: use === 'none' ? `Not shown in ${manifest.name}` : undefined,
    }
    return (
      <FixedBox row={row} openId={openId} onOpen={onOpen} onHide={() => set({ visible: !p.visible })}>
        {() => (
          <>
            <PictureUpload kind={kind} url={p.url} look={doc} round={(doc.style.photoShape ?? manifest.photoShape ?? 'circle') === 'circle'} onUse={url => set({ url })} onDeleted={onPictureDeleted} />
            <TextField id={`${kind}-url`} label="Or paste its web address" type="url" max={LIMITS.url} value={p.url} onChange={url => set({ url })} placeholder={`https://northstar.co/${kind}.png`}
              error={!!p.url.trim() && !webUrl(p.url) && 'Use the full address of the picture, starting with https://'} />
            <TextField id={`${kind}-alt`} label="Description" max={LIMITS.alt} value={p.alt} onChange={alt => set({ alt })} placeholder={kind === 'photo' ? 'Portrait of Alex Morgan' : 'Northstar logo'} hint="Read aloud by screen readers, and shown where pictures are blocked." />
            {kind === 'photo' && (
              <>
                <Options label="Shape" value={doc.style.photoShape ?? manifest.photoShape ?? 'circle'} onSelect={photoShape => setStyle({ photoShape })} options={[{ value: 'circle', label: 'Circle' }, { value: 'rounded', label: 'Rounded' }, { value: 'square', label: 'Square' }]} />
                <Slider id="photo-size" label="Size" min={48} max={120} value={doc.style.photoSize} onChange={photoSize => setStyle({ photoSize })} />
              </>
            )}
            {settings(kind)}
          </>
        )}
      </FixedBox>
    )
  }

  const fields = (s: Section) => {
    switch (s.type) {
      case 'identity': {
        const c = s.content
        const text = (field: keyof typeof c, label: string, placeholder: string) =>
          <TextField id={`identity-${field}`} label={label} max={LIMITS[field]} value={c[field]} placeholder={placeholder} onChange={v => setContent(s, field, { [field]: v })} />
        return (
          <>
            {text('name', 'Name', 'Alex Morgan')}
            <NameLanguage id="identity" value={doc.nameIn} onChange={nameIn => edit('name-in', d => ({ ...d, nameIn }))} />
            <div className="form-grid">
              {text('title', 'Role', 'Product Designer')}
              {text('organization', 'Organization', 'Northstar')}
            </div>
            {text('pronouns', 'Pronouns (optional)', 'she/her, he/him, they/them')}
            <Slider id="name-size" label="Name size" min={14} max={30} value={doc.style.nameSize} onChange={nameSize => setStyle({ nameSize })} />
            {settings('identity')}
          </>
        )
      }
      case 'contact': {
        const items = s.content.items
        const setItems = (key: string, next: ContactItem[]) => setContent(s, key, { items: next })
        const problem = ({ kind, value }: ContactItem) => !!value.trim() && (kind === 'Email' ? !isEmail(value) && 'This email address is not complete.' : kind === 'Website' && !webUrl(value) && 'This web address is not complete.')
        const add = (kind: ContactItem['kind']) => {
          const item = { id: newId(), kind, value: '' }
          setItems('add', [...items, item])
          focusSoon(`f-contact-${item.id}`)
        }
        const patch = (id: string, p: Partial<ContactItem>) => setItems(id, items.map(i => (i.id === id ? { ...i, ...p } : i)))
        return (
          <>
            <ItemList items={items} noun="Detail" onMove={(a, b) => setItems('move', moveTo(items, a, b))} onRemove={item => setItems('remove', items.filter(i => i !== item))} problem={problem}>
              {(item, n) => {
                const bad = !!problem(item)
                return (
                  <>
                    <PickMenu className="kind-pick" iconOnly label={`Kind of detail ${n + 1}`} value={item.kind} choices={KINDS} onSelect={kind => patch(item.id, { kind })} />
                    <input id={`f-contact-${item.id}`} aria-label={item.kind} value={item.value} maxLength={LIMITS.contact} placeholder={PLACEHOLDER[item.kind]} autoComplete="off"
                      aria-invalid={bad || undefined} aria-describedby={bad ? `problem-${item.id}` : undefined} onChange={e => patch(item.id, { value: e.target.value })} />
                  </>
                )
              }}
            </ItemList>
            {items.length < MAX_ITEMS && (
              <div className="quick-add" role="group" aria-label="Add a detail">
                {KINDS.filter(k => k.value === 'Other' || !items.some(i => i.kind === k.value)).map(k => (
                  <button key={k.value} type="button" onClick={() => add(k.value)}><Plus aria-hidden="true" /> {k.label}</button>
                ))}
              </div>
            )}
            {settings('contact')}
          </>
        )
      }
      case 'links': {
        const items = s.content.items
        const setItems = (key: string, next: LinkItem[]) => setContent(s, key, { items: next })
        const problem = ({ url }: LinkItem) => !!url.trim() && !webUrl(url) && 'This web address is not complete.'
        const add = (platform: Platform) => {
          const item = { id: newId(), platform, url: '' }
          setItems('add', [...items, item])
          focusSoon(`f-links-${item.id}`)
        }
        const patch = (id: string, p: Partial<LinkItem>) => setItems(id, items.map(i => (i.id === id ? { ...i, ...p } : i)))
        return (
          <>
            <ItemList items={items} noun="Link" onMove={(a, b) => setItems('move', moveTo(items, a, b))} onRemove={item => setItems('remove', items.filter(i => i !== item))} problem={problem}>
              {(item, n) => (
                <>
                  <PickMenu className="kind-pick" iconOnly label={`Site of link ${n + 1}`} value={item.platform} choices={SITES} onSelect={platform => patch(item.id, { platform })} />
                  <input id={`f-links-${item.id}`} type="url" aria-label={`${item.platform} address`} value={item.url} maxLength={LIMITS.url} placeholder={`Paste your ${item.platform === 'Website' ? 'web' : item.platform} address`} autoComplete="off"
                    aria-invalid={!!problem(item) || undefined} aria-describedby={problem(item) ? `problem-${item.id}` : undefined}
                    onChange={e => {
                      const url = e.target.value
                      // A pasted address says which site it is.
                      const site = (e.nativeEvent as InputEvent).inputType === 'insertFromPaste' && siteOf(url)
                      patch(item.id, site ? { url, platform: site } : { url })
                    }} />
                </>
              )}
            </ItemList>
            {items.length < MAX_ITEMS && (
              <div className="field">
                <div className="field-top"><span>Add a link</span></div>
                <div className="quick-add sites" role="group" aria-label="Add a link">
                  {SITES.filter(s => s.value === 'Website' || !items.some(i => i.platform === s.value)).map(s => (
                    <button key={s.value} type="button" aria-label={s.label} title={s.label} onClick={() => add(s.value)}>{s.icon}</button>
                  ))}
                </div>
              </div>
            )}
            <Options label="Shown as" value={doc.style.linkStyle ?? manifest.linkStyle} onSelect={linkStyle => setStyle({ linkStyle })} options={[{ value: 'brand', label: 'Brand' }, { value: 'tiles', label: 'Tiles' }, { value: 'round', label: 'Dots' }, { value: 'outline', label: 'Rings' }, { value: 'pills', label: 'Buttons' }, { value: 'text', label: 'Words' }]} />
            {settings('links')}
          </>
        )
      }
      case 'button': {
        const { label, url } = s.content
        return (
          <>
            <TextField id="button-label" label="Words on it" max={LIMITS.buttonLabel} value={label} onChange={v => setContent(s, 'label', { label: v })} placeholder="Book a call" />
            <TextField id="button-url" label="Opens" type="url" max={LIMITS.url} value={url} onChange={v => setContent(s, 'url', { url: v })} placeholder="cal.com/alex"
              hint="The button shows once it has an address." error={!!url.trim() && !webUrl(url) && !/^mailto:/i.test(url) && 'This is not a complete web address.'} />
            {settings('button')}
          </>
        )
      }
      default: {
        const many = s.type === 'note' ? 4 : s.type === 'quote' ? 2 : undefined
        const placeholder = { signoff: 'Kind regards,', quote: 'Designing calm tools for busy teams', note: 'This message may contain confidential information.' }[s.type]
        return <><TextField id={`${s.type}-text`} label={SECTION_LABELS[s.type]} hideLabel rows={many} max={LIMITS[s.type]} value={s.content.text} placeholder={placeholder} onChange={v => setContent(s, 'text', { text: v })} />{settings(s.type)}</>
      }
    }
  }

  const iconOf = (type: Section['type']) => { const Icon = ICONS[type]; return <Icon /> }

  return (
    <div className="panel-stack">
      {picture('photo')}
      <SectionList
        rows={doc.sections.map(s => ({
          id: s.id, label: SECTION_LABELS[s.type], icon: iconOf(s.type), filled: isFilled(s), summary: summaryOf(s), hidden: !s.visible,
          added: ADDABLE.some(a => a.type === s.type),
          unused: manifest.supports.includes(s.type) ? undefined : `Not shown in ${manifest.name}`,
        }))}
        openId={openId} onOpen={onOpen}
        onMove={(from, to) => setSections('move', all => moveTo(all, from, to))}
        onHide={i => setSections(`hide-${i}`, all => all.map((s, n) => (n === i ? { ...s, visible: !s.visible } : s)))}
        onRemove={i => remove(doc.sections[i])}
        fields={i => fields(doc.sections[i])}
      />
      {picture('logo')}
      <FixedBox openId={openId} onOpen={onOpen} onHide={doc.banner ? () => edit('banner-visible', d => ({ ...d, banner: { ...d.banner!, visible: !d.banner!.visible } })) : undefined}
        row={{ id: 'banner', label: 'Banner', icon: <Megaphone />, filled: !!webUrl(doc.banner?.url ?? ''), hidden: doc.banner?.visible === false, summary: webUrl(doc.banner?.url ?? '') ? doc.banner!.headline.trim() || 'Added' : 'News you can change after pasting' }}>
        {() => <BannerBox doc={doc} edit={edit} onDeleted={onPictureDeleted} onLogin={onLogin} />}
      </FixedBox>
      {whole.length > 0 && (
        <FixedBox row={{ id: 'whole', label: 'Design options', icon: <SlidersHorizontal />, filled: false, hidden: false, summary: `Only in ${manifest.name}` }} openId={openId} onOpen={onOpen}>{() => whole}</FixedBox>
      )}
      {choices.length > 0 && (
        <section className="add-section" aria-labelledby="add-title">
          <h3 id="add-title" className="card-kicker">Add more</h3>
          <ul>
            {choices.map(({ type, about }) => (
              <li key={type}><button type="button" onClick={() => add(type)}>{iconOf(type)}<span><b>{SECTION_LABELS[type]}</b><small>{about}</small></span><Plus /></button></li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
