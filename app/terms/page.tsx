import { Terms } from '@/components/terms'
import { pageMeta } from '@/lib/site'

export const metadata = pageMeta('/terms', 'Terms — Signature Studio', 'What you may do with the signatures you make, and what may not be done with the designs.')

export default function Page() {
  const contact = process.env.CONTACT_EMAIL?.trim()
  return <Terms contact={contact && contact.includes('@') ? contact : undefined} />
}
