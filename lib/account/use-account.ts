'use client'
/** Keeps this browser and the account the same: on opening, when you come back to the tab, and a moment after each change. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { UPLOADS_CHANGED, readUploads, setUploads, type Upload } from '@/lib/images/client'
import { clearOriginals } from '@/lib/images/originals'
import { isBlank, newDoc, newId, parseDoc } from '@/lib/signature/doc'
import { eraseStored, place, type useSignatures } from '@/lib/signature/store'
import type { SignatureDoc } from '@/lib/signature/types'
import { AccountError, deleteAccount, erase, list, logIn, logOut, save, who, type ItemKind, type User } from './client'
import { merge, printOf, type Agreed } from './merge'

/** Who this browser saves to, and what both sides last agreed on. Kept beside the signatures. */
export interface Link { id: string; email: string; seen: Record<ItemKind, Record<string, Agreed>> }
export type AccountStatus = 'off' | 'checking' | 'out' | 'in'
export type Saving = 'saved' | 'saving' | 'waiting'

const SAVE_AFTER_MS = 1500
const LOOK_AGAIN_MS = 20_000
const RETRY_MS = 30_000
const fresh = (u: User): Link => ({ id: u.id, email: u.email, seen: { signature: {}, picture: {} } })
/** What is saved: not the id, which names the row. */
const bodyOf = ({ id: _, ...rest }: SignatureDoc) => rest
const asDoc = (id: string, data: unknown) => { const d = parseDoc(data); return d && { ...d, id } }
const isUpload = (v: unknown): v is Upload => !!v && ['kind', 'url', 'id', 'token'].every(k => typeof (v as Record<string, unknown>)[k] === 'string')

