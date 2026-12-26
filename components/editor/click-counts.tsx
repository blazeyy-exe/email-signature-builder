'use client'
/**
 * Counting clicks on the buttons and the banner. A counted link goes through
 * this site, which adds one to that day's number and sends the reader on.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { addLink, changeLink, listLinks, type LinkCount } from '@/lib/account/client'
import type { AccountStatus } from '@/lib/account/use-account'
import { sectionOf } from '@/lib/signature/doc'
import { HOME, webUrl } from '@/lib/signature/render'
import { COUNT_SLOTS, type Counted, type CountSlot, type SignatureDoc } from '@/lib/signature/types'
import { SwitchRow } from './controls'

const SETTLE_MS = 900
/** Where each counted link leads now. Email addresses are not web pages, so they cannot be counted. */
const leadsTo = (doc: SignatureDoc, slot: CountSlot) => {
  const b = sectionOf(doc, 'button')?.content
  return webUrl((slot === 'banner' ? doc.banner?.link : slot === 'button' ? b?.url : b?.second?.url) ?? '')
}
const messageOf = (e: unknown) => (e instanceof Error ? e.message : 'That did not work. Try again in a moment.')

export function useClicks(doc: SignatureDoc, patch: (id: string, p: Partial<SignatureDoc>) => void, status: AccountStatus) {
  const [seen, setSeen] = useState<Record<string, LinkCount> | null>(null)
  const [busy, setBusy] = useState<CountSlot | null>(null)
  const [problem, setProblem] = useState('')
  const now = useRef(doc)
  now.current = doc
  /** Set on whichever signature it was for, even if another is open by now. */
  const keep = useCallback((of: SignatureDoc, slot: CountSlot, c: Counted) => {
    const d = now.current.id === of.id ? now.current : of
    patch(d.id, { counts: { ...d.counts, [slot]: c } })
  }, [patch])

  const refresh = useCallback(async () => {
    try { setSeen(Object.fromEntries((await listLinks()).map(l => [l.id, l]))) } catch { /* the numbers can wait */ }
  }, [])
  const using = !!doc.counts
  useEffect(() => {
    if (status !== 'in' || !using) return
    void refresh()
    const look = () => { if (document.visibilityState === 'visible') void refresh() }
    document.addEventListener('visibilitychange', look)
    return () => document.removeEventListener('visibilitychange', look)
  }, [status, using, refresh])

  // A changed address is told to the site first. Until it knows, the signature uses the plain address.
  const behind = COUNT_SLOTS.filter(s => { const c = doc.counts?.[s], url = leadsTo(doc, s); return c?.on && url && c.url !== url }).map(s => `${s} ${doc.counts![s]!.id} ${leadsTo(doc, s)}`).join('\n')
  useEffect(() => {
    if (status !== 'in' || !behind) return
    const t = setTimeout(async () => {
      const of = now.current
      for (const line of behind.split('\n')) {
        const [slot, id, url] = line.split(' ') as [CountSlot, string, string]
        try { await changeLink(id, url); keep(of, slot, { id, on: true, url }); setProblem('') }
        catch (e) { setProblem(messageOf(e)) }
      }
    }, SETTLE_MS)
    return () => clearTimeout(t)
  }, [behind, status, keep])

  const toggle = async (slot: CountSlot) => {
    const of = now.current, c = of.counts?.[slot], url = leadsTo(of, slot)
    setProblem('')
    if (c) return keep(of, slot, { ...c, on: !c.on })
    setBusy(slot)
    try { keep(of, slot, { id: await addLink(url), on: true, url }); void refresh() }
    catch (e) { setProblem(messageOf(e)) }
    setBusy(null)
  }
  return { status, seen, busy, problem, toggle }
}
export type Clicks = ReturnType<typeof useClicks>

const many = (n: number) => `${n.toLocaleString('en')} ${n === 1 ? 'click' : 'clicks'}`

export function ClickCount({ clicks, doc, slot, onLogin }: { clicks: Clicks; doc: SignatureDoc; slot: CountSlot; onLogin?: () => void }) {
  const url = leadsTo(doc, slot), c = doc.counts?.[slot]
  if (clicks.status === 'off' || clicks.status === 'checking' || !HOME) return c?.on || slot === 'second' || clicks.status === 'checking' ? null : <p className="field-hint count-off">Click counts need accounts and a public address, which are not set up on this site yet.</p>
  if (clicks.status === 'out') return (
    <div className="save-offer"><p>{c?.on ? 'Log in to see how often this was clicked.' : 'Log in to count how often this is clicked.'}</p>{onLogin && <button type="button" className="button outline compact" onClick={onLogin}>Log in</button>}</div>
  )
  const found = c && clicks.seen?.[c.id], foreign = c?.on && clicks.seen && !found && c.url === url
  return (
    <div className="click-count">
      <SwitchRow label="Count clicks" checked={!!c?.on} disabled={!c?.on && (!url || clicks.busy === slot)} onToggle={() => void clicks.toggle(slot)}
        hint={url ? 'Only the number per day. Nothing about who clicked.' : 'Works once it opens a web page.'} />
      {c && found && <p className="click-total"><b>{many(found.total)}</b><span>{many(found.week)} in the last 7 days</span></p>}
      {foreign && <p className="field-hint">This is counted in another account.</p>}
      {c?.on && !foreign && <p className="field-hint">Copy your signature again after turning this on. From then on, changing the address here also changes it in emails you have already sent. Mail security checks can add a few clicks.</p>}
      {clicks.problem && <p className="field-hint error" role="alert">{clicks.problem}</p>}
    </div>
  )
}
