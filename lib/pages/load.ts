/** Finds a personal page for whoever opens its address. */
import 'server-only'
import { cache } from 'react'
import { keys, openPage } from '@/lib/account/supabase'
import { nameProblem } from './name'
import { parsePage, type PageData } from './page'

export type Found = { page: PageData; name: string; find: boolean } | 'none' | 'down'
/** Asked once for each visit, however often it is used. */
export const loadPage = cache(async (name: string): Promise<Found> => {
  const k = keys()
  if (!k || nameProblem(name)) return 'none'
  try {
    const row = await openPage(k, name), page = row && parsePage(row.data)
    return page ? { page, name: row.name, find: row.find === true } : 'none'
  } catch (e) {
    console.error('page:', e instanceof Error ? e.message : 'failed')
    return 'down'
  }
})
