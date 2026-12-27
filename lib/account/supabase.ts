/**
 * Talks to Supabase, which sends the login codes and keeps the accounts.
 * Server only: the secret key must never reach a browser, and neither do the
 * login tokens, which live in cookies that page scripts cannot read.
 *
 * What a person saves is asked for with their own token and the publishable
 * key, so the database's own rules decide whose rows they get. The secret key
 * is only for sending codes, counting tries, and deleting an account.
 */
import 'server-only'
import { createHmac } from 'node:crypto'
import { cookies } from 'next/headers'

export interface Keys { url: string; open: string; secret: string }
export function keys(): Keys | null {
  const url = process.env.SUPABASE_URL?.trim().replace(/\/+$/, ''), open = process.env.SUPABASE_PUBLISHABLE_KEY?.trim(), secret = process.env.SUPABASE_SECRET_KEY?.trim()
  return url && /^https:\/\/[\w.-]+$/.test(url) && open && secret && open !== secret ? { url, open, secret } : null
}

/** Supabase could not be reached or could not answer. Nothing is known about the login. */
export class Unavailable extends Error {}
export class Refused extends Error {
  constructor(readonly status: number, readonly code: string) { super(`Supabase ${status} ${code}`) }
}

async function call<T>(k: Keys, path: string, o: { method?: string; body?: object; as: 'site' | 'visitor' | { token: string }; headers?: Record<string, string> }): Promise<T> {
  const key = o.as === 'site' ? k.secret : k.open
  // The older keys are tokens themselves and are also expected as one.
  const bearer = typeof o.as === 'object' ? o.as.token : key.startsWith('eyJ') ? key : ''
  if (typeof o.as === 'object' && !bearer) throw new Refused(401, 'no_token')
  let res: Response
  try {
    res = await fetch(k.url + path, {
      method: o.method ?? 'GET', cache: 'no-store', signal: AbortSignal.timeout(12_000),
      headers: { apikey: key, ...(bearer && { authorization: `Bearer ${bearer}` }), ...(o.body && { 'content-type': 'application/json' }), ...o.headers },
      body: o.body && JSON.stringify(o.body),
    })
  } catch (e) { throw new Unavailable(e instanceof Error ? e.message : 'no answer') }
  const text = await res.text().catch(() => '')
  let body: unknown = null
  try { body = text ? JSON.parse(text) : null } catch { /* not from Supabase itself */ }
  if (res.ok) return body as T
  const said = (body ?? {}) as { error_code?: unknown; code?: unknown }
  const code = String(said.error_code ?? said.code ?? '').slice(0, 60)
  if (res.status >= 500 || !body) throw new Unavailable(`${path.split('?')[0]} ${res.status} ${code}`)
  throw new Refused(res.status, code)
}

/* ---- counting tries ---- */

/** Counted in the database, so it holds however many copies of the server run. Names are scrambled: no address is kept. */
const scramble = (k: Keys, name: string) => { const [what, ...who] = name.split(':'); return `${what}:${createHmac('sha256', k.secret).update(who.join(':')).digest('base64url').slice(0, 32)}` }
/** True while this has happened no more than `most` times in the last `seconds`. Counts this one. */
export const takeTurn = async (k: Keys, name: string, most: number, seconds: number) =>
  (await call<boolean>(k, '/rest/v1/rpc/take_turn', { method: 'POST', as: 'site', body: { p_name: scramble(k, name), p_most: most, p_seconds: seconds } })) === true
export const forgetTurns = (k: Keys, name: string) => call(k, '/rest/v1/rpc/forget_turns', { method: 'POST', as: 'site', body: { p_name: scramble(k, name) } })

/* ---- logging in ---- */

export interface User { id: string; email: string }
interface Tokens { access_token: string; refresh_token: string; user?: { id?: string; email?: string } }
/** So that Supabase counts each visitor, not this server, against its own limits. Turned on there; see the README. */
const from = (ip: string): Record<string, string> => (/^[0-9a-f.:]{3,45}$/i.test(ip) ? { 'sb-forwarded-for': ip } : {})

