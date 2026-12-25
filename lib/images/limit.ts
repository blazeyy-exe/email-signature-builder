/**
 * Counts requests in memory. Each running copy of the server counts for itself
 * and forgets on restart, so this slows abuse down; the stop on the monthly
 * allowance (cloudinary.ts) is what protects the account.
 */
const HOUR = 3_600_000
const seen = new Map<string, number[]>()

/** True while `key` has made fewer than `most` requests in the last hour. Counts this one. */
export function allow(key: string, most: number, now = Date.now()) {
  const recent = (seen.get(key) ?? []).filter(t => now - t < HOUR)
  const ok = recent.length < most
  if (ok) recent.push(now)
  seen.delete(key)
  seen.set(key, recent)
  // The least recent go first, so the list cannot be grown without end.
  if (seen.size > 5000) seen.delete(seen.keys().next().value!)
  return ok
}
