import { Privacy } from '@/components/privacy'
import { pageMeta } from '@/lib/site'

export const metadata = pageMeta('/privacy', 'Privacy — Signature Studio', 'What Signature Studio keeps, where, for how long, and how to delete it.')

export default function Page() {
  const contact = process.env.CONTACT_EMAIL?.trim()
  return <Privacy contact={contact && contact.includes('@') ? contact : undefined} />
}