/** Sends a code. A first login and a later one are the same request, so the answer never tells which it was. */
export const sendCode = (k: Keys, email: string, ip: string) => call(k, '/auth/v1/otp', { method: 'POST', as: 'site', headers: from(ip), body: { email, create_user: true } })

export async function checkCode(k: Keys, email: string, token: string, ip: string): Promise<User> {
  const t = await call<Tokens>(k, '/auth/v1/verify', { method: 'POST', as: 'site', headers: from(ip), body: { type: 'email', email, token } })
  if (!t?.access_token || !t.refresh_token || !t.user?.id) throw new Unavailable('verify: no login came back')
  await keep(t)
  return { id: t.user.id, email: t.user.email ?? email }
}

const ACCESS = 'ss-access', REFRESH = 'ss-refresh', PATH = '/api/account'
const cookie = { httpOnly: true, sameSite: 'lax', path: PATH, secure: process.env.NODE_ENV === 'production' } as const
const HALF_YEAR = 180 * 86_400

async function keep(t: Tokens) {
  const jar = await cookies()
  jar.set(ACCESS, t.access_token, { ...cookie, maxAge: HALF_YEAR })
  jar.set(REFRESH, t.refresh_token, { ...cookie, maxAge: HALF_YEAR })
}
export async function forget() {
  const jar = await cookies()
  for (const name of [ACCESS, REFRESH]) jar.set(name, '', { ...cookie, maxAge: 0 })
}

/** When a token runs out. Read without checking it: Supabase checks it on every request. */
function endsAt(token: string) {
  try { return Number(JSON.parse(Buffer.from(token.split('.')[1], 'base64url').toString()).exp) * 1000 || 0 } catch { return 0 }
}
/** Two requests at once share one renewal, as each renewal key works once. */
const renewing = new Map<string, Promise<Tokens>>()

/** This visitor's token, renewed when it is about to run out, or null when nobody is logged in. */
export async function session(k: Keys): Promise<string | null> {
  const jar = await cookies()
  const access = jar.get(ACCESS)?.value, refresh = jar.get(REFRESH)?.value
  if (access && endsAt(access) > Date.now() + 30_000) return access
  if (!refresh) return null
  let turn = renewing.get(refresh)
  if (!turn) {
    turn = call<Tokens>(k, '/auth/v1/token?grant_type=refresh_token', { method: 'POST', as: 'site', body: { refresh_token: refresh } })
    renewing.set(refresh, turn)
    void turn.catch(() => {}).finally(() => setTimeout(() => renewing.delete(refresh), 5000))
  }
  try {
    const t = await turn
    if (!t?.access_token) throw new Unavailable('refresh: no login came back')
    await keep(t)
    return t.access_token
  } catch (e) {
    // Too many requests is not the same as being logged out.
    if (!(e instanceof Refused) || e.status === 429) throw e
    await forget()
    return null
  }
}

/** Who a token belongs to, asked of Supabase, never read from the token. */
export async function whoIs(k: Keys, token: string): Promise<User | null> {
  try {
    const u = await call<{ id?: string; email?: string }>(k, '/auth/v1/user', { as: { token } })
    return u?.id ? { id: u.id, email: u.email ?? '' } : null
  } catch (e) {
    if (e instanceof Refused && e.status !== 429) return null
    throw e
  }
}
export const endSession = (k: Keys, token: string) => call(k, '/auth/v1/logout?scope=local', { method: 'POST', as: { token } })
/** Everything saved goes with it: the database deletes a person's rows with the person. */
export const deleteUser = (k: Keys, id: string) => call(k, `/auth/v1/admin/users/${encodeURIComponent(id)}`, { method: 'DELETE', as: 'site' })

/* ---- what is saved ---- */

export type ItemKind = 'signature' | 'picture'
export interface Item { kind: ItemKind; id: string; data: Record<string, unknown>; rev: number }
const ROWS = '/rest/v1/items'
const back = { prefer: 'return=representation' }
const one = (kind: ItemKind, id: string, rev: number) => `${ROWS}?kind=eq.${kind}&id=eq.${encodeURIComponent(id)}&rev=eq.${rev}&select=rev`

