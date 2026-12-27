/** What a visitor sees at somebody's address. Coloured by the signature itself, so no two pages need look alike. */
import type { CSSProperties, ReactNode } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Globe, Info, Mail, MapPin, MessageCircle, Phone, Smartphone, UserRoundPlus } from 'lucide-react'
import { Brand } from '@/components/landing'
import { nameOf } from '@/lib/pages/page'
import { blocksFor } from '@/lib/signature/brand'
import { onColor } from '@/lib/signature/color'
import { sectionOf } from '@/lib/signature/doc'
import { getTemplate } from '@/lib/signature/registry'
import { LOCAL_ICONS, LOGO, buttonsOf, isEmail, linkUrl, renderSignature, webUrl, whatsapp } from '@/lib/signature/render'
import type { ContactItem, SignatureDoc } from '@/lib/signature/types'
import { PageCard } from './page-card'
import { QrCode } from './qr-code'
import { ShareButton } from './share-button'

const plain = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '')
const WAYS: Record<ContactItem['kind'], { icon: ReactNode; does: string; to: (v: string) => string }> = {
  Email: { icon: <Mail />, does: 'Email', to: v => (isEmail(v) ? `mailto:${encodeURIComponent(v).replace(/%40/g, '@')}` : '') },
  Phone: { icon: <Phone />, does: 'Call', to: v => { const n = v.replace(/\(0\)/, '').replace(/[^\d+]/g, ''); return n.length > 4 ? `tel:${n}` : '' } },
  Mobile: { icon: <Smartphone />, does: 'Call mobile', to: v => WAYS.Phone.to(v) },
  WhatsApp: { icon: <MessageCircle />, does: 'WhatsApp', to: whatsapp },
  Website: { icon: <Globe />, does: 'Website', to: webUrl },
  Address: { icon: <MapPin />, does: 'Find on a map', to: v => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(v)}` },
  Other: { icon: <Info />, does: 'Also', to: () => '' },
}
/** Links people wrote themselves: opened beside this page, and not vouched for to search engines. */
const away = (href: string) => (/^https?:/.test(href) ? { target: '_blank', rel: 'noopener noreferrer nofollow ugc' } : {})

export function PersonPage({ doc, url, name: address, contact }: { doc: SignatureDoc; url: string; name: string; contact?: string }) {
  const name = nameOf(doc), who = sectionOf(doc, 'identity')!.content
  const colours = blocksFor(doc.palette, getTemplate(doc.template).colors)
  const ways = (sectionOf(doc, 'contact')?.content.items ?? []).map(i => ({ ...i, value: i.value.trim(), ...WAYS[i.kind], href: WAYS[i.kind].to(i.value.trim()) }))
  const links = (sectionOf(doc, 'links')?.content.items ?? []).flatMap(l => { const href = linkUrl(l); return href ? [{ ...l, href }] : [] })
  const buttons = buttonsOf(doc)
  const look = { bare: true, icons: LOCAL_ICONS }
  return (
    <div className="person" style={{ '--deep': colours.deep, '--tint': colours.tint, '--fill': colours.fill, '--on-fill': onColor(colours.fill) } as CSSProperties}>
      <main>
        <div className="person-stage">
          <PageCard wide={getTemplate(doc.template).wide} html={renderSignature(doc, look)} still={renderSignature(doc, { ...look, still: true })} />
        </div>
        <div className="person-body">
          <div className="person-reach">
            <h1>{name}</h1>
            {(who.title.trim() || who.organization.trim()) && <p className="person-work">{[who.title.trim(), who.organization.trim()].filter(Boolean).join(', ')}</p>}
            <div className="person-main">
              <a className="person-save" href={`/${address}/card`}><UserRoundPlus /> Save contact</a>
              <ShareButton url={url} title={name} />
            </div>
            {buttons.length > 0 && <div className="person-buttons">{buttons.map(b => <a key={b.slot} href={b.href} {...away(b.href)}>{b.label} <ArrowUpRight /></a>)}</div>}
            {ways.length > 0 && (
              <ul className="person-ways">
                {ways.map(w => {
                  const inside = <><i aria-hidden="true">{w.icon}</i><span><small>{w.does}</small><b>{w.kind === 'Website' ? plain(w.value) : w.value}</b></span></>
                  return <li key={w.id}>{w.href ? <a href={w.href} {...away(w.href)}>{inside}</a> : <div>{inside}</div>}</li>
                })}
              </ul>
            )}
            {links.length > 0 && (
              <ul className="person-links">
                {links.map(l => <li key={l.id}><a href={l.href} {...away(l.href)} style={{ background: LOGO[l.platform][1] ?? colours.deep }}><img src={`${LOCAL_ICONS}${LOGO[l.platform][0]}-w.png`} alt="" width={18} height={18} /> {l.platform}</a></li>)}
              </ul>
            )}
          </div>
          <aside className="person-code">
            <QrCode url={url} label={`QR code for ${plain(url)}`} />
            <p><b>{plain(url)}</b>Scan it to open this page on a phone.</p>
          </aside>
        </div>
      </main>
      <footer className="person-foot">
        <div><Brand /><p>A free email signature, and a page like this one.</p></div>
        <Link href="/designs" className="button light">Make yours</Link>
        <nav aria-label="About this page">
          <Link href="/privacy#page">Privacy</Link>
          {contact && <a href={`mailto:${contact}?subject=${encodeURIComponent(`Report the page /${address}`)}`}>Report this page</a>}
        </nav>
      </footer>
    </div>
  )
}
