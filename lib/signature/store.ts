'use client'
/** The drawer of signatures: kept in this browser, saved as you type, with undo. */
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { isBlank, newDoc, parseDoc } from './doc'
import type { SignatureDoc } from './types'

const KEY = 'signature-studio-v2'
const OLD_KEY = 'signature-studio-v1'
/** What the landing page hands over: a name typed there, or a design picked. */
export const START_KEY = 'signature-studio-start'
const NAME_KEY = 'signature-studio-name'

/** Hands the studio a name and a design to begin with. In a private window it simply starts empty. */
export function startWith(name: string, template?: string) {
  const typed = name.trim()
  try { if (typed || template) sessionStorage.setItem(START_KEY, JSON.stringify({ name: typed || undefined, template })) } catch { /* no storage */ }
}
/** The name typed on one public page, for the next. It lasts as long as the tab. */
export function keepName(name: string) {
  try { sessionStorage.setItem(NAME_KEY, name) } catch { /* no storage */ }
}
export function keptName() {
  try { return sessionStorage.getItem(NAME_KEY) ?? '' } catch { return '' }
}
const MAX_UNDO = 100
/** Typing within this time is one step back. */
const SAME_STEP_MS = 700

/** Who this browser saves to. Kept with the signatures, so the two never disagree after a reload. */
import type { Link } from '@/lib/account/use-account'
interface State { link: Link | null; docs: SignatureDoc[]; activeId: string; past: SignatureDoc[]; future: SignatureDoc[]; last: { key: string; at: number } | null }
type Action =
  | { type: 'load'; docs: SignatureDoc[]; activeId: string; link: Link | null }
  /** What the account sends: signatures to put in place or add, ones gone, and which to have open now. */
  | { type: 'sync'; link?: Link | null; put?: SignatureDoc[]; drop?: string[]; open?: string }
  | { type: 'edit'; change: (d: SignatureDoc) => SignatureDoc; key: string; at: number }
  /** Bookkeeping that is not an edit (a copy made, a new label): no undo step. */
  | { type: 'patch'; id: string; patch: Partial<SignatureDoc> }
  /** A picture that is gone for good: out of every signature, and out of undo. */
  | { type: 'dropPicture'; url: string }
  | { type: 'undo' } | { type: 'redo' }
  | { type: 'open'; id: string } | { type: 'add'; doc: SignatureDoc } | { type: 'remove'; id: string }

const fresh = { past: [], future: [], last: null }

export function place(docs: SignatureDoc[], put: SignatureDoc[] = [], drop: string[] = []) {
  const fresh = new Map(put.map(d => [d.id, d]))
  const kept = docs.filter(d => fresh.has(d.id) || !drop.includes(d.id)).map(d => fresh.get(d.id) ?? d)
  return [...kept, ...put.filter(d => !kept.includes(d))]
}

function reduce(s: State, a: Action): State {
  const active = s.docs.find(d => d.id === s.activeId)!
  const replace = (doc: SignatureDoc) => s.docs.map(d => (d.id === doc.id ? doc : d))
  // A copy, a rename or a click counter is not taken back with the design.
  const restore = (doc: SignatureDoc) => replace({ ...doc, label: active.label, copied: active.copied, counts: active.counts })
  switch (a.type) {
    case 'load': return { docs: a.docs, activeId: a.activeId, link: a.link, ...fresh }
    case 'sync': {
      const link = a.link === undefined ? s.link : a.link
      if (!a.put?.length && !a.drop?.length) return { ...s, link }
      const docs = place(s.docs, a.put, a.drop)
      if (!docs.length) docs.push(newDoc())
      if (a.open && docs.some(d => d.id === a.open)) return { ...s, link, docs, activeId: a.open, ...fresh }
      const stays = docs.some(d => d.id === s.activeId)
      return { ...s, link, docs, ...(stays && !a.put?.some(d => d.id === s.activeId) ? {} : { activeId: stays ? s.activeId : docs[0].id, ...fresh }) }
    }
    case 'edit': {
      const next = a.change(active)
      if (next === active) return s
      const same = s.last?.key === a.key && a.at - s.last.at < SAME_STEP_MS
      return { ...s, docs: replace(next), past: same ? s.past : [...s.past, active].slice(-MAX_UNDO), future: [], last: { key: a.key, at: a.at } }
    }
    case 'patch': return { ...s, docs: s.docs.map(d => (d.id === a.id ? { ...d, ...a.patch } : d)) }
    case 'dropPicture': {
      const without = (d: SignatureDoc): SignatureDoc => (['photo', 'logo'] as const).reduce((x, k) => (x[k].url === a.url ? { ...x, [k]: { ...x[k], url: '' } } : x), d.banner?.url === a.url ? { ...d, banner: { ...d.banner, url: '' } } : d)
      return { ...s, docs: s.docs.map(without), past: s.past.map(without), future: s.future.map(without) }
    }
    case 'undo': return s.past.length ? { ...s, docs: restore(s.past.at(-1)!), past: s.past.slice(0, -1), future: [active, ...s.future], last: null } : s
    case 'redo': return s.future.length ? { ...s, docs: restore(s.future[0]), past: [...s.past, active], future: s.future.slice(1), last: null } : s
    case 'open': return { ...s, activeId: a.id, ...fresh }
    case 'add': return { ...s, docs: [...s.docs, a.doc], activeId: a.doc.id, ...fresh }
    case 'remove': {
      const docs = s.docs.filter(d => d.id !== a.id)
      if (!docs.length) docs.push(newDoc())
      return s.activeId === a.id ? { ...s, docs, activeId: docs[0].id, ...fresh } : { ...s, docs }
    }
  }
}

