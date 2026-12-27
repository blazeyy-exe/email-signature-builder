/** Puts someone on the contact list and asks them, by email, to confirm that the address is theirs. */
import 'server-only'
import { saveContact, tidyContacts, type Keys } from '@/lib/account/supabase'
import { askToConfirm, type Post } from '@/lib/custom/mail'
import { SITE_URL } from '@/lib/site'
import { AGREE, tidyDetails, type Source } from './details'

export async function join(k: Keys, p: Post, email: string, given: unknown, source: Source) {
  await tidyContacts(k).catch(() => {})
  const id = await saveContact(k, email, tidyDetails(given), source, AGREE[source])
  await askToConfirm(p, email, new URL(`/list/${id}`, SITE_URL).href)
}
