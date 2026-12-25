import 'server-only'
import { no } from '@/lib/server/request'
import { Refused, Unavailable, keys, session, type Keys } from './supabase'

export const NOT_SET_UP = 'Accounts are not set up on this site yet.'
export const DOWN = 'Accounts cannot be reached right now. Your work is still saved in this browser.'
export const LOGGED_OUT = 'You are logged out. Log in again to keep saving to your account.'

/** Runs `work`, and turns what can go wrong into an answer. The reason goes to the server's log, never to the visitor. */
export async function answer(work: (k: Keys) => Promise<Response>): Promise<Response> {
  const k = keys()
  if (!k) return no(503, NOT_SET_UP)
  try { return await work(k) } catch (e) {
    console.error('account:', e instanceof Error ? e.message : 'failed')
    if (e instanceof Refused && e.status === 401) return no(401, LOGGED_OUT)
    if (e instanceof Refused && (e.status === 413 || e.code === 'PT413')) return no(413, 'Your account is full. Delete a signature you no longer need.')
    if (e instanceof Refused && e.status === 429) return no(429, 'Too many requests. Try again in a few minutes.')
    return no(e instanceof Unavailable ? 503 : 502, DOWN)
  }
}
export const loggedIn = (work: (k: Keys, token: string) => Promise<Response>) => answer(async k => {
  const token = await session(k)
  return token ? work(k, token) : no(401, LOGGED_OUT)
})