/** What came along from the page before: a design, a name, or nothing. */
type Arrived = 'design' | 'name' | null

/** A signature keeps its id from one visit to the next, as that is its name in the account. */
function readDocs(raw: unknown[]): SignatureDoc[] {
  const taken = new Set<string>()
  return raw.flatMap(r => {
    const d = parseDoc(r), id = (r as { id?: unknown } | null)?.id
    if (!d) return []
    const own = typeof id === 'string' && /^[a-z0-9]{1,40}$/.test(id) && !taken.has(id) ? id : d.id
    taken.add(own)
    return [{ ...d, id: own }]
  })
}
function readLink(v: unknown): Link | null {
  const l = v as Link | null
  return l && typeof l.id === 'string' && typeof l.email === 'string' && l.seen?.signature && l.seen.picture ? l : null
}

function read(): { docs: SignatureDoc[]; activeId: string; arrived: Arrived; link: Link | null } {
  let link: Link | null = null
  let arrived: Arrived = null
  let docs: SignatureDoc[] = []
  let at = 0
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (Array.isArray(stored?.docs)) {
      docs = readDocs(stored.docs)
      link = readLink(stored.account)
      at = Number.isInteger(stored.active) ? stored.active : 0
    } else {
      const old = parseDoc(JSON.parse(localStorage.getItem(OLD_KEY) ?? 'null'))
      if (old) docs = [old]
    }
  } catch { /* unreadable: start afresh */ }
  if (!docs.length) docs = [newDoc()]
  let active = docs[at] ?? docs[0]
  try {
    const start = JSON.parse(sessionStorage.getItem(START_KEY) ?? 'null')
    sessionStorage.removeItem(START_KEY)
    if (start) {
      // A name typed on the landing page never overwrites a signature already made.
      if (start.name && !isBlank(active)) docs.push((active = newDoc('New signature')))
      const name = typeof start.name === 'string' ? start.name.slice(0, 80) : ''
      const made = parseDoc({ ...active, template: start.template ?? active.template,
        sections: active.sections.map(s => (name && s.type === 'identity' ? { ...s, content: { ...s.content, name } } : s)) })
      const next = made && { ...made, id: active.id }
      if (next) arrived = start.template ? 'design' : 'name'
      if (next) { docs = docs.map(d => (d === active ? next : d)); active = next }
    }
  } catch { /* nothing handed over */ }
  return { docs, activeId: active.id, arrived, link }
}

/** Takes the signatures out of this browser at once, so a tab that reloads right after cannot bring them back. */
export function eraseStored() {
  try { localStorage.removeItem(KEY); localStorage.removeItem(OLD_KEY) } catch { /* no storage */ }
}

export function useSignatures() {
  const [state, dispatch] = useReducer(reduce, null, () => { const doc = newDoc(); return { docs: [doc], activeId: doc.id, link: null, ...fresh } })
  const [ready, setReady] = useState(false)
  const [saveFailed, setSaveFailed] = useState(false)
  const [arrived, setArrived] = useState<Arrived>(null)
  const loaded = useRef(false)
  useEffect(() => {
    if (loaded.current) return
    loaded.current = true
    const { arrived, ...kept } = read()
    dispatch({ type: 'load', ...kept })
    setArrived(arrived)
    setReady(true)
  }, [])

  useEffect(() => {
    if (!ready) return
    try {
      localStorage.setItem(KEY, JSON.stringify({ version: 2, active: state.docs.findIndex(d => d.id === state.activeId), docs: state.docs, ...(state.link && { account: state.link }) }))
      setSaveFailed(false)
    } catch {
      setSaveFailed(true)
    }
  }, [ready, state.docs, state.activeId, state.link])

  /** `key` names what is edited, so typing in one field is one undo step. */
  const edit = useCallback((key: string, change: (d: SignatureDoc) => SignatureDoc) => dispatch({ type: 'edit', key, change, at: Date.now() }), [])
  const actions = useMemo(() => ({
    undo: () => dispatch({ type: 'undo' }),
    redo: () => dispatch({ type: 'redo' }),
    open: (id: string) => dispatch({ type: 'open', id }),
    add: (doc: SignatureDoc) => dispatch({ type: 'add', doc }),
    remove: (id: string) => dispatch({ type: 'remove', id }),
    sync: (change: Omit<Extract<Action, { type: 'sync' }>, 'type'>) => dispatch({ type: 'sync', ...change }),
    dropPicture: (url: string) => dispatch({ type: 'dropPicture', url }),
    patch: (id: string, patch: Partial<SignatureDoc>) => dispatch({ type: 'patch', id, patch }),
  }), [])
  return { ...state, doc: state.docs.find(d => d.id === state.activeId)!, ready, arrived, saveFailed, edit, ...actions }
}
