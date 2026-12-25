/** Asks this site's server about the account. The browser never sees a login key. */
import type { Item, ItemKind, User } from './supabase'
export type { Item, ItemKind, User }

export class AccountError extends Error {
  /** 0 = no connection. */
  constructor(message: string, readonly status: number) { super(message) }
}
async function ask<T>(path: string, method = 'GET', body?: object): Promise<T> {
  const res = await fetch(`/api/account${path}`, { method, ...(body && { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) }) })
    .catch(() => { throw new AccountError('No connection. Check your internet and try again.', 0) })
  const answer = await res.json().catch(() => ({}))
  if (!res.ok) throw new AccountError(answer.error ?? 'That did not work. Try again in a moment.', res.status)
  return answer
}
export const who = () => ask<{ ready: boolean; user: User | null }>('')
export const sendCode = (email: string) => ask('/code', 'POST', { email })
export const logIn = (email: string, code: string) => ask<{ user: User }>('/verify', 'POST', { email, code }).then(a => a.user)
export const logOut = () => ask('/out', 'POST', {})
export const deleteAccount = (email: string) => ask('', 'DELETE', { email })
export const list = () => ask<{ items: Item[] }>('/items').then(a => a.items)
export const save = (kind: ItemKind, id: string, data: object, rev: number | null) => ask<{ rev: number }>('/items', 'PUT', { kind, id, data, rev }).then(a => a.rev)
export const erase = (kind: ItemKind, id: string, rev: number) => ask('/items', 'DELETE', { kind, id, rev })
