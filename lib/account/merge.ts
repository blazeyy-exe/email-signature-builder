/**
 * Decides what to do when this browser and the account differ. Three things are
 * compared: what is here, what is in the account, and what both held when they
 * last agreed. Nothing written is ever dropped: when both sides changed the
 * same signature, both are kept.
 */
import { fingerprint } from '@/lib/signature/doc'

export interface Agreed { rev: number; print: string }
export type Step =
  /** Take the account's version. */
  | { do: 'pull'; id: string }
  /** Gone from the account and unchanged here. */
  | { do: 'drop'; id: string }
  /** Save this browser's version; `rev` null = it is new there. */
  | { do: 'push'; id: string; rev: number | null }
  | { do: 'erase'; id: string; rev: number }
  /** Changed on both sides. */
  | { do: 'both'; id: string }
  /** The same on both sides, or gone from both. */
  | { do: 'agree'; id: string; now: Agreed | null }

export function merge(here: { id: string; print: string }[], agreed: Record<string, Agreed>, there: { id: string; rev: number; print: string }[]): Step[] {
  const H = new Map(here.map(x => [x.id, x])), T = new Map(there.map(x => [x.id, x])), steps: Step[] = []
  for (const id of new Set([...T.keys(), ...H.keys(), ...Object.keys(agreed)])) {
    const h = H.get(id), t = T.get(id), a = Object.hasOwn(agreed, id) ? agreed[id] : undefined
    const mine = !!h && h.print !== a?.print, theirs = !!t && t.rev !== a?.rev
    if (h && t) {
      if (h.print === t.print) { if (mine || theirs) steps.push({ do: 'agree', id, now: { rev: t.rev, print: t.print } }) }
      else if (mine && theirs) steps.push({ do: 'both', id })
      else if (mine) steps.push({ do: 'push', id, rev: t.rev })
      else if (theirs) steps.push({ do: 'pull', id })
    }
    else if (t) steps.push(a && !theirs ? { do: 'erase', id, rev: t.rev } : { do: 'pull', id })
    else if (h) steps.push(a && !mine ? { do: 'drop', id } : { do: 'push', id, rev: null })
    else steps.push({ do: 'agree', id, now: null })
  }
  return steps
}

/** The same for the same content, whatever order it was stored in. The ids of fields are made afresh each time one is read, so they do not count. */
export function printOf(value: unknown): string {
  const tidy = (v: unknown, list = ''): unknown => {
    if (Array.isArray(v)) return v.map(x => tidy(x, list))
    if (!v || typeof v !== 'object') return v
    return Object.entries(v).filter(([k, x]) => x !== undefined && !(k === 'id' && list)).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, tidy(x, k === 'sections' || k === 'items' ? k : '')])
  }
  const text = JSON.stringify(tidy(value))
  return `${fingerprint(text)}-${text.length}`
}