export function useAccount({ docs, activeId, link, ready, sync, dropPicture }: Pick<ReturnType<typeof useSignatures>, 'docs' | 'activeId' | 'link' | 'ready' | 'sync' | 'dropPicture'>, notify: (message: string, error?: boolean) => void) {
  const [status, setStatus] = useState<AccountStatus>('checking')
  const [saving, setSaving] = useState<Saving>('saved')
  const [problem, setProblem] = useState('')
  const now = useRef({ docs, activeId, link })
  now.current = { docs, activeId, link }
  const busy = useRef<Promise<boolean> | null>(null)
  const again = useRef<'full' | 'part' | null>(null)
  const looked = useRef(0)
  /** Set while a change waits its turn to be saved. */
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const channel = useRef<BroadcastChannel | null>(null)
  const inside = useRef(false)
  inside.current = status === 'in'

  /** One pass. `full` asks what is in the account; otherwise only changes made here are sent. True = both sides agree. */
  const pass = useCallback(async (full: boolean): Promise<boolean> => {
    const before = now.current.link
    if (!before) return true
    const rows = full ? await list() : null
    if (full) looked.current = Date.now()
    // From here to `sync` nothing waits, so nothing typed can slip in between.
    const link = now.current.link
    if (!link || link.id !== before.id) return false
    const seen = { signature: { ...link.seen.signature }, picture: { ...link.seen.picture } }
    const assumed = (kind: ItemKind) => Object.entries(seen[kind]).map(([id, a]) => ({ id, ...a }))

    const theirs = new Map((rows ?? []).filter(r => r.kind === 'signature').map(r => [r.id, { rev: r.rev, doc: asDoc(r.id, r.data) }]))
    const mine = now.current.docs.filter(d => seen.signature[d.id] || !isBlank(d))
    const steps = merge(mine.map(d => ({ id: d.id, print: printOf(bodyOf(d)) })), seen.signature,
      rows ? [...theirs].map(([id, t]) => ({ id, rev: t.rev, print: t.doc ? printOf(bodyOf(t.doc)) : '' })) : assumed('signature'))
    const put: SignatureDoc[] = [], drop: string[] = [], copies: SignatureDoc[] = []
    let open: string | undefined
    const send: { kind: ItemKind; id: string; rev: number | null; data: object; print: string }[] = [], remove: { kind: ItemKind; id: string; rev: number }[] = []
    for (const s of steps) {
      const here = mine.find(d => d.id === s.id), there = theirs.get(s.id)
      if (s.do === 'agree') { if (s.now) seen.signature[s.id] = s.now; else delete seen.signature[s.id] }
      else if (s.do === 'drop') { drop.push(s.id); delete seen.signature[s.id] }
      else if (s.do === 'erase') remove.push({ kind: 'signature', id: s.id, rev: s.rev })
      else if (s.do === 'push') { if (s.rev === null) delete seen.signature[s.id]; send.push({ kind: 'signature', id: s.id, rev: s.rev, data: bodyOf(here!), print: printOf(bodyOf(here!)) }) }
      else if (there?.doc) {
        if (s.do === 'both') {
          const copy = { ...here!, id: newId(), counts: undefined, label: `${here!.label.slice(0, 22)} (second version)` }
          copies.push(copy)
          // Whoever is writing stays with their own words.
          if (s.id === now.current.activeId) open = copy.id
        }
        put.push(there.doc)
        seen.signature[s.id] = { rev: there.rev, print: printOf(bodyOf(there.doc)) }
      }
    }
    for (const d of copies) send.push({ kind: 'signature', id: d.id, rev: null, data: bodyOf(d), print: printOf(bodyOf(d)) })

    const held = readUploads(), kept = new Map(held.map(u => [u.id, u]))
    const pictures = new Map((rows ?? []).filter(r => r.kind === 'picture' && isUpload(r.data)).map(r => [r.id, { rev: r.rev, data: r.data as unknown as Upload }]))
    for (const s of merge(held.map(u => ({ id: u.id, print: printOf(u) })), seen.picture, rows ? [...pictures].map(([id, p]) => ({ id, rev: p.rev, print: printOf(p.data) })) : assumed('picture'))) {
      const there = pictures.get(s.id)
      if (s.do === 'agree') { if (s.now) seen.picture[s.id] = s.now; else delete seen.picture[s.id] }
      else if (s.do === 'drop') { kept.delete(s.id); delete seen.picture[s.id] }
      else if (s.do === 'erase') remove.push({ kind: 'picture', id: s.id, rev: s.rev })
      else if (s.do === 'push') send.push({ kind: 'picture', id: s.id, rev: s.rev, data: kept.get(s.id)!, print: printOf(kept.get(s.id)) })
      else if (there) { kept.set(s.id, there.data); seen.picture[s.id] = { rev: there.rev, print: printOf(there.data) } }
    }
    if (printOf([...kept.values()]) !== printOf(held)) setUploads([...kept.values()])
    // An empty signature that was only waiting to be filled makes way for real ones.
    if (put.length) drop.push(...now.current.docs.filter(d => isBlank(d) && !seen.signature[d.id]).map(d => d.id))
    const tell = (l: Link) => { now.current.link = l; sync({ link: l }) }
    now.current.link = { ...link, seen }
    sync({ link: now.current.link, put: [...put, ...copies], drop, open })
    // Already so for the next pass, which may start before the page is drawn again.
    now.current.docs = place(now.current.docs, [...put, ...copies], drop)
    if (copies.length) notify('You changed a signature in two places, so both versions were kept.')

    let clean = true
    const record = (kind: ItemKind, id: string, a: Agreed | null) => {
      const l = now.current.link
      if (!l || l.id !== link.id) return
      const part = { ...l.seen[kind] }
      if (a) part[id] = a; else delete part[id]
      tell({ ...l, seen: { ...l.seen, [kind]: part } })
    }
    // Pictures first, so a banner in a signature can be changed wherever that signature arrives.
    for (const x of send.sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'picture' ? -1 : 1))) {
      try { record(x.kind, x.id, { rev: await save(x.kind, x.id, x.data, x.rev), print: x.print }) }
      catch (e) { if (e instanceof AccountError && e.status === 409) clean = false; else throw e }
    }
    for (const x of remove) {
      try { await erase(x.kind, x.id, x.rev); record(x.kind, x.id, null) }
      catch (e) { if (e instanceof AccountError && e.status === 409) clean = false; else throw e }
    }
    return clean
  }, [sync, notify])

  /** Runs passes one after another until both sides agree. False = not everything reached the account. */
  const run = useCallback((full: boolean): Promise<boolean> => {
    if (busy.current) { if (full || !again.current) again.current = full ? 'full' : 'part'; return busy.current }
    const work = async () => {
      setSaving('saving')
      try {
        let next: 'full' | 'part' | null = full ? 'full' : 'part'
        for (let tries = 0; next && tries < 6; tries++) {
          again.current = null
          const clean: boolean = await pass(next === 'full')
          next = clean ? again.current : 'full'
        }
        setSaving(next ? 'waiting' : timer.current ? 'saving' : 'saved'); setProblem('')
        return !next
      } catch (e) {
        setSaving('waiting')
        const status = e instanceof AccountError ? e.status : -1
        if (status === 401) setStatus('out')
        setProblem(e instanceof Error ? e.message : '')
        if (status === 413) notify(e instanceof Error ? e.message : '', true)
        return false
      } finally { busy.current = null }
    }
    return (busy.current = work())
  }, [pass, notify])

  /** Starts saving to this person's account. What belongs to someone else's is put aside first. */
  const join = useCallback((user: User) => {
    const { link, docs } = now.current
    let next = link
    if (link && link.id !== user.id) {
      // The same address with a new account: the old one was deleted, and these signatures are still theirs.
      const same = link.email === user.email
      const changed = (d: SignatureDoc) => same || !isBlank(d) && link.seen.signature[d.id]?.print !== printOf(bodyOf(d))
      const unsaved = docs.filter(changed)
      const bring = same || unsaved.length > 0 && confirm(`This browser still has changes that were not saved to ${link.email}.\n\nOK adds them to ${user.email}. Cancel deletes them.`)
      setUploads(readUploads().filter(u => !link.seen.picture[u.id]))
      sync({ drop: docs.filter(d => !bring || !changed(d)).map(d => d.id), put: [] })
      now.current.docs = bring ? unsaved : []
      next = null
    }
    now.current.link = next ? { ...next, email: user.email } : fresh(user)
    sync({ link: now.current.link })
    setStatus('in')
    return run(true)
  }, [run, sync])

  useEffect(() => {
    if (!ready) return
    let here = true
    void who().then(a => {
      if (!here) return
      if (!a.ready) setStatus('off')
      else if (a.user) void join(a.user)
      else setStatus('out')
    }).catch(() => { if (here) { setStatus(now.current.link ? 'out' : 'off'); setProblem('Your account could not be reached. Your work is still saved in this browser.') } })
    return () => { here = false }
  }, [ready, join])

  // Another tab logged in or out.
  useEffect(() => {
    if (typeof BroadcastChannel === 'undefined') return
    channel.current = new BroadcastChannel('signature-studio-account')
    channel.current.onmessage = () => location.reload()
    return () => channel.current?.close()
  }, [])

  // A moment after each change.
  const prints = useRef('')
  const soon = useCallback(() => {
    setSaving(s => (s === 'waiting' ? s : 'saving'))
    clearTimeout(timer.current)
    timer.current = setTimeout(() => { timer.current = undefined; void run(false) }, SAVE_AFTER_MS)
  }, [run])
  useEffect(() => {
    if (status !== 'in') return
    window.addEventListener(UPLOADS_CHANGED, soon)
    return () => { window.removeEventListener(UPLOADS_CHANGED, soon); clearTimeout(timer.current); timer.current = undefined }
  }, [status, soon])
  useEffect(() => {
    if (status !== 'in') return
    const print = docs.map(d => d.id + printOf(bodyOf(d))).join()
    if (prints.current && prints.current !== print) soon()
    prints.current = print
  }, [docs, status, soon])

  // Coming back to the tab, or back online.
  useEffect(() => {
    if (status !== 'in') return
    const look = () => { if (document.visibilityState === 'visible' && Date.now() - looked.current > LOOK_AGAIN_MS) void run(true) }
    const online = () => void run(true)
    window.addEventListener('focus', look); document.addEventListener('visibilitychange', look); window.addEventListener('online', online)
    return () => { window.removeEventListener('focus', look); document.removeEventListener('visibilitychange', look); window.removeEventListener('online', online) }
  }, [status, run])
  useEffect(() => {
    if (status !== 'in' || saving !== 'waiting') return
    const t = setInterval(() => void run(true), RETRY_MS)
    return () => clearInterval(t)
  }, [status, saving, run])

  const enter = useCallback(async (email: string, code: string) => {
    const user = await logIn(email, code)
    void join(user).then(() => channel.current?.postMessage('in'))
  }, [join])

  /** Leaves nothing of the account behind in this browser. False = the person chose to stay. */
  const leave = useCallback(async () => {
    if (inside.current) {
      // Whatever is on its way first, then one last look.
      await busy.current
      if (!(await run(true)) && inside.current && !confirm('Your latest changes have not reached your account yet. Log out anyway and lose them?')) return false
    }
    await logOut()
    const { link, docs } = now.current
    setStatus('out'); setSaving('saved')
    setUploads(readUploads().filter(u => !link?.seen.picture[u.id]))
    eraseStored()
    sync({ link: null, drop: docs.map(d => d.id), put: [newDoc()] })
    await clearOriginals().catch(() => {})
    setTimeout(() => channel.current?.postMessage('out'), 100)
    return true
  }, [run, sync])

  /** The account and its pictures go; the signatures stay in this browser. */
  const close = useCallback(async (email: string) => {
    await busy.current
    await deleteAccount(email)
    const gone = readUploads().filter(u => now.current.link?.seen.picture[u.id])
    setStatus('out'); setSaving('saved')
    setUploads(readUploads().filter(u => !gone.some(g => g.id === u.id)))
    for (const u of gone) dropPicture(u.url)
    sync({ link: null })
    setTimeout(() => channel.current?.postMessage('out'), 100)
  }, [sync, dropPicture])

  return { status, saving, problem, email: link?.email ?? '', enter, leave, close, retry: () => run(true) }
}
export type Account = ReturnType<typeof useAccount>