export const listItems = (k: Keys, token: string) => call<Item[]>(k, `${ROWS}?select=kind,id,data,rev&order=made.asc`, { as: { token } })
/** Saves one, if it is still the version the browser last saw. Returns the new version, or null when it changed meanwhile. */
export async function saveItem(k: Keys, token: string, i: Omit<Item, 'rev'>, rev: number | null): Promise<number | null> {
  try {
    const rows = rev === null
      ? await call<{ rev: number }[]>(k, `${ROWS}?select=rev`, { method: 'POST', as: { token }, headers: back, body: { kind: i.kind, id: i.id, data: i.data } })
      : await call<{ rev: number }[]>(k, one(i.kind, i.id, rev), { method: 'PATCH', as: { token }, headers: back, body: { data: i.data } })
    return rows?.[0]?.rev ?? null
  } catch (e) {
    if (e instanceof Refused && e.code === '23505') return null
    throw e
  }
}
export const deleteItem = async (k: Keys, token: string, kind: ItemKind, id: string, rev: number) =>
  !!(await call<unknown[]>(k, one(kind, id, rev), { method: 'DELETE', as: { token }, headers: back }))?.length

/* ---- counted links ---- */

export interface LinkCount { id: string; url: string; total: number; week: number }
const rpc = <T>(k: Keys, name: string, body: object, as: 'site' | { token: string }) => call<T>(k, `/rest/v1/rpc/${name}`, { method: 'POST', as, body })
export const listLinks = (k: Keys, token: string) => rpc<LinkCount[]>(k, 'my_links', {}, { token })
/** False when there is no such link in this account. */
export const saveLink = async (k: Keys, token: string, id: string, url: string, fresh: boolean) =>
  (await rpc<boolean>(k, 'save_link', { p_id: id, p_url: url, p_new: fresh }, { token })) === true
/** Where a counted link leads, or null. Adds one to today's number when `count` is set. */
export const openLink = (k: Keys, id: string, count: boolean) => rpc<string | null>(k, 'open_link', { p_id: id, p_count: count }, 'site')

/* ---- requests for custom signatures ---- */

/** Sent again with the same id, it replaces what was there. */
export const saveRequest = (k: Keys, id: string, ref: string, data: object) => rpc(k, 'save_request', { p_id: id, p_ref: ref, p_data: data }, 'site')

/* ---- the contact list ---- */

/** The id is a key: whoever has it can confirm or delete the entry, so it only ever goes to the address itself. */
export const saveContact = (k: Keys, email: string, data: object, source: string, agreedTo: string) => rpc<string>(k, 'save_contact', { p_email: email, p_data: data, p_source: source, p_agreed_to: agreedTo }, 'site')
/** False when there is no such entry any more. */
export const confirmContact = async (k: Keys, id: string) => (await rpc<boolean>(k, 'confirm_contact', { p_id: id }, 'site')) === true
export const leaveContacts = (k: Keys, id: string) => rpc(k, 'leave_contacts', { p_id: id }, 'site')
export const tidyContacts = (k: Keys) => rpc(k, 'tidy_contacts', {}, 'site')

/* ---- personal pages ---- */

export interface PageRow { name: string; data: Record<string, unknown>; find: boolean }
export interface MyPageRow extends PageRow { live: boolean; blocked: boolean }
export const myPage = (k: Keys, token: string) => rpc<MyPageRow | null>(k, 'my_page', {}, { token })
export async function savePage(k: Keys, token: string, name: string, data: object, find: boolean): Promise<string> {
  try { return await rpc<string>(k, 'save_page', { p_name: name, p_data: data, p_find: find }, { token }) } catch (e) {
    if (e instanceof Refused && e.code === '23505') return 'taken'
    throw e
  }
}
export const closePage = (k: Keys, token: string) => rpc(k, 'close_page', {}, { token })
export const pageNameFree = async (k: Keys, token: string, name: string) => (await rpc<boolean>(k, 'page_name_free', { p_name: name }, { token })) === true
/** The page at this address, if its owner has it switched on. `name` is its address today, which may be a newer one. */
export const openPage = (k: Keys, name: string) => rpc<PageRow | null>(k, 'open_page', { p_name: name }, 'site')
